import { AiUsage } from '../models/AiUsage.js'

/**
 * Anfragearten mit vorsichtig geschätzten Kosten und dem Tagesstand, bis zu dem sie erlaubt sind.
 * Kostenlos sind 10.000 Neurons pro Tag. Das Sprachmodell endet früher, damit danach noch
 * Embeddings möglich sind.
 */
export const AI_REQUESTS = Object.freeze({
  EMBEDDING: Object.freeze({ neurons: 0.1, dailyLimit: 9900 }),
  ICON_DECISION: Object.freeze({ neurons: 14, dailyLimit: 9000 }), // gemessen: 7,4 bis 14
})

const DUPLICATE_KEY = 11000
const utcDay = () => new Date().toISOString().slice(0, 10)

async function ensureCounter(day) {
  try {
    await AiUsage.updateOne({ day }, { $setOnInsert: { neurons: 0 } }, { upsert: true })
  } catch (error) {
    if (error.code !== DUPLICATE_KEY) throw error // gleichzeitig angelegt: Zähler existiert
  }
}

/** Bucht eine Anfrage vorab (auch bei Timeouts fällt Verbrauch an). Wirft, wenn das Tageslimit erreicht ist. */
export async function reserveNeurons({ neurons, dailyLimit }) {
  const day = utcDay()
  await ensureCounter(day)
  const { matchedCount } = await AiUsage.updateOne(
    { day, neurons: { $lte: dailyLimit - neurons } },
    { $inc: { neurons } },
  )
  if (matchedCount === 0) throw new Error('Tageslimit für Cloudflare erreicht')
}
