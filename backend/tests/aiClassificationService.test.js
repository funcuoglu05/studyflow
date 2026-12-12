import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CategoryMiss } from '../src/models/CategoryMiss.js'
import { Module } from '../src/models/Module.js'
import { classifyModuleWithAi } from '../src/services/aiClassificationService.js'
import { EMBEDDING_DIM, embedTexts } from '../src/services/embeddingService.js'
import { runAiModel } from '../src/services/cloudflareAiService.js'
import { ICON_DECISION_VERSION } from '../src/services/iconDecisionService.js'
import { classifyModule } from '../src/services/moduleClassificationService.js'
import { reclassifyOutdatedModules } from '../src/services/moduleReclassificationService.js'
import { useTestDb } from './helpers/testDb.js'

vi.mock('../src/services/embeddingService.js', async (importOriginal) => ({
  ...(await importOriginal()),
  embedTexts: vi.fn(),
}))
vi.mock('../src/services/cloudflareAiService.js', () => ({ runAiModel: vi.fn() }))

useTestDb()

const NEUTRAL_VECTOR = Array(EMBEDDING_DIM).fill(0)
const answer = (icon, confidence = 'high') => ({ choices: [{ message: { content: JSON.stringify({ icon, confidence }) } }] })
const USER_ID = '507f1f77bcf86cd799439011'

beforeEach(() => {
  runAiModel.mockReset().mockResolvedValue({})
  embedTexts.mockReset().mockResolvedValue([NEUTRAL_VECTOR])
})

describe('classifyModuleWithAi', () => {
  it('fragt die KI bei Overrides, Treffern im Kürzel und leeren Namen nicht an', async () => {
    expect(await classifyModuleWithAi({ name: 'Imkerei' })).toMatchObject({ icon: 'Bug', source: 'override' })
    expect(await classifyModuleWithAi({ name: 'Zauberei', code: 'MAT-1' })).toMatchObject({ icon: 'Sigma', source: 'wordList' })
    expect(await classifyModuleWithAi()).toMatchObject({ subjectCategory: null, aiFailed: false })
    expect(embedTexts).not.toHaveBeenCalled()
    expect(runAiModel).not.toHaveBeenCalled()
  })

  it.each(['Modul A', 'Seminar', 'Projekt', 'Kurs 1'])('ist ohne Fachbezug sofort neutral: %s', async (name) => {
    expect(await classifyModuleWithAi({ name })).toEqual({
      subjectCategory: null, icon: 'GraduationCap', source: 'genericName', iconVersion: ICON_DECISION_VERSION, aiFailed: false,
    })
    expect(await classifyModuleWithAi({ name, code: 'MAT-1' })).toMatchObject({ icon: 'Sigma', source: 'wordList' })
    expect(embedTexts).not.toHaveBeenCalled()
    expect(runAiModel).not.toHaveBeenCalled()
  })

  it('ist neutral, wenn die KI unsicher ist', async () => {
    expect(await classifyModuleWithAi({ name: 'Zauberei' })).toEqual({
      subjectCategory: null, icon: 'GraduationCap', source: 'ai', iconVersion: ICON_DECISION_VERSION, aiFailed: false,
    })
  })

  it('behält die Kategorie eines sicheren Wortlisten-Treffers', async () => {
    expect(await classifyModuleWithAi({ name: 'Statistik' })).toEqual({
      subjectCategory: 2613, icon: 'ProgressBars', source: 'ai', iconVersion: ICON_DECISION_VERSION, aiFailed: false,
    })
  })

  it.each(['Statistik', 'Heraldik der Neuzeit', 'Zauberei'])(
    'liefert bei einem Ausfall das Ergebnis ohne KI: %s',
    async (name) => {
      embedTexts.mockRejectedValue(new DOMException('timeout', 'TimeoutError'))

      expect(await classifyModuleWithAi({ name })).toEqual({ ...classifyModule({ name }), iconVersion: 0, aiFailed: true })
    },
  )
})

describe('classifyModuleWithAi – Sprachmodell', () => {
  it('wählt das Icon frei aus dem Katalog, die Kategorie bleibt', async () => {
    runAiModel.mockResolvedValue(answer('Bot', 'medium'))

    expect(await classifyModuleWithAi({ name: 'Statistik' })).toMatchObject({ subjectCategory: 2613, icon: 'Bot', aiFailed: false })
  })

  it.each([
    ['low', answer('Bot', 'low')],
    ['unbekannter ID', answer('Einhorn')],
    ['ungültigem JSON', { choices: [{ message: { content: 'Bot' } }] }],
  ])('behält bei %s das Icon der Embeddings', async (_label, response) => {
    runAiModel.mockResolvedValue(response)

    expect(await classifyModuleWithAi({ name: 'Statistik' })).toMatchObject({ icon: 'ProgressBars', aiFailed: false })
  })

  it('behält bei einem Ausfall das Icon der Embeddings und meldet ihn', async () => {
    runAiModel.mockRejectedValue(new DOMException('timeout', 'TimeoutError'))

    expect(await classifyModuleWithAi({ name: 'Statistik' })).toMatchObject({ icon: 'ProgressBars', source: 'ai', iconVersion: 0, aiFailed: true })
  })
})

describe('reclassifyOutdatedModules', () => {
  beforeEach(async () => {
    await Module.create({ userId: USER_ID, name: 'Zauberei II', subjectCategory: 26, icon: 'Sigma' })
    await CategoryMiss.create([{ name: 'zauberei', count: 1 }, { name: 'geloescht', count: 1 }])
  })

  it('aktualisiert vorgemerkte Module und löscht erledigte Vormerkungen', async () => {
    expect(await reclassifyOutdatedModules()).toEqual({ resolved: 2, failed: 0, updated: 1 })
    expect(await Module.findOne()).toMatchObject({ subjectCategory: null, icon: 'GraduationCap' })
    expect(await CategoryMiss.countDocuments()).toBe(0)
  })

  it('lässt Modul und Vormerkung bei einem Ausfall unverändert', async () => {
    embedTexts.mockRejectedValue(new Error('nicht erreichbar'))

    expect(await reclassifyOutdatedModules()).toEqual({ resolved: 1, failed: 1, updated: 0 })
    expect(await Module.findOne()).toMatchObject({ subjectCategory: 26, icon: 'Sigma' })
    expect((await CategoryMiss.find()).map(({ name }) => name)).toEqual(['zauberei'])
  })

  it('berechnet auch Module mit veralteter Version neu, aktuelle nicht', async () => {
    await CategoryMiss.deleteMany({})
    runAiModel.mockResolvedValue(answer('Rocket'))

    expect(await reclassifyOutdatedModules()).toMatchObject({ updated: 1 })
    expect(await Module.findOne()).toMatchObject({ icon: 'Rocket', iconVersion: ICON_DECISION_VERSION })
    embedTexts.mockClear()
    expect(await reclassifyOutdatedModules()).toMatchObject({ updated: 0 })
    expect(embedTexts).not.toHaveBeenCalled()
  })
})
