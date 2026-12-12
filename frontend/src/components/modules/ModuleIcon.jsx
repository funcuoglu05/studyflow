import { getModuleTone } from '../../utils/moduleDisplay'
import { MODULE_ICONS, NEUTRAL_ICON } from '../../utils/moduleIconMap'

const TONE_CLASSES = {
  purple: 'bg-tone-purple-bg text-accent',
  teal: 'bg-tone-teal-bg text-tone-teal',
}

/** Zeigt das vom Backend gespeicherte Icon (aus Modulname und Kürzel bestimmt). */
export default function ModuleIcon({ module }) {
  const Icon = MODULE_ICONS[module.icon] ?? MODULE_ICONS[NEUTRAL_ICON]
  const toneClasses = TONE_CLASSES[getModuleTone(module.id)]

  return (
    <span className={`flex size-13 shrink-0 items-center justify-center rounded-full md:size-18 ${toneClasses}`}>
      <Icon aria-hidden="true" className="size-7 md:size-9" strokeWidth={1.75} />
    </span>
  )
}
