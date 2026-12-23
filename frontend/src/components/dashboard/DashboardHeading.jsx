import { getFirstName } from '../../utils/dashboardDisplay'

/** "Hallo Lea! Das steht als Nächstes an:" – auf dem Smartphone zweizeilig mit kleiner zweiter Zeile. */
export default function DashboardHeading({ name }) {
  return (
    <>
      Hallo {getFirstName(name)}!{' '}
      <span className="block text-xs font-normal text-ink-muted md:inline md:text-[34px]/10 md:font-bold md:text-ink">
        Das steht als Nächstes an:
      </span>
    </>
  )
}
