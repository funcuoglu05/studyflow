import { ArrowRight } from 'lucide-react'
import Button from '../ui/Button'
import { PATHS } from '../../routes/paths'

export default function HeroIntro() {
  return (
    <div>
      <p className="inline-flex items-center gap-3 rounded-full bg-feature-bg px-4 py-2 text-sm font-bold text-accent sm:text-[0.9375rem]">
        <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
        Dein digitaler Studienplaner
      </p>
      <h1 className="mt-5 text-[1.875rem] leading-[1.1] font-bold tracking-tight text-ink-soft min-[400px]:text-[2.125rem] sm:text-5xl xl:text-[3.875rem]">
        Dein Studium.
        <br />
        Dein Plan. <span className="whitespace-nowrap text-ink-deep">Dein Flow.</span>
      </h1>
      <p className="mt-5 max-w-[33rem] text-lg leading-relaxed text-ink-muted sm:text-[1.375rem]">
        Organisiere Aufgaben, Module und Abgabefristen an einem Ort. Behalte deinen Fortschritt im Blick und starte
        entspannt in dein Semester.
      </p>
      <div className="mt-8 flex gap-3 sm:gap-4">
        <Button size="hero" to={PATHS.REGISTER}>
          Jetzt registrieren
          <ArrowRight aria-hidden="true" className="size-5" />
        </Button>
        <Button variant="outline" size="hero" to={PATHS.LOGIN}>
          Anmelden
        </Button>
      </div>
    </div>
  )
}
