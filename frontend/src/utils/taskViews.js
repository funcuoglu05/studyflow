import { TASK_VIEWS } from '../routes/paths'
import { isDone } from './taskDisplay'

// Wie DASHBOARD_LIMITS.upcomingMaxDays im Backend: "anstehend" = Frist heute bis einschließlich in 7 Tagen.
export const UPCOMING_MAX_DAYS = 7

const isOpen = (task) => !isDone(task)

/**
 * Ansichten der Aufgabenübersicht mit denselben Regeln wie GET /api/dashboard.
 * daysUntilDeadline berechnet das Backend (Kalendertage, Europe/Berlin), deshalb stimmen die Zahlen überein.
 */
const VIEWS = Object.freeze([
  {
    value: TASK_VIEWS.OVERDUE,
    label: 'Überfällig',
    emptyTitle: 'Keine überfälligen Aufgaben',
    matches: (task) => isOpen(task) && task.daysUntilDeadline < 0,
  },
  {
    value: TASK_VIEWS.UPCOMING,
    label: 'Anstehend (7 Tage)',
    emptyTitle: 'Keine anstehenden Aufgaben',
    matches: (task) => isOpen(task) && task.daysUntilDeadline >= 0 && task.daysUntilDeadline <= UPCOMING_MAX_DAYS,
  },
  {
    value: TASK_VIEWS.OPEN,
    label: 'Offen gesamt',
    emptyTitle: 'Keine offenen Aufgaben',
    matches: isOpen,
  },
])

/** Optionen für das Auswahlfeld der Aufgabenübersicht. */
export const TASK_VIEW_OPTIONS = Object.freeze(VIEWS.map(({ value, label }) => ({ value, label })))

/** Ansicht zum URL-Wert oder null (kein oder unbekannter Wert: alle Aufgaben). */
export const getTaskView = (value) => VIEWS.find((view) => view.value === value) ?? null

/** Nur die Aufgaben der Ansicht; ohne Ansicht alle. */
export const filterByView = (tasks, view) => (view ? tasks.filter(view.matches) : tasks)
