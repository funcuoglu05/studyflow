const MODEL = '@cf/baai/bge-m3'
const API_BASE_URL = 'https://api.cloudflare.com/client/v4/accounts'
const DEFAULT_TIMEOUT_MS = 3000

/** Dimension der Vektoren, die das Modell liefert. */
export const EMBEDDING_DIM = 1024

const isVector = (vector) => Array.isArray(vector) && vector.length === EMBEDDING_DIM && vector.every(Number.isFinite)

/**
 * Normalisierte Embeddings über Cloudflare Workers AI, ein Vektor pro Text.
 * Überträgt ausschließlich die Texte. Wirft bei fehlenden Zugangsdaten, Timeout, Limit oder
 * ungültiger Antwort; die Meldungen enthalten nie Konto-ID oder Token.
 */
export async function embedTexts(texts, { timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const { CF_ACCOUNT_ID: accountId, CF_AI_TOKEN: token } = process.env
  if (!accountId || !token) throw new Error('CF_ACCOUNT_ID oder CF_AI_TOKEN ist nicht gesetzt')

  const response = await fetch(`${API_BASE_URL}/${accountId}/ai/run/${MODEL}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: texts }),
    signal: AbortSignal.timeout(timeoutMs),
  })
  if (!response.ok) throw new Error(`Cloudflare antwortete mit HTTP ${response.status}`)

  const vectors = (await response.json())?.result?.data
  if (!Array.isArray(vectors) || vectors.length !== texts.length || !vectors.every(isVector)) {
    throw new Error('Cloudflare lieferte keine gültigen Vektoren')
  }
  return vectors
}
