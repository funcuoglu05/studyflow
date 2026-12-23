import { describe, expect, it } from 'vitest'
import {
  formatCompactDeadline,
  formatDayMonth,
  formatWeekdayShort,
  getFirstName,
  progressPercent,
  taskUnit,
  toProgress,
} from './dashboardDisplay'

describe('dashboardDisplay', () => {
  it.each([['Lea Schmidt', 'Lea'], ['  Ben ', 'Ben'], ['', '']])('Vorname von "%s" ist "%s"', (name, first) => {
    expect(getFirstName(name)).toBe(first)
  })

  it.each([[0, 'Aufgaben'], [1, 'Aufgabe'], [2, 'Aufgaben']])('%i -> %s', (count, unit) => {
    expect(taskUnit(count)).toBe(unit)
  })

  it('rundet den Fortschritt und liefert ohne Aufgaben 0 %', () => {
    expect(progressPercent(12, 21)).toBe(57)
    expect(progressPercent(0, 0)).toBe(0)
    expect(toProgress({ open: 9, done: 12 })).toEqual({ done: 12, total: 21, percent: 57 })
  })

  it('formatiert Tage der Woche', () => {
    expect(formatWeekdayShort('2026-12-14')).toBe('Mo')
    expect(formatWeekdayShort('2026-12-20')).toBe('So')
    expect(formatDayMonth('2027-01-02')).toBe('02.01.')
    expect(formatCompactDeadline('2027-01-08')).toBe('Fr., 08.01.')
  })
})
