import { describe, expect, it } from 'vitest'
import { addCalendarDays, daysUntil, formatCalendarDate, parseCalendarDate, startOfWeek, todayIn, weekDays } from '../src/utils/calendarDate.js'

describe('calendarDate', () => {
  it.each(['2026-12-19', '2028-02-29'])('liest %s', (value) => {
    expect(formatCalendarDate(parseCalendarDate(value))).toBe(value)
  })

  it.each(['2026-02-29', '2026-13-01', '19.12.2026', '2026-12-19T00:00', '', null, 20261219])('lehnt %s ab', (value) => {
    expect(parseCalendarDate(value)).toBeNull()
  })

  it('bestimmt "heute" in der Zeitzone, auch über die Sommerzeit', () => {
    expect(todayIn('Europe/Berlin', new Date('2026-12-15T23:30:00Z'))).toBe('2026-12-16')
    expect(todayIn('Europe/Berlin', new Date('2026-07-01T21:59:00Z'))).toBe('2026-07-01')
    expect(todayIn('Europe/Berlin', new Date('2026-07-01T22:00:00Z'))).toBe('2026-07-02')
  })

  it('zählt Kalendertage bis zur Frist', () => {
    const now = new Date('2026-03-28T12:00:00Z') // Tag vor der Zeitumstellung
    expect(daysUntil(parseCalendarDate('2026-03-28'), 'Europe/Berlin', now)).toBe(0)
    expect(daysUntil(parseCalendarDate('2026-04-04'), 'Europe/Berlin', now)).toBe(7)
    expect(daysUntil(parseCalendarDate('2026-03-27'), 'Europe/Berlin', now)).toBe(-1)
  })
})

describe('Wochen', () => {
  it('rechnet Kalendertage über Monats- und Jahresgrenzen', () => {
    expect(addCalendarDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addCalendarDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it.each([
    ['2026-12-14', '2026-12-14'], // Montag
    ['2026-12-16', '2026-12-14'], // Mittwoch
    ['2026-12-20', '2026-12-14'], // Sonntag
    ['2027-01-01', '2026-12-28'], // Freitag über den Jahreswechsel
  ])('Woche von %s beginnt am %s', (day, monday) => {
    expect(startOfWeek(day)).toBe(monday)
  })

  it('liefert Montag bis Sonntag', () => {
    expect(weekDays('2026-12-16')).toEqual([
      '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20',
    ])
  })
})
