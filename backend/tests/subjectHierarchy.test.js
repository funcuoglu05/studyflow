import { describe, it, expect } from 'vitest'
import taxonomy from '../src/data/openalexTaxonomy.json' with { type: 'json' }
import subjectIcons from '../src/data/subjectIcons.json' with { type: 'json' }
import { createIconResolver } from '../src/utils/subjectHierarchy.js'

const TAXONOMY = {
  fields: [
    { id: 27, domain: 4 },
    { id: 29, domain: 4 },
  ],
  subfields: [
    { id: 2746, field: 27 },
    { id: 2724, field: 27 },
    { id: 2910, field: 29 },
  ],
}
const ICONS = {
  domains: { 4: { icon: 'Stethoscope' } },
  fields: { 27: { icon: 'HeartPulse' } },
  subfields: { 2746: { icon: 'Scissors' } },
}

describe('createIconResolver', () => {
  const iconFor = createIconResolver(TAXONOMY, ICONS)

  it('nimmt das eigene Icon eines Subfields', () => {
    expect(iconFor(2746)).toBe('Scissors')
  })

  it('vererbt Field -> Subfield und Domain -> Field', () => {
    expect(iconFor(2724)).toBe('HeartPulse') // Subfield ohne Icon, Field mit Icon
    expect(iconFor(2910)).toBe('Stethoscope') // weder Subfield noch Field mit Icon
    expect(iconFor(29)).toBe('Stethoscope')
    expect(iconFor(27)).toBe('HeartPulse')
  })

  it('liefert für unbekannte IDs null', () => {
    expect(iconFor(9999)).toBeNull()
    expect(iconFor(null)).toBeNull()
  })
})

describe('subjectIcons.json', () => {
  const levels = { domains: taxonomy.domains, fields: taxonomy.fields, subfields: taxonomy.subfields }

  it.each(Object.keys(levels))('%s: nur existierende IDs mit passendem Namen', (level) => {
    const names = new Map(levels[level].map(({ id, name }) => [String(id), name]))
    const mismatches = Object.entries(subjectIcons[level]).filter(([id, { name }]) => names.get(id) !== name)
    expect(mismatches).toEqual([])
  })

  it('gibt jeder Domain und jedem Field ein Icon, sodass jedes Subfield eines erbt', () => {
    const iconFor = createIconResolver(taxonomy, subjectIcons)
    expect(taxonomy.domains.filter(({ id }) => !subjectIcons.domains[id])).toEqual([])
    expect(taxonomy.fields.filter(({ id }) => !subjectIcons.fields[id])).toEqual([])
    expect(taxonomy.subfields.filter(({ id }) => !iconFor(id))).toEqual([])
  })
})
