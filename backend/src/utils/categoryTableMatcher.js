import { MODULE_NAME_PREFIXES, MODULE_NAME_SUFFIXES, NUMBERING_WORDS } from '../data/subjectRules.js'
import { normalizeForMatching } from './subjectWordMatcher.js'

const DIGITS = /^\d+$/
// Längere Wendungen zuerst, damit "einfuehrung in die" nicht als "einfuehrung" endet.
const PREFIXES_LONGEST_FIRST = [...MODULE_NAME_PREFIXES].sort((a, b) => b.length - a.length)
// Kürzere Tabellen-Einträge sind als Wortende zu mehrdeutig ("film" in "mikrofilm").
const MIN_HEAD_KEY_LENGTH = 5

const isNumbering = (word) => NUMBERING_WORDS.includes(word) || DIGITS.test(word)
const isSuffix = (word) => MODULE_NAME_SUFFIXES.includes(word)

function removeLeadingPrefixes(text) {
  const prefix = PREFIXES_LONGEST_FIRST.find((candidate) => text.startsWith(`${candidate} `))
  return prefix ? removeLeadingPrefixes(text.slice(prefix.length + 1)) : text
}

/**
 * Schlüssel der Kategorie-Tabelle: normalisiert (klein, Umlaute ausgeschrieben), ohne Nummerierung
 * ("II", "Teil 2") und ohne einleitende Wendungen ("Grundlagen der", "Introduction to", "… Giriş").
 */
export function normalizeModuleName(name) {
  const words = normalizeForMatching(name).split(' ').filter((word) => word && !isNumbering(word))
  while (words.length > 1 && isSuffix(words.at(-1))) words.pop()
  return removeLeadingPrefixes(words.join(' '))
}

/** Exakt passender Tabellen-Eintrag, sonst null. */
export function matchTableEntry(name, entries) {
  const key = normalizeModuleName(name)
  return (key && Object.hasOwn(entries, key) && entries[key]) || null
}

/** Eintrag steckt als ganze Wörter im Namen oder als Wortende eines zusammengesetzten Worts. */
function containsKey(text, key) {
  if (` ${text} `.includes(` ${key} `)) return true
  return key.length >= MIN_HEAD_KEY_LENGTH && text.split(' ').some((word) => word.length > key.length && word.endsWith(key))
}

/**
 * Bester Tabellen-Eintrag, der im Namen enthalten ist ("Biomechanik des Sports" -> "biomechanik",
 * "Sportbiomechanik" -> "biomechanik"): der längste, bei Gleichstand der ähnlichste. Sonst null.
 */
export function matchTablePartEntry(name, entries) {
  const text = normalizeModuleName(name)
  if (!text) return null
  const best = Object.entries(entries)
    .filter(([key]) => containsKey(text, key))
    .sort(([keyA, a], [keyB, b]) => keyB.length - keyA.length || b.similarity - a.similarity)[0]
  return best?.[1] ?? null
}
