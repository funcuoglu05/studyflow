import { fuzzyPrefixDistance } from './editDistance'
import { COMPOUND_ENDINGS, FALLBACK_ICON, FILLER_WORDS, HINT_RULES, ICON_RULES } from './moduleIconMap'
import { formatCredits } from './moduleForm'

const UMLAUTS = Object.freeze({ ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' })

/**
 * Für den Vergleich vereinheitlichen: klein, Umlaute ausgeschrieben, Akzente entfernt,
 * Satzzeichen zu Leerzeichen, Buchstaben und Ziffern getrennt ("MAT101" -> "mat 101").
 */
export function normalizeForMatching(text) {
  return (text ?? '')
    .toLowerCase()
    .replace(/[äöüß]/g, (umlaut) => UMLAUTS[umlaut])
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/([a-z])(?=\d)|(\d)(?=[a-z])/g, '$1$2 ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function matchesRule(text, { keywords, words = [] }) {
  const tokens = text.split(' ')
  return keywords.some((keyword) => text.includes(keyword)) || words.some((word) => tokens.includes(word))
}

function findIconKey(normalizedText, rules) {
  if (!normalizedText) return null
  return rules.find((rule) => matchesRule(normalizedText, rule))?.icon ?? null
}

function removeFillerWords(text) {
  return text.split(' ').filter((word) => !FILLER_WORDS.includes(word)).join(' ')
}

// Ein abgetrennter Wortanfang muss mindestens so lang bleiben ("bio|technik").
const MIN_COMPOUND_HEAD_LENGTH = 3

/** "werkstofftechnik" -> ["werkstoff", "technik"]; ein Fugen-s fällt weg ("wirtschafts|recht"). */
function splitCompound(word) {
  const ending = COMPOUND_ENDINGS.find(
    (candidate) => word.endsWith(candidate) && word.length - candidate.length >= MIN_COMPOUND_HEAD_LENGTH,
  )
  if (!ending) return [word]
  const head = word.slice(0, -ending.length).replace(/([^s])s$/, '$1')
  return [...splitCompound(head), ending]
}

/** Jedes Wort bleibt erhalten, zusammengesetzte Wörter kommen mit ihren Teilwörtern dazu. */
function addCompoundParts(text) {
  const words = text.split(' ')
  return [...new Set(words.flatMap((word) => [word, ...splitCompound(word)]))].join(' ')
}

// Kürzere Wörter und Begriffe sind für Tippfehler-Toleranz zu mehrdeutig ("rechnen" ≠ "recht").
const MIN_TYPO_TERM_LENGTH = 6
const SHORT_TERM_LENGTH = 6
const MAX_TYPOS_SHORT_TERM = 1
const MAX_TYPOS_LONG_TERM = 2

const TYPO_TERMS = ICON_RULES.flatMap(({ icon, keywords }) =>
  keywords
    .filter((term) => !term.includes(' ') && term.length >= MIN_TYPO_TERM_LENGTH)
    .map((term) => ({ term, icon })),
)

function allowedTypos(term) {
  return term.length <= SHORT_TERM_LENGTH ? MAX_TYPOS_SHORT_TERM : MAX_TYPOS_LONG_TERM
}

/** Ähnlichster Begriff per Levenshtein – nur wenn alle gleich guten Treffer dasselbe Icon ergeben. */
function findIconKeyByTypo(text) {
  // Abgetrennte Wortenden sind nur allgemeine Hinweise ("technik" ≈ "mechani" wäre ein Fehltreffer).
  const words = text
    .split(' ')
    .filter((word) => word.length >= MIN_TYPO_TERM_LENGTH && !COMPOUND_ENDINGS.includes(word))
  const matches = words
    .flatMap((word) => TYPO_TERMS.map(({ term, icon }) => ({ term, icon, distance: fuzzyPrefixDistance(term, word) })))
    .filter(({ term, distance }) => distance <= allowedTypos(term))
  if (matches.length === 0) return null

  const bestDistance = Math.min(...matches.map(({ distance }) => distance))
  const bestIcons = new Set(matches.filter(({ distance }) => distance === bestDistance).map(({ icon }) => icon))
  return bestIcons.size === 1 ? [...bestIcons][0] : null
}

export const MODULE_TONES = Object.freeze(['purple', 'teal'])

// Die letzten 3 Bytes einer MongoDB-ObjectId sind ein fortlaufender Zähler:
// Nacheinander angelegte Module wechseln so die Farbe, und jedes behält seine.
const OBJECT_ID_COUNTER_HEX_LENGTH = 6

/**
 * Icon-Schlüssel (siehe MODULE_ICONS) automatisch aus Name und Kürzel, jeweils erst im Namen:
 * 1. exakter Treffer eines Fachgebiets (Wortstamm oder Kürzel), Füllwörter ignoriert
 * 2. Treffer in den Teilwörtern zusammengesetzter Wörter ("Bio|technik")
 * 3. eindeutiger Tippfehler-Treffer
 * 4. allgemeine Hinweise wie "Labor" oder "Grundlagen" (zweite Stufe)
 * 5. BookOpen
 */
export function getModuleIconKey({ name, code } = {}) {
  const texts = [name, code].map(normalizeForMatching)
  const subjectTexts = texts.map(removeFillerWords)
  const partTexts = subjectTexts.map(addCompoundParts)

  const stages = [
    ...subjectTexts.map((text) => () => findIconKey(text, ICON_RULES)),
    ...partTexts.map((text) => () => findIconKey(text, ICON_RULES)),
    ...partTexts.map((text) => () => findIconKeyByTypo(text)),
    ...texts.map((text) => () => findIconKey(text, HINT_RULES)),
  ]
  return stages.reduce((iconKey, stage) => iconKey ?? stage(), null) ?? FALLBACK_ICON
}

export function getModuleTone(id = '') {
  const counter = Number.parseInt(id.slice(-OBJECT_ID_COUNTER_HEX_LENGTH), 16)
  const index = Number.isNaN(counter) ? 0 : counter % MODULE_TONES.length
  return MODULE_TONES[index]
}

/** "MAT-101 • 7,5 LP" – nur die vorhandenen Teile. */
export function formatModuleMeta({ code, credits }) {
  const parts = [code, credits == null ? null : `${formatCredits(credits)} LP`]
  return parts.filter(Boolean).join(' • ')
}
