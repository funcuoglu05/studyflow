import { NEUTRAL_MODULE_ICON } from '../constants.js'
import iconCandidates from '../data/iconCandidates.json' with { type: 'json' }
import taxonomy from '../data/openalexTaxonomy.json' with { type: 'json' }
import { loadEmbeddingCatalog } from '../utils/embeddingCatalogStore.js'
import { createEmbeddingClassifier } from '../utils/embeddingClassifier.js'
import { ICON_DECISION_VERSION, decideIcon } from './iconDecisionService.js'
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

const subfieldNames = new Map(taxonomy.subfields.map(({ id, name }) => [id, name]))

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

// iconVersion 0: ohne vollständige KI-Entscheidung, wird von icons:update neu berechnet
const complete = (result) => ({ ...result, iconVersion: ICON_DECISION_VERSION, aiFailed: false })
const incomplete = (result, error) => {
  console.error('KI-Zuordnung unvollständig, nutze die Rückfallebene:', error.message)
  return { ...result, iconVersion: 0, aiFailed: true }
}

/** Kategorie und Icon über Embeddings; eine sichere Wortlisten-Kategorie legt das Hauptthema fest. */
async function classifyByEmbedding(name, { source, subjectCategory }) {
  const vector = await getNameEmbedding(name)
  const knownCategory = source === CLASSIFICATION_SOURCES.WORD_LIST ? subjectCategory : null
  return getVectorClassifier()(vector, knownCategory)
}

/**
 * Kategorie und Icon mit Live-KI: Override und Namen ohne Fachbezug stehen sofort fest. Sonst
 * bestimmen Embeddings die Kategorie, und das Sprachmodell wählt das Icon aus dem ganzen Katalog.
 * Rückfallebenen: ohne Sprachmodell das Icon der Embeddings, ohne Embeddings classifyModule
 * (Wortliste, Tabelle, neutral). In beiden Fällen ist `aiFailed` gesetzt.
 */
export async function classifyModuleWithAi({ name, code } = {}) {
  const basic = classifyModule({ name, code })
  if (isSettledWithoutAi(basic, name)) return complete(basic)

  let embedded
  try {
    embedded = await classifyByEmbedding(name, basic)
  } catch (error) {
    return incomplete(basic, error)
  }

  const { subjectCategory, topCategories } = embedded
  const result = { subjectCategory, icon: embedded.icon ?? NEUTRAL_MODULE_ICON, source: CLASSIFICATION_SOURCES.AI }
  try {
    const icon = await decideIcon(name, topCategories.map((id) => subfieldNames.get(id)))
    return complete({ ...result, icon: icon ?? result.icon })
  } catch (error) {
    return incomplete(result, error)
  }
}
