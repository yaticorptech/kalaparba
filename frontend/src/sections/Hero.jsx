import { useRef } from 'react'
import { ArrowDown, Brush, CalendarDays, MapPin, Ticket, Users } from 'lucide-react'
import DriveImage, { DriveCrop } from '../components/DriveImage'
import ApplyButton from '../components/ApplyButton'
import { INTRO_MS } from '../components/Intro'
import StringLights from '../components/StringLights'
import Stamp from '../components/Stamp'
import { Swatches } from '../components/Palette'
import { Eyebrow } from '../components/SectionHeading'
import { assets, brand, site } from '../data/site'
import { common, hero, paletteCopy } from '../data/content'
import { useNow, useTilt } from '../lib/hooks'
import { useLang } from '../lib/lang'

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE

// Photos cut into kite tiles around the poster (all from earlier editions, in Drive).
const KITES = [
  { id: '1yDX8dhUOeHd4l4R282dqoLpT-rsMhEii', place: '-right-3 -top-10 sm:-right-8', size: 'size-24 sm:size-32', border: 'border-sun', depth: '-26px', delay: '0ms' },
  { id: '1sh7LooQ5331ZmxmfYNsseXcB4ccgC4uu', place: '-left-5 top-[30%] sm:-left-14', size: 'size-20 sm:size-28', border: 'border-berry', depth: '34px', delay: '-2000ms' },
  { id: '1RpwICEkGK26xal0zDmlqsI6LG40qV20p', place: '-bottom-8 right-6 sm:right-12', size: 'size-20 sm:size-24', border: 'border-azure', depth: '-16px', delay: '-4000ms' },
]

/** Splits a word so each letter can drop into place on its own. */
const Letters = ({ text, from = 0 }) =>
  [...text].map((letter, i) => (
    <span key={i} className="letter inline-block" style={{ '--d': `${from + i * 75}ms` }}>
      {letter}
    </span>
  ))

