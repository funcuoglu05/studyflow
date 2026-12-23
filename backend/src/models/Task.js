import mongoose from 'mongoose'
import {
  DEFAULT_TASK_PRIORITY,
  INITIAL_TASK_STATUS,
  NOTIFICATION_KINDS,
  TASK_LIMITS,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../constants.js'

// Für welche Art und welche Frist der Hinweis zuletzt gelesen wurde (services/notificationService.js).
const notificationReadSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: Object.values(NOTIFICATION_KINDS), required: true },
    deadline: { type: Date, required: true },
  },
  { _id: false }
)

const taskSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    moduleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Module', required: true },
    title: { type: String, required: true, trim: true, minlength: 1, maxlength: TASK_LIMITS.titleMaxLength },
    description: { type: String, trim: true, maxlength: TASK_LIMITS.descriptionMaxLength, default: '' },
    // Kalendertag als Mitternacht UTC (utils/calendarDate.js)
    deadline: { type: Date, required: true },
    priority: { type: String, enum: TASK_PRIORITIES, default: DEFAULT_TASK_PRIORITY },
    status: { type: String, enum: TASK_STATUSES, default: INITIAL_TASK_STATUS },
    // Zeitpunkt des Wechsels auf "done", sonst null
    completedAt: { type: Date, default: null },
    // Fehlt bei neuen und älteren Aufgaben: Der Hinweis gilt dann als ungelesen.
    notificationRead: { type: notificationReadSchema, default: undefined },
  },
  { timestamps: true }
)

taskSchema.index({ userId: 1, deadline: 1 })

export const Task = mongoose.model('Task', taskSchema)
