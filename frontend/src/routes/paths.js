export const PATHS = Object.freeze({
  HOME: '/',
  DASHBOARD: '/dashboard',
  TASKS: '/tasks',
  MODULES: '/modules',
  KANBAN: '/kanban',
  CALENDAR: '/calendar',
  STATISTICS: '/statistics',
  NOTIFICATIONS: '/notifications',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  FORGOT_PASSWORD_SENT: '/forgot-password/sent',
  RESET_PASSWORD: '/reset-password',
  RESET_PASSWORD_SUCCESS: '/reset-password/success',
})

// Aufgabenübersicht eines Moduls: /tasks?modul=<id>
export const TASKS_MODULE_PARAM = 'modul'

export const moduleTasksPath = (moduleId) =>
  `${PATHS.TASKS}?${new URLSearchParams({ [TASKS_MODULE_PARAM]: moduleId })}`

// Gefilterte Aufgabenübersicht (Kacheln des Dashboards): /tasks?ansicht=<wert>
export const TASKS_VIEW_PARAM = 'ansicht'
export const TASK_VIEWS = Object.freeze({
  OVERDUE: 'ueberfaellig',
  UPCOMING: 'anstehend',
  OPEN: 'offen',
})

export const taskViewPath = (view) => `${PATHS.TASKS}?${new URLSearchParams({ [TASKS_VIEW_PARAM]: view })}`

// Kalender an einem Tag (Tage der Karte "Diese Woche"): /calendar?datum=YYYY-MM-DD
export const CALENDAR_DATE_PARAM = 'datum'

export const calendarDayPath = (date) => `${PATHS.CALENDAR}?${new URLSearchParams({ [CALENDAR_DATE_PARAM]: date })}`
