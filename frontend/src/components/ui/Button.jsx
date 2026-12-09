const BASE_CLASSES =
  'inline-flex w-full items-center justify-center gap-3 rounded-full transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-link/30 disabled:cursor-not-allowed'

const VARIANT_CLASSES = {
  primary:
    'h-14 bg-linear-to-r from-brand-purple via-brand-blue to-brand-teal text-button font-bold text-white shadow-md hover:brightness-110 disabled:opacity-70 disabled:hover:brightness-100',
  secondary:
    'h-12 border border-border-soft bg-white font-bold text-ink hover:bg-icon-bg/40 disabled:opacity-70 disabled:hover:bg-white',
}

export default function Button({ variant = 'primary', type = 'button', className = '', href, ...props }) {
  const classes = `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`
  if (href) return <a href={href} className={classes} {...props} />
  return <button type={type} className={classes} {...props} />
}
