export const AUTH_COOKIE = 'sf_token'
export const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7 // 7 Tage
export const PASSWORD_MIN_LENGTH = 8
export const NAME_MAX_LENGTH = 60

export const OAUTH_STATE_COOKIE = 'sf_oauth_state'
export const OAUTH_STATE_TTL_SECONDS = 60 * 10 // 10 Minuten
export const OAUTH_STATE_BYTES = 32

export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  EMAIL_TAKEN: 'EMAIL_TAKEN',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  UNAUTHORIZED: 'UNAUTHORIZED',
}