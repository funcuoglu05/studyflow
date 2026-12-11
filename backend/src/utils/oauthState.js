import crypto from 'node:crypto'
import { OAUTH_STATE_BYTES, OAUTH_STATE_COOKIE, OAUTH_STATE_TTL_SECONDS } from '../constants.js'
import { baseCookieOptions } from './cookies.js'

/** Erzeugt einen zufälligen state-Wert und merkt ihn sich als HttpOnly-Cookie. */
export function issueOAuthState(res) {
  const state = crypto.randomBytes(OAUTH_STATE_BYTES).toString('hex')
  res.cookie(OAUTH_STATE_COOKIE, state, {
    ...baseCookieOptions(),
    maxAge: OAUTH_STATE_TTL_SECONDS * 1000,
  })
  return state
}

/** Prüft den zurückgelieferten state gegen das Cookie und löscht das Cookie (einmalig gültig). */
export function consumeOAuthState(req, res) {
  const expected = req.cookies?.[OAUTH_STATE_COOKIE]
  const received = req.query.state
  res.clearCookie(OAUTH_STATE_COOKIE, baseCookieOptions())

  if (typeof expected !== 'string' || typeof received !== 'string') return false
  const expectedBuffer = Buffer.from(expected)
  const receivedBuffer = Buffer.from(received)
  return (
    expectedBuffer.length === receivedBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
  )
}
