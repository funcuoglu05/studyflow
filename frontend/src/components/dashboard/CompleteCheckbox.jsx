import { Check } from 'lucide-react'

/** Kästchen "als erledigt markieren"; beschriftet mit dem Aufgabentitel. `checked`: lila mit weißem Häkchen. */
export default function CompleteCheckbox({ task, checked = false, disabled, onComplete }) {
  return (
    <span className="relative z-1 flex size-6 shrink-0">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={() => onComplete(task)}
        aria-label={`„${task.title}“ als erledigt markieren`}
        className="peer size-6 cursor-pointer appearance-none rounded-md border-2 border-ink-muted/80 bg-white transition-colors hover:border-accent checked:border-check checked:bg-check focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-link/30 disabled:cursor-wait motion-reduce:transition-none"
      />
      <Check
        aria-hidden="true"
        className="pointer-events-none absolute inset-0.5 hidden size-5 text-white peer-checked:block"
        strokeWidth={3}
      />
    </span>
  )
}
