import { todayAsCalendarDate } from './calendarDate'

// Gleiche Grenzen und Werte wie im Backend (TASK_LIMITS, TASK_PRIORITIES).
export const TASK_LIMITS = Object.freeze({ titleMaxLength: 100, descriptionMaxLength: 2000 })
export const TASK_PRIORITIES = Object.freeze(['low', 'medium', 'high'])
export const DEFAULT_TASK_PRIORITY = 'medium'

const { titleMaxLength, descriptionMaxLength } = TASK_LIMITS
const CALENDAR_DATE = /^\d{4}-\d{2}-\d{2}$/

const MESSAGES = Object.freeze({
  titleRequired: 'Bitte einen Titel eingeben.',
  titleTooLong: `Der Titel darf höchstens ${titleMaxLength} Zeichen lang sein.`,
  moduleRequired: 'Bitte ein Modul wählen.',
  deadlineRequired: 'Bitte eine Abgabefrist wählen.',
  deadlineInvalid: 'Bitte ein gültiges Datum wählen.',
  priorityInvalid: 'Bitte eine gültige Priorität wählen.',
  descriptionTooLong: `Die Beschreibung darf höchstens ${descriptionMaxLength} Zeichen lang sein.`,
})

function validateTitle(title) {
  const trimmed = title.trim()
  if (!trimmed) return MESSAGES.titleRequired
  return trimmed.length > titleMaxLength ? MESSAGES.titleTooLong : null
}

function validateDeadline(deadline) {
  if (!deadline) return MESSAGES.deadlineRequired
  return CALENDAR_DATE.test(deadline) ? null : MESSAGES.deadlineInvalid
}

/** Prüft die Formularwerte und liefert { feld: meldung } für fehlerhafte Felder. */
export function validateTask({ title, moduleId, deadline, priority, description }) {
  const checks = {
    title: validateTitle(title),
    moduleId: moduleId ? null : MESSAGES.moduleRequired,
    deadline: validateDeadline(deadline),
    priority: TASK_PRIORITIES.includes(priority) ? null : MESSAGES.priorityInvalid,
    description: description.trim().length > descriptionMaxLength ? MESSAGES.descriptionTooLong : null,
  }
  return Object.fromEntries(Object.entries(checks).filter(([, message]) => message))
}

/** Bearbeiten: Modul der Aufgabe (gelöschtes Modul -> leere Auswahl); Anlegen: das vorausgewählte Modul. */
function initialModuleId(task, defaultModuleId) {
  if (!task) return defaultModuleId
  return task.module ? task.moduleId : ''
}

/** Aufgabe aus der API -> Formularwerte; ohne Aufgabe ein leeres Formular (optional mit vorausgewähltem Modul). */
export function toTaskFormValues(task, defaultModuleId = '') {
  return {
    title: task?.title ?? '',
    moduleId: initialModuleId(task, defaultModuleId),
    deadline: task?.deadline ?? '',
    priority: task?.priority ?? DEFAULT_TASK_PRIORITY,
    description: task?.description ?? '',
  }
}

/** Formularwerte -> API-Body. */
export function toTaskPayload({ title, moduleId, deadline, priority, description }) {
  return { title: title.trim(), moduleId, deadline, priority, description: description.trim() }
}

/**
 * Vor dem Speichern nachfragen, wenn die Frist in der Vergangenheit liegt.
 * Beim Bearbeiten nur, wenn die Frist geändert wurde – sonst bei jeder überfälligen Aufgabe.
 */
export function needsPastDeadlineConfirm(values, task, today = todayAsCalendarDate()) {
  if (Object.keys(validateTask(values)).length > 0) return false
  if (task && values.deadline === task.deadline) return false
  return values.deadline < today
}
