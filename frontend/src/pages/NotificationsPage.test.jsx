// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { getMe } from '../api/authService'
import { listModules } from '../api/modulesService'
import * as notificationsService from '../api/notificationsService'
import { notifyTasksChanged } from '../api/taskChanges'
import { PATHS } from '../routes/paths'
import { NOTIFICATIONS_TITLE } from './NotificationsPage'

vi.mock('../api/authService', () => ({ getMe: vi.fn() }))
vi.mock('../api/modulesService', () => ({ listModules: vi.fn() }))
vi.mock('../api/tasksService', () => ({
  listTasks: vi.fn().mockResolvedValue([]),
  listModuleTasks: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  changeTaskStatus: vi.fn(),
  deleteTask: vi.fn(),
}))
vi.mock('../api/notificationsService', () => ({ getNotifications: vi.fn(), markNotificationsRead: vi.fn() }))

const ANALYSIS = { id: 'm1', name: 'Analysis', code: null, icon: 'Sigma' }

function makeNotification(id, kind, daysUntilDeadline, title, read = false) {
  return {
    id,
    kind,
    read,
    task: {
      id,
      title,
      description: '',
      deadline: '2099-01-10',
      priority: 'medium',
      status: 'todo',
      moduleId: ANALYSIS.id,
      module: { id: ANALYSIS.id, name: ANALYSIS.name, code: null },
      daysUntilDeadline,
      urgency: 'critical',
    },
  }
}

const OVERDUE = makeNotification('t1', 'overdue', -3, 'Übungsblatt 2')
const TODAY = makeNotification('t2', 'today', 0, 'Projektbericht')
const LATER = makeNotification('t3', 'upcoming', 4, 'Literaturrecherche', true)
const ALL = [OVERDUE, TODAY, LATER]

const result = (notifications) => ({ notifications, unreadCount: notifications.filter(({ read }) => !read).length })
const markedRead = (notifications, ids) =>
  result(notifications.map((item) => (!ids || ids.includes(item.id) ? { ...item, read: true } : item)))

function renderApp({ notifications = ALL, path = PATHS.NOTIFICATIONS } = {}) {
  notificationsService.getNotifications.mockResolvedValue(result(notifications))
  notificationsService.markNotificationsRead.mockImplementation(async (ids) => markedRead(notifications, ids))
  listModules.mockResolvedValue([ANALYSIS])
  window.history.pushState({}, '', path)
  return render(<App />)
}

const bell = () => screen.getByRole('link', { name: /^Benachrichtigungen/ })
const item = (heading) => screen.getByRole('button', { name: heading }).closest('li')
const filterButton = (name) => screen.getByRole('button', { name })

