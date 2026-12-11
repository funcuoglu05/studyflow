import { Link } from 'react-router-dom'
import WaveBackground from '../components/ui/WaveBackground'
import { PATHS } from '../routes/paths'

/** Vorläufige Seite für Bereiche, die noch nicht umgesetzt sind (z. B. Anmeldung). */
export default function PlaceholderPage({ title }) {
  return (
    <main className="relative isolate flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center font-sans">
      <WaveBackground />
      <h1 className="text-4xl font-bold text-ink">{title}</h1>
      <p className="text-lg text-ink-muted">Diese Seite folgt in Kürze.</p>
      <Link to={PATHS.HOME} className="font-bold text-link underline-offset-4 hover:underline">
        Zur Startseite
      </Link>
    </main>
  )
}
