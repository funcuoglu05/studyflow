import { runAiModel } from './cloudflareAiService.js'

const MODEL = '@cf/baai/bge-m3'
const DEFAULT_TIMEOUT_MS = 3000

/** Dimension der Vektoren, die das Modell liefert. */
export const EMBEDDING_DIM = 1024

const isVector = (vector) => Array.isArray(vector) && vector.length === EMBEDDING_DIM && vector.every(Number.isFinite)

/** Normalisierte Embeddings, ein Vektor pro Text. Überträgt ausschließlich die Texte. */
export async function embedTexts(texts, { timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const vectors = (await runAiModel(MODEL, { text: texts }, { timeoutMs }))?.data
  if (!Array.isArray(vectors) || vectors.length !== texts.length || !vectors.every(isVector)) {
    throw new Error('Cloudflare lieferte keine gültigen Vektoren')
  }
  return vectors
}
