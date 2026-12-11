import { describe, it, expect, vi } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import { FORGOT_PASSWORD_RATE_LIMIT } from '../src/constants.js'
import { useTestDb } from './helpers/testDb.js'

vi.mock('../src/services/mailService.js', () => ({
  sendPasswordResetMail: vi.fn().mockResolvedValue(undefined),
}))

// Eigene Datei, damit der Zähler des Limiters nicht mit anderen Tests geteilt wird.
useTestDb()

describe('Rate-Limit für POST /api/auth/forgot-password', () => {
  it(`erlaubt ${FORGOT_PASSWORD_RATE_LIMIT.limit} Anfragen und antwortet danach mit 429`, async () => {
    const send = () => request(app).post('/api/auth/forgot-password').send({ email: 'lea@example.com' })

    for (let i = 0; i < FORGOT_PASSWORD_RATE_LIMIT.limit; i++) {
      expect((await send()).status).toBe(200)
    }
    const blocked = await send()

    expect(blocked.status).toBe(429)
    expect(blocked.body.error.code).toBe('TOO_MANY_REQUESTS')
  })
})
