import { formatLongDate, todayAsCalendarDate } from './calendarDate'

export const PRIORITY_OPTIONS = Object.freeze([
  { value: 'low', label: 'Niedrig', tone: 'teal' },
  { value: 'medium', label: 'Mittel', tone: 'orange' },
  { value: 'high', label: 'Hoch', tone: 'red' },
])

// Bezeichnungen wie im Entwurf.
export const STATUS_OPTIONS = Object.freeze([
  { value: 'todo', label: 'To Do', tone: 'purple' },
  { value: 'in_progress', label: 'In Progress', tone: 'orange' },
  { value: 'done', label: 'Done', tone: 'teal' },
])

// Dringlichkeit berechnet das Backend (urgencyService); erledigte Aufgaben haben keine (null).
export const URGENCY_OPTIONS = Object.freeze([
  { value: 'critical', label: 'Kritisch', tone: 'red' },
  { value: 'elevated', label: 'Erhöht', tone: 'orange' },
  { value: 'normal', label: 'Normal', tone: 'green' },
])

export const DONE_STATUS = 'done'

const findOption = (options, value) => options.find((option) => option.value === value) ?? options[0]
export const getPriorityOption = (priority) => findOption(PRIORITY_OPTIONS, priority)
export const getStatusOption = (status) => findOption(STATUS_OPTIONS, status)
/** Stufe zur Dringlichkeit oder null (erledigte Aufgabe). */
export const getUrgencyOption = (urgency) => URGENCY_OPTIONS.find((option) => option.value === urgency) ?? null

const WEEKDAYS = Object.freeze(['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'])

/** "2026-12-19" -> "Sa, 19.12." (reines Kalenderdatum, unabhängig von der Zeitzone). */
export function formatDeadline(deadline) {
  const [year, month, day] = deadline.split('-').map(Number)
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()]
  return `${weekday}, ${String(day).padStart(2, '0')}.${String(month).padStart(2, '0')}.`
}

/** Tage bis zur Frist -> "überfällig", "heute", "morgen" oder "in 4 Tagen". */
export function formatDaysUntil(days) {
  if (days < 0) return 'überfällig'
  if (days === 0) return 'heute'
  if (days === 1) return 'morgen'
  return `in ${days} Tagen`
}

// Bis zu so vielen Tagen vor der Frist gilt eine offene Aufgabe als dringend (rote Frist-Pill): heute, morgen.
const DUE_SOON_DAYS = 1
const SHORT_SEPARATOR = ' · '

const isCurrentYear = (deadline, today) => deadline.slice(0, 4) === today.slice(0, 4)

/** Tage bis zur Frist in Kurzform für die Karte: "überfällig", "heute", "morgen" oder "in 15 T.". */
export function formatDaysUntilShort(days) {
  return days > 1 ? `in ${days} T.` : formatDaysUntil(days)
}

/** Kurzes Datum: "17.12.", in einem anderen Jahr "10.01.27". */
export function formatShortDate(deadline, today = todayAsCalendarDate()) {
  const [year, month, day] = deadline.split('-')
  return isCurrentYear(deadline, today) ? `${day}.${month}.` : `${day}.${month}.${year.slice(-2)}`
}

/** Frist-Pill der Karte: "17.12. · morgen", in einem anderen Jahr "10.01.27 · in 25 T."; erledigte nur mit Datum. */
export function formatShortDeadline(task, today = todayAsCalendarDate()) {
  const date = formatShortDate(task.deadline, today)
  return isDone(task) ? date : `${date}${SHORT_SEPARATOR}${formatDaysUntilShort(task.daysUntilDeadline)}`
}

/** Volle Angabe für Screenreader: "Frist Donnerstag, 17. Dezember, morgen"; erledigte nur mit Datum. */
export function describeDeadline(task, today = todayAsCalendarDate()) {
  const date = `Frist ${formatLongDate(task.deadline, { withYear: !isCurrentYear(task.deadline, today) })}`
  return isDone(task) ? date : `${date}, ${formatDaysUntil(task.daysUntilDeadline)}`
}

export const isDone = (task) => task.status === DONE_STATUS
export const isOverdue = (task) => !isDone(task) && task.daysUntilDeadline < 0
/** Überfällig, heute oder morgen fällig (und nicht erledigt). */
export const isDueSoon = (task) => !isDone(task) && task.daysUntilDeadline <= DUE_SOON_DAYS

// Ohne Dringlichkeit (erledigt) ans Ende.
const urgencyRank = ({ urgency }) => {
  const index = URGENCY_OPTIONS.findIndex((option) => option.value === urgency)
  return index === -1 ? URGENCY_OPTIONS.length : index
}

/**
 * Wie das Backend: kritisch, erhöht, normal, dann erledigte; innerhalb der Stufe nach Frist.
 * So stimmt die Reihenfolge auch nach Bearbeiten oder Statuswechsel ohne Neuladen.
 */
export function sortTasks(tasks) {
  return [...tasks].sort(
    (first, second) => urgencyRank(first) - urgencyRank(second) || first.deadline.localeCompare(second.deadline),
  )
}
