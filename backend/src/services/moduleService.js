import mongoose from 'mongoose'
import { Module } from '../models/Module.js'
import { httpError } from '../utils/httpError.js'
import { isEmptyValue } from '../validators/moduleValidators.js'
import { ERROR_CODES } from '../constants.js'

const EDITABLE_FIELDS = ['name', 'code', 'credits', 'lecturer']

// Gleiche Antwort für fremde, gelöschte und ungültige IDs: verrät nicht, ob ein Modul existiert.
const notFound = () =>
  httpError(404, ERROR_CODES.NOT_FOUND, 'Das Modul wurde nicht gefunden.')

function toResponse(module) {
  // TODO(Aufgaben-Ticket): offene Aufgaben des Moduls echt zählen, sobald es Aufgaben gibt.
  return { ...module.toJSON(), openTaskCount: 0 }
}

/** Teilt die erlaubten Felder in zu setzende und (weil leer) zu entfernende auf. */
function splitChanges(body = {}) {
  const set = {}
  const unset = {}
  for (const field of EDITABLE_FIELDS) {
    if (!(field in body)) continue
    if (isEmptyValue(body[field])) unset[field] = ''
    else set[field] = body[field]
  }
  return { set, unset }
}

function ownModuleFilter(userId, moduleId) {
  if (!mongoose.isObjectIdOrHexString(moduleId)) throw notFound()
  return { _id: moduleId, userId }
}

export async function listModules(userId) {
  const modules = await Module.find({ userId }).sort({ createdAt: 1, _id: 1 })
  return modules.map(toResponse)
}

export async function createModule(userId, body) {
  const { set } = splitChanges(body)
  const module = await Module.create({ ...set, userId })
  return toResponse(module)
}

export async function getModule(userId, moduleId) {
  const module = await Module.findOne(ownModuleFilter(userId, moduleId))
  if (!module) throw notFound()
  return toResponse(module)
}

export async function updateModule(userId, moduleId, body) {
  const { set, unset } = splitChanges(body)
  const module = await Module.findOneAndUpdate(
    ownModuleFilter(userId, moduleId),
    { $set: set, $unset: unset },
    { returnDocument: 'after', runValidators: true }
  )
  if (!module) throw notFound()
  return toResponse(module)
}

export async function deleteModule(userId, moduleId) {
  const { deletedCount } = await Module.deleteOne(ownModuleFilter(userId, moduleId))
  if (deletedCount === 0) throw notFound()
}
