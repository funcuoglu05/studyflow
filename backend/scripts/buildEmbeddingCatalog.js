// Berechnet die Katalog-Vektoren (OpenAlex-Subfields und -Topics, Icon-Bedeutungen) einmalig über
// Cloudflare (npm run catalog:embed, nutzt CF_* aus .env). Nötig nach Änderungen an
// openalexTaxonomy.json oder iconCandidates.json; die erzeugten Dateien danach committen.
import 'dotenv/config'
import iconCandidates from '../src/data/iconCandidates.json' with { type: 'json' }
import taxonomy from '../src/data/openalexTaxonomy.json' with { type: 'json' }
import { EMBEDDING_DIM, embedTexts } from '../src/services/embeddingService.js'
import { writeEmbeddingCatalog } from '../src/utils/embeddingCatalogStore.js'

const BATCH_SIZE = 50
const BATCH_TIMEOUT_MS = 60_000

async function embedAll(texts) {
  const vectors = []
  for (let start = 0; start < texts.length; start += BATCH_SIZE) {
    vectors.push(...(await embedTexts(texts.slice(start, start + BATCH_SIZE), { timeoutMs: BATCH_TIMEOUT_MS })))
  }
  return vectors
}

/** Normalisierter Mittelwert mehrerer Vektoren. */
function meanVector(vectors) {
  const sum = vectors[0].map((_, index) => vectors.reduce((total, vector) => total + vector[index], 0))
  const length = Math.hypot(...sum)
  return sum.map((value) => value / length)
}

const topicSubfieldIds = taxonomy.topics.map(({ subfield }) => subfield)
// Subfields ohne Topics haben keinen Mittelwert und fallen weg.
const subfields = taxonomy.subfields.filter(({ id }) => topicSubfieldIds.includes(id))
const icons = Object.keys(iconCandidates.meanings)

const topics = await embedAll(taxonomy.topics.map(({ name }) => name))
const subfieldNames = await embedAll(subfields.map(({ name }) => name))
const iconVectors = await embedAll(Object.values(iconCandidates.meanings))
const subfieldMeans = subfields.map(({ id }) => meanVector(topics.filter((_, index) => topicSubfieldIds[index] === id)))

writeEmbeddingCatalog(
  { dim: EMBEDDING_DIM, subfieldIds: subfields.map(({ id }) => id), topicSubfieldIds, icons },
  { subfieldNames, subfieldMeans, topics, icons: iconVectors },
)
console.log(`Katalog geschrieben: ${subfields.length} Subfields, ${topics.length} Topics, ${icons.length} Icons`)
