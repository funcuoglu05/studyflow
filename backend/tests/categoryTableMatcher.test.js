import { describe, it, expect } from 'vitest'
import { matchTableEntry, matchTablePartEntry, normalizeModuleName } from '../src/utils/categoryTableMatcher.js'

// Nur die für die Suche relevanten Felder; subfieldId dient als Erkennungszeichen.
const ENTRIES = {
  biomechanik: { subfieldId: 2732, similarity: 0.86 },
  mechanik: { subfieldId: 2210, similarity: 0.87 },
  statistik: { subfieldId: 2613, similarity: 0.85 },
  'organische chemie': { subfieldId: 1605, similarity: 0.87 },
  chemie: { subfieldId: 16, similarity: 0.88 },
  film: { subfieldId: 1213, similarity: 0.86 },
  ethik: { subfieldId: 1211, similarity: 0.84 },
  recht: { subfieldId: 3308, similarity: 0.85 },
}
const tableHit = (name) => matchTableEntry(name, ENTRIES)?.subfieldId ?? null
const partHit = (name) => matchTablePartEntry(name, ENTRIES)?.subfieldId ?? null

describe('normalizeModuleName', () => {
  it.each([
    ['Biomechanik II', 'biomechanik'],
    ['Analysis III', 'analysis'],
    ['Mathematik Teil 2', 'mathematik'],
    ['Statistik 1', 'statistik'],
    ['Grundlagen der Statistik', 'statistik'],
    ['Grundlagen des Marketing', 'marketing'],
    ['Einführung in die Psychologie', 'psychologie'],
    ['Einführung in das wissenschaftliche Arbeiten', 'wissenschaftliche arbeiten'],
    ['Einführung in die Grundlagen der Chemie', 'chemie'],
    ['Mikroökonomie', 'mikrooekonomie'],
    ['  Software-Engineering!  ', 'software engineering'],
    ['Introduction to Psychology', 'psychology'],
    ['Introducción a la Economía', 'economia'],
    ["Introduction à la Sociologie", 'sociologie'],
    ['Introduzione alla Statistica', 'statistica'],
    ['Psikolojiye Giriş', 'psikolojiye'],
    ['Organic Chemistry Part 2', 'organic chemistry'],
  ])('%s -> %s', (name, expected) => {
    expect(normalizeModuleName(name)).toBe(expected)
  })

  it('entfernt Wendungen nur am Anfang', () => {
    expect(normalizeModuleName('Statistik: Grundlagen')).toBe('statistik grundlagen')
  })

  it('liefert für leere oder reine Einleitungen einen leeren Schlüssel', () => {
    expect(normalizeModuleName('')).toBe('')
    expect(normalizeModuleName(undefined)).toBe('')
    expect(normalizeModuleName('II')).toBe('')
  })
})

describe('matchTableEntry', () => {
  it('findet den exakten Eintrag trotz Nummerierung und Einleitung', () => {
    expect(tableHit('Biomechanik II')).toBe(2732)
    expect(tableHit('Einführung in die Organische Chemie')).toBe(1605)
  })

  it('findet keine Teilwörter und nichts ohne Namen', () => {
    expect(tableHit('Sportbiomechanik')).toBeNull()
    expect(tableHit('')).toBeNull()
    expect(tableHit('constructor')).toBeNull()
  })
})

describe('matchTablePartEntry', () => {
  it('findet Einträge als ganze Wörter im Namen', () => {
    expect(partHit('Biomechanik des Sports')).toBe(2732)
    expect(partHit('Statistik für Fortgeschrittene')).toBe(2613)
  })

  it('findet Einträge als Wortende zusammengesetzter Wörter', () => {
    expect(partHit('Sportbiomechanik')).toBe(2732)
    expect(partHit('Medienethik')).toBe(1211)
  })

  it('nimmt den längsten Eintrag, bei Gleichstand den ähnlichsten', () => {
    expect(partHit('Sportbiomechanik')).toBe(2732) // nicht "mechanik"
    expect(partHit('Organische Chemie im Labor')).toBe(1605)
    expect(partHit('Ethik und Recht')).toBe(3308) // beide 5 Zeichen, Recht ähnlicher
  })

  it('ignoriert kurze Einträge als Wortende und Einträge mitten im Wort', () => {
    expect(partHit('Mikrofilm')).toBeNull()
    expect(partHit('Statistikpraxis')).toBeNull()
  })

  it('liefert ohne Namen null', () => {
    expect(partHit('')).toBeNull()
  })
})
