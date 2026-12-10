import { getClientOrigin } from './clientOrigin.js'

export function getOAuthRedirectUri(providerName) {
  return `${getClientOrigin()}/api/auth/${providerName}/callback`
}

// Fehlermeldungen der Bibliotheken enthalten teils Token oder Payload nach einem Doppelpunkt
// (z. B. "Invalid token signature: <jwt>"). Für das Log nur den Teil davor verwenden.
export function safeErrorReason(err) {
  return String(err?.message ?? err).split(':')[0].trim()
}

/** Führt einen OAuth-Schritt aus und ersetzt dessen Fehler durch eine Log-taugliche Beschreibung. */
export async function runOAuthStep(description, step) {
  try {
    return await step()
  } catch (err) {
    throw new Error(`${description}: ${safeErrorReason(err)}`, { cause: err })
  }
}
