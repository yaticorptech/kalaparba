const COLOURS = ['#ffc61a', '#ff4a2e', '#2f7bff', '#1fbf75', '#ff3d8b']
const SWAGS = 3
const PER_SWAG = 7

// Each swag is a parabola; the wire is drawn in a stretched SVG while the
// bulbs are placed with the same maths so they stay round at any width.
const bulbs = Array.from({ length: SWAGS * PER_SWAG }, (_, i) => {
  const swag = Math.floor(i / PER_SWAG)
  const u = ((i % PER_SWAG) + 0.5) / PER_SWAG
  return { x: ((swag + u) / SWAGS) * 100, drop: 4 * u * (1 - u), colour: COLOURS[i % COLOURS.length], i }
})

/** A garland of fairy lights, like the ones strung through Kadri Park at dusk. */
export default function StringLights({ sag = 46, className = '' }) {
  const wire = Array.from({ length: SWAGS }, (_, s) => {
    const x0 = (s / SWAGS) * 100
    const x1 = ((s + 1) / SWAGS) * 100
    return `M${x0},0 Q${(x0 + x1) / 2},${sag * 2} ${x1},0`
  }).join(' ')

  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`} style={{ height: sag + 16 }}>
      <svg viewBox={`0 0 100 ${sag + 16}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        <path d={wire} fill="none" stroke="rgb(255 255 255 / 0.35)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      {bulbs.map((b) => (
        <span
          key={b.i}
          className={`bulb absolute size-2.5 -translate-x-1/2 rounded-full bg-current ${b.i % 2 ? 'hidden sm:block' : ''}`}
          style={{ left: `${b.x}%`, top: b.drop * sag + 1, color: b.colour, '--d': `${(b.i * 370) % 2400}ms` }}
        />
      ))}
    </div>
  )
}
