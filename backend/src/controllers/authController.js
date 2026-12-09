import { registerUser, authenticate } from '../services/authService.js'
import { cookieOptions } from '../utils/token.js'
import { setSessionCookie } from '../utils/session.js'
import { AUTH_COOKIE } from '../constants.js'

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