describe('Benachrichtigungen', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getMe.mockResolvedValue({ name: 'Lea' })
  })

  afterEach(cleanup)

  it('Glocke zeigt die Anzahl ungelesen und führt zur Seite', async () => {
    renderApp({ path: PATHS.KANBAN })

    await waitFor(() => expect(bell().getAttribute('aria-label')).toBe('Benachrichtigungen, 2 ungelesen'))
    expect(bell().parentElement.querySelector('.bg-error')).not.toBeNull()

    fireEvent.click(bell())

    expect(await screen.findByRole('heading', { level: 1, name: 'Benachrichtigungen' })).toBeDefined()
    expect(document.title).toBe(NOTIFICATIONS_TITLE)
    expect(bell().getAttribute('aria-current')).toBe('page')
  })

  it('Glocke ohne Punkt, wenn nichts ungelesen ist', async () => {
    renderApp({ notifications: [LATER], path: PATHS.KANBAN })

    await waitFor(() => expect(notificationsService.getNotifications).toHaveBeenCalled())
    await waitFor(() => expect(bell().getAttribute('aria-label')).toBe('Benachrichtigungen'))
    expect(bell().parentElement.querySelector('.bg-error')).toBeNull()
  })

  it('zeigt Überschrift, Anzahl, Umschalter und die Hinweise mit Texten und Pills', async () => {
    renderApp()

    expect(await screen.findByRole('heading', { level: 2, name: 'Alle Benachrichtigungen' })).toBeDefined()
    expect(screen.getByText('Deine Erinnerungen und anstehenden Abgabefristen auf einen Blick.')).toBeDefined()
    expect(screen.getByText('2 ungelesen')).toBeDefined()
    expect(filterButton('Alle (3)').getAttribute('aria-pressed')).toBe('true')
    expect(filterButton('Ungelesen (2)').getAttribute('aria-pressed')).toBe('false')

    const overdue = within(item('Übungsblatt 2 ist überfällig'))
    // Smartphone kurz, ab 768 px lang (Sichtbarkeit per CSS)
    expect(overdue.getByText('Analysis · Frist: 10.01.99').className).toBe('md:hidden')
    expect(overdue.getByText('Analysis · Abgabefrist: 10.01.99').className).toBe('hidden md:inline')
    expect(overdue.getByText('Die Abgabefrist ist bereits verstrichen.')).toBeDefined()
    expect(overdue.getByText('Überfällig')).toBeDefined()
    expect(overdue.getByText('Ungelesen')).toBeDefined()
    expect(within(item('Projektbericht ist heute fällig')).getByText('Heute')).toBeDefined()
    const later = within(item('Literaturrecherche steht an'))
    expect(later.getByText('In 4 Tagen')).toBeDefined()
    expect(later.queryByText('Ungelesen')).toBeNull()
  })

  it('Filter "Ungelesen" zeigt nur ungelesene, ohne ungelesene "Alles gelesen"', async () => {
    renderApp()
    await screen.findByRole('heading', { level: 2, name: 'Alle Benachrichtigungen' })

    fireEvent.click(filterButton('Ungelesen (2)'))

    expect(screen.queryByRole('button', { name: 'Literaturrecherche steht an' })).toBeNull()
    const card = screen.getByRole('region', { name: 'Alle Benachrichtigungen' })
    expect(within(card).getAllByRole('listitem')).toHaveLength(2)

    fireEvent.click(screen.getByRole('button', { name: 'Alle als gelesen markieren' }))

    expect(await screen.findByRole('heading', { name: 'Alles gelesen' })).toBeDefined()
  })

  it('"Ansehen" markiert den Hinweis als gelesen und öffnet "Aufgabe bearbeiten"', async () => {
    renderApp()
    await screen.findByRole('heading', { level: 2, name: 'Alle Benachrichtigungen' })

    fireEvent.click(screen.getByRole('button', { name: '„Übungsblatt 2“ ansehen' }))

    const dialog = await screen.findByRole('dialog', { name: 'Aufgabe bearbeiten' })
    expect(within(dialog).getByLabelText(/Titel/).value).toBe('Übungsblatt 2')
    expect(notificationsService.markNotificationsRead).toHaveBeenCalledWith(['t1'])
    await waitFor(() => expect(bell().getAttribute('aria-label')).toBe('Benachrichtigungen, 1 ungelesen'))
    expect(within(item('Übungsblatt 2 ist überfällig')).queryByText('Ungelesen')).toBeNull()
  })

  it('Klick auf den Hinweis öffnet ihn ebenfalls; ein gelesener wird nicht erneut markiert', async () => {
    renderApp()
    await screen.findByRole('heading', { level: 2, name: 'Alle Benachrichtigungen' })

    fireEvent.click(screen.getByRole('button', { name: 'Literaturrecherche steht an' }))

    expect(await screen.findByRole('dialog', { name: 'Aufgabe bearbeiten' })).toBeDefined()
    expect(notificationsService.markNotificationsRead).not.toHaveBeenCalled()
  })

  it('"Alle als gelesen markieren" markiert alle und ist danach deaktiviert', async () => {
    renderApp()
    const button = await screen.findByRole('button', { name: 'Alle als gelesen markieren' })
    await waitFor(() => expect(button.disabled).toBe(false))

    fireEvent.click(button)

    await waitFor(() => expect(screen.getByText('0 ungelesen')).toBeDefined())
    expect(notificationsService.markNotificationsRead).toHaveBeenCalledWith(undefined)
    expect(button.disabled).toBe(true)
    expect(bell().getAttribute('aria-label')).toBe('Benachrichtigungen')
  })

  it('Fehler beim Markieren: Meldung, der Hinweis bleibt ungelesen', async () => {
    renderApp()
    await screen.findByRole('heading', { level: 2, name: 'Alle Benachrichtigungen' })
    notificationsService.markNotificationsRead.mockRejectedValue(new Error('kaputt'))

    fireEvent.click(screen.getByRole('button', { name: '„Projektbericht“ ansehen' }))

    expect((await screen.findByRole('alert')).textContent).toMatch(/konnte nicht als gelesen markiert werden/)
    expect(within(item('Projektbericht ist heute fällig')).getByText('Ungelesen')).toBeDefined()
    expect(bell().getAttribute('aria-label')).toBe('Benachrichtigungen, 2 ungelesen')
  })

  it('leerer Zustand ohne Benachrichtigungen', async () => {
    renderApp({ notifications: [] })

    expect(await screen.findByRole('heading', { name: 'Keine Benachrichtigungen' })).toBeDefined()
    expect(screen.getByText('Du hast gerade keine überfälligen oder bald fälligen Aufgaben.')).toBeDefined()
    expect(screen.getByRole('button', { name: 'Alle als gelesen markieren' }).disabled).toBe(true)
  })

  it('Ladefehler: LoadError, Glocke ohne Punkt; "Erneut versuchen" lädt neu', async () => {
    renderApp()
    notificationsService.getNotifications.mockRejectedValueOnce(new Error('Der Server ist nicht erreichbar.'))
    cleanup()
    render(<App />)

    expect((await screen.findByRole('alert')).textContent).toBe('Der Server ist nicht erreichbar.')
    expect(bell().getAttribute('aria-label')).toBe('Benachrichtigungen')
    expect(bell().parentElement.querySelector('.bg-error')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Erneut versuchen' }))

    expect(await screen.findByRole('heading', { level: 2, name: 'Alle Benachrichtigungen' })).toBeDefined()
  })

  it('lädt nach Seitenwechsel, Fensterfokus und Änderungen an Aufgaben neu', async () => {
    renderApp({ path: PATHS.KANBAN })
    await waitFor(() => expect(notificationsService.getNotifications).toHaveBeenCalledTimes(1))

    fireEvent.click(bell())
    await waitFor(() => expect(notificationsService.getNotifications).toHaveBeenCalledTimes(2))

    act(() => window.dispatchEvent(new Event('focus')))
    await waitFor(() => expect(notificationsService.getNotifications).toHaveBeenCalledTimes(3))

    notificationsService.getNotifications.mockResolvedValue(result([TODAY]))
    act(() => notifyTasksChanged())

    await waitFor(() => expect(screen.queryByRole('button', { name: 'Übungsblatt 2 ist überfällig' })).toBeNull())
    expect(notificationsService.getNotifications).toHaveBeenCalledTimes(4)
    expect(bell().getAttribute('aria-label')).toBe('Benachrichtigungen, 1 ungelesen')
  })
})
