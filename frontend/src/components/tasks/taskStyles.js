export const NO_MODULE_LABEL = 'Ohne Modul'

// Farbtöne der Pills (Status, Priorität, Frist, Dringlichkeit).
export const TONE_CLASSES = Object.freeze({
  neutral: 'bg-badge-idle-bg text-badge-idle',
  purple: 'bg-tone-purple-bg text-accent',
  teal: 'bg-tone-teal-bg text-tone-teal',
  orange: 'bg-tone-orange-bg text-tone-orange',
  red: 'bg-tone-red-bg text-tone-red',
  green: 'bg-tone-green-bg text-tone-green',
})

// Gemeinsame Spalten für Kopfzeile und Zeilen der Aufgabentabelle (ab 768 px).
// 768–1023 px: Titel und Modul teilen sich die erste Spalte; ab 1024 px eigene Spalten.
// Die Frist-Spalte ist mindestens so breit wie die längste Frist-Pill, damit Pills nie umbrechen.
export const TASK_GRID_COLUMNS =
  'grid-cols-[minmax(0,1fr)_10.5rem_7.75rem_6rem_auto] lg:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_minmax(10.5rem,1.5fr)_9.5rem_8rem_6rem]'

// Abstände der Tabelle: zwischen 768 und 1023 px etwas enger
export const TASK_TABLE_SPACING = 'gap-3 px-4 lg:gap-4 lg:px-6'

// Kompakte Pill der Aufgabenkarte (Smartphone) wie im Prototyp: 28 px hoch, 13 px fett, einzeilig, nie abgeschnitten.
export const CARD_PILL_CLASSES =
  'inline-flex h-7 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full px-2.5 text-[13px] font-bold'
