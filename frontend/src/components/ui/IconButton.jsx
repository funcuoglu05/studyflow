/** Runder Button nur mit Icon; `label` ist der zugängliche Name. */
export default function IconButton({ icon: Icon, label, className = '', sizeClassName = 'size-11', iconClassName = 'size-6', ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`flex ${sizeClassName} shrink-0 items-center justify-center rounded-full text-accent transition hover:bg-icon-bg/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-link/30 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    >
      <Icon aria-hidden="true" className={iconClassName} strokeWidth={1.75} />
    </button>
  )
}
