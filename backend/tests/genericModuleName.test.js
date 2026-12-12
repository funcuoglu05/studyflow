import { describe, expect, it } from 'vitest'
import { GENERIC_MODULE_WORDS } from '../src/data/subjectRules.js'
import { isGenericModuleName } from '../src/utils/genericModuleName.js'
import { normalizeForMatching } from '../src/utils/subjectWordMatcher.js'

describe('isGenericModuleName', () => {
  it.each(['Modul A', 'Seminar', 'Projekt', 'Kurs 1', 'Grundlagen II', 'Übung', 'Wahlpflichtmodul 3', 'Einführung in das Studium',
    'Master Thesis', 'Cours 2', 'Proje'])('ohne Fachbezug: %s', (name) => {
    expect(isGenericModuleName(name)).toBe(true)
  })

  it.each(['Projektmanagement', 'Seminar Statistik', 'Testverfahren', 'Praktikum Chemie', 'Zauberei', 'KI', '物理学', '数', '', undefined])(
    'mit Fachbezug oder leer: %s',
    (name) => {
      expect(isGenericModuleName(name)).toBe(false)
    },
  )

  it('enthält nur normalisierte Wörter ohne Dubletten', () => {
    expect(GENERIC_MODULE_WORDS.filter((word) => normalizeForMatching(word) !== word)).toEqual([])
    expect(new Set(GENERIC_MODULE_WORDS).size).toBe(GENERIC_MODULE_WORDS.length)
  })
})
