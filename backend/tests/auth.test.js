import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest'
import request from 'supertest'
import { MongoMemoryServer } from 'mongodb-memory-server'
import app from '../src/app.js'
import { connect, disconnect } from '../src/db.js'
import { User } from '../src/models/User.js'

const VALID_USER = {
  name: 'Lea Schmidt',
  email: 'lea@example.com',
  password: 'sicheres-passwort',
}

let mongo

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret'
  mongo = await MongoMemoryServer.create()
  await connect(mongo.getUri())
}, 60_000)

afterEach(async () => {
  await User.deleteMany({})
})

afterAll(async () => {
  await disconnect()
  await mongo.stop()
})

const register = (client = request(app), body = VALID_USER) =>
  client.post('/api/auth/register').send(body)

const login = (client = request(app), body = VALID_USER) =>
  client.post('/api/auth/login').send({ email: body.email, password: body.password })

describe('POST /api/auth/register', () => {
  it('legt ein Konto an und setzt ein HttpOnly-Cookie', async () => {
    const res = await register()

    expect(res.status).toBe(201)
    expect(res.body.user).toMatchObject({ name: 'Lea Schmidt', email: 'lea@example.com' })
    expect(res.body.user.passwordHash).toBeUndefined()
    expect(res.headers['set-cookie'][0]).toMatch(/sf_token=.+HttpOnly/)
  })

  it('speichert das Passwort nur gehasht', async () => {
    await register()
    const user = await User.findOne({ email: VALID_USER.email })

    expect(user.passwordHash).not.toBe(VALID_USER.password)
  })

  it('lehnt eine bereits registrierte E-Mail ab (409)', async () => {
    await register()
    const res = await register(request(app), { ...VALID_USER, email: 'LEA@example.com' })

    expect(res.status).toBe(409)
    expect(res.body.error.code).toBe('EMAIL_TAKEN')
  })

  it('meldet ungültige Eingaben mit Feldfehlern (400)', async () => {
    const res = await register(request(app), { name: '', email: 'keine-mail', password: 'kurz' })

    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('VALIDATION_ERROR')
    expect(Object.keys(res.body.error.fields).sort()).toEqual(['email', 'name', 'password'])
  })
})

describe('POST /api/auth/login', () => {
  it('meldet mit richtigen Daten an (200)', async () => {
    await register()
    const res = await login()

    expect(res.status).toBe(200)
    expect(res.body.user.email).toBe(VALID_USER.email)
  })

  it('lehnt ein falsches Passwort ab (401)', async () => {
    await register()
    const res = await login(request(app), { ...VALID_USER, password: 'falsches-passwort' })

    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS')
  })

  it('lehnt eine unbekannte E-Mail ab (401)', async () => {
    const res = await login()

    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS')
  })
})

describe('Sitzung: /me und /logout', () => {
  it('verweigert /me ohne Anmeldung (401)', async () => {
    const res = await request(app).get('/api/auth/me')

    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('UNAUTHORIZED')
  })

  it('liefert den Nutzer nach der Anmeldung und beendet die Sitzung beim Logout', async () => {
    const agent = request.agent(app)
    await register(agent)

    const meRes = await agent.get('/api/auth/me')
    expect(meRes.status).toBe(200)
    expect(meRes.body.user.name).toBe('Lea Schmidt')

    const logoutRes = await agent.post('/api/auth/logout')
    expect(logoutRes.status).toBe(204)

    const afterLogout = await agent.get('/api/auth/me')
    expect(afterLogout.status).toBe(401)
  })
})