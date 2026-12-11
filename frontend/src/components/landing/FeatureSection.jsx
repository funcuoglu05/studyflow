import { BarChart3, CalendarCheck, Columns3, Layers } from 'lucide-react'
import FeatureCard from './FeatureCard'

const FEATURES = [
  {
    icon: CalendarCheck,
    tone: 'purple',
    title: 'Aufgaben & Fristen',
    text: 'Abgaben planen und nichts aus dem Blick verlieren.',
  },
  { icon: Layers, tone: 'teal', title: 'Module', text: 'Alle Lehrveranstaltungen übersichtlich organisieren.' },
  {
    icon: Columns3,
    tone: 'purple',
    title: 'Kanban & Kalender',
    text: 'Aufgaben und Termine visuell im Blick behalten.',
  },
  { icon: BarChart3, tone: 'teal', title: 'Statistik', text: 'Deinen Studienfortschritt jederzeit nachvollziehen.' },
]

export default function FeatureSection() {
  return (
    <section aria-labelledby="features-title">
      <h2 id="features-title" className="text-2xl font-bold text-ink sm:text-[1.75rem]">
        Alles, was du für dein Studium brauchst
      </h2>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {FEATURES.map((feature) => (
          <FeatureCard key={feature.title} {...feature} />
        ))}
      </ul>
    </section>
  )
}
