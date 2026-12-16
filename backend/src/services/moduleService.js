import mongoose from 'mongoose'
import { Module } from '../models/Module.js'
import { Task } from '../models/Task.js'
import { httpError } from '../utils/httpError.js'
import { isEmptyValue } from '../validators/moduleValidators.js'
import { DONE_TASK_STATUS, ERROR_CODES } from '../constants.js'
import { classifyModuleWithAi } from './aiClassificationService.js'
import { recordCategoryMiss } from './categoryMissService.js'
import { classifyModule, isCategoryMiss } from './moduleClassificationService.js'

const EDITABLE_FIELDS = ['name', 'code', 'credits', 'lecturer']
// Kategorie und Icon hängen nur von diesen Feldern ab und werden nur bei ihrer Änderung neu bestimmt.
const CLASSIFICATION_SOURCE_FIELDS = ['name', 'code']

// Gleiche Antwort für fremde, gelöschte und ungültige IDs: verrät nicht, ob ein Modul existiert.
const notFound = () =>
  httpError(404, ERROR_CODES.NOT_FOUND, 'Das Modul wurde nicht gefunden.')

/** Anzahl nicht erledigter Aufgaben je Modul-ID. */
async function openTaskCounts(userId, modules) {
  const counts = await Task.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(String(userId)),
        moduleId: { $in: modules.map((module) => module._id) },
        status: { $ne: DONE_TASK_STATUS },
      },
    },
    { $group: { _id: '$moduleId', count: { $sum: 1 } } },
  ])
  return new Map(counts.map(({ _id, count }) => [String(_id), count]))
}

async function toResponses(userId, modules) {
  const counts = await openTaskCounts(userId, modules)
  return modules.map((module) => ({ ...module.toJSON(), openTaskCount: counts.get(String(module._id)) ?? 0 }))
}

async function toResponse(userId, module) {
  const [response] = await toResponses(userId, [module])
  return response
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

/** Kategorie und Icon per KI; bei KI-Ausfall das bisherige System samt Vormerkung in categoryMisses. */
async function classify({ name, code }) {
  const { subjectCategory, icon, iconVersion, aiFailed } = await classifyModuleWithAi({ name, code })
  if (aiFailed) await recordCategoryMiss(name)
  return { subjectCategory, icon, iconVersion }
}

/** Ohne KI, damit das Laden der Modulliste nie auf Cloudflare wartet; Unsicheres wird vorgemerkt. */
async function classifyWithoutAi({ name, code }) {
  const { subjectCategory, icon, source } = classifyModule({ name, code })
  if (isCategoryMiss({ source })) await recordCategoryMiss(name)
  return { subjectCategory, icon }
}

/** Noch nicht klassifizierte Module (angelegt vor der Kategorie-Zuordnung) werden nachgeholt. */
async function addMissingClassifications(modules) {
  for (const module of modules.filter((candidate) => candidate.subjectCategory === undefined)) {
    Object.assign(module, await classifyWithoutAi(module))
    await module.save()
  }
}

export async function listModules(userId) {
  const modules = await Module.find({ userId }).sort({ createdAt: 1, _id: 1 })
  await addMissingClassifications(modules)
  return toResponses(userId, modules)
}

export async function createModule(userId, body) {
  const { set } = splitChanges(body)
  const classification = await classify(set)
  const module = await Module.create({ ...set, ...classification, userId })
  return toResponse(userId, module)
}

/** Wirft 404, wenn das Modul nicht existiert, fremd ist oder die ID ungültig ist. */
export async function assertOwnModule(userId, moduleId) {
  if (!(await Module.exists(ownModuleFilter(userId, moduleId)))) throw notFound()
}

export async function getModule(userId, moduleId) {
  const module = await Module.findOne(ownModuleFilter(userId, moduleId))
  if (!module) throw notFound()
  return toResponse(userId, module)
}

/** Neue Kategorie samt Icon, wenn sich Name oder Kürzel ändern; sonst null. */
async function classificationAfterChanges(filter, { set, unset }) {
  if (!CLASSIFICATION_SOURCE_FIELDS.some((field) => field in set || field in unset)) return null
  const current = await Module.findOne(filter)
  if (!current) throw notFound()
  const [name, code] = CLASSIFICATION_SOURCE_FIELDS.map((field) =>
    field in unset ? undefined : (set[field] ?? current[field]),
  )
  return classify({ name, code })
}

export async function updateModule(userId, moduleId, body) {
  const filter = ownModuleFilter(userId, moduleId)
  const { set, unset } = splitChanges(body)
  const classification = await classificationAfterChanges(filter, { set, unset })
  if (classification) Object.assign(set, classification)
  const module = await Module.findOneAndUpdate(
    filter,
    { $set: set, $unset: unset },
    { returnDocument: 'after', runValidators: true }
  )
  if (!module) throw notFound()
  return toResponse(userId, module)
}

export async function deleteModule(userId, moduleId) {
  const { deletedCount } = await Module.deleteOne(ownModuleFilter(userId, moduleId))
  if (deletedCount === 0) throw notFound()
  // Wie im Löschdialog angekündigt: Aufgaben des Moduls werden mit entfernt.
  await Task.deleteMany({ userId, moduleId })
}
