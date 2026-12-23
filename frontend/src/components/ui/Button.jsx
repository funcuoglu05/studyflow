import { Link } from 'react-router-dom'

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-3 rounded-full font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-link/30 disabled:cursor-not-allowed disabled:opacity-70'

const VARIANT_CLASSES = {
  primary:
    'bg-linear-to-r from-brand-purple via-brand-blue to-brand-teal text-white shadow-md hover:brightness-110 disabled:hover:brightness-100',
  secondary: 'border border-border-soft bg-white text-ink hover:bg-icon-bg/40 disabled:hover:bg-white',
  outline: 'border border-accent/40 bg-white text-accent hover:bg-icon-bg/40 disabled:hover:bg-white',
  danger: 'bg-error text-white shadow-md hover:brightness-110 disabled:hover:brightness-100',
  // Zurückhaltender Lösch-Button der Bestätigungsdialoge (Prototyp): hellrosa, zarter Rand, dunkelrote Schrift
  dangerSoft: 'border border-tone-red/25 bg-tone-red-bg text-tone-red hover:border-tone-red/45 disabled:hover:border-tone-red/25',
}

const SIZE_CLASSES = {
  lg: 'h-14 w-full text-button',
  md: 'h-12 w-full',
  inline: 'h-12 px-7 text-lg',
  inlineWide: 'h-12 px-12 text-xl',
  // Bestätigungsdialoge: auf dem Smartphone schmaler, damit beide Buttons nebeneinander passen
  dialog: 'h-12 px-4 text-base whitespace-nowrap sm:px-7 sm:text-lg',
  // Startseite: auf dem Smartphone kleiner, damit zwei Buttons nebeneinander passen
  compact: 'h-9 px-2.5 text-xs min-[400px]:px-3 min-[400px]:text-[0.8125rem] sm:h-12 sm:px-7 sm:text-lg',
  hero: 'h-12 px-4 text-sm whitespace-nowrap min-[400px]:px-5 min-[400px]:text-base sm:h-14 sm:px-9 sm:text-lg',
}

/** Mit `to` ein App-Link, mit `href` ein normaler Link, sonst ein Button – jeweils im gleichen Stil. */
export default function Button({
  variant = 'primary',
  size = 'lg',
  type = 'button',
  className = '',
  href,
  to,
  ...props
}) {
  const classes = `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`
  if (to) return <Link to={to} className={classes} {...props} />
  if (href) return <a href={href} className={classes} {...props} />
  return <button type={type} className={classes} {...props} />
}
