import { TriangleAlert } from 'lucide-react'

/** Rückfrage im Dialog, bevor eine Aufgabe mit vergangener Frist gespeichert wird. */
export default function PastDeadlineNotice() {
  return (
    <p role="alert" className="flex items-start gap-2 rounded-2xl bg-tone-orange-bg px-4 py-3 text-ink">
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-tone-orange" strokeWidth={2} />
      Die Abgabefrist liegt in der Vergangenheit. Möchtest du die Aufgabe trotzdem speichern?
    </p>
  )
}
