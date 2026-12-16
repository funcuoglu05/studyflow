export const PATHS = Object.freeze({
  HOME: '/',
  DASHBOARD: '/dashboard',
  TASKS: '/tasks',
  MODULES: '/modules',
  KANBAN: '/kanban',
  CALENDAR: '/calendar',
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
