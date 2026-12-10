// Icon-Farbe ist für alle Varianten gleich; die Variante bestimmt Form, Hintergrund
// und ob das Balken-Icon gefüllt ist (nur Kreis) oder nur als Umriss erscheint.
const TILE_COLOR_CLASSES = 'text-feature-icon'

const VARIANT_TILE_CLASSES = {
  circle: 'rounded-full bg-feature-circle-bg [--bar-fill:var(--color-feature-bar-fill)]',
  square: 'rounded-2xl border border-feature-border bg-feature-bg',
}

export default function FeatureItem({ icon: Icon, label, variant = 'square' }) {
  return (
    <li className="flex w-32 flex-col items-center gap-2 text-center">
      <span
        className={`flex size-16 items-center justify-center ${TILE_COLOR_CLASSES} ${VARIANT_TILE_CLASSES[variant]}`}
      >
        <Icon aria-hidden="true" className="size-7.5" strokeWidth={2} />
      </span>
      <span className="whitespace-pre-line font-bold leading-tight text-ink">{label}</span>
    </li>
  )
}
