// The drawing for the stall booking part of the page: a stall with a striped awning,
// its table set out with mehendi cones. Decoration, so hidden from screen readers.

const INK = '#0e0b26'
const STRIPES = 6
// The awning narrows towards the top: each stripe runs from the roof line down to the front edge.
const top = (i) => 62 + (i * 176) / STRIPES
const front = (i) => 30 + i * 40

export function StallTent({ className = '' }) {
  return (
    <svg viewBox="0 0 300 300" aria-hidden="true" className={`pointer-events-none ${className}`}>
      <g stroke={INK} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        {/* The posts and the cloth behind the table. */}
        <rect x="64" y="104" width="172" height="96" fill="#fff5df" />
        <rect x="50" y="104" width="14" height="160" fill="#fff" />
        <rect x="236" y="104" width="14" height="160" fill="#fff" />

        {/* The awning: six stripes, each ending in a scallop. */}
        {Array.from({ length: STRIPES }, (_, i) => {
          const fill = i % 2 ? '#fff' : 'var(--color-flame)'
          return (
            <g key={i} fill={fill}>
              <path d={`M${front(i)} 104 a20 20 0 0 0 40 0 Z`} />
              <path d={`M${top(i)} 40 L${top(i + 1)} 40 L${front(i + 1)} 104 L${front(i)} 104 Z`} />
            </g>
          )
        })}

        {/* Mehendi cones standing on the table. */}
        <path d="M96 190 L108 142 L120 190 Z" fill="var(--color-berry)" />
        <path d="M138 190 L150 134 L162 190 Z" fill="var(--color-leaf)" />
        <path d="M180 190 L192 142 L204 190 Z" fill="var(--color-berry)" />

        {/* The table and its cloth, with a flower on the front. */}
        <rect x="40" y="204" width="220" height="60" fill="var(--color-sun)" />
        <rect x="32" y="190" width="236" height="16" rx="4" fill="#fff" />
        <circle cx="150" cy="235" r="15" fill="#fff" />
        <circle cx="150" cy="235" r="5.5" fill="var(--color-berry)" strokeWidth="3" />
        <path d="M22 264 H278" fill="none" />
      </g>
    </svg>
  )
}
