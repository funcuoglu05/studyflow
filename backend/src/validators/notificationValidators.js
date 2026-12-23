import mongoose from 'mongoose'
import { NOTIFICATION_LIMITS } from '../constants.js'

const { maxReadTaskIds } = NOTIFICATION_LIMITS
const isTaskId = (id) => typeof id === 'string' && mongoose.isObjectIdOrHexString(id)

/** taskIds fehlt (alle markieren) oder ist eine nicht leere Liste gültiger Aufgaben-IDs. */
export function validateMarkRead(body = {}) {
  const { taskIds } = body
  if (taskIds === undefined) return {}
  if (!Array.isArray(taskIds) || taskIds.length === 0 || taskIds.length > maxReadTaskIds) {
    return { taskIds: `Bitte zwischen 1 und ${maxReadTaskIds} Aufgaben angeben.` }
  }
  return taskIds.every(isTaskId) ? {} : { taskIds: 'Bitte nur gültige Aufgaben angeben.' }
}
