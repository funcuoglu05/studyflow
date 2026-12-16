// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { getMe } from '../api/authService'
import { listModules } from '../api/modulesService'
import * as tasksService from '../api/tasksService'
import { moduleTasksPath, PATHS } from '../routes/paths'
import { TASKS_TITLE } from './TasksPage'

vi.mock('../api/authService', () => ({ getMe: vi.fn() }))
vi.mock('../api/modulesService', () => ({ listModules: vi.fn() }))
vi.mock('../api/tasksService', () => ({
  listTasks: vi.fn(),
  listModuleTasks: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  changeTaskStatus: vi.fn(),
  deleteTask: vi.fn(),
}))

const ANALYSIS = { id: 'm1', name: 'Analysis', code: 'MAT-101' }
const STATISTICS = { id: 'm2', name: 'Statistik', code: null }
// Fristen weit in der Zukunft bzw. Vergangenheit, damit die Tests nicht vom heutigen Datum abhängen.
const FUTURE_DEADLINE = '2099-01-15'
const PAST_DEADLINE = '2000-01-10'
// So tippt man die Fristen ins Feld (tt.mm.jjjj)
const FUTURE_DEADLINE_TYPED = '15.01.2099'
const PAST_DEADLINE_TYPED = '10.01.2000'

function makeTask(overrides) {
  return {
    id: 't1',
    title: 'Übungsblatt 2',
    description: '',
    deadline: '2026-12-19',
    priority: 'medium',
    status: 'todo',
    moduleId: ANALYSIS.id,
    module: ANALYSIS,
    daysUntilDeadline: 4,
    urgency: 'elevated', // berechnet das Backend; hier wie es zu Frist und Priorität passt
    completedAt: null,
    ...overrides,
  }
}

const SHEET = makeTask()
const OVERDUE = makeTask({ id: 't2', title: 'Protokoll', deadline: '2026-12-10', daysUntilDeadline: -5, urgency: 'critical', priority: 'high', status: 'in_progress', moduleId: STATISTICS.id, module: STATISTICS })
const DONE = makeTask({ id: 't3', title: 'Referat', deadline: '2026-12-01', daysUntilDeadline: -14, urgency: null, status: 'done' })
const LATER = makeTask({ id: 't4', title: 'Hausarbeit', deadline: '2027-02-01', daysUntilDeadline: 47, urgency: 'normal', priority: 'low' })

function mockApi({ tasks = [SHEET], modules = [ANALYSIS, STATISTICS] } = {}) {
  tasksService.listTasks.mockResolvedValue(tasks)
  listModules.mockResolvedValue(modules)
}

function renderApp(path = PATHS.TASKS) {
  window.history.pushState({}, '', path)
  return render(<App />)
}

function renderTasksPage(data) {
  mockApi(data)
  return renderApp()
}

const rows = async () => within(await screen.findByRole('region', { name: 'Aufgaben' })).getAllByRole('listitem')
const openCreateDialog = async () => {
  // Erst nach dem Laden: Im leeren Zustand ersetzt die Hinweisfläche den Button der Kopfzeile.
  await waitFor(() => expect(screen.queryByRole('status')).toBeNull())
  fireEvent.click(screen.getByRole('button', { name: 'Neue Aufgabe' }))
  return within(await screen.findByRole('dialog', { name: 'Neue Aufgabe' }))
}
const change = (dialog, label, value) => fireEvent.change(dialog.getByLabelText(label), { target: { value } })

