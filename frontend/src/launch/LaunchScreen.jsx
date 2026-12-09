// The launch screen: a ticking clock that covers the website until the
// organisers launch it. It counts down to the time they set (or says
// "launching soon" while none is set), beats out the last ten seconds, and
// then bursts into paint and lets the website through.
//
// LaunchGate decides when this is shown and tells it the launch time.
import { useEffect, useMemo, useRef, useState } from 'react'
import { CalendarDays, MapPin, Volume2, VolumeX, X } from 'lucide-react'
import { BrushPot, FlatBrush, Paintbrush, Splat } from '../components/ArtKit'
import { DriveCrop } from '../components/DriveImage'
import StringLights from '../components/StringLights'
import { common, footer, hero } from '../data/content'
import { moments } from '../data/curation'
import { launch as copy } from '../data/launch'
import { assets, brand } from '../data/site'
import { TRANSPARENT_WIDTH, driveImage } from '../lib/drive'
import { prefersReducedMotion } from '../lib/hooks'
import { useLang } from '../lib/lang'
import { createSound } from './sound'

const PAINTS = ['#ffc61a', '#ff4a2e', '#2f7bff', '#1fbf75', '#ff3d8b']
const INK = '#0e0b26'
const CANVAS = '#fff5df'
const FINAL_SECONDS = 10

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

const RING = 2 * Math.PI * 180 // the band of five paints that turns around the dial
const BEADS = 2 * Math.PI * 203 // the string of beads outside it, turning the other way
const QUARTERS = ['#ff4a2e', '#2f7bff', '#1fbf75', '#ff3d8b'] // 12, 3, 6 and 9 o'clock
// The photographs inside the dial (the website's "moments" from earlier editions). The second hand
// unwraps one with each turn: the part it has swept shows the new photograph, the rest still the last one.
const PHOTO = 124 // how far from the middle the photograph reaches; the hour marks keep the rim
const PIE = 2 * Math.PI * (PHOTO / 2) // a circle drawn this thick is a slice of pie, as long as its dash
const photo = (turnNumber) => driveImage(moments[turnNumber % moments.length].id, 640)

/**
 * `now` sets the hands. In the last ten seconds `count` takes over the middle
 * of the dial, and the shadow behind it changes paint with every beat.
 * Until then the dial fills with photographs, uncovered by the second hand as it goes round.
 */
