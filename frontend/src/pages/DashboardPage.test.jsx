// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { getMe } from '../api/authService'
import { getDashboard } from '../api/dashboardService'
import { listModules } from '../api/modulesService'
import * as tasksService from '../api/tasksService'
import { moduleTasksPath, PATHS, TASK_VIEWS, taskViewPath } from '../routes/paths'
import { DASHBOARD_TITLE } from './DashboardPage'

vi.mock('../api/authService', () => ({ getMe: vi.fn() }))
vi.mock('../api/dashboardService', () => ({ getDashboard: vi.fn() }))
vi.mock('../api/modulesService', () => ({ listModules: vi.fn() }))
vi.mock('../api/tasksService', () => ({
  listTasks: vi.fn(),
  listModuleTasks: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  changeTaskStatus: vi.fn(),
  deleteTask: vi.fn(),
}))

const ANALYSIS = { id: 'm1', name: 'Analysis', icon: 'Sigma', openTaskCount: 1 }
const PHYSICS = { id: 'm2', name: 'Physik', icon: 'Atom', openTaskCount: 0 }

function makeTask(overrides) {
  return {
    id: 't1',
    title: 'Übungsblatt 2',
    description: '',
    deadline: '2026-12-15',
    priority: 'high',
    status: 'in_progress',
    moduleId: ANALYSIS.id,
    module: ANALYSIS,
    daysUntilDeadline: -1,
    urgency: 'critical',
    ...overrides,
  }
}

const SHEET = makeTask()
const WEEK = ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'].map(
  (date, index) => ({ date, count: index === 1 ? 1 : 0 }),
)

function makeDashboard(overrides = {}) {
  return {
    counts: { overdue: 1, upcoming: 3, open: 9, done: 12 },
    overdue: [SHEET],
    upcoming: [],
    open: [],
    nextDeadlines: [SHEET],
    week: WEEK,
    ...overrides,
  }
}

const EMPTY_DASHBOARD = makeDashboard({
  counts: { overdue: 0, upcoming: 0, open: 0, done: 0 },
  overdue: [],
  nextDeadlines: [],
  week: WEEK.map(({ date }) => ({ date, count: 0 })),
})

function renderDashboard({ dashboard = makeDashboard(), modules = [ANALYSIS, PHYSICS] } = {}) {
  getDashboard.mockResolvedValue(dashboard)
  listModules.mockResolvedValue(modules)
  window.history.pushState({}, '', PATHS.DASHBOARD)
  return render(<App />)
}

