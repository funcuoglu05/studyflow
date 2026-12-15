import { describeDeadline, formatShortDeadline, isDueSoon } from '../../utils/taskDisplay'
import { CARD_PILL_CLASSES, TONE_CLASSES } from './taskStyles'

/**
 * Frist der Aufgabenkarte: "17.12. · morgen"; rosa/rot, wenn überfällig, heute oder morgen fällig.
 * Screenreader lesen statt der Kurzform die volle Angabe ("Frist Donnerstag, 17. Dezember, morgen").
 */
export default function DeadlinePill({ task, className = '' }) {
  const tone = isDueSoon(task) ? TONE_CLASSES.red : TONE_CLASSES.neutral
  return (
    <span className={`${CARD_PILL_CLASSES} ${tone} ${className}`}>
      <span aria-hidden="true">{formatShortDeadline(task)}</span>
      <span className="sr-only">{describeDeadline(task)}</span>
    </span>
  )
}
