import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import { Module } from '../src/models/Module.js'
import { Task } from '../src/models/Task.js'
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
const UNKNOWN_ID = '507f1f77bcf86cd799439011'
// 15.12.2026, 23:30 Uhr in Berlin = 22:30 UTC: In UTC wäre es noch "heute" bis Mitternacht.
const NOW = new Date('2026-12-15T22:30:00Z')

async function signedInAgent(user) {
  const agent = request.agent(app)
  await agent.post('/api/auth/register').send(user)
  return agent
}

async function createModule(agent, name = 'Analysis') {
  const { body } = await agent.post('/api/modules').send({ name, code: 'MAT-101' })
  return body.module
}

let lea
let analysis
const validTask = (overrides = {}) => ({ title: 'Übungsblatt 2', moduleId: analysis.id, deadline: '2026-12-19', ...overrides })
const createTask = (agent, body) => agent.post('/api/tasks').send(body)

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

describe('Anmeldung erforderlich', () => {
  it.each([
    ['get', '/api/tasks'],
    ['get', `/api/modules/${UNKNOWN_ID}/tasks`],
    ['post', '/api/tasks'],
    ['put', `/api/tasks/${UNKNOWN_ID}`],
    ['patch', `/api/tasks/${UNKNOWN_ID}/status`],
    ['delete', `/api/tasks/${UNKNOWN_ID}`],
  ])('%s %s ohne Login -> 401', async (method, path) => {
    const res = await request(app)[method](path).send({})

    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('UNAUTHORIZED')
  })
})

describe('POST /api/tasks', () => {
  it('legt eine Aufgabe mit Standardwerten an (201)', async () => {
    const res = await createTask(lea, validTask({ title: '  Übungsblatt 2  ', status: 'done', userId: UNKNOWN_ID }))

    expect(res.status).toBe(201)
    expect(res.body.task).toEqual({
      id: expect.stringMatching(/^[0-9a-f]{24}$/),
      title: 'Übungsblatt 2',
      description: '',
      deadline: '2026-12-19',
      priority: 'medium',
      status: 'todo',
      moduleId: analysis.id,
      module: { id: analysis.id, name: 'Analysis', code: 'MAT-101' },
      daysUntilDeadline: 4,
      urgency: 'elevated',
      completedAt: null,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    })
    expect(await Task.findById(res.body.task.id)).toMatchObject({ userId: expect.anything(), status: 'todo' })
  })

  it('übernimmt Priorität und Beschreibung samt Links', async () => {
    const description = 'Siehe https://moodle.example.com/aufgabe?id=7'
    const res = await createTask(lea, validTask({ priority: 'high', description }))

    expect(res.body.task).toMatchObject({ priority: 'high', description })
  })

  it.each([
    ['fehlender Titel', { title: undefined }, { title: 'Bitte einen Titel eingeben.' }],
    ['leerer Titel', { title: '   ' }, { title: 'Bitte einen Titel eingeben.' }],
    ['zu langer Titel', { title: 'x'.repeat(101) }, { title: 'Der Titel darf höchstens 100 Zeichen lang sein.' }],
    ['fehlendes Modul', { moduleId: undefined }, { moduleId: 'Bitte ein Modul wählen.' }],
    ['fehlende Frist', { deadline: undefined }, { deadline: 'Bitte eine Abgabefrist wählen.' }],
    ['ungültige Frist', { deadline: '2026-02-30' }, { deadline: 'Bitte ein gültiges Datum wählen.' }],
    ['Frist mit Uhrzeit', { deadline: '2026-12-19T10:00' }, { deadline: 'Bitte ein gültiges Datum wählen.' }],
    ['ungültige Priorität', { priority: 'urgent' }, { priority: 'Bitte eine gültige Priorität wählen.' }],
    ['zu lange Beschreibung', { description: 'x'.repeat(2001) }, { description: 'Die Beschreibung darf höchstens 2000 Zeichen lang sein.' }],
  ])('meldet %s mit Feldfehler (400)', async (_label, overrides, fields) => {
    const res = await createTask(lea, validTask(overrides))

    expect(res.status).toBe(400)
    expect(res.body.error).toMatchObject({ code: 'VALIDATION_ERROR', fields })
  })

  it('akzeptiert die Grenzwerte', async () => {
    const res = await createTask(lea, validTask({ title: 'x'.repeat(100), description: 'x'.repeat(2000) }))

    expect(res.status).toBe(201)
  })

  it.each(['fremdes', 'unbekanntes', 'ungültiges'])('meldet ein %s Modul mit 404', async (kind) => {
    const ben = await signedInAgent(BEN)
    const moduleId = { fremdes: (await createModule(ben, 'Physik')).id, unbekanntes: UNKNOWN_ID, ungültiges: 'kein-id' }[kind]

    const res = await createTask(lea, validTask({ moduleId }))

    expect(res.status).toBe(404)
    expect(res.body.error).toMatchObject({ code: 'NOT_FOUND', fields: { moduleId: expect.any(String) } })
    expect(await Task.countDocuments()).toBe(0)
  })
})

