// Drawings for the Mehendi competition's part of the page: a hand with a mehendi
// design on it and the cone that draws it, and a mandala for the background.
// All decoration, so hidden from screen readers.

const INK = '#0e0b26'
const HENNA = '#8f2b10' // the red-brown of mehendi once it has dried
const SKIN = '#ffe3c2'

// The four fingers, as [left edge, fingertip]; each is 27 wide. The thumb is the same shape, turned.
const FINGERS = [
  [66, 62],
  [97, 40],
  [128, 52],
  [159, 86],
]
const THUMB = 'translate(76 236) rotate(-32)'
const PALM = [126, 212] // the centre of the design on the palm

/** The hand's outline: drawn once thick and dark, then again on top in the skin colour, which leaves one clean edge. */
const Hand = (props) => (
  <g {...props}>
    {FINGERS.map(([x, top]) => (
      <rect key={x} x={x} y={top} width="27" height={190 - top} rx="13.5" />
    ))}
    <rect x="-15" y="-94" width="30" height="110" rx="15" transform={THUMB} />
    <rect x="66" y="140" width="120" height="142" rx="36" />
    <rect x="90" y="250" width="72" height="90" rx="8" />
  </g>
)

/** An open hand with mehendi on the fingers, palm and wrist, and a cone finishing the design. */
export function HennaHand({ className = '' }) {
  const [cx, cy] = PALM
  return (
    <svg viewBox="0 0 270 322" aria-hidden="true" className={`pointer-events-none ${className}`}>
      <Hand fill={INK} stroke={INK} strokeWidth="7" strokeLinejoin="round" />
      <Hand fill={SKIN} />

      <g fill="none" stroke={HENNA} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {/* Each finger: a dipped tip, two rings, a row of dots and a leaf. */}
        {FINGERS.map(([x, top]) => (
          <g key={x}>
            <path d={`M${x} ${top + 25} V${top + 13.5} a13.5 13.5 0 0 1 27 0 V${top + 25} Z`} fill={HENNA} stroke="none" />
            <path d={`M${x + 3} ${top + 32} h21 M${x + 3} ${top + 38} h21`} />
            {[6.5, 13.5, 20.5].map((dx) => (
              <circle key={dx} cx={x + dx} cy={top + 46} r="1.7" fill={HENNA} stroke="none" />
            ))}
            <path d={`M${x + 13.5} ${top + 52} l5.5 8 l-5.5 8 l-5.5 -8 Z`} />
          </g>
        ))}
        <g transform={THUMB}>
          <path d="M-15 -68 V-79 a15 15 0 0 1 30 0 V-68 Z" fill={HENNA} stroke="none" />
          <path d="M-12 -61 h24 M-12 -55 h24" />
          {[-7, 0, 7].map((dx) => (
            <circle key={dx} cx={dx} cy={-47} r="1.7" fill={HENNA} stroke="none" />
          ))}
        </g>

        {/* The palm: a flower inside two rings, with a ring of dots round it. */}
        <circle cx={cx} cy={cy} r="6.5" fill={HENNA} stroke="none" />
        <circle cx={cx} cy={cy} r="12" />
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse key={i} cx={cx} cy={cy - 22} rx="5.5" ry="9" transform={`rotate(${i * 45} ${cx} ${cy})`} />
        ))}
        <circle cx={cx} cy={cy} r="33" />
        {Array.from({ length: 16 }, (_, i) => (
          <circle key={i} cx={cx} cy={cy - 39.5} r="1.8" fill={HENNA} stroke="none" transform={`rotate(${i * 22.5} ${cx} ${cy})`} />
        ))}

        {/* The wrist: a bracelet of two lines with beads between them. */}
        <path d="M93 287 h66 M93 303 h66" />
        {Array.from({ length: 8 }, (_, i) => (
          <circle key={i} cx={98 + i * 8} cy={295} r="2.2" fill={HENNA} stroke="none" />
        ))}
      </g>

      {/* The cone, its tip on the outer ring of the design. */}
      <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round">
        <path d="M146 236 L233.5 318 L257.5 281 Z" fill="#ffc61a" />
        <path d="M194.5 281.5 L209.5 258 M214.5 300 L233.5 270.5" fill="none" stroke="#ff4a2e" strokeWidth="6" strokeLinecap="butt" />
        <path d="M146 236 L233.5 318 L257.5 281 Z" fill="none" />
      </g>
    </svg>
  )
}

/** A mandala in line, in the current text colour: for a corner of the section. */
export function Mandala({ className = '' }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" className={`pointer-events-none ${className}`}>
      <circle cx="100" cy="100" r="97" />
      <circle cx="100" cy="100" r="90" strokeDasharray="1 7" strokeLinecap="round" strokeWidth="3" />
      {Array.from({ length: 16 }, (_, i) => (
        <ellipse key={i} cx="100" cy="34" rx="9.5" ry="20" transform={`rotate(${i * 22.5} 100 100)`} />
      ))}
      <circle cx="100" cy="100" r="46" />
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={i} cx="100" cy="72" rx="9" ry="17" transform={`rotate(${i * 45} 100 100)`} />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <circle key={i} cx="100" cy="60" r="2.4" fill="currentColor" stroke="none" transform={`rotate(${22.5 + i * 45} 100 100)`} />
      ))}
      <circle cx="100" cy="100" r="11" />
      <circle cx="100" cy="100" r="4.5" fill="currentColor" stroke="none" />
    </svg>
  )
}
