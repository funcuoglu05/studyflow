// Ablage der Katalog-Vektoren (npm run catalog:embed schreibt, das Backend liest).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { decodeInt8Vectors, encodeInt8Vectors } from './int8Vectors.js'

const CATALOG_DIR = new URL('../data/embeddingCatalog/', import.meta.url)
const META_FILE = new URL('catalog.json', CATALOG_DIR)
const VECTORS_FILE = new URL('vectors.bin', CATALOG_DIR)

/**
 * Zeilen der Vektor-Datei: Subfield-Namen, Subfield-Mittel ihrer Topics, Topics, Icon-Bedeutungen.
 * meta: { dim, subfieldIds, topicSubfieldIds, icons } in derselben Reihenfolge.
 */
export function writeEmbeddingCatalog(meta, { subfieldNames, subfieldMeans, topics, icons }) {
  mkdirSync(CATALOG_DIR, { recursive: true })
  writeFileSync(META_FILE, `${JSON.stringify(meta)}\n`)
  writeFileSync(VECTORS_FILE, encodeInt8Vectors([...subfieldNames, ...subfieldMeans, ...topics, ...icons], meta.dim))
}

/** Katalog mit den Zeilennummern je Subfield bzw. Icon und similarity(row, vector). */
export function createEmbeddingCatalog({ dim, subfieldIds, topicSubfieldIds, icons }, buffer) {
  const subfieldCount = subfieldIds.length
  const firstTopicRow = 2 * subfieldCount
  const firstIconRow = firstTopicRow + topicSubfieldIds.length
  const subfields = subfieldIds.map((id, index) => ({ id, nameRow: index, meanRow: subfieldCount + index, topicRows: [] }))
  const subfieldById = new Map(subfields.map((subfield) => [subfield.id, subfield]))
  topicSubfieldIds.forEach((id, index) => subfieldById.get(id).topicRows.push(firstTopicRow + index))
  const { similarity } = decodeInt8Vectors(buffer, firstIconRow + icons.length, dim)
  return { subfields, iconRows: new Map(icons.map((icon, index) => [icon, firstIconRow + index])), similarity }
}

export function loadEmbeddingCatalog() {
  return createEmbeddingCatalog(JSON.parse(readFileSync(META_FILE, 'utf8')), readFileSync(VECTORS_FILE))
}
