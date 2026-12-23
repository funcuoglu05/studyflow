import { formatShortDate } from './taskDisplay'

// Arten wie im Backend (NOTIFICATION_KINDS)
export const NOTIFICATION_KINDS = Object.freeze({ OVERDUE: 'overdue', TODAY: 'today', UPCOMING: 'upcoming' })
export const NOTIFICATION_FILTERS = Object.freeze({ ALL: 'all', UNREAD: 'unread' })

const TOMORROW_DAYS = 1

/** Überschrift, Satz, Pill und Ton (Symbol und Pill) eines Hinweises. */
export function describeNotification({ kind, task }) {
  const { title, daysUntilDeadline: days } = task
  if (kind === NOTIFICATION_KINDS.OVERDUE) {
    return { heading: `${title} ist überfällig`, text: 'Die Abgabefrist ist bereits verstrichen.', pill: 'Überfällig', tone: 'red' }
  }
  if (kind === NOTIFICATION_KINDS.TODAY) {
    return { heading: `${title} ist heute fällig`, text: 'Denk daran, die Aufgabe heute abzugeben.', pill: 'Heute', tone: 'purple' }
  }
  if (days === TOMORROW_DAYS) {
    return { heading: `${title} ist morgen fällig`, text: 'Morgen ist die Abgabefrist.', pill: 'Morgen', tone: 'teal' }
  }
  return { heading: `${title} steht an`, text: `In ${days} Tagen ist die Abgabefrist.`, pill: `In ${days} Tagen`, tone: 'teal' }
}

// Auf dem Smartphone kürzer, damit auch lange Modulnamen mit dem Datum in eine Zeile passen
export const DEADLINE_LABELS = Object.freeze({ short: 'Frist:', long: 'Abgabefrist:' })

/** "Analysis · Abgabefrist: 10.01." bzw. mit `label` "Frist:" kürzer. */
export const formatNotificationMeta = (task, moduleFallback, label = DEADLINE_LABELS.long, today) =>
  `${task.module?.name ?? moduleFallback} · ${label} ${formatShortDate(task.deadline, today)}`

export const filterNotifications = (notifications, filter) =>
  filter === NOTIFICATION_FILTERS.UNREAD ? notifications.filter(({ read }) => !read) : notifications

/** aria-label der Glocke: "Benachrichtigungen, 3 ungelesen" */
export const bellLabel = (unreadCount) =>
  unreadCount > 0 ? `Benachrichtigungen, ${unreadCount} ungelesen` : 'Benachrichtigungen'
