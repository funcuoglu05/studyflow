import { Check, CircleAlert, TriangleAlert } from 'lucide-react'
import { getUrgencyOption } from '../../utils/taskDisplay'
import { CARD_PILL_CLASSES, TONE_CLASSES } from './taskStyles'

// Icons wie im Prototyp; die Farbe kommt vom Ton der Pill.
const URGENCY_ICONS = Object.freeze({ critical: CircleAlert, elevated: TriangleAlert, normal: Check })
const SIZES = Object.freeze({
  table: { pill: 'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1 text-sm font-bold', icon: 'size-4' },
  card: { pill: CARD_PILL_CLASSES, icon: 'size-3.5' },
  // Kanban-Karte wie im Prototyp: Smartphone 100 × 21 px, ab 1024 px 110 × 30 px
  kanban: {
    pill: 'inline-flex h-[21px] w-[100px] shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full text-[11px] font-bold lg:h-7.5 lg:w-[110px] lg:text-[13px]',
    icon: 'size-3 lg:size-3.5',
  },
})
const NO_URGENCY_SYMBOL = '–'

/**
 * Dringlichkeit als Pill: in der Tabelle (Standard), kompakt auf der Smartphone-Karte (`compact`)
 * oder mit `size="kanban"` auf der Kanban-Karte.
 * Screenreader lesen "Dringlichkeit: Kritisch"; erledigte Aufgaben zeigen einen neutralen Strich.
 */
export default function UrgencyBadge({ urgency, compact = false, size = compact ? 'card' : 'table', className = '' }) {
  const option = getUrgencyOption(urgency)
  const { pill: sizeClasses, icon: iconSize } = SIZES[size]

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
      <Icon aria-hidden="true" className={`${iconSize} shrink-0`} strokeWidth={2.25} />
      <span className="sr-only">Dringlichkeit: </span>
      {option.label}
    </span>
  )
}