describe('GET /api/tasks', () => {
  it('liefert nur eigene Aufgaben, sortiert nach Frist', async () => {
    const ben = await signedInAgent(BEN)
    await createTask(ben, { title: 'Von Ben', moduleId: (await createModule(ben)).id, deadline: '2026-12-01' })
    for (const [title, deadline] of [['Später', '2027-01-10'], ['Bald', '2026-12-16'], ['Überfällig', '2026-12-10']]) {
      await createTask(lea, validTask({ title, deadline }))
    }

    const res = await lea.get('/api/tasks')

    expect(res.status).toBe(200)
    expect(res.body.tasks.map(({ title, daysUntilDeadline }) => [title, daysUntilDeadline])).toEqual([
      ['Überfällig', -5],
      ['Bald', 1],
      ['Später', 26],
    ])
  })

  it('berechnet die Tage bis zur Frist bei jeder Antwort neu (Kalendertage in Berlin)', async () => {
    await createTask(lea, validTask({ deadline: '2026-12-16' }))
    expect((await lea.get('/api/tasks')).body.tasks[0].daysUntilDeadline).toBe(1)

    vi.setSystemTime(new Date('2026-12-15T23:30:00Z')) // in Berlin schon der 16.12.
    expect((await lea.get('/api/tasks')).body.tasks[0].daysUntilDeadline).toBe(0)
  })

  it('liefert Aufgaben ohne vorhandenes Modul ohne Modulangaben', async () => {
    await createTask(lea, validTask())
    await Module.deleteOne({ _id: analysis.id }) // direkt in der DB, ohne die Aufgaben mitzulöschen

    expect((await lea.get('/api/tasks')).body.tasks[0]).toMatchObject({ moduleId: analysis.id, module: null })
  })
})

describe('GET /api/modules/:id/tasks', () => {
  const titles = (res) => res.body.tasks.map(({ title }) => title)

  it('liefert genau die Aufgaben des Moduls, sortiert nach Frist', async () => {
    const statistics = await createModule(lea, 'Statistik')
    await createTask(lea, validTask({ title: 'Später', deadline: '2027-01-10' }))
    await createTask(lea, validTask({ title: 'Andere', moduleId: statistics.id, deadline: '2026-12-12' }))
    await createTask(lea, validTask({ title: 'Bald', deadline: '2026-12-16' }))

    const res = await lea.get(`/api/modules/${analysis.id}/tasks`)

    expect(res.status).toBe(200)
    expect(titles(res)).toEqual(['Bald', 'Später'])
    expect(res.body.tasks[0]).toMatchObject({ moduleId: analysis.id, module: { id: analysis.id, name: 'Analysis' } })
    expect(titles(await lea.get(`/api/modules/${statistics.id}/tasks`))).toEqual(['Andere'])
  })

  it('liefert für ein Modul ohne Aufgaben eine leere Liste', async () => {
    await createTask(lea, validTask())
    const statistics = await createModule(lea, 'Statistik')

    const res = await lea.get(`/api/modules/${statistics.id}/tasks`)

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ tasks: [] })
  })

  it.each([
    ['fremdes', async () => (await createModule(await signedInAgent(BEN), 'Physik')).id],
    ['unbekanntes', async () => UNKNOWN_ID],
    ['ungültiges', async () => 'keine-id'],
  ])('%s Modul -> 404 wie bei GET /api/modules/:id', async (_kind, moduleIdOf) => {
    const moduleId = await moduleIdOf()

    const res = await lea.get(`/api/modules/${moduleId}/tasks`)

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: { code: 'NOT_FOUND', message: 'Das Modul wurde nicht gefunden.' } })
  })

  it('zeigt Ben keine Aufgaben aus Leas Modul', async () => {
    await createTask(lea, validTask())
    const ben = await signedInAgent(BEN)

    expect((await ben.get(`/api/modules/${analysis.id}/tasks`)).status).toBe(404)
  })
})

