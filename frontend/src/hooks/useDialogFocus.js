import { useEffect } from 'react'

const APP_ROOT_ID = 'root'
const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

const getFocusable = (container) => [...container.querySelectorAll(FOCUSABLE_SELECTOR)]

/**
 * Fokusführung für modale Dialoge:
 * Fokus beim Öffnen auf [data-autofocus] (sonst erstes fokussierbares Element),
 * Rest der App inert, Tab bleibt im Dialog, Esc schließt, danach Fokus zurück zum Auslöser.
 * Liefert den onKeyDown-Handler für das Dialog-Element.
 */
export function useDialogFocus(dialogRef, onClose) {
  useEffect(() => {
    const trigger = document.activeElement
    const appRoot = document.getElementById(APP_ROOT_ID)
    appRoot?.setAttribute('inert', '')

    const dialog = dialogRef.current
    const initialFocus = dialog.querySelector('[data-autofocus]') ?? getFocusable(dialog)[0]
    initialFocus?.focus()

    return () => {
      appRoot?.removeAttribute('inert')
      // Wurde der Auslöser entfernt (z. B. gelöschte Karte), gibt es nichts zurückzugeben.
      if (trigger?.isConnected) trigger.focus()
    }
  }, [dialogRef])

  return function handleKeyDown(event) {
    if (event.key === 'Escape') {
      event.stopPropagation()
      onClose()
      return
    }
    if (event.key !== 'Tab') return

    const focusable = getFocusable(dialogRef.current)
    if (focusable.length === 0) return
    const first = focusable[0]
    const last = focusable.at(-1)

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }
}
