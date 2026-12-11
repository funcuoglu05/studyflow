import { User } from '../models/User.js'
import { verifyToken } from '../utils/token.js'
import { httpError } from '../utils/httpError.js'
import { AUTH_COOKIE, ERROR_CODES } from '../constants.js'

const unauthorized = () =>
  httpError(401, ERROR_CODES.UNAUTHORIZED, 'Bitte melde dich an.')

export async function requireAuth(req, res, next) {
  const token = req.cookies?.[AUTH_COOKIE]
  if (!token) return next(unauthorized())

  let payload
  try {
    payload = verifyToken(token)
  } catch {
    return next(unauthorized())
  }

  const user = await User.findById(payload.sub)
  if (!user || user.changedPasswordAfter(payload.iat)) return next(unauthorized())

  req.user = user
  next()
}