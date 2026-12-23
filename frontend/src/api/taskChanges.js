// Meldet erfolgreiche Änderungen an Aufgaben, damit abhängige Anzeigen (Benachrichtigungen) neu laden.
const listeners = new Set()

/** Ruft `listener` nach jeder Änderung auf; gibt die Abmeldung zurück. */
export function onTasksChanged(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function notifyTasksChanged() {
  listeners.forEach((listener) => listener())
}

/** Führt `action` aus und meldet danach die Änderung; das Ergebnis bleibt unverändert. */
export async function withTasksChanged(action) {
  const result = await action()
  notifyTasksChanged()
  return result
}
