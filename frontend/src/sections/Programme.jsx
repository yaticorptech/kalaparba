import { useEffect, useState } from 'react'
import { Sparkles, Star } from 'lucide-react'
import PaintEdge from '../components/PaintEdge'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import { Pencil, Splat } from '../components/ArtKit'
import { days } from '../data/programme'
import { programmeCopy } from '../data/content'
import { useLang } from '../lib/lang'

// Open on today's tab during the fair, otherwise on day one.
const initialDay = () => {
  const today = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata' }).format(new Date()).replaceAll('/', '-')
  const i = days.findIndex((d) => d.date === today)
  return i === -1 ? 0 : i
}

const KEY_STEPS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

// Each day has its own colour, carried from its tab to its timeline.
const LOOK = {
  fri: { weekday: { en: 'Fri', kn: 'ಶುಕ್ರ' }, on: 'bg-flame text-white', colour: 'var(--color-flame)', turn: '-rotate-2' },
  sat: { weekday: { en: 'Sat', kn: 'ಶನಿ' }, on: 'bg-leaf text-ink', colour: 'var(--color-leaf)', turn: 'rotate-1' },
  sun: { weekday: { en: 'Sun', kn: 'ಭಾನು' }, on: 'bg-azure text-white', colour: 'var(--color-azure)', turn: '-rotate-1' },
}
const MONTH = { en: 'Jan 2027', kn: 'ಜನವರಿ 2027' }

export default function Programme() {
  const { t } = useLang()
  const [active, setActive] = useState(initialDay)

  // A link elsewhere on the page can ask for one day's tab (the record band asks for Saturday).
  useEffect(() => {
    const show = (event) => {
      const i = days.findIndex((d) => d.key === event.detail)
      if (i !== -1) setActive(i)
    }
    window.addEventListener('programme:day', show)
    return () => window.removeEventListener('programme:day', show)
  }, [])
  const day = days[active]
  const look = LOOK[day.key]

  const onKeyDown = (e) => {
    const delta = KEY_STEPS[e.key]
    if (!delta) return
    e.preventDefault()
    const next = (active + delta + days.length) % days.length
    setActive(next)
    document.getElementById(`tab-${days[next].key}`)?.focus()
  }

  return (
    <section id="programme" className="relative overflow-hidden bg-canvas pb-24 pt-32 lg:pb-32 lg:pt-44">
      <div aria-hidden="true" className="dots absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_45%)]" />
      <PaintEdge kind="drip" className="bg-azure" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="relative">
          <SectionHeading eyebrow={t(programmeCopy.eyebrow)} title={t(programmeCopy.title)} accent={t(programmeCopy.accent)} tile="bg-azure" />
          <div aria-hidden="true" className="pointer-events-none absolute -top-10 right-0 w-24 sm:-top-12 sm:w-36 lg:w-44">
            <Splat shape={1} className="w-full text-azure" />
            <Pencil className="absolute left-1/2 top-1/2 h-[105%] -translate-x-1/2 -translate-y-1/2 rotate-[40deg] drop-shadow-[4px_4px_0_#0e0b26]" />
          </div>
        </Reveal>

        <Reveal>
          <div role="tablist" aria-label={t(programmeCopy.title)} onKeyDown={onKeyDown} className="mt-12 grid grid-cols-3 gap-3 pr-1.5 sm:gap-6">
            {days.map((d, i) => {
              const selected = i === active
              const tab = LOOK[d.key]
              return (
                <button
                  key={d.key}
                  id={`tab-${d.key}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="programme-panel"
                  aria-label={t(d).tab}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(i)}
                  className={`pane pane-lift rounded-3xl px-3 py-4 text-left transition-[rotate,background-color,color] duration-300 sm:px-6 sm:py-5 ${
                    selected ? `${tab.on} ${tab.turn}` : 'bg-white text-ink'
                  }`}
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="font-display text-5xl font-extrabold leading-[0.9] tracking-tighter tabular-nums sm:text-7xl lg:text-8xl">
                      {d.date.slice(0, 2)}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`mt-1 hidden size-4 rounded-full border-2 border-current sm:block ${selected ? 'bg-current' : ''}`}
                    />
                  </span>
                  <span className="mt-2 block font-display text-lg font-extrabold uppercase tracking-wide sm:text-2xl">{t(tab.weekday)}</span>
                  <span className="block text-xs font-semibold opacity-75 sm:text-sm">{t(MONTH)}</span>
                </button>
              )
            })}
          </div>
        </Reveal>

        <div
          id="programme-panel"
          role="tabpanel"
          aria-labelledby={`tab-${day.key}`}
          tabIndex={0}
          key={day.key}
          className="pane mt-8 overflow-hidden rounded-[2rem] bg-white"
          style={{ '--pane-shadow': look.colour }}
        >
          <h3 className={`border-b-[2.5px] border-ink px-5 py-4 font-display text-2xl font-extrabold tracking-tight sm:px-8 sm:text-3xl ${look.on}`}>
            {t(day).title}
          </h3>
          <ol>
            {day.items.map((item, i) => {
              const [time, text] = t(item)
              return (
                <li
                  key={item.en[0] + item.en[1]}
                  className={`pop grid gap-x-8 gap-y-1.5 border-t-2 border-ink/10 px-5 py-4 first:border-t-0 sm:grid-cols-[12.5rem_1fr] sm:px-8 sm:py-5 ${
                    item.major ? 'bg-canvas' : ''
                  }`}
                  style={{ '--d': `${i * 55}ms` }}
                >
                  <p className="flex items-center gap-2.5 font-display text-[1.05rem] font-extrabold tabular-nums">
                    <span aria-hidden="true" className="tile" style={{ backgroundColor: look.colour }} />
                    {time}
                  </p>
                  <p className={`text-lg ${item.major ? 'font-bold' : 'text-ink/85'}`}>
                    {item.major && (
                      <span className={`mr-2.5 inline-flex items-center gap-1 rounded-full border-2 border-ink px-2.5 py-0.5 align-middle text-xs font-bold uppercase tracking-wider ${look.on}`}>
                        <Star aria-hidden="true" className="size-3 fill-current" />
                        {t(programmeCopy.mainEvent)}
                      </span>
                    )}
                    {item.special && (
                      <span className="mr-2.5 inline-flex items-center rounded-full border-2 border-ink bg-sun px-2.5 py-0.5 align-middle text-xs font-bold uppercase tracking-wider text-ink">
                        {t(programmeCopy.special)}
                      </span>
                    )}
                    {text}
                  </p>
                </li>
              )
            })}
          </ol>
        </div>

        <p className="mt-10 flex items-start gap-3.5 rounded-3xl border-[2.5px] border-dashed border-ink/60 px-5 py-4 text-lg font-medium text-ink/85">
          <Sparkles aria-hidden="true" className="mt-1 size-5 shrink-0" />
          {t(programmeCopy.allDays)}
        </p>
      </div>
    </section>
  )
}