const deadlines = async () => within(await screen.findByRole('region', { name: /Nächste Abgaben/ }))

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getMe.mockResolvedValue({ name: 'Lea Schmidt' })
  })

  afterEach(cleanup)

  // Reihenfolge der Karten im DOM = Tastatur-Reihenfolge
  const cardOrder = async () => {
    await screen.findByRole('region', { name: 'Fortschritt' })
    return screen.getAllByRole('region').map((region) => within(region).getByRole('heading', { level: 2 }).textContent)
  }

  it('zeigt ab 1024 px links Fortschritt und Abgaben, rechts Woche und Module', async () => {
    renderDashboard()

    expect(await cardOrder()).toEqual([
      'Fortschritt',
      'Nächste Abgaben(nach Dringlichkeit)',
      'Diese Woche',
      'Module auf einen Blick',
    ])
    const columns = screen.getByRole('region', { name: 'Fortschritt' }).parentElement.parentElement.children
    expect(columns).toHaveLength(2)
    expect(within(columns[0]).getAllByRole('link', { name: /Aufgabe/ })).toHaveLength(3)
    expect(within(columns[1]).getByRole('region', { name: 'Diese Woche' })).toBeDefined()
  })

  it('zeigt die Karten auf dem Smartphone untereinander in der Reihenfolge des Prototyps', async () => {
    vi.stubGlobal('matchMedia', (query) => ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} }))
    try {
      renderDashboard()

      expect(await cardOrder()).toEqual([
        'Fortschritt',
        'Diese Woche',
        'Nächste Abgaben(nach Dringlichkeit)',
        'Module auf einen Blick',
      ])
      const stack = screen.getByRole('region', { name: 'Fortschritt' }).parentElement
      expect(stack.firstElementChild.querySelectorAll('a[href*="ansicht="]')).toHaveLength(3)
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('begrüßt mit dem Vornamen und setzt den Seitentitel', async () => {
    renderDashboard()

    const heading = await screen.findByRole('heading', { level: 1 })
    expect(heading.textContent).toBe('Hallo Lea! Das steht als Nächstes an:')
    expect(document.title).toBe(DASHBOARD_TITLE)
  })

  it('zeigt die drei Kacheln mit Singular und Plural und verlinkt die passende Ansicht', async () => {
    renderDashboard()

    const overdue = await screen.findByRole('link', { name: 'Überfällig: 1 Aufgabe' })
    const upcoming = screen.getByRole('link', { name: 'Anstehend (7 Tage): 3 Aufgaben' })
    const open = screen.getByRole('link', { name: 'Offen gesamt: 9 Aufgaben' })
    expect(overdue.getAttribute('href')).toBe('/tasks?ansicht=ueberfaellig')
    expect(upcoming.getAttribute('href')).toBe('/tasks?ansicht=anstehend')
    expect(open.getAttribute('href')).toBe('/tasks?ansicht=offen')
  })

  describe('Kachel -> Aufgabenansicht: gleiche Anzahl wie auf der Kachel', () => {
    // Liste wie vom Backend: Tage bis zur Frist -1, 0, 7, 8 und eine erledigte Aufgabe
    const TASKS = [
      makeTask({ id: 'a', title: 'Gestern', daysUntilDeadline: -1 }),
      makeTask({ id: 'b', title: 'Heute', deadline: '2026-12-16', daysUntilDeadline: 0 }),
      makeTask({ id: 'c', title: 'In 7 Tagen', deadline: '2026-12-23', daysUntilDeadline: 7, urgency: 'elevated' }),
      makeTask({ id: 'd', title: 'In 8 Tagen', deadline: '2026-12-24', daysUntilDeadline: 8, urgency: 'elevated' }),
      makeTask({ id: 'e', title: 'Erledigt', status: 'done', urgency: null }),
    ]
    const COUNTS = { overdue: 1, upcoming: 2, open: 4, done: 1 }

    it.each([
      ['Überfällig: 1 Aufgabe', TASK_VIEWS.OVERDUE, 'Überfällig', 1],
      ['Anstehend (7 Tage): 2 Aufgaben', TASK_VIEWS.UPCOMING, 'Anstehend (7 Tage)', 2],
      ['Offen gesamt: 4 Aufgaben', TASK_VIEWS.OPEN, 'Offen gesamt', 4],
    ])('%s führt zur Ansicht %s', async (tileName, view, selected, count) => {
      tasksService.listTasks.mockResolvedValue(TASKS)
      renderDashboard({ dashboard: makeDashboard({ counts: COUNTS }) })

      fireEvent.click(await screen.findByRole('link', { name: tileName }))

      const filter = await screen.findByRole('combobox', { name: 'Nach Status filtern' })
      expect(filter.options[filter.selectedIndex].textContent).toBe(selected)
      expect(window.location.pathname + window.location.search).toBe(taskViewPath(view))
      const list = within(await screen.findByRole('region', { name: 'Aufgaben' }))
      expect(list.getAllByRole('listitem')).toHaveLength(count)
    })
  })

  it('berechnet den Fortschritt aus den Zählern und verlinkt die Statistik', async () => {
    renderDashboard()

    const bar = await screen.findByRole('progressbar', { name: 'Erledigte Aufgaben' })
    expect(bar.getAttribute('aria-valuenow')).toBe('57')
    expect(screen.getByText('12 von 21 Aufgaben erledigt (57 %)')).toBeDefined()
    // Smartphone: kurze Zeile oben rechts, kein zusätzlicher Text unter dem Balken
    const card = within(screen.getByRole('region', { name: 'Fortschritt' }))
    expect(card.getByText('12 von 21 erledigt (57 %)').className).toContain('whitespace-nowrap')
    expect(card.queryByText('Aufgaben erledigt')).toBeNull()

    fireEvent.click(screen.getByRole('link', { name: 'Statistik ansehen' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Statistik' })).toBeDefined()
    expect(window.location.pathname).toBe(PATHS.STATISTICS)
  })

  it('markiert in der Woche die Tage mit offenen Aufgaben', async () => {
    renderDashboard()

    const week = within(await screen.findByRole('region', { name: 'Diese Woche' }))
    expect(week.getAllByRole('listitem')).toHaveLength(7)
    expect(week.getAllByRole('link')).toHaveLength(7)
    expect(week.getByRole('link', { name: 'Dienstag, 15. Dezember: 1 offene Aufgabe, im Kalender öffnen' })).toBeDefined()
    expect(
      week.getByRole('link', { name: 'Montag, 14. Dezember: keine offenen Aufgaben, im Kalender öffnen' }),
    ).toBeDefined()
  })

  it('öffnet beim Klick auf einen Tag den Kalender mit dem Datum, auch ohne Aufgaben', async () => {
    renderDashboard()

    const week = within(await screen.findByRole('region', { name: 'Diese Woche' }))
    const monday = week.getByRole('link', { name: /^Montag, 14\. Dezember/ })
    expect(monday.getAttribute('href')).toBe('/calendar?datum=2026-12-14')

    fireEvent.click(week.getByRole('link', { name: /^Dienstag, 15\. Dezember/ }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Kalender' })).toBeDefined()
    expect(window.location.pathname).toBe(PATHS.CALENDAR)
    expect(window.location.search).toBe('?datum=2026-12-15')
  })

  it('zeigt die nächsten Abgaben mit Modul, Frist und Dringlichkeit', async () => {
    renderDashboard()

    const list = await deadlines()
    const [row] = list.getAllByRole('listitem')
    expect(within(row).getByText('Analysis')).toBeDefined()
    expect(within(row).getByText('Kritisch')).toBeDefined()
    expect(row.textContent).toContain('Frist: Di, 15.12. (überfällig)')
  })

  it('hakt per Kästchen ab, animiert die Zeile und stellt mit "Rückgängig" den vorherigen Status wieder her', async () => {
    renderDashboard()
    const list = await deadlines()
    tasksService.changeTaskStatus.mockResolvedValue({ ...SHEET, status: 'done' })
    getDashboard.mockResolvedValue(EMPTY_DASHBOARD)

    const checkbox = list.getByRole('checkbox', { name: '„Übungsblatt 2“ als erledigt markieren' })
    fireEvent.click(checkbox)

    // Sofort: Speichern läuft, Kästchen gefüllt, Titel wird durchgestrichen, Zeile nicht bedienbar
    expect(tasksService.changeTaskStatus).toHaveBeenCalledWith(SHEET.id, 'done')
    const row = checkbox.closest('li')
    expect(checkbox.checked).toBe(true)
    expect(row.dataset.phase).toBe('checked')
    expect(row.hasAttribute('inert')).toBe(true)
    expect(list.getByText('Übungsblatt 2').className).toContain('bg-[length:100%_2px]')
    expect(screen.getByRole('link', { name: 'Überfällig: 1 Aufgabe' })).toBeDefined() // Daten noch nicht getauscht

    const status = await screen.findByText('Aufgabe erledigt', {}, { timeout: 3000 })
    expect(status.closest('[role="status"]')).not.toBeNull()
    expect(list.queryByText('Übungsblatt 2')).toBeNull()
    expect(screen.getByRole('link', { name: 'Überfällig: 0 Aufgaben' })).toBeDefined()

    getDashboard.mockResolvedValue(makeDashboard())
    fireEvent.click(screen.getByRole('button', { name: 'Rückgängig' }))

    await waitFor(() => expect(tasksService.changeTaskStatus).toHaveBeenLastCalledWith(SHEET.id, 'in_progress'))
    expect(await list.findByText('Übungsblatt 2')).toBeDefined()
    await waitFor(() => expect(screen.queryByText('Aufgabe erledigt')).toBeNull())
  })

  it('holt die Zeile zurück und zeigt den Fehler, wenn das Speichern fehlschlägt', async () => {
    renderDashboard()
    const list = await deadlines()
    tasksService.changeTaskStatus.mockRejectedValue(new Error('Der Server ist nicht erreichbar.'))

    const checkbox = list.getByRole('checkbox', { name: '„Übungsblatt 2“ als erledigt markieren' })
    fireEvent.click(checkbox)

    expect(await screen.findByRole('alert')).toBeDefined()
    expect(screen.getByText('Der Server ist nicht erreichbar.')).toBeDefined()
    const row = checkbox.closest('li')
    expect(checkbox.checked).toBe(false)
    expect(row.hasAttribute('inert')).toBe(false)
    expect(row.dataset.phase).toBeUndefined()
    expect(list.getByText('Übungsblatt 2').className).toContain('bg-[length:0%_2px]')
    expect(getDashboard).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('Aufgabe erledigt')).toBeNull()
  })

  it('öffnet per Klick auf den Titel "Aufgabe bearbeiten" und aktualisiert danach alle Bereiche', async () => {
    renderDashboard()
    const list = await deadlines()

    // Klickfläche des Titels bedeckt die ganze Zeile, ohne Hover-Effekt; das Kästchen liegt darüber
    const title = list.getByRole('button', { name: '„Übungsblatt 2“ bearbeiten' })
    expect(title.className).toContain('after:absolute after:inset-0')
    expect(title.className).not.toMatch(/hover:/)
    expect(list.getByRole('checkbox', { name: '„Übungsblatt 2“ als erledigt markieren' }).parentElement.className).toContain('z-1')
    fireEvent.click(title)

    const dialog = within(await screen.findByRole('dialog', { name: 'Aufgabe bearbeiten' }))
    expect(dialog.getByLabelText(/Titel/).value).toBe('Übungsblatt 2')

    tasksService.updateTask.mockResolvedValue({ ...SHEET, title: 'Übungsblatt 3' })
    getDashboard.mockResolvedValue(makeDashboard({ nextDeadlines: [{ ...SHEET, title: 'Übungsblatt 3' }] }))
    fireEvent.change(dialog.getByLabelText(/Titel/), { target: { value: 'Übungsblatt 3' } })
    fireEvent.click(dialog.getByRole('button', { name: 'Speichern' }))

    expect(await list.findByText('Übungsblatt 3')).toBeDefined()
    expect(tasksService.updateTask).toHaveBeenCalledWith(SHEET.id, expect.objectContaining({ title: 'Übungsblatt 3' }))
    expect(getDashboard).toHaveBeenCalledTimes(2)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('öffnet "Neue Aufgabe" mit leerem Formular', async () => {
    renderDashboard()
    await deadlines()

    fireEvent.click(screen.getByRole('button', { name: 'Neue Aufgabe' }))

    const dialog = within(await screen.findByRole('dialog', { name: 'Neue Aufgabe' }))
    expect(dialog.getByLabelText(/Titel/).value).toBe('')
    expect(dialog.getByLabelText(/Modul/).value).toBe('')
  })

  it('löscht nach Bestätigung, animiert die Zeile ohne Häkchen und lädt erst danach neu', async () => {
    renderDashboard()
    const list = await deadlines()
    let finishDelete
    tasksService.deleteTask.mockReturnValue(new Promise((resolve) => (finishDelete = resolve)))
    getDashboard.mockResolvedValue(EMPTY_DASHBOARD)

    fireEvent.click(list.getByRole('button', { name: 'Aufgabe „Übungsblatt 2“ löschen' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Aufgabe löschen?' }))
    fireEvent.click(dialog.getByRole('button', { name: 'Endgültig löschen' }))

    // Während des Löschens: Fenster offen mit "Wird gelöscht…", noch keine Animation
    expect(await dialog.findByRole('button', { name: 'Wird gelöscht…' })).toBeDefined()
    expect(tasksService.deleteTask).toHaveBeenCalledWith(SHEET.id)
    const checkbox = list.getByRole('checkbox', { name: '„Übungsblatt 2“ als erledigt markieren' })
    const row = checkbox.closest('li')
    expect(row.dataset.phase).toBeUndefined()

    // Erfolg: Fenster schließt, dieselbe Animation wie beim Abhaken, aber das Kästchen bleibt leer
    await act(async () => finishDelete(null))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(row.dataset.phase).toBe('checked')
    expect(row.hasAttribute('inert')).toBe(true)
    expect(checkbox.checked).toBe(false)
    expect(list.getByText('Übungsblatt 2').className).toContain('bg-[length:100%_2px]')
    expect(getDashboard).toHaveBeenCalledTimes(1) // Daten erst nach der Animation neu laden

    await waitFor(() => expect(row.dataset.phase).toBe('collapsing'))
    expect(checkbox.checked).toBe(false)
    expect(getDashboard).toHaveBeenCalledTimes(1)

    await waitFor(() => expect(list.queryByText('Übungsblatt 2')).toBeNull(), { timeout: 3000 })
    expect(getDashboard).toHaveBeenCalledTimes(2)
    expect(tasksService.deleteTask).toHaveBeenCalledTimes(1)
    expect(tasksService.changeTaskStatus).not.toHaveBeenCalled()
    expect(screen.queryByText('Aufgabe erledigt')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Rückgängig' })).toBeNull()
    await waitFor(() => expect(document.activeElement.textContent).toContain('Nächste Abgaben'))
    expect(document.activeElement.tagName).toBe('H2')
  })

  it('lässt das Fenster mit Fehler offen und die Zeile unverändert, wenn das Löschen fehlschlägt', async () => {
    renderDashboard()
    const list = await deadlines()
    tasksService.deleteTask.mockRejectedValue(new Error('Die Aufgabe konnte nicht gelöscht werden.'))

    fireEvent.click(list.getByRole('button', { name: 'Aufgabe „Übungsblatt 2“ löschen' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Aufgabe löschen?' }))
    fireEvent.click(dialog.getByRole('button', { name: 'Endgültig löschen' }))

    expect(await dialog.findByText('Die Aufgabe konnte nicht gelöscht werden.')).toBeDefined()
    expect(dialog.getByRole('button', { name: 'Endgültig löschen' })).toBeDefined()
    const row = list.getByText('Übungsblatt 2').closest('li')
    expect(row.dataset.phase).toBeUndefined()
    expect(row.hasAttribute('inert')).toBe(false)
    expect(getDashboard).toHaveBeenCalledTimes(1)
  })

  it('zeigt höchstens 6 Module mit "x offen" und erst dann "Alle Module ansehen"', async () => {
    const modules = Array.from({ length: 7 }, (_, index) => ({ id: `m${index}`, name: `Modul ${index}`, openTaskCount: index }))
    renderDashboard({ modules })

    const card = within(await screen.findByRole('region', { name: 'Module auf einen Blick' }))
    expect(card.getAllByRole('listitem')).toHaveLength(6)
    expect(card.getByRole('link', { name: 'Modul 2: 2 offen – Aufgaben anzeigen' }).getAttribute('href')).toBe(moduleTasksPath('m2'))
    expect(card.getByRole('link', { name: 'Alle Module ansehen' }).getAttribute('href')).toBe(PATHS.MODULES)
  })

  it('zeigt "Alle Module ansehen" nicht bei höchstens 6 Modulen', async () => {
    renderDashboard()

    const card = within(await screen.findByRole('region', { name: 'Module auf einen Blick' }))
    expect(card.getByText('1 offen')).toBeDefined()
    expect(card.queryByRole('link', { name: 'Alle Module ansehen' })).toBeNull()
  })

  it('zeigt einen leeren Zustand ohne Aufgaben und ohne Module (0 %)', async () => {
    renderDashboard({ dashboard: EMPTY_DASHBOARD, modules: [] })

    const card = within(await screen.findByRole('region', { name: /Nächste Abgaben/ }))
    expect(card.getByRole('heading', { level: 3, name: 'Noch keine Aufgaben' })).toBeDefined()
    expect(card.getByText('Lege über „Neue Aufgabe“ deine erste Aufgabe an.').className).toContain('text-ink-muted')
    expect(card.queryByText('Gut gemacht! Gerade steht nichts an.')).toBeNull()
    expect(card.queryByRole('button')).toBeNull()
    expect(screen.getByText(/Noch keine Module/)).toBeDefined()
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('0')
    expect(screen.getByText('0 von 0 Aufgaben erledigt (0 %)')).toBeDefined()
  })

  it('zeigt "Alle Aufgaben erledigt!" mit Häkchen und Lob, wenn alle Aufgaben erledigt sind', async () => {
    renderDashboard({
      dashboard: makeDashboard({ counts: { overdue: 0, upcoming: 0, open: 0, done: 3 }, overdue: [], nextDeadlines: [] }),
    })

    const region = await screen.findByRole('region', { name: /Nächste Abgaben/ })
    const card = within(region)
    const title = card.getByRole('heading', { level: 3, name: 'Alle Aufgaben erledigt!' })
    expect(title.className).toContain('text-ink')
    expect(card.getByText('Gut gemacht! Gerade steht nichts an.').className).toContain('text-ink-muted')
    expect(card.queryByText('Noch keine Aufgaben')).toBeNull()
    expect(card.queryByRole('list')).toBeNull()
    expect(card.queryByRole('button')).toBeNull()
    // Icon nur Dekoration; Einblenden nur ohne prefers-reduced-motion
    const content = title.parentElement
    expect(content.querySelector('svg').getAttribute('aria-hidden')).toBe('true')
    expect(content.className).toContain('motion-safe:animate-fade-in')
    // Ab 1024 px: Karte mindestens 290 px hoch (nur min-height), Inhalt mittig im freien Bereich
    expect(region.className).toContain('lg:min-h-[290px]')
    expect(region.className).not.toMatch(/(^|\s)(lg:)?h-\[/)
    expect(content.className).toContain('items-center')
    expect(content.className).toContain('justify-center')
  })

  it('zeigt beim Laden einen Hinweis und bei einem Fehler "Erneut versuchen"', async () => {
    getDashboard.mockRejectedValueOnce(new Error('Der Server ist nicht erreichbar.'))
    renderDashboard()

    expect(await screen.findByText('Übersicht wird geladen…')).toBeDefined()
    expect(await screen.findByRole('alert')).toBeDefined()
    expect(screen.getByText('Der Server ist nicht erreichbar.')).toBeDefined()

    getDashboard.mockResolvedValue(makeDashboard())
    fireEvent.click(screen.getByRole('button', { name: 'Erneut versuchen' }))

    expect(await deadlines()).toBeDefined()
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
