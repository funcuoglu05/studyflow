import { DASHBOARD_LIMITS, DEADLINE_TIME_ZONE } from '../constants.js'
import { todayIn, weekDays } from '../utils/calendarDate.js'
import { isLater, isOpen, isOverdue, isUpcoming } from './deadlineRules.js'
import { listTasks } from './taskService.js'
import { sortByUrgency } from './urgencyService.js'

const { nextDeadlines: nextDeadlinesLimit } = DASHBOARD_LIMITS

/** Montag bis Sonntag der aktuellen Woche (Europe/Berlin) mit der Anzahl offener Aufgaben je Tag. */
function weekOverview(openTasks) {
  return weekDays(todayIn(DEADLINE_TIME_ZONE)).map((date) => ({
    date,
    count: openTasks.filter((task) => task.deadline === date).length,
  }))
}

/**
 * Übersicht der eigenen Aufgaben. Die Tage bis zur Frist und die Dringlichkeit liefert taskService
 * (Kalendertage in Europe/Berlin); erledigte Aufgaben zählen nur in counts.done.
 */
export async function getDashboard(userId) {
  const tasks = await listTasks(userId)
  const openTasks = tasks.filter(isOpen)
  const overdue = openTasks.filter(isOverdue)
  const upcoming = openTasks.filter(isUpcoming)

  return {
    counts: {
      overdue: overdue.length,
      upcoming: upcoming.length,
      open: openTasks.length,
      done: tasks.length - openTasks.length,
    },
    overdue,
    upcoming,
    open: openTasks.filter(isLater),
    nextDeadlines: sortByUrgency(openTasks).slice(0, nextDeadlinesLimit),
    week: weekOverview(openTasks),
  }
}
