import { Check, ListChecks } from 'lucide-react'

// Inhalt je Fall wie im Prototyp (Naechste_Abgaben_leer.png); Farben wie die Kacheln "Offen gesamt" bzw. "Anstehend"
const EMPTY_STATES = Object.freeze({
  allDone: {
    icon: Check,
    iconClassName: 'size-[30px]',
    tone: 'bg-tone-teal-bg text-tone-teal',
    title: 'Alle Aufgaben erledigt!',
    text: 'Gut gemacht! Gerade steht nichts an.',
  },
  noTasks: {
    icon: ListChecks,
    iconClassName: 'size-7',
    tone: 'bg-tone-purple-bg text-accent',
    title: 'Noch keine Aufgaben',
    text: 'Lege über „Neue Aufgabe“ deine erste Aufgabe an.',
  },
})

/** Leerer Zustand von "Nächste Abgaben": mittig im freien Bereich der Karte, blendet dezent ein. */
export default function NextDeadlinesEmpty({ hasAnyTask }) {
  const { icon: Icon, iconClassName, tone, title, text } = EMPTY_STATES[hasAnyTask ? 'allDone' : 'noTasks']
  return (
    <div className="flex flex-col items-center justify-center py-4 text-center motion-safe:animate-fade-in lg:flex-1">
      <span className={`flex size-14 items-center justify-center rounded-full ${tone}`}>
        <Icon aria-hidden="true" className={iconClassName} strokeWidth={2.25} />
      </span>
      <h3 className="mt-3 text-lg font-bold text-ink">{title}</h3>
      <p className="mt-0.5 text-[15px] text-ink-muted">{text}</p>
    </div>
  )
}
