import { Brush } from 'lucide-react'

// The long canvas in the record band: one continuous painting on "Nature and
// Culture", far wider than the page. As the reader scrolls, the brush crosses
// the window, the pencil sketch behind it turns to colour, and the canvas
// slides past so that the whole length goes by.
//
// It is an illustration drawn here in SVG, not a photograph of the children's
// canvas. Everything is laid out in a 3000 × 200 box; x runs along the canvas.

const W = 3000
const H = 200

const INK = 'var(--color-ink)'
const SUN = 'var(--color-sun)'
const FLAME = 'var(--color-flame)'
const AZURE = 'var(--color-azure)'
const LEAF = 'var(--color-leaf)'
const BERRY = 'var(--color-berry)'
const CREAM = '#fff6e0'
const WOOD = '#8a5a2b'
const PINE = '#178a55'
const TILE = '#d9482b'
const SAND = '#f3d9a4'
const SKIN = ['#f2b98a', '#c98a5e', '#e8a877', '#a86b45', '#f6c9a0']

const outline = { stroke: INK, strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' }

// ---- The land -------------------------------------------------------------

const SHORE = 2180 // where the grass ends and the beach begins
const SEA_LEVEL = 152
/** Height of the grass at a point along the canvas. Things on land stand on this. */
const ground = (x) => 157 - 5 * Math.sin(x / 140) - 2 * Math.sin(x / 37)
const farHills = (x) => 112 - 32 * Math.abs(Math.sin(x / 170)) - 9 * Math.sin(x / 60) + Math.max(0, x - 950) * 0.18
const midHills = (x) => 133 - 14 * Math.sin(x / 95 + 2) - 6 * Math.sin(x / 33) + Math.max(0, x - 1900) * 0.1
const seaTop = (x) => SEA_LEVEL + 2.5 * Math.sin(x / 16)

/** A filled shape whose top edge follows `top` from x0 to x1 and whose bottom is the canvas edge. */
function ridge(top, x0, x1, step = 12) {
  let d = `M${x0} ${H}`
  for (let x = x0; x <= x1; x += step) d += ` L${x} ${top(x).toFixed(1)}`
  return `${d} L${x1} ${top(x1).toFixed(1)} L${x1} ${H} Z`
}

// ---- Things that appear more than once --------------------------------------

function Cloud({ x, y, s = 1, fill = '#fff' }) {
  return (
    <g fill={fill} opacity="0.92">
      <ellipse cx={x} cy={y} rx={26 * s} ry={9 * s} />
      <circle cx={x - 10 * s} cy={y - 6 * s} r={9 * s} />
      <circle cx={x + 4 * s} cy={y - 9 * s} r={12 * s} />
      <circle cx={x + 17 * s} cy={y - 4 * s} r={7 * s} />
    </g>
  )
}

function Birds({ x, y, n = 3 }) {
  return (
    <g fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const [bx, by] = [x + i * 22, y + (i % 2 ? 9 : 0) - i * 3]
        return <path key={i} d={`M${bx - 7} ${by - 3} Q${bx - 3} ${by - 7} ${bx} ${by} Q${bx + 3} ${by - 7} ${bx + 7} ${by - 3}`} />
      })}
    </g>
  )
}

function Tree({ x, s = 1, fill = LEAF }) {
  const y = ground(x)
  return (
    <g>
      <rect x={x - 3.5 * s} y={y - 34 * s} width={7 * s} height={36 * s} rx="2" fill={WOOD} />
      <circle cx={x - 15 * s} cy={y - 40 * s} r={15 * s} fill={fill} />
      <circle cx={x + 15 * s} cy={y - 40 * s} r={15 * s} fill={fill} />
      <circle cx={x} cy={y - 54 * s} r={21 * s} fill={fill} />
      <circle cx={x - 7 * s} cy={y - 60 * s} r={6 * s} fill="#fff" opacity="0.22" />
    </g>
  )
}

