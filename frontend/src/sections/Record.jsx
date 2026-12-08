import { ArrowDown, Brush, Clock, Trophy } from 'lucide-react'
import Reveal from '../components/Reveal'
import { Eyebrow } from '../components/SectionHeading'
import { record } from '../data/content'
import { useDrawProgress } from '../lib/hooks'
import { useLang } from '../lib/lang'

const CHILDREN = 1400

// The painted line is drawn in a 1200 × 100 box that stretches to the page width.
const VIEW = [1200, 100]
const INSET = 12 // keeps the round ends of the stroke inside the box
/** Height of the line (0 = top of the box, 1 = bottom) at a point along it (0 → 1). */
const wave = (u) => 0.5 + 0.27 * Math.sin(u * Math.PI * 5 + 0.5) + 0.07 * Math.sin(u * Math.PI * 13 + 1)
const lineX = (u) => INSET + u * (VIEW[0] - INSET * 2)
const PATH = Array.from({ length: 121 }, (_, i) => {
  const u = i / 120
  return `${i ? 'L' : 'M'}${lineX(u).toFixed(1)} ${(wave(u) * VIEW[1]).toFixed(1)}`
}).join(' ')
// Three coats of paint, one on top of the other.
const COATS = [
  { dy: 12, width: 6, stroke: 'var(--color-flame)' },
  { dy: 0, width: 15, stroke: 'var(--color-sun)' },
  { dy: -9, width: 3, stroke: '#fff' },
]

const DOT_COLOURS = ['var(--color-flame)', 'var(--color-azure)', 'var(--color-sun)', 'var(--color-leaf)', 'var(--color-berry)']

/** A field of cols × rows dots that colours in from the left, one column at a time. */
function DotField({ cols, rows, progress, className }) {
  const id = `record-dots-${cols}`
  const [w, h] = [cols * 10, rows * 10]
  return (
    <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className={className}>
      <defs>
        <pattern id={`${id}-off`} width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="5" cy="5" r="2.7" fill="rgb(14 11 38 / 0.14)" />
        </pattern>
        {/* 5 × 5 tile in which every row and every column holds all five colours. */}
        <pattern id={`${id}-on`} width="50" height="50" patternUnits="userSpaceOnUse">
          {Array.from({ length: 25 }, (_, i) => {
            const [col, row] = [i % 5, Math.floor(i / 5)]
            return <circle key={i} cx={col * 10 + 5} cy={row * 10 + 5} r="3.4" fill={DOT_COLOURS[(col * 2 + row * 3) % 5]} />
          })}
        </pattern>
        <clipPath id={`${id}-clip`}>
          <rect width={Math.round(cols * progress) * 10} height={h} />
        </clipPath>
      </defs>
      <rect width={w} height={h} fill={`url(#${id}-off)`} />
      <rect width={w} height={h} fill={`url(#${id}-on)`} clipPath={`url(#${id}-clip)`} />
    </svg>
  )
}

/**
 * Spotlight for the Golden Book of World Records attempt: a line of paint that
 * draws itself across the page as you scroll, and 1,400 dots that colour in.
 */
