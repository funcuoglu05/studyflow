export const NAME_MAX_LENGTH = 60
export const PASSWORD_MIN_LENGTH = 8

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const MESSAGES = Object.freeze({
  nameRequired: 'Bitte gib deinen Namen ein.',
  nameTooLong: `Der Name darf höchstens ${NAME_MAX_LENGTH} Zeichen lang sein.`,
  emailInvalid: 'Bitte gib eine gültige E-Mail-Adresse ein.',
  passwordRequired: 'Bitte gib dein Passwort ein.',
  passwordTooShort: `Das Passwort muss mindestens ${PASSWORD_MIN_LENGTH} Zeichen lang sein.`,
  passwordMismatch: 'Die Passwörter stimmen nicht überein.',
})

function validateEmail(email) {
  return EMAIL_PATTERN.test(email.trim()) ? null : MESSAGES.emailInvalid
}

function validateName(name) {
  const trimmed = name.trim()
  if (!trimmed) return MESSAGES.nameRequired
  if (trimmed.length > NAME_MAX_LENGTH) return MESSAGES.nameTooLong
  return null
}

function validateNewPassword(password) {
  return password.length >= PASSWORD_MIN_LENGTH ? null : MESSAGES.passwordTooShort
}

function collectErrors(checks) {
  return Object.fromEntries(Object.entries(checks).filter(([, message]) => message))
}

export function validateLogin({ email, password }) {
  return collectErrors({
    email: validateEmail(email),
    password: password ? null : MESSAGES.passwordRequired,
  })
}

function validatePasswordPair({ password, passwordConfirm }) {
  return {
    password: validateNewPassword(password),
    passwordConfirm: password === passwordConfirm ? null : MESSAGES.passwordMismatch,
  }
}

export function validateRegister({ name, email, password, passwordConfirm }) {
  return collectErrors({
    name: validateName(name),
    email: validateEmail(email),
    ...validatePasswordPair({ password, passwordConfirm }),
  })
}

export function validateForgotPassword({ email }) {
  return collectErrors({ email: validateEmail(email) })
}

export function validateResetPassword({ password, passwordConfirm }) {
  return collectErrors(validatePasswordPair({ password, passwordConfirm }))
}
