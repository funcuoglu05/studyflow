const TOP_TOPICS = 3
const TOP_CATEGORIES = 3

const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length
const descending = (a, b) => b.similarity - a.similarity

/** Subfields nach Ähnlichkeit: Mittel aus Name, Topic-Mittelwert und den ähnlichsten Topics. */
function rankSubfields({ subfields, similarity }, vector) {
  return subfields
    .map(({ id, nameRow, meanRow, topicRows }) => {
      const topics = topicRows.map((row) => similarity(row, vector)).sort((a, b) => b - a).slice(0, TOP_TOPICS)
      return { id, similarity: mean([similarity(nameRow, vector), similarity(meanRow, vector), mean(topics)]) }
    })
    .sort(descending)
}

/**
 * Zweistufige Zuordnung über Embeddings: erst Haupt- und Nebenthema, dann das passendste Icon.
 * hierarchy: { fieldOf: Map Subfield -> Field, domainOf: Map Field -> Domain }
 * iconsOf(categoryId): fachlich passende Icons eines Subfields oder Fields, iconForCategory(id): Standard-Icon
 * settings: { minSimilarity, secondaryMaxGap, domainMinGap, iconMinGap }
 */
export function createEmbeddingClassifier({ catalog, hierarchy, iconsOf, iconForCategory, settings }) {
  const fieldIdOf = (categoryId) => hierarchy.fieldOf.get(categoryId) ?? categoryId
  const domainIdOf = (categoryId) => hierarchy.domainOf.get(fieldIdOf(categoryId))

  /** Nebenthema: ähnlichstes Subfield eines anderen Fields, wenn es nah am besten liegt. */
  function findSecondary(ranked, mainCategory) {
    const other = ranked.find(({ id }) => fieldIdOf(id) !== fieldIdOf(mainCategory))
    return other && ranked[0].similarity - other.similarity <= settings.secondaryMaxGap ? other : null
  }

  function isUncertain(best, secondary) {
    if (best.similarity < settings.minSimilarity) return true
    return Boolean(secondary) && domainIdOf(secondary.id) !== domainIdOf(best.id) &&
      best.similarity - secondary.similarity <= settings.domainMinGap
  }

  /**
   * Ähnlichstes Icon, wenn es klar vor allen Icons der beteiligten Fields liegt und fachlich zum
   * Haupt- oder Nebenthema gehört; sonst das Standard-Icon des Hauptthemas.
   */
  function selectIcon(vector, mainCategory, secondary) {
    const categories = [mainCategory, ...(secondary ? [secondary.id] : [])]
    const competitors = new Set(categories.map(fieldIdOf).flatMap(iconsOf))
    const [best, second] = [...competitors]
      .map((icon) => ({ icon, similarity: catalog.similarity(catalog.iconRows.get(icon), vector) }))
      .sort(descending)
    const isClear = !second || best.similarity - second.similarity >= settings.iconMinGap
    const isFitting = categories.flatMap(iconsOf).includes(best.icon)
    return isClear && isFitting ? best.icon : iconForCategory(mainCategory)
  }

  /**
   * Haupt-, Nebenthema und Icon eines Vektors. Ist das Hauptthema schon sicher bekannt
   * (`knownCategory`), wählt die KI nur noch Nebenthema und Icon. Ist das Hauptthema unsicher,
   * sind alle drei null. topCategories: die ähnlichsten Subfields, unabhängig davon.
   */
  return function classify(vector, knownCategory = null) {
    const ranked = rankSubfields(catalog, vector)
    const subjectCategory = knownCategory ?? ranked[0].id
    const secondary = findSecondary(ranked, subjectCategory)
    const topCategories = ranked.slice(0, TOP_CATEGORIES).map(({ id }) => id)
    if (knownCategory === null && isUncertain(ranked[0], secondary)) {
      return { subjectCategory: null, secondaryCategory: null, icon: null, topCategories }
    }
    return {
      topCategories,
      subjectCategory,
      secondaryCategory: secondary?.id ?? null,
      icon: selectIcon(vector, subjectCategory, secondary),
    }
  }
}
