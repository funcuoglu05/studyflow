import { COMPOUND_ENDINGS, FILLER_WORDS, SUBJECT_RULES } from '../data/subjectRules.js'
import { fuzzyPrefixDistance } from './editDistance.js'

// Türkisches ı (ohne Punkt) und die Ligaturen œ/æ zerfallen bei NFD nicht und gingen sonst verloren.
const SPECIAL_LETTERS = Object.freeze({ ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss', ı: 'i', œ: 'oe', æ: 'ae' })

/**
 * Für den Vergleich vereinheitlichen: klein, Umlaute ausgeschrieben, Akzente entfernt,
 * Satzzeichen zu Leerzeichen, Buchstaben und Ziffern getrennt ("MAT101" -> "mat 101").
 */
export function normalizeForMatching(text) {
  return (text ?? '')
    .toLowerCase()
    .replace(/[äöüßıœæ]/g, (letter) => SPECIAL_LETTERS[letter])
    .normalize('NFD')
    .replace(/(\p{Script=Latin})[\u0300-\u036f]+/gu, '$1')
    .normalize('NFC')
    .replace(/(\p{L})(?=\p{N})|(\p{N})(?=\p{L})/gu, '$1$2 ')
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ')
    .trim()
}

function matchesRule(text, { keywords, words = [] }) {
  const tokens = text.split(' ')
  return keywords.some((keyword) => text.includes(keyword)) || words.some((word) => tokens.includes(word))
}

function matchesAnchoredRule(text, { keywords, words = [] }) {
  const tokens = text.split(' ')
  return keywords.some((keyword) => ` ${text}`.includes(` ${keyword}`)) ||
    words.some((word) => tokens.includes(word))
}

function findCategory(normalizedText) {
  if (!normalizedText) return null
  return SUBJECT_RULES.find((rule) => matchesRule(normalizedText, rule))?.category ?? null
}

function findAnchoredCategory(normalizedText) {
  if (!normalizedText) return null
  const parts = normalizedText.split(' ').flatMap(splitCompound)
  // Wortgrenzen und nachvollziehbare Komposita vor zufälligen inneren Treffern.
  return SUBJECT_RULES.find((rule) =>
    matchesAnchoredRule(normalizedText, rule) || parts.some((part) => matchesAnchoredRule(part, rule)),
  )?.category ?? null
}

// Adjektivische Spezialisierungen: Das Fach steht in solchen kurzen deutschen
// und englischen Titeln meist am Ende. Explizite Mehrwort-Fachbegriffe haben Vorrang.
// Kein Sprachmodell: Bei Konflikten bleibt die Zuordnung vorläufig.
const SUBJECT_MODIFIER = /(?:isch|lich|iv|ell|al|aer|ar)(?:e|en|er|es|em)$|(?:ical|ic|al|ive|ary|ory|ous)$/u

function findHeadCategory(text, currentCategory) {
  const tokens = text.split(' ').filter(Boolean)
  if (tokens.length < 2 || !tokens.slice(0, -1).every((word) => SUBJECT_MODIFIER.test(word))) return null
  // Fachadjektive, die in der bisherigen Gewinnerregel ausdrücklich als
  // ganzes Wort stehen (z. B. "numerische", "erneuerbare"), sind keine bloßen Zusätze.
  const modifiers = tokens.slice(0, -1)
  if (SUBJECT_RULES.some(({ category, keywords, words = [] }) =>
    category === currentCategory && modifiers.some((word) => keywords.includes(word) || words.includes(word)),
  )) return null
  // Mehrwortbegriffe wie "organische chemie" oder "technical ..." nicht zerlegen.
  if (SUBJECT_RULES.some(({ keywords }) => keywords.some(
    (keyword) => keyword.includes(' ') && ` ${text}`.includes(` ${keyword}`),
  ))) return null
  const head = tokens.at(-1)
  const categories = new Set(SUBJECT_RULES.filter((rule) => matchesAnchoredRule(head, rule))
    .map(({ category }) => category))
  return categories.size === 1 ? [...categories][0] : null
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
const MAX_TYPOS = 1

const TYPO_TERMS = SUBJECT_RULES.flatMap(({ category, keywords }) =>
  keywords
    .filter((term) => !term.includes(' ') && term.length >= MIN_TYPO_TERM_LENGTH)
    .map((term) => ({ term, category })),
)

/** Ähnlichster Begriff per Levenshtein – nur wenn alle gleich guten Treffer dieselbe Kategorie ergeben. */
function findCategoryByTypo(text) {
  // Abgetrennte Wortenden sind nur allgemeine Hinweise ("technik" ≈ "mechani" wäre ein Fehltreffer).
  const words = text
    .split(' ')
    .filter((word) => word.length >= MIN_TYPO_TERM_LENGTH && !COMPOUND_ENDINGS.includes(word))
  const matches = words
    .flatMap((word) =>
      TYPO_TERMS.map(({ term, category }) => ({ term, category, distance: fuzzyPrefixDistance(term, word) })),
    )
    .filter(({ distance }) => distance <= MAX_TYPOS)
  if (matches.length === 0) return null

  const bestDistance = Math.min(...matches.map(({ distance }) => distance))
  const bestCategories = new Set(
    matches.filter(({ distance }) => distance === bestDistance).map(({ category }) => category),
  )
  return bestCategories.size === 1 ? [...bestCategories][0] : null
}

const subjectTextsOf = ({ name, code }) => [name, code].map(normalizeForMatching).map(removeFillerWords)

/**
 * Sicherer Treffer der Wortliste (OpenAlex-Subfield- bzw. Field-ID), jeweils erst im Namen, dann im Kürzel:
 * 1. ganzes Wort oder Wortstamm, Füllwörter ignoriert
 * 2. dasselbe in den Teilwörtern zusammengesetzter Wörter ("Bio|technik")
 * Liefert null, wenn die Wortliste kein Fachgebiet sicher erkennt (Tippfehler zählen hier nicht).
 */
export function matchSubjectCategoryDetailed({ name, code } = {}) {
  const [nameText, codeText] = subjectTextsOf({ name, code })
  const classifyText = (text) => {
    const anchored = findAnchoredCategory(text)
    if (anchored) {
      const head = findHeadCategory(text, anchored)
      if (head && head !== anchored) return { category: head, weak: true }
      return { category: anchored, weak: false }
    }
    // Ein allgemeines Ingenieur-Icon ist besser als ein zufälliger, fachfremder Treffer.
    if (text.split(' ').some((word) => word.endsWith('technik'))) return { category: 22, weak: true }
    const inner = findCategory(text)
    return inner ? { category: inner, weak: true } : null
  }
  return classifyText(nameText) ?? classifyText(codeText)
}

export function matchSubjectCategory(input) {
  return matchSubjectCategoryDetailed(input)?.category ?? null
}

/**
 * Unsicherer Treffer: eindeutiger Tippfehler zu einem Begriff der Wortliste, nur für Wörter
 * ab 6 Zeichen ("Statsitik" -> Statistik). Liefert sonst null.
 */
export function matchSubjectCategoryByTypo({ name, code } = {}) {
  return subjectTextsOf({ name, code })
    .map(addCompoundParts)
    .reduce((category, text) => category ?? findCategoryByTypo(text), null)
}
