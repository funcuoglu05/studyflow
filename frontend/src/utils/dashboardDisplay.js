import { parseIsoDate, weekdayIndex } from './calendarDate'

const WEEKDAY_SHORT = Object.freeze(['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'])
const FULL_PERCENT = 100

/** Erstes Wort des Namens ("Lea Schmidt" -> "Lea"). */
export const getFirstName = (name = '') => name.trim().split(/\s+/)[0]

/** "Aufgabe" bei genau einer, sonst "Aufgaben" (auch bei 0). */
export const taskUnit = (count) => (count === 1 ? 'Aufgabe' : 'Aufgaben')

/** Erledigter Anteil in ganzen Prozent; ohne Aufgaben 0 %. */
export function progressPercent(done, total) {
  return total > 0 ? Math.round((done / total) * FULL_PERCENT) : 0
}

/** Fortschritt aus den Zählern des Dashboards: erledigt, gesamt (offen + erledigt) und Prozent. */
export function toProgress({ open, done }) {
  const total = open + done
  return { done, total, percent: progressPercent(done, total) }
}

/** "2026-12-14" -> "Mo" */
export const formatWeekdayShort = (iso) => WEEKDAY_SHORT[weekdayIndex(iso)]

/** "2026-12-14" -> "14.12." */
export function formatDayMonth(iso) {
  const { month, day } = parseIsoDate(iso)
  return `${String(day).padStart(2, '0')}.${String(month + 1).padStart(2, '0')}.`
}

/** Frist auf dem Smartphone wie im Prototyp: "Fr., 10.01." */
export const formatCompactDeadline = (iso) => `${formatWeekdayShort(iso)}., ${formatDayMonth(iso)}`
