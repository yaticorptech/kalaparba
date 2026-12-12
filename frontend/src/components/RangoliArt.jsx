// The drawing for the Rangoli competition's part of the page: a rangoli of petals
// and dots in the site's colours. A flower pattern on purpose: the competition does
// not allow rangoli of gods. Decoration, so hidden from screen readers.

const INK = '#0e0b26'
const C = 150 // the centre of the 300 by 300 drawing
const around = (count, offset = 0) => Array.from({ length: count }, (_, i) => `rotate(${offset + (i * 360) / count} ${C} ${C})`)

/** A round rangoli. It turns very slowly (not at all for anyone who has asked for less motion). */
export function RangoliFlower({ className = '' }) {
  return (
    <svg viewBox="0 0 300 300" aria-hidden="true" className={`pointer-events-none ${className}`}>
      <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round" className="origin-center motion-safe:animate-[spin_80s_linear_infinite]">
        {/* The outer ring: sixteen pointed petals, two colours in turn, with a dot between each pair. */}
        {around(16).map((turn, i) => (
          <path key={turn} d="M150 10 Q176 54 150 98 Q124 54 150 10 Z" fill={i % 2 ? 'var(--color-sun)' : 'var(--color-berry)'} transform={turn} />
        ))}
        {around(16, 11.25).map((turn) => (
          <circle key={turn} cx={C} cy="20" r="5.5" fill="#fff" strokeWidth="2.5" transform={turn} />
        ))}

        {/* The middle: a white disc carrying eight petals, then a ring of dots round the heart. */}
        <circle cx={C} cy={C} r="80" fill="#fff" />
        {around(8).map((turn, i) => (
          <path key={turn} d="M150 74 Q174 108 150 140 Q126 108 150 74 Z" fill={i % 2 ? 'var(--color-flame)' : 'var(--color-azure)'} transform={turn} />
        ))}
        {around(8, 22.5).map((turn) => (
          <circle key={turn} cx={C} cy="82" r="4.5" fill={INK} stroke="none" transform={turn} />
        ))}
        <circle cx={C} cy={C} r="26" fill="var(--color-sun)" />
        {around(8).map((turn) => (
          <circle key={turn} cx={C} cy="133" r="3" fill={INK} stroke="none" transform={turn} />
        ))}
        <circle cx={C} cy={C} r="9" fill="var(--color-berry)" />
      </g>
    </svg>
  )
}
