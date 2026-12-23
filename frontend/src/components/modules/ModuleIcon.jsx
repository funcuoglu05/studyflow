import { getModuleTone } from '../../utils/moduleDisplay'
import { MODULE_ICONS, NEUTRAL_ICON } from '../../utils/moduleIconMap'

const TONE_CLASSES = {
  purple: 'bg-tone-purple-bg text-accent',
  teal: 'bg-tone-teal-bg text-tone-teal',
}

const SIZE_CLASSES = {
  regular: { frame: 'size-10.5 rounded-full md:size-18', icon: 'size-6 md:size-9' },
  // Kleine Variante für Listen (Dashboard "Module auf einen Blick")
  small: { frame: 'size-8 rounded-lg md:size-9 md:rounded-xl lg:size-8 lg:rounded-lg', icon: 'size-4.5 md:size-5' },
  // Kanban-Karte: Smartphone und Tablet 32 px, ab 1024 px 48 px
  kanban: { frame: 'size-8 rounded-full lg:size-12', icon: 'size-4.5 lg:size-6' },
}

/** Zeigt das vom Backend gespeicherte Icon (aus Modulname und Kürzel bestimmt). */
export default function ModuleIcon({ module, size = 'regular' }) {
  const Icon = MODULE_ICONS[module.icon] ?? MODULE_ICONS[NEUTRAL_ICON]
  const toneClasses = TONE_CLASSES[getModuleTone(module.id)]
  const sizes = SIZE_CLASSES[size]

  return (
    <span className={`flex shrink-0 items-center justify-center ${sizes.frame} ${toneClasses}`}>
      <Icon aria-hidden="true" className={sizes.icon} strokeWidth={1.75} />
    </span>
  )
}
