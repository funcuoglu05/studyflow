// Gleiche Grenzen wie im Backend (MODULE_LIMITS).
export const MODULE_LIMITS = Object.freeze({
  nameMaxLength: 80,
  codeMaxLength: 20,
  lecturerMaxLength: 80,
  creditsMin: 0,
  creditsMax: 30,
  creditsStep: 0.5,
})

const { nameMaxLength, codeMaxLength, lecturerMaxLength, creditsMin, creditsMax, creditsStep } = MODULE_LIMITS
// Ziffern, optional mit Nachkommastellen; Komma ist vorher schon in einen Punkt umgewandelt.
const DECIMAL_NUMBER = /^\d+(\.\d+)?$/

/** 7.5 -> "7,5", 5 -> "5" */
export const formatCredits = (credits) => String(credits).replace('.', ',')

/** "7,5" oder "7.5" -> 7.5; leer -> null; keine Zahl -> NaN */
export function parseCredits(text) {
  const normalized = text.trim().replace(',', '.')
  if (!normalized) return null
  return DECIMAL_NUMBER.test(normalized) ? Number(normalized) : Number.NaN
}

const isValidCredits = (value) =>
  value >= creditsMin && value <= creditsMax && Number.isInteger(value / creditsStep)

const MESSAGES = Object.freeze({
  nameRequired: 'Bitte gib einen Modulnamen ein.',
  nameTooLong: `Der Modulname darf höchstens ${nameMaxLength} Zeichen lang sein.`,
  codeTooLong: `Das Modulkürzel darf höchstens ${codeMaxLength} Zeichen lang sein.`,
  lecturerTooLong: `Der Name der Lehrperson darf höchstens ${lecturerMaxLength} Zeichen lang sein.`,
  creditsInvalid:
    `Leistungspunkte müssen zwischen ${creditsMin} und ${creditsMax} liegen ` +
    `(in Schritten von ${formatCredits(creditsStep)}).`,
})

function validateName(name) {
  const trimmed = name.trim()
  if (!trimmed) return MESSAGES.nameRequired
  return trimmed.length > nameMaxLength ? MESSAGES.nameTooLong : null
}

const maxLengthCheck = (value, maxLength, message) => (value.trim().length > maxLength ? message : null)

function validateCredits(credits) {
  const value = parseCredits(credits)
  if (value === null) return null
  return isValidCredits(value) ? null : MESSAGES.creditsInvalid
}

/** Prüft die Formularwerte (alles Strings) und liefert { feld: meldung } für fehlerhafte Felder. */
export function validateModule({ name, code, credits, lecturer }) {
  const checks = {
    name: validateName(name),
    code: maxLengthCheck(code, codeMaxLength, MESSAGES.codeTooLong),
    credits: validateCredits(credits),
    lecturer: maxLengthCheck(lecturer, lecturerMaxLength, MESSAGES.lecturerTooLong),
  }
  return Object.fromEntries(Object.entries(checks).filter(([, message]) => message))
}

/** Modul aus der API -> Formularwerte; ohne Modul ein leeres Formular. */
export function toModuleFormValues(module) {
  return {
    name: module?.name ?? '',
    code: module?.code ?? '',
    credits: module?.credits == null ? '' : formatCredits(module.credits),
    lecturer: module?.lecturer ?? '',
  }
}

/** Formularwerte -> API-Body; leere optionale Felder werden im Backend entfernt. */
export function toModulePayload({ name, code, credits, lecturer }) {
  return {
    name: name.trim(),
    code: code.trim(),
    credits: parseCredits(credits),
    lecturer: lecturer.trim(),
  }
}
