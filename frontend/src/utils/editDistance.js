/**
 * Levenshtein-Distanz zwischen `term` und dem am besten passenden Anfang von `text`;
 * zwei vertauschte Nachbarbuchstaben zählen als ein Fehler ("Hisotry").
 */
function prefixEditDistance(term, text) {
  // Zeile i der Tabelle: Distanz von term[0..i] zu jedem Anfang text[0..j]
  let rowBeforePrevious = []
  let previousRow = Array.from({ length: text.length + 1 }, (_, j) => j)

  for (let i = 1; i <= term.length; i++) {
    const row = [i]
    for (let j = 1; j <= text.length; j++) {
      const substitutionCost = term[i - 1] === text[j - 1] ? 0 : 1
      row[j] = Math.min(previousRow[j] + 1, row[j - 1] + 1, previousRow[j - 1] + substitutionCost)

      const isTransposition = i > 1 && j > 1 && term[i - 1] === text[j - 2] && term[i - 2] === text[j - 1]
      if (isTransposition) row[j] = Math.min(row[j], rowBeforePrevious[j - 2] + 1)
    }
    rowBeforePrevious = previousRow
    previousRow = row
  }

  return Math.min(...previousRow)
}

/**
 * Wie viele Tippfehler `text` am Anfang mindestens enthält, verglichen mit `term` (z. B. dem
 * Wortstamm "biolog": "Biolgie" -> 1). Der Anfangsbuchstabe muss stimmen, sonst Infinity –
 * Tippfehler im ersten Buchstaben sind selten, und so trifft "Rechnen" nicht "zeichnen".
 */
export function fuzzyPrefixDistance(term, text) {
  if (!term || term[0] !== text[0]) return Infinity
  return prefixEditDistance(term, text)
}