describe('Aufgabenübersicht', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getMe.mockResolvedValue({ name: 'Lea' })
  })

  afterEach(cleanup)

  it('zeigt Titel, Modul, Frist, Status und Dringlichkeit; erledigte Aufgaben am Ende', async () => {
    renderTasksPage({ tasks: [DONE, SHEET, OVERDUE] })

    expect(await screen.findByRole('heading', { level: 1, name: 'Alle Aufgaben' })).toBeDefined()
    const [overdue, sheet, done] = await rows()

    expect(overdue.textContent).toContain('Protokoll')
    expect(within(overdue).getByText('Statistik')).toBeDefined()
    expect(within(overdue).getByText('Do, 10.12. (überfällig)')).toBeDefined()
    expect(within(overdue).getByRole('button', { name: /Status von „Protokoll“: In Progress/ })).toBeDefined()
    expect(within(overdue).getByText('Kritisch')).toBeDefined()

    expect(within(sheet).getByText('Analysis')).toBeDefined()
    expect(within(sheet).getByText('Sa, 19.12. (in 4 Tagen)')).toBeDefined()
    expect(within(sheet).getByText('Erhöht')).toBeDefined()

    expect(within(done).getByText('Di, 01.12.')).toBeDefined()
    expect(within(done).getByRole('button', { name: /Status von „Referat“: Done/ })).toBeDefined()
    expect(within(done).getByText('–')).toBeDefined()
    expect(within(done).getByText('Keine Dringlichkeit (erledigt)')).toBeDefined()
    expect(screen.queryByText('Priorität')).toBeNull()
    expect(screen.getByText('Dringlichkeit')).toBeDefined()
    await waitFor(() => expect(document.title).toBe(TASKS_TITLE))
  })

  it('zeigt die drei Stufen farbig mit Icon und als Text für Screenreader, sortiert nach Dringlichkeit', async () => {
    renderTasksPage({ tasks: [LATER, DONE, SHEET, OVERDUE] })

    const [critical, elevated, normal, done] = await rows()
    expect(critical.textContent).toContain('Protokoll')
    expect(elevated.textContent).toContain('Übungsblatt 2')
    expect(normal.textContent).toContain('Hausarbeit')
    expect(done.textContent).toContain('Referat')
    for (const [row, label, tone] of [[critical, 'Kritisch', 'red'], [elevated, 'Erhöht', 'orange'], [normal, 'Normal', 'green']]) {
      const badge = within(row).getByText(label)
      expect(badge.className).toContain(`bg-tone-${tone}-bg`)
      expect(badge.querySelector('svg')).not.toBeNull()
      expect(badge.textContent).toBe(`Dringlichkeit: ${label}`)
    }
  })

  it('ist über die Navigation erreichbar statt "Folgt in Kürze"', async () => {
    renderTasksPage()

    await screen.findByRole('heading', { name: 'Alle Aufgaben' })
    expect(screen.queryByText(/Folgt in Kürze/)).toBeNull()
    const navLinks = screen.getAllByRole('link', { name: 'Aufgaben' })
    expect(navLinks.every((link) => link.getAttribute('href') === PATHS.TASKS)).toBe(true)
  })

  it('zeigt einen leeren Zustand mit Button "Neue Aufgabe"', async () => {
    renderTasksPage({ tasks: [] })

    expect(await screen.findByRole('heading', { name: 'Noch keine Aufgaben' })).toBeDefined()
    expect(screen.getAllByRole('button', { name: 'Neue Aufgabe' })).toHaveLength(1)
    await openCreateDialog()
  })

  it('zeigt einen Fehler beim Laden mit "Erneut versuchen"', async () => {
    mockApi()
    tasksService.listTasks.mockRejectedValueOnce(new Error('Server nicht erreichbar'))
    renderApp()

    expect(await screen.findByText('Server nicht erreichbar')).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Erneut versuchen' }))
    expect((await rows())[0].textContent).toContain('Übungsblatt 2')
  })

  describe('Dialog "Neue Aufgabe"', () => {
    it('meldet fehlende Pflichtfelder direkt am Feld und speichert nicht', async () => {
      renderTasksPage()
      const dialog = await openCreateDialog()

      fireEvent.click(dialog.getByRole('button', { name: 'Speichern' }))

      expect(await dialog.findByText('Bitte einen Titel eingeben.')).toBeDefined()
      expect(dialog.getByLabelText(/Titel/).getAttribute('aria-invalid')).toBe('true')
      expect(dialog.getByLabelText(/Modul/).getAttribute('aria-invalid')).toBe('true')
      expect(dialog.getByText('Bitte ein Modul wählen.')).toBeDefined()
      expect(dialog.getByText('Bitte eine Abgabefrist wählen.')).toBeDefined()
      expect(tasksService.createTask).not.toHaveBeenCalled()
    })

    it('legt eine Aufgabe an (Priorität standardmäßig Mittel) und zeigt sie sofort', async () => {
      renderTasksPage({ tasks: [] })
      tasksService.createTask.mockImplementation(async (payload) =>
        makeTask({ id: 'new', ...payload, module: STATISTICS, daysUntilDeadline: 26_000 }),
      )
      const dialog = await openCreateDialog()

      expect(dialog.getByRole('radio', { name: 'Mittel' }).checked).toBe(true)
      change(dialog, /Titel/, '  Hausarbeit  ')
      change(dialog, /Modul/, STATISTICS.id)
      change(dialog, /Abgabefrist/, FUTURE_DEADLINE_TYPED)
      change(dialog, /Beschreibung/, 'https://olat.example/kurs')
      fireEvent.click(dialog.getByRole('button', { name: 'Speichern' }))

      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      expect(tasksService.createTask).toHaveBeenCalledWith({
        title: 'Hausarbeit',
        moduleId: STATISTICS.id,
        deadline: FUTURE_DEADLINE,
        priority: 'medium',
        description: 'https://olat.example/kurs',
      })
      expect((await rows())[0].textContent).toContain('Hausarbeit')
    })

    it('zeigt Fehler des Servers am Feld', async () => {
      renderTasksPage()
      tasksService.createTask.mockRejectedValue(
        Object.assign(new Error('Das Modul wurde nicht gefunden.'), {
          code: 'VALIDATION_ERROR',
          fields: { moduleId: 'Bitte ein eigenes Modul wählen.' },
        }),
      )
      const dialog = await openCreateDialog()
      change(dialog, /Titel/, 'Hausarbeit')
      change(dialog, /Modul/, ANALYSIS.id)
      change(dialog, /Abgabefrist/, FUTURE_DEADLINE_TYPED)
      fireEvent.click(dialog.getByRole('button', { name: 'Speichern' }))

      expect(await dialog.findByText('Bitte ein eigenes Modul wählen.')).toBeDefined()
    })

    it('fragt bei vergangener Frist vor dem Speichern nach', async () => {
      renderTasksPage()
      tasksService.createTask.mockResolvedValue(makeTask({ id: 'new', deadline: PAST_DEADLINE }))
      const dialog = await openCreateDialog()
      change(dialog, /Titel/, 'Nachtrag')
      change(dialog, /Modul/, ANALYSIS.id)
      change(dialog, /Abgabefrist/, PAST_DEADLINE_TYPED)

      fireEvent.click(dialog.getByRole('button', { name: 'Speichern' }))
      expect(await dialog.findByText(/liegt in der Vergangenheit/)).toBeDefined()
      expect(tasksService.createTask).not.toHaveBeenCalled()

      fireEvent.click(dialog.getByRole('button', { name: 'Zurück' }))
      expect(dialog.queryByText(/liegt in der Vergangenheit/)).toBeNull()

      fireEvent.click(dialog.getByRole('button', { name: 'Speichern' }))
      fireEvent.click(await dialog.findByRole('button', { name: 'Trotzdem speichern' }))
      await waitFor(() => expect(tasksService.createTask).toHaveBeenCalledTimes(1))
    })

    it('weist ohne Module auf die Modulseite hin', async () => {
      renderTasksPage({ tasks: [], modules: [] })
      const dialog = await openCreateDialog()

      const link = await dialog.findByRole('link', { name: 'Module' })
      expect(link.getAttribute('href')).toBe(PATHS.MODULES)
      expect(dialog.getByLabelText(/Modul/).disabled).toBe(true)
    })
  })

  it('bearbeitet eine Aufgabe und zeigt neue Frist und Dringlichkeit ohne Neuladen', async () => {
    renderTasksPage({ tasks: [SHEET, OVERDUE] })
    tasksService.updateTask.mockImplementation(async (id, payload) =>
      makeTask({ id, ...payload, daysUntilDeadline: 2, urgency: 'critical' }),
    )
    const [, sheet] = await rows()
    fireEvent.click(within(sheet).getByRole('button', { name: 'Aufgabe „Übungsblatt 2“ bearbeiten' }))

    const dialog = within(await screen.findByRole('dialog', { name: 'Aufgabe bearbeiten' }))
    expect(dialog.getByLabelText(/Titel/).value).toBe('Übungsblatt 2')
    expect(dialog.getByLabelText(/Modul/).value).toBe(ANALYSIS.id)
    expect(dialog.getByLabelText(/Abgabefrist/).value).toBe('19.12.2026')

    change(dialog, /Abgabefrist/, '20.01.2099')
    fireEvent.click(dialog.getByRole('radio', { name: 'Hoch' }))
    fireEvent.click(dialog.getByRole('button', { name: 'Speichern' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(tasksService.updateTask).toHaveBeenCalledWith(SHEET.id, expect.objectContaining({ deadline: '2099-01-20', priority: 'high' }))
    const [first, second] = await rows()
    expect(first.textContent).toContain('Protokoll')
    expect(within(second).getByText('Di, 20.01. (in 2 Tagen)')).toBeDefined()
    expect(within(second).getByText('Kritisch')).toBeDefined()
    expect(tasksService.listTasks).toHaveBeenCalledTimes(1)
  })

  it('ordnet nach Änderung der Priorität sofort neu ein', async () => {
    renderTasksPage({ tasks: [SHEET, LATER] })
    tasksService.updateTask.mockImplementation(async (id, payload) => ({ ...LATER, ...payload, urgency: 'critical' }))
    expect((await rows())[1].textContent).toContain('Hausarbeit')

    fireEvent.click(within((await rows())[1]).getByRole('button', { name: 'Aufgabe „Hausarbeit“ bearbeiten' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Aufgabe bearbeiten' }))
    fireEvent.click(dialog.getByRole('radio', { name: 'Hoch' }))
    fireEvent.click(dialog.getByRole('button', { name: 'Speichern' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    const [first, second] = await rows()
    expect(first.textContent).toContain('Hausarbeit')
    expect(within(first).getByText('Kritisch')).toBeDefined()
    expect(second.textContent).toContain('Übungsblatt 2')
    expect(tasksService.listTasks).toHaveBeenCalledTimes(1)
  })

  it('wechselt den Status über die Status-Pill', async () => {
    renderTasksPage({ tasks: [SHEET] })
    tasksService.changeTaskStatus.mockImplementation(async (id, status) => makeTask({ id, status }))
    const [sheet] = await rows()

    fireEvent.click(within(sheet).getByRole('button', { name: /Status von „Übungsblatt 2“: To Do/ }))
    fireEvent.click(within(sheet).getByRole('menuitemradio', { name: 'Done' }))

    expect(await within(sheet).findByRole('button', { name: /Status von „Übungsblatt 2“: Done/ })).toBeDefined()
    expect(tasksService.changeTaskStatus).toHaveBeenCalledWith(SHEET.id, 'done')
  })

  it('verschiebt eine erledigte Aufgabe sofort ans Ende und zeigt "–" statt der Dringlichkeit', async () => {
    renderTasksPage({ tasks: [OVERDUE, SHEET] })
    tasksService.changeTaskStatus.mockImplementation(async (id, status) => ({ ...OVERDUE, status, urgency: null }))
    const [overdue] = await rows()

    fireEvent.click(within(overdue).getByRole('button', { name: /Status von „Protokoll“/ }))
    fireEvent.click(within(overdue).getByRole('menuitemradio', { name: 'Done' }))

    await waitFor(async () => expect((await rows())[1].textContent).toContain('Protokoll'))
    const [first, second] = await rows()
    expect(first.textContent).toContain('Übungsblatt 2')
    expect(within(second).getByText('Keine Dringlichkeit (erledigt)')).toBeDefined()
    expect(within(second).queryByText('Kritisch')).toBeNull()
  })

  it('löscht eine Aufgabe erst nach Bestätigung', async () => {
    renderTasksPage({ tasks: [SHEET, OVERDUE] })
    tasksService.deleteTask.mockResolvedValue(null)
    const deleteButton = async () =>
      within((await rows())[1]).getByRole('button', { name: 'Aufgabe „Übungsblatt 2“ löschen' })

    fireEvent.click(await deleteButton())
    let dialog = within(await screen.findByRole('dialog', { name: 'Aufgabe löschen?' }))
    expect(dialog.getByText('„Übungsblatt 2“ wird dauerhaft gelöscht.')).toBeDefined()
    fireEvent.click(dialog.getByRole('button', { name: 'Abbrechen' }))
    expect(tasksService.deleteTask).not.toHaveBeenCalled()
    expect(await rows()).toHaveLength(2)

    fireEvent.click(await deleteButton())
    dialog = within(await screen.findByRole('dialog', { name: 'Aufgabe löschen?' }))
    fireEvent.click(dialog.getByRole('button', { name: 'Löschen' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(tasksService.deleteTask).toHaveBeenCalledWith(SHEET.id)
    const remaining = await rows()
    expect(remaining).toHaveLength(1)
    expect(remaining[0].textContent).toContain('Protokoll')
  })

  describe('Modulansicht (/tasks?modul=<id>)', () => {
    function renderModuleView({ moduleTasks = [SHEET], moduleId = ANALYSIS.id, ...data } = {}) {
      mockApi(data)
      tasksService.listModuleTasks.mockResolvedValue(moduleTasks)
      return renderApp(moduleTasksPath(moduleId))
    }
    const moduleFilter = () => screen.findByRole('combobox', { name: 'Nach Modul filtern' })
    const selectedOption = async () => {
      const filter = await moduleFilter()
      return filter.options[filter.selectedIndex].textContent
    }

    it('zeigt nur die Aufgaben des Moduls (über die Modul-Route), Modulfilter steht auf dem Modul', async () => {
      renderModuleView()

      const [sheet] = await rows()
      expect(sheet.textContent).toContain('Übungsblatt 2')
      expect(await rows()).toHaveLength(1)
      expect(await selectedOption()).toBe('Analysis')
      expect(tasksService.listModuleTasks).toHaveBeenCalledWith(ANALYSIS.id)
      expect(tasksService.listTasks).not.toHaveBeenCalled()
    })

    it('bietet "Modul: alle" und alle eigenen Module an', async () => {
      renderTasksPage()

      const options = [...(await moduleFilter()).options].map((option) => option.textContent)
      expect(options).toEqual(['Modul: alle', 'Analysis', 'Statistik'])
      expect(await selectedOption()).toBe('Modul: alle')
    })

    it('wechselt per Auswahl die URL und die Aufgaben; die Zurück-Taste stellt den Filter wieder her', async () => {
      renderModuleView({ tasks: [SHEET, OVERDUE] })
      tasksService.listModuleTasks.mockImplementation(async (id) => (id === STATISTICS.id ? [OVERDUE] : [SHEET]))
      expect(await rows()).toHaveLength(1)

      fireEvent.change(await moduleFilter(), { target: { value: '' } })
      await waitFor(() => expect(window.location.search).toBe(''))
      expect(await rows()).toHaveLength(2)
      expect(await selectedOption()).toBe('Modul: alle')

      fireEvent.change(await moduleFilter(), { target: { value: STATISTICS.id } })
      await waitFor(() => expect(window.location.search).toBe(`?modul=${STATISTICS.id}`))
      await waitFor(async () => expect((await rows())[0].textContent).toContain('Protokoll'))
      expect(await rows()).toHaveLength(1)

      window.history.back()
      await waitFor(() => expect(window.location.search).toBe(''))
      await waitFor(async () => expect(await rows()).toHaveLength(2))
      expect(await selectedOption()).toBe('Modul: alle')
    })

    it('wählt im Dialog "Neue Aufgabe" das Modul vor', async () => {
      renderModuleView()
      await moduleFilter()

      const dialog = await openCreateDialog()

      expect(dialog.getByLabelText(/Modul/).value).toBe(ANALYSIS.id)
    })

    it('zeigt den leeren Zustand des Moduls mit Button "Neue Aufgabe"', async () => {
      renderModuleView({ moduleTasks: [] })

      expect(await screen.findByText('Für dieses Modul gibt es noch keine Aufgaben.')).toBeDefined()
      await moduleFilter()
      expect(screen.getAllByRole('button', { name: 'Neue Aufgabe' })).toHaveLength(1)
      const dialog = await openCreateDialog()
      expect(dialog.getByLabelText(/Modul/).value).toBe(ANALYSIS.id)
    })

    it('blendet eine Aufgabe aus, die einem anderen Modul zugeordnet wird', async () => {
      renderModuleView()
      tasksService.updateTask.mockImplementation(async (id, payload) =>
        makeTask({ id, ...payload, module: STATISTICS }),
      )
      fireEvent.click(within((await rows())[0]).getByRole('button', { name: 'Aufgabe „Übungsblatt 2“ bearbeiten' }))
      const dialog = within(await screen.findByRole('dialog', { name: 'Aufgabe bearbeiten' }))

      change(dialog, /Modul/, STATISTICS.id)
      fireEvent.click(dialog.getByRole('button', { name: 'Speichern' }))

      expect(await screen.findByText('Für dieses Modul gibt es noch keine Aufgaben.')).toBeDefined()
    })

    it.each([
      ['unbekanntes', 'unbekannt'],
      ['fremdes (nicht in der eigenen Modulliste)', '507f1f77bcf86cd799439011'],
    ])('meldet ein %s Modul mit Link zur Modulübersicht', async (_kind, moduleId) => {
      renderModuleView({ moduleId })

      expect(await screen.findByRole('heading', { name: 'Modul nicht gefunden' })).toBeDefined()
      expect(screen.getByRole('link', { name: 'Zur Modulübersicht' }).getAttribute('href')).toBe(PATHS.MODULES)
      expect(screen.queryByRole('region', { name: 'Aufgaben' })).toBeNull()
      expect(screen.queryByText('Erneut versuchen')).toBeNull()
      expect(tasksService.listModuleTasks).not.toHaveBeenCalled()
    })
  })
})
