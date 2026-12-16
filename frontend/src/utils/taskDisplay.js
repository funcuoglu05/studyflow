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

export const DONE_STATUS = 'done'

const findOption = (options, value) => options.find((option) => option.value === value) ?? options[0]
export const getPriorityOption = (priority) => findOption(PRIORITY_OPTIONS, priority)
export const getStatusOption = (status) => findOption(STATUS_OPTIONS, status)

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

/** Frist-Pill der Karte: "17.12. · morgen", in einem anderen Jahr "10.01.27 · in 25 T."; erledigte nur mit Datum. */
export function formatShortDeadline(task, today = todayAsCalendarDate()) {
  const [year, month, day] = task.deadline.split('-')
  const date = isCurrentYear(task.deadline, today) ? `${day}.${month}.` : `${day}.${month}.${year.slice(-2)}`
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

/** Offene Aufgaben nach Frist, erledigte am Ende (wie im Entwurf). */
export function sortTasks(tasks) {
  return [...tasks].sort(
    (first, second) => Number(isDone(first)) - Number(isDone(second)) || first.deadline.localeCompare(second.deadline),
  )
}
