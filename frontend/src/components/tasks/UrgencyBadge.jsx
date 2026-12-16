import { Check, CircleAlert, TriangleAlert } from 'lucide-react'
import { getUrgencyOption } from '../../utils/taskDisplay'
import { CARD_PILL_CLASSES, TONE_CLASSES } from './taskStyles'

// Icons wie im Prototyp; die Farbe kommt vom Ton der Pill.
const URGENCY_ICONS = Object.freeze({ critical: CircleAlert, elevated: TriangleAlert, normal: Check })
const TABLE_PILL_CLASSES = 'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1 text-sm font-bold'
const NO_URGENCY_SYMBOL = '–'

/**
 * Dringlichkeit als Pill: in der Tabelle (Standard) oder kompakt auf der Smartphone-Karte.
 * Screenreader lesen "Dringlichkeit: Kritisch"; erledigte Aufgaben zeigen einen neutralen Strich.
 */
export default function UrgencyBadge({ urgency, compact = false, className = '' }) {
  const option = getUrgencyOption(urgency)
  const sizeClasses = compact ? CARD_PILL_CLASSES : TABLE_PILL_CLASSES

  if (!option) {
    return (
      <span className={`${sizeClasses} text-ink-muted ${className}`}>
        <span aria-hidden="true">{NO_URGENCY_SYMBOL}</span>
        <span className="sr-only">Keine Dringlichkeit (erledigt)</span>
      </span>
    )
  }

  const Icon = URGENCY_ICONS[option.value]
  return (
    <span className={`${sizeClasses} ${TONE_CLASSES[option.tone]} ${className}`}>
      <Icon aria-hidden="true" className={compact ? 'size-3.5 shrink-0' : 'size-4 shrink-0'} strokeWidth={2.25} />
      <span className="sr-only">Dringlichkeit: </span>
      {option.label}
    </span>
  )
}
