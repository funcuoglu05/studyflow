import { beforeAll, afterAll, afterEach } from 'vitest'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { connect, disconnect } from '../../src/db.js'
import { User } from '../../src/models/User.js'

/** Startet pro Testdatei eine In-Memory-MongoDB und leert die Nutzer nach jedem Test. */
export function useTestDb() {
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
}
