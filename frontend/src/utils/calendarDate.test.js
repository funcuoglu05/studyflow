import { describe, expect, it } from 'vitest'
import {
  addDays,
  addMonths,
  buildMonthGrid,
  formatGermanDate,
  formatLongDate,
  formatMonthYear,
  parseGermanDate,
  parseIsoDate,
  todayAsCalendarDate,
  weekdayIndex,
} from './calendarDate'

describe('Formate', () => {
  it('wandelt zwischen YYYY-MM-DD und tt.mm.jjjj', () => {
    expect(formatGermanDate('2026-12-19')).toBe('19.12.2026')
    expect(formatGermanDate('')).toBe('')
    expect(parseGermanDate('19.12.2026')).toBe('2026-12-19')
    expect(parseGermanDate(' 1.2.2026 ')).toBe('2026-02-01')
    expect(parseGermanDate('19122026')).toBe('2026-12-19')
  })

  it.each(['19.12', '19.12.26', '31.02.2026', '00.01.2026', '1.13.2026', 'heute', '2026-12-19'])(
    'erkennt "%s" nicht als getipptes Datum',
    (text) => {
      expect(parseGermanDate(text)).toBeNull()
    },
  )

  it('prüft ISO-Daten auf echte Kalendertage', () => {
    expect(parseIsoDate('2028-02-29')).toEqual({ year: 2028, month: 1, day: 29 })
    expect(parseIsoDate('2026-02-29')).toBeNull()
    expect(parseIsoDate('19.12.2026')).toBeNull()
  })

  it('schreibt Datum und Monat aus', () => {
    expect(formatLongDate('2026-12-15')).toBe('Dienstag, 15. Dezember 2026')
    expect(formatMonthYear({ year: 2026, month: 11 })).toBe('Dezember 2026')
  })

  it('nimmt für "heute" das lokale Datum', () => {
    expect(todayAsCalendarDate(new Date(2026, 11, 15, 23, 30))).toBe('2026-12-15')
    expect(todayAsCalendarDate(new Date(2026, 11, 16, 0, 15))).toBe('2026-12-16')
  })
})

describe('Rechnen', () => {
  it('addiert Tage über Monats- und Jahresgrenzen', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('kürzt beim Monatswechsel zu große Tage', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28')
    expect(addMonths('2026-12-15', 1)).toBe('2027-01-15')
    expect(addMonths('2026-03-31', -13)).toBe('2025-02-28')
  })

  it('zählt die Woche ab Montag', () => {
    expect(weekdayIndex('2026-12-14')).toBe(0) // Montag
    expect(weekdayIndex('2026-12-20')).toBe(6) // Sonntag
  })
})

describe('buildMonthGrid', () => {
  it('liefert immer 6 Wochen ab Montag inkl. Vor- und Folgemonat', () => {
    const december = buildMonthGrid({ year: 2026, month: 11 })

    expect(december).toHaveLength(42)
    expect(december[0]).toEqual({ iso: '2026-11-30', day: 30, inMonth: false })
    expect(december[1]).toEqual({ iso: '2026-12-01', day: 1, inMonth: true })
    expect(december.at(-1)).toEqual({ iso: '2027-01-10', day: 10, inMonth: false })
    expect(december.filter((day) => day.inMonth)).toHaveLength(31)
  })

  it('beginnt mit dem Monatsersten, wenn er ein Montag ist', () => {
    expect(buildMonthGrid({ year: 2027, month: 1 })[0].iso).toBe('2027-02-01')
  })
})
