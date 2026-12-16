import { useEffect, useRef, useState } from 'react'

/**
 * Auf-/Zuklappen eines kleinen Menüs: Beim Öffnen Fokus auf den ersten Menüpunkt,
 * Klick außerhalb schließt, Esc schließt und gibt den Fokus an den Auslöser zurück.
 */
export function useDropdownMenu() {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const triggerRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    containerRef.current?.querySelector('[role^="menuitem"]')?.focus()

    function handlePointerDown(event) {
      if (!containerRef.current?.contains(event.target)) setOpen(false)
    }
    function handleKeyDown(event) {
      if (event.key !== 'Escape') return
      setOpen(false)
      triggerRef.current?.focus()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return {
    open,
    toggle: () => setOpen((current) => !current),
    close: () => setOpen(false),
    containerRef,
    triggerRef,
  }
}
