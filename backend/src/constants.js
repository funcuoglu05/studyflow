export const AUTH_COOKIE = 'sf_token'
export const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7 // 7 Tage
export const PASSWORD_MIN_LENGTH = 8
export const NAME_MAX_LENGTH = 60

export const OAUTH_STATE_COOKIE = 'sf_oauth_state'
export const OAUTH_STATE_TTL_SECONDS = 60 * 10 // 10 Minuten
export const OAUTH_STATE_BYTES = 32

export const PASSWORD_RESET_TOKEN_BYTES = 32
export const PASSWORD_RESET_TTL_MINUTES = 30
export const FORGOT_PASSWORD_RATE_LIMIT = Object.freeze({
  windowMs: 15 * 60 * 1000, // 15 Minuten
  limit: 5,
})

export const MODULE_LIMITS = Object.freeze({
  nameMaxLength: 80,
  codeMaxLength: 20,
  lecturerMaxLength: 80,
  creditsMin: 0,
  creditsMax: 30,
  creditsStep: 0.5,
})

export const TASK_LIMITS = Object.freeze({
  titleMaxLength: 100,
  descriptionMaxLength: 2000,
})
export const TASK_PRIORITIES = Object.freeze(['low', 'medium', 'high'])
export const TASK_STATUSES = Object.freeze(['todo', 'in_progress', 'done'])
export const DEFAULT_TASK_PRIORITY = 'medium'
export const INITIAL_TASK_STATUS = 'todo'
export const DONE_TASK_STATUS = 'done'
// Fristen sind Kalendertage; "heute" richtet sich nach dieser Zeitzone.
export const DEADLINE_TIME_ZONE = 'Europe/Berlin'
export const DASHBOARD_LIMITS = Object.freeze({
  // "Anstehend": Frist von heute bis einschließlich in so vielen Kalendertagen
  upcomingMaxDays: 7,
  nextDeadlines: 5,
})
// Arten der Benachrichtigungen; wechselt eine Aufgabe die Art, ist ihr Hinweis wieder ungelesen.
export const NOTIFICATION_KINDS = Object.freeze({ OVERDUE: 'overdue', TODAY: 'today', UPCOMING: 'upcoming' })
export const NOTIFICATION_LIMITS = Object.freeze({
  // Höchstzahl an Aufgaben-IDs je PATCH /api/notifications/read
  maxReadTaskIds: 500,
})

export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  EMAIL_TAKEN: 'EMAIL_TAKEN',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_RESET_TOKEN: 'INVALID_RESET_TOKEN',
  TOO_MANY_REQUESTS: 'TOO_MANY_REQUESTS',
  NOT_FOUND: 'NOT_FOUND',
}
// Icon für Module, wenn weder Tabelle noch Wortliste ein Fachgebiet erkennen (bewusst kein Buch).
export const NEUTRAL_MODULE_ICON = 'GraduationCap'
