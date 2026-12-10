import { NAME_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '../constants.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isFilled(value) {
  return typeof value === 'string' && value.trim().length > 0
}

export function isValidEmail(email) {
  return isFilled(email) && EMAIL_PATTERN.test(email.trim())
}

function checkEmail(email, fields) {
  if (!isValidEmail(email)) {
    fields.email = 'Bitte gib eine gültige E-Mail-Adresse ein.'
  }
}

function checkNewPassword(password, fields) {
  if (typeof password !== 'string' || password.length < PASSWORD_MIN_LENGTH) {
    fields.password = `Das Passwort muss mindestens ${PASSWORD_MIN_LENGTH} Zeichen lang sein.`
  }
}

export function validateRegister({ name, email, password } = {}) {
  const fields = {}
  if (!isFilled(name)) fields.name = 'Bitte gib deinen Namen ein.'
  else if (name.trim().length > NAME_MAX_LENGTH) {
    fields.name = `Der Name darf höchstens ${NAME_MAX_LENGTH} Zeichen lang sein.`
  }
  checkEmail(email, fields)
  checkNewPassword(password, fields)
  return fields
}

export function validateLogin({ email, password } = {}) {
  const fields = {}
  checkEmail(email, fields)
  if (!isFilled(password)) fields.password = 'Bitte gib dein Passwort ein.'
  return fields
}
export function validateForgotPassword({ email } = {}) {
  const fields = {}
  checkEmail(email, fields)
  return fields
}

export function validateResetPassword({ token, password } = {}) {
  const fields = {}
  if (!isFilled(token)) fields.token = 'Der Link zum Zurücksetzen ist unvollständig.'
  checkNewPassword(password, fields)
  return fields
}
