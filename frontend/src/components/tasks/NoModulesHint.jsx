import { Link } from 'react-router-dom'
import { PATHS } from '../../routes/paths'

/** Ohne Module lässt sich keine Aufgabe zuordnen: Hinweis mit Link zur Modulseite. */
export default function NoModulesHint() {
  return (
    <p role="status" className="rounded-2xl bg-tone-purple-bg px-4 py-3 text-ink">
      Du hast noch keine Module. Lege zuerst unter{' '}
      <Link to={PATHS.MODULES} className="rounded font-bold text-link hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-link/40">
        Module
      </Link>{' '}
      ein Modul an, um ihm Aufgaben zuzuordnen.
    </p>
  )
}
