import DashboardPreview from '../components/landing/DashboardPreview'
import FeatureSection from '../components/landing/FeatureSection'
import HeroIntro from '../components/landing/HeroIntro'
import LandingHeader from '../components/landing/LandingHeader'
import WaveBackground from '../components/ui/WaveBackground'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export const LANDING_TITLE = 'StudyFlow – Dein Studium. Dein Plan. Dein Flow.'

export default function LandingPage() {
  useDocumentTitle(LANDING_TITLE)

  return (
    <div className="relative isolate min-h-screen font-sans">
      <WaveBackground />
      <LandingHeader />
      <main className="mx-auto max-w-[90rem] px-4 pt-8 pb-16 sm:px-8 lg:px-16 lg:pt-12 lg:pb-6">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <HeroIntro />
          <DashboardPreview />
        </div>
        <div className="mt-12 lg:mt-8">
          <FeatureSection />
        </div>
      </main>
    </div>
  )
}
