import { registerUser, authenticate } from '../services/authService.js'
import { requestPasswordReset, resetPassword as resetUserPassword } from '../services/passwordResetService.js'
import { cookieOptions } from '../utils/token.js'
import { setSessionCookie } from '../utils/session.js'
import { AUTH_COOKIE } from '../constants.js'

const PASSWORD_RESET_REQUESTED_MESSAGE =
  'Falls ein Konto mit dieser E-Mail-Adresse existiert, erhältst du einen Link zum Zurücksetzen deines Passworts.'

function startSession(res, status, user) {
  setSessionCookie(res, user)
  res.status(status).json({ user })
}

export async function register(req, res) {
  const user = await registerUser(req.body)
  startSession(res, 201, user)
}

export async function login(req, res) {
  const user = await authenticate(req.body)
  startSession(res, 200, user)
}

export function logout(req, res) {
  // eslint-disable-next-line no-unused-vars
  const { maxAge, ...options } = cookieOptions()
  res.clearCookie(AUTH_COOKIE, options)
  res.status(204).end()
}

export function me(req, res) {
  res.json({ user: req.user })
}

export async function forgotPassword(req, res) {
  await requestPasswordReset(req.body.email)
  // Immer dieselbe Antwort, damit sich nicht ermitteln lässt, ob ein Konto existiert.
  res.json({ message: PASSWORD_RESET_REQUESTED_MESSAGE })
}

export async function resetPassword(req, res) {
  await resetUserPassword(req.body)
  res.status(204).end()
}
