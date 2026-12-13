import { describe, it, expect } from 'vitest'
import { NEUTRAL_MODULE_ICON } from '../src/constants.js'
import {
  CLASSIFICATION_SOURCES as SOURCES,
  classifyModule,
  isCategoryMiss,
} from '../src/services/moduleClassificationService.js'

// Feste Tabelle und Overrides statt der echten Daten: Die Tests hängen nicht von KI-Ergebnissen ab.
const ENTRIES = {
  statistik: { topicId: 10001, subfieldId: 2746, fieldId: 27, domainId: 4, similarity: 0.9 }, // absichtlich "Surgery"
  heraldik: { topicId: null, subfieldId: 1202, fieldId: 12, domainId: 2, similarity: 0.86 },
  gerontologie: { topicId: null, subfieldId: null, fieldId: 27, domainId: 4, similarity: 0.87 },
  statsitik: { topicId: null, subfieldId: 1210, fieldId: 12, domainId: 2, similarity: 0.86 }, // absichtlich "Music"
}
const OVERRIDES = { analysis: 2603, imkerei: 1109 }
const classify = (name, code) =>
  classifyModule({ name, code }, { entries: ENTRIES, overrides: OVERRIDES })

describe('classifyModule – Reihenfolge', () => {
  it('0) Overrides haben immer Vorrang, auch vor der Wortliste', () => {
    expect(classify('Analysis II')).toMatchObject({ subjectCategory: 2603, source: SOURCES.OVERRIDE })
    expect(classify('Imkerei')).toEqual({ subjectCategory: 1109, icon: 'Bug', source: SOURCES.OVERRIDE })
  })

  it('1) sicherer Treffer der Wortliste kommt vor der Tabelle', () => {
    expect(classify('Grundlagen der Statistik II')).toEqual({
      subjectCategory: 2613,
      icon: 'ProgressBars',
      source: SOURCES.WORD_LIST,
    })
    expect(classify('Modul A', 'INF-102')).toMatchObject({ subjectCategory: 17, source: SOURCES.WORD_LIST })
  })

  it('2) dann der exakte Tabellen-Eintrag, Field-Einträge über das Field', () => {
    expect(classify('Heraldik')).toMatchObject({ subjectCategory: 1202, icon: 'ScrollText', source: SOURCES.TABLE })
    expect(classify('Gerontologie')).toMatchObject({ subjectCategory: 27, icon: 'Stethoscope', source: SOURCES.TABLE })
  })

  it('2) vor 5): Ein exakter Tabellen-Eintrag schlägt einen Tippfehler-Treffer', () => {
    expect(classify('Statsitik')).toMatchObject({ subjectCategory: 1210, source: SOURCES.TABLE })
  })

  it('3) dann ein schwacher Treffer der Wortliste', () => {
    expect(classify('Sportgerätetechnik')).toEqual({ subjectCategory: 22, icon: 'Cog', source: SOURCES.WORD_LIST_WEAK })
  })

  it('4) dann ein im Namen enthaltener Tabellen-Eintrag', () => {
    expect(classify('Angewandte Heraldik')).toMatchObject({ subjectCategory: 1202, source: SOURCES.TABLE_PART })
  })

  it('5) dann die Wortliste mit Tippfehler-Toleranz', () => {
    expect(classify('Biolgie für Fortgeschrittene')).toMatchObject({
      subjectCategory: 1100,
      icon: 'Dna',
      source: SOURCES.WORD_LIST_TYPO,
    })
  })

  it('6) ohne Treffer das neutrale Icon', () => {
    const neutral = { subjectCategory: null, icon: NEUTRAL_MODULE_ICON, source: SOURCES.NONE }
    expect(classify('Zauberei')).toEqual(neutral)
    expect(classifyModule()).toEqual(neutral)
    expect(NEUTRAL_MODULE_ICON).not.toMatch(/Book/)
  })

  it('wertet schwache Treffer, Teilwort, Tippfehler und neutral als Lücke für categoryMisses', () => {
    expect(isCategoryMiss(classify('Imkerei'))).toBe(false)
    expect(isCategoryMiss(classify('Sportgerätetechnik'))).toBe(true)
    expect(isCategoryMiss(classify('Statistik'))).toBe(false)
    expect(isCategoryMiss(classify('Heraldik'))).toBe(false)
    expect(isCategoryMiss(classify('Angewandte Heraldik'))).toBe(true)
    expect(isCategoryMiss(classify('Biolgie für Fortgeschrittene'))).toBe(true)
    expect(isCategoryMiss(classify('Zauberei'))).toBe(true)
  })
})

describe('classifyModule – echte Daten', () => {
  it.each([
    ['Analysis', 'Sigma'],
    ['Biostatistik', 'ProgressBars'],
    ['Controlling', 'Receipt'],
    ['Design Thinking', 'Palette'],
    ['Heraldik', 'ScrollText'],
    ['Imkerei', 'Bug'],
    ['Jura', 'Scale'],
  ])('%s -> %s', (name, icon) => {
    expect(classifyModule({ name }).icon).toBe(icon)
  })
})


describe('classifyModule – Regression: Komposita und unsichere Vorhersagen', () => {
  it.each([
    ['Sportgerätetechnik', 'Cog'],
    ['Windenergieanlagentechnik', 'Sun'],
    ['Bauwerksdiagnostik', 'HardHat'],
    ['Psicología del deporte', 'GraduationCap'],
    ['Ingeniería deportiva', 'GraduationCap'],
    ['Ingénierie des matériaux', 'GraduationCap'],
    ['Diritto commerciale', 'GraduationCap'],
  ])('%s -> %s', (name, icon) => {
    expect(classifyModule({ name }).icon).toBe(icon)
  })

  it('merkt allgemeine Technik-Zuordnungen für die Nachberechnung vor', () => {
    const result = classifyModule({ name: 'Sportgerätetechnik' })
    expect(result.source).toBe(SOURCES.WORD_LIST_WEAK)
    expect(isCategoryMiss(result)).toBe(true)
  })

  it('nutzt eine nachberechnete exakte Zuordnung vor einer schwachen Wortlisten-Zuordnung', () => {
    const entries = {
      sportgeraetetechnik: { subfieldId: 2210, fieldId: 22 },
    }
    const result = classifyModule({ name: 'Sportgerätetechnik' }, { entries, overrides: {} })
    expect(result.source).toBe(SOURCES.TABLE)
    expect(result.subjectCategory).toBe(2210)
  })
})
