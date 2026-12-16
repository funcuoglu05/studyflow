// Fristen als reine Kalendertage: gespeichert als Mitternacht UTC, ausgegeben als YYYY-MM-DD.
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const MS_PER_DAY = 24 * 60 * 60 * 1000

/** "2026-12-19" -> Date (Mitternacht UTC); null bei anderem Format oder unmöglichem Datum (31.02.). */
export function parseCalendarDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return null
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && formatCalendarDate(date) === value ? date : null
}

export const formatCalendarDate = (date) => date.toISOString().slice(0, 10)

/** Heutiger Kalendertag in der Zeitzone als YYYY-MM-DD. */
export const todayIn = (timeZone, now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)

/** Kalendertage von heute (in der Zeitzone) bis zum Datum; negativ, wenn es vorbei ist. */
export function daysUntil(date, timeZone, now = new Date()) {
  return Math.round((date.getTime() - parseCalendarDate(todayIn(timeZone, now)).getTime()) / MS_PER_DAY)
}
