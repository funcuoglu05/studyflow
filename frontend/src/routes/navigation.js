import { CalendarDays, LayoutDashboard, Library, ListChecks, SquareKanban } from 'lucide-react'
import { PATHS } from './paths'

/**
 * Hauptnavigation für TopNav (Desktop/Tablet) und BottomNav (Mobil).
 * Einträge mit comingSoon zeigen vorerst die Seite "Folgt in Kürze".
 */
export const NAV_ITEMS = Object.freeze([
  { label: 'Dashboard', to: PATHS.DASHBOARD, icon: LayoutDashboard, end: true },
  { label: 'Aufgaben', to: PATHS.TASKS, icon: ListChecks, comingSoon: true },
  { label: 'Module', to: PATHS.MODULES, icon: Library },
  { label: 'Kanban', to: PATHS.KANBAN, icon: SquareKanban, comingSoon: true },
  { label: 'Kalender', to: PATHS.CALENDAR, icon: CalendarDays, comingSoon: true },
])
