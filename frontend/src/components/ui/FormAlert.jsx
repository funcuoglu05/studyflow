const VARIANTS = {
  error: { role: 'alert', className: 'bg-error/10 text-error' },
  success: { role: 'status', className: 'bg-brand-teal/15 text-ink' },
}

export default function FormAlert({ message, variant = 'error' }) {
  if (!message) return null
  const { role, className } = VARIANTS[variant]
  return (
    <p role={role} className={`rounded-2xl px-4 py-2 text-sm ${className}`}>
      {message}
    </p>
  )
}
