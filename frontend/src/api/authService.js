import { BASE_URL, request } from './client'

const AUTH_PATH = '/auth'

export const INVALID_RESET_TOKEN = 'INVALID_RESET_TOKEN'

// Volle Seitennavigation: Der Server leitet zum Anbieter und nach der Anmeldung zurück.
export const OAUTH_URLS = Object.freeze({
  google: `${BASE_URL}${AUTH_PATH}/google`,
  microsoft: `${BASE_URL}${AUTH_PATH}/microsoft`,
})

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

export function requestPasswordReset(email) {
  return request(`${AUTH_PATH}/forgot-password`, { method: 'POST', body: { email } })
}

export function resetPassword({ token, password }) {
  return request(`${AUTH_PATH}/reset-password`, { method: 'POST', body: { token, password } })
}
