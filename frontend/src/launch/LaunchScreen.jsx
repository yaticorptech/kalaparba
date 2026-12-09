// The launch screen: a ticking clock that covers the website until the
// organisers launch it. It counts down to the time they set (or says
// "launching soon" while none is set). In the last minute the dial uncovers
// the fair's events, the last ten seconds are beaten out, and then it
// bursts into paint and lets the website through.
//
// LaunchGate decides when this is shown and tells it the launch time.
import { useEffect, useMemo, useRef, useState } from 'react'
import { CalendarDays, MapPin, Volume2, VolumeX, X } from 'lucide-react'
import { BrushPot, FlatBrush, Paintbrush, Splat } from '../components/ArtKit'
import { DriveCrop } from '../components/DriveImage'
import StringLights from '../components/StringLights'
import { common, footer, hero } from '../data/content'
import { sectionPhotos } from '../data/curation'
import { launch as copy } from '../data/launch'
import { assets, brand } from '../data/site'
import { TRANSPARENT_WIDTH, driveImage } from '../lib/drive'
import { prefersReducedMotion } from '../lib/hooks'
import { useLang } from '../lib/lang'
import { createSound } from './sound'

const PAINTS = ['#ffc61a', '#ff4a2e', '#2f7bff', '#1fbf75', '#ff3d8b']
const INK = '#0e0b26'
const CANVAS = '#fff5df'
const REVEAL_SECONDS = 60 // the dial uncovers its photographs
const FINAL_SECONDS = 10 // each second is counted aloud

/** The time by the server's clock, moving on exactly as each second starts. */
function useSecond(offset) {
  const [now, setNow] = useState(() => Date.now() + offset)
  useEffect(() => {
    let timer
    const beat = () => {
      const time = Date.now() + offset
      setNow(time)
      timer = setTimeout(beat, 1000 - (time % 1000) + 4)
    }
    beat()
    return () => clearTimeout(timer)
  }, [offset])
  return now
}

// ---- The clock ---------------------------------------------------------------

const RING_R = 174 // the band of five paints that turns around the dial
const BEADS_R = 190 // the string of beads outside it, turning the other way
const RING = 2 * Math.PI * RING_R
const BEADS = 2 * Math.PI * BEADS_R
const QUARTERS = ['#ff4a2e', '#2f7bff', '#1fbf75', '#ff3d8b'] // 12, 3, 6 and 9 o'clock

// The last minute before the website opens. Until then the dial is a plain clock. Then the second
// hand goes round once from 12 and uncovers the fair's events (data/launch.js), an equal slice of the
// dial each: a photograph cut like a slice of pie, with the event's name written round its outer edge.
const FACE = 149.5 // the dial, inside its rim
const PHOTO = 112 // how far from the middle the photographs reach; outside them, the band with the names
const NAME = (PHOTO + FACE) / 2 // the middle of that band
const LINE = 8.5 // a name on two lines: how far each line stands from the middle of the band
const SWEEP = 2 * Math.PI * (FACE / 2) // a circle drawn this thick is a slice of pie, as long as its dash
const BANDS = [
  ['#ffc61a', INK],
  ['#ff4a2e', '#ffffff'],
  ['#2f7bff', '#ffffff'],
  ['#1fbf75', INK],
  ['#ff3d8b', '#ffffff'],
]
const radians = (degrees) => (degrees * Math.PI) / 180
/** A point on the dial: `degrees` clockwise from 12 o'clock, `r` from the middle. */
const point = (degrees, r) => `${(r * Math.sin(radians(degrees))).toFixed(2)} ${(-r * Math.cos(radians(degrees))).toFixed(2)}`
const SLICES = copy.events.map((event, i) => {
  const [from, to] = [(i * 360) / copy.events.length, ((i + 1) * 360) / copy.events.length]
  // In the lower half the name is written the other way round the rim, so that none hangs upside down.
  const lower = (from + to) / 2 > 90 && (from + to) / 2 < 270
  // A line of the name, its letters centred `centre` from the middle of the dial.
  const line = (centre) => {
    const r = centre + (lower ? 4.8 : -4.8)
    return lower ? `M${point(to - 3, r)} A${r} ${r} 0 0 0 ${point(from + 3, r)}` : `M${point(from + 3, r)} A${r} ${r} 0 0 1 ${point(to - 3, r)}`
  }
  // The photograph fills the smallest box that holds its slice, and is cut to the slice.
  const corners = [from, to, ...[90, 180, 270].filter((degrees) => degrees > from && degrees < to)]
  const xs = [0, ...corners.map((degrees) => PHOTO * Math.sin(radians(degrees)))]
  const ys = [0, ...corners.map((degrees) => -PHOTO * Math.cos(radians(degrees)))]
  return {
    event,
    href: driveImage(sectionPhotos.highlights[event.photo], 640),
    box: { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) },
    slice: `M0 0 L${point(from, PHOTO)} A${PHOTO} ${PHOTO} 0 0 1 ${point(to, PHOTO)} Z`,
    band: `M${point(from, PHOTO)} A${PHOTO} ${PHOTO} 0 0 1 ${point(to, PHOTO)} L${point(to, FACE)} A${FACE} ${FACE} 0 0 0 ${point(from, FACE)} Z`,
    // Where a name of one line is written, and where the two lines of a longer one are: the first line is the one read first.
    lines: { 1: [line(NAME)], 2: [line(NAME + (lower ? -LINE : LINE)), line(NAME + (lower ? LINE : -LINE))] },
    edge: `M0 0 L${point(from, FACE)}`,
  }
})

