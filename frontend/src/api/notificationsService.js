import { request } from './client'

const NOTIFICATIONS_PATH = '/notifications'

/** { notifications, unreadCount } */
export function getNotifications() {
  return request(NOTIFICATIONS_PATH)
}

/** Markiert die Hinweise zu `taskIds` als gelesen, ohne `taskIds` alle; liefert { notifications, unreadCount }. */
export function markNotificationsRead(taskIds) {
  return request(`${NOTIFICATIONS_PATH}/read`, { method: 'PATCH', body: taskIds ? { taskIds } : {} })
}
