import { describe, expect, it } from 'vitest'
import { describeDeadline, formatDaysUntil, formatDeadline, formatShortDeadline, isDueSoon, isOverdue, sortTasks } from './taskDisplay'

describe('formatDeadline', () => {
  it.each([
    ['2026-12-19', 'Sa, 19.12.'],
    ['2026-12-21', 'Mo, 21.12.'],
    ['2099-02-01', 'So, 01.02.'],
  ])('%s -> %s', (deadline, expected) => {
    expect(formatDeadline(deadline)).toBe(expected)
  })
})

describe('formatDaysUntil', () => {
  it.each([
    [-3, 'überfällig'],
    [0, 'heute'],
    [1, 'morgen'],
    [4, 'in 4 Tagen'],
  ])('%i -> %s', (days, expected) => {
    expect(formatDaysUntil(days)).toBe(expected)
  })
})

describe('isOverdue / sortTasks', () => {
  const task = (id, deadline, status = 'todo', daysUntilDeadline = 0) => ({ id, deadline, status, daysUntilDeadline })

  it('erledigte Aufgaben sind nie überfällig', () => {
    expect(isOverdue(task('a', '2026-12-01', 'todo', -1))).toBe(true)
    expect(isOverdue(task('a', '2026-12-01', 'done', -1))).toBe(false)
    expect(isOverdue(task('a', '2026-12-01', 'in_progress', 0))).toBe(false)
  })

  it('sortiert offene nach Frist und erledigte ans Ende, ohne die Eingabe zu ändern', () => {
    const tasks = [
      task('done-early', '2026-12-01', 'done'),
      task('late', '2026-12-30'),
      task('early', '2026-12-10', 'in_progress'),
      task('done-late', '2026-12-31', 'done'),
    ]
    expect(sortTasks(tasks).map(({ id }) => id)).toEqual(['early', 'late', 'done-early', 'done-late'])
    expect(tasks[0].id).toBe('done-early')
  })
})

describe('formatShortDeadline / describeDeadline', () => {
  const TODAY = '2026-12-16'
  const task = (deadline, daysUntilDeadline, status = 'todo') => ({ deadline, status, daysUntilDeadline })

  it.each([
    ['2026-12-16', 0, '16.12. · heute'],
    ['2026-12-17', 1, '17.12. · morgen'],
    ['2026-12-31', 15, '31.12. · in 15 T.'],
    ['2026-12-02', -14, '02.12. · überfällig'],
    ['2023-12-02', -1110, '02.12.23 · überfällig'],
    ['2027-01-10', 25, '10.01.27 · in 25 T.'],
  ])('%s (%i Tage) -> %s', (deadline, days, expected) => {
    expect(formatShortDeadline(task(deadline, days), TODAY)).toBe(expected)
  })

  it('zeigt bei erledigten Aufgaben nur das Datum', () => {
    expect(formatShortDeadline(task('2026-12-02', -14, 'done'), TODAY)).toBe('02.12.')
  })

  it('beschreibt die Frist für Screenreader ausgeschrieben', () => {
    expect(describeDeadline(task('2026-12-17', 1), TODAY)).toBe('Frist Donnerstag, 17. Dezember, morgen')
    expect(describeDeadline(task('2023-12-02', -1110), TODAY)).toBe('Frist Samstag, 2. Dezember 2023, überfällig')
    expect(describeDeadline(task('2026-12-02', -14, 'done'), TODAY)).toBe('Frist Mittwoch, 2. Dezember')
  })
})

describe('isDueSoon', () => {
  const task = (daysUntilDeadline, status = 'todo') => ({ deadline: '2026-12-19', status, daysUntilDeadline })

  it.each([
    [-1, true],
    [0, true],
    [1, true],
    [2, false],
  ])('offen, %i Tage bis zur Frist -> dringend: %s', (days, expected) => {
    expect(isDueSoon(task(days))).toBe(expected)
  })

  it('erledigte Aufgaben sind nie dringend', () => {
    expect(isDueSoon(task(-1, 'done'))).toBe(false)
  })
})
