import { createRemoteJWKSet, jwtVerify } from 'jose'
import { getOAuthRedirectUri, runOAuthStep } from '../utils/oauth.js'
import { isValidEmail } from '../validators/authValidators.js'

const PROVIDER_NAME = 'microsoft'
const AUTHORITY = 'https://login.microsoftonline.com'
const AUTHORIZE_URL = `${AUTHORITY}/common/oauth2/v2.0/authorize`
const TOKEN_URL = `${AUTHORITY}/common/oauth2/v2.0/token`
const JWKS_URL = `${AUTHORITY}/common/discovery/v2.0/keys`
const SCOPES = 'openid email profile'
// Tenant aller persönlichen Microsoft-Konten (outlook.com, hotmail.com, …)
const PERSONAL_ACCOUNT_TENANT_ID = '9188040d-6c67-4c5b-b112-36a304b66dad'

// Schlüssel werden von jose erst bei Bedarf geladen und zwischengespeichert.
const jwks = createRemoteJWKSet(new URL(JWKS_URL))

function getMicrosoftConfig() {
  const clientId = process.env.MICROSOFT_CLIENT_ID
  const clientSecret = process.env.MICROSOFT_CLIENT_SECRET
  if (!clientId || !clientSecret) {
    throw new Error('MICROSOFT_CLIENT_ID oder MICROSOFT_CLIENT_SECRET ist nicht gesetzt')
  }
  return { clientId, clientSecret }
}

function buildAuthUrl(state) {
  const params = new URLSearchParams({
    client_id: getMicrosoftConfig().clientId,
    response_type: 'code',
    response_mode: 'query',
    redirect_uri: getOAuthRedirectUri(PROVIDER_NAME),
    scope: SCOPES,
    prompt: 'select_account',
    state,
  })
  return `${AUTHORIZE_URL}?${params}`
}

async function exchangeCode(code, { clientId, clientSecret }) {
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: getOAuthRedirectUri(PROVIDER_NAME),
      scope: SCOPES,
    }),
  })
  const data = await response.json().catch(() => ({}))
  // Nur den Fehlercode (z. B. "invalid_grant") weitergeben, keine Antwortdetails.
  if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`)
  if (!data.id_token) throw new Error('kein ID-Token in der Antwort')
  return data.id_token
}

async function verifyIdToken(idToken, audience) {
  const { payload } = await jwtVerify(idToken, jwks, { audience })
  // Bei "common" ist der Aussteller tenant-spezifisch und muss zur tid im Token passen.
  if (!payload.tid || payload.iss !== `${AUTHORITY}/${payload.tid}/v2.0`) {
    throw new Error('Aussteller (iss) passt nicht zum Tenant (tid)')
  }
  return payload
}

/** Tauscht den Code gegen Tokens, prüft das ID-Token und liefert das vereinheitlichte Profil. */
async function fetchProfile(code) {
  const config = getMicrosoftConfig()
  const idToken = await runOAuthStep('Code-Tausch fehlgeschlagen', () => exchangeCode(code, config))
  const claims = await runOAuthStep('ID-Token ungültig', () => verifyIdToken(idToken, config.clientId))

  const objectId = claims.oid || claims.sub
  const email = claims.email || claims.preferred_username
  if (!objectId) throw new Error('Microsoft-Profil unvollständig')
  if (!isValidEmail(email)) throw new Error('Microsoft-Profil ohne gültige E-Mail-Adresse')

  return {
    providerId: `${claims.tid}:${objectId}`,
    email,
    name: claims.name,
    // Nur persönliche Konten bestätigen die E-Mail verlässlich; Organisationen können sie frei setzen.
    allowEmailLinking: claims.tid === PERSONAL_ACCOUNT_TENANT_ID,
  }
}

export const microsoftProvider = Object.freeze({
  name: PROVIDER_NAME,
  label: 'Microsoft',
  idField: 'microsoftId',
  buildAuthUrl,
  fetchProfile,
})
