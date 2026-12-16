import { describe, expect, it } from 'vitest'
import { calculateUrgency, sortByUrgency, URGENCY } from '../src/services/urgencyService.js'

const { CRITICAL, ELEVATED, NORMAL } = URGENCY
const urgency = (daysUntilDeadline, priority, status = 'todo') => calculateUrgency({ status, priority, daysUntilDeadline })

describe('calculateUrgency – Abnahmekriterium FA-06 (zehn Grenzwerte)', () => {
  it.each([
    [1, -1, 'low', CRITICAL],
    [2, 0, 'medium', CRITICAL],
    [3, 2, 'low', CRITICAL],
    [4, 3, 'medium', ELEVATED],
    [5, 4, 'high', CRITICAL],
    [6, 4, 'medium', ELEVATED],
    [7, 5, 'high', ELEVATED],
    [8, 7, 'low', ELEVATED],
    [9, 8, 'high', ELEVATED],
    [10, 8, 'medium', NORMAL],
  ])('Fall %i: %i Tage, %s -> %s', (_case, days, priority, expected) => {
    expect(urgency(days, priority)).toBe(expected)
  })
})

describe('calculateUrgency – Tabelle aus Anhang C', () => {
  // Spalten: überfällig, 0–2, 3–4, 5–7, > 7 Tage (je mit unterer und oberer Grenze)
  const COLUMNS = [[-30, -1], [0, 2], [3, 4], [5, 7], [8, 365]]
  it.each([
    ['low', [CRITICAL, CRITICAL, ELEVATED, ELEVATED, NORMAL]],
    ['medium', [CRITICAL, CRITICAL, ELEVATED, ELEVATED, NORMAL]],
    ['high', [CRITICAL, CRITICAL, CRITICAL, ELEVATED, ELEVATED]],
  ])('Priorität %s', (priority, expectedRow) => {
    COLUMNS.forEach((days, column) => {
      for (const day of days) expect(urgency(day, priority), `${day} Tage`).toBe(expectedRow[column])
    })
  })

  it.each(['todo', 'in_progress'])('gilt für offene Aufgaben mit Status %s', (status) => {
    expect(urgency(1, 'low', status)).toBe(CRITICAL)
  })

  it.each([-3, 0, 10])('erledigte Aufgaben haben keine Dringlichkeit (%i Tage)', (days) => {
    expect(urgency(days, 'high', 'done')).toBeNull()
  })
})

describe('sortByUrgency', () => {
  const task = (id, urgencyLevel, deadline) => ({ id, urgency: urgencyLevel, deadline })

  it('sortiert kritisch, erhöht, normal, erledigt – innerhalb der Stufe nach Frist', () => {
    const tasks = [
      task('erledigt', null, '2026-12-01'),
      task('normal', NORMAL, '2026-12-30'),
      task('erhöht-spät', ELEVATED, '2026-12-22'),
      task('kritisch-spät', CRITICAL, '2026-12-19'),
      task('erhöht-früh', ELEVATED, '2026-12-17'),
      task('kritisch-früh', CRITICAL, '2026-12-10'),
    ]

    expect(sortByUrgency(tasks).map(({ id }) => id)).toEqual([
      'kritisch-früh', 'kritisch-spät', 'erhöht-früh', 'erhöht-spät', 'normal', 'erledigt',
    ])
    expect(tasks[0].id).toBe('erledigt') // Eingabe bleibt unverändert
  })

  it('behält bei gleicher Stufe und Frist die bisherige Reihenfolge', () => {
    const tasks = [task('zuerst', NORMAL, '2027-01-10'), task('danach', NORMAL, '2027-01-10')]
    expect(sortByUrgency(tasks).map(({ id }) => id)).toEqual(['zuerst', 'danach'])
  })
})
