import { createHash } from 'node:crypto'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AiUsage } from '../src/models/AiUsage.js'
import { IconDecision } from '../src/models/IconDecision.js'
import { AI_REQUESTS, reserveNeurons } from '../src/services/aiBudgetService.js'
import { runAiModel } from '../src/services/cloudflareAiService.js'
import { ICON_DECISION_VERSION, SYSTEM_PROMPT, decideIcon } from '../src/services/iconDecisionService.js'
import { useTestDb } from './helpers/testDb.js'

vi.mock('../src/services/cloudflareAiService.js', () => ({ runAiModel: vi.fn() }))

useTestDb()

const TOPICS = ['Surgery', 'Law']
const today = () => new Date().toISOString().slice(0, 10)

beforeEach(() => {
  runAiModel.mockReset().mockResolvedValue({ choices: [{ message: { content: '{"icon":"Scale","confidence":"high"}' } }] })
})

describe('decideIcon', () => {
  it('schickt Name, Fachgebiete und Katalog mit Temperatur 0 und 5 s Timeout', async () => {
    expect(await decideIcon('Derecho', TOPICS)).toBe('Scale')

    const [, { messages, temperature }, { timeoutMs }] = runAiModel.mock.calls[0]
    expect({ temperature, timeoutMs }).toEqual({ temperature: 0, timeoutMs: 5000 })
    expect(messages[0].content).toContain('Scale: Recht')
    expect(messages[1].content).toContain('"Derecho"')
    expect(messages[1].content).toContain('Surgery; Law')
  })

  it('fragt denselben Namen nur einmal an, nach einer Versionsänderung erneut', async () => {
    await decideIcon('Derecho', TOPICS)
    await decideIcon(' Derecho ', TOPICS)
    expect(runAiModel).toHaveBeenCalledTimes(1)

    await IconDecision.updateOne({ name: 'Derecho' }, { $set: { version: ICON_DECISION_VERSION - 1, icon: 'Bot' } })
    expect(await decideIcon('Derecho', TOPICS)).toBe('Scale')
    expect(await IconDecision.find().lean()).toMatchObject([{ name: 'Derecho', version: ICON_DECISION_VERSION, icon: 'Scale' }])
  })

  it('fragt am Tageslimit nicht mehr an', async () => {
    await AiUsage.create({ day: today(), neurons: AI_REQUESTS.ICON_DECISION.dailyLimit })

    await expect(decideIcon('Derecho', TOPICS)).rejects.toThrow(/Tageslimit/)
    expect(runAiModel).not.toHaveBeenCalled()
  })

  // Schlägt dieser Test fehl: ICON_DECISION_VERSION erhöhen und hier Version und Prüfsumme anpassen.
  it('hat zur Version passenden Prompt und Katalog', () => {
    const checksum = createHash('sha256').update(SYSTEM_PROMPT).digest('hex').slice(0, 12)
    expect({ version: ICON_DECISION_VERSION, checksum }).toEqual({ version: 1, checksum: 'ca0e5ea2d871' })
  })
})

describe('reserveNeurons', () => {
  it('zählt pro Tag und überschreitet das Limit auch bei gleichzeitigen Anfragen nie', async () => {
    const request = { neurons: 10, dailyLimit: 30 }
    const results = await Promise.allSettled(Array.from({ length: 5 }, () => reserveNeurons(request)))

    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(3)
    expect(await AiUsage.find().lean()).toMatchObject([{ day: today(), neurons: 30 }])
  })

  it('erlaubt nach dem Limit des Sprachmodells noch Embeddings', async () => {
    await AiUsage.create({ day: today(), neurons: AI_REQUESTS.ICON_DECISION.dailyLimit })

    await expect(reserveNeurons(AI_REQUESTS.EMBEDDING)).resolves.toBeUndefined()
  })
})
