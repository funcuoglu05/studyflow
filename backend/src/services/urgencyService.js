import { DONE_TASK_STATUS } from '../constants.js'

/** Dringlichkeitsstufen nach Lastenheft Anhang C. */
export const URGENCY = Object.freeze({ CRITICAL: 'critical', ELEVATED: 'elevated', NORMAL: 'normal' })

const HIGH_PRIORITY = 'high'
// Grenzen in Kalendertagen ab heute (Europe/Berlin), jeweils einschließlich.
const CRITICAL_MAX_DAYS = 2
const CRITICAL_HIGH_PRIORITY_MAX_DAYS = 4
const ELEVATED_MAX_DAYS = 7

// Reihenfolge der Liste: kritisch, erhöht, normal, dann erledigte Aufgaben (ohne Dringlichkeit).
const URGENCY_RANK = Object.freeze({ [URGENCY.CRITICAL]: 0, [URGENCY.ELEVATED]: 1, [URGENCY.NORMAL]: 2 })
const DONE_RANK = 3

/**
 * Dringlichkeit einer Aufgabe aus Status, Priorität und Tagen bis zur Frist (negativ = überfällig).
 * Die Regeln werden von oben nach unten geprüft; erledigte Aufgaben haben keine Dringlichkeit (null).
 */
export function calculateUrgency({ status, priority, daysUntilDeadline }) {
  if (status === DONE_TASK_STATUS) return null
  const isHighPriority = priority === HIGH_PRIORITY
  if (daysUntilDeadline <= CRITICAL_MAX_DAYS) return URGENCY.CRITICAL
  if (isHighPriority && daysUntilDeadline <= CRITICAL_HIGH_PRIORITY_MAX_DAYS) return URGENCY.CRITICAL
  if (daysUntilDeadline <= ELEVATED_MAX_DAYS || isHighPriority) return URGENCY.ELEVATED
  return URGENCY.NORMAL
}

const rankOf = ({ urgency }) => URGENCY_RANK[urgency] ?? DONE_RANK

/** Nach Stufe, innerhalb der Stufe nach Frist ("YYYY-MM-DD"); stabil, gleiche Fristen behalten ihre Reihenfolge. */
export function sortByUrgency(tasks) {
  return [...tasks].sort((first, second) => rankOf(first) - rankOf(second) || first.deadline.localeCompare(second.deadline))
}
