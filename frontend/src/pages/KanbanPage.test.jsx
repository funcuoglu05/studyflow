// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { getMe } from '../api/authService'
import { listModules } from '../api/modulesService'
import * as tasksService from '../api/tasksService'
import { moduleTasksPath, PATHS } from '../routes/paths'
import { formatShortDate } from '../utils/taskDisplay'
import { KANBAN_TITLE } from './KanbanPage'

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

const ANALYSIS = { id: 'm1', name: 'Analysis', code: 'MAT-101', icon: 'Sigma' }
const STATISTICS = { id: 'm2', name: 'Statistik', code: null, icon: 'ChartColumn' }

function makeTask(overrides) {
  return {
    id: 't1',
    title: 'Übungsblatt 2',
    description: '',
    deadline: '2099-01-15',
    priority: 'medium',
    status: 'todo',
    moduleId: ANALYSIS.id,
    module: { id: ANALYSIS.id, name: ANALYSIS.name, code: ANALYSIS.code },
    daysUntilDeadline: 30,
    urgency: 'elevated',
    completedAt: null,
    ...overrides,
  }
}

const SHEET = makeTask()
const ESSAY = makeTask({ id: 't2', title: 'Essay', deadline: '2099-02-04', urgency: 'normal', moduleId: STATISTICS.id, module: { id: STATISTICS.id, name: STATISTICS.name, code: null } })
const OVERDUE = makeTask({ id: 't3', title: 'Protokoll', deadline: '2000-01-10', daysUntilDeadline: -5, urgency: 'critical', status: 'in_progress' })
const DONE = makeTask({ id: 't4', title: 'Referat', deadline: '2000-01-03', daysUntilDeadline: -12, urgency: null, status: 'done' })
const ALL_TASKS = [DONE, ESSAY, OVERDUE, SHEET]

function renderKanban({ tasks = ALL_TASKS, modules = [ANALYSIS, STATISTICS], path = PATHS.KANBAN } = {}) {
  tasksService.listTasks.mockResolvedValue(tasks)
  tasksService.listModuleTasks.mockImplementation(async (moduleId) => tasks.filter((task) => task.moduleId === moduleId))
  listModules.mockResolvedValue(modules)
  window.history.pushState({}, '', path)
  return render(<App />)
}

