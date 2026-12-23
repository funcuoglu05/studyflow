import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '../../routes/navigation'
import { BOTTOM_BAR_ATTRIBUTE } from '../../utils/viewport'

const linkClasses = ({ isActive }) =>
  `relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[10.5px] md:text-xs transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-link/30 ${
    isActive ? 'font-bold text-feature-icon' : 'font-medium text-ink-muted hover:text-feature-icon'
  }`

/** Feste Navigationsleiste unten, nur auf Mobil (< 768 px); oben übernimmt dann MainNav. */
export default function BottomNav() {
  return (
    <nav
      {...{ [BOTTOM_BAR_ATTRIBUTE]: true }}
      aria-label="Hauptnavigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border-soft bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_-12px_rgb(91_43_181/0.3)] backdrop-blur-md lg:hidden"
    >
      <ul className="flex px-2 pt-1">
        {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
          <li key={to} className="flex flex-1">
            <NavLink to={to} end={end} className={linkClasses}>
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute -top-1 h-[3px] w-8 rounded-full bg-linear-to-r from-brand-purple to-brand-teal"
                    />
                  )}
                  <span className={`flex h-8 w-11 items-center justify-center rounded-xl ${isActive ? 'bg-tone-purple-bg' : ''}`}>
                    <Icon aria-hidden="true" className="size-5.5" strokeWidth={1.75} />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
