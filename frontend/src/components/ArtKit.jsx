// The painter's table: brushes, a palette, a pencil, splats of paint and
// swatches of colour, drawn in the same thick ink line as the rest of the page.
// Everything here is decoration and is hidden from screen readers.
import { PALETTE, useAccent } from '../lib/accent'
import { SPLATS } from './paint-shapes'

const INK = '#0e0b26'
const LINE = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' }

/** A round brush, bristles down, loaded with `paint` (the visitor's chosen colour unless told otherwise). */
export function Paintbrush({ paint = 'var(--accent)', handle = 'var(--color-azure)', className = '', style }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 220" className={className} style={style}>
      <path d="M24 5 C30 5 33 12 32.5 26 L30 128 H18 L15.5 26 C15 12 18 5 24 5 Z" fill={handle} {...LINE} />
      <path d="M21 30 L22.5 112" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
      <circle cx="24" cy="17" r="2.6" fill={INK} />
      <rect x="15" y="126" width="18" height="30" rx="3" fill="#e9ebf4" {...LINE} />
      <path d="M15 136 H33 M15 147 H33" fill="none" stroke={INK} strokeWidth="2.2" />
      <path d="M15 156 H33 C37 172 34 190 24 213 C14 190 11 172 15 156 Z" fill={paint} {...LINE} />
      <path d="M21 164 C19.5 176 21 188 24 198" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  )
}

/** A flat brush for broad strokes. */
export function FlatBrush({ paint = 'var(--accent)', handle = 'var(--color-flame)', className = '', style }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 220" className={className} style={style}>
      <path d="M32 5 C38 5 40 12 39.5 24 L41 112 H23 L24.5 24 C24 12 26 5 32 5 Z" fill={handle} {...LINE} />
      <path d="M29 28 L29.5 100" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
      <path d="M23 112 H41 L50 128 V152 H14 V128 Z" fill="#e9ebf4" {...LINE} />
      <path d="M14 140 H50" fill="none" stroke={INK} strokeWidth="2.2" />
      <path d="M14 152 H50 L52 204 C46 211 40 204 34 210 C28 215 22 205 12 209 Z" fill={paint} {...LINE} />
      <path d="M24 160 V192 M33 160 V196 M42 160 V190" fill="none" stroke={INK} strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/** A sharpened pencil, point down. */
export function Pencil({ colour = 'var(--color-sun)', className = '', style }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 220" className={className} style={style}>
      <rect x="9" y="5" width="22" height="26" rx="7" fill="var(--color-berry)" {...LINE} />
      <rect x="9" y="26" width="22" height="16" fill="#e9ebf4" {...LINE} />
      <path d="M9 34 H31" fill="none" stroke={INK} strokeWidth="2.2" />
      <rect x="9" y="42" width="22" height="134" fill={colour} {...LINE} />
      <path d="M16.3 42 V176 M23.7 42 V176" fill="none" stroke={INK} strokeOpacity="0.3" strokeWidth="2" />
      <path d="M9 176 H31 L20 213 Z" fill="var(--color-canvas-deep)" {...LINE} />
      <path d="M16.4 201 H23.6 L20 213 Z" fill={INK} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

// Where each dab of paint sits on the palette, clockwise from the thumb hole.
const DABS = [
  [46, 68, 14],
  [80, 40, 15],
  [122, 34, 15],
  [158, 54, 14],
  [164, 94, 12],
]

/**
 * A wooden palette holding the five paints of the site. The dabs are live:
 * touching one picks that paint, like the row of pots (which is the control
 * that keyboards and screen readers use).
 */
export function PaintPalette({ board = 'var(--color-canvas-deep)', className = '', style }) {
  const { accent, setAccent } = useAccent()
  return (
    <svg aria-hidden="true" viewBox="0 0 200 164" className={className} style={style}>
      <path
        d="M100 12 C150 8 190 40 188 84 C186 120 160 132 140 124 C124 118 112 124 114 138 C116 152 96 158 70 152 C30 142 8 110 12 74 C16 36 56 15 100 12 Z M62 100 C52 100 46 107 49 114 C52 121 64 122 71 117 C78 112 73 100 62 100 Z"
        fillRule="evenodd"
        fill={board}
        {...LINE}
      />
      {PALETTE.map((paint, i) => {
        const [x, y, r] = DABS[i]
        const selected = paint.key === accent
        return (
          <g key={paint.key} onClick={() => setAccent(paint.key)} className="cursor-pointer transition-transform duration-200 hover:scale-110" style={{ transformOrigin: `${x}px ${y}px`, transformBox: 'view-box' }}>
            <circle cx={x} cy={y} r={selected ? r + 2 : r} fill={paint.hex} stroke={INK} strokeWidth={selected ? 4 : 3} />
            <path d={`M${x - r * 0.45} ${y - r * 0.2} A${r * 0.5} ${r * 0.5} 0 0 1 ${x - r * 0.05} ${y - r * 0.55}`} fill="none" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        )
      })}
    </svg>
  )
}

/** A splat of paint. Colour it with a text colour class; `shape` picks one of three. */
export function Splat({ shape = 0, className = '', style }) {
  const { d, arms, drops } = SPLATS[shape % SPLATS.length]
  return (
    <svg aria-hidden="true" viewBox="0 0 200 200" fill="currentColor" className={`pointer-events-none ${className}`} style={style}>
      {arms.map(([x, y, width], i) => (
        <path key={i} d={`M100 100 L${x} ${y}`} stroke="currentColor" strokeWidth={width} strokeLinecap="round" />
      ))}
      <path d={d} />
      {drops.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} />
      ))}
    </svg>
  )
}