/**
 * `now` sets the hands. `left` is the seconds to go (null: no time set). In the last minute the
 * photographs are uncovered; in the last ten seconds the count takes the middle of the dial and
 * the shadow behind it changes paint with every beat.
 */
function Clock({ now, left, live, label, className = '' }) {
  const { lang, t } = useLang()
  // The hands turn on from where they started, so the second hand never spins back from 59 to 0.
  const second = Math.floor(now / 1000)
  const start = useRef(null)
  if (!start.current) {
    const time = new Date(now)
    start.current = { second, seconds: time.getSeconds(), minutes: time.getMinutes(), hours: time.getHours() % 12 }
  }
  const seconds = start.current.seconds + (second - start.current.second)
  const turn = (degrees) => ({ transform: `rotate(${degrees}deg)` })

  const revealing = left != null && left <= REVEAL_SECONDS
  const swept = revealing ? (REVEAL_SECONDS - left) / REVEAL_SECONDS : 0
  const count = left != null && left > 0 && left <= FINAL_SECONDS ? left : null
  // For the last minute the second hand leaves the time of day and leads the uncovering, starting
  // from 12. It gets there by going forwards from wherever it stood, never back.
  const lead = useRef(null)
  if (revealing && lead.current == null) lead.current = Math.ceil((seconds * 6 - swept * 360) / 360) * 360
  const hand = revealing ? lead.current + swept * 360 : seconds * 6

  // The photographs are fetched as soon as the screen opens, so none is still on its way when its turn comes.
  useEffect(() => {
    for (const { href } of SLICES) new Image().src = href
  }, [])
  const shadow = count == null ? PAINTS[0] : PAINTS[count % PAINTS.length]

  return (
    <svg role="img" aria-label={label} viewBox="-196 -196 392 392" className={`launch-clock ${count != null || live ? 'is-racing' : ''} ${className}`}>
      <defs>
        <clipPath id="launch-emblem">
          <circle r="60" />
        </clipPath>
        <clipPath id="launch-hub">
          <circle r="31" />
        </clipPath>
        {SLICES.map(({ slice, lines }, i) => (
          <g key={i}>
            <clipPath id={`launch-slice-${i}`}>
              <path d={slice} />
            </clipPath>
            {Object.entries(lines).map(([count, paths]) => paths.map((d, k) => <path key={`${count}-${k}`} id={`launch-name-${i}-${count}-${k}`} d={d} />))}
          </g>
        ))}
        {/* The part of the dial the second hand has swept so far, clockwise from 12. It grows with every tick. */}
        <mask id="launch-swept" maskUnits="userSpaceOnUse" x={-FACE} y={-FACE} width={FACE * 2} height={FACE * 2}>
          <circle r={FACE / 2} fill="none" stroke="#ffffff" strokeWidth={FACE} strokeDasharray={`${swept * SWEEP} ${SWEEP}`} transform="rotate(-90)" className="launch-unwrap" />
        </mask>
      </defs>

      <circle r={BEADS_R} fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="4.5" strokeLinecap="round" strokeDasharray={`0.1 ${BEADS / 60 - 0.1}`} className="launch-ring-back" />
      <circle r={RING_R} fill="none" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="13" />
      <g className="launch-ring">
        {PAINTS.map((paint, i) => (
          <circle key={paint} r={RING_R} fill="none" stroke={paint} strokeWidth="11" strokeLinecap="round" strokeDasharray={`${RING / 5 - 40} ${RING}`} strokeDashoffset={(-i * RING) / 5} />
        ))}
      </g>

      {/* The dial: a pane of canvas with its hard shadow, as everywhere on the site. */}
      <circle cx="10" cy="10" r="153" fill={shadow} stroke={INK} strokeWidth="5" className="launch-shadow" />
      <circle r="153" fill={CANVAS} stroke={INK} strokeWidth="7" />

      {/* The marks: paint tiles at 12, 3, 6 and 9. The photographs cover them as they come. */}
      {Array.from({ length: 60 }, (_, i) =>
        i % 15 === 0 ? (
          <rect key={i} x="-8" y="-8" width="16" height="16" rx="2" fill={QUARTERS[i / 15]} stroke={INK} strokeWidth="3.5" transform={`rotate(${i * 6}) translate(0 -137) rotate(45)`} />
        ) : i % 5 === 0 ? (
          <rect key={i} x="-3.5" y="-145" width="7" height="16" rx="3.5" fill={INK} transform={`rotate(${i * 6})`} />
        ) : (
          <rect key={i} x="-1.25" y="-145" width="2.5" height="8" rx="1.25" fill={INK} fillOpacity="0.4" transform={`rotate(${i * 6})`} />
        ),
      )}

      {!revealing && (
        <>
          {/* A plain clock until the launch begins: the Kala Parba emblem, an hour hand, and a paintbrush for the minute hand. */}
          <circle r="62" fill={INK} />
          <image href={driveImage(assets.emblemColour, TRANSPARENT_WIDTH)} x="-60" y="-60" width="120" height="120" clipPath="url(#launch-emblem)" preserveAspectRatio="xMidYMid slice" />
          <g className="launch-hand" style={turn(start.current.hours * 30 + start.current.minutes * 0.5 + seconds / 120)}>
            <path d="M-7.5 16 L-7.5 -70 Q-7.5 -88 0 -95 Q7.5 -88 7.5 -70 L7.5 16 Q0 22 -7.5 16 Z" fill="#ffc61a" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          </g>
          <g className="launch-hand" style={turn(start.current.minutes * 6 + seconds * 0.1)}>
            <path d="M-5 20 L-5 -96 L5 -96 L5 20 Q0 25 -5 20 Z" fill="#2f7bff" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
            <rect x="-6.5" y="-108" width="13" height="13" fill="#ffffff" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M-6.5 -108 Q-9 -126 0 -140 Q9 -126 6.5 -108 Z" fill="#ff4a2e" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          </g>
        </>
      )}

      {revealing && (
        <g mask="url(#launch-swept)">
          <circle r={FACE} fill={INK} />
          {SLICES.map(({ event, href, box, band, edge }, i) => {
            const name = t(event).split('\n').slice(0, 2)
            const [paint, ink] = BANDS[i % BANDS.length]
            return (
              <g key={event.photo}>
                <image href={href} {...box} clipPath={`url(#launch-slice-${i})`} preserveAspectRatio="xMidYMid slice" />
                <path d={band} fill={paint} />
                <text fill={ink} fontSize={lang === 'kn' ? (name.length > 1 ? 12.5 : 14.5) : name.length > 1 ? 13 : 13.5} fontWeight="800" letterSpacing={lang === 'kn' ? 0 : 0.9} textAnchor="middle" className={lang === 'kn' ? '' : 'font-display uppercase'}>
                  {name.map((words, k) => (
                    <textPath key={k} href={`#launch-name-${i}-${name.length}-${k}`} startOffset="50%">
                      {words}
                    </textPath>
                  ))}
                </text>
                <path d={edge} stroke={INK} strokeWidth="4" strokeLinecap="round" />
              </g>
            )
          })}
          <circle r={PHOTO} fill="none" stroke={INK} strokeWidth="3.5" />
        </g>
      )}

      <g className="launch-second" style={turn(hand)}>
        <path d="M0 36 L0 -140" stroke={INK} strokeWidth="7" strokeLinecap="round" />
        <path d="M0 36 L0 -140" stroke="#ff3d8b" strokeWidth="3" strokeLinecap="round" />
        <circle cy="36" r="7" fill="#ff3d8b" stroke={INK} strokeWidth="3" />
      </g>

      {count != null ? (
        // The last ten seconds are counted in the middle, over the photographs.
        <>
          <circle r="57" fill={CANVAS} stroke={INK} strokeWidth="6" />
          <text key={count} y="3" textAnchor="middle" dominantBaseline="central" fontSize="84" fontWeight="800" fill={INK} className="launch-count font-display">
            {count}
          </text>
        </>
      ) : revealing ? (
        <>
          <circle r="34" fill={INK} />
          <image href={driveImage(assets.emblemColour, TRANSPARENT_WIDTH)} x="-31" y="-31" width="62" height="62" clipPath="url(#launch-hub)" preserveAspectRatio="xMidYMid slice" />
        </>
      ) : (
        <>
          <circle r="10" fill={INK} />
          <circle r="4" fill="#ffc61a" />
        </>
      )}
    </svg>
  )
}

