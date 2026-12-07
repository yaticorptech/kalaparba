import { CalendarDays, Info, MapPin, Navigation, Ticket, Trophy } from 'lucide-react'
import PaintEdge from '../components/PaintEdge'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import { Splat } from '../components/ArtKit'
import { site } from '../data/site'
import { common, visit } from '../data/content'
import { useLang } from '../lib/lang'

const ROW_LOOK = {
  when: [CalendarDays, 'bg-flame text-white'],
  where: [MapPin, 'bg-azure text-white'],
  entry: [Ticket, 'bg-sun text-ink'],
  compete: [Trophy, 'bg-berry text-white'],
  help: [Info, 'bg-leaf text-ink'],
}

export default function Visit() {
  const { t } = useLang()
  return (
    <section id="visit" className="relative overflow-hidden bg-canvas pb-24 pt-32 lg:pb-32 lg:pt-44">
      <div aria-hidden="true" className="dots absolute inset-0 [mask-image:linear-gradient(to_top,black,transparent_55%)]" />
      <PaintEdge kind="drip" className="bg-mint" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-x-16 gap-y-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <Reveal>
            <SectionHeading eyebrow={t(visit.eyebrow)} title={t(visit.title)} accent={t(visit.accent)} tile="bg-leaf" />
          </Reveal>
          <dl className="mt-10 space-y-3">
            {visit.rows.map((row, i) => {
              const copy = t(row)
              const [Icon, colour] = ROW_LOOK[row.key]
              return (
                <Reveal key={row.key} delay={i * 70}>
                  <div className="group flex items-start gap-4 rounded-2xl border-2 border-transparent p-2.5 transition-colors hover:border-ink hover:bg-white">
                    <span className={`grid size-12 shrink-0 place-items-center rounded-xl border-[2.5px] border-ink transition-transform duration-300 group-hover:-rotate-6 ${colour}`}>
                      <Icon aria-hidden="true" className="size-5.5" />
                    </span>
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-[0.14em] text-ink/60">{copy.label}</dt>
                      <dd className="mt-0.5 font-display text-lg font-bold leading-snug sm:text-xl">{copy.value}</dd>
                    </div>
                  </div>
                </Reveal>
              )
            })}
          </dl>
          <a
            href={site.mapsLink}
            target="_blank"
            rel="noreferrer"
            className="pane pane-lift mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 font-bold text-white"
            style={{ '--pane-shadow': 'var(--accent)' }}
          >
            <Navigation aria-hidden="true" className="size-4" />
            {t(visit.directions)}
          </a>
        </div>

        <Reveal className="relative pr-2">
          <Splat shape={0} className="absolute -bottom-16 -left-14 w-44 text-sun sm:-left-20 sm:w-56" />
          <Splat shape={2} className="absolute -right-12 -top-14 w-36 text-berry sm:-right-16 sm:-top-16 sm:w-44" />
          <div className="pane relative rotate-1 overflow-hidden rounded-[2rem] bg-white" style={{ '--pane-shadow': 'var(--color-azure)', boxShadow: '10px 10px 0 0 var(--pane-shadow)' }}>
            <iframe
              title={t(visit.mapTitle)}
              src={site.mapsEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block aspect-[4/5] w-full border-0 sm:aspect-[4/3] lg:aspect-[5/6]"
            />
          </div>
          <p className="absolute -left-2 -top-5 -rotate-6 rounded-full border-[2.5px] border-ink bg-flame px-5 py-2 font-display text-lg font-extrabold text-white shadow-[4px_4px_0_0_var(--color-ink)] sm:-left-6">
            {t(common.freeEntry)}
          </p>
        </Reveal>
      </div>
    </section>
  )
}
