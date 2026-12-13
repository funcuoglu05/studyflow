import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EMBEDDING_DIM, embedTexts } from '../src/services/embeddingService.js'

const ACCOUNT_ID = 'geheimes-konto'
const TOKEN = 'geheimes-token'
const VECTOR = Array(EMBEDDING_DIM).fill(0.5)
const jsonResponse = (body, status = 200) => new Response(JSON.stringify(body), { status })
const fetchMock = vi.fn()

beforeEach(() => {
  vi.stubEnv('CF_ACCOUNT_ID', ACCOUNT_ID)
  vi.stubEnv('CF_AI_TOKEN', TOKEN)
  vi.stubGlobal('fetch', fetchMock.mockReset())
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('embedTexts', () => {
  it('überträgt nur die Texte und liefert die Vektoren', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ result: { data: [VECTOR] } }))

    expect(await embedTexts(['Robotik'])).toEqual([VECTOR])
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ text: ['Robotik'] })
  })

  it('bricht nach Ablauf des Timeouts ab', async () => {
    fetchMock.mockImplementation((_url, { signal }) =>
      new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason))))

    await expect(embedTexts(['Robotik'], { timeoutMs: 10 })).rejects.toThrow(/timeout/i)
  })

  it.each([
    ['Limit erreicht', () => jsonResponse({ errors: [{ message: ACCOUNT_ID }] }, 429), /HTTP 429/],
    ['leere Antwort', () => jsonResponse({}), /gültigen Vektoren/],
    ['falsche Dimension', () => jsonResponse({ result: { data: [[1, 2]] } }), /gültigen Vektoren/],
    ['falsche Anzahl', () => jsonResponse({ result: { data: [VECTOR, VECTOR] } }), /gültigen Vektoren/],
  ])('wirft ohne Zugangsdaten in der Meldung: %s', async (_label, respond, message) => {
    fetchMock.mockImplementation(async () => respond())

    const error = await embedTexts(['Robotik']).catch((reason) => reason)
    expect(error.message).toMatch(message)
    expect(error.message).not.toContain(ACCOUNT_ID)
    expect(error.message).not.toContain(TOKEN)
  })

  it('ruft ohne Zugangsdaten nichts auf', async () => {
    vi.stubEnv('CF_AI_TOKEN', '')

    await expect(embedTexts(['Robotik'])).rejects.toThrow(/nicht gesetzt/)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
