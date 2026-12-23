// Karte wie im Prototyp: Smartphone und Tablet kompakt (ca. 66 px hoch), ab 1024 px ca. 116 px hoch.
export const KANBAN_CARD_CLASSES =
  'flex items-start gap-2 rounded-2xl border border-border-soft bg-white py-1.5 pl-2 pr-3 shadow-[0_6px_16px_-10px_rgb(91_43_181/0.35)] lg:gap-3 lg:pb-5 lg:pl-3 lg:pr-3.5 lg:pt-3'

export const KANBAN_TITLE_CLASSES = 'text-[15px]/[18px] font-bold text-ink lg:text-xl/6.5'

// Ablagefläche in Kartengröße (gestrichelt): leere Spalte oder Ziel beim Ziehen
export const DROP_PLACEHOLDER_CLASSES =
  'flex min-h-[66px] items-center justify-center rounded-2xl border-2 border-dashed border-border-soft px-3 text-center text-sm text-ink-muted lg:min-h-[116px]'
