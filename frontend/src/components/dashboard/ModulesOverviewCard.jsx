import { ArrowRight, Layers } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PATHS } from '../../routes/paths'
import CardHint from './CardHint'
import DashboardCard from './DashboardCard'
import ModuleOverviewRow from './ModuleOverviewRow'

export const MAX_OVERVIEW_MODULES = 6
const LINK_BASE_CLASSES =
  'inline-flex items-center gap-1 font-bold text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-link/40'
// Link im Hinweistext: unterstrichen; "Alle Module ansehen" wie "Statistik ansehen" mit leichter Fläche
const HINT_LINK_CLASSES = `${LINK_BASE_CLASSES} rounded hover:underline`
const MORE_LINK_CLASSES = `${LINK_BASE_CLASSES} -mx-1.5 rounded-lg px-1.5 text-sm hover:bg-icon-bg/40`

/** Höchstens 6 Module; nur bei mehr Modulen zusätzlich "Alle Module ansehen". */
export default function ModulesOverviewCard({ modules, className = '' }) {
  return (
    <DashboardCard title="Module auf einen Blick" icon={Layers} className={className}>
      {modules.length === 0 ? (
        <CardHint>
          Noch keine Module. Lege unter{' '}
          <Link to={PATHS.MODULES} className={HINT_LINK_CLASSES}>
            Module
          </Link>{' '}
          dein erstes Modul an.
        </CardHint>
      ) : (
        <ul className="mt-1 md:mt-2">
          {modules.slice(0, MAX_OVERVIEW_MODULES).map((module) => (
            <ModuleOverviewRow key={module.id} module={module} />
          ))}
        </ul>
      )}
      {modules.length > MAX_OVERVIEW_MODULES && (
        <div className="mt-2 flex justify-end">
          <Link to={PATHS.MODULES} className={MORE_LINK_CLASSES}>
            Alle Module ansehen
            <ArrowRight aria-hidden="true" className="size-4" strokeWidth={2.25} />
          </Link>
        </div>
      )}
    </DashboardCard>
  )
}
