import { CircleAlert } from 'lucide-react'

const HIGH_PRIORITY = 'high'

/** Warn-Icon für "Hoch" wie im Entwurf; sonst nichts. */
export default function PriorityIcon({ priority }) {
  if (priority !== HIGH_PRIORITY) return null
  return <CircleAlert aria-hidden="true" className="size-4" strokeWidth={2} />
}
