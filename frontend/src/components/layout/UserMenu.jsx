import { LogOut } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useDropdownMenu } from '../../hooks/useDropdownMenu'
import { getUserInitial } from '../../utils/userInitial'

export default function UserMenu() {
  const { user, logout } = useAuth()
  const { open, toggle, close, containerRef, triggerRef } = useDropdownMenu()

  function handleLogout() {
    close()
    logout()
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Konto-Menü von ${user.name}`}
        className="flex size-10 items-center justify-center rounded-full border-2 border-border-soft bg-white text-lg font-bold text-accent transition hover:border-accent/50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-link/30"
      >
        {getUserInitial(user.name)}
      </button>
      {open && (
        <ul
          role="menu"
          aria-label="Konto"
          className="absolute right-0 top-12 z-40 w-44 rounded-2xl border border-border-soft bg-white p-1.5 shadow-card"
        >
          <li role="none">
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left font-medium text-ink hover:bg-icon-bg/60 focus-visible:bg-icon-bg/60 focus-visible:outline-none"
            >
              <LogOut aria-hidden="true" className="size-5 text-accent" strokeWidth={1.75} />
              Abmelden
            </button>
          </li>
        </ul>
      )}
    </div>
  )
}
