import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PATHS } from '../../routes/paths'
import ProgressBarsIcon from '../ui/ProgressBarsIcon'
import DashboardCard from './DashboardCard'


function StatisticsLink() {
  return (
    <Link
      to={PATHS.STATISTICS}
      className="-mx-1.5 inline-flex items-center gap-1 rounded-lg px-1.5 text-xs leading-4 font-bold text-accent md:text-sm md:leading-4 hover:bg-icon-bg/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-link/40"
    >
      Statistik ansehen
      <ArrowRight aria-hidden="true" className="size-4" strokeWidth={2.25} />
    </Link>
  )
}

/** "x von y Aufgaben erledigt (z %)" mit Balken; auf dem Smartphone kürzer: "x von y erledigt (z %)". */
export default function ProgressCard({ progress: { done, total, percent } }) {
  const summary = `${done} von ${total} Aufgaben erledigt (${percent} %)`
  return (
    <DashboardCard
      title="Fortschritt"
      icon={ProgressBarsIcon}
      paddingClassName="px-3 py-2 md:px-5 md:py-4 lg:py-2.5"
      aside={
        <p className="text-xs text-ink-muted md:text-base">
          <span className="whitespace-nowrap md:hidden">{`${done} von ${total} erledigt (${percent} %)`}</span>
          <span className="hidden md:inline">{summary}</span>
        </p>
      }
    >
      <div
        role="progressbar"
        aria-label="Erledigte Aufgaben"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={summary}
        className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-badge-idle-bg md:mt-3 md:h-3 lg:mt-2"
      >
        <div className="h-full rounded-full bg-linear-to-r from-brand-purple via-brand-blue to-brand-teal" style={{ width: `${percent}%` }} />
      </div>
      <div className="mt-1 flex justify-end md:mt-2 lg:mt-1">
        <StatisticsLink />
      </div>
    </DashboardCard>
  )
}
