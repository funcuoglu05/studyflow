import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import { useTestDb } from './helpers/testDb.js'

useTestDb()

const LEA = { name: 'Lea Schmidt', email: 'lea@example.com', password: 'sicheres-passwort' }
const BEN = { name: 'Ben Braun', email: 'ben@example.com', password: 'anderes-passwort' }
const ANALYSIS = { name: 'Analysis', code: 'MAT-101', credits: 5, lecturer: 'Prof. Dr. Weber' }
const UNKNOWN_ID = '507f1f77bcf86cd799439011'

/** Registriert einen Nutzer und liefert einen Agenten mit Sitzungs-Cookie. */
async function signedInAgent(user) {
  const agent = request.agent(app)
  await agent.post('/api/auth/register').send(user)
  return agent
}

const createModule = (agent, body = ANALYSIS) => agent.post('/api/modules').send(body)

let lea

beforeEach(async () => {
  lea = await signedInAgent(LEA)
})

describe('Anmeldung erforderlich', () => {
  it.each([
    ['get', '/api/modules'],
    ['post', '/api/modules'],
    ['get', `/api/modules/${UNKNOWN_ID}`],
    ['patch', `/api/modules/${UNKNOWN_ID}`],
    ['delete', `/api/modules/${UNKNOWN_ID}`],
  ])('%s %s ohne Login -> 401', async (method, path) => {
    const res = await request(app)[method](path).send(ANALYSIS)

    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('UNAUTHORIZED')
  })
})

describe('POST /api/modules', () => {
  it('legt ein Modul an (201) mit id, ohne __v und mit openTaskCount', async () => {
    const res = await createModule(lea)

    expect(res.status).toBe(201)
    expect(res.body.module).toMatchObject({ ...ANALYSIS, openTaskCount: 0 })
    expect(res.body.module.id).toMatch(/^[0-9a-f]{24}$/)
    expect(res.body.module._id).toBeUndefined()
    expect(res.body.module.__v).toBeUndefined()
  })

  it('braucht nur den Namen und kürzt Leerzeichen', async () => {
    const res = await createModule(lea, { name: '  Statistik  ', code: '  ', credits: null })

    expect(res.status).toBe(201)
    expect(res.body.module.name).toBe('Statistik')
    expect(res.body.module).not.toHaveProperty('code')
    expect(res.body.module).not.toHaveProperty('credits')
  })

  it('ignoriert eine mitgeschickte userId', async () => {
    const ben = await signedInAgent(BEN)
    await createModule(lea, { ...ANALYSIS, userId: UNKNOWN_ID })

    expect((await lea.get('/api/modules')).body.modules).toHaveLength(1)
    expect((await ben.get('/api/modules')).body.modules).toHaveLength(0)
  })

  it.each([
    ['fehlender Name', { code: 'X' }, ['name']],
    ['zu langer Name', { name: 'x'.repeat(81) }, ['name']],
    ['zu langes Kürzel', { name: 'A', code: 'x'.repeat(21) }, ['code']],
    ['zu lange Lehrperson', { name: 'A', lecturer: 'x'.repeat(81) }, ['lecturer']],
    ['LP über 30', { name: 'A', credits: 31 }, ['credits']],
    ['negative LP', { name: 'A', credits: -1 }, ['credits']],
    ['LP nicht in 0,5er-Schritten', { name: 'A', credits: 7.3 }, ['credits']],
    ['LP als Text', { name: 'A', credits: '5' }, ['credits']],
  ])('meldet %s mit Feldfehler (400)', async (_label, body, expectedFields) => {
    const res = await createModule(lea, body)

    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('VALIDATION_ERROR')
    expect(Object.keys(res.body.error.fields)).toEqual(expectedFields)
  })

  it('nennt Bereich und Schrittweite in der Fehlermeldung', async () => {
    const res = await createModule(lea, { name: 'A', credits: 31 })

    expect(res.body.error.fields.credits).toBe(
      'Leistungspunkte müssen zwischen 0 und 30 liegen (in Schritten von 0,5).'
    )
  })

  it.each([0, 0.5, 2.5, 7.5, 30])('akzeptiert %s LP', async (credits) => {
    const res = await createModule(lea, { name: 'A', credits })

    expect(res.status).toBe(201)
    expect(res.body.module.credits).toBe(credits)
  })

  it('akzeptiert die Grenzwerte', async () => {
    const res = await createModule(lea, {
      name: 'x'.repeat(80), code: 'x'.repeat(20), lecturer: 'x'.repeat(80), credits: 30,
    })

    expect(res.status).toBe(201)
  })
})

