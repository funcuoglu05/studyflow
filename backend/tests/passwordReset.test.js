import { describe, it, expect, afterEach, vi } from 'vitest'
import request from 'supertest'
import jwt from 'jsonwebtoken'
import app from '../src/app.js'
import { User } from '../src/models/User.js'
import { hashResetToken } from '../src/services/passwordResetService.js'
import { sendPasswordResetMail } from '../src/services/mailService.js'
import { useTestDb } from './helpers/testDb.js'

vi.mock('../src/services/mailService.js', () => ({
  sendPasswordResetMail: vi.fn().mockResolvedValue(undefined),
}))
// Das Rate-Limit wird in passwordResetRateLimit.test.js geprüft; hier würde es die Tests begrenzen.
vi.mock('../src/middleware/rateLimit.js', () => ({
  forgotPasswordLimiter: (req, res, next) => next(),
}))

useTestDb()

afterEach(() => {
  vi.clearAllMocks()
})

const USER = { name: 'Lea Schmidt', email: 'lea@example.com', password: 'altes-passwort' }
const NEW_PASSWORD = 'neues-passwort'

const register = () => request(app).post('/api/auth/register').send(USER)
const forgotPassword = (email = USER.email) =>
  request(app).post('/api/auth/forgot-password').send({ email })
const resetPassword = (token, password = NEW_PASSWORD) =>
  request(app).post('/api/auth/reset-password').send({ token, password })
const login = (password) =>
  request(app).post('/api/auth/login').send({ email: USER.email, password })

/** Fordert einen Link an und liest das Token aus der (gemockten) Mail. */
async function requestResetToken() {
  await forgotPassword()
  const { resetUrl } = sendPasswordResetMail.mock.lastCall[0]
  return new URL(resetUrl).searchParams.get('token')
}

describe('POST /api/auth/forgot-password', () => {
  it('antwortet bei unbekannter E-Mail neutral und genauso wie bei einem bestehenden Konto', async () => {
    await register()

    const unknown = await forgotPassword('unbekannt@example.com')
    expect(unknown.status).toBe(200)
    expect(sendPasswordResetMail).not.toHaveBeenCalled()

    const known = await forgotPassword()
    expect(known.status).toBe(200)
    expect(known.body).toEqual(unknown.body)
    expect(sendPasswordResetMail).toHaveBeenCalledOnce()
  })

  it('speichert das Token nur als SHA-256-Hash und verschickt den Link', async () => {
    await register()
    const token = await requestResetToken()

    expect(token).toMatch(/^[0-9a-f]{64}$/)
    expect(sendPasswordResetMail.mock.lastCall[0]).toMatchObject({ to: USER.email })

    const user = await User.findOne({ email: USER.email }).lean()
    expect(user.passwordResetTokenHash).toBe(hashResetToken(token))
    expect(JSON.stringify(user)).not.toContain(token)
    expect(user.passwordResetExpiresAt.getTime()).toBeGreaterThan(Date.now())
  })

  it('macht ein älteres Token ungültig, wenn ein neues angefordert wird', async () => {
    await register()
    const oldToken = await requestResetToken()
    const newToken = await requestResetToken()

    expect((await resetPassword(oldToken)).body.error.code).toBe('INVALID_RESET_TOKEN')
    expect((await resetPassword(newToken)).status).toBe(204)
  })
})

describe('POST /api/auth/reset-password', () => {
  it('setzt mit gültigem Token das neue Passwort', async () => {
    await register()
    const token = await requestResetToken()

    const res = await resetPassword(token)

    expect(res.status).toBe(204)
    expect((await login(NEW_PASSWORD)).status).toBe(200)
    expect((await login(USER.password)).status).toBe(401)
  })

  it('lehnt ein abgelaufenes Token ab (400)', async () => {
    await register()
    const token = await requestResetToken()
    await User.updateOne({ email: USER.email }, { passwordResetExpiresAt: new Date(Date.now() - 1000) })

    const res = await resetPassword(token)

    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('INVALID_RESET_TOKEN')
    expect((await login(USER.password)).status).toBe(200)
  })

  it('lässt ein Token nur einmal zu (400 beim zweiten Mal)', async () => {
    await register()
    const token = await requestResetToken()

    expect((await resetPassword(token)).status).toBe(204)
    const second = await resetPassword(token, 'noch-ein-passwort')

    expect(second.status).toBe(400)
    expect(second.body.error.code).toBe('INVALID_RESET_TOKEN')
  })

  it('lehnt ein unbekanntes Token ab (400)', async () => {
    const res = await resetPassword('a'.repeat(64))

    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('INVALID_RESET_TOKEN')
  })

  it('meldet ein zu kurzes Passwort als Validierungsfehler', async () => {
    const res = await resetPassword('a'.repeat(64), 'kurz')

    expect(res.status).toBe(400)
    expect(res.body.error.fields).toHaveProperty('password')
  })

  it('beendet Sitzungen, die vor dem Zurücksetzen begonnen haben', async () => {
    const { body } = await register()
    // Sitzung aus der Vergangenheit (iat hat nur Sekundengenauigkeit)
    const issuedAt = Math.floor(Date.now() / 1000) - 60
    const oldSession = jwt.sign({ sub: body.user.id, iat: issuedAt }, process.env.JWT_SECRET)
    const meWith = (token) => request(app).get('/api/auth/me').set('Cookie', `sf_token=${token}`)
    expect((await meWith(oldSession)).status).toBe(200)

    await resetPassword(await requestResetToken())

    expect((await meWith(oldSession)).status).toBe(401)
    const newLogin = await login(NEW_PASSWORD)
    const newSession = newLogin.headers['set-cookie'][0].match(/sf_token=([^;]+)/)[1]
    expect((await meWith(newSession)).status).toBe(200)
  })
})
