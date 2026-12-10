const BARS = [
  { x: 4, height: 6 },
  { x: 10, height: 11 },
  { x: 16, height: 17 },
]
const BAR_WIDTH = 4
const BASELINE_Y = 21
// Füllung über CSS-Variable steuerbar (z. B. aus der Kachel-Variante); ohne Variable nur Umriss.
const BAR_FILL_STYLE = { fill: 'var(--bar-fill, none)' }

export default function ProgressBarsIcon({ strokeWidth = 2, ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      style={BAR_FILL_STYLE}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
      {...props}
    >
      {BARS.map(({ x, height }) => (
        <rect key={x} x={x} y={BASELINE_Y - height} width={BAR_WIDTH} height={height} rx={1} />
      ))}
    </svg>
  )
}