describe('PUT /api/tasks/:id', () => {
  let task
  const putTask = (body, id = task.id) => lea.put(`/api/tasks/${id}`).send(body)

  beforeEach(async () => {
    task = (await createTask(lea, validTask({ description: 'Alt' }))).body.task
  })

  it('ändert nur die mitgeschickten Felder', async () => {
    const res = await putTask({ deadline: '2026-12-22', priority: 'high' })

    expect(res.status).toBe(200)
    expect(res.body.task).toMatchObject({ title: 'Übungsblatt 2', description: 'Alt', deadline: '2026-12-22', priority: 'high', daysUntilDeadline: 7 })
  })

  it('wechselt das Modul und leert die Beschreibung', async () => {
    const physics = await createModule(lea, 'Physik')
    const res = await putTask({ moduleId: physics.id, description: '' })

    expect(res.body.task).toMatchObject({ moduleId: physics.id, module: { name: 'Physik' }, description: '' })
  })

  it('ändert den Status nicht', async () => {
    const res = await putTask({ status: 'done', title: 'Neu' })

    expect(res.body.task).toMatchObject({ title: 'Neu', status: 'todo', completedAt: null })
  })

  it.each([
    [{ title: '' }, 'title'],
    [{ deadline: null }, 'deadline'],
    [{ deadline: '19.12.2026' }, 'deadline'],
    [{ priority: 'urgent' }, 'priority'],
    [{ moduleId: '' }, 'moduleId'],
  ])('lehnt %j ab (400)', async (body, field) => {
    const res = await putTask(body)

    expect(res.status).toBe(400)
    expect(Object.keys(res.body.error.fields)).toEqual([field])
  })

  it('meldet ein fremdes Modul mit 404 und ändert nichts', async () => {
    const ben = await signedInAgent(BEN)
    const res = await putTask({ moduleId: (await createModule(ben, 'Physik')).id, title: 'Neu' })

    expect(res.status).toBe(404)
    expect((await lea.get('/api/tasks')).body.tasks[0]).toMatchObject({ title: 'Übungsblatt 2', moduleId: analysis.id })
  })
})

describe('PATCH /api/tasks/:id/status', () => {
  let task
  const patchStatus = (status) => lea.patch(`/api/tasks/${task.id}/status`).send({ status })

  beforeEach(async () => {
    task = (await createTask(lea, validTask())).body.task
  })

  it('setzt completedAt beim Wechsel auf done und behält es bei erneutem done', async () => {
    const done = await patchStatus('done')
    expect(done.status).toBe(200)
    expect(done.body.task).toMatchObject({ status: 'done', completedAt: NOW.toISOString() })

    vi.setSystemTime(new Date(NOW.getTime() + 60_000))
    expect((await patchStatus('done')).body.task.completedAt).toBe(NOW.toISOString())
  })

  it.each(['todo', 'in_progress'])('setzt completedAt beim Wechsel von done auf %s zurück', async (status) => {
    await patchStatus('done')
    const res = await patchStatus(status)

    expect(res.body.task).toMatchObject({ status, completedAt: null })
  })

  it.each([undefined, 'erledigt', 'DONE'])('lehnt den Status %s ab (400)', async (status) => {
    const res = await patchStatus(status)

    expect(res.status).toBe(400)
    expect(res.body.error.fields).toEqual({ status: 'Bitte einen gültigen Status wählen.' })
  })
})

describe('DELETE /api/tasks/:id', () => {
  it('löscht eine eigene Aufgabe (204)', async () => {
    const { body } = await createTask(lea, validTask())
    const res = await lea.delete(`/api/tasks/${body.task.id}`)

    expect(res.status).toBe(204)
    expect((await lea.get('/api/tasks')).body.tasks).toEqual([])
  })
})

describe('Nicht gefunden und fremde Aufgaben', () => {
  const ATTEMPTS = [
    ['put', (id) => `/api/tasks/${id}`, { title: 'Übernommen' }],
    ['patch', (id) => `/api/tasks/${id}/status`, { status: 'done' }],
    ['delete', (id) => `/api/tasks/${id}`, {}],
  ]

  it.each(ATTEMPTS)('%s mit ungültiger oder unbekannter ID -> 404', async (method, path, body) => {
    for (const id of ['keine-id', UNKNOWN_ID]) {
      const res = await lea[method](path(id)).send(body)

      expect(res.status).toBe(404)
      expect(res.body.error).toEqual({ code: 'NOT_FOUND', message: 'Die Aufgabe wurde nicht gefunden.' })
    }
  })

  it('Nutzer B kann Aufgaben von Nutzer A weder sehen, ändern noch löschen', async () => {
    const ben = await signedInAgent(BEN)
    const benModule = await createModule(ben, 'Physik')
    const { body } = await createTask(lea, validTask())

    for (const [method, path, payload] of ATTEMPTS) {
      const res = await ben[method](path(body.task.id)).send(method === 'put' ? { ...payload, moduleId: benModule.id } : payload)
      expect(res.status).toBe(404)
      expect(res.body.error.message).toBe('Die Aufgabe wurde nicht gefunden.')
    }
    expect((await ben.get('/api/tasks')).body.tasks).toEqual([])
    expect((await lea.get('/api/tasks')).body.tasks[0]).toMatchObject({ title: 'Übungsblatt 2', status: 'todo' })
  })
})

