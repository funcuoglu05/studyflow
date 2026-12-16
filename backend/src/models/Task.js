import mongoose from 'mongoose'
import { DEFAULT_TASK_PRIORITY, INITIAL_TASK_STATUS, TASK_LIMITS, TASK_PRIORITIES, TASK_STATUSES } from '../constants.js'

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
  },
  { timestamps: true }
)

taskSchema.index({ userId: 1, deadline: 1 })

export const Task = mongoose.model('Task', taskSchema)
