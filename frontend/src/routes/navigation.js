import { CalendarDays, Columns3, House, Layers, SquareCheck } from 'lucide-react'
import { PATHS } from './paths'

/**
 * Hauptnavigation für TopNav (Desktop/Tablet) und BottomNav (Mobil).
 * Einträge mit comingSoon zeigen vorerst die Seite "Folgt in Kürze".
 */
export const NAV_ITEMS = Object.freeze([
  { label: 'Dashboard', to: PATHS.DASHBOARD, icon: House, end: true },
  { label: 'Aufgaben', to: PATHS.TASKS, icon: SquareCheck },
  { label: 'Module', to: PATHS.MODULES, icon: Layers },
  { label: 'Kanban', to: PATHS.KANBAN, icon: Columns3 },
  { label: 'Kalender', to: PATHS.CALENDAR, icon: CalendarDays, comingSoon: true },
])
