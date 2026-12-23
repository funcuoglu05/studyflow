import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import { runAiModel } from '../src/services/cloudflareAiService.js'
import { embedTexts } from '../src/services/embeddingService.js'
import { useTestDb } from './helpers/testDb.js'

// Module werden angelegt: nie die echte Cloudflare-API aufrufen (Ausfall -> Rückfallebene).
vi.mock('../src/services/embeddingService.js', async (importOriginal) => ({
  ...(await importOriginal()),
  embedTexts: vi.fn(),
}))
vi.mock('../src/services/cloudflareAiService.js', () => ({ runAiModel: vi.fn() }))

useTestDb()

const LEA = { name: 'Lea Schmidt', email: 'lea@example.com', password: 'sicheres-passwort' }
const BEN = { name: 'Ben Braun', email: 'ben@example.com', password: 'anderes-passwort' }
// Dienstag, 15.12.2026, 23:30 UTC = Mittwoch, 16.12.2026, 00:30 Uhr in Berlin: "heute" ist der 16.12.
const NOW = new Date('2026-12-15T23:30:00Z')
const TODAY = '2026-12-16'
const YESTERDAY = '2026-12-15'
const IN_3_DAYS = '2026-12-19'
const IN_7_DAYS = '2026-12-23'
const IN_8_DAYS = '2026-12-24'
const IN_10_DAYS = '2026-12-26'

async function signedInAgent(user) {
  const agent = request.agent(app)
  await agent.post('/api/auth/register').send(user)
  return agent
}

async function createModule(agent, name = 'Analysis') {
  const { body } = await agent.post('/api/modules').send({ name })
  return body.module
}

async function createTask(agent, moduleId, title, deadline, overrides = {}) {
  const { body } = await agent.post('/api/tasks').send({ title, moduleId, deadline, ...overrides })
  return body.task
}

const markDone = (agent, task) => agent.patch(`/api/tasks/${task.id}/status`).send({ status: 'done' })
const getDashboard = (agent) => agent.get('/api/dashboard')
const titles = (tasks) => tasks.map(({ title }) => title)

let lea
let analysis
const leaTask = (title, deadline, overrides) => createTask(lea, analysis.id, title, deadline, overrides)

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: NOW })
  embedTexts.mockReset().mockRejectedValue(new Error('nicht erreichbar'))
  runAiModel.mockReset()
  lea = await signedInAgent(LEA)
  analysis = await createModule(lea)
})

afterEach(() => {
  vi.useRealTimers()
})

describe('GET /api/dashboard', () => {
  it('ohne Anmeldung -> 401', async () => {
    const res = await request(app).get('/api/dashboard')

    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('UNAUTHORIZED')
  })

  it('liefert ohne Aufgaben leere Listen, Nullen und die aktuelle Woche', async () => {
    const res = await getDashboard(lea)

    expect(res.status).toBe(200)
    expect(res.body).toEqual({
      counts: { overdue: 0, upcoming: 0, open: 0, done: 0 },
      overdue: [],
      upcoming: [],
      open: [],
      nextDeadlines: [],
      week: ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'].map(
        (date) => ({ date, count: 0 }),
      ),
    })
  })

  it('Abnahme FA-05: gestern überfällig, in 3 Tagen anstehend, in 10 Tagen nur offen, erledigt in keiner Liste', async () => {
    await leaTask('Gestern', YESTERDAY)
    await leaTask('In 3 Tagen', IN_3_DAYS)
    await leaTask('In 10 Tagen', IN_10_DAYS)
    await markDone(lea, await leaTask('Erledigt', IN_3_DAYS))

    const { body } = await getDashboard(lea)

    expect(titles(body.overdue)).toEqual(['Gestern'])
    expect(titles(body.upcoming)).toEqual(['In 3 Tagen'])
    expect(titles(body.open)).toEqual(['In 10 Tagen'])
    expect(body.counts).toEqual({ overdue: 1, upcoming: 1, open: 3, done: 1 })
    const allListed = [...body.overdue, ...body.upcoming, ...body.open, ...body.nextDeadlines]
    expect(titles(allListed)).not.toContain('Erledigt')
  })

  it('Grenzen: heute und in 7 Tagen sind anstehend, in 8 Tagen nur offen', async () => {
    await leaTask('Heute', TODAY)
    await leaTask('In 7 Tagen', IN_7_DAYS)
    await leaTask('In 8 Tagen', IN_8_DAYS)

    const { body } = await getDashboard(lea)

    expect(body.overdue).toEqual([])
    expect(titles(body.upcoming)).toEqual(['Heute', 'In 7 Tagen'])
    expect(titles(body.open)).toEqual(['In 8 Tagen'])
    expect(body.counts.open).toBe(3)
  })

  it('zählt auch Aufgaben "in Bearbeitung" als offen', async () => {
    const task = await leaTask('Begonnen', IN_3_DAYS)
    await lea.patch(`/api/tasks/${task.id}/status`).send({ status: 'in_progress' })

    const { body } = await getDashboard(lea)

    expect(titles(body.upcoming)).toEqual(['Begonnen'])
    expect(body.counts).toMatchObject({ open: 1, done: 0 })
  })

  it('liefert höchstens 5 nächste Abgaben, nach Dringlichkeit sortiert', async () => {
    await leaTask('Normal', IN_10_DAYS, { priority: 'low' })
    await leaTask('Erhöht', IN_7_DAYS)
    await leaTask('Kritisch spät', TODAY)
    await leaTask('Kritisch früh', YESTERDAY)
    await leaTask('Hoch in 10 Tagen', IN_10_DAYS, { priority: 'high' })
    await leaTask('Normal später', '2027-01-20')
    await markDone(lea, await leaTask('Erledigt', YESTERDAY))

    const { body } = await getDashboard(lea)

    expect(titles(body.nextDeadlines)).toEqual(['Kritisch früh', 'Kritisch spät', 'Erhöht', 'Hoch in 10 Tagen', 'Normal'])
    expect(body.nextDeadlines[0]).toMatchObject({ urgency: 'critical', daysUntilDeadline: -1, module: { name: 'Analysis' } })
  })

  it('zählt offene Aufgaben je Tag der Woche von Montag bis Sonntag', async () => {
    await leaTask('Montag', '2026-12-14')
    await leaTask('Sonntag A', '2026-12-20')
    await leaTask('Sonntag B', '2026-12-20')
    await leaTask('Nächster Montag', '2026-12-21')
    await markDone(lea, await leaTask('Erledigt am Freitag', '2026-12-18'))

    const { body } = await getDashboard(lea)

    expect(body.week.map(({ count }) => count)).toEqual([1, 0, 0, 0, 0, 0, 2])
  })

  it('zeigt nie Aufgaben anderer Personen', async () => {
    await leaTask('Von Lea', IN_3_DAYS)
    const ben = await signedInAgent(BEN)
    const bensModule = await createModule(ben, 'Physik')
    await createTask(ben, bensModule.id, 'Von Ben überfällig', YESTERDAY)
    await createTask(ben, bensModule.id, 'Von Ben anstehend', IN_3_DAYS)
    await markDone(ben, await createTask(ben, bensModule.id, 'Von Ben erledigt', IN_3_DAYS))

    const { body } = await getDashboard(lea)

    expect(titles([...body.overdue, ...body.upcoming, ...body.open, ...body.nextDeadlines])).toEqual(['Von Lea', 'Von Lea'])
    expect(body.counts).toEqual({ overdue: 0, upcoming: 1, open: 1, done: 0 })
    expect(body.week.find(({ date }) => date === IN_3_DAYS).count).toBe(1)
  })
})
