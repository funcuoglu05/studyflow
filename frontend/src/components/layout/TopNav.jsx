import { Bell } from 'lucide-react'
import IconButton from '../ui/IconButton'
import LogoLink from './LogoLink'
import MainNav from './MainNav'
import UserMenu from './UserMenu'

export default function TopNav() {
  return (
    <header className="border-b border-border-soft/70 bg-white/30 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-6 px-4 sm:px-8">
        <LogoLink asLink={false} />
        <MainNav />
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          {/* Benachrichtigungen folgen in einem späteren Ticket. */}
          <IconButton icon={Bell} label="Benachrichtigungen (folgt in Kürze)" disabled />
          <UserMenu />
        </div>
      </div>
    </header>
  )
}
