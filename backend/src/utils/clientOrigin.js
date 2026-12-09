const DEFAULT_CLIENT_ORIGIN = 'http://localhost:5173'

export function getClientOrigin() {
  return process.env.CLIENT_ORIGIN || DEFAULT_CLIENT_ORIGIN
}
