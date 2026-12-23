import { Link } from 'react-router-dom'

/** Runder Button nur mit Icon; `label` ist der zugängliche Name. Mit `to` ein App-Link im gleichen Stil. */
export default function IconButton({ icon: Icon, label, to, className = '', sizeClassName = 'size-11', iconClassName = 'size-6', ...props }) {
  const classes = `flex ${sizeClassName} shrink-0 items-center justify-center rounded-full text-accent transition hover:bg-icon-bg/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-link/30 disabled:cursor-not-allowed disabled:opacity-50 ${className}`
  const icon = <Icon aria-hidden="true" className={iconClassName} strokeWidth={1.75} />

  if (to) {
    return (
      <Link to={to} aria-label={label} title={label} className={classes} {...props}>
        {icon}
      </Link>
    )
  }
  return (
    <button type="button" aria-label={label} title={label} className={classes} {...props}>
      {icon}
    </button>
  )
}
