import { useMemo, useState } from 'react'
import { Maximize2 } from 'lucide-react'
import DriveImage from '../components/DriveImage'
import Lightbox from '../components/Lightbox'
import Marquee from '../components/Marquee'
import PaintEdge from '../components/PaintEdge'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import StringLights from '../components/StringLights'
import { galleries, moments, sectionPhotos } from '../data/curation'
import { common, galleryCopy } from '../data/content'
import { useLang } from '../lib/lang'

const PAGE = 24

// Second reel: the photos used elsewhere on the page, minus any already in the first reel.
const momentIds = new Set(moments.map((m) => m.id))
const extras = [...new Set([...sectionPhotos.about, ...sectionPhotos.apply, ...Object.values(sectionPhotos.highlights)])].filter(
  (id) => !momentIds.has(id),
)

/** Two reels of film rolling in opposite directions. Hover to pause, click a frame to open it. */
function Filmstrip() {
  const { t } = useLang()
  const [open, setOpen] = useState(null)
  const items = useMemo(
    () => [
      ...moments.map((m) => ({ id: m.id, alt: t(m), label: t(m), caption: `${t(m)} · ${m.year}` })),
      ...extras.map((id, i) => ({ id, alt: t(galleryCopy.photoAlt)('', i + 1), caption: t(common.name) })),
    ],
    [t],
  )
  const reels = [
    { offset: 0, frames: items.slice(0, moments.length), reverse: false, turn: '-rotate-1', speed: 75 },
    { offset: moments.length, frames: items.slice(moments.length), reverse: true, turn: 'rotate-1', speed: 85 },
  ]

  return (
    <div className="mt-14 space-y-5 overflow-x-clip">
      {reels.map((reel) => (
        <div key={reel.offset} className={`-mx-6 border-y-[3px] border-white/85 ${reel.turn}`}>
          <Marquee pausable reverse={reel.reverse} speed={reel.speed}>
            {(copy) =>
              reel.frames.map((frame, i) => (
                <button
                  key={frame.id}
                  type="button"
                  tabIndex={copy === 0 ? 0 : -1}
                  onClick={() => setOpen(reel.offset + i)}
                  className="film-cell group relative block shrink-0 text-left"
                >
                  <span className="relative block overflow-hidden rounded-md">
                    <DriveImage
                      id={frame.id}
                      alt={frame.alt}
                      width={480}
                      widths={[320, 480, 800]}
                      sizes="18rem"
                      className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    {frame.label && (
                      <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/95 to-transparent px-3 pb-2 pt-9 text-sm font-semibold leading-snug text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                        {frame.label}
                      </span>
                    )}
                    <span aria-hidden="true" className="absolute right-2 top-2 grid size-8 scale-0 place-items-center rounded-full bg-accent text-ink transition-transform duration-300 group-hover:scale-100">
                      <Maximize2 className="size-4" />
                    </span>
                  </span>
                </button>
              ))
            }
          </Marquee>
        </div>
      ))}
      <Lightbox items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </div>
  )
}

function FullGallery() {
  const { t } = useLang()
  const [yearIndex, setYearIndex] = useState(0)
  const [shown, setShown] = useState(PAGE)
  const [open, setOpen] = useState(null)
  const { year, photos } = galleries[yearIndex]

  const items = useMemo(
    () => photos.map((p, i) => ({ id: p.id, alt: t(galleryCopy.photoAlt)(year, i + 1), caption: `${t(common.name)} ${year}` })),
    [photos, year, t],
  )

  const pickYear = (i) => {
    setYearIndex(i)
    setShown(PAGE)
  }

  return (
    <div className="mx-auto mt-24 max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b-2 border-white/20 pb-5">
        <h3 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{t(galleryCopy.allTitle)}</h3>
        <div role="group" aria-label={t(galleryCopy.allTitle)} className="flex gap-2.5">
          {galleries.map((g, i) => (
            <button
              key={g.year}
              type="button"
              aria-pressed={i === yearIndex}
              onClick={() => pickYear(i)}
              className={`rounded-full border-2 px-4 py-2 font-display text-lg font-extrabold transition-colors ${
                i === yearIndex ? 'border-accent bg-accent text-ink' : 'border-white/30 text-white hover:border-white'
              }`}
            >
              {g.year}
              <span className="ml-2 font-sans text-sm font-semibold opacity-70">{t(galleryCopy.count)(g.photos.length)}</span>
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-4 xl:grid-cols-6">
        {items.slice(0, shown).map((item, i) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="group block w-full overflow-hidden rounded-xl border-2 border-white/15 transition-[border-color,rotate,scale] duration-300 hover:z-10 hover:scale-105 hover:border-accent hover:-rotate-1"
            >
              <DriveImage
                id={item.id}
                alt={item.alt}
                width={480}
                widths={[240, 360, 480, 720]}
                sizes="(min-width: 1280px) 16vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
            </button>
          </li>
        ))}
      </ul>

      {shown < items.length && (
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE)}
            className="pane pane-lift rounded-full bg-accent px-7 py-3.5 font-bold text-ink"
            style={{ '--pane-shadow': 'var(--color-canvas)' }}
          >
            {t(galleryCopy.more)}
            <span className="ml-2 font-semibold tabular-nums opacity-70">
              {Math.min(shown, items.length)} / {items.length}
            </span>
          </button>
        </div>
      )}

      <Lightbox items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </div>
  )
}

export default function Gallery() {
  const { t } = useLang()
  return (
    <section id="gallery" className="grain relative overflow-hidden bg-ink pb-36 pt-32 text-white lg:pb-48 lg:pt-40">
      <div aria-hidden="true" className="lattice absolute inset-0" />
      <span aria-hidden="true" className="blob -left-40 top-20 size-[30rem] bg-flame/20" />
      <span aria-hidden="true" className="blob -right-40 bottom-40 size-[30rem] bg-leaf/15" style={{ animationDelay: '-9s' }} />
      <PaintEdge kind="torn" className="bg-canvas" />
      <StringLights className="absolute inset-x-0 top-6" sag={54} />

      <div className="relative">
        <Reveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading dark eyebrow={t(galleryCopy.eyebrow)} title={t(galleryCopy.title)} accent={t(galleryCopy.accent)} lead={t(galleryCopy.lead)} tile="bg-leaf" />
          <p className="mt-3 text-sm font-semibold text-white/50">{t(galleryCopy.hint)}</p>
        </Reveal>
        <Filmstrip />
        <FullGallery />
      </div>
      <PaintEdge kind="brush" className="bg-mint" />
    </section>
  )
}
