const VARIANT_CLASSES = {
  circle: {
    tile: 'rounded-full bg-feature-circle-bg [--bar-fill:var(--color-feature-bar-fill)]',
    icon: 'text-feature-circle-icon',
  },
  square: {
    tile: 'rounded-2xl border border-feature-border bg-feature-bg',
    icon: 'text-feature-icon',
  },
}

export default function FeatureItem({ icon: Icon, label, variant = 'square' }) {
  const styles = VARIANT_CLASSES[variant]

  return (
    <li className="flex w-32 flex-col items-center gap-2 text-center">
      <span className={`flex size-16 items-center justify-center ${styles.tile}`}>
        <Icon aria-hidden="true" className={`size-7.5 ${styles.icon}`} strokeWidth={2} />
      </span>
      <span className="whitespace-pre-line font-bold leading-tight text-ink">{label}</span>
    </li>
  )
}
