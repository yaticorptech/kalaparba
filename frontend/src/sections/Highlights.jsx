import { ArrowDown } from 'lucide-react'
import DriveImage from '../components/DriveImage'
import PaintEdge from '../components/PaintEdge'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import { CrossedBrushes } from '../components/ArtKit'
import { highlights, record } from '../data/content'
import { sectionPhotos } from '../data/curation'
import { useLang } from '../lib/lang'

const TINTS = ['bg-flame', 'bg-azure', 'bg-leaf', 'bg-berry', 'bg-sun', 'bg-azure', 'bg-flame', 'bg-berry', 'bg-sun', 'bg-leaf']
// The bento: one big pane, five wide panes, the rest single squares. On a wide screen that is
// 16 cells, four full rows; add or remove a highlight and a wide pane has to change to keep it full.
const SPANS = { record: 'sm:col-span-2 lg:row-span-2', award: 'sm:col-span-2', installation: 'sm:col-span-2', yakshagana: 'sm:col-span-2', daily: 'sm:col-span-2', swachh: 'sm:col-span-2' }
// How each photo sits in its pane, so the subject stays clear of the caption.
// Default: centred, with a slow zoom on hover.
const FRAME = {
  // The children fill the lower half of the photo; zoomed from the bottom edge (more on a
  // phone, where the pane is short) so the crowd rises above the caption and less sky shows.
  record: 'object-[50%_85%] origin-bottom scale-[1.5] group-hover:scale-[1.6] max-sm:scale-[1.9] max-sm:group-hover:scale-[1.9]',
  // The row of artists and their paintings, lifted so the paintings show above the caption.
  award: 'object-[60%_50%] origin-[50%_95%] scale-[1.5] group-hover:scale-[1.6]',
  // The artist and her sketch board, lifted clear of the caption.
  cartoon: 'object-[40%_50%] origin-bottom scale-[1.3] group-hover:scale-[1.4]',
  // The giant mask hangs at the left edge of a wide street view.
  installation: 'object-left group-hover:scale-110',
  // Lift the portrait on the ground so it shows above the caption.
  rangoli: 'object-[70%_50%] origin-bottom scale-[1.25] group-hover:scale-[1.35]',
  // The artist and her visitors' faces, kept above the caption.
  daily: 'object-[50%_30%] group-hover:scale-110',
  // The hands and the drawings, kept above the caption.
  swachh: 'object-[60%_75%] group-hover:scale-110',
}

export default function Highlights() {
  const { t } = useLang()

  return (
    <section id="highlights" className="grain relative overflow-hidden bg-ink py-24 text-white lg:py-32">
      <div aria-hidden="true" className="lattice absolute inset-0" />
      <span aria-hidden="true" className="blob -right-40 top-10 size-[30rem] bg-azure/25" />
      <span aria-hidden="true" className="blob -left-40 bottom-0 size-[28rem] bg-berry/20" style={{ animationDelay: '-8s' }} />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="relative">
          <SectionHeading dark eyebrow={t(highlights.eyebrow)} title={t(highlights.title)} accent={t(highlights.accent)} tile="bg-sun" />
          <div className="absolute -top-12 right-0 w-24 sm:-top-14 sm:w-40 lg:w-48">
            <CrossedBrushes />
          </div>
        </Reveal>

        <ul className="mt-14 grid auto-rows-[17rem] grid-flow-dense gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {highlights.items.map((item, i) => {
            const copy = t(item)
            const big = item.key === 'record'
            return (
              <Reveal as="li" key={item.key} delay={(i % 4) * 80} className={SPANS[item.key] ?? ''}>
                <article className="group relative size-full overflow-hidden rounded-3xl border-[2.5px] border-white/85 transition-[border-color,translate] duration-300 hover:-translate-y-1.5 hover:border-accent">
                  <DriveImage
                    id={sectionPhotos.highlights[item.key]}
                    alt=""
                    sizes={SPANS[item.key] ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw'}
                    className={`absolute inset-0 size-full object-cover transition-transform duration-700 ${FRAME[item.key] ?? 'group-hover:scale-110'}`}
                  />
                  <span aria-hidden="true" className={`tint absolute inset-0 ${TINTS[i]}`} />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/35 to-transparent" />
                  <span
                    aria-hidden="true"
                    className="outline-text outline-fill absolute left-4 top-3 font-display text-5xl font-extrabold text-white/90"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className={`font-display font-extrabold leading-tight ${big ? 'text-2xl sm:text-4xl' : 'text-xl'}`}>{copy.title}</h3>
                    <p className={`mt-2 text-white/85 ${big ? 'max-w-md text-base sm:text-lg' : 'text-[0.92rem] leading-snug'}`}>{copy.text}</p>
                  </div>
                  {/* The record pane is one big link down to its spotlight band. */}
                  {big && (
                    <a href="#record" className="absolute inset-0 rounded-3xl focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-accent">
                      <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-sun px-3 py-1.5 text-sm font-bold text-ink transition-transform group-hover:translate-y-0.5">
                        {t(record.more)}
                        <ArrowDown aria-hidden="true" className="size-4" />
                      </span>
                    </a>
                  )}
                </article>
              </Reveal>
            )
          })}
        </ul>
      </div>
      <PaintEdge kind="brush" className="bg-azure" />
    </section>
  )
}
