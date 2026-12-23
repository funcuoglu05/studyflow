import { Outlet } from 'react-router-dom'
import WaveBackground from '../ui/WaveBackground'
import BottomNav from './BottomNav'
import TopNav from './TopNav'

/** Rahmen für alle angemeldeten Seiten: Kopfleiste, Inhalt und Wellen-Hintergrund. */
export default function AppLayout() {
  return (
    <div className="relative isolate min-h-screen font-sans">
      <WaveBackground withBottomNav />
      <TopNav />
      {/* Mobil unten Platz für die BottomNav inkl. iPhone-Home-Leiste */}
      <main className="mx-auto max-w-[1400px] px-4 pb-[calc(8rem+env(safe-area-inset-bottom))] pt-5 sm:px-8 md:pt-6 lg:pb-40">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
