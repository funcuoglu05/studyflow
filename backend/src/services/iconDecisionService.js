import { NEUTRAL_MODULE_ICON } from '../constants.js'
import iconCandidates from '../data/iconCandidates.json' with { type: 'json' }
import { IconDecision } from '../models/IconDecision.js'
import { buildSystemPrompt, buildUserPrompt, parseIconAnswer } from '../utils/iconPrompt.js'
import { nameKey } from '../utils/nameKey.js'
import { AI_REQUESTS, reserveNeurons } from './aiBudgetService.js'
import { runAiModel } from './cloudflareAiService.js'

/**
 * Bei jeder Änderung an Modell, Prompt oder Icon-Bedeutungen erhöhen: Zwischengespeicherte Ergebnisse
 * gelten dann nicht mehr, und npm run icons:update berechnet bestehende Module neu.
 */
export const ICON_DECISION_VERSION = 1

const MODEL = '@cf/google/gemma-4-26b-a4b-it'
const TIMEOUT_MS = 5000
const MODEL_OPTIONS = Object.freeze({
  temperature: 0,
  max_tokens: 40,
  chat_template_kwargs: { enable_thinking: false },
})

const VALID_ICONS = new Set([...Object.keys(iconCandidates.meanings), NEUTRAL_MODULE_ICON])
export const SYSTEM_PROMPT = buildSystemPrompt(iconCandidates.meanings, NEUTRAL_MODULE_ICON)

async function askModel(name, topics) {
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: buildUserPrompt(name, topics) },
  ]
  const result = await runAiModel(MODEL, { messages, ...MODEL_OPTIONS }, { timeoutMs: TIMEOUT_MS })
  return parseIconAnswer(result?.choices?.[0]?.message?.content, VALID_ICONS)
}

/** Der Zwischenspeicher ist nur eine Optimierung: Fehler beim Schreiben blockieren nichts. */
async function saveToCache(name, icon) {
  try {
    await IconDecision.updateOne({ name }, { $set: { icon, version: ICON_DECISION_VERSION } }, { upsert: true })
  } catch (error) {
    console.error('Icon-Entscheidung konnte nicht gespeichert werden', error)
  }
}

/**
 * Icon laut Sprachmodell für einen Modulnamen und dessen wahrscheinlichste Fachgebiete, aus der
 * Datenbank oder von Cloudflare. null, wenn das Modell keines sicher zuordnet. Wirft bei
 * Ausfall, Timeout oder erreichtem Tageslimit.
 */
export async function decideIcon(name, topics) {
  const key = nameKey(name)
  const cached = await IconDecision.findOne({ name: key, version: ICON_DECISION_VERSION })
  if (cached) return cached.icon

  await reserveNeurons(AI_REQUESTS.ICON_DECISION)
  const icon = await askModel(key, topics)
  await saveToCache(key, icon)
  return icon
}
