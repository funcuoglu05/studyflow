import { FILLER_WORDS, GENERIC_MODULE_WORDS, MODULE_NAME_PREFIXES, NUMBERING_WORDS } from '../data/subjectRules.js'
import { normalizeForMatching } from './subjectWordMatcher.js'

const WORDS_WITHOUT_SUBJECT = new Set([
  ...FILLER_WORDS,
  ...NUMBERING_WORDS,
  ...GENERIC_MODULE_WORDS,
  ...MODULE_NAME_PREFIXES.flatMap((prefix) => prefix.split(' ')),
])
// Ziffern und einzelne lateinische Buchstaben zählen nur durch ("Modul A", "Kurs 1").
const COUNTER = /^(?:\p{N}+|\p{Script=Latin})$/u

/** Besteht der Name nur aus Wörtern ohne Fachbezug ("Modul A", "Seminar", "Kurs 1")? */
export function isGenericModuleName(name) {
  const words = normalizeForMatching(name).split(' ').filter(Boolean)
  return words.length > 0 && words.every((word) => COUNTER.test(word) || WORDS_WITHOUT_SUBJECT.has(word))
}