// ---- The burst of paint as the website opens -----------------------------------

const DROPS = Array.from({ length: 46 }, (_, i) => {
  // Evenly round the circle, with the distance and size varied by a fixed pattern (no randomness, so it is the same on every screen).
  const angle = (i / 46) * Math.PI * 2 + (i % 3) * 0.21
  const reach = 34 + ((i * 37) % 44)
  return {
    x: `${(Math.cos(angle) * reach).toFixed(1)}vmax`,
    y: `${(Math.sin(angle) * reach).toFixed(1)}vmax`,
    size: 14 + ((i * 53) % 40),
    paint: PAINTS[i % PAINTS.length],
    kite: i % 4 === 1,
    turn: `${(i * 67) % 360}deg`,
    delay: (i * 29) % 260,
  }
})

function Burst() {
  return (
    <>
      {/* Three splats open up behind the words, so "We are live!" stays readable. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
        {[0, 1, 2].map((i) => (
          <Splat key={i} shape={i} className="launch-splat absolute left-1/2 top-1/2 size-[62vmin]" style={{ color: PAINTS[i + 1], '--turn': `${i * 47 - 30}deg`, '--d': `${i * 110}ms` }} />
        ))}
      </div>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[4] overflow-hidden">
        {DROPS.map((drop, i) => (
          <span
            key={i}
            className={`launch-drop absolute left-1/2 top-1/2 border-[2.5px] border-ink ${drop.kite ? 'rounded-[3px]' : 'rounded-full'}`}
            style={{ width: drop.size, height: drop.size, backgroundColor: drop.paint, '--x': drop.x, '--y': drop.y, '--turn': drop.turn, '--d': `${drop.delay}ms` }}
          />
        ))}
        {/* The last coat is the same yellow the website's own opening starts on, so one runs into the other. */}
        <span className="launch-wipe absolute inset-0 bg-sun" />
      </div>
    </>
  )
}

