import { signToken, cookieOptions } from './token.js'
import { AUTH_COOKIE } from '../constants.js'

export function setSessionCookie(res, user) {
  res.cookie(AUTH_COOKIE, signToken(user.id), cookieOptions())
}
