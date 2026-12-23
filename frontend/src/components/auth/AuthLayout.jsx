import WaveBackground from '../ui/WaveBackground'
import BrandPanel from './BrandPanel'

export default function AuthLayout({ brandSubtitle, features, featureVariant, illustration, children }) {
  return (
    <div className="relative isolate min-h-screen font-sans">
      <WaveBackground />
      <main className="mx-auto grid min-h-screen grid-cols-1 max-w-7xl content-center items-center gap-8 px-4 py-8 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-12">
        <BrandPanel
          subtitle={brandSubtitle}
          features={features}
          featureVariant={featureVariant}
          illustration={illustration}
        />
        {children}
      </main>
    </div>
  )
}
