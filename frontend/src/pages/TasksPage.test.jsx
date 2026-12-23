// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { getMe } from '../api/authService'
import { listModules } from '../api/modulesService'
import * as tasksService from '../api/tasksService'
import { moduleTasksPath, PATHS, TASK_VIEWS, taskViewPath } from '../routes/paths'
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

  it('öffnet per Klick auf den Titel in der Tabelle "Aufgabe bearbeiten"; die Klickfläche bedeckt die ganze Zeile', async () => {
    renderTasksPage({ tasks: [SHEET, OVERDUE] })
    const [, sheet] = await rows()

    const title = within(sheet).getByRole('button', { name: '„Übungsblatt 2“ bearbeiten' })
    expect(title.getAttribute('type')).toBe('button')
    expect(title.textContent).toBe('Übungsblatt 2')
    expect(title.className).toContain('after:absolute after:inset-0')
    expect(title.className).not.toMatch(/hover:/) // beim Überfahren ändert sich nichts
    expect(sheet.className).toContain('relative')
    fireEvent.click(title)

    const dialog = within(await screen.findByRole('dialog', { name: 'Aufgabe bearbeiten' }))
    expect(dialog.getByLabelText(/Titel/).value).toBe('Übungsblatt 2')
    expect(tasksService.deleteTask).not.toHaveBeenCalled()
  })

  it('öffnet per Klick auf den Titel der Karte (Smartphone) "Aufgabe bearbeiten"; die Klickfläche bedeckt die ganze Karte', async () => {
    vi.stubGlobal('matchMedia', (query) => ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} }))
    try {
      renderTasksPage({ tasks: [SHEET, OVERDUE] })
      const [, sheet] = await rows()
      expect(screen.queryByText('Titel')).toBeNull() // Karten statt Tabelle (keine Spaltenköpfe)

      const title = within(sheet).getByRole('button', { name: '„Übungsblatt 2“ bearbeiten' })
      expect(title.className).toContain('after:absolute after:inset-0')
      expect(sheet.className).toContain('relative')
      fireEvent.click(title)
      const dialog = within(await screen.findByRole('dialog', { name: 'Aufgabe bearbeiten' }))
      expect(dialog.getByLabelText(/Titel/).value).toBe('Übungsblatt 2')
    } finally {
      vi.unstubAllGlobals()
    }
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
    expect(dialog.getByText('„Übungsblatt 2“ wird aus allen Aufgabenansichten gelöscht.')).toBeDefined()
    fireEvent.click(dialog.getByRole('button', { name: 'Abbrechen' }))
    expect(tasksService.deleteTask).not.toHaveBeenCalled()
    expect(await rows()).toHaveLength(2)

    fireEvent.click(await deleteButton())
    dialog = within(await screen.findByRole('dialog', { name: 'Aufgabe löschen?' }))
    fireEvent.click(dialog.getByRole('button', { name: 'Endgültig löschen' }))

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

