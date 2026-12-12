import { NameEmbedding } from '../models/NameEmbedding.js'
import { nameKey } from '../utils/nameKey.js'
import { AI_REQUESTS, reserveNeurons } from './aiBudgetService.js'
import { embedTexts } from './embeddingService.js'

const toBuffer = (vector) => Buffer.from(Float32Array.from(vector).buffer)
// Kopie, weil Float32Array einen durch 4 teilbaren Startpunkt im Speicher braucht.
const toVector = (buffer) => new Float32Array(Uint8Array.from(buffer).buffer)

/** Der Zwischenspeicher ist nur eine Optimierung: Fehler beim Schreiben blockieren nichts. */
async function saveToCache(name, vector) {
  try {
    await NameEmbedding.updateOne({ name }, { $setOnInsert: { vector: toBuffer(vector) } }, { upsert: true })
  } catch (error) {
    console.error('Embedding eines Modulnamens konnte nicht gespeichert werden', error)
  }
}

/** Embedding eines Modulnamens aus der Datenbank, sonst von Cloudflare. Wirft, wenn beides scheitert. */
export async function getNameEmbedding(name) {
  const key = nameKey(name)
  const cached = await NameEmbedding.findOne({ name: key })
  if (cached) return toVector(cached.vector)

  await reserveNeurons(AI_REQUESTS.EMBEDDING)
  const [vector] = await embedTexts([key])
  await saveToCache(key, vector)
  return Float32Array.from(vector)
}
