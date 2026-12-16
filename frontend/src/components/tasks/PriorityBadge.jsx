import { getPriorityOption } from '../../utils/taskDisplay'
import PriorityIcon from './PriorityIcon'
import { TONE_CLASSES } from './taskStyles'

export default function PriorityBadge({ priority }) {
  const { label, tone } = getPriorityOption(priority)
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1 text-sm font-bold ${TONE_CLASSES[tone]}`}>
      <PriorityIcon priority={priority} />
      {label}
    </span>
  )
}
