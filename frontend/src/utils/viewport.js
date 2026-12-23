// Smartphone und iPad hochkant (unter Tailwinds lg-Breakpoint): kompakte Darstellung wie im Prototyp
export const COMPACT_VIEWPORT_QUERY = '(max-width: 1023.98px)'

/** Momentaufnahme; ohne matchMedia (z. B. in Tests) gilt die Desktop-Ansicht. */
export const isCompactViewport = () => window.matchMedia?.(COMPACT_VIEWPORT_QUERY).matches ?? false

// Smartphone (unter Tailwinds md-Breakpoint): Aufgaben als Karten statt Tabelle
export const PHONE_VIEWPORT_QUERY = '(max-width: 767.98px)'

// Fest am unteren Rand liegende Leiste (BottomNav auf Smartphone und Tablet); Menüs öffnen sich nicht dahinter.
export const BOTTOM_BAR_ATTRIBUTE = 'data-bottom-bar'

/** Unterkante des frei sichtbaren Bereichs: Oberkante der unteren Leiste, wenn sie angezeigt wird. */
export function visibleViewportBottom() {
  const bar = document.querySelector(`[${BOTTOM_BAR_ATTRIBUTE}]`)
  const barTop = bar?.getClientRects().length ? bar.getBoundingClientRect().top : Infinity
  return Math.min(window.innerHeight, barTop)
}
