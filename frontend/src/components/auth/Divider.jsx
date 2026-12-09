export default function Divider({ label }) {
  return (
    <div className="flex items-center gap-4 text-sm text-ink-soft">
      <span className="h-px flex-1 bg-border-soft" />
      <span>{label}</span>
      <span className="h-px flex-1 bg-border-soft" />
    </div>
  )
}