function Clock({ now, count, live, label, className = '' }) {
  // The hands turn on from where they started, so the second hand never spins back from 59 to 0.
  const second = Math.floor(now / 1000)
  const start = useRef(null)
  if (!start.current) {
    const time = new Date(now)
    start.current = { second, seconds: time.getSeconds(), minutes: time.getMinutes(), hours: time.getHours() % 12 }
  }
  const elapsed = second - start.current.second
  const seconds = start.current.seconds + elapsed
  const turn = (degrees) => ({ transform: `rotate(${degrees}deg)` })
  // Each turn of the second hand, counted from where it stood when the screen opened, unwraps one photograph.
  const turnNumber = Math.floor(elapsed / 60)
  const swept = (elapsed % 60) / 60

  // The next photograph is fetched while this one is being unwrapped.
  useEffect(() => {
    new Image().src = photo(turnNumber + 1)
  }, [turnNumber])
  const shadow = count == null ? PAINTS[0] : PAINTS[count % PAINTS.length]

  return (
    <svg role="img" aria-label={label} viewBox="-218 -218 436 436" className={`launch-clock ${count != null || live ? 'is-racing' : ''} ${className}`}>
      <defs>
        <clipPath id="launch-emblem">
          <circle r="60" />
        </clipPath>
        <clipPath id="launch-photo">
          <circle r={PHOTO} />
        </clipPath>
        {/* The slice the second hand has swept so far. It starts where the hand stood and grows with every tick. */}
        <mask id="launch-swept" maskUnits="userSpaceOnUse" x={-PHOTO} y={-PHOTO} width={PHOTO * 2} height={PHOTO * 2}>
          <circle key={turnNumber} r={PHOTO / 2} fill="none" stroke="#ffffff" strokeWidth={PHOTO} strokeDasharray={`${swept * PIE} ${PIE}`} transform={`rotate(${start.current.seconds * 6 - 90})`} className="launch-unwrap" />
        </mask>
      </defs>

      <circle r="203" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="5" strokeLinecap="round" strokeDasharray={`0.1 ${BEADS / 60 - 0.1}`} className="launch-ring-back" />
      <circle r="180" fill="none" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="15" />
      <g className="launch-ring">
        {PAINTS.map((paint, i) => (
          <circle key={paint} r="180" fill="none" stroke={paint} strokeWidth="13" strokeLinecap="round" strokeDasharray={`${RING / 5 - 40} ${RING}`} strokeDashoffset={(-i * RING) / 5} />
        ))}
      </g>

      {/* The dial: a pane of canvas with its hard shadow, as everywhere on the site. */}
      <circle cx="10" cy="10" r="153" fill={shadow} stroke={INK} strokeWidth="5" className="launch-shadow" />
      <circle r="153" fill={CANVAS} stroke={INK} strokeWidth="7" />
      {count == null ? (
        <>
          {/* Under the first photograph: the Kala Parba emblem. Under each later one: the photograph before it. */}
          {turnNumber === 0 ? (
            <>
              <circle r="62" fill={INK} />
              <image href={driveImage(assets.emblemColour, TRANSPARENT_WIDTH)} x="-60" y="-60" width="120" height="120" clipPath="url(#launch-emblem)" preserveAspectRatio="xMidYMid slice" />
            </>
          ) : (
            <image key={turnNumber - 1} href={photo(turnNumber - 1)} x={-PHOTO} y={-PHOTO} width={PHOTO * 2} height={PHOTO * 2} clipPath="url(#launch-photo)" preserveAspectRatio="xMidYMid slice" />
          )}
          <g mask="url(#launch-swept)">
            <circle r={PHOTO} fill={INK} />
            <image key={turnNumber} href={photo(turnNumber)} x={-PHOTO} y={-PHOTO} width={PHOTO * 2} height={PHOTO * 2} clipPath="url(#launch-photo)" preserveAspectRatio="xMidYMid slice" />
          </g>
          {turnNumber > 0 && <circle r={PHOTO} fill="none" stroke={INK} strokeWidth="4" />}
          {turnNumber === 0 && <circle r={PHOTO} fill="none" stroke={INK} strokeWidth="4" strokeDasharray={`${swept * 2 * Math.PI * PHOTO} ${2 * Math.PI * PHOTO}`} transform={`rotate(${start.current.seconds * 6 - 90})`} className="launch-unwrap" />}
          {/* The hour hand, and a paintbrush for the minute hand. */}
          <g className="launch-hand" style={turn(start.current.hours * 30 + start.current.minutes * 0.5 + seconds / 120)}>
            <path d="M-7.5 16 L-7.5 -70 Q-7.5 -88 0 -95 Q7.5 -88 7.5 -70 L7.5 16 Q0 22 -7.5 16 Z" fill="#ffc61a" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          </g>
          <g className="launch-hand" style={turn(start.current.minutes * 6 + seconds * 0.1)}>
            <path d="M-5 20 L-5 -96 L5 -96 L5 20 Q0 25 -5 20 Z" fill="#2f7bff" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
            <rect x="-6.5" y="-108" width="13" height="13" fill="#ffffff" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M-6.5 -108 Q-9 -126 0 -140 Q9 -126 6.5 -108 Z" fill="#ff4a2e" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          </g>
        </>
      ) : (
        <text key={count} y="6" textAnchor="middle" dominantBaseline="central" fontSize="168" fontWeight="800" fill={INK} className="launch-count font-display">
          {count}
        </text>
      )}

      {/* The marks keep to the rim, outside the photograph: paint tiles at 12, 3, 6 and 9. */}
      {Array.from({ length: 60 }, (_, i) =>
        i % 15 === 0 ? (
          <rect key={i} x="-8" y="-8" width="16" height="16" rx="2" fill={QUARTERS[i / 15]} stroke={INK} strokeWidth="3.5" transform={`rotate(${i * 6}) translate(0 -137) rotate(45)`} />
        ) : i % 5 === 0 ? (
          <rect key={i} x="-3.5" y="-145" width="7" height="16" rx="3.5" fill={INK} transform={`rotate(${i * 6})`} />
        ) : (
          <rect key={i} x="-1.25" y="-145" width="2.5" height="8" rx="1.25" fill={INK} fillOpacity="0.4" transform={`rotate(${i * 6})`} />
        ),
      )}

      <g className="launch-second" style={turn(seconds * 6)}>
        <path d="M0 36 L0 -140" stroke={INK} strokeWidth="7" strokeLinecap="round" />
        <path d="M0 36 L0 -140" stroke="#ff3d8b" strokeWidth="3" strokeLinecap="round" />
        <circle cy="36" r="7" fill="#ff3d8b" stroke={INK} strokeWidth="3" />
      </g>
      <circle r="10" fill={INK} />
      <circle r="4" fill="#ffc61a" />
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
  ['days', 'bg-sun text-ink', '-rotate-2', 'lg:col-start-1 lg:row-start-2 lg:self-end lg:justify-self-end'],
  ['hours', 'bg-flame text-white', 'rotate-1', 'lg:col-start-1 lg:row-start-3 lg:self-start lg:justify-self-end'],
  ['minutes', 'bg-azure text-white', '-rotate-1', 'lg:col-start-3 lg:row-start-2 lg:self-end lg:justify-self-start'],
  ['seconds', 'bg-leaf text-ink', 'rotate-2', 'lg:col-start-3 lg:row-start-3 lg:self-start lg:justify-self-start'],
]
const two = (n) => String(n).padStart(2, '0')

/** The emblem, "National-level art exhibition" and the name. Also heads the guest's launch button (GuestLaunch.jsx). */
export function LaunchTitle({ className = '' }) {
  const { lang, t } = useLang()
  return (
    <div className={`flex items-center justify-center gap-4 text-center sm:text-left lg:gap-5 ${className}`}>
      {/* The emblem stands beside the name, not over it, so the clock below keeps its height. A phone has no room for it; there it is in the middle of the dial. */}
      <img src={driveImage(assets.emblemColour, TRANSPARENT_WIDTH)} alt="" referrerPolicy="no-referrer" className="launch-emblem hidden size-20 shrink-0 rounded-full border-2 border-white/25 sm:block" />
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/70 sm:text-base lg:text-sm">{t(hero.kicker)}</p>
        {/* The name as the website's first screen writes it: the brushed Kannada wordmark, or the capitals with "Parba" in the accent colour; the year on a tilted pill. */}
        <h1 className="launch-title mt-2 flex items-center justify-center whitespace-nowrap font-display text-[2.7rem] font-extrabold uppercase leading-[0.84] tracking-[-0.045em] [text-shadow:3px_3px_0_var(--color-ink)] sm:justify-start sm:text-6xl lg:text-[clamp(2.75rem,4.4vw,4rem)]">
          {lang === 'kn' ? (
            <DriveCrop id={assets.wordmark.id} natural={assets.wordmark.natural} box={assets.wordmark.orange} alt={t(common.name)} eager className="w-[4.6em] shrink-0 drop-shadow-[3px_3px_0_rgb(14_11_38/0.9)]" />
          ) : (
            <span>
              Kala <span className="text-accent">Parba</span>
            </span>
          )}
          <span className="ml-[0.5em] inline-block -translate-y-[0.55em] -rotate-6 rounded-full border-[2.5px] border-ink bg-flame px-[0.8em] py-[0.35em] text-[0.3em] leading-none tracking-normal text-white [text-shadow:none]">2027</span>
        </h1>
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
  const phase = left == null ? 'soon' : left === 0 ? 'live' : left <= FINAL_SECONDS ? 'final' : 'count'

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

      <div className="launch-body relative z-[2] mx-auto flex min-h-full max-w-[100rem] flex-col px-4 pb-5 pt-14 sm:px-8 sm:pb-6 sm:pt-20 lg:pt-16">
        {/* The name stands over the clock: under the organisers' badge on a phone, between the badge and the language switch on a wide screen. */}
        <header className="grid grid-cols-[auto_auto] items-start justify-between gap-x-3 gap-y-5 lg:grid-cols-[1fr_auto_1fr]">
          <span className="justify-self-start rounded-full border-[2.5px] border-ink bg-white px-4 py-1.5 shadow-[4px_4px_0_0_var(--color-sun)]">
            <img src={brand.presents} alt={t(common.presents)} width={brand.presentsSize[0]} height={brand.presentsSize[1]} className="h-6 w-auto sm:h-8" />
          </span>
          <LaunchTitle className="order-3 col-span-2 lg:order-2 lg:col-span-1" />
          <div className="order-2 flex items-center gap-2 justify-self-end lg:order-3">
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

        {/* The clock stands in the middle. On a wide screen the countdown's tiles stand on either side of it, two and two; on a narrow one they make a row beneath it. */}
        <div className="grid flex-1 content-center items-center gap-5 py-5 sm:gap-7 sm:py-7 lg:grid-cols-[1fr_auto_1fr] lg:gap-x-10 lg:gap-y-4 lg:py-2 xl:gap-x-14">
          <div className="relative mx-auto lg:col-start-2 lg:row-span-2 lg:row-start-2">
            <div className="launch-dial relative mx-auto my-[6%] w-[min(84vw,42dvh)] sm:w-[min(64vw,40dvh)] lg:w-[min(40vw,calc(88dvh-290px))]">
              <FlatBrush paint="var(--color-azure)" handle="var(--color-flame)" className="launch-brush absolute left-1/2 top-1/2 h-[132%]" style={{ '--turn': '31deg' }} />
              <Paintbrush paint="var(--color-berry)" handle="var(--color-sun)" className="launch-brush absolute left-1/2 top-1/2 h-[132%]" style={{ '--turn': '-31deg', '--d': '-2.5s' }} />
              <Clock now={now} count={phase === 'final' ? left : null} live={phase === 'live'} label={t(copy.clock)} className="relative w-full" />
            </div>
            {wantSound && !audible && (
              <p className="launch-ask flex justify-center lg:absolute lg:inset-x-0 lg:bottom-0">
                <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border-[2.5px] border-ink bg-sun px-4 py-2 font-bold text-ink shadow-[4px_4px_0_0_#ffffff]">
                  <Volume2 aria-hidden="true" className="size-5" />
                  {t(copy.sound.ask)}
                </span>
              </p>
            )}
          </div>

          {/* What is happening, in a line: over the clock on a wide screen, under it on a narrow one. */}
          <div className="text-center lg:col-span-3 lg:row-start-1" aria-live={phase === 'live' ? 'assertive' : undefined}>
            {phase === 'count' && <p className="text-base font-bold uppercase tracking-[0.16em] text-sun sm:text-lg lg:text-base">{t(copy.countingDown)}</p>}
            {phase === 'soon' && (
              <p className="kn-roomy font-display text-4xl font-extrabold text-sun sm:text-6xl lg:text-4xl">
                {t(copy.soon)}
                <span aria-hidden="true" className="launch-dots">
                  <span>.</span>
                  <span>.</span>
                  <span>.</span>
                </span>
              </p>
            )}
            {phase === 'final' && <p className="kn-roomy font-display text-4xl font-extrabold text-sun sm:text-6xl lg:text-4xl">{t(copy.final)}</p>}
            {phase === 'live' && <p className="launch-live kn-roomy font-display text-5xl font-extrabold text-sun sm:text-7xl lg:text-5xl">{t(copy.live)}</p>}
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

          {phase !== 'live' && (
            <div className="text-center lg:col-span-3 lg:row-start-4">
              {phase === 'count' && <p className="font-semibold text-white/80 sm:text-lg lg:text-base">{t(copy.on)(when)}</p>}
              {phase === 'soon' && <p className="text-lg font-semibold text-white/80 lg:text-base">{t(copy.soonNote)}</p>}
              {phase === 'final' && (
                // Ten beads, one lit for each second gone.
                <ol aria-hidden="true" className="flex flex-wrap justify-center gap-2 sm:gap-3 lg:gap-2">
                  {Array.from({ length: FINAL_SECONDS }, (_, i) => (
                    <li
                      key={i}
                      className="size-5 rounded-full border-[2.5px] border-white transition-[background-color,scale] duration-200 sm:size-7 lg:size-6"
                      style={i < FINAL_SECONDS - left ? { backgroundColor: PAINTS[i % PAINTS.length], borderColor: PAINTS[i % PAINTS.length], scale: '1.12' } : undefined}
                    />
                  ))}
                </ol>
              )}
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
