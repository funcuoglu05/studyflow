import { useMediaQuery } from '../../hooks/useMediaQuery'
import { toProgress } from '../../utils/dashboardDisplay'
import { COMPACT_VIEWPORT_QUERY } from '../../utils/viewport'
import ModulesOverviewCard from './ModulesOverviewCard'
import NextDeadlinesCard from './NextDeadlinesCard'
import ProgressCard from './ProgressCard'
import StatTiles from './StatTiles'
import WeekCard from './WeekCard'

/**
 * Bereiche des Dashboards. Unter 1024 px untereinander (Kacheln, Fortschritt, Woche, Abgaben, Module).
 * Ab 1024 px zwei in der Höhe unabhängige Spalten (843 : 511 wie im Prototyp): links Kacheln, Fortschritt
 * und Abgaben, rechts Woche und Module. Die letzte Karte jeder Spalte füllt den Rest, damit beide unten
 * gemeinsam abschließen;
 * "Nächste Abgaben" ist mindestens so hoch wie mit 5 Aufgaben (290 px, Prototyp). Die DOM-Reihenfolge folgt jeweils der sichtbaren (Tastatur-Reihenfolge).
 */
export default function DashboardOverview({
  dashboard,
  modules,
  pendingTaskId,
  completionAnimation,
  deadlinesHeadingRef,
  onComplete,
  onEdit,
  onDelete,
}) {
  const stacked = useMediaQuery(COMPACT_VIEWPORT_QUERY)
  const { counts } = dashboard

  const tiles = <StatTiles counts={counts} />
  const progress = <ProgressCard progress={toProgress(counts)} />
  const week = <WeekCard week={dashboard.week} />
  const deadlines = (
    <NextDeadlinesCard
      tasks={dashboard.nextDeadlines}
      hasAnyTask={counts.open + counts.done > 0}
      pendingTaskId={pendingTaskId}
      completionAnimation={completionAnimation}
      headingRef={deadlinesHeadingRef}
      onComplete={onComplete}
      onEdit={onEdit}
      onDelete={onDelete}
      className="lg:flex lg:min-h-[290px] lg:flex-1 lg:flex-col"
    />
  )
  const overview = <ModulesOverviewCard modules={modules} className="lg:flex-1" />

  if (stacked) {
    return (
      <div className="mt-3 grid gap-2 md:mt-5 md:gap-4">
        {tiles}
        {progress}
        {week}
        {deadlines}
        {overview}
      </div>
    )
  }
  return (
    <div className="mt-3 grid grid-cols-[minmax(0,843fr)_minmax(0,511fr)] gap-[17px] md:mt-5">
      <div className="flex flex-col gap-[17px]">
        {tiles}
        {progress}
        {deadlines}
      </div>
      <div className="flex flex-col gap-[17px]">
        {week}
        {overview}
      </div>
    </div>
  )
}
