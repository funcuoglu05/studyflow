import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import mongoose from 'mongoose'
import request from 'supertest'
import app from '../src/app.js'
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
// Dienstag, 15.12.2026, 23:30 UTC = Mittwoch, 16.12.2026, 00:30 Uhr in Berlin: "heute" ist der 16.12.
const NOW = new Date('2026-12-15T23:30:00Z')
const TODAY = '2026-12-16'
const YESTERDAY = '2026-12-15'
const TOMORROW = '2026-12-17'
const IN_7_DAYS = '2026-12-23'
const IN_8_DAYS = '2026-12-24'
const ONE_DAY_MS = 24 * 60 * 60 * 1000

async function signedInAgent(user) {
  const agent = request.agent(app)
  await agent.post('/api/auth/register').send(user)
  return agent
}

async function createModule(agent, name = 'Analysis') {
  const { body } = await agent.post('/api/modules').send({ name })
  return body.module
}

async function createTask(agent, moduleId, title, deadline) {
  const { body } = await agent.post('/api/tasks').send({ title, moduleId, deadline })
  return body.task
}

const getNotifications = (agent) => agent.get('/api/notifications')
const markRead = (agent, taskIds) => agent.patch('/api/notifications/read').send(taskIds ? { taskIds } : {})
const titles = ({ notifications }) => notifications.map(({ task }) => task.title)
const readById = ({ notifications }) => Object.fromEntries(notifications.map(({ task, read }) => [task.title, read]))

let lea
let analysis
const leaTask = (title, deadline) => createTask(lea, analysis.id, title, deadline)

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

describe('GET /api/notifications', () => {
  it('ohne Anmeldung -> 401', async () => {
    const res = await request(app).get('/api/notifications')

    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('UNAUTHORIZED')
  })

  it('liefert ohne Aufgaben eine leere Liste', async () => {
    const res = await getNotifications(lea)

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ notifications: [], unreadCount: 0 })
  })

  it('zeigt eine Aufgabe mit Frist morgen ungelesen mit Aufgabe, Modul, Frist und Tagen', async () => {
    const task = await leaTask('Übungsblatt', TOMORROW)

    const { body } = await getNotifications(lea)

    expect(body.unreadCount).toBe(1)
    expect(body.notifications).toEqual([
      {
        id: task.id,
        kind: 'upcoming',
        read: false,
        task: expect.objectContaining({
          id: task.id,
          title: 'Übungsblatt',
          deadline: TOMORROW,
          daysUntilDeadline: 1,
          module: { id: analysis.id, name: 'Analysis', code: null },
        }),
      },
    ])
  })

  it('Grenzen: überfällig, heute und in 7 Tagen sind dabei, in 8 Tagen nicht; älteste Frist zuerst', async () => {
    await leaTask('In 8 Tagen', IN_8_DAYS)
    await leaTask('In 7 Tagen', IN_7_DAYS)
    await leaTask('Heute', TODAY)
    await leaTask('Gestern', YESTERDAY)

    const { body } = await getNotifications(lea)

    expect(titles(body)).toEqual(['Gestern', 'Heute', 'In 7 Tagen'])
    expect(body.notifications.map(({ kind }) => kind)).toEqual(['overdue', 'today', 'upcoming'])
    expect(body.unreadCount).toBe(3)
  })

  it('erledigte und gelöschte Aufgaben sind nicht dabei', async () => {
    const done = await leaTask('Erledigt', TODAY)
    const deleted = await leaTask('Gelöscht', TOMORROW)
    await leaTask('Offen', TOMORROW)
    await lea.patch(`/api/tasks/${done.id}/status`).send({ status: 'done' })
    await lea.delete(`/api/tasks/${deleted.id}`)

    const { body } = await getNotifications(lea)

    expect(titles(body)).toEqual(['Offen'])
    expect(body.unreadCount).toBe(1)
  })

  it('stimmt mit "Überfällig" plus "Anstehend" im Dashboard überein', async () => {
    await leaTask('Gestern', YESTERDAY)
    await leaTask('Heute', TODAY)
    await leaTask('Morgen', TOMORROW)
    await leaTask('In 8 Tagen', IN_8_DAYS)
    const done = await leaTask('Erledigt', TOMORROW)
    await lea.patch(`/api/tasks/${done.id}/status`).send({ status: 'done' })

    const [{ body: notifications }, { body: dashboard }] = await Promise.all([
      getNotifications(lea),
      lea.get('/api/dashboard'),
    ])

    expect(notifications.notifications).toHaveLength(dashboard.counts.overdue + dashboard.counts.upcoming)
    expect(new Set(titles(notifications))).toEqual(
      new Set([...dashboard.overdue, ...dashboard.upcoming].map(({ title }) => title)),
    )
  })

  it('zeigt keine fremden Aufgaben', async () => {
    const ben = await signedInAgent(BEN)
    const bensModule = await createModule(ben, 'Physik')
    await createTask(ben, bensModule.id, 'Bens Aufgabe', TOMORROW)

    const { body } = await getNotifications(lea)

    expect(body).toEqual({ notifications: [], unreadCount: 0 })
  })

  it('gibt den Gelesen-Stand in den Aufgaben-Antworten nicht aus', async () => {
    const task = await leaTask('Übungsblatt', TOMORROW)
    await markRead(lea, [task.id])

    const [{ body: list }, { body: dashboard }, { body: notifications }] = await Promise.all([
      lea.get('/api/tasks'),
      lea.get('/api/dashboard'),
      getNotifications(lea),
    ])

    expect(list.tasks[0]).not.toHaveProperty('notificationRead')
    expect(dashboard.upcoming[0]).not.toHaveProperty('notificationRead')
    expect(notifications.notifications[0].task).not.toHaveProperty('notificationRead')
  })
})

