export const BASE_URL = '/api'
const NETWORK_ERROR_MESSAGE = 'Der Server ist nicht erreichbar. Bitte versuche es später erneut.'
const UNKNOWN_ERROR_MESSAGE = 'Ein unerwarteter Fehler ist aufgetreten.'

export class ApiError extends Error {
  constructor({ status, code, message, fields }) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fields = fields
  }
}

async function parseJson(response) {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export async function request(path, { method = 'GET', body } = {}) {
  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError({ status: 0, code: 'NETWORK_ERROR', message: NETWORK_ERROR_MESSAGE })
  }

  const data = await parseJson(response)
  if (response.ok) return data

  const error = data?.error ?? {}
  throw new ApiError({
    status: response.status,
    code: error.code ?? 'UNKNOWN_ERROR',
    message: error.message ?? UNKNOWN_ERROR_MESSAGE,
    fields: error.fields,
  })
}
