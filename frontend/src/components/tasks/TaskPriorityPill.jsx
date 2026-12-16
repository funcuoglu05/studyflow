import { Check, CircleAlert, TriangleAlert } from 'lucide-react'
import { getPriorityOption } from '../../utils/taskDisplay'
import { CARD_PILL_CLASSES, TONE_CLASSES } from './taskStyles'

// Icon je Stufe wie bei der Dringlichkeit im Prototyp; Farbe kommt vom Ton der Pill.
const PRIORITY_ICONS = Object.freeze({ high: CircleAlert, medium: TriangleAlert, low: Check })

/**
 * Priorität auf der Aufgabenkarte im Stil der Dringlichkeits-Pill aus dem Prototyp.
 * Wird in SF-93 durch die Dringlichkeit ersetzt: dafür nur diese Komponente in TaskCard austauschen.
 */
export default function TaskPriorityPill({ priority, className = '' }) {
  const { value, label, tone } = getPriorityOption(priority)
  const Icon = PRIORITY_ICONS[value]
  return (
    <span className={`${CARD_PILL_CLASSES} ${TONE_CLASSES[tone]} ${className}`}>
      <Icon aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
      {label}
    </span>
  )
}
