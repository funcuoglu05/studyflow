import { beforeAll, afterAll, afterEach } from 'vitest'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { connect, disconnect } from '../../src/db.js'
import mongoose from 'mongoose'

/** Startet pro Testdatei eine In-Memory-MongoDB und leert alle Collections nach jedem Test. */
export function useTestDb() {
  let mongo

  beforeAll(async () => {
    process.env.JWT_SECRET = 'test-secret'
    mongo = await MongoMemoryServer.create()
    await connect(mongo.getUri())
  }, 60_000)

  afterEach(async () => {
    const collections = Object.values(mongoose.connection.collections)
    await Promise.all(collections.map((collection) => collection.deleteMany({})))
  })

  afterAll(async () => {
    await disconnect()
    await mongo.stop()
  })
}
