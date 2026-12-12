import { NEUTRAL_MODULE_ICON } from '../constants.js'
import iconCandidates from '../data/iconCandidates.json' with { type: 'json' }
import taxonomy from '../data/openalexTaxonomy.json' with { type: 'json' }
import { loadEmbeddingCatalog } from '../utils/embeddingCatalogStore.js'
import { createEmbeddingClassifier } from '../utils/embeddingClassifier.js'
import { CLASSIFICATION_SOURCES, classifyModule, iconForCategory } from './moduleClassificationService.js'
import { getNameEmbedding } from './nameEmbeddingService.js'

// Kosinus-Werte, kalibriert an den Beispielen aus subjectWordMatcher.test.js.
const SETTINGS = Object.freeze({
  minSimilarity: 0.52, // darunter gilt das Hauptthema als unsicher
  secondaryMaxGap: 0.1 / 3, // so nah muss das Nebenthema am besten Subfield liegen
  domainMinGap: 0.005 / 3, // Nebenthema aus anderer Domain und so nah: Hauptthema unsicher
  iconMinGap: 0.05, // kleinerer Vorsprung des besten Icons: Standard-Icon
})

const hierarchy = {
  fieldOf: new Map(taxonomy.subfields.map(({ id, field }) => [id, field])),
  domainOf: new Map(taxonomy.fields.map(({ id, domain }) => [id, domain])),
}

const ownIcons = (categoryId) => [iconForCategory(categoryId), ...(iconCandidates.extraIcons[categoryId] ?? [])]

/** Fachlich passende Icons je Subfield; ein Field umfasst zusätzlich die Icons seiner Subfields. */
const iconsByCategory = new Map([
  ...taxonomy.subfields.map(({ id }) => [id, ownIcons(id)]),
  ...taxonomy.fields.map(({ id }) => {
    const subfieldIds = taxonomy.subfields.filter(({ field }) => field === id).map((subfield) => subfield.id)
    return [id, [...new Set([id, ...subfieldIds].flatMap(ownIcons))]]
  }),
])

let classifyVector = null

/** Der Katalog wird erst beim ersten Modul geladen und bleibt danach im Speicher. */
function getVectorClassifier() {
  classifyVector ??= createEmbeddingClassifier({
    catalog: loadEmbeddingCatalog(),
    hierarchy,
    iconsOf: (categoryId) => iconsByCategory.get(categoryId),
    iconForCategory,
    settings: SETTINGS,
  })
  return classifyVector
}

// Ergebnisse, bei denen die KI nichts beitragen kann
const SETTLED_SOURCES = new Set([CLASSIFICATION_SOURCES.OVERRIDE, CLASSIFICATION_SOURCES.GENERIC_NAME])

/** Steht das Ergebnis ohne KI fest? Bei der Wortliste nur, wenn der Treffer aus dem Kürzel stammt. */
function isSettledWithoutAi({ source }, name) {
  if (!name?.trim() || SETTLED_SOURCES.has(source)) return true
  return source === CLASSIFICATION_SOURCES.WORD_LIST && classifyModule({ name }).source !== source
}

/**
 * Kategorie und Icon mit Live-KI: Override -> sichere Wortliste (legt das Hauptthema fest) ->
 * Embedding des ganzen Namens. Ist die KI unsicher, gibt es keine Kategorie und das neutrale Icon. Scheitert die KI, gilt das Ergebnis von classifyModule
 * (Wortliste, Tabelle, Fallback) und `aiFailed` ist gesetzt.
 */
export async function classifyModuleWithAi({ name, code } = {}) {
  const fallback = classifyModule({ name, code })
  if (isSettledWithoutAi(fallback, name)) return { ...fallback, aiFailed: false }
  try {
    const vector = await getNameEmbedding(name)
    const isListed = fallback.source === CLASSIFICATION_SOURCES.WORD_LIST
    const result = getVectorClassifier()(vector, isListed ? fallback.subjectCategory : null)
    const { subjectCategory, icon } = result ?? { subjectCategory: null, icon: NEUTRAL_MODULE_ICON }
    return { subjectCategory, icon, source: CLASSIFICATION_SOURCES.AI, aiFailed: false }
  } catch (error) {
    console.error('KI-Zuordnung nicht möglich, nutze Wortliste und Tabelle:', error.message)
    return { ...fallback, aiFailed: true }
  }
}
