import mongoose from 'mongoose'

let connection = null

export async function connect(uri = process.env.MONGODB_URI) {
  if (connection) return connection
  if (!uri) throw new Error('MONGODB_URI ist nicht gesetzt')
  connection = await mongoose.connect(uri)
  return connection
}

export function isConnected() {
  return mongoose.connection.readyState === 1
}

export async function disconnect() {
  if (connection) {
    await mongoose.disconnect()
    connection = null
  }
}