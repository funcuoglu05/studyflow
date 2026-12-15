// Smartphone und iPad hochkant (unter Tailwinds lg-Breakpoint): kompakte Darstellung wie im Prototyp
export const COMPACT_VIEWPORT_QUERY = '(max-width: 1023.98px)'

/** Momentaufnahme; ohne matchMedia (z. B. in Tests) gilt die Desktop-Ansicht. */
export const isCompactViewport = () => window.matchMedia?.(COMPACT_VIEWPORT_QUERY).matches ?? false

// Smartphone (unter Tailwinds md-Breakpoint): Aufgaben als Karten statt Tabelle
export const PHONE_VIEWPORT_QUERY = '(max-width: 767.98px)'
