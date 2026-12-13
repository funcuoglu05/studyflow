import { request } from './client'

const MODULES_PATH = '/modules'
const modulePath = (id) => `${MODULES_PATH}/${encodeURIComponent(id)}`

export async function listModules() {
  const data = await request(MODULES_PATH)
  return data.modules
}

export async function createModule(payload) {
  const data = await request(MODULES_PATH, { method: 'POST', body: payload })
  return data.module
}

export async function updateModule(id, payload) {
  const data = await request(modulePath(id), { method: 'PATCH', body: payload })
  return data.module
}

export function deleteModule(id) {
  return request(modulePath(id), { method: 'DELETE' })
}
