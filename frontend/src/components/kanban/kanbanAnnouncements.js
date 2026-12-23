import { getStatusOption } from '../../utils/taskDisplay'

const titleOf = (active) => `„${active.data.current?.task.title ?? ''}“`
const columnOf = (over) => getStatusOption(over.id).label

/** Hinweis für Screenreader (dnd-kit verlangt ihn); ohne Ziehen gilt die Status-Auswahl an der Dringlichkeits-Pill. */
export const KANBAN_SCREEN_READER_INSTRUCTIONS = Object.freeze({
  draggable:
    'Karte mit der Maus oder nach kurzem Halten mit dem Finger in eine andere Spalte ziehen. ' +
    'Ohne Ziehen: Status über die Dringlichkeit der Karte ändern.',
})

/** Ansagen beim Ziehen, auf Deutsch. */
export const KANBAN_ANNOUNCEMENTS = Object.freeze({
  onDragStart: ({ active }) => `Karte ${titleOf(active)} aufgenommen.`,
  onDragOver: ({ active, over }) =>
    over ? `Karte ${titleOf(active)} ist über der Spalte ${columnOf(over)}.` : `Karte ${titleOf(active)} ist über keiner Spalte.`,
  onDragEnd: ({ active, over }) => {
    if (!over || over.id === active.data.current?.task.status) return `Karte ${titleOf(active)} wurde nicht verschoben.`
    return `Karte ${titleOf(active)} wurde in die Spalte ${columnOf(over)} verschoben.`
  },
  onDragCancel: ({ active }) => `Ziehen abgebrochen. Karte ${titleOf(active)} wurde nicht verschoben.`,
})

/** Ansage nach einem Wechsel über die Status-Auswahl. */
export const announceMove = (task, status) => `Karte „${task.title}“ ist jetzt in der Spalte ${getStatusOption(status).label}.`
