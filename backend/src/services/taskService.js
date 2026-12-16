import mongoose from 'mongoose'
import { DEADLINE_TIME_ZONE, DONE_TASK_STATUS, ERROR_CODES } from '../constants.js'
import { Module } from '../models/Module.js'
import { Task } from '../models/Task.js'
import { daysUntil, formatCalendarDate, parseCalendarDate } from '../utils/calendarDate.js'
import { httpError } from '../utils/httpError.js'
import { assertOwnModule as assertModuleExists } from './moduleService.js'
import { calculateUrgency, sortByUrgency } from './urgencyService.js'
import { isEmptyValue } from '../validators/moduleValidators.js'

// Der Status ändert sich nur über changeTaskStatus, nie über Anlegen oder Bearbeiten.
const EDITABLE_FIELDS = ['title', 'moduleId', 'deadline', 'priority', 'description']

// Gleiche Antwort für fremde, gelöschte und ungültige IDs: verrät nicht, ob eine Aufgabe existiert.
const taskNotFound = () => httpError(404, ERROR_CODES.NOT_FOUND, 'Die Aufgabe wurde nicht gefunden.')
const moduleNotFound = () =>
  httpError(404, ERROR_CODES.NOT_FOUND, 'Das Modul wurde nicht gefunden.', {
    moduleId: 'Bitte ein eigenes Modul wählen.',
  })

const isObjectId = (id) => mongoose.isObjectIdOrHexString(id)
// Vorsortierung nach Frist und Anlage; sortByUrgency ordnet danach stabil nach Stufe.
const DEADLINE_ORDER = { deadline: 1, createdAt: 1, _id: 1 }

/** Name und Kürzel der Module zu den Aufgaben; gelöschte Module fehlen in der Map. */
async function modulesById(userId, tasks) {
  const ids = [...new Set(tasks.map(({ moduleId }) => moduleId.toString()))]
  const modules = await Module.find({ _id: { $in: ids }, userId }, { name: 1, code: 1 }).lean()
  return new Map(modules.map(({ _id, name, code }) => [_id.toString(), { id: _id.toString(), name, code: code ?? null }]))
}

function toResponse(task, modules) {
  const moduleId = task.moduleId.toString()
  const daysUntilDeadline = daysUntil(task.deadline, DEADLINE_TIME_ZONE)
  return {
    id: task._id.toString(),
    title: task.title,
    description: task.description ?? '',
    deadline: formatCalendarDate(task.deadline),
    priority: task.priority,
    status: task.status,
    moduleId,
    module: modules.get(moduleId) ?? null, // null, wenn das Modul inzwischen gelöscht ist
    daysUntilDeadline,
    // Bei jeder Antwort neu berechnet, nie gespeichert: hängt vom heutigen Tag ab.
    urgency: calculateUrgency({ status: task.status, priority: task.priority, daysUntilDeadline }),
    completedAt: task.completedAt,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  }
}

/** Nur erlaubte Felder, getrimmt; die Frist als Datum, eine leere Beschreibung als "". */
function pickChanges(body = {}) {
  const changes = {}
  for (const field of EDITABLE_FIELDS.filter((key) => body[key] !== undefined)) {
    const value = body[field]
    if (field === 'deadline') changes.deadline = parseCalendarDate(value)
    else if (field === 'description' && isEmptyValue(value)) changes.description = ''
    else changes[field] = typeof value === 'string' ? value.trim() : value
  }
  return changes
}

async function assertOwnModule(userId, moduleId) {
  if (!isObjectId(moduleId) || !(await Module.exists({ _id: moduleId, userId }))) throw moduleNotFound()
}

function ownTaskFilter(userId, taskId) {
  if (!isObjectId(taskId)) throw taskNotFound()
  return { _id: taskId, userId }
}

async function toResponses(userId, tasks) {
  const modules = await modulesById(userId, tasks)
  return tasks.map((task) => toResponse(task, modules))
}

const toSingleResponse = async (userId, task) => (await toResponses(userId, [task]))[0]

async function updateOwnTask(userId, taskId, update) {
  const task = await Task.findOneAndUpdate(ownTaskFilter(userId, taskId), update, {
    returnDocument: 'after',
    runValidators: true,
    updatePipeline: Array.isArray(update),
  })
  if (!task) throw taskNotFound()
  return toSingleResponse(userId, task)
}

async function findOwnTasks(userId, filter = {}) {
  const tasks = await Task.find({ ...filter, userId }).sort(DEADLINE_ORDER)
  return sortByUrgency(await toResponses(userId, tasks))
}

export function listTasks(userId) {
  return findOwnTasks(userId)
}

/** Aufgaben eines eigenen Moduls; fremde, gelöschte und ungültige Modul-IDs -> 404 wie GET /api/modules/:id. */
export async function listModuleTasks(userId, moduleId) {
  await assertModuleExists(userId, moduleId)
  return findOwnTasks(userId, { moduleId })
}

export async function createTask(userId, body) {
  const changes = pickChanges(body)
  await assertOwnModule(userId, changes.moduleId)
  const task = await Task.create({ ...changes, userId })
  return toSingleResponse(userId, task)
}

export async function updateTask(userId, taskId, body) {
  const filter = ownTaskFilter(userId, taskId)
  const changes = pickChanges(body)
  if (changes.moduleId !== undefined) {
    if (!(await Task.exists(filter))) throw taskNotFound() // fremde Aufgabe vor fremdem Modul melden
    await assertOwnModule(userId, changes.moduleId)
  }
  return updateOwnTask(userId, taskId, { $set: changes })
}

/** Wechsel auf "done" setzt completedAt (ein schon erledigter Zeitpunkt bleibt), jeder andere Status löscht es. */
export async function changeTaskStatus(userId, taskId, status) {
  if (status !== DONE_TASK_STATUS) return updateOwnTask(userId, taskId, { $set: { status, completedAt: null } })
  return updateOwnTask(userId, taskId, [
    {
      $set: {
        completedAt: { $cond: [{ $eq: ['$status', DONE_TASK_STATUS] }, '$completedAt', new Date()] },
        status: DONE_TASK_STATUS,
      },
    },
  ])
}

export async function deleteTask(userId, taskId) {
  const { deletedCount } = await Task.deleteOne(ownTaskFilter(userId, taskId))
  if (deletedCount === 0) throw taskNotFound()
}