function Palm({ x, lean = 10, h = 74, base }) {
  const y = base ?? ground(x)
  const [tx, ty] = [x + lean, y - h]
  const fronds = [-168, -140, -112, -84, -56, -28, -8]
  return (
    <g fill="none" strokeLinecap="round">
      <path d={`M${x} ${y + 2} Q${x + lean * 0.2} ${y - h * 0.55} ${tx} ${ty}`} stroke={WOOD} strokeWidth="6" />
      {fronds.map((deg) => {
        const a = (deg * Math.PI) / 180
        const [dx, dy] = [Math.cos(a) * 30, Math.sin(a) * 22 + 12]
        return <path key={deg} d={`M${tx} ${ty} q${(dx * 0.5).toFixed(1)} ${(dy * 0.5 - 13).toFixed(1)} ${dx.toFixed(1)} ${dy.toFixed(1)}`} stroke={PINE} strokeWidth="5" />
      })}
      <circle cx={tx - 3} cy={ty + 4} r="3.5" fill={WOOD} />
      <circle cx={tx + 4} cy={ty + 5} r="3.5" fill={WOOD} />
    </g>
  )
}

function Flowers({ x0, x1, step = 26 }) {
  const colours = [BERRY, SUN, '#fff', FLAME]
  const items = []
  for (let x = x0, i = 0; x <= x1; x += step, i += 1) {
    const y = ground(x) + 14 + (i % 3) * 7
    items.push(
      <g key={x}>
        <path d={`M${x} ${y + 9} V${y}`} stroke={PINE} strokeWidth="2" strokeLinecap="round" />
        <circle cx={x} cy={y - 2} r="4.5" fill={colours[i % colours.length]} />
        <circle cx={x} cy={y - 2} r="1.6" fill={i % 4 === 1 ? FLAME : SUN} />
      </g>,
    )
  }
  return <g>{items}</g>
}

/** A child, standing. `dress` picks a frock or a shirt and shorts. */
function Child({ x, colour, skin, dress }) {
  const y = ground(x) + 6
  return (
    <g {...outline}>
      <path d={`M${x - 4} ${y - 15} V${y} M${x + 4} ${y - 15} V${y}`} strokeWidth="3" fill="none" />
      {dress ? (
        <path d={`M${x - 11} ${y - 13} L${x - 5} ${y - 38} H${x + 5} L${x + 11} ${y - 13} Z`} fill={colour} />
      ) : (
        <rect x={x - 7} y={y - 38} width="14" height="25" rx="3" fill={colour} />
      )}
      <circle cx={x} cy={y - 46} r="8" fill={skin} />
      <path d={`M${x - 8} ${y - 47} a8 8 0 0 1 16 0 q-8 -5 -16 0 Z`} fill={INK} />
    </g>
  )
}

// ---- The scenes, left to right ----------------------------------------------

function Sunrise() {
  const [cx, cy] = [170, 96]
  return (
    <g>
      <g stroke={SUN} strokeWidth="5" strokeLinecap="round">
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2
          return <path key={i} d={`M${(cx + Math.cos(a) * 56).toFixed(1)} ${(cy + Math.sin(a) * 56).toFixed(1)} L${(cx + Math.cos(a) * 72).toFixed(1)} ${(cy + Math.sin(a) * 72).toFixed(1)}`} />
        })}
      </g>
      <circle cx={cx} cy={cy} r="46" fill={SUN} />
      <circle cx={cx} cy={cy} r="34" fill="#ffd95c" />
    </g>
  )
}

