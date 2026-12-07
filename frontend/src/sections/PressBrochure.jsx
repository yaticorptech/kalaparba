import { useMemo, useState } from 'react'
import DriveImage from '../components/DriveImage'
import Lightbox from '../components/Lightbox'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import { brochure, press } from '../data/curation'
import { brochureCopy, pressCopy } from '../data/content'
import { useLang } from '../lib/lang'

/** The twelve pages, held like a hand of cards on wide screens and as a swipeable row on small ones. */
function Brochure() {
  const { t } = useLang()
  const [open, setOpen] = useState(null)
  const items = useMemo(
    () => brochure.map((id, i) => ({ id, alt: t(brochureCopy.page)(i + 1), caption: t(brochureCopy.page)(i + 1) })),
    [t],
  )
  const middle = (items.length - 1) / 2

  return (
    <div>
      <Reveal>
        <SectionHeading eyebrow={t(brochureCopy.eyebrow)} title={t(brochureCopy.title)} accent={t(brochureCopy.accent)} lead={t(brochureCopy.lead)} tile="bg-flame" />
      </Reveal>
      <Reveal>
        <ul className="no-scrollbar -mx-4 mt-12 flex snap-x gap-4 overflow-x-auto px-4 pb-6 pt-2 sm:-mx-6 sm:px-6 xl:mx-0 xl:justify-center xl:gap-0 xl:overflow-visible xl:px-0 xl:pb-24 xl:pt-10">
          {items.map((item, i) => {
            const d = i - middle
            return (
              <li key={item.id} className="relative w-40 shrink-0 snap-start hover:z-20 focus-within:z-20 sm:w-44 xl:-ml-14 xl:w-36 xl:first:ml-0">
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  className="pane fan-card relative block w-full overflow-hidden rounded-xl bg-white"
                  style={{ '--d': d }}
                >
                  <DriveImage
                    id={item.id}
                    alt={item.alt}
                    width={480}
                    widths={[240, 360, 480]}
                    sizes="11rem"
                    className="aspect-[3/4] w-full object-cover object-top"
                  />
                  <span aria-hidden="true" className="absolute left-2 top-2 grid size-7 place-items-center rounded-full border-2 border-ink bg-sun font-display text-xs font-extrabold text-ink">
                    {i + 1}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </Reveal>
      <Lightbox items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </div>
  )
}

const PINS = ['bg-flame', 'bg-azure', 'bg-sun', 'bg-berry', 'bg-leaf', 'bg-flame']
const TURNS = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', '-rotate-1', 'rotate-1']

/** Newspaper clippings pinned to the board. */
function Press() {
  const { t } = useLang()
  const [open, setOpen] = useState(null)
  const items = useMemo(
    () => press.map((id, i) => ({ id, alt: t(pressCopy.alt)(i + 1), caption: t(pressCopy.title) })),
    [t],
  )

  return (
    <div className="mt-24 xl:mt-16">
      <Reveal>
        <SectionHeading eyebrow={t(pressCopy.eyebrow)} title={t(pressCopy.title)} accent={t(pressCopy.accent)} tile="bg-azure" />
      </Reveal>
      <ul className="mt-12 grid grid-cols-2 gap-x-5 gap-y-9 pr-1.5 md:grid-cols-3 lg:gap-x-8">
        {items.map((item, i) => (
          <Reveal as="li" key={item.id} delay={(i % 3) * 90}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              className={`pane relative block w-full rounded-xl bg-white p-2 transition-[rotate,scale] duration-300 hover:z-10 hover:scale-105 hover:rotate-0 ${TURNS[i % TURNS.length]}`}
            >
              <span aria-hidden="true" className={`absolute -top-3.5 left-1/2 z-10 size-6 -translate-x-1/2 rounded-full border-[2.5px] border-ink shadow-[2px_2px_0_0_var(--color-ink)] ${PINS[i % PINS.length]}`} />
              <DriveImage
                id={item.id}
                alt={item.alt}
                sizes="(min-width: 768px) 33vw, 50vw"
                className="aspect-[4/3] w-full rounded-md object-cover object-top"
              />
            </button>
          </Reveal>
        ))}
      </ul>
      <Lightbox items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </div>
  )
}

export default function PressBrochure() {
  return (
    <section id="brochure" className="relative overflow-hidden bg-mint py-24 lg:py-32" style={{ '--marker': '#ffffff' }}>
      <div aria-hidden="true" className="dots absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_60%)]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Brochure />
        <Press />
      </div>
    </section>
  )
}
