// Reine Kalendertage als "YYYY-MM-DD"; gerechnet wird in UTC, damit Zeitzonen keine Rolle spielen.
// Monate sind wie bei Date 0-basiert (Januar = 0).

export const MONTH_NAMES = Object.freeze([
  'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
])
export const MONTH_SHORT_NAMES = Object.freeze(MONTH_NAMES.map((name) => name.slice(0, 3)))
// Woche beginnt am Montag.
export const WEEKDAY_INITIALS = Object.freeze(['M', 'D', 'M', 'D', 'F', 'S', 'S'])
const WEEKDAY_NAMES = Object.freeze(['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'])

export const DAYS_PER_WEEK = 7
const GRID_DAYS = 6 * DAYS_PER_WEEK
const MS_PER_MINUTE = 60_000
const ISO_DATE_LENGTH = 10
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/
// "19.12.2026", "1.2.2026" oder ohne Punkte "19122026"
const GERMAN_DATE = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/
const GERMAN_DATE_DIGITS = /^(\d{2})(\d{2})(\d{4})$/

const pad = (number) => String(number).padStart(2, '0')
const toUtcDate = ({ year, month, day }) => new Date(Date.UTC(year, month, day))
const fromUtcDate = (date) => ({ year: date.getUTCFullYear(), month: date.getUTCMonth(), day: date.getUTCDate() })

export const toIsoDate = ({ year, month, day }) => `${year}-${pad(month + 1)}-${pad(day)}`

/** Gibt es den Tag wirklich (kein 31.02.)? */
function isRealDate(parts) {
  const date = fromUtcDate(toUtcDate(parts))
  return date.year === parts.year && date.month === parts.month && date.day === parts.day
}

/** "2026-12-19" -> { year: 2026, month: 11, day: 19 }; sonst null. */
export function parseIsoDate(value) {
  const match = ISO_DATE.exec(value ?? '')
  if (!match) return null
  const parts = { year: Number(match[1]), month: Number(match[2]) - 1, day: Number(match[3]) }
  return isRealDate(parts) ? parts : null
}

export const isIsoDate = (value) => parseIsoDate(value) !== null

/** "2026-12-19" -> "19.12.2026" */
export function formatGermanDate(iso) {
  const parts = parseIsoDate(iso)
  return parts ? `${pad(parts.day)}.${pad(parts.month + 1)}.${parts.year}` : ''
}

/** "19.12.2026" -> "2026-12-19"; unvollständig oder ungültig -> null. */
export function parseGermanDate(text) {
  const trimmed = text.trim()
  const match = GERMAN_DATE.exec(trimmed) ?? GERMAN_DATE_DIGITS.exec(trimmed)
  if (!match) return null
  const parts = { year: Number(match[3]), month: Number(match[2]) - 1, day: Number(match[1]) }
  return isRealDate(parts) ? toIsoDate(parts) : null
}

/** Heutiges Datum der Person als "YYYY-MM-DD" (lokale Zeitzone). */
export function todayAsCalendarDate(now = new Date()) {
  const local = new Date(now.getTime() - now.getTimezoneOffset() * MS_PER_MINUTE)
  return local.toISOString().slice(0, ISO_DATE_LENGTH)
}

export function addDays(iso, days) {
  const date = toUtcDate(parseIsoDate(iso))
  date.setUTCDate(date.getUTCDate() + days)
  return toIsoDate(fromUtcDate(date))
}

/** Gleicher Tag in einem anderen Monat; zu große Tage werden gekürzt (31.01. + 1 Monat -> 28.02.). */
export function addMonths(iso, months) {
  const { year, month, day } = parseIsoDate(iso)
  const target = fromUtcDate(toUtcDate({ year, month: month + months, day: 1 }))
  const lastDay = fromUtcDate(toUtcDate({ ...target, month: target.month + 1, day: 0 })).day
  return toIsoDate({ ...target, day: Math.min(day, lastDay) })
}

/** { year, month } des Datums. */
export function monthOf(iso) {
  const { year, month } = parseIsoDate(iso)
  return { year, month }
}

/** Position in der Woche ab Montag: Montag = 0, Sonntag = 6. */
export const weekdayIndex = (iso) => (toUtcDate(parseIsoDate(iso)).getUTCDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK

/** Immer 6 Wochen ab dem Montag vor dem Monatsersten, inkl. Tagen aus Vor- und Folgemonat. */
export function buildMonthGrid({ year, month }) {
  const first = toIsoDate({ year, month, day: 1 })
  const start = addDays(first, -weekdayIndex(first))
  return Array.from({ length: GRID_DAYS }, (_, index) => {
    const iso = addDays(start, index)
    const parts = parseIsoDate(iso)
    return { iso, day: parts.day, inMonth: parts.month === month }
  })
}

/** "2026-12-15" -> "Dienstag, 15. Dezember 2026" (für Screenreader); mit withYear: false ohne Jahr. */
export function formatLongDate(iso, { withYear = true } = {}) {
  const parts = parseIsoDate(iso)
  const weekday = WEEKDAY_NAMES[toUtcDate(parts).getUTCDay()]
  const date = `${weekday}, ${parts.day}. ${MONTH_NAMES[parts.month]}`
  return withYear ? `${date} ${parts.year}` : date
}

export const formatMonthYear = ({ year, month }) => `${MONTH_NAMES[month]} ${year}`
