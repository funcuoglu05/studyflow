import { Link } from 'react-router-dom'
import PageHeader from '../components/layout/PageHeader'
import { useAuth } from '../hooks/useAuth'
import { PATHS } from '../routes/paths'

export default function DashboardPage() {
  const { user } = useAuth()

  return (
    <>
      <PageHeader title={`Willkommen, ${user.name}`} />
      <p className="mt-3 text-lg text-ink-muted">
        Deine Übersicht entsteht gerade. Deine Module findest du unter{' '}
        <Link to={PATHS.MODULES} className="rounded font-bold text-link hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-link/40">
          Module
        </Link>
        .
      </p>
    </>
  )
}