const column = (label) => screen.getByRole('region', { name: new RegExp(`^${label} \\(\\d+\\)$`) })
const findColumn = async (label) => screen.findByRole('region', { name: new RegExp(`^${label} \\(\\d+\\)$`) })
const cards = (label) => within(column(label)).queryAllByRole('listitem')
const titlesIn = (label) => cards(label).map((card) => within(card).getByRole('button', { name: /bearbeiten$/ }).textContent)
const cardOf = (title) => screen.getByRole('button', { name: `„${title}“ bearbeiten` }).closest('li')
const statusButton = (title) => within(cardOf(title)).getByRole('button', { name: new RegExp(`^Status von „${title}“ ändern`) })
const chooseStatus = (title, label) => {
  fireEvent.click(statusButton(title))
  fireEvent.click(screen.getByRole('menuitemradio', { name: label }))
}
const deferred = () => {
  let resolve
  let reject
  const promise = new Promise((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

describe('Kanban-Board', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getMe.mockResolvedValue({ name: 'Lea' })
  })

  afterEach(cleanup)

  it('zeigt drei Spalten mit der Anzahl ihrer Karten, sortiert wie auf "Alle Aufgaben"', async () => {
    renderKanban()

    expect(await screen.findByRole('heading', { level: 1, name: 'Kanban-Board' })).toBeDefined()
    await findColumn('To Do')
    expect(screen.getByRole('heading', { level: 2, name: 'To Do (2)' })).toBeDefined()
    expect(screen.getByRole('heading', { level: 2, name: 'In Progress (1)' })).toBeDefined()
    expect(screen.getByRole('heading', { level: 2, name: 'Done (1)' })).toBeDefined()
    // erhöht vor normal (sortTasks)
    expect(titlesIn('To Do')).toEqual(['Übungsblatt 2', 'Essay'])
    expect(titlesIn('In Progress')).toEqual(['Protokoll'])
    expect(titlesIn('Done')).toEqual(['Referat'])
    await waitFor(() => expect(document.title).toBe(KANBAN_TITLE))
  })

  it('zeigt Modul, Frist (grau, überfällig rot) und Dringlichkeit; Done mit grauer Pill "–"', async () => {
    renderKanban()
    await findColumn('To Do')

    const sheet = cardOf('Übungsblatt 2')
    expect(within(sheet).getByText('Analysis')).toBeDefined()
    const sheetDate = within(sheet).getByText(formatShortDate(SHEET.deadline))
    expect(sheetDate.parentElement.textContent).toBe(`Frist: ${formatShortDate(SHEET.deadline)}`)
    expect(sheetDate.className).not.toContain('text-tone-red')
    expect(sheetDate.closest('p').className).toContain('text-ink-muted')
    expect(within(sheet).getByText('Erhöht')).toBeDefined()

    const overdueDate = within(cardOf('Protokoll')).getByText(formatShortDate(OVERDUE.deadline))
    expect(overdueDate.className).toContain('text-tone-red')
    expect(within(cardOf('Protokoll')).getByText(/überfällig/)).toBeDefined()

    const done = cardOf('Referat')
    const doneDate = within(done).getByText(formatShortDate(DONE.deadline))
    expect(doneDate.className).not.toContain('text-tone-red')
    const dash = within(done).getByText('–')
    expect(dash.parentElement.className).toContain('bg-badge-idle-bg')
    expect(within(done).getByText('Keine Dringlichkeit (erledigt)')).toBeDefined()
    expect(statusButton('Referat').getAttribute('aria-label')).toBe('Status von „Referat“ ändern')
  })

  it('öffnet per Klick auf die Pill die Status-Auswahl (nicht den Dialog) und verschiebt die Karte sofort', async () => {
    const saving = deferred()
    tasksService.changeTaskStatus.mockReturnValue(saving.promise)
    renderKanban()
    await findColumn('To Do')

    const pill = statusButton('Übungsblatt 2')
    expect(pill.getAttribute('aria-label')).toBe('Status von „Übungsblatt 2“ ändern, Dringlichkeit: Erhöht')
    expect(pill.getAttribute('aria-haspopup')).toBe('menu')
    expect(pill.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(pill)
    expect(pill.getAttribute('aria-expanded')).toBe('true')
    expect(screen.queryByRole('dialog')).toBeNull()
    const menu = screen.getByRole('menu', { name: 'Status' })
    expect(within(menu).getByRole('menuitemradio', { name: 'To Do' }).getAttribute('aria-checked')).toBe('true')

    fireEvent.click(within(menu).getByRole('menuitemradio', { name: 'Done' }))
    // Sofort in Done (nach Frist sortiert), noch bevor der Server antwortet; erledigt ohne Dringlichkeit
    expect(titlesIn('Done')).toEqual(['Referat', 'Übungsblatt 2'])
    expect(screen.getByRole('heading', { level: 2, name: 'To Do (1)' })).toBeDefined()
    expect(within(cardOf('Übungsblatt 2')).getByText('–')).toBeDefined()
    expect(screen.queryByRole('menu')).toBeNull()
    expect(document.activeElement).toBe(statusButton('Übungsblatt 2'))
    expect(screen.getByText('Karte „Übungsblatt 2“ ist jetzt in der Spalte Done.')).toBeDefined()
    await waitFor(() => expect(tasksService.changeTaskStatus).toHaveBeenCalledWith('t1', 'done'))

    await act(async () => saving.resolve({ ...SHEET, status: 'done', urgency: null }))
    expect(titlesIn('Done')).toEqual(['Referat', 'Übungsblatt 2'])
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('übernimmt Status und Dringlichkeit aus der Antwort des Servers', async () => {
    tasksService.changeTaskStatus.mockResolvedValue({ ...DONE, status: 'todo', urgency: 'critical' })
    renderKanban()
    await findColumn('Done')

    chooseStatus('Referat', 'To Do')

    await waitFor(() => expect(within(cardOf('Referat')).getByText('Kritisch')).toBeDefined())
    expect(titlesIn('To Do')).toEqual(['Referat', 'Übungsblatt 2', 'Essay'])
  })

  it('bringt die Karte zurück und zeigt einen Hinweis, wenn das Speichern fehlschlägt', async () => {
    tasksService.changeTaskStatus.mockRejectedValue(new Error('Der Server ist nicht erreichbar.'))
    renderKanban()
    await findColumn('To Do')

    chooseStatus('Essay', 'In Progress')
    expect(titlesIn('In Progress')).toEqual(['Protokoll', 'Essay'])

    expect((await screen.findByRole('alert')).textContent).toBe('Der Server ist nicht erreichbar.')
    expect(titlesIn('In Progress')).toEqual(['Protokoll'])
    expect(titlesIn('To Do')).toEqual(['Übungsblatt 2', 'Essay'])
  })

  it('sendet nichts, wenn der Status gleich bleibt', async () => {
    renderKanban()
    await findColumn('To Do')

    chooseStatus('Übungsblatt 2', 'To Do')

    expect(tasksService.changeTaskStatus).not.toHaveBeenCalled()
    expect(screen.queryByRole('menu')).toBeNull()
    expect(titlesIn('To Do')).toEqual(['Übungsblatt 2', 'Essay'])
    expect(document.activeElement).toBe(statusButton('Übungsblatt 2'))
  })

  it('schließt die Auswahl mit Escape und gibt den Fokus an die Pill zurück', async () => {
    renderKanban()
    await findColumn('To Do')

    fireEvent.click(statusButton('Essay'))
    await waitFor(() => expect(document.activeElement.getAttribute('role')).toBe('menuitemradio'))
    fireEvent.keyDown(document, { key: 'Escape' })

    expect(screen.queryByRole('menu')).toBeNull()
    expect(document.activeElement).toBe(statusButton('Essay'))
  })

  it('schnelle Wechsel derselben Karte laufen nacheinander und überschreiben sich nicht', async () => {
    const first = deferred()
    const second = deferred()
    tasksService.changeTaskStatus.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise)
    renderKanban()
    await findColumn('To Do')

    chooseStatus('Übungsblatt 2', 'In Progress')
    chooseStatus('Übungsblatt 2', 'Done')
    expect(titlesIn('Done')).toEqual(['Referat', 'Übungsblatt 2'])
    // Der zweite Wechsel wartet auf den ersten
    await waitFor(() => expect(tasksService.changeTaskStatus).toHaveBeenCalledWith('t1', 'in_progress'))
    expect(tasksService.changeTaskStatus).toHaveBeenCalledTimes(1)

    // Die Antwort des ersten Wechsels holt die Karte nicht nach In Progress zurück
    await act(async () => first.resolve({ ...SHEET, status: 'in_progress' }))
    expect(tasksService.changeTaskStatus).toHaveBeenLastCalledWith('t1', 'done')
    expect(titlesIn('Done')).toEqual(['Referat', 'Übungsblatt 2'])

    await act(async () => second.resolve({ ...SHEET, status: 'done', urgency: null }))
    expect(titlesIn('Done')).toEqual(['Referat', 'Übungsblatt 2'])
    expect(titlesIn('In Progress')).toEqual(['Protokoll'])
  })

  it('zeigt in einer leeren Spalte "Karte hier ablegen"', async () => {
    renderKanban({ tasks: [SHEET, ESSAY] })
    await findColumn('To Do')

    expect(screen.getByRole('heading', { level: 2, name: 'In Progress (0)' })).toBeDefined()
    expect(within(column('In Progress')).getByText('Karte hier ablegen')).toBeDefined()
    expect(within(column('Done')).getByText('Karte hier ablegen')).toBeDefined()
    expect(within(column('To Do')).queryByText('Karte hier ablegen')).toBeNull()
    expect(cards('In Progress')).toHaveLength(0)
  })

  it('öffnet per Klick auf die Karte "Aufgabe bearbeiten"; das Modul-Symbol ist kein eigenes Bedienelement', async () => {
    tasksService.updateTask.mockResolvedValue({ ...SHEET, title: 'Übungsblatt 2 (neu)' })
    renderKanban()
    await findColumn('To Do')

    const card = cardOf('Übungsblatt 2')
    const titleButton = within(card).getByRole('button', { name: '„Übungsblatt 2“ bearbeiten' })
    // Die Klickfläche des Titels bedeckt die ganze Karte, auch das Symbol
    expect(titleButton.className).toContain('after:absolute after:inset-0')
    expect(card.className).toContain('relative')
    const icon = card.querySelector('svg').closest('span')
    expect(icon.closest('button')).toBeNull()
    expect(within(card).getAllByRole('button')).toHaveLength(2)

    fireEvent.click(titleButton)
    const dialog = within(await screen.findByRole('dialog', { name: 'Aufgabe bearbeiten' }))
    fireEvent.change(dialog.getByLabelText(/Titel/), { target: { value: 'Übungsblatt 2 (neu)' } })
    fireEvent.click(dialog.getByRole('button', { name: 'Speichern' }))
    expect(await screen.findByRole('button', { name: '„Übungsblatt 2 (neu)“ bearbeiten' })).toBeDefined()
  })

  it('filtert über ?modul=<id>; die Anzahl zählt nur die angezeigten Karten', async () => {
    renderKanban({ path: moduleTasksPath(ANALYSIS.id).replace(PATHS.TASKS, PATHS.KANBAN) })
    await findColumn('To Do')

    expect(tasksService.listModuleTasks).toHaveBeenCalledWith(ANALYSIS.id)
    expect(screen.getByRole('heading', { level: 2, name: 'To Do (1)' })).toBeDefined()
    expect(titlesIn('To Do')).toEqual(['Übungsblatt 2'])
    const select = screen.getByRole('combobox', { name: 'Nach Modul filtern' })
    expect(select.value).toBe(ANALYSIS.id)

    fireEvent.change(select, { target: { value: STATISTICS.id } })
    await waitFor(() => expect(window.location.search).toBe(`?modul=${STATISTICS.id}`))
    await waitFor(() => expect(titlesIn('To Do')).toEqual(['Essay']))
    expect(screen.getByRole('heading', { level: 2, name: 'In Progress (0)' })).toBeDefined()

    fireEvent.change(select, { target: { value: '' } })
    await waitFor(() => expect(titlesIn('To Do')).toEqual(['Übungsblatt 2', 'Essay']))
    expect(window.location.search).toBe('')
  })

  it('meldet ein unbekanntes Modul in der Adresse', async () => {
    renderKanban({ path: `${PATHS.KANBAN}?modul=unbekannt` })

    expect(await screen.findByRole('heading', { name: 'Modul nicht gefunden' })).toBeDefined()
    expect(screen.getByRole('heading', { level: 1, name: 'Kanban-Board' })).toBeDefined()
  })

  it('zeigt ohne Aufgaben den leeren Zustand mit "Neue Aufgabe"', async () => {
    renderKanban({ tasks: [] })

    expect(await screen.findByRole('heading', { name: 'Noch keine Aufgaben' })).toBeDefined()
    expect(screen.queryByRole('region', { name: /^To Do/ })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Neue Aufgabe' }))
    expect(await screen.findByRole('dialog', { name: 'Neue Aufgabe' })).toBeDefined()
  })

  it('ist über die Navigation erreichbar statt "Folgt in Kürze"', async () => {
    renderKanban()

    await findColumn('To Do')
    expect(screen.queryByText(/Folgt in Kürze/)).toBeNull()
    const navLinks = screen.getAllByRole('link', { name: 'Kanban' })
    expect(navLinks.every((link) => link.getAttribute('href') === PATHS.KANBAN)).toBe(true)
  })
})
