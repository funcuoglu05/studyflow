import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'

describe('GET /api/health', () => {
  it('antwortet mit Status 200 und ok', async () => {
    const res = await request(app).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('ok')
  })
})

describe('Unbekannte Adresse', () => {
  it('antwortet mit 404 im einheitlichen Fehlerformat', async () => {
    const res = await request(app).get('/api/gibt-es-nicht')
    expect(res.status).toBe(404)
    expect(res.body.error.code).toBe('NOT_FOUND')
  })
})