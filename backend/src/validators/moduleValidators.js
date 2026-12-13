import { MODULE_LIMITS } from '../constants.js'

const { nameMaxLength, codeMaxLength, lecturerMaxLength, creditsMin, creditsMax, creditsStep } = MODULE_LIMITS

const formatGermanNumber = (value) => String(value).replace('.', ',')

const CREDITS_MESSAGE =
  `Leistungspunkte müssen zwischen ${creditsMin} und ${creditsMax} liegen ` +
  `(in Schritten von ${formatGermanNumber(creditsStep)}).`

/** Zahl von creditsMin bis creditsMax in Schritten von creditsStep (z. B. 7.5). */
export function isValidCredits(value) {
  return (
    typeof value === 'number' &&
    value >= creditsMin &&
    value <= creditsMax &&
    Number.isInteger(value / creditsStep)
  )
}

/** Leere optionale Felder (fehlend, null oder nur Leerzeichen) gelten als "nicht angegeben". */
export function isEmptyValue(value) {
  return value === undefined || value === null || (typeof value === 'string' && value.trim() === '')
}

function checkName(name, fields) {
  if (typeof name !== 'string' || name.trim() === '') {
    fields.name = 'Bitte gib einen Modulnamen ein.'
  } else if (name.trim().length > nameMaxLength) {
    fields.name = `Der Modulname darf höchstens ${nameMaxLength} Zeichen lang sein.`
  }
}

function checkOptionalText(value, maxLength, message, fields, key) {
  if (isEmptyValue(value)) return
  if (typeof value !== 'string' || value.trim().length > maxLength) fields[key] = message
}

function checkCredits(credits, fields) {
  if (isEmptyValue(credits)) return
  if (!isValidCredits(credits)) fields.credits = CREDITS_MESSAGE
}

function checkOptionalFields(body, fields) {
  checkOptionalText(body.code, codeMaxLength,
    `Das Modulkürzel darf höchstens ${codeMaxLength} Zeichen lang sein.`, fields, 'code')
  checkOptionalText(body.lecturer, lecturerMaxLength,
    `Der Name der Lehrperson darf höchstens ${lecturerMaxLength} Zeichen lang sein.`, fields, 'lecturer')
  checkCredits(body.credits, fields)
}

export function validateCreateModule(body = {}) {
  const fields = {}
  checkName(body.name, fields)
  checkOptionalFields(body, fields)
  return fields
}

/** PATCH ändert nur mitgeschickte Felder; ein mitgeschickter Name darf nicht leer sein. */
export function validateUpdateModule(body = {}) {
  const fields = {}
  if (body.name !== undefined) checkName(body.name, fields)
  checkOptionalFields(body, fields)
  return fields
}
