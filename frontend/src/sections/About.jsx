import { useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import DriveImage from '../components/DriveImage'
import CountUp from '../components/CountUp'
import PaintEdge from '../components/PaintEdge'
import Reveal from '../components/Reveal'
import { Accented, Eyebrow } from '../components/SectionHeading'
import { Paintbrush, PaintPalette, Splat, Swatches } from '../components/ArtKit'
import { about, common } from '../data/content'
import { sectionPhotos } from '../data/curation'
import { prefersReducedMotion } from '../lib/hooks'
import { useLang } from '../lib/lang'

/** The brochure's three questions. Words light up one by one as the reader scrolls past. */
function Poem() {
  const { t } = useLang()
  const ref = useRef(null)
  const lines = t(about.poem).map((line) => line.split(' '))
  const total = lines.flat().length
  const [lit, setLit] = useState(0)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const update = () => {
      const r = ref.current.getBoundingClientRect()
      const vh = window.innerHeight
      const progress = (vh * 0.88 - r.top) / (r.height + vh * 0.3)
      setLit(Math.round(Math.max(0, Math.min(1, progress)) * total))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [total])

  let index = 0
  return (
    <blockquote ref={ref} className="kn-roomy font-serif text-[1.7rem] italic leading-snug text-ink sm:text-4xl lg:text-[2.6rem]">
      {lines.map((words) => (
        <p key={words.join(' ')} className="mt-2 first:mt-0">
          {words.map((word) => {
            const on = index < lit
            index += 1
            return (
              <span key={index} className={`poem-word ${on ? 'is-lit' : ''}`}>
                {word}{' '}
              </span>
            )
          })}
        </p>
      ))}
    </blockquote>
  )
}

const PRINTS = [
  { place: 'left-0 top-0 w-[66%]', turn: '-rotate-3', shadow: 'var(--color-flame)', ratio: 'aspect-[3/2]', sizes: '(min-width: 1024px) 30vw, 65vw' },
  { place: 'bottom-0 right-0 w-[56%]', turn: 'rotate-2', shadow: 'var(--color-azure)', ratio: 'aspect-[3/2]', sizes: '(min-width: 1024px) 25vw, 55vw' },
  { place: 'bottom-[5%] left-[4%] w-[38%]', turn: '-rotate-6', shadow: 'var(--color-sun)', ratio: 'aspect-[4/3]', sizes: '(min-width: 1024px) 18vw, 40vw' },
]

const STATS = [
  { box: 'bg-sun text-ink -rotate-1', shadow: 'var(--color-ink)' },
  { box: 'bg-flame text-white rotate-1', shadow: 'var(--color-ink)' },
  { box: 'bg-azure text-white -rotate-1', shadow: 'var(--color-ink)' },
  { box: 'bg-leaf text-ink rotate-1', shadow: 'var(--color-ink)' },
]

export default function About() {
  const { t } = useLang()

  return (
    <section id="about" className="relative bg-canvas pb-32 pt-16 lg:pb-44 lg:pt-20">
      <div aria-hidden="true" className="dots absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_70%,transparent)]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="relative">
          <Eyebrow tile="bg-azure">{t(common.tagline)}</Eyebrow>
          <h2 className="mt-5 max-w-5xl font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-tight text-ink sm:text-6xl lg:text-7xl">
            <Accented text={t(about.title)} accent={t(about.accent)} />
          </h2>
          {/* A test card of the five paints, and the palette they came from. */}
          <Swatches className="mt-7" stroke="h-3.5 w-14 sm:h-4 sm:w-20" />
          <div className="absolute -top-2 right-0 hidden w-56 xl:block">
            <PaintPalette className="w-full rotate-[10deg] drop-shadow-[6px_6px_0_#0e0b26]" />
            <Paintbrush className="pointer-events-none absolute -top-6 left-[38%] h-60 rotate-[52deg] drop-shadow-[4px_4px_0_#0e0b26]" />
          </div>
        </Reveal>

        <div className="mt-16 grid items-center gap-x-16 gap-y-14 lg:grid-cols-2">
          {/* Three prints pinned at slight angles, like the stack of paintings on the poster. */}
          <Reveal className="relative mx-auto aspect-[5/4] w-full max-w-xl" aria-hidden="true">
            {sectionPhotos.about.map((id, i) => (
              <div
                key={id}
                className={`pane absolute rounded-xl bg-white p-2 transition-[rotate,scale] duration-300 hover:z-10 hover:scale-105 hover:rotate-0 ${PRINTS[i].place} ${PRINTS[i].turn}`}
                style={{ '--pane-shadow': PRINTS[i].shadow }}
              >
                <DriveImage id={id} alt="" sizes={PRINTS[i].sizes} className={`w-full rounded-md object-cover ${PRINTS[i].ratio}`} />
              </div>
            ))}
          </Reveal>

          <div>
            <Poem />
            <Reveal>
              <p className="mt-8 text-lg text-ink/80">{t(about.body)}</p>
              <p className="mt-5 flex items-start gap-3 text-lg font-bold text-ink">
                <span aria-hidden="true" className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-ink text-white">
                  <ArrowRight className="size-4" />
                </span>
                {t(about.buy)}
              </p>
            </Reveal>
          </div>
        </div>

        <div className="relative mt-20">
          <Splat shape={0} className="absolute -left-12 -top-14 w-36 text-berry sm:-left-16 sm:-top-16 sm:w-48" />
          <Splat shape={1} className="absolute -bottom-14 -right-10 w-36 text-sun sm:-bottom-16 sm:-right-14 sm:w-48" />
        <dl className="relative grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {about.facts.map((fact, i) => (
            <Reveal key={fact.value} delay={i * 90}>
              <div className={`pane flex h-full flex-col-reverse justify-end gap-2 rounded-3xl p-5 sm:p-6 ${STATS[i].box}`} style={{ '--pane-shadow': STATS[i].shadow }}>
                <dt className="text-[0.95rem] font-semibold leading-snug opacity-90">{t(fact)}</dt>
                <dd className={`font-display font-extrabold tracking-tight ${fact.value.length > 7 ? 'text-3xl sm:text-4xl xl:text-5xl' : 'text-4xl sm:text-5xl xl:text-6xl'}`}>
                  <CountUp value={fact.value} />
                </dd>
              </div>
            </Reveal>
          ))}
        </dl>
        </div>
      </div>
      <PaintEdge kind="brush" className="bg-ink" />
    </section>
  )
}
