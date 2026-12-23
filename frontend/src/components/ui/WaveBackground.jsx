import desktopBackground from '../../assets/background/hintergrund-desktop.svg'
import phoneNavigationBackground from '../../assets/background/hintergrund-smartphone-navigation.svg'
import phoneBackground from '../../assets/background/hintergrund-smartphone.svg'

// Ab Tailwinds md-Breakpoint die Desktop-Datei, darunter die Smartphone-Datei (wie im Prototyp)
const DESKTOP_MEDIA = '(min-width: 768px)'

/**
 * Fester Hintergrund aller Seiten mit Farbverlauf und Wellen aus dem Prototyp.
 * `withBottomNav`: Seiten mit Menüleiste unten (Smartphone) – die unteren Wellen liegen 72 px höher,
 * damit die Leiste sie nicht verdeckt.
 */
export default function WaveBackground({ withBottomNav = false }) {
  return (
    <picture aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <source media={DESKTOP_MEDIA} srcSet={desktopBackground} />
      <img src={withBottomNav ? phoneNavigationBackground : phoneBackground} alt="" className="size-full" />
    </picture>
  )
}
