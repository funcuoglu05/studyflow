import dashboardPreview from '../../assets/landing/dashboard-preview.png'

const WINDOW_DOTS = ['bg-brand-purple/70', 'bg-wave-purple', 'bg-brand-teal/70']

/** Beispielbild des Dashboards in einem angedeuteten Browserfenster. */
export default function DashboardPreview() {
  return (
    <figure className="rounded-card border border-border-soft bg-white p-3 shadow-card sm:p-4">
      <figcaption className="flex items-center justify-between gap-4 px-2 pb-3 text-xs text-ink-muted sm:text-sm">
        <span aria-hidden="true" className="flex gap-1.5">
          {WINDOW_DOTS.map((color) => (
            <span key={color} className={`size-2.5 rounded-full ${color}`} />
          ))}
        </span>
        Dein Dashboard · Beispielansicht
      </figcaption>
      <img
        src={dashboardPreview}
        alt="Beispielansicht des StudyFlow-Dashboards"
        width={617}
        height={346}
        className="h-auto w-full rounded-2xl"
      />
    </figure>
  )
}