function Waterfall() {
  return (
    <g>
      <path d="M716 112 C720 140 716 160 700 200 L800 200 C776 168 752 140 744 112 Z" fill="#5fb4ff" />
      <path d="M724 122 C728 150 726 170 720 196 M736 122 C744 150 754 172 770 196" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
      <path d="M690 196 q10 -8 20 0 q10 -8 20 0 M760 197 q10 -8 20 0 q10 -8 20 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}

function Paddy() {
  const blades = []
  for (let row = 0; row < 3; row += 1) {
    for (let x = 838 + row * 5; x < 1000; x += 11) {
      const y = ground(x) + 14 + row * 11
      blades.push(<path key={`${row}-${x}`} d={`M${x} ${y} l3 -9 M${x + 4} ${y} l-1 -8`} />)
    }
  }
  return (
    <g>
      <path d={`M826 ${ground(826) + 6} L1008 ${ground(1008) + 6} L1022 ${H} L806 ${H} Z`} fill="#8fdc7f" />
      <g stroke="#e8c93a" strokeWidth="2.5" strokeLinecap="round" fill="none">
        {blades}
      </g>
    </g>
  )
}

/** A house with a tiled roof. */
function House({ x }) {
  const y = ground(x) + 3
  return (
    <g {...outline}>
      <rect x={x - 34} y={y - 36} width="68" height="36" fill={CREAM} />
      <rect x={x - 7} y={y - 24} width="14" height="24" fill={WOOD} />
      <rect x={x + 14} y={y - 27} width="13" height="12" fill={AZURE} />
      <rect x={x - 27} y={y - 27} width="13" height="12" fill={AZURE} />
      <path d={`M${x - 46} ${y - 36} L${x} ${y - 68} L${x + 46} ${y - 36} Z`} fill={TILE} />
      <path d={`M${x - 30} ${y - 47} H${x + 30} M${x - 15} ${y - 57} H${x + 15}`} strokeWidth="1.5" fill="none" opacity="0.6" />
    </g>
  )
}

function Temple({ x }) {
  const y = ground(x) + 4
  // The tower: tiers that narrow as they rise, each [width at its foot, height, colour].
  const tiers = [
    [84, 22, SUN],
    [66, 22, FLAME],
    [50, 20, BERRY],
    [36, 16, SUN],
  ]
  let top = y - 46
  const tower = tiers.map(([width, height, fill], i) => {
    const next = tiers[i + 1]?.[0] ?? 24
    const foot = top
    top -= height
    return (
      <g key={i}>
        <path d={`M${x - width / 2} ${foot} L${x - next / 2 - 2} ${top} H${x + next / 2 + 2} L${x + width / 2} ${foot} Z`} fill={fill} />
        {[-1, 0, 1].map((k) => (
          <circle key={k} cx={x + (k * width) / 4} cy={foot - height / 2} r="2.4" fill={INK} stroke="none" />
        ))}
      </g>
    )
  })
  return (
    <g {...outline}>
      {/* The flag post beside the temple. */}
      <path d={`M${x + 96} ${y} V${y - 96}`} stroke="#c98a1b" strokeWidth="4" />
      <path d={`M${x + 98} ${y - 96} l26 9 l-26 9 Z`} fill={FLAME} />
      {/* The lamp pillar. */}
      <path d={`M${x - 104} ${y} V${y - 84}`} stroke={WOOD} strokeWidth="4" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <ellipse cx={x - 104} cy={y - 18 - i * 16} rx={15 - i * 2.2} ry="3" fill="#c98a1b" />
          <circle cx={x - 104 - (13 - i * 2.2)} cy={y - 23 - i * 16} r="2.6" fill={SUN} stroke="none" />
          <circle cx={x - 104 + (13 - i * 2.2)} cy={y - 23 - i * 16} r="2.6" fill={SUN} stroke="none" />
        </g>
      ))}
      <rect x={x - 72} y={y - 10} width="144" height="10" fill={SAND} />
      <rect x={x - 58} y={y - 46} width="116" height="36" fill={CREAM} />
      <path d={`M${x - 36} ${y - 46} V${y - 10} M${x + 36} ${y - 46} V${y - 10}`} fill="none" />
      <path d={`M${x - 11} ${y - 10} V${y - 30} a11 11 0 0 1 22 0 V${y - 10} Z`} fill={INK} />
      {tower}
      <path d={`M${x - 14} ${top} a14 13 0 0 1 28 0 Z`} fill={FLAME} />
      <path d={`M${x} ${top - 13} V${top - 24}`} stroke="#c98a1b" strokeWidth="3" />
      <circle cx={x} cy={top - 26} r="3.5" fill={SUN} />
    </g>
  )
}

/** A rangoli drawn on the ground, seen at a slant. */
function Rangoli({ x }) {
  const y = ground(x) + 24
  return (
    <g>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2
        return <ellipse key={i} cx={x + Math.cos(a) * 44} cy={y + Math.sin(a) * 12} rx="7" ry="3" fill={i % 2 ? SUN : '#fff'} />
      })}
      <ellipse cx={x} cy={y} rx="40" ry="11" fill="#fff" />
      <ellipse cx={x} cy={y} rx="31" ry="8.4" fill={BERRY} />
      <ellipse cx={x} cy={y} rx="20" ry="5.4" fill={SUN} />
      <ellipse cx={x} cy={y} rx="9" ry="2.6" fill={FLAME} />
    </g>
  )
}

