import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PATHS } from '../../routes/paths'

export default function BackToLoginLink() {
  return (
    <div className="mt-5 text-center">
      <Link
        to={PATHS.LOGIN}
        className="inline-flex items-center gap-2 rounded text-lg text-link hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-link/40"
      >
        <ArrowLeft aria-hidden="true" className="size-5" strokeWidth={2} />
        Zurück zur Anmeldung
      </Link>
    </div>
  )
}
