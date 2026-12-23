import { DROP_PLACEHOLDER_CLASSES } from './kanbanStyles'

export const DROP_HINT = 'Karte hier ablegen'
const EMPTY_COLUMN_TEXT = 'Keine Aufgaben in dieser Spalte'

/**
 * Gestrichelte Ablagefläche: in einer leeren Spalte mit Hinweis, beim Ziehen ohne Text
 * in den anderen Spalten, so hoch wie die gezogene Karte (`height` in px).
 * Screenreader hören in der leeren Spalte "Keine Aufgaben in dieser Spalte" (ablegen geht nur per Maus oder Finger).
 */
export default function DropPlaceholder({ withHint = false, height }) {
  return (
    <li role="none" className={DROP_PLACEHOLDER_CLASSES} style={height ? { height } : undefined}>
      {withHint && (
        <>
          <span aria-hidden="true">{DROP_HINT}</span>
          <span className="sr-only">{EMPTY_COLUMN_TEXT}</span>
        </>
      )}
    </li>
  )
}