/** Two brushes crossed over a splat of paint, as wide as the box it is put in; `splat` is the splat's colour class. */
export function CrossedBrushes({ splat = 'text-flame', className = '' }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none relative aspect-square ${className}`}>
      <Splat shape={2} className={`absolute inset-0 size-full ${splat}`} />
      <FlatBrush handle="var(--color-sun)" className="absolute left-1/2 top-1/2 h-[92%] -translate-x-1/2 -translate-y-1/2 rotate-[38deg]" />
      <Paintbrush className="absolute left-1/2 top-1/2 h-[92%] -translate-x-1/2 -translate-y-1/2 -rotate-[38deg]" />
    </div>
  )
}

/** A jar of tools, tips up, the way they wait on a painter's table. Give the box a width. */
export function BrushPot({ className = '' }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none relative aspect-[5/7] ${className}`}>
      <Pencil className="absolute bottom-[14%] left-[8%] h-[86%] rotate-[168deg]" />
      <FlatBrush className="absolute bottom-[16%] left-[30%] h-[84%] rotate-180" />
      <Paintbrush className="absolute bottom-[14%] right-[6%] h-[86%] rotate-[194deg]" />
      <div className="absolute inset-x-[8%] bottom-0 h-[36%] overflow-hidden rounded-b-2xl rounded-t-md border-[2.5px] border-ink bg-white shadow-[4px_4px_0_0_var(--color-ink)]">
        <div className="absolute inset-x-0 top-[30%] h-[28%] border-y-[2.5px] border-ink bg-azure" />
      </div>
    </div>
  )
}

const SWATCH_TURNS = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', '-rotate-1']

/** A painter's test card: one pull of the brush in each of the five paints. */
export function Swatches({ className = '', stroke = 'h-3.5 w-16' }) {
  return (
    <div aria-hidden="true" className={`flex flex-wrap items-center gap-x-1.5 gap-y-2 ${className}`}>
      {PALETTE.map((paint, i) => (
        <span key={paint.key} className={`paint-stroke block ${stroke} ${SWATCH_TURNS[i]}`} style={{ backgroundColor: paint.hex }} />
      ))}
    </div>
  )
}
