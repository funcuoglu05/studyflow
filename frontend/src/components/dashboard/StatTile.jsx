import { Link } from 'react-router-dom'
import { taskUnit } from '../../utils/dashboardDisplay'

const TONES = Object.freeze({
  red: { tile: 'from-tone-red-bg/70', icon: 'bg-tone-red-bg text-tone-red' },
  purple: { tile: 'from-tone-purple-bg', icon: 'bg-tone-purple-bg text-accent' },
  teal: { tile: 'from-tone-teal-bg/80', icon: 'bg-tone-teal-bg text-tone-teal' },
})

/**
 * Kachel mit Anzahl; führt zur Aufgabenübersicht. Smartphone: Bezeichnung oben, Icon und Zahl darunter,
 * dann `hint` (z. B. "7 Tage") oder "Aufgabe(n)". Ab 768 px: Icon links, "Zahl Aufgabe(n)" nebeneinander.
 */
export default function StatTile({ label, compactLabel = label, hint, count, icon: Icon, tone, to }) {
  const unit = taskUnit(count)
  const { tile, icon } = TONES[tone]

  return (
    <Link
      to={to}
      aria-label={`${label}: ${count} ${unit}`}
      className={`grid grid-cols-[auto_1fr] items-center gap-x-1.5 rounded-panel border border-border-soft/80 bg-linear-to-br ${tile} to-white px-2.5 py-1.5 shadow-panel transition hover:border-accent/40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-link/30 md:gap-x-3 md:px-3.5 md:py-2.5 lg:py-5`}
    >
      <span className="col-span-2 text-[12px] font-bold text-ink md:col-span-1 md:col-start-2 md:whitespace-nowrap md:text-[15px]">
        <span className="md:hidden">{compactLabel}</span>
        <span className="hidden md:inline">{label}</span>
      </span>
      <span
        className={`row-start-2 flex size-7 items-center justify-center rounded-full md:row-span-2 md:row-start-1 md:size-12 ${icon}`}
      >
        <Icon aria-hidden="true" className="size-4 md:size-6" strokeWidth={2} />
      </span>
      <span className="row-start-2 flex items-baseline gap-3 md:col-start-2">
        <span className="text-[29px] font-extrabold leading-none text-ink md:text-[2.75rem]">{count}</span>
        <span className="hidden text-ink-muted md:inline">{unit}</span>
      </span>
      <span className="col-span-2 mt-0.5 text-[10.5px] text-ink-muted md:hidden">{hint ?? unit}</span>
    </Link>
  )
}
