import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest'
import request from 'supertest'
import { MongoMemoryServer } from 'mongodb-memory-server'
import app from '../src/app.js'
import { connect, disconnect } from '../src/db.js'
import { User } from '../src/models/User.js'
import { getClientOrigin } from '../src/utils/clientOrigin.js'

const jose = vi.hoisted(() => ({ jwtVerify: vi.fn() }))

// Signaturprüfung ersetzen: keine echten JWKS-Abrufe.
vi.mock('jose', () => ({
  createRemoteJWKSet: vi.fn(() => 'fake-jwks'),
  jwtVerify: jose.jwtVerify,
}))

const PERSONAL_TENANT = '9188040d-6c67-4c5b-b112-36a304b66dad'
const ORG_TENANT = '11111111-2222-3333-4444-555555555555'
const AUTHORITY = 'https://login.microsoftonline.com'

const claimsFor = (tid, overrides = {}) => ({
  tid,
  iss: `${AUTHORITY}/${tid}/v2.0`,
  oid: 'object-123',
  sub: 'subject-123',
  email: 'noah@example.com',
  name: 'Noah Wagner',
  ...overrides,
})

let mongo
const fetchMock = vi.fn()

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret'
  process.env.MICROSOFT_CLIENT_ID = 'test-ms-client-id'
  process.env.MICROSOFT_CLIENT_SECRET = 'test-ms-client-secret'
  // Token-Austausch ersetzen: keine echten Aufrufe an Microsoft (supertest nutzt kein fetch).
  vi.stubGlobal('fetch', fetchMock)
  mongo = await MongoMemoryServer.create()
  await connect(mongo.getUri())
}, 60_000)

afterEach(async () => {
  await User.deleteMany({})
  vi.clearAllMocks()
})

afterAll(async () => {
  vi.unstubAllGlobals()
  await disconnect()
  await mongo.stop()
})

function mockMicrosoftClaims(claims) {
  fetchMock.mockResolvedValue(Response.json({ id_token: 'fake-id-token' }))
  jose.jwtVerify.mockResolvedValue({ payload: claims })
}

/** Startet den Flow mit einem Agenten (state-Cookie) und liefert den state aus der Microsoft-URL. */
async function startMicrosoftLogin(agent) {
  const res = await agent.get('/api/auth/microsoft')
  return new URL(res.headers.location).searchParams.get('state')
}

const callback = (agent, state) =>
  agent.get('/api/auth/microsoft/callback').query({ code: 'auth-code', state })

const registerWithPassword = () =>
  request(app)
    .post('/api/auth/register')
    .send({ name: 'Noah', email: 'NOAH@example.com', password: 'sicheres-passwort' })

describe('GET /api/auth/microsoft', () => {
  it('leitet zu Microsoft weiter und setzt das state-Cookie', async () => {
    const res = await request(app).get('/api/auth/microsoft')

    expect(res.status).toBe(302)
    const location = new URL(res.headers.location)
    expect(`${location.origin}${location.pathname}`).toBe(`${AUTHORITY}/common/oauth2/v2.0/authorize`)
    expect(location.searchParams.get('client_id')).toBe('test-ms-client-id')
    expect(location.searchParams.get('response_type')).toBe('code')
    expect(location.searchParams.get('scope')).toBe('openid email profile')
    expect(location.searchParams.get('redirect_uri')).toBe(
      `${getClientOrigin()}/api/auth/microsoft/callback`
    )

    const state = location.searchParams.get('state')
    expect(state).toMatch(/^[0-9a-f]{64}$/)
    expect(res.headers['set-cookie'][0]).toMatch(new RegExp(`sf_oauth_state=${state}.+HttpOnly`))
  })
})

describe('GET /api/auth/microsoft/callback', () => {
  it('leitet bei falschem state auf die Login-Seite mit Fehler weiter', async () => {
    mockMicrosoftClaims(claimsFor(PERSONAL_TENANT))
    const agent = request.agent(app)
    await startMicrosoftLogin(agent)

    const res = await callback(agent, 'falscher-state')

    expect(res.status).toBe(302)
    expect(res.headers.location).toBe(`${getClientOrigin()}/login?error=microsoft`)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(await User.countDocuments()).toBe(0)
  })

  it('lehnt ein Token ab, dessen Aussteller nicht zur tid passt', async () => {
    mockMicrosoftClaims(claimsFor(ORG_TENANT, { iss: `${AUTHORITY}/anderer-tenant/v2.0` }))
    const agent = request.agent(app)
    const state = await startMicrosoftLogin(agent)

    const res = await callback(agent, state)

    expect(res.headers.location).toBe(`${getClientOrigin()}/login?error=microsoft`)
    expect(await User.countDocuments()).toBe(0)
  })

  it('legt bei Erfolg einen neuen Nutzer an, startet die Sitzung und leitet auf / weiter', async () => {
    mockMicrosoftClaims(claimsFor(ORG_TENANT))
    const agent = request.agent(app)
    const state = await startMicrosoftLogin(agent)

    const res = await callback(agent, state)

    expect(res.status).toBe(302)
    expect(res.headers.location).toBe(`${getClientOrigin()}/`)
    expect(res.headers['set-cookie'].join(';')).toMatch(/sf_token=.+HttpOnly/)
    expect(jose.jwtVerify).toHaveBeenCalledWith(
      'fake-id-token',
      'fake-jwks',
      expect.objectContaining({ audience: 'test-ms-client-id' })
    )

    const user = await User.findOne({ email: 'noah@example.com' })
    expect(user).toMatchObject({ name: 'Noah Wagner', microsoftId: `${ORG_TENANT}:object-123` })
    expect(user.passwordHash).toBeUndefined()

    const meRes = await agent.get('/api/auth/me')
    expect(meRes.status).toBe(200)
  })

  it('verknüpft bei einem persönlichen Konto ein bestehendes Konto mit gleicher E-Mail', async () => {
    await registerWithPassword()
    mockMicrosoftClaims(claimsFor(PERSONAL_TENANT, { email: undefined, preferred_username: 'noah@example.com' }))
    const agent = request.agent(app)
    const state = await startMicrosoftLogin(agent)

    const res = await callback(agent, state)

    expect(res.headers.location).toBe(`${getClientOrigin()}/`)
    expect(await User.countDocuments()).toBe(1)
    const user = await User.findOne({ email: 'noah@example.com' })
    expect(user.microsoftId).toBe(`${PERSONAL_TENANT}:object-123`)
    expect(user.passwordHash).toBeDefined()
  })

  it('verknüpft bei einem Organisationskonto NICHT automatisch', async () => {
    await registerWithPassword()
    mockMicrosoftClaims(claimsFor(ORG_TENANT))
    const agent = request.agent(app)
    const state = await startMicrosoftLogin(agent)

    const res = await callback(agent, state)

    expect(res.headers.location).toBe(`${getClientOrigin()}/login?error=microsoft_email_taken`)
    expect(res.headers['set-cookie'].join(';')).not.toMatch(/sf_token=/)
    expect(await User.countDocuments()).toBe(1)
    const user = await User.findOne({ email: 'noah@example.com' })
    expect(user.microsoftId).toBeUndefined()
  })
})
