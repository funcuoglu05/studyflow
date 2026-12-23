// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { COMPLETION_PHASES, COMPLETION_TIMING, useUndoableCompletion } from './useUndoableCompletion'

const { CHECKED, LEAVING, COLLAPSING } = COMPLETION_PHASES
const { checkedMs, leavingMs, collapsingMs } = COMPLETION_TIMING
const TASK = { id: 't1', title: 'Übungsblatt 2', status: 'in_progress' }

/** Steuerbares Promise: Speichern erst auflösen oder ablehnen, wenn der Test es will. */
function deferred() {
  let resolve
  let reject
  const promise = new Promise((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

function setup({ save = vi.fn(async () => ({})), refresh = vi.fn(async () => {}) } = {}) {
  const hook = renderHook(() => useUndoableCompletion({ saveStatus: save, refresh }))
  return { hook, save, refresh, state: () => hook.result.current }
}

const advance = (ms) => act(() => vi.advanceTimersByTimeAsync(ms))
const reducedMotion = (matches) =>
  vi.stubGlobal('matchMedia', (query) => ({ matches, media: query, addEventListener() {}, removeEventListener() {} }))

describe('useUndoableCompletion', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('speichert sofort und durchläuft abgehakt -> gleiten -> zusammenklappen, erst danach aktualisieren', async () => {
    const { save, refresh, state } = setup()

    act(() => {
      state().complete(TASK)
    })
    expect(save).toHaveBeenCalledWith('t1', 'done')
    expect(state().animation).toEqual({ taskId: 't1', phase: CHECKED, deleting: false })

    await advance(checkedMs - 1)
    expect(state().animation.phase).toBe(CHECKED)
    await advance(1)
    expect(state().animation.phase).toBe(LEAVING)
    await advance(leavingMs)
    expect(state().animation.phase).toBe(COLLAPSING)
    expect(refresh).not.toHaveBeenCalled() // Speichern ist längst fertig, die Daten bleiben trotzdem
    expect(state().completed).toBeNull()

    await advance(collapsingMs)
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(state().animation).toBeNull()
    expect(state().completed).toEqual({ task: TASK, previousStatus: 'in_progress' })
  })

  it('spielt nach dem Löschen dieselbe Animation ohne Häkchen ab und lädt erst danach neu', async () => {
    const { save, refresh, state } = setup()

    let done
    act(() => {
      done = state().removeDeleted(TASK)
    })
    expect(state().animation).toEqual({ taskId: 't1', phase: CHECKED, deleting: true })
    expect(state().pendingTaskId).toBe('t1')
    await advance(checkedMs)
    expect(state().animation).toEqual({ taskId: 't1', phase: LEAVING, deleting: true })
    await advance(leavingMs)
    expect(state().animation.phase).toBe(COLLAPSING)
    expect(refresh).not.toHaveBeenCalled()

    await advance(collapsingMs)
    await act(() => done)
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(state().animation).toBeNull()
    expect(state().completed).toBeNull() // keine Meldung "Aufgabe erledigt", kein Rückgängig
    expect(save).not.toHaveBeenCalled()
  })

  it('verhindert während der Lösch-Animation ein zweites Abspielen oder Abhaken', async () => {
    const { save, refresh, state } = setup()

    act(() => {
      state().removeDeleted(TASK)
    })
    act(() => {
      state().removeDeleted(TASK)
      state().complete(TASK)
    })
    await advance(checkedMs + leavingMs + collapsingMs)
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(save).not.toHaveBeenCalled()
  })

  it('lädt nach dem Löschen bei prefers-reduced-motion sofort neu, ohne Animation', async () => {
    reducedMotion(true)
    const { refresh, state } = setup()

    await act(() => state().removeDeleted(TASK))
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(state().animation).toBeNull()
  })

  it('wartet nach der Animation auf ein langsames Speichern, bevor es aktualisiert', async () => {
    const saving = deferred()
    const { refresh, state } = setup({ save: vi.fn(() => saving.promise) })

    act(() => {
      state().complete(TASK)
    })
    await advance(checkedMs + leavingMs + collapsingMs + 500)
    expect(refresh).not.toHaveBeenCalled()
    expect(state().animation.phase).toBe(COLLAPSING)

    await act(async () => saving.resolve({}))
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(state().completed).not.toBeNull()
  })

  it('holt die Zeile bei einem Fehler sofort zurück und meldet ihn', async () => {
    const saving = deferred()
    const { refresh, state } = setup({ save: vi.fn(() => saving.promise) })

    act(() => {
      state().complete(TASK)
    })
    await advance(checkedMs + 10)
    expect(state().animation.phase).toBe(LEAVING)

    await act(async () => saving.reject(new Error('Der Server ist nicht erreichbar.')))
    expect(state().animation).toBeNull()
    expect(state().error).toBe('Der Server ist nicht erreichbar.')
    expect(state().pendingTaskId).toBeNull()

    await advance(leavingMs + collapsingMs)
    expect(state().animation).toBeNull() // die Animation läuft nicht weiter
    expect(refresh).not.toHaveBeenCalled()
    expect(state().completed).toBeNull()
  })

  it('speichert bei doppeltem Klick nur einmal', async () => {
    const { save, state } = setup()

    act(() => {
      state().complete(TASK)
      state().complete(TASK)
    })
    await advance(checkedMs)
    act(() => {
      state().complete(TASK)
    })

    expect(save).toHaveBeenCalledTimes(1)
  })

  it('ohne Bewegung (prefers-reduced-motion): keine Animation, direkt aktualisieren', async () => {
    reducedMotion(true)
    const { refresh, state } = setup()

    await act(async () => {
      await state().complete(TASK)
    })

    expect(state().animation).toBeNull()
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(state().completed).toEqual({ task: TASK, previousStatus: 'in_progress' })
  })

  it('"Rückgängig" stellt den vorherigen Status wieder her und aktualisiert', async () => {
    reducedMotion(true)
    const { save, refresh, state } = setup()
    await act(async () => {
      await state().complete(TASK)
    })

    await act(async () => {
      await state().undo()
    })

    expect(save).toHaveBeenLastCalledWith('t1', 'in_progress')
    expect(refresh).toHaveBeenCalledTimes(2)
    expect(state().completed).toBeNull()
    expect(state().animation).toBeNull()
  })
})
