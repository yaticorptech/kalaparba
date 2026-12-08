import { ArrowDown, ArrowRight, Award, Building2, Clock, GraduationCap, Paintbrush, Palette, Trophy } from 'lucide-react'
import LongCanvas from '../components/LongCanvas'
import Reveal from '../components/Reveal'
import { Eyebrow } from '../components/SectionHeading'
import { useApply } from '../apply/ApplyProvider'
import { record } from '../data/content'
import { recordForm } from '../data/record-form'
import { useDrawProgress } from '../lib/hooks'
import { useLang } from '../lib/lang'

const CHILDREN = 1400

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

// The event is on the Saturday; its link opens the programme on that day.
// The three ways to register for the event, each with its own look.
const WAYS = [
  { kind: 'student', icon: GraduationCap, tint: 'bg-sun text-ink', shadow: 'var(--color-sun)' },
  { kind: 'institution', icon: Building2, tint: 'bg-flame text-white', shadow: 'var(--color-flame)' },
  { kind: 'teacher', icon: Palette, tint: 'bg-berry text-white', shadow: 'var(--color-berry)' },
]

/** "Be part of the record": free registration for students, schools and institutions, and art teachers. */
function Register() {
  const { t } = useLang()
  const { recordOpen, hasServer, openRecord } = useApply()

  return (
    <div id="record-register" className="mt-14 scroll-mt-6 rounded-[2rem] border-[2.5px] border-ink bg-night p-5 text-white shadow-[6px_6px_0_0_var(--color-ink)] sm:p-8 lg:p-10">
      <Reveal>
        <p className="inline-flex items-center gap-2 rounded-full bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-ink">{t(recordForm.eyebrow)}</p>
        <h3 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">{t(recordForm.heading)}</h3>
        <p className="mt-3 max-w-3xl text-lg text-white/85">{t(recordForm.lead)}</p>
      </Reveal>

      {recordOpen ? (
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {WAYS.map(({ kind, icon: Icon, tint, shadow }, i) => (
            <Reveal as="li" key={kind} delay={i * 80}>
              {/* The whole card is the button. */}
              <button
                type="button"
                onClick={() => openRecord(kind)}
                className="pane pane-lift group flex h-full w-full flex-col rounded-3xl bg-white p-5 text-left text-ink sm:p-6"
                style={{ '--pane-shadow': shadow }}
              >
                <span className="flex items-center justify-between gap-3">
                  <span className={`grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-ink ${tint}`}>
                    <Icon aria-hidden="true" className="size-6" />
                  </span>
                  <span className="rounded-full border-2 border-ink px-3 py-0.5 text-xs font-bold uppercase tracking-[0.12em]">{t(recordForm.free)}</span>
                </span>
                <span className="mt-4 block font-display text-2xl font-extrabold leading-tight">{t(recordForm.kinds[kind].label)}</span>
                <span className="mt-2 block text-ink/75">{t(recordForm.kinds[kind].blurb)}</span>
                {/* What this group is given, from the organisers' table. */}
                <span className="mt-4 block flex-1 rounded-2xl border-2 border-ink bg-canvas p-4">
                  <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-ink/65">
                    <Award aria-hidden="true" className="size-4 shrink-0" />
                    {t(recordForm.receive)}
                  </span>
                  <span className="mt-1.5 block font-bold leading-snug">{t(recordForm.kinds[kind].award)}</span>
                  <span className="mt-1.5 block text-sm text-ink/75">{t(recordForm.kinds[kind].awardNote)}</span>
                </span>
                <span className="mt-5 inline-flex items-center gap-2 self-start rounded-full bg-ink px-5 py-2.5 font-bold text-white">
                  {t(recordForm.register)}
                  <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </button>
            </Reveal>
          ))}
        </ul>
      ) : (
        <p className="mt-6 rounded-2xl border-2 border-white/40 px-4 py-3 text-lg font-semibold">{t(hasServer ? recordForm.closedNote : recordForm.callNote)}</p>
      )}

      {/* What to bring on the day. */}
      <p className="mt-6 flex items-start gap-3 rounded-2xl border-2 border-white/30 bg-white/10 px-4 py-3.5">
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-sun text-ink">
          <Paintbrush className="size-5" />
        </span>
        <span>
          <span className="block text-xs font-bold uppercase tracking-[0.12em] text-sun">{t(recordForm.bringLabel)}</span>
          <span className="mt-0.5 block text-lg font-medium text-white/95">{t(recordForm.bring)}</span>
        </span>
      </p>
    </div>
  )
}

/**
 * Spotlight for the Golden Book of World Records attempt: a long canvas that
 * is painted in and slides past as you scroll, and 1,400 dots that colour in.
 */
export default function Record() {
  const { lang, t } = useLang()
  const [lineRef, drawn] = useDrawProgress()
  const [dotsRef, counted] = useDrawProgress({ from: 0.95, to: 0.5 })
  const [first, second] = t(record.title)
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

      </div>

      {/* The canvas flows across the whole screen. An illustration, so it is hidden from screen readers; the caption says what it is. */}
      <div ref={lineRef} className="relative mt-10 sm:mt-12">
        <LongCanvas progress={drawn} />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="mt-3 text-sm font-semibold text-ink/75">{t(record.canvasNote)}</p>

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
                  <span className="whitespace-nowrap">{t(record.when.value)}</span>
                </p>
                <p className="mt-1 text-lg font-semibold text-white/85">{t(record.when.label)}</p>
              </div>
            </Reveal>
          </div>
        </div>

        <Register />

        <Reveal className="mt-10 flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
          <p className="flex max-w-xl items-start gap-3 text-lg font-semibold">
            <span aria-hidden="true" className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-ink text-sun">
              <Trophy className="size-4" />
            </span>
            {t(record.honour)}
          </p>
          <a
            href="#programme"
            onClick={() => window.dispatchEvent(new CustomEvent('programme:day', { detail: 'sat' }))}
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