// ---- The screen -----------------------------------------------------------------

// The last word of each: where the tile stands beside the clock on a wide screen (days and hours left, minutes and seconds right).
const TILES = [
  ['days', 'bg-sun text-ink', '-rotate-2', 'lg:col-start-1 lg:row-start-4 lg:justify-self-center'],
  ['hours', 'bg-flame text-white', 'rotate-1', 'lg:col-start-1 lg:row-start-5 lg:justify-self-center'],
  ['minutes', 'bg-azure text-white', '-rotate-1', 'lg:col-start-3 lg:row-start-4 lg:justify-self-center'],
  ['seconds', 'bg-leaf text-ink', 'rotate-2', 'lg:col-start-3 lg:row-start-5 lg:justify-self-center'],
]
const two = (n) => String(n).padStart(2, '0')

/**
 * The emblem, "National-level art exhibition" and the name. Also heads the guest's launch button (GuestLaunch.jsx).
 * `side` is the form that stands in the column beside the clock on a wide screen: one thing under another,
 * sized from the width of that column (--side, set in index.css) so the name always fits on one line.
 */
export function LaunchTitle({ side = false, className = '' }) {
  const { lang, t } = useLang()
  const emblem = driveImage(assets.emblemColour, TRANSPARENT_WIDTH)
  // The name as the website's first screen writes it: the brushed Kannada wordmark, or the capitals with "Parba" in the accent colour; the year on a tilted pill.
  const wordmark = <DriveCrop id={assets.wordmark.id} natural={assets.wordmark.natural} box={assets.wordmark.orange} alt={t(common.name)} eager className="w-[4.6em] shrink-0 drop-shadow-[3px_3px_0_rgb(14_11_38/0.9)]" />
  const year = <span className="ml-[0.5em] inline-block -translate-y-[0.55em] -rotate-6 rounded-full border-[2.5px] border-ink bg-flame px-[0.8em] py-[0.35em] text-[0.3em] leading-none tracking-normal text-white [text-shadow:none]">2027</span>
  const name =
    lang === 'kn' ? (
      <>
        {wordmark}
        {year}
      </>
    ) : (
      <>
        <span>
          Kala <span className="text-accent">Parba</span>
        </span>
        {year}
      </>
    )
  if (side) {
    return (
      <div className={`text-center ${className}`}>
        {/* A short screen has no room for the emblem here; it is in the middle of the dial. */}
        <img src={emblem} alt="" referrerPolicy="no-referrer" className="mx-auto size-[min(calc(var(--side)*0.24),5rem)] rounded-full border-2 border-white/25 [@media(max-height:720px)]:hidden" />
        <p className={`mt-3 whitespace-nowrap font-bold uppercase tracking-[0.12em] text-white/70 ${lang === 'kn' ? 'text-[length:calc(var(--side)*0.06)]' : 'text-[length:calc(var(--side)*0.046)]'}`}>{t(hero.kicker)}</p>
        {lang === 'kn' ? (
          <h1 className="mt-3 flex items-center justify-center whitespace-nowrap font-display text-[length:calc(var(--side)*0.155)] font-extrabold leading-[0.84]">{name}</h1>
        ) : (
          // "Kala" over "Parba", as on the website's first screen: two short lines can be far larger than one long one.
          <h1 className="mt-2.5 whitespace-nowrap font-display text-[length:min(calc(var(--side)*0.24),7.5dvh)] font-extrabold uppercase leading-[0.9] tracking-[-0.045em] [text-shadow:3px_3px_0_var(--color-ink)]">
            <span className="flex items-center justify-center">Kala{year}</span>
            <span className="block text-accent">Parba</span>
          </h1>
        )}
      </div>
    )
  }
  return (
    <div className={`flex items-center justify-center gap-4 text-center sm:text-left lg:gap-5 ${className}`}>
      {/* The emblem stands beside the name, not over it. A phone has no room for it. */}
      <img src={emblem} alt="" referrerPolicy="no-referrer" className="launch-emblem hidden size-20 shrink-0 rounded-full border-2 border-white/25 sm:block" />
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/70 sm:text-base lg:text-sm">{t(hero.kicker)}</p>
        <h1 className="launch-title mt-2 flex items-center justify-center whitespace-nowrap font-display text-[2.7rem] font-extrabold uppercase leading-[0.84] tracking-[-0.045em] [text-shadow:3px_3px_0_var(--color-ink)] sm:justify-start sm:text-6xl lg:text-[clamp(2.75rem,4.4vw,4rem)]">{name}</h1>
      </div>
    </div>
  )
}

