// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import DoneToast, { DONE_TOAST_DURATION_MS } from './DoneToast'

const completion = (id = 't1') => ({ task: { id }, previousStatus: 'todo' })

function renderToast(props = {}) {
  const handlers = { onUndo: vi.fn(), onDismiss: vi.fn() }
  const allProps = { completed: completion(), pending: false, ...handlers, ...props }
  const view = render(<DoneToast {...allProps} />)
  const rerender = (next) => view.rerender(<DoneToast {...allProps} {...next} />)
  return { ...handlers, ...allProps, rerender }
}

const toast = () => screen.getByText('Aufgabe erledigt').parentElement
const advance = (ms) => act(() => vi.advanceTimersByTime(ms))

describe('DoneToast', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('schließt sich nach 5 Sekunden von selbst', () => {
    const { onDismiss } = renderToast()
    expect(DONE_TOAST_DURATION_MS).toBe(5000)

    advance(4999)
    expect(onDismiss).not.toHaveBeenCalled()
    advance(1)
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('bleibt stehen, solange die Maus darauf liegt, und beginnt danach neu', () => {
    const { onDismiss } = renderToast()
    advance(3000)
    fireEvent.mouseEnter(toast())
    advance(20000)
    expect(onDismiss).not.toHaveBeenCalled()

    fireEvent.mouseLeave(toast())
    advance(4999)
    expect(onDismiss).not.toHaveBeenCalled()
    advance(1)
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('"Rückgängig" geht vor Ablauf der Zeit, und während des Speicherns schließt sie sich nicht', () => {
    const { onUndo, onDismiss, rerender } = renderToast()
    advance(4000)
    fireEvent.click(screen.getByRole('button', { name: 'Rückgängig' }))
    expect(onUndo).toHaveBeenCalledTimes(1)

    rerender({ pending: true })
    advance(20000)
    expect(onDismiss).not.toHaveBeenCalled()

    // Speichern fehlgeschlagen, Meldung bleibt: die 5 Sekunden beginnen neu
    rerender({ pending: false })
    advance(4999)
    expect(onDismiss).not.toHaveBeenCalled()
    advance(1)
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('startet die Zeit für eine neue Meldung neu, aber nicht bei einem bloßen neuen Rendern', () => {
    const { onDismiss, rerender, completed } = renderToast()
    advance(4000)
    rerender({ completed: completion('t2') })
    advance(4999)
    expect(onDismiss).not.toHaveBeenCalled()
    advance(1)
    expect(onDismiss).toHaveBeenCalledTimes(1)

    // Neue Meldung, nach 3 s rendert die Seite neu (neue Funktion): die Zeit läuft weiter
    rerender({ completed })
    advance(3000)
    const nextDismiss = vi.fn()
    rerender({ completed, onDismiss: nextDismiss })
    advance(2000)
    expect(nextDismiss).toHaveBeenCalledTimes(1)
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('räumt den Timer beim Schließen auf', () => {
    const { onDismiss, rerender } = renderToast()
    advance(2000)
    rerender({ completed: null })
    advance(20000)
    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('setzt den Fokus nach dem automatischen Schließen auf die Überschrift, wenn er in der Meldung lag', () => {
    const heading = document.createElement('h2')
    heading.tabIndex = -1
    document.body.append(heading)
    const focusAfterTimeoutRef = createRef()
    focusAfterTimeoutRef.current = heading

    renderToast({ focusAfterTimeoutRef })
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Rückgängig' }))
    advance(DONE_TOAST_DURATION_MS)
    expect(document.activeElement).toBe(heading)
    heading.remove()
  })

  it('lässt den Fokus, wo er ist, wenn er nicht in der Meldung lag', () => {
    const heading = document.createElement('h2')
    const other = document.createElement('button')
    document.body.append(heading, other)
    const focusAfterTimeoutRef = createRef()
    focusAfterTimeoutRef.current = heading

    renderToast({ focusAfterTimeoutRef })
    other.focus()
    advance(DONE_TOAST_DURATION_MS)
    expect(document.activeElement).toBe(other)
    heading.remove()
    other.remove()
  })
})
