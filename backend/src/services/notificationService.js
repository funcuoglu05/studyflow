import { DONE_TASK_STATUS, NOTIFICATION_KINDS } from '../constants.js'
import { Task } from '../models/Task.js'
import { formatCalendarDate, parseCalendarDate } from '../utils/calendarDate.js'
import { isDueToday, isOpen, isOverdue, isUpcoming } from './deadlineRules.js'
import { listTasks } from './taskService.js'

// Dieselben Aufgaben wie "Überfällig" und "Anstehend" im Dashboard
const needsNotification = (task) => isOpen(task) && (isOverdue(task) || isUpcoming(task))

function kindOf(task) {
  if (isOverdue(task)) return NOTIFICATION_KINDS.OVERDUE
  if (isDueToday(task)) return NOTIFICATION_KINDS.TODAY
  return NOTIFICATION_KINDS.UPCOMING
}

// Gelesen nur für dieselbe Art und dieselbe Frist; sonst ist der Hinweis wieder neu.
const isRead = (readState, kind, deadline) =>
  readState?.kind === kind && readState.deadline != null && formatCalendarDate(readState.deadline) === deadline

// Nach Frist, älteste zuerst; bei gleicher Frist bleibt die Reihenfolge von listTasks (Dringlichkeit).
const byDeadline = (a, b) => a.task.deadline.localeCompare(b.task.deadline)

/** Gelesen-Stand je Aufgabe; gehört nicht zur Aufgaben-Antwort und wird deshalb gesondert gelesen. */
async function readStatesById(userId, tasks) {
  const states = await Task.find({ _id: { $in: tasks.map(({ id }) => id) }, userId }, { notificationRead: 1 }).lean()
  return new Map(states.map(({ _id, notificationRead }) => [_id.toString(), notificationRead]))
}

/**
 * Hinweise zu den eigenen offenen Aufgaben, die überfällig oder heute bis in 7 Tagen fällig sind.
 * Werden bei jeder Anfrage aus den Aufgaben berechnet, nie gespeichert.
 */
export async function getNotifications(userId) {
  const tasks = (await listTasks(userId)).filter(needsNotification)
  const readStates = await readStatesById(userId, tasks)
  const notifications = tasks
    .map((task) => {
      const kind = kindOf(task)
      return { id: task.id, kind, read: isRead(readStates.get(task.id), kind, task.deadline), task }
    })
    .sort(byDeadline)

  return { notifications, unreadCount: notifications.filter(({ read }) => !read).length }
}

function markReadOperation(userId, { id, kind, task }) {
  const deadline = parseCalendarDate(task.deadline)
  return {
    updateOne: {
      // Nur, wenn sich Frist und Status seit dem Lesen nicht geändert haben
      filter: { _id: id, userId, deadline, status: { $ne: DONE_TASK_STATUS } },
      update: { $set: { notificationRead: { kind, deadline } } },
      timestamps: false, // Lesen ist keine Änderung der Aufgabe: updatedAt bleibt
    },
  }
}

/**
 * Markiert die Hinweise zu `taskIds` als gelesen, ohne `taskIds` alle. IDs fremder, erledigter oder
 * nicht fälliger Aufgaben werden übergangen. Liefert danach die neue Liste samt Anzahl.
 */
export async function markNotificationsRead(userId, taskIds) {
  const { notifications } = await getNotifications(userId)
  const selected = taskIds ? new Set(taskIds) : null
  const unread = notifications.filter(({ id, read }) => !read && (!selected || selected.has(id)))
  if (unread.length > 0) await Task.bulkWrite(unread.map((notification) => markReadOperation(userId, notification)))
  return getNotifications(userId)
}
