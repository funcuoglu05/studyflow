import { PRIORITY_OPTIONS } from '../../utils/taskDisplay'
import PriorityIcon from './PriorityIcon'
import { TONE_CLASSES } from './taskStyles'

/** Drei Pill-Schalter (Radiogruppe) für Niedrig, Mittel und Hoch. */
export default function PriorityPicker({ value, onChange, error }) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-bold text-ink">Priorität</legend>
      <div className="grid grid-cols-3 gap-1.5 md:flex md:flex-wrap md:gap-3">
        {PRIORITY_OPTIONS.map((option) => (
          <label
            key={option.value}
            className={`inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 px-1 text-sm font-bold md:px-6 md:text-base transition has-checked:border-current has-focus-visible:ring-4 has-focus-visible:ring-link/30 border-transparent ${TONE_CLASSES[option.tone]}`}
          >
            <input
              type="radio"
              name="priority"
              value={option.value}
              checked={value === option.value}
              onChange={onChange}
              className="sr-only"
            />
            <PriorityIcon priority={option.value} />
            {option.label}
          </label>
        ))}
      </div>
      {error && <p className="mt-1 px-1 text-sm text-error">{error}</p>}
    </fieldset>
  )
}
