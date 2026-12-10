import { OAuth2Client } from 'google-auth-library'
import { getOAuthRedirectUri, runOAuthStep } from '../utils/oauth.js'

const PROVIDER_NAME = 'google'
const GOOGLE_SCOPES = ['openid', 'email', 'profile']

function getGoogleConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  if (!clientId || !clientSecret) {
    throw new Error('GOOGLE_CLIENT_ID oder GOOGLE_CLIENT_SECRET ist nicht gesetzt')
  }
  return { clientId, clientSecret }
}

function createClient({ clientId, clientSecret }) {
  return new OAuth2Client({ clientId, clientSecret, redirectUri: getOAuthRedirectUri(PROVIDER_NAME) })
}

function buildAuthUrl(state) {
  return createClient(getGoogleConfig()).generateAuthUrl({
    scope: GOOGLE_SCOPES,
    prompt: 'select_account',
    state,
  })
}

/** Tauscht den Code gegen Tokens, prüft das ID-Token und liefert das vereinheitlichte Profil. */
async function fetchProfile(code) {
  const config = getGoogleConfig()
  const client = createClient(config)

  const { tokens } = await runOAuthStep('Code-Tausch fehlgeschlagen', () => client.getToken(code))
  if (!tokens.id_token) throw new Error('Kein ID-Token in der Antwort von Google')
  const ticket = await runOAuthStep('ID-Token ungültig', () =>
    client.verifyIdToken({ idToken: tokens.id_token, audience: config.clientId })
  )
  const profile = ticket.getPayload()

  if (!profile?.sub || !profile.email) throw new Error('Google-Profil unvollständig')
  if (profile.email_verified !== true) throw new Error('E-Mail nicht verifiziert')

  // Google bestätigt die E-Mail-Adresse, daher darf ein bestehendes Konto verknüpft werden.
  return { providerId: profile.sub, email: profile.email, name: profile.name, allowEmailLinking: true }
}

export const googleProvider = Object.freeze({
  name: PROVIDER_NAME,
  label: 'Google',
  idField: 'googleId',
  buildAuthUrl,
  fetchProfile,
})
