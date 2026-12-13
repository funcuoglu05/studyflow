import { describe, expect, it } from 'vitest'
import iconCandidates from '../src/data/iconCandidates.json' with { type: 'json' }
import subjectIcons from '../src/data/subjectIcons.json' with { type: 'json' }
import taxonomy from '../src/data/openalexTaxonomy.json' with { type: 'json' }
import { createEmbeddingCatalog, loadEmbeddingCatalog } from '../src/utils/embeddingCatalogStore.js'
import { createEmbeddingClassifier } from '../src/utils/embeddingClassifier.js'
import { encodeInt8Vectors } from '../src/utils/int8Vectors.js'

// Mini-Katalog: je eine Achse für Control (2207), Surgery (2746) und die Icons Bot und Scissors.
const CONTROL = [1, 0, 0, 0]
const SURGERY = [0, 1, 0, 0]
const BOT = [0.6, 0, 0.8, 0]
const SCISSORS = [0, 0.6, 0, 0.8]
const TRUCK = [0.6, 0, 0, -0.8] // gehört zum Field 22, aber nicht zu Subfield 2207
const meta = { dim: 4, subfieldIds: [2207, 2746], topicSubfieldIds: [2207, 2746], icons: ['Gauge', 'Bot', 'Scissors', 'Truck'] }
const rows = [CONTROL, SURGERY, CONTROL, SURGERY, CONTROL, SURGERY, CONTROL, BOT, SCISSORS, TRUCK]
const STANDARD_ICONS = { 2207: 'Gauge', 2746: 'Scissors' }
const FITTING_ICONS = { 2207: ['Gauge', 'Bot'], 2746: ['Scissors'], 22: ['Gauge', 'Bot', 'Truck'], 27: ['Scissors'] }

const classify = createEmbeddingClassifier({
  catalog: createEmbeddingCatalog(meta, encodeInt8Vectors(rows, meta.dim)),
  hierarchy: {
    fieldOf: new Map([[2207, 22], [2746, 27]]),
    domainOf: new Map([[22, 3], [27, 4]]),
  },
  iconsOf: (id) => FITTING_ICONS[id],
  iconForCategory: (id) => STANDARD_ICONS[id],
  settings: { minSimilarity: 0.4, secondaryMaxGap: 0.2, domainMinGap: 0.05, iconMinGap: 0.05 },
})

describe('createEmbeddingClassifier', () => {
  it('wählt das Icon mit klarem Vorsprung, auch wenn es nicht das Standard-Icon ist', () => {
    expect(classify([0.6, 0, 0.8, 0])).toEqual({ subjectCategory: 2207, secondaryCategory: null, icon: 'Bot', topCategories: [2207, 2746] })
  })

  it('nimmt auch Icons des Nebenthemas aus einem anderen Field', () => {
    expect(classify([0.5, 0.42, 0, 0.75])).toMatchObject({ subjectCategory: 2207, secondaryCategory: 2746, icon: 'Scissors' })
  })

  it('nimmt bei knappem Vorsprung das Standard-Icon des Subfields', () => {
    expect(classify([0.89, 0, 0.46, 0])).toMatchObject({ icon: 'Gauge' }) // Bot liegt nur knapp vorn
  })

  it('vergibt kein Icon, das nicht zum Subfield gehört, auch wenn es klar vorn liegt', () => {
    expect(classify([0.6, 0, 0, -0.8])).toMatchObject({ subjectCategory: 2207, icon: 'Gauge' })
  })

  it('liefert keine Zuordnung bei niedriger Ähnlichkeit', () => {
    expect(classify([0.3, 0, 0.95, 0])).toEqual({ subjectCategory: null, secondaryCategory: null, icon: null, topCategories: [2207, 2746] })
  })

  it('liefert keine Zuordnung, wenn eine andere Domain fast gleichauf liegt', () => {
    expect(classify([0.7, 0.68, 0, 0.2])).toEqual({ subjectCategory: null, secondaryCategory: null, icon: null, topCategories: [2207, 2746] })
  })

  it('behält ein sicher bekanntes Hauptthema', () => {
    expect(classify([0, 1, 0, 0], 2207)).toMatchObject({ subjectCategory: 2207 })
  })
})

// Schlägt einer dieser Tests fehl: npm run catalog:embed ausführen.
describe('mitgelieferter Katalog', () => {
  const catalog = loadEmbeddingCatalog()

  it('passt zu Taxonomie und Icon-Bedeutungen', () => {
    const topicSubfields = new Set(taxonomy.topics.map(({ subfield }) => subfield))
    expect(new Set(catalog.subfields.map(({ id }) => id))).toEqual(topicSubfields)
    expect([...catalog.iconRows.keys()]).toEqual(Object.keys(iconCandidates.meanings))
  })

  it('kennt eine Bedeutung für jedes Icon, das zur Auswahl stehen kann', () => {
    const { fields, subfields } = subjectIcons
    const candidates = [
      ...[fields, subfields].flatMap((level) => Object.values(level).map(({ icon }) => icon)),
      ...Object.values(iconCandidates.extraIcons).flat(),
    ]
    expect(candidates.filter((icon) => !catalog.iconRows.has(icon))).toEqual([])
  })

  it('ordnet zusätzliche Icons nur existierenden Kategorien zu', () => {
    const ids = new Set([...taxonomy.fields, ...taxonomy.subfields].map(({ id }) => String(id)))
    expect(Object.keys(iconCandidates.extraIcons).filter((id) => !ids.has(id))).toEqual([])
  })
})