/** A Yakshagana performer: the great round headgear, painted face and costume. */
function Yakshagana({ x }) {
  const y = ground(x) + 8
  const [hx, hy] = [x, y - 80] // centre of the headgear
  return (
    <g {...outline}>
      <circle cx={hx} cy={hy} r="46" fill={FLAME} />
      <g stroke={SUN} strokeWidth="3.5">
        {Array.from({ length: 18 }, (_, i) => {
          const a = (i / 18) * Math.PI * 2
          return <path key={i} d={`M${(hx + Math.cos(a) * 30).toFixed(1)} ${(hy + Math.sin(a) * 30).toFixed(1)} L${(hx + Math.cos(a) * 42).toFixed(1)} ${(hy + Math.sin(a) * 42).toFixed(1)}`} />
        })}
      </g>
      <circle cx={hx} cy={hy} r="30" fill={SUN} />
      <circle cx={hx} cy={hy} r="21" fill={PINE} />
      <circle cx={hx} cy={hy - 46} r="6" fill={SUN} />
      {/* Costume. */}
      <path d={`M${x - 44} ${y} L${x - 32} ${y - 46} Q${x} ${y - 58} ${x + 32} ${y - 46} L${x + 44} ${y} Z`} fill={PINE} />
      <path d={`M${x - 32} ${y - 46} l-16 -8 l6 20 Z M${x + 32} ${y - 46} l16 -8 l-6 20 Z`} fill={SUN} />
      <path d={`M${x - 22} ${y - 44} Q${x} ${y - 14} ${x + 22} ${y - 44}`} fill="none" stroke={SUN} strokeWidth="6" />
      <path d={`M${x - 14} ${y} L${x - 8} ${y - 26} H${x + 8} L${x + 14} ${y} Z`} fill={FLAME} />
      {/* Face. */}
      <circle cx={x - 19} cy={y - 64} r="6" fill={SUN} />
      <circle cx={x + 19} cy={y - 64} r="6" fill={SUN} />
      <circle cx={x} cy={y - 64} r="17" fill="#ffd7a8" />
      <g stroke="none" fill={INK}>
        <ellipse cx={x - 6.5} cy={y - 67} rx="3.4" ry="2.2" />
        <ellipse cx={x + 6.5} cy={y - 67} rx="3.4" ry="2.2" />
      </g>
      <path d={`M${x - 10} ${y - 58} q5 4 10 0 q5 4 10 0`} fill="none" strokeWidth="2.5" />
      <path d={`M${x} ${y - 78} v6`} stroke={FLAME} strokeWidth="3" />
    </g>
  )
}

function Drum({ x }) {
  const y = ground(x) + 8
  return (
    <g {...outline}>
      <rect x={x - 16} y={y - 40} width="32" height="40" rx="7" fill="#b5651d" />
      <path d={`M${x - 16} ${y - 34} L${x - 6} ${y - 6} L${x + 4} ${y - 34} L${x + 14} ${y - 6}`} fill="none" stroke={CREAM} strokeWidth="1.8" />
      <ellipse cx={x} cy={y - 40} rx="16" ry="5" fill={CREAM} />
      <path d={`M${x - 26} ${y - 62} L${x - 6} ${y - 42} M${x + 28} ${y - 60} L${x + 7} ${y - 42}`} stroke={WOOD} strokeWidth="3" />
      {/* Notes in the air. */}
      <g stroke={INK} fill={INK} strokeWidth="2.2">
        <path d={`M${x + 44} ${y - 70} v-18 l10 -3 v6`} fill="none" />
        <ellipse cx={x + 40} cy={y - 70} rx="4.5" ry="3.4" />
        <path d={`M${x + 70} ${y - 92} v-16`} fill="none" />
        <ellipse cx={x + 66} cy={y - 92} rx="4.5" ry="3.4" />
      </g>
    </g>
  )
}

function Lighthouse({ x }) {
  const y = 158
  return (
    <g {...outline}>
      <path d={`M${x - 3} 60 L${x - 70} 34 L${x - 70} 66 Z M${x + 3} 60 L${x + 70} 34 L${x + 70} 66 Z`} fill={SUN} stroke="none" opacity="0.4" />
      <path d={`M${x - 34} ${y + 14} Q${x - 30} ${y - 10} ${x - 8} ${y - 8} Q${x + 14} ${y - 18} ${x + 30} ${y} Q${x + 38} ${y + 8} ${x + 36} ${y + 14} Z`} fill="#77675e" />
      <path d={`M${x - 11} ${y - 6} L${x - 6} 74 H${x + 6} L${x + 11} ${y - 6} Z`} fill="#fff" />
      <path d={`M${x - 9.6} ${y - 30} L${x - 8.4} ${y - 48} H${x + 8.4} L${x + 9.6} ${y - 30} Z M${x - 7.3} 94 L${x - 6.4} 80 H${x + 6.4} L${x + 7.3} 94 Z`} fill={FLAME} />
      <rect x={x - 8} y="62" width="16" height="12" fill={SUN} />
      <path d={`M${x - 11} 62 L${x} 50 L${x + 11} 62 Z`} fill={FLAME} />
    </g>
  )
}

