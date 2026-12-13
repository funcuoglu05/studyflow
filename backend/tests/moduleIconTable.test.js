import { describe, it, expect } from 'vitest'
import categoryOverrides from '../src/data/categoryOverrides.json' with { type: 'json' }
import moduleIconTable from '../src/data/moduleIconTable.json' with { type: 'json' }
import moduleNamesDe from '../src/data/moduleNames.de.json' with { type: 'json' }
import moduleNamesEn from '../src/data/moduleNames.en.json' with { type: 'json' }
import taxonomy from '../src/data/openalexTaxonomy.json' with { type: 'json' }
import { normalizeModuleName } from '../src/utils/categoryTableMatcher.js'

const namesDe = Object.values(moduleNamesDe).flat()
const namesEn = Object.values(moduleNamesEn).flat()
const entries = Object.entries(moduleIconTable.entries)

describe('Modulnamen', () => {
  it('enthalten rund 1.500 deutsche und einige hundert englische Namen, ohne Dubletten', () => {
    expect(namesDe.length).toBeGreaterThanOrEqual(1400)
    expect(namesEn.length).toBeGreaterThanOrEqual(400)
    expect(new Set(namesDe).size).toBe(namesDe.length)
    expect(new Set(namesEn).size).toBe(namesEn.length)
  })
})

describe('OpenAlex-Taxonomie', () => {
  it('enthält 4 Domains, 26 Fields, 252 Subfields und Topics mit gültigen Eltern', () => {
    expect([taxonomy.domains.length, taxonomy.fields.length, taxonomy.subfields.length]).toEqual([4, 26, 252])
    const subfieldIds = new Set(taxonomy.subfields.map(({ id }) => id))
    expect(taxonomy.topics.length).toBeGreaterThan(4000)
    expect(taxonomy.topics.filter(({ subfield }) => !subfieldIds.has(subfield))).toEqual([])
  })
})

// Feste Rückfallebene, wenn die Live-KI nicht erreichbar ist.
describe('Kategorie-Tabelle (vorberechnet)', () => {
  const fieldOf = new Map(taxonomy.subfields.map(({ id, field }) => [id, field]))
  const domainOf = new Map(taxonomy.fields.map(({ id, domain }) => [id, domain]))
  const subfieldOfTopic = new Map(taxonomy.topics.map(({ id, subfield }) => [id, subfield]))

  it('passt zu den Modulnamen: jeder Schlüssel ist ein normalisierter Name', () => {
    const keys = new Set([...namesDe, ...namesEn].map(normalizeModuleName))
    expect(entries.length).toBeGreaterThan(1000)
    expect(entries.filter(([key]) => !keys.has(key) || normalizeModuleName(key) !== key)).toEqual([])
  })

  it('verweist auf existierende Kategorien mit stimmiger Hierarchie', () => {
    const broken = entries.filter(([, { topicId, subfieldId, fieldId, domainId }]) => {
      if (topicId !== null && subfieldOfTopic.get(topicId) !== subfieldId) return true
      if (subfieldId !== null && fieldOf.get(subfieldId) !== fieldId) return true
      return domainOf.get(fieldId) !== domainId
    })
    expect(broken).toEqual([])
  })

  it('enthält nur Zuordnungen ab dem Schwellwert ihrer Ebene', () => {
    const { minSimilarity } = moduleIconTable
    const levelOf = ({ topicId, subfieldId }) => (topicId ? 'topic' : subfieldId ? 'subfield' : 'field')
    expect(entries.filter(([, entry]) => entry.similarity < minSimilarity[levelOf(entry)])).toEqual([])
  })
})

describe('Overrides', () => {
  it('verwenden normalisierte Namen und existierende Subfields', () => {
    const subfieldIds = new Set(taxonomy.subfields.map(({ id }) => id))
    const invalid = Object.entries(categoryOverrides).filter(
      ([key, id]) => normalizeModuleName(key) !== key || !subfieldIds.has(id),
    )
    expect(invalid).toEqual([])
  })
})
