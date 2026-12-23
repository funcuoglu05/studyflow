import { useLayoutEffect, useRef } from 'react'
import { placeMenu } from '../utils/popupPosition'
import { visibleViewportBottom } from '../utils/viewport'

// Abstand zwischen Auslöser und Menü sowie Mindestabstand zum Bildschirmrand in px
const MENU_GAP = 4
const VIEWPORT_EDGE = 8

/**
 * Hält ein geöffnetes Menü mit `position: fixed` am Auslöser `triggerRef` (darunter, rechtsbündig; ohne Platz
 * bis zur Menüleiste unten darüber), auch beim Scrollen (Seite oder Spalte) und bei geänderter Fenstergröße.
 * So schneidet kein scrollender Bereich es ab.
 * Gibt den Ref für das Menü zurück.
 */
export function useAnchoredMenu(open, triggerRef) {
  const menuRef = useRef(null)

  useLayoutEffect(() => {
    if (!open) return undefined

    function update() {
      const menu = menuRef.current
      const trigger = triggerRef.current
      if (!menu || !trigger) return
      const { top, left } = placeMenu({
        anchor: trigger.getBoundingClientRect(),
        menuWidth: menu.offsetWidth,
        menuHeight: menu.offsetHeight,
        viewWidth: document.documentElement.clientWidth,
        viewBottom: visibleViewportBottom(),
        gap: MENU_GAP,
        edge: VIEWPORT_EDGE,
      })
      menu.style.top = `${top}px`
      menu.style.left = `${left}px`
    }

    update()
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
    }
  }, [open, triggerRef])

  return menuRef
}