export default function Record() {
  const { lang, t } = useLang()
  const [lineRef, drawn] = useDrawProgress()
  const [dotsRef, counted] = useDrawProgress({ from: 0.95, to: 0.5 })
  const [first, second] = t(record.title)
  const tipX = (lineX(drawn) / VIEW[0]) * 100
  const kn = lang === 'kn'

  return (
    <section id="record" className="grain relative overflow-hidden bg-azure pb-16 pt-24 text-ink lg:pb-20 lg:pt-32">
      <span aria-hidden="true" className="blob -left-40 top-0 size-[30rem] bg-white/25" />
      <span aria-hidden="true" className="blob -right-32 bottom-10 size-[26rem] bg-night/35" style={{ animationDelay: '-7s' }} />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <Eyebrow tile="bg-flame">{t(record.eyebrow)}</Eyebrow>
          <h2
            className={`mt-6 font-display font-extrabold text-white ${
              kn
                ? 'text-[9vw] leading-[1.25] sm:text-6xl lg:text-7xl'
                : 'text-[10.5vw] uppercase leading-[0.95] tracking-[-0.04em] sm:text-7xl lg:text-8xl xl:text-9xl'
            }`}
          >
            <span className="block [text-shadow:4px_4px_0_var(--color-ink)]">{first}</span>
            <span className="pane mt-2 inline-block -rotate-1 rounded-2xl bg-sun px-[0.22em] py-[0.06em] text-ink sm:mt-3">{second}</span>
          </h2>
          <p className="mt-7 max-w-2xl text-lg font-medium">{t(record.lead)}</p>
        </Reveal>

        {/* The line. Purely decorative. */}
        <div aria-hidden="true" className="mt-14 px-3 sm:mt-16 sm:px-0">
          <div ref={lineRef} className="relative h-20 sm:h-28">
            <svg viewBox={`0 0 ${VIEW[0]} ${VIEW[1]}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
              <path d={PATH} fill="none" stroke="rgb(255 255 255 / 0.5)" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
            <svg
              viewBox={`0 0 ${VIEW[0]} ${VIEW[1]}`}
              preserveAspectRatio="none"
              className="absolute inset-0 size-full overflow-visible transition-[clip-path] duration-150 ease-linear"
              style={{ clipPath: `inset(-40px ${100 - tipX}% -40px -40px)` }}
            >
              {COATS.map((coat) => (
                <path
                  key={coat.stroke}
                  d={PATH}
                  transform={`translate(0 ${coat.dy})`}
                  fill="none"
                  stroke={coat.stroke}
                  strokeWidth={coat.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
            {/* The brush rides the tip of the line. */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 transition-[left,top] duration-150 ease-linear"
              style={{ left: `${tipX}%`, top: `${wave(drawn) * 100}%` }}
            >
              <span className="grid size-11 -rotate-12 place-items-center rounded-full border-[2.5px] border-ink bg-white shadow-[3px_3px_0_0_var(--color-ink)]">
                <Brush className="size-5" />
              </span>
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-5 lg:grid-cols-[1.65fr_1fr]">
          <Reveal>
            {/* Count beside the dots on wide screens, above them on narrow ones. */}
            <div ref={dotsRef} className="pane h-full rounded-3xl bg-white p-5 sm:p-7 lg:flex lg:items-center lg:gap-8">
              <div className="lg:w-56 lg:shrink-0">
                <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 lg:flex-col">
                  <span className="font-display text-6xl font-extrabold tabular-nums tracking-tight sm:text-7xl">
                    <span aria-hidden="true">{Math.round(counted * CHILDREN).toLocaleString('en-IN')}</span>
                    <span className="sr-only">{CHILDREN.toLocaleString('en-IN')}</span>
                  </span>
                  <span className="text-lg font-semibold">{t(record.children)}</span>
                </p>
                <p className="mt-4 hidden text-sm font-semibold text-ink/70 lg:block">{t(record.dots)}</p>
              </div>
              <div className="mt-5 lg:mt-0 lg:flex-1">
                <DotField cols={50} rows={28} progress={counted} className="w-full sm:hidden lg:block" />
                <DotField cols={100} rows={14} progress={counted} className="hidden w-full sm:block lg:hidden" />
                <p className="mt-3 text-sm font-semibold text-ink/70 lg:hidden">{t(record.dots)}</p>
              </div>
            </div>
          </Reveal>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
            <Reveal delay={90}>
              <div className="pane flex h-full flex-col justify-center rounded-3xl bg-sun p-5 sm:p-7">
                <p className={`font-display text-5xl font-extrabold sm:text-6xl ${kn ? 'leading-[1.3]' : 'tracking-tight'}`}>{t(record.longest)}</p>
                <p className="mt-1 text-lg font-semibold">{t(record.artwork)}</p>
                <p className="mt-3 self-start rounded-full border-2 border-ink bg-white px-3.5 py-1 text-sm font-bold">{t(record.theme)}</p>
              </div>
            </Reveal>
            <Reveal delay={180}>
              <div className="pane flex h-full flex-col justify-center rounded-3xl bg-ink p-5 text-white sm:p-7" style={{ '--pane-shadow': 'var(--color-flame)' }}>
                <p className="flex items-center gap-3 font-display text-5xl font-extrabold tracking-tight sm:text-6xl">
                  <Clock aria-hidden="true" className="size-9 shrink-0 text-sun sm:size-11" />
                  {t(record.when.value)}
                </p>
                <p className="mt-1 text-lg font-semibold text-white/85">{t(record.when.label)}</p>
              </div>
            </Reveal>
          </div>
        </div>

        <Reveal className="mt-10 flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
          <p className="flex max-w-xl items-start gap-3 text-lg font-semibold">
            <span aria-hidden="true" className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-ink text-sun">
              <Trophy className="size-4" />
            </span>
            {t(record.honour)}
          </p>
          <a
            href="#programme"
            className="pane pane-lift group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 font-bold text-white"
            style={{ '--pane-shadow': 'var(--color-sun)' }}
          >
            {t(record.cta)}
            <ArrowDown aria-hidden="true" className="size-4 transition-transform group-hover:translate-y-1" />
          </a>
        </Reveal>
      </div>
    </section>
  )
}
