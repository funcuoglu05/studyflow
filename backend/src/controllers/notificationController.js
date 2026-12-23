import * as notificationService from '../services/notificationService.js'

export async function listNotifications(req, res) {
  res.json(await notificationService.getNotifications(req.user._id))
}

export async function markNotificationsRead(req, res) {
  res.json(await notificationService.markNotificationsRead(req.user._id, req.body?.taskIds))
}