describe('Dringlichkeit (urgency)', () => {
  // Heute ist der 15.12.2026 (Berlin): 2026-12-17 = 2 Tage, 2026-12-19 = 4 Tage, 2026-12-24 = 9 Tage.
  const urgencyOf = (res) => res.body.task.urgency

  it('wird bei POST, PUT und PATCH status mitgeliefert und nicht gespeichert', async () => {
    const created = await createTask(lea, validTask({ deadline: '2026-12-19', priority: 'medium' }))
    expect(urgencyOf(created)).toBe('elevated')
    const { id } = created.body.task

    expect(urgencyOf(await lea.put(`/api/tasks/${id}`).send({ priority: 'high' }))).toBe('critical')
    expect(urgencyOf(await lea.put(`/api/tasks/${id}`).send({ deadline: '2026-12-24' }))).toBe('elevated')
    expect(urgencyOf(await lea.put(`/api/tasks/${id}`).send({ priority: 'low' }))).toBe('normal')
    expect(urgencyOf(await lea.patch(`/api/tasks/${id}/status`).send({ status: 'done' }))).toBeNull()
    expect(urgencyOf(await lea.patch(`/api/tasks/${id}/status`).send({ status: 'in_progress' }))).toBe('normal')
    expect((await Task.findById(id).lean()).urgency).toBeUndefined()
  })

  it('wird bei jeder Antwort neu berechnet, wenn ein neuer Tag beginnt', async () => {
    await createTask(lea, validTask({ deadline: '2026-12-18', priority: 'low' })) // 3 Tage
    expect((await lea.get('/api/tasks')).body.tasks[0].urgency).toBe('elevated')

    vi.setSystemTime(new Date('2026-12-15T23:30:00Z')) // in Berlin schon der 16.12. -> 2 Tage
    expect((await lea.get('/api/tasks')).body.tasks[0].urgency).toBe('critical')
  })

  it.each([
    ['GET /api/tasks', () => '/api/tasks'],
    ['GET /api/modules/:id/tasks', () => `/api/modules/${analysis.id}/tasks`],
  ])('%s sortiert kritisch, erhöht, normal, erledigt – je Stufe nach Frist', async (_route, pathOf) => {
    const tasks = [
      ['Normal', '2027-01-10', 'medium'],
      ['Erhöht spät', '2026-12-24', 'high'],
      ['Kritisch spät', '2026-12-19', 'high'],
      ['Erledigt', '2026-12-10', 'high'],
      ['Erhöht früh', '2026-12-19', 'low'],
      ['Kritisch früh', '2026-12-17', 'low'],
    ]
    for (const [title, deadline, priority] of tasks) await createTask(lea, validTask({ title, deadline, priority }))
    const done = (await lea.get('/api/tasks')).body.tasks.find(({ title }) => title === 'Erledigt')
    await lea.patch(`/api/tasks/${done.id}/status`).send({ status: 'done' })

    const res = await lea.get(pathOf())

    expect(res.body.tasks.map(({ title, urgency }) => [title, urgency])).toEqual([
      ['Kritisch früh', 'critical'],
      ['Kritisch spät', 'critical'],
      ['Erhöht früh', 'elevated'],
      ['Erhöht spät', 'elevated'],
      ['Normal', 'normal'],
      ['Erledigt', null],
    ])
  })
})

describe('Zusammenspiel mit Modulen', () => {
  it('zählt offene (nicht erledigte) Aufgaben je Modul in openTaskCount', async () => {
    const statistics = await createModule(lea, 'Statistik')
    await createTask(lea, validTask())
    const inProgress = (await createTask(lea, validTask())).body.task
    const done = (await createTask(lea, validTask())).body.task
    await lea.patch(`/api/tasks/${inProgress.id}/status`).send({ status: 'in_progress' })
    await lea.patch(`/api/tasks/${done.id}/status`).send({ status: 'done' })

    const { modules } = (await lea.get('/api/modules')).body
    expect(modules.map(({ name, openTaskCount }) => [name, openTaskCount])).toEqual([
      ['Analysis', 2],
      ['Statistik', 0],
    ])
    expect((await lea.get(`/api/modules/${statistics.id}`)).body.module.openTaskCount).toBe(0)
    expect((await lea.patch(`/api/modules/${analysis.id}`).send({ lecturer: 'Prof. Weber' })).body.module.openTaskCount).toBe(2)
  })

  it('löscht beim Löschen eines Moduls nur dessen Aufgaben', async () => {
    const statistics = await createModule(lea, 'Statistik')
    await createTask(lea, validTask())
    await createTask(lea, validTask({ moduleId: statistics.id, title: 'Bleibt' }))

    expect((await lea.delete(`/api/modules/${analysis.id}`)).status).toBe(204)

    expect((await lea.get('/api/tasks')).body.tasks.map((task) => task.title)).toEqual(['Bleibt'])
    expect(await Task.countDocuments()).toBe(1)
  })
})