/**
 * `at` is the moment of launch in milliseconds (null: no time set yet) and
 * `offset` is how far the server's clock is ahead of this device's. `wantSound`
 * is the organisers' choice; `preview` adds a bar that closes the screen.
 * `sound` is a sound already started by a press elsewhere (the guest's button), so the countdown is heard at once.
 * `onDone` is called once the launch has played out.
 */
export default function LaunchScreen({ at, offset = 0, wantSound = true, preview = false, sound: given = null, onClose, onDone }) {
  const { lang, setLang, t } = useLang()
  const now = useSecond(offset)
  const second = Math.floor(now / 1000)
  const still = useMemo(prefersReducedMotion, [])

  const left = at == null ? null : Math.max(0, Math.ceil((at - now) / 1000))
  const phase = left == null ? 'soon' : left === 0 ? 'live' : left <= FINAL_SECONDS ? 'final' : left <= REVEAL_SECONDS ? 'reveal' : 'count'
  const running = phase === 'reveal' || phase === 'final' // the last minute
  // Which of the fair's events the second hand is uncovering: announced in large letters beside the clock, for those too far away to read the dial.
  const current = running ? Math.min(copy.events.length - 1, Math.floor(((REVEAL_SECONDS - left) / REVEAL_SECONDS) * copy.events.length)) : null

  // ---- Sound. The browser allows it only after the visitor has touched the page.
  const sound = useRef(null)
  const [audible, setAudible] = useState(false)
  const [muted, setMuted] = useState(false)
  useEffect(() => {
    if (!wantSound) return undefined
    const made = given ?? createSound()
    sound.current = made
    let gone = false
    const allow = () => made.unlock().then((ok) => !gone && setAudible(ok))
    allow() // a few browsers allow it straight away
    window.addEventListener('pointerdown', allow)
    window.addEventListener('keydown', allow)
    return () => {
      gone = true
      window.removeEventListener('pointerdown', allow)
      window.removeEventListener('keydown', allow)
      if (!given) made.close() // a sound that was handed in is closed by whoever made it
      sound.current = null
    }
  }, [wantSound, given])

  const playing = wantSound && audible && !muted
  useEffect(() => {
    if (!playing || phase === 'live') return
    if (phase === 'final') sound.current?.beat()
    else sound.current?.tick(second % 2 === 0)
    // One sound for each second that passes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [second])

  useEffect(() => {
    if (playing && current != null) sound.current?.announce()
    // One ding as each event's turn begins.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current])

  // ---- The launch itself: the chime, the burst, then the website.
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    if (phase !== 'live') return undefined
    if (playing) sound.current?.chime()
    const timer = setTimeout(() => done.current?.(), still ? 1200 : 2700)
    return () => clearTimeout(timer)
    // Only the moment of launch starts this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, still])

  const parts = left == null ? null : { days: Math.floor(left / 86400), hours: Math.floor(left / 3600) % 24, minutes: Math.floor(left / 60) % 60, seconds: left % 60 }
  const when =
    at != null &&
    new Date(at).toLocaleString(lang === 'kn' ? 'kn-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })

  return (
    <main className={`launch fixed inset-0 z-[70] overflow-y-auto overflow-x-hidden bg-ink text-white ${still ? 'is-still' : ''}`}>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="lattice absolute inset-0" />
        <div className="blob -left-32 -top-24 size-[30rem] bg-flame/45" />
        <div className="blob -bottom-40 -right-24 size-[34rem] bg-azure/45" />
        <div className="blob left-1/3 top-1/2 size-80 bg-berry/30" />
        {/* Paint in two corners, kept clear of the words. */}
        <Splat shape={0} className="absolute -bottom-24 -right-20 hidden size-80 text-sun/85 sm:block" />
        <Splat shape={1} className="absolute -right-16 top-10 size-36 text-leaf/70 sm:-right-24 sm:-top-16 sm:size-64" />
        {/* A pot of brushes standing in the yellow paint. */}
        <div className="absolute -bottom-3 right-7 hidden w-24 rotate-6 lg:block xl:w-28">
          <BrushPot className="w-full" />
        </div>
        <div className="grain absolute inset-0" />
      </div>
      <StringLights className="fixed inset-x-0 top-0 z-[1]" />

      <div className="launch-body relative z-[2] mx-auto flex min-h-full max-w-[120rem] flex-col px-4 pb-5 pt-14 sm:px-8 sm:pb-6 sm:pt-20 lg:pt-12">
        {/* On a phone the name stands over the clock, under the organisers' badge. On a wide screen the clock has the whole
            height of the screen: the badge and the language switch keep the two top corners and the name moves beside the clock. */}
        <header className="grid grid-cols-[auto_auto] items-start justify-between gap-x-3 gap-y-5 lg:absolute lg:inset-x-8 lg:top-14 lg:z-[3]">
          <span className="justify-self-start rounded-full border-[2.5px] border-ink bg-white px-4 py-1.5 shadow-[4px_4px_0_0_var(--color-sun)]">
            <img src={brand.presents} alt={t(common.presents)} width={brand.presentsSize[0]} height={brand.presentsSize[1]} className="h-6 w-auto sm:h-8" />
          </span>
          <LaunchTitle className="order-3 col-span-2 lg:hidden" />
          <div className="order-2 flex items-center gap-2 justify-self-end">
            <div role="group" aria-label={t(copy.language)} className="flex rounded-full border-2 border-white/30 bg-ink/60 p-0.5 text-sm font-bold">
              {[
                ['en', 'EN'],
                ['kn', 'ಕನ್ನಡ'],
              ].map(([key, name]) => (
                <button key={key} type="button" lang={key} aria-pressed={lang === key} onClick={() => setLang(key)} className={`rounded-full px-3 py-1 transition-colors ${lang === key ? 'bg-white text-ink' : 'text-white/80 hover:text-white'}`}>
                  {name}
                </button>
              ))}
            </div>
            {wantSound && audible && (
              <button
                type="button"
                aria-label={t(muted ? copy.sound.on : copy.sound.off)}
                title={t(muted ? copy.sound.on : copy.sound.off)}
                onClick={() => setMuted((value) => !value)}
                className="grid size-10 place-items-center rounded-full border-2 border-white/30 bg-ink/60 transition-colors hover:bg-white hover:text-ink"
              >
                {muted ? <VolumeX aria-hidden="true" className="size-5" /> : <Volume2 aria-hidden="true" className="size-5" />}
              </button>
            )}
          </div>
        </header>

        {/* The clock stands in the middle, as big as the screen allows (its size is --dial, in index.css). On a wide screen
            everything else stands in the two columns beside it: the name, the line that says what is happening and two tiles
            on its left; the date and two tiles on its right. On a narrow one they follow beneath it; in the last minute the
            event being uncovered and the seconds stand side by side over the clock there, so neither is off the screen. */}
        <div className={`launch-stage grid flex-1 content-center items-center gap-5 py-5 sm:gap-7 sm:py-7 lg:grid-cols-[1fr_auto_1fr] lg:grid-rows-[1fr_auto_auto_auto_auto_1fr] lg:gap-x-10 lg:gap-y-4 lg:py-2 xl:gap-x-14 ${running ? 'is-running max-lg:grid-cols-[minmax(0,1fr)_auto]' : ''}`}>
          <div className={`launch-dial relative mx-auto lg:col-start-2 lg:row-span-6 lg:row-start-1 ${running ? 'max-lg:col-span-2' : ''}`}>
            <FlatBrush paint="var(--color-azure)" handle="var(--color-flame)" className="launch-brush absolute left-1/2 top-1/2 h-[132%] lg:h-[124%]" style={{ '--turn': '31deg' }} />
            <Paintbrush paint="var(--color-berry)" handle="var(--color-sun)" className="launch-brush absolute left-1/2 top-1/2 h-[132%] lg:h-[124%]" style={{ '--turn': '-31deg', '--d': '-2.5s' }} />
            <Clock now={now} left={left} live={phase === 'live'} label={t(copy.clock)} className="relative w-full" />
          </div>

          {wantSound && !audible && (
            <p className={`launch-ask flex justify-center lg:col-start-1 lg:row-start-6 lg:mt-3 lg:self-start lg:justify-self-center ${running ? 'max-lg:col-span-2' : ''}`}>
              <span className="launch-ask-pill inline-flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-sun px-4 py-2 font-bold text-ink shadow-[4px_4px_0_0_#ffffff] max-lg:whitespace-nowrap lg:max-xl:rounded-2xl lg:max-xl:text-sm">
                <Volume2 aria-hidden="true" className="size-5 shrink-0" />
                {t(copy.sound.ask)}
              </span>
            </p>
          )}

          {phase !== 'live' && <LaunchTitle side className="hidden lg:col-start-1 lg:row-start-2 lg:block" />}

          {/* What is happening, in a line. When the website opens, the words stand over the clock. */}
          <div
            className={`text-center ${
              phase === 'live'
                ? 'lg:z-[3] lg:col-start-1 lg:col-end-4 lg:row-span-6 lg:row-start-1 lg:self-center lg:justify-self-center'
                : `lg:col-start-1 lg:justify-self-center ${running ? 'max-lg:order-first lg:row-span-3 lg:row-start-3 lg:self-center' : 'lg:row-start-3'}`
            }`}
            aria-live={phase === 'live' ? 'assertive' : undefined}
          >
            {phase === 'count' && <p className="text-balance text-base font-bold uppercase tracking-[0.16em] text-sun sm:text-lg">{t(copy.countingDown)}</p>}
            {phase === 'soon' && (
              <p className="kn-roomy font-display text-4xl font-extrabold text-sun sm:text-6xl lg:text-[length:min(calc(var(--side)*0.165),3.75rem)]">
                {t(copy.soon)}
                <span aria-hidden="true" className="launch-dots">
                  <span>.</span>
                  <span>.</span>
                  <span>.</span>
                </span>
              </p>
            )}
            {running && (
              <>
                <p className="text-sm font-bold uppercase tracking-[0.16em] text-sun sm:text-lg">{t(copy.final)}</p>
                {/* The event being uncovered, on a card in the colour of its slice. */}
                <p
                  key={current}
                  aria-live="polite"
                  className={`launch-announce kn-roomy mt-2 inline-block text-balance rounded-2xl border-[2.5px] border-ink px-4 py-2.5 font-display text-2xl font-extrabold leading-[1.1] shadow-[5px_5px_0_0_#ffffff] sm:mt-3 sm:px-6 sm:py-4 sm:text-5xl lg:px-5 lg:py-3 ${lang === 'kn' ? 'lg:text-[length:min(calc(var(--side)*0.105),2.75rem)]' : 'lg:text-[length:min(calc(var(--side)*0.125),3rem)]'}`}
                  style={{ backgroundColor: BANDS[current % BANDS.length][0], color: BANDS[current % BANDS.length][1] }}
                >
                  {t(copy.events[current]).replace('\n', ' ')}
                </p>
              </>
            )}
            {phase === 'live' && (
              <div className="launch-live lg:rounded-[2rem] lg:border-[3px] lg:border-ink lg:bg-ink lg:px-10 lg:py-5 lg:shadow-[8px_8px_0_0_var(--color-sun)]">
                <p className="kn-roomy font-display text-5xl font-extrabold text-sun sm:text-7xl">{t(copy.live)}</p>
                {/* When and where the fair is: the last thing seen before the website opens. */}
                <p className="mt-2 text-base font-semibold text-white sm:mt-3 sm:text-2xl">
                  {t(common.dates)} · {t(common.venue)}
                </p>
              </div>
            )}
          </div>

          {phase === 'count' && (
            <ol className="mx-auto grid w-full max-w-xl grid-cols-4 gap-2.5 sm:gap-4 lg:contents">
              {TILES.map(([unit, colour, tilt, place]) => (
                <li key={unit} className={`launch-tile rounded-2xl border-[2.5px] border-ink px-1 py-3 text-center shadow-[5px_5px_0_0_#ffffff] sm:py-4 lg:w-36 xl:w-40 ${colour} ${tilt} ${place}`}>
                  <span key={parts[unit]} className="launch-flip block font-display text-4xl font-extrabold tabular-nums leading-none sm:text-6xl">
                    {two(parts[unit])}
                  </span>
                  <span className="mt-1.5 block text-[0.7rem] font-bold uppercase tracking-[0.12em] sm:text-sm">{t(copy.units[unit])}</span>
                </li>
              ))}
            </ol>
          )}

          {running && (
            // The last minute: the seconds on one big tile, and a bead lit for each of the last ten.
            <div className="flex flex-col items-center gap-4 max-lg:order-first sm:gap-5 lg:col-start-3 lg:row-span-3 lg:row-start-3 lg:self-center lg:justify-self-center">
              <p className="launch-tile w-28 rotate-2 rounded-2xl border-[2.5px] border-ink bg-leaf px-2 py-2.5 text-center text-ink shadow-[5px_5px_0_0_#ffffff] sm:w-48 sm:py-4 lg:w-44 xl:w-52">
                <span key={left} className="launch-flip block font-display text-5xl font-extrabold tabular-nums leading-none sm:text-7xl xl:text-8xl">
                  {two(left)}
                </span>
                <span className="mt-1.5 block text-[0.7rem] font-bold uppercase tracking-[0.12em] sm:text-sm">{t(copy.units.seconds)}</span>
              </p>
              <ol aria-hidden="true" className={`grid grid-cols-5 gap-1.5 transition-opacity duration-300 sm:gap-2 ${phase === 'final' ? '' : 'opacity-0'}`}>
                {Array.from({ length: FINAL_SECONDS }, (_, i) => (
                  <li
                    key={i}
                    className="size-4 rounded-full border-[2.5px] border-white transition-[background-color,scale] duration-200 sm:size-6"
                    style={phase === 'final' && i < FINAL_SECONDS - left ? { backgroundColor: PAINTS[i % PAINTS.length], borderColor: PAINTS[i % PAINTS.length], scale: '1.12' } : undefined}
                  />
                ))}
              </ol>
            </div>
          )}

          {(phase === 'count' || phase === 'soon') && (
            <div className="text-balance text-center lg:col-start-3 lg:row-start-3 lg:justify-self-center">
              {phase === 'count' && <p className="font-semibold text-white/80 sm:text-lg">{t(copy.on)(when)}</p>}
              {phase === 'soon' && <p className="text-lg font-semibold text-white/80">{t(copy.soonNote)}</p>}
            </div>
          )}
        </div>

        {/* On a wide screen the row stops short of the pot of brushes in the corner. */}
        <footer className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 border-t-2 border-white/10 pt-3.5 text-sm font-semibold text-white/75 sm:pt-4 sm:text-base lg:justify-start lg:pr-56">
          <span className="inline-flex items-center gap-2">
            <CalendarDays aria-hidden="true" className="size-5 text-sun" />
            {t(common.dates)}
          </span>
          <span className="inline-flex items-center gap-2">
            <MapPin aria-hidden="true" className="size-5 text-sun" />
            {t(common.venue)}
          </span>
          {/* The makers of the website, as at the foot of the website itself. */}
          <span className="inline-flex w-full items-center justify-center gap-2.5 text-sm font-normal text-white/60 lg:ml-auto lg:w-auto">
            {t(footer.productOf)}
            <a href={brand.yaticorpUrl} target="_blank" rel="noopener" className="rounded-sm opacity-90 transition-opacity hover:opacity-100">
              <img src={brand.yaticorp} alt="Yaticorp" width={brand.yaticorpSize[0]} height={brand.yaticorpSize[1]} className="h-4 w-auto" />
            </a>
          </span>
        </footer>
      </div>

      {preview && (
        <p className="fixed inset-x-0 bottom-4 z-[5] flex justify-center px-4">
          <span className="inline-flex flex-wrap items-center justify-center gap-3 rounded-full border-[2.5px] border-ink bg-white py-1.5 pl-1.5 pr-1.5 text-sm font-semibold text-ink shadow-[4px_4px_0_0_var(--color-flame)] sm:pl-4">
            <span className="max-sm:sr-only">{t(copy.preview)}</span>
            <button type="button" onClick={onClose} className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 font-bold text-white hover:bg-night">
              <X aria-hidden="true" className="size-4" />
              {t(copy.closePreview)}
            </button>
          </span>
        </p>
      )}

      {phase === 'live' && <Burst />}
    </main>
  )
}
