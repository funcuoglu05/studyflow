// Lädt die Fachgebiets-Taxonomie von OpenAlex (CC0) und speichert eine schlanke Fassung
// (npm run taxonomy:fetch, nur lokal). Reiner HTTP-Abruf; nur bei einem neuen OpenAlex-Stand nötig.
import { writeFile } from 'node:fs/promises'

const API = 'https://api.openalex.org'
const OUTPUT_FILE = new URL('../src/data/openalexTaxonomy.json', import.meta.url)
const PAGE_SIZE = 200
// Die wichtigsten Keywords je Topic reichen für die Klassifikation und halten die Datei klein.
const KEYWORDS_PER_TOPIC = 10

/** "https://openalex.org/T10001" bzw. ".../subfields/1702" -> 10001 bzw. 1702 */
const toId = (url) => Number(url.match(/(\d+)$/)[1])

// Seitenweise statt per Cursor: geht ohne API-Schlüssel (bis 10.000 Einträge, Topics sind ~4.500).
async function fetchAll(entity, select) {
  const results = []
  for (let page = 1; ; page++) {
    const url = `${API}/${entity}?per-page=${PAGE_SIZE}&page=${page}&select=${select}`
    const response = await fetch(url)
    if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`)
    const { meta, results: pageResults } = await response.json()
    results.push(...pageResults)
    if (pageResults.length === 0 || results.length >= meta.count) break
  }
  return results.sort((a, b) => toId(a.id) - toId(b.id))
}

const topKeywords = (keywords = []) =>
  [...keywords]
    .sort((a, b) => b.score - a.score)
    .slice(0, KEYWORDS_PER_TOPIC)
    .map((keyword) => keyword.display_name)

const domains = (await fetchAll('domains', 'id,display_name')).map((domain) => ({
  id: toId(domain.id),
  name: domain.display_name,
}))
const fields = (await fetchAll('fields', 'id,display_name,domain')).map((field) => ({
  id: toId(field.id),
  name: field.display_name,
  domain: toId(field.domain.id),
}))
const subfields = (await fetchAll('subfields', 'id,display_name,field')).map((subfield) => ({
  id: toId(subfield.id),
  name: subfield.display_name,
  field: toId(subfield.field.id),
}))
const topics = (await fetchAll('topics', 'id,display_name,description,keywords,subfield')).map((topic) => ({
  id: toId(topic.id),
  name: topic.display_name,
  subfield: toId(topic.subfield.id),
  description: topic.description ?? '',
  keywords: topKeywords(topic.keywords),
}))

// Ein Eintrag pro Zeile: kleine, gut lesbare Diffs bei einem neuen Abruf.
const lines = (items) => items.map((item) => `    ${JSON.stringify(item)}`).join(',\n')
const json = `{
  "source": "OpenAlex (https://openalex.org), CC0 1.0",
  "domains": [\n${lines(domains)}\n  ],
  "fields": [\n${lines(fields)}\n  ],
  "subfields": [\n${lines(subfields)}\n  ],
  "topics": [\n${lines(topics)}\n  ]
}
`
await writeFile(OUTPUT_FILE, json)
console.log(`${domains.length} Domains, ${fields.length} Fields, ${subfields.length} Subfields, ${topics.length} Topics`)