describe('GET /api/modules', () => {
  it('liefert nur eigene Module, sortiert nach Anlagezeitpunkt', async () => {
    const ben = await signedInAgent(BEN)
    await createModule(lea, { name: 'Erstes' })
    await createModule(ben, { name: 'Von Ben' })
    await createModule(lea, { name: 'Zweites' })

    const res = await lea.get('/api/modules')

    expect(res.status).toBe(200)
    expect(res.body.modules.map((module) => module.name)).toEqual(['Erstes', 'Zweites'])
  })

  it('liefert ein einzelnes eigenes Modul', async () => {
    const { body } = await createModule(lea)
    const res = await lea.get(`/api/modules/${body.module.id}`)

    expect(res.status).toBe(200)
    expect(res.body.module).toMatchObject({ id: body.module.id, ...ANALYSIS })
  })
})

describe('PATCH /api/modules/:id', () => {
  it('ändert nur die mitgeschickten Felder', async () => {
    const { body } = await createModule(lea)
    const res = await lea.patch(`/api/modules/${body.module.id}`).send({ credits: 7.5 })

    expect(res.status).toBe(200)
    expect(res.body.module).toMatchObject({ ...ANALYSIS, credits: 7.5, openTaskCount: 0 })
  })

  it('entfernt optionale Felder, die leer geschickt werden', async () => {
    const { body } = await createModule(lea)
    const res = await lea
      .patch(`/api/modules/${body.module.id}`)
      .send({ code: '', credits: null, lecturer: '   ' })

    expect(res.status).toBe(200)
    expect(res.body.module).not.toHaveProperty('code')
    expect(res.body.module).not.toHaveProperty('credits')
    expect(res.body.module).not.toHaveProperty('lecturer')
  })

  it('lehnt einen leeren Namen ab (400)', async () => {
    const { body } = await createModule(lea)
    const res = await lea.patch(`/api/modules/${body.module.id}`).send({ name: ' ' })

    expect(res.status).toBe(400)
    expect(res.body.error.fields).toHaveProperty('name')
  })
})

describe('DELETE /api/modules/:id', () => {
  it('löscht ein eigenes Modul (204)', async () => {
    const { body } = await createModule(lea)
    const res = await lea.delete(`/api/modules/${body.module.id}`)

    expect(res.status).toBe(204)
    expect((await lea.get(`/api/modules/${body.module.id}`)).status).toBe(404)
  })
})

describe('Nicht gefunden und fremde Module', () => {
  it.each(['get', 'patch', 'delete'])('%s mit ungültiger oder unbekannter ID -> 404', async (method) => {
    for (const id of ['keine-id', UNKNOWN_ID]) {
      const res = await lea[method](`/api/modules/${id}`).send({ name: 'Neu' })

      expect(res.status).toBe(404)
      expect(res.body.error.code).toBe('NOT_FOUND')
    }
  })

  it('Nutzer B kann Module von Nutzer A weder sehen, ändern noch löschen', async () => {
    const ben = await signedInAgent(BEN)
    const { body } = await createModule(lea)
    const path = `/api/modules/${body.module.id}`

    const responses = [
      await ben.get(path),
      await ben.patch(path).send({ name: 'Übernommen' }),
      await ben.delete(path),
    ]

    for (const res of responses) {
      expect(res.status).toBe(404)
      expect(res.body.error.code).toBe('NOT_FOUND')
    }
    expect((await ben.get('/api/modules')).body.modules).toEqual([])
    expect((await lea.get(path)).body.module.name).toBe('Analysis')
  })
})