function Boat({ x, s = 1 }) {
  const y = SEA_LEVEL + 2
  return (
    <g {...outline} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -6 V-72" stroke={WOOD} strokeWidth="3" />
      <path d="M3 -68 V-12 H42 Z" fill="#fff" />
      <path d="M-3 -58 V-12 H-30 Z" fill={FLAME} />
      <path d="M0 -72 l14 4 l-14 4 Z" fill={SUN} />
      <path d="M-48 -8 H48 L34 12 H-36 Z" fill={BERRY} />
      <path d="M-42 0 H42" stroke={SUN} strokeWidth="3" />
    </g>
  )
}

function Fish({ x, y }) {
  return (
    <g {...outline}>
      <path d={`M${x - 26} ${y + 16} q8 -10 14 0 M${x + 16} ${y + 18} q8 -10 14 0`} fill="none" stroke="#fff" strokeWidth="3" />
      <g transform={`rotate(-24 ${x} ${y})`}>
        <path d={`M${x + 12} ${y} l12 -8 v16 Z`} fill={SUN} />
        <ellipse cx={x} cy={y} rx="15" ry="8" fill={SUN} />
        <circle cx={x - 7} cy={y - 2} r="1.8" fill={INK} stroke="none" />
      </g>
    </g>
  )
}

function Sunset() {
  const [cx, cy] = [2800, 150]
  return (
    <g>
      <circle cx={cx} cy={cy} r="58" fill="#ffb347" opacity="0.45" />
      <circle cx={cx} cy={cy} r="44" fill="#ff7a3d" />
    </g>
  )
}

/** The whole painting. Drawn once and shown twice: as a faint sketch, and in colour up to the brush. */
function Scene() {
  const children = [
    [1236, FLAME, true],
    [1268, AZURE, false],
    [1300, SUN, true],
    [1332, BERRY, false],
    [1364, LEAF, true],
    [1396, '#fff', false],
  ]
  return (
    <>
      <rect width={W} height={H} fill="url(#kp-canvas-sky)" />
      <Sunrise />
      <Sunset />
      <Cloud x={330} y={42} />
      <Cloud x={640} y={30} s={1.2} />
      <Cloud x={960} y={46} s={0.9} />
      <Cloud x={1330} y={32} s={1.1} />
      <Cloud x={1720} y={40} />
      <Cloud x={2130} y={34} s={1.15} fill="#fff1e2" />
      <Cloud x={2590} y={38} fill="#ffe1cf" />
      <Cloud x={2930} y={52} s={0.9} fill="#ffd3c2" />
      <Birds x={420} y={66} />
      <Birds x={1090} y={34} n={2} />
      <Birds x={2430} y={62} />
      <Birds x={2660} y={84} n={2} />

      <path d={ridge(farHills, 0, 1300)} fill="#8fd3ae" />
      <path d={ridge(midHills, 0, 2200)} fill="#45b97c" />

      {/* The sea comes before the land so that the beach laps over it. */}
      <path d={ridge(seaTop, 2240, W, 6)} fill={AZURE} />
      <g fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.8">
        {[2420, 2560, 2700, 2860, 2960].map((x, i) => (
          <path key={x} d={`M${x} ${172 + (i % 2) * 12} q9 -7 18 0 q9 -7 18 0`} />
        ))}
        <path d="M2772 160 h56 M2782 170 h36 M2790 180 h20" stroke="#ffd27a" strokeWidth="3" />
      </g>
      <path d="M2880 200 L2880 150 Q2930 118 3000 136 L3000 200 Z" fill="#45b97c" />
      <Palm x={2940} base={132} lean={-8} h={52} />

      <path d={ridge(ground, 0, SHORE)} fill={LEAF} />
      <path d={`M${SHORE - 110} ${H} C${SHORE - 60} 192 ${SHORE - 50} 154 ${SHORE + 10} 151 Q${SHORE + 100} 152 ${SHORE + 170} 172 L${SHORE + 196} ${H} Z`} fill={SAND} />
      <path d={`M${SHORE + 84} 160 q30 2 86 14`} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />

      <Waterfall />
      <Tree x={318} s={1.05} fill={PINE} />
      <Tree x={382} s={0.8} />
      <Tree x={462} s={1.2} fill="#35b06c" />
      <Palm x={560} lean={12} />
      <Palm x={624} lean={-10} h={62} />
      <Flowers x0={250} x1={660} />
      <Paddy />
      <Palm x={1030} lean={-12} h={70} />
      <House x={1104} />
      <Palm x={1180} lean={10} h={78} />

      {/* Children hand in hand. */}
      <path d={`M${children[0][0]} ${ground(1236) - 26} ${children.slice(1).map(([x]) => `L${x} ${(ground(x) - 26).toFixed(1)}`).join(' ')}`} fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {children.map(([x, colour, dress], i) => (
        <Child key={x} x={x} colour={colour} dress={dress} skin={SKIN[i % SKIN.length]} />
      ))}

      <Temple x={1566} />
      <Rangoli x={1762} />
      <Yakshagana x={1905} />
      <Drum x={2010} />
      <Flowers x0={2060} x1={2120} step={20} />
      <Palm x={2196} lean={16} h={80} base={160} />
      <Palm x={2250} lean={-6} h={64} base={162} />
      <Lighthouse x={2352} />
      <Boat x={2530} />
      <Boat x={2700} s={0.5} />
      <Fish x={2620} y={150} />

      {/* The weave of the cloth shows through the paint. */}
      <rect width={W} height={H} fill="url(#kp-canvas-weave)" />
    </>
  )
}

