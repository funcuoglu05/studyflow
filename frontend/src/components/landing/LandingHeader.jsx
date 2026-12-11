import LogoLink from '../layout/LogoLink'
import Button from '../ui/Button'
import { PATHS } from '../../routes/paths'

export default function LandingHeader() {
  return (
    <header className="border-b border-white/80 bg-white/60 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[90rem] items-center justify-between gap-2 px-3 min-[400px]:px-4 sm:h-22 sm:px-8 lg:px-12">
        <LogoLink />
        <nav aria-label="Konto" className="flex items-center gap-1.5 sm:gap-4">
          <Button variant="outline" size="compact" to={PATHS.LOGIN}>
            Anmelden
          </Button>
          <Button size="compact" to={PATHS.REGISTER}>
            Registrieren
          </Button>
        </nav>
      </div>
    </header>
  )
}
