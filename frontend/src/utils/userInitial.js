const FALLBACK_INITIAL = '?'

/** Erster Buchstabe des Namens in Großschrift (Unicode-sicher), sonst "?". */
export function getUserInitial(name = '') {
  const [first] = [...name.trim()]
  return first ? first.toLocaleUpperCase('de-DE') : FALLBACK_INITIAL
}
