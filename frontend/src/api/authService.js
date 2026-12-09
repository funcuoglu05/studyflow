import { request } from './client'

const AUTH_PATH = '/auth'

export async function register({ name, email, password }) {
  const data = await request(`${AUTH_PATH}/register`, {
    method: 'POST',
    body: { name, email, password },
  })
  return data.user
}

export async function login({ email, password }) {
  const data = await request(`${AUTH_PATH}/login`, {
    method: 'POST',
    body: { email, password },
  })
  return data.user
}

export function logout() {
  return request(`${AUTH_PATH}/logout`, { method: 'POST' })
}

export async function getMe() {
  const data = await request(`${AUTH_PATH}/me`)
  return data.user
}
