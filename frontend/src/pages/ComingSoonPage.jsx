import { Hourglass } from 'lucide-react'
import EmptyState from '../components/ui/EmptyState'

export default function ComingSoonPage({ title }) {
  return (
    <EmptyState
      icon={Hourglass}
      title={title}
      text="Folgt in Kürze – an diesem Bereich arbeiten wir gerade."
      headingLevel="h1"
    />
  )
}
