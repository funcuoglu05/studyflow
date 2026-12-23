import { DASHBOARD_LIMITS, DONE_TASK_STATUS } from '../constants.js'

// Gemeinsame Regeln für Dashboard und Benachrichtigungen, damit die Zahlen immer übereinstimmen.
const { upcomingMaxDays } = DASHBOARD_LIMITS

export const isOpen = ({ status }) => status !== DONE_TASK_STATUS
export const isOverdue = ({ daysUntilDeadline }) => daysUntilDeadline < 0
export const isDueToday = ({ daysUntilDeadline }) => daysUntilDeadline === 0
export const isUpcoming = ({ daysUntilDeadline }) => daysUntilDeadline >= 0 && daysUntilDeadline <= upcomingMaxDays
export const isLater = ({ daysUntilDeadline }) => daysUntilDeadline > upcomingMaxDays