describe('PATCH /api/notifications/read', () => {
  it('ohne Anmeldung -> 401', async () => {
    const res = await request(app).patch('/api/notifications/read').send({})

    expect(res.status).toBe(401)
  })

  it('markiert die übergebenen Aufgaben und liefert die neue Liste samt Anzahl', async () => {
    const first = await leaTask('Erste', TOMORROW)
    await leaTask('Zweite', TODAY)

    const res = await markRead(lea, [first.id])

    expect(res.status).toBe(200)
    expect(readById(res.body)).toEqual({ Zweite: false, Erste: true })
    expect(res.body.unreadCount).toBe(1)
  })

  it('bleibt nach dem Markieren gelesen', async () => {
    const task = await leaTask('Übungsblatt', TOMORROW)
    await markRead(lea, [task.id])

    const { body } = await getNotifications(lea)

    expect(body.notifications[0].read).toBe(true)
    expect(body.unreadCount).toBe(0)
  })

  it('ohne IDs markiert es alle', async () => {
    await leaTask('Gestern', YESTERDAY)
    await leaTask('Morgen', TOMORROW)

    const { body } = await markRead(lea)

    expect(body.notifications.every(({ read }) => read)).toBe(true)
    expect(body.unreadCount).toBe(0)
  })

  it('eine neue Frist macht den Hinweis wieder ungelesen', async () => {
    const task = await leaTask('Übungsblatt', IN_7_DAYS)
    await markRead(lea, [task.id])

    await lea.put(`/api/tasks/${task.id}`).send({ deadline: TOMORROW })
    const { body } = await getNotifications(lea)

    expect(body.notifications[0].read).toBe(false)
    expect(body.unreadCount).toBe(1)
  })

  it('eine neue Art (anstehend -> heute -> überfällig) macht den Hinweis wieder ungelesen', async () => {
    const task = await leaTask('Übungsblatt', TOMORROW)
    await markRead(lea, [task.id])

    vi.setSystemTime(new Date(NOW.getTime() + ONE_DAY_MS))
    const today = await getNotifications(lea)
    expect(today.body.notifications[0]).toMatchObject({ kind: 'today', read: false })

    await markRead(lea, [task.id])
    vi.setSystemTime(new Date(NOW.getTime() + 2 * ONE_DAY_MS))
    const overdue = await getNotifications(lea)
    expect(overdue.body.notifications[0]).toMatchObject({ kind: 'overdue', read: false })
  })

  it('ändert sonst nichts an der Aufgabe, auch updatedAt nicht', async () => {
    const task = await leaTask('Übungsblatt', TOMORROW)
    const before = await Task.findById(task.id).lean()

    vi.setSystemTime(new Date(NOW.getTime() + 60_000))
    await markRead(lea, [task.id])
    const after = await Task.findById(task.id).lean()

    const { notificationRead, ...unchanged } = after
    expect(unchanged).toEqual(before)
    expect(notificationRead).toEqual({ kind: 'upcoming', deadline: new Date(`${TOMORROW}T00:00:00.000Z`) })
  })

  it('ältere Aufgaben ohne Gelesen-Stand gelten als ungelesen', async () => {
    const task = await leaTask('Übungsblatt', TOMORROW)
    await Task.collection.updateOne({ _id: new mongoose.Types.ObjectId(task.id) }, { $unset: { notificationRead: '' } })

    const { body } = await getNotifications(lea)

    expect(body.notifications[0].read).toBe(false)
  })

  it('fremde Aufgaben lassen sich nicht markieren', async () => {
    const ben = await signedInAgent(BEN)
    const bensModule = await createModule(ben, 'Physik')
    const bensTask = await createTask(ben, bensModule.id, 'Bens Aufgabe', TOMORROW)

    const res = await markRead(lea, [bensTask.id])
    await markRead(lea) // "alle" betrifft nur eigene Aufgaben
    const { body } = await getNotifications(ben)

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ notifications: [], unreadCount: 0 })
    expect(body.notifications[0].read).toBe(false)
    expect(await Task.findById(bensTask.id).lean()).not.toHaveProperty('notificationRead')
  })

  it.each([
    ['keine Liste', { taskIds: 'abc' }],
    ['leere Liste', { taskIds: [] }],
    ['ungültige ID', { taskIds: ['keine-id'] }],
    ['Zahl statt ID', { taskIds: [42] }],
  ])('%s -> 400', async (_, body) => {
    const res = await lea.patch('/api/notifications/read').send(body)

    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('VALIDATION_ERROR')
    expect(res.body.error.fields).toHaveProperty('taskIds')
  })
})
