import { Link } from 'react-router-dom'
import logoMark from '../../assets/StudyFlow-Mark.png'
import { PATHS } from '../../routes/paths'

export default function LogoLink() {
  return (
    <Link
      to={PATHS.HOME}
      className="flex h-14 shrink-0 items-center gap-1 rounded-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-link/30 md:h-16"
    >
      <img src={logoMark} alt="" width={63} height={64} className="h-10 w-auto md:h-14" />
      <span className="text-xl font-extrabold italic tracking-tight md:text-[1.875rem]">
        <span className="text-logo-study">Study</span>
        {/* inline-block + Innenabstand rechts: sonst schneidet bg-clip-text den kursiven Überhang des "w" ab */}
        <span className="inline-block bg-linear-to-r from-logo-flow to-brand-teal bg-clip-text pr-[0.1em] text-transparent">
          Flow
        </span>
      </span>
    </Link>
  )
}
