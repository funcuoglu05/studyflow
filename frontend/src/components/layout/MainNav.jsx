import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '../../routes/navigation'

const linkClasses = ({ isActive }) =>
  `relative flex h-14 items-center whitespace-nowrap px-4 text-lg transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-link/30 lg:h-16 ${
    isActive ? 'font-bold text-accent' : 'text-ink hover:text-accent'
  }`

export default function MainNav() {
  return (
    <nav
      aria-label="Hauptnavigation"
      className="order-last -mx-4 hidden w-[calc(100%+2rem)] overflow-x-auto md:block lg:order-none lg:mx-0 lg:w-auto lg:flex-1"
    >
      <ul className="flex px-2 lg:justify-center lg:gap-6 lg:px-0 xl:gap-14">
        {NAV_ITEMS.map(({ label, to, end }) => (
          <li key={to}>
            <NavLink to={to} end={end} className={linkClasses}>
              {({ isActive }) => (
                <>
                  {label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-1 bottom-0 h-[3px] rounded-full bg-linear-to-r from-brand-purple to-brand-teal"
                    />
                  )}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