describe('Ansichten (/tasks?ansicht=…)', () => {
  // Gleiche Grenzen wie GET /api/dashboard: überfällig < 0, anstehend 0 bis 7 Tage, offen = nicht erledigt.
  const YESTERDAY = makeTask({ id: 'v1', title: 'Gestern fällig', deadline: '2026-12-14', daysUntilDeadline: -1, urgency: 'critical' })
  const TODAY = makeTask({ id: 'v2', title: 'Heute fällig', deadline: '2026-12-15', daysUntilDeadline: 0, urgency: 'critical' })
  const IN_7 = makeTask({ id: 'v3', title: 'In 7 Tagen', deadline: '2026-12-22', daysUntilDeadline: 7, urgency: 'elevated' })
  const IN_8 = makeTask({ id: 'v4', title: 'In 8 Tagen', deadline: '2026-12-23', daysUntilDeadline: 8, urgency: 'normal' })
  const STATS_TODAY = makeTask({ id: 'v5', title: 'Statistik heute', deadline: '2026-12-15', daysUntilDeadline: 0, urgency: 'critical', moduleId: STATISTICS.id, module: STATISTICS })
  const DONE_OVERDUE = makeTask({ id: 'v6', title: 'Erledigt', deadline: '2026-12-01', daysUntilDeadline: -14, urgency: null, status: 'done' })
  const ALL = [YESTERDAY, TODAY, IN_7, IN_8, STATS_TODAY, DONE_OVERDUE]

  // Titel ist der Button „<Titel>“ bearbeiten (der Stift heißt Aufgabe „<Titel>“ bearbeiten)
  const titles = async () =>
    (await rows()).map((row) => within(row).getByRole('button', { name: /^„.*“ bearbeiten$/ }).textContent)
  const viewFilter = () => screen.findByRole('combobox', { name: 'Nach Status filtern' })
  const moduleFilter = () => screen.findByRole('combobox', { name: 'Nach Modul filtern' })
  const selectedText = async (findFilter) => {
    const filter = await findFilter()
    return filter.options[filter.selectedIndex].textContent
  }
  const viewParam = () => new URLSearchParams(window.location.search).get('ansicht')

  function renderView(view, { tasks = ALL, moduleId, modules } = {}) {
    mockApi({ tasks, modules })
    tasksService.listModuleTasks.mockImplementation(async (id) => tasks.filter((task) => task.moduleId === id))
    const path = moduleId ? `${PATHS.TASKS}?ansicht=${view}&modul=${moduleId}` : taskViewPath(view)
    return renderApp(path)
  }

  beforeEach(() => {
    vi.clearAllMocks()
    getMe.mockResolvedValue({ name: 'Lea' })
  })

  afterEach(cleanup)

  it('bietet "Status: alle" und die drei Ansichten neben dem Modulfilter an', async () => {
    renderTasksPage()

    const options = [...(await viewFilter()).options].map((option) => option.textContent)
    expect(options).toEqual(['Status: alle', 'Überfällig', 'Anstehend (7 Tage)', 'Offen gesamt'])
    expect(await selectedText(viewFilter)).toBe('Status: alle')
    expect((await viewFilter()).closest('div').parentElement).toBe((await moduleFilter()).closest('div').parentElement)
  })

  it('überfällig: nur nicht erledigte mit Frist vor heute', async () => {
    renderView(TASK_VIEWS.OVERDUE)

    expect(await selectedText(viewFilter)).toBe('Überfällig')
    expect(await titles()).toEqual(['Gestern fällig'])
  })

  it('anstehend: heute und in 7 Tagen, nicht in 8 Tagen', async () => {
    renderView(TASK_VIEWS.UPCOMING)

    expect(await selectedText(viewFilter)).toBe('Anstehend (7 Tage)')
    expect(await titles()).toEqual(['Heute fällig', 'Statistik heute', 'In 7 Tagen'])
  })

  it('offen: alle nicht erledigten', async () => {
    renderView(TASK_VIEWS.OPEN)

    expect(await selectedText(viewFilter)).toBe('Offen gesamt')
    expect(await titles()).not.toContain('Erledigt')
    expect(await rows()).toHaveLength(5)
  })

  it('zeigt bei unbekanntem Wert alle Aufgaben mit "Status: alle"', async () => {
    renderView('irgendwas')

    expect(await rows()).toHaveLength(ALL.length)
    expect(await selectedText(viewFilter)).toBe('Status: alle')
  })

  it('wechselt die Ansicht per Auswahl; "Status: alle" zeigt alle, die Zurück-Taste stellt sie wieder her', async () => {
    renderView(TASK_VIEWS.OVERDUE, { moduleId: ANALYSIS.id })
    await waitFor(async () => expect(await rows()).toHaveLength(1))

    fireEvent.change(await viewFilter(), { target: { value: TASK_VIEWS.OPEN } })
    await waitFor(() => expect(viewParam()).toBe(TASK_VIEWS.OPEN))
    await waitFor(async () => expect(await rows()).toHaveLength(4))

    fireEvent.change(await viewFilter(), { target: { value: '' } })
    await waitFor(() => expect(window.location.search).toBe(`?modul=${ANALYSIS.id}`))
    await waitFor(async () => expect(await rows()).toHaveLength(5))
    expect(await selectedText(moduleFilter)).toBe('Analysis')

    window.history.back()
    await waitFor(() => expect(viewParam()).toBe(TASK_VIEWS.OPEN))
    expect(await selectedText(viewFilter)).toBe('Offen gesamt')
  })

  it('kombiniert Ansicht und Modul: Modulwechsel behält die Ansicht', async () => {
    renderView(TASK_VIEWS.UPCOMING, { moduleId: ANALYSIS.id })
    await waitFor(async () => expect(await rows()).toHaveLength(2))

    fireEvent.change(await moduleFilter(), { target: { value: STATISTICS.id } })

    await waitFor(() => expect(new URLSearchParams(window.location.search).get('modul')).toBe(STATISTICS.id))
    expect(viewParam()).toBe(TASK_VIEWS.UPCOMING)
    await waitFor(async () => expect(await titles()).toEqual(['Statistik heute']))
    expect(await selectedText(viewFilter)).toBe('Anstehend (7 Tage)')

    fireEvent.change(await moduleFilter(), { target: { value: '' } })
    await waitFor(async () => expect(await rows()).toHaveLength(3))
    expect(window.location.search).toBe(`?ansicht=${TASK_VIEWS.UPCOMING}`)
  })

  it('zeigt das Statusfeld ohne Module nur, solange eine Ansicht aktiv ist', async () => {
    renderView(TASK_VIEWS.OPEN, { modules: [] })

    expect(await selectedText(viewFilter)).toBe('Offen gesamt')
    expect(screen.queryByRole('combobox', { name: 'Nach Modul filtern' })).toBeNull()

    fireEvent.change(await viewFilter(), { target: { value: '' } })
    await waitFor(() => expect(screen.queryByRole('combobox', { name: 'Nach Status filtern' })).toBeNull())
  })

  it('blendet eine erledigte Aufgabe aus und zeigt dann "Keine überfälligen Aufgaben"', async () => {
    renderView(TASK_VIEWS.OVERDUE)
    tasksService.changeTaskStatus.mockResolvedValue({ ...YESTERDAY, status: 'done', urgency: null })
    const [row] = await rows()

    fireEvent.click(within(row).getByRole('button', { name: /Status von „Gestern fällig“/ }))
    fireEvent.click(within(row).getByRole('menuitemradio', { name: 'Done' }))

    expect(await screen.findByRole('heading', { name: 'Keine überfälligen Aufgaben' })).toBeDefined()
    expect(screen.getByText('Mit „Status: alle“ siehst du wieder alle Aufgaben.')).toBeDefined()
  })

  it('blendet eine Aufgabe aus, deren neue Frist nicht mehr zur Ansicht passt', async () => {
    renderView(TASK_VIEWS.UPCOMING)
    tasksService.updateTask.mockResolvedValue({ ...TODAY, deadline: '2026-12-30', daysUntilDeadline: 15, urgency: 'normal' })
    const [today] = await rows()

    fireEvent.click(within(today).getByRole('button', { name: 'Aufgabe „Heute fällig“ bearbeiten' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Aufgabe bearbeiten' }))
    fireEvent.click(dialog.getByRole('button', { name: 'Speichern' }))

    await waitFor(async () => expect(await titles()).toEqual(['Statistik heute', 'In 7 Tagen']))
  })

  it('zeigt eine passende Meldung, wenn keine Aufgabe zur Ansicht passt', async () => {
    renderView(TASK_VIEWS.OVERDUE, { tasks: [TODAY, DONE_OVERDUE] })

    expect(await screen.findByRole('heading', { name: 'Keine überfälligen Aufgaben' })).toBeDefined()
  })
})
