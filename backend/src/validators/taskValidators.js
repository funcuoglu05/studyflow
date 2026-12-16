import { TASK_LIMITS, TASK_PRIORITIES, TASK_STATUSES } from '../constants.js'
import { parseCalendarDate } from '../utils/calendarDate.js'
import { isEmptyValue } from './moduleValidators.js'

const { titleMaxLength, descriptionMaxLength } = TASK_LIMITS

function checkTitle(title, fields) {
  if (typeof title !== 'string' || title.trim() === '') {
    fields.title = 'Bitte einen Titel eingeben.'
  } else if (title.trim().length > titleMaxLength) {
    fields.title = `Der Titel darf höchstens ${titleMaxLength} Zeichen lang sein.`
  }
}

function checkModuleId(moduleId, fields) {
  if (typeof moduleId !== 'string' || moduleId.trim() === '') fields.moduleId = 'Bitte ein Modul wählen.'
}

function checkDeadline(deadline, fields) {
  if (isEmptyValue(deadline)) fields.deadline = 'Bitte eine Abgabefrist wählen.'
  else if (!parseCalendarDate(deadline)) fields.deadline = 'Bitte ein gültiges Datum wählen.'
}

function checkPriority(priority, fields) {
  if (!TASK_PRIORITIES.includes(priority)) fields.priority = 'Bitte eine gültige Priorität wählen.'
}

function checkDescription(description, fields) {
  if (isEmptyValue(description)) return
  if (typeof description !== 'string' || description.trim().length > descriptionMaxLength) {
    fields.description = `Die Beschreibung darf höchstens ${descriptionMaxLength} Zeichen lang sein.`
  }
}

const CHECKS = { title: checkTitle, moduleId: checkModuleId, deadline: checkDeadline }
const OPTIONAL_CHECKS = { priority: checkPriority, description: checkDescription }

export function validateCreateTask(body = {}) {
  const fields = {}
  for (const [field, check] of Object.entries(CHECKS)) check(body[field], fields)
  for (const [field, check] of Object.entries(OPTIONAL_CHECKS)) {
    if (body[field] !== undefined) check(body[field], fields)
  }
  return fields
}

/** PUT ändert nur mitgeschickte Felder; Pflichtfelder dürfen dabei nicht leer werden. */
export function validateUpdateTask(body = {}) {
  const fields = {}
  for (const [field, check] of Object.entries({ ...CHECKS, ...OPTIONAL_CHECKS })) {
    if (body[field] !== undefined) check(body[field], fields)
  }
  return fields
}

export function validateTaskStatus(body = {}) {
  return TASK_STATUSES.includes(body.status) ? {} : { status: 'Bitte einen gültigen Status wählen.' }
}