function Countdown() {
  const { t } = useLang()
  const now = useNow(SECOND)
  const start = new Date(site.eventStart).getTime()
  const end = new Date(site.eventEnd).getTime()

  if (now >= end) return <p className="font-semibold text-white/80">{t(hero.countdown.over)}</p>
  if (now >= start) {
    return (
      <p className="inline-flex items-center gap-3 font-display text-xl font-extrabold text-accent">
        <span className="relative flex size-3">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-flame opacity-80" />
          <span className="relative inline-flex size-3 rounded-full bg-flame" />
        </span>
        {t(hero.countdown.live)}
      </p>
    )
  }

  const left = start - now
  const parts = [
    [Math.floor(left / (24 * HOUR)), hero.countdown.days],
    [Math.floor(left / HOUR) % 24, hero.countdown.hours],
    [Math.floor(left / MINUTE) % 60, hero.countdown.minutes],
    [Math.floor(left / SECOND) % 60, hero.countdown.seconds],
  ]
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/60">{t(hero.countdown.toEvent)}</p>
      <dl className="flex gap-2 sm:gap-3" role="timer">
        {parts.map(([value, label], i) => (
          <div key={label.en} className="flex min-w-16 flex-col-reverse items-center rounded-2xl border-2 border-white/15 bg-white/5 px-2 py-1.5 backdrop-blur-sm sm:min-w-[4.5rem]">
            <dt className="text-[0.7rem] font-semibold uppercase tracking-wider text-white/55">{t(label)}</dt>
            <dd className={`font-display text-2xl font-extrabold tabular-nums leading-tight sm:text-3xl ${i === 3 ? 'text-accent' : 'text-white'}`}>
              {String(value).padStart(2, '0')}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export default function Hero() {
  const { lang, t } = useLang()
  const tilt = useTilt(6)
  const sectionRef = useRef(null)
  const applyOpen = Date.now() <= new Date(site.applyDeadline).getTime()
  const facts = [
    [CalendarDays, common.dates],
    [MapPin, common.venue],
    [Ticket, common.freeEntry],
    [Users, common.allIndia],
  ]

  // Feeds the pointer position to the floating pieces (see .parallax).
  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse') return
    const el = sectionRef.current
    el.style.setProperty('--mx', (e.clientX / window.innerWidth - 0.5).toFixed(3))
    el.style.setProperty('--my', (e.clientY / window.innerHeight - 0.5).toFixed(3))
  }

  return (
    <section
      id="top"
      ref={sectionRef}
      onPointerMove={onPointerMove}
      className="grain relative isolate flex min-h-svh flex-col overflow-hidden bg-night text-white"
      style={{ '--intro': `${INTRO_MS}ms` }}
    >
      <div aria-hidden="true" className="lattice absolute inset-0" />
      {/* Colour glows in the corners. They are smaller on phones; at full size they would cover the whole
          narrow screen and turn the night-blue background a flat maroon. */}
      <span aria-hidden="true" className="blob -right-28 -top-20 size-[19rem] bg-flame/45 sm:-right-32 sm:-top-24 sm:size-[38rem]" />
      <span aria-hidden="true" className="blob -left-28 bottom-0 size-[18rem] bg-azure/45 sm:-left-40 sm:size-[34rem]" style={{ animationDelay: '-6s' }} />
      <span aria-hidden="true" className="blob left-1/3 top-1/4 size-[13rem] bg-berry/30 sm:size-[26rem]" style={{ animationDelay: '-11s' }} />
      <span aria-hidden="true" className="blob bottom-10 right-1/4 size-40 bg-accent/30 sm:size-72" style={{ animationDelay: '-3s' }} />

      <StringLights className="absolute inset-x-0 top-[4.75rem]" sag={38} />

      <div className="relative mx-auto grid w-full max-w-7xl flex-1 items-center gap-x-10 gap-y-12 px-4 pb-12 pt-32 sm:gap-y-16 sm:px-6 sm:pb-16 lg:grid-cols-[1.12fr_0.88fr] lg:px-8 lg:pb-11 lg:pt-32">
        <div>
          {/* Smaller on phones so the English line stays on one row. */}
          {/* The organiser's logo. Its lettering is Kannada, so English readers get the seal beside the English line. */}
          {lang === 'kn' ? (
            <p className="rise inline-block rounded-2xl border-2 border-white bg-white px-3 py-1.5 shadow-[4px_4px_0_0_var(--accent)]">
              <img src={brand.presents} alt={t(common.presents)} width={brand.presentsSize[0]} height={brand.presentsSize[1]} className="h-11 w-auto sm:h-14" />
            </p>
          ) : (
            <Eyebrow
              dark
              icon={<img src={brand.seal} alt="" className="-ml-1.5 size-6 shrink-0 rounded-full bg-white sm:size-7" />}
              className="rise max-sm:gap-2 max-sm:px-3 max-sm:text-[0.62rem] max-sm:tracking-[0.09em]"
            >
              {t(common.presents)}
            </Eyebrow>
          )}

          {lang === 'kn' ? (
            <h1 className="paint-in relative mt-5 max-w-xl sm:mt-7" style={{ '--d': '120ms' }}>
              <DriveCrop
                id={assets.wordmark.id}
                natural={assets.wordmark.natural}
                box={assets.wordmark.orange}
                alt="ಕಲಾಪರ್ಬ 2027"
                eager
                className="w-full drop-shadow-[6px_6px_0_rgb(14_11_38/0.9)]"
              />
            </h1>
          ) : (
            <>
              <DriveCrop
                id={assets.wordmark.id}
                natural={assets.wordmark.natural}
                box={assets.wordmark.orange}
                alt="ಕಲಾಪರ್ಬ"
                eager
                className="rise mt-4 w-40 sm:mt-5 sm:w-52"
              />
              <h1 className="mt-2.5 font-display text-[21vw] font-extrabold uppercase leading-[0.84] tracking-[-0.045em] [text-shadow:5px_5px_0_var(--color-ink)] sm:text-[9.5rem] lg:text-[11.5vw] xl:text-[9.25rem]" aria-label="Kala Parba 2027">
                <span aria-hidden="true" className="block">
                  <Letters text="Kala" from={80} />
                  <span style={{ '--d': '820ms' }} className="pop-in ml-[0.12em] inline-block -translate-y-[0.5em] -rotate-6 rounded-full border-[3px] border-ink bg-flame px-[0.9em] py-[0.35em] align-middle text-[0.2em] leading-none tracking-normal text-white [text-shadow:none]">
                    2027
                  </span>
                </span>
                <span aria-hidden="true" className="block text-accent">
                  <Letters text="Parba" from={380} />
                </span>
              </h1>
            </>
          )}

          <p className="rise mt-4 font-serif text-3xl italic leading-tight sm:mt-6 sm:text-[2.6rem]" style={{ '--d': '700ms' }}>
            {t(hero.kicker)}
          </p>
          <p
            className={`rise mt-2 font-bold uppercase text-white/60 sm:mt-3 sm:text-sm sm:tracking-[0.16em] ${lang === 'kn' ? 'text-sm' : 'text-[0.68rem] tracking-[0.1em]'}`}
            style={{ '--d': '760ms' }}
          >
            {t(common.descriptor)}
          </p>
          {/* The lead is left out on phones (and short laptop screens) so the dates and Apply button sit on the first screen. */}
          <p className="rise mt-5 hidden max-w-xl text-lg text-white/85 sm:block lg:hidden lg:[@media(min-height:980px)]:block" style={{ '--d': '820ms' }}>
            {t(hero.lead)}
          </p>

          <ul className="rise mt-4 flex flex-wrap gap-1.5 sm:mt-6 sm:gap-2" style={{ '--d': '880ms' }}>
            {facts.map(([Icon, text]) => (
              <li key={text.en} className="flex items-center gap-1.5 rounded-full border-2 border-white/15 bg-white/8 px-3 py-1 text-[0.82rem] font-semibold backdrop-blur-sm sm:gap-2 sm:px-3.5 sm:py-1.5 sm:text-sm">
                <Icon aria-hidden="true" className="size-4.5 text-accent" />
                {t(text)}
              </li>
            ))}
          </ul>

          <div className="rise mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 pr-2 sm:mt-8 sm:gap-y-4" style={{ '--d': '950ms' }}>
            {applyOpen && <ApplyButton to="#competitions" />}
            {/* Phones already have Programme in the bottom menu, so this button starts at tablet width. */}
            <a
              href="#programme"
              className="group hidden items-center justify-center gap-2 rounded-full border-[2.5px] border-white/80 px-6 py-3.5 font-bold transition-colors hover:bg-white hover:text-ink sm:inline-flex"
            >
              {t(common.seeProgramme)}
              <ArrowDown aria-hidden="true" className="size-4 transition-transform group-hover:translate-y-1" />
            </a>
          </div>
        </div>

        {/* The poster, pinned up like a fresh canvas, with photo kites floating around it. */}
        <div className="relative mx-auto w-full max-w-[17.5rem] sm:max-w-sm lg:max-w-md">
          <div {...tilt} className="tilt">
            <div className="relative rotate-3 rounded-[2rem] border-[3px] border-ink bg-[#edecd2] p-3 shadow-[12px_12px_0_0_var(--accent)] transition-shadow duration-500">
              {/* The organiser's seal and the Kala Parba logo, in the corner the poster leaves free. */}
              <div className="absolute left-[4.5%] top-[4.5%] w-[40%] text-center text-ink">
                <div className="flex items-center justify-center gap-[7%]">
                  <img src={brand.seal} alt="" className="w-[45%] rounded-full mix-blend-multiply" />
                  <DriveImage id={assets.emblemColour} alt="" transparent eager width={300} widths={[150, 300]} sizes="6rem" className="w-[45%]" />
                </div>
                <p className="mt-[5%] text-[0.5rem] font-bold leading-tight sm:text-[0.68rem] lg:text-xs">{t(common.presents)}</p>
              </div>
              <DriveCrop
                id={assets.banner.id}
                natural={assets.banner.natural}
                box={assets.banner.art}
                alt={t(hero.artAlt)}
                width={1600}
                eager
                className="hero-art w-full"
              />
            </div>
          </div>

          {KITES.map((kite) => (
            <div key={kite.id} aria-hidden="true" className={`parallax absolute ${kite.place}`} style={{ '--depth': kite.depth }}>
              <div className="bob" style={{ '--d': kite.delay }}>
                <div className={`rotate-45 overflow-hidden rounded-2xl border-[3px] shadow-[0_18px_40px_-12px_rgb(0_0_0/0.7)] ${kite.border} ${kite.size}`}>
                  <DriveImage id={kite.id} alt="" width={480} widths={[240, 480]} sizes="8rem" eager className="size-full -rotate-45 scale-[1.45] object-cover" />
                </div>
              </div>
            </div>
          ))}

          <div className="parallax absolute -bottom-10 -left-4 sm:-left-12" style={{ '--depth': '20px' }}>
            <Stamp text="8 · 9 · 10 JANUARY 2027 ✦ KADRI PARK ✦ MANGALURU ✦" className="w-28 sm:w-36" centre="bg-accent text-ink text-[0.7rem] sm:text-sm">
              {t(hero.stampCentre)}
            </Stamp>
          </div>
        </div>
      </div>

      <div className="relative border-t-2 border-white/10 bg-ink/40 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-10 gap-y-5 px-4 py-4 sm:px-6 lg:px-8">
          <Countdown />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-white/75">
              <Brush aria-hidden="true" className="size-4 text-accent" />
              {t(paletteCopy.label)}
            </p>
            <Swatches />
          </div>
        </div>
      </div>
    </section>
  )
}
