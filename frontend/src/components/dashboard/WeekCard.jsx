import { CalendarDays } from 'lucide-react'
import { Link } from 'react-router-dom'
import { calendarDayPath } from '../../routes/paths'
import { formatLongDate } from '../../utils/calendarDate'
import { formatDayMonth, formatWeekdayShort, taskUnit } from '../../utils/dashboardDisplay'
import DashboardCard from './DashboardCard'

// "keine offenen Aufgaben", "1 offene Aufgabe", "2 offene Aufgaben"
const describeCount = (count) => (count === 0 ? 'keine offenen Aufgaben' : `${count} offene ${taskUnit(count)}`)
const describeDay = ({ date, count }) =>
  `${formatLongDate(date, { withYear: false })}: ${describeCount(count)}, im Kalender öffnen`

function WeekDay({ day }) {
  const hasTasks = day.count > 0
  return (
    <li>
      <Link
        to={calendarDayPath(day.date)}
        aria-label={describeDay(day)}
        className={`flex flex-col items-center rounded-xl py-0.5 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-link/30 md:py-2 lg:py-2.5 ${hasTasks ? 'bg-tone-purple-bg hover:bg-accent/15' : 'hover:bg-accent/8'}`}
      >
        <span aria-hidden="true" className="text-xs leading-tight font-bold text-ink md:text-base md:leading-normal">{formatWeekdayShort(day.date)}</span>
        <span aria-hidden="true" className="text-[10.5px] leading-tight text-ink-muted md:text-[13px] md:leading-normal">{formatDayMonth(day.date)}</span>
        <span
          aria-hidden="true"
          className={`mt-1 size-3.5 rounded-full border-[1.5px] md:mt-2 md:size-4 ${hasTasks ? 'border-accent bg-accent' : 'border-ink-muted/60'}`}
        />
      </Link>
    </li>
  )
}

/** Montag bis Sonntag der aktuellen Woche; Tage mit offenen Aufgaben sind markiert, jeder Tag öffnet den Kalender. */
export default function WeekCard({ week, className = '' }) {
  return (
    <DashboardCard title="Diese Woche" icon={CalendarDays} paddingClassName="px-3 py-2 md:px-5 md:py-4" className={className}>
      <ul className="mt-1 grid grid-cols-7 gap-1 md:mt-3 md:gap-2">
        {week.map((day) => (
          <WeekDay key={day.date} day={day} />
        ))}
      </ul>
      <p aria-hidden="true" className="mt-1 flex items-center justify-center gap-1.5 border-t border-border-soft pt-1 text-[10.5px] leading-tight text-ink-muted md:mt-3 md:pt-2 md:text-[13px] md:leading-normal">
        <span className="size-2 rounded-full bg-accent" />
        Aufgabe
      </p>
    </DashboardCard>
  )
}
