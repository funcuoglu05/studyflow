import { describe, expect, it } from 'vitest'
import { bellLabel, DEADLINE_LABELS, describeNotification, filterNotifications, formatNotificationMeta } from './notificationDisplay'

const task = (daysUntilDeadline, overrides = {}) => ({
  title: 'Essay',
  deadline: '2026-01-10',
  daysUntilDeadline,
  module: { name: 'Analysis' },
  ...overrides,
})

describe('describeNotification', () => {
  it.each([
    ['overdue', -2, { heading: 'Essay ist überfällig', text: 'Die Abgabefrist ist bereits verstrichen.', pill: 'Überfällig', tone: 'red' }],
    ['today', 0, { heading: 'Essay ist heute fällig', text: 'Denk daran, die Aufgabe heute abzugeben.', pill: 'Heute', tone: 'purple' }],
    ['upcoming', 1, { heading: 'Essay ist morgen fällig', text: 'Morgen ist die Abgabefrist.', pill: 'Morgen', tone: 'teal' }],
    ['upcoming', 3, { heading: 'Essay steht an', text: 'In 3 Tagen ist die Abgabefrist.', pill: 'In 3 Tagen', tone: 'teal' }],
  ])('%s, %i Tage', (kind, days, expected) => {
    expect(describeNotification({ kind, task: task(days) })).toEqual(expected)
  })
})

describe('formatNotificationMeta', () => {
  it('zeigt Modul und kurze Frist, ohne Modul den Ersatztext', () => {
    expect(formatNotificationMeta(task(1), 'Ohne Modul', undefined, '2026-01-09')).toBe('Analysis · Abgabefrist: 10.01.')
    expect(formatNotificationMeta(task(1, { module: null }), 'Ohne Modul', undefined, '2026-01-09')).toBe('Ohne Modul · Abgabefrist: 10.01.')
    expect(formatNotificationMeta(task(1), 'Ohne Modul', DEADLINE_LABELS.short, '2026-01-09')).toBe('Analysis · Frist: 10.01.')
  })
})

describe('filterNotifications und bellLabel', () => {
  it('filtert ungelesene und benennt die Glocke', () => {
    const list = [{ id: 'a', read: true }, { id: 'b', read: false }]
    expect(filterNotifications(list, 'all')).toEqual(list)
    expect(filterNotifications(list, 'unread')).toEqual([{ id: 'b', read: false }])
    expect(bellLabel(3)).toBe('Benachrichtigungen, 3 ungelesen')
    expect(bellLabel(0)).toBe('Benachrichtigungen')
  })
})
