import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest'
import request from 'supertest'
import { MongoMemoryServer } from 'mongodb-memory-server'
import app from '../src/app.js'
import { connect, disconnect } from '../src/db.js'
import { User } from '../src/models/User.js'
import { getClientOrigin } from '../src/utils/clientOrigin.js'

const google = vi.hoisted(() => ({
  getToken: vi.fn(),
  verifyIdToken: vi.fn(),
}))

// Nur Token-Tausch und Token-Prüfung werden ersetzt; die URL-Erzeugung bleibt echt (kein Netzwerk).
vi.mock('google-auth-library', async (importOriginal) => {
  const actual = await importOriginal()
  class MockOAuth2Client extends actual.OAuth2Client {
    getToken(code) {
      return google.getToken(code)
    }
    verifyIdToken(options) {
      return google.verifyIdToken(options)
    }
  }
  return { ...actual, OAuth2Client: MockOAuth2Client }
})

const GOOGLE_PROFILE = {
  sub: 'google-123',
  email: 'mia@example.com',
  email_verified: true,
  name: 'Mia Becker',
}

let mongo

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret'
  process.env.GOOGLE_CLIENT_ID = 'test-client-id'
  process.env.GOOGLE_CLIENT_SECRET = 'test-client-secret'
  mongo = await MongoMemoryServer.create()
  await connect(mongo.getUri())
}, 60_000)

afterEach(async () => {
  await User.deleteMany({})
  vi.clearAllMocks()
})

afterAll(async () => {
  await disconnect()
  await mongo.stop()
})

function mockGoogleProfile(profile = GOOGLE_PROFILE) {
  google.getToken.mockResolvedValue({ tokens: { id_token: 'fake-id-token' } })
  google.verifyIdToken.mockResolvedValue({ getPayload: () => profile })
}

/** Startet den Flow mit einem Agenten (state-Cookie) und liefert den state aus der Google-URL. */
async function startGoogleLogin(agent) {
  const res = await agent.get('/api/auth/google')
  return new URL(res.headers.location).searchParams.get('state')
}

const callback = (agent, state) =>
  agent.get('/api/auth/google/callback').query({ code: 'auth-code', state })

const loginErrorUrl = () => `${getClientOrigin()}/login?error=google`

describe('GET /api/auth/google', () => {
  it('leitet zu Google weiter und setzt das state-Cookie', async () => {
    const res = await request(app).get('/api/auth/google')

    expect(res.status).toBe(302)
    const location = new URL(res.headers.location)
    expect(location.hostname).toBe('accounts.google.com')
    expect(location.searchParams.get('scope')).toBe('openid email profile')
    expect(location.searchParams.get('prompt')).toBe('select_account')
    expect(location.searchParams.get('redirect_uri')).toBe(
      `${getClientOrigin()}/api/auth/google/callback`
    )

    const state = location.searchParams.get('state')
    expect(state).toMatch(/^[0-9a-f]{64}$/)
    expect(res.headers['set-cookie'][0]).toMatch(new RegExp(`sf_oauth_state=${state}.+HttpOnly`))
  })
})

describe('GET /api/auth/google/callback', () => {
  it('leitet bei falschem state auf die Login-Seite mit Fehler weiter', async () => {
    mockGoogleProfile()
    const agent = request.agent(app)
    await startGoogleLogin(agent)

    const res = await callback(agent, 'falscher-state')

    expect(res.status).toBe(302)
    expect(res.headers.location).toBe(loginErrorUrl())
    expect(google.getToken).not.toHaveBeenCalled()
    expect(await User.countDocuments()).toBe(0)
  })

  it('leitet bei Abbruch durch den Nutzer auf die Login-Seite mit Fehler weiter', async () => {
    const agent = request.agent(app)
    const state = await startGoogleLogin(agent)

    const res = await agent.get('/api/auth/google/callback').query({ error: 'access_denied', state })

    expect(res.headers.location).toBe(loginErrorUrl())
  })

  it('lehnt eine nicht bestätigte E-Mail-Adresse ab', async () => {
    mockGoogleProfile({ ...GOOGLE_PROFILE, email_verified: false })
    const agent = request.agent(app)
    const state = await startGoogleLogin(agent)

    const res = await callback(agent, state)

    expect(res.headers.location).toBe(loginErrorUrl())
    expect(await User.countDocuments()).toBe(0)
  })

  it('legt bei Erfolg einen neuen Nutzer an, startet die Sitzung und leitet auf / weiter', async () => {
    mockGoogleProfile()
    const agent = request.agent(app)
    const state = await startGoogleLogin(agent)

    const res = await callback(agent, state)

    expect(res.status).toBe(302)
    expect(res.headers.location).toBe(`${getClientOrigin()}/`)
    expect(res.headers['set-cookie'].join(';')).toMatch(/sf_token=.+HttpOnly/)
    expect(google.verifyIdToken).toHaveBeenCalledWith(
      expect.objectContaining({ audience: 'test-client-id' })
    )

    const user = await User.findOne({ email: GOOGLE_PROFILE.email })
    expect(user).toMatchObject({ name: 'Mia Becker', googleId: 'google-123' })
    expect(user.passwordHash).toBeUndefined()

    const meRes = await agent.get('/api/auth/me')
    expect(meRes.status).toBe(200)
    expect(meRes.body.user.email).toBe(GOOGLE_PROFILE.email)
  })

  it('verknüpft ein bestehendes Konto mit gleicher E-Mail statt es zu duplizieren', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Mia', email: 'MIA@example.com', password: 'sicheres-passwort' })
    mockGoogleProfile()
    const agent = request.agent(app)
    const state = await startGoogleLogin(agent)

    const res = await callback(agent, state)

    expect(res.headers.location).toBe(`${getClientOrigin()}/`)
    expect(await User.countDocuments()).toBe(1)
    const user = await User.findOne({ email: GOOGLE_PROFILE.email })
    expect(user.googleId).toBe('google-123')
    expect(user.passwordHash).toBeDefined()
  })
})

describe('Passwort-Login für reine Google-Konten', () => {
  it('meldet INVALID_CREDENTIALS ohne Hinweis auf Google', async () => {
    await User.create({ name: 'Mia', email: 'mia@example.com', googleId: 'google-123' })

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'mia@example.com', password: 'irgendein-passwort' })

    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS')
    expect(res.body.error.message).not.toMatch(/google/i)
  })
})

describe('User-Modell', () => {
  it('verlangt ein Passwort oder eine Google-ID', async () => {
    await expect(User.create({ name: 'Ohne', email: 'ohne@example.com' })).rejects.toThrow(
      /passwordHash/
    )
  })
})
