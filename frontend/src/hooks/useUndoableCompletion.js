import { useRef, useState } from 'react'
import { DONE_STATUS } from '../utils/taskDisplay'

/** Phasen der Abhak-Animation einer Zeile in dieser Reihenfolge. */
export const COMPLETION_PHASES = Object.freeze({ CHECKED: 'checked', LEAVING: 'leaving', COLLAPSING: 'collapsing' })
// Dauer je Phase in ms; die CSS-Übergänge der Zeile (NextDeadlineRow) sind darauf abgestimmt.
export const COMPLETION_TIMING = Object.freeze({ checkedMs: 240, leavingMs: 250, collapsingMs: 260 })

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const prefersReducedMotion = () => window.matchMedia?.(REDUCED_MOTION_QUERY)?.matches ?? false
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Erledigen mit Animation und "Rückgängig"; gelöschte Aufgaben verlassen die Liste mit derselben Animation
 * (`removeDeleted`, ohne Häkchen und ohne Meldung). Das Speichern startet sofort; die Daten der Seite (`refresh`)
 * werden erst nach dem Ende der Animation ausgetauscht, damit die Zeile nicht vorzeitig verschwindet.
 * Schlägt das Speichern fehl, kehrt die Zeile sofort in den Ausgangszustand zurück.
 * `saveStatus(id, status)` speichert ohne zu aktualisieren, `refresh()` lädt alle Bereiche neu.
 */
export function useUndoableCompletion({ saveStatus, refresh }) {
  // null | { task, previousStatus } – für die Meldung "Aufgabe erledigt"
  const [completed, setCompleted] = useState(null)
  // null | { taskId, phase, deleting }
  const [animation, setAnimation] = useState(null)
  const [pendingTaskId, setPendingTaskId] = useState(null)
  const [error, setError] = useState(null)
  const busy = useRef(false) // verhindert doppeltes Speichern, auch vor dem nächsten Rendern

  async function animate(taskId, run, deleting = false) {
    const steps = [
      [COMPLETION_PHASES.CHECKED, COMPLETION_TIMING.checkedMs],
      [COMPLETION_PHASES.LEAVING, COMPLETION_TIMING.leavingMs],
      [COMPLETION_PHASES.COLLAPSING, COMPLETION_TIMING.collapsingMs],
    ]
    for (const [phase, duration] of steps) {
      if (run.cancelled) return
      setAnimation({ taskId, phase, deleting })
      await wait(duration)
    }
  }

  async function run(taskId, action) {
    if (busy.current) return
    busy.current = true
    const current = { cancelled: false }
    setPendingTaskId(taskId)
    setError(null)
    try {
      await action(current)
    } catch (actionError) {
      setError(actionError.message)
    } finally {
      current.cancelled = true
      setAnimation(null)
      setPendingTaskId(null)
      busy.current = false
    }
  }

  const complete = (task) =>
    run(task.id, async (current) => {
      const saving = saveStatus(task.id, DONE_STATUS)
      const animating = prefersReducedMotion() ? Promise.resolve() : animate(task.id, current)
      // Fehler beim Speichern brechen die Animation sofort ab (Zeile kommt zurück).
      saving.catch(() => {
        current.cancelled = true
        setAnimation(null)
      })
      await Promise.all([saving, animating])
      await refresh()
      setCompleted({ task, previousStatus: task.status })
    })

  // Nach erfolgreichem Löschen: Animation abspielen, erst danach alle Bereiche neu laden.
  const removeDeleted = (task) =>
    run(task.id, async (current) => {
      if (!prefersReducedMotion()) await animate(task.id, current, true)
      await refresh()
    })

  const undo = () =>
    completed &&
    run(completed.task.id, async () => {
      await saveStatus(completed.task.id, completed.previousStatus)
      await refresh()
      setCompleted(null)
    })

  return { completed, animation, pendingTaskId, error, complete, removeDeleted, undo, dismiss: () => setCompleted(null) }
}