/**
 * The long canvas, painted up to `progress` (0 → 1). Purely decorative.
 * The window shows a stretch of it; the rest slides past as progress grows.
 */
export default function LongCanvas({ progress = 1, className = '' }) {
  const at = Math.min(1, Math.max(0, progress))
  const glide = 'duration-150 ease-linear motion-reduce:transition-none'
  return (
    <div aria-hidden="true" className={`pane relative rounded-2xl bg-canvas ${className}`} style={{ '--pane-shadow': 'var(--color-ink)' }}>
      <div className="relative h-28 overflow-hidden rounded-[0.85rem] sm:h-36 lg:h-40">
        {/* left + translate together slide the canvas from its first stretch to its last. */}
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className={`absolute top-0 block h-full max-w-none transition-[left,translate] ${glide}`}
          style={{ aspectRatio: `${W} / ${H}`, left: `${at * 100}%`, translate: `${-at * 100}% 0` }}
        >
          <defs>
            <linearGradient id="kp-canvas-sky" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#ffe7ad" />
              <stop offset="0.1" stopColor="#d4ecff" />
              <stop offset="0.62" stopColor="#bfe2ff" />
              <stop offset="0.82" stopColor="#ffd9b0" />
              <stop offset="1" stopColor="#ffa98a" />
            </linearGradient>
            <pattern id="kp-canvas-weave" width="5" height="5" patternUnits="userSpaceOnUse">
              <path d="M0 0 H5 M0 0 V5" stroke={INK} strokeWidth="0.6" opacity="0.07" />
            </pattern>
            <clipPath id="kp-canvas-painted">
              <rect width={at * W} height={H} />
            </clipPath>
            <g id="kp-canvas-scene">
              <Scene />
            </g>
          </defs>
          {/* Not yet painted: the same picture as a pale pencil sketch. */}
          <use href="#kp-canvas-scene" style={{ filter: 'grayscale(1) contrast(0.75) brightness(1.25)', opacity: 0.3 }} />
          <use href="#kp-canvas-scene" clipPath="url(#kp-canvas-painted)" />
        </svg>

        {/* The brush rides the wet edge, and stops just inside the frame at either end. */}
        <div className={`absolute -translate-x-1/2 -translate-y-1/2 transition-[left,top] ${glide}`} style={{ left: `clamp(1.75rem, ${at * 100}%, calc(100% - 1.75rem))`, top: `${50 + 22 * Math.sin(at * Math.PI * 6)}%` }}>
          <span className="grid size-11 -rotate-12 place-items-center rounded-full border-[2.5px] border-ink bg-white shadow-[3px_3px_0_0_var(--color-ink)]">
            <Brush className="size-5" />
          </span>
        </div>
      </div>
    </div>
  )
}
