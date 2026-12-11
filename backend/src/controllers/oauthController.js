import { findOrCreateOAuthUser } from '../services/oauthUserService.js'
import { issueOAuthState, consumeOAuthState } from '../utils/oauthState.js'
import { setSessionCookie } from '../utils/session.js'
import { getClientOrigin } from '../utils/clientOrigin.js'
import { ERROR_CODES } from '../constants.js'

const LOGIN_PATH = '/login'
const EMAIL_TAKEN_SUFFIX = '_email_taken'

/**
 * Erzeugt Start- und Callback-Handler für einen OAuth-Anbieter.
 * @param {{ name: string, label: string, idField: string,
 *   buildAuthUrl: (state: string) => string,
 *   fetchProfile: (code: string) => Promise<object> }} provider
 */
export function createOAuthHandlers(provider) {
  function start(req, res) {
    const state = issueOAuthState(res)
    res.redirect(provider.buildAuthUrl(state))
  }

  async function callback(req, res) {
    const clientOrigin = getClientOrigin()
    const isStateValid = consumeOAuthState(req, res)
    const { code, error } = req.query
    const fail = (reason, errorParam = provider.name) => {
      console.error(`${provider.label}-Anmeldung fehlgeschlagen: ${reason}`)
      res.redirect(`${clientOrigin}${LOGIN_PATH}?error=${errorParam}`)
    }

    if (!isStateValid) return fail('state stimmt nicht')
    if (typeof error === 'string') return fail(`Abbruch bei ${provider.label} (${error})`)
    if (typeof code !== 'string') return fail('kein Code erhalten')

    try {
      const profile = await provider.fetchProfile(code)
      const user = await findOrCreateOAuthUser(provider.idField, profile)
      setSessionCookie(res, user)
      res.redirect(`${clientOrigin}/`)
    } catch (err) {
      const isEmailTaken = err.code === ERROR_CODES.EMAIL_TAKEN
      fail(err.message, isEmailTaken ? `${provider.name}${EMAIL_TAKEN_SUFFIX}` : provider.name)
    }
  }

  return { start, callback }
}
