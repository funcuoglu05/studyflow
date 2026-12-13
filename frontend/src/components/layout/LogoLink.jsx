import { Link } from 'react-router-dom'
import logoMark from '../../assets/StudyFlow-Mark.png'
import { PATHS } from '../../routes/paths'

const layoutClasses = 'flex h-14 shrink-0 items-center gap-1 md:h-16'

/** StudyFlow-Logo: standardmäßig Link zur Startseite, mit asLink={false} ein reines Bild. */
export default function LogoLink({ asLink = true }) {
  const logo = (
    <>
      <img src={logoMark} alt="" width={63} height={64} className="h-10 w-auto md:h-14" />
      <span className="text-xl font-extrabold italic tracking-tight md:text-[1.875rem]">
        <span className="text-logo-study">Study</span>
        {/* inline-block + Innenabstand rechts: sonst schneidet bg-clip-text den kursiven Überhang des "w" ab */}
        <span className="inline-block bg-linear-to-r from-logo-flow to-brand-teal bg-clip-text pr-[0.1em] text-transparent">
          Flow
        </span>
      </span>
    </>
  )

  if (!asLink) {
    return (
      <div role="img" aria-label="StudyFlow" className={`${layoutClasses} cursor-default select-none`}>
        {logo}
      </div>
    )
  }

  return (
    <Link
      to={PATHS.HOME}
      className={`${layoutClasses} rounded-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-link/30`}
    >
      {logo}
    </Link>
  )
}
