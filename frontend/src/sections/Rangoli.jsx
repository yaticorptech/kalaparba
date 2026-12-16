import { CalendarDays, HandHeart, Laptop, MapPin, Palette, Trophy } from 'lucide-react'
import CompetitionCard from '../components/CompetitionCard'
import PaintEdge from '../components/PaintEdge'
import Reveal from '../components/Reveal'
import { Accented, Eyebrow } from '../components/SectionHeading'
import { Mandala } from '../components/MehendiArt'
import { RangoliFlower } from '../components/RangoliArt'
import { rangoli } from '../data/rangoli'
import { useLang } from '../lib/lang'

const FACT_ICONS = { where: MapPin, when: CalendarDays, prizes: Trophy, register: Laptop, design: Palette }

/**
 * The Rangoli competition: another competition of its own, held at Kadri Park during Kala
 * Parba. Registration is online and free; the button opens its form
 * (src/apply/CompetitionForm.jsx), which has the address /rangoli. Rangoli of gods is not
 * allowed: the section asks for this, politely, beside the heading, before anyone registers.
 */
export default function Rangoli() {
  const { t } = useLang()

  return (
    <section id="rangoli" className="relative overflow-hidden bg-leaf pb-24 pt-32 text-ink lg:pb-28 lg:pt-44" style={{ '--marker': 'var(--color-sun)' }}>
      <div aria-hidden="true" className="dots absolute inset-0" />
      <PaintEdge kind="drip" className="bg-berry" />
      <Mandala className="absolute -bottom-28 -right-28 w-72 text-white/40 motion-safe:animate-[spin_120s_linear_infinite] sm:-bottom-36 sm:-right-36 sm:w-[26rem]" />
      <Mandala className="absolute -left-20 top-24 hidden w-56 text-white/35 motion-safe:animate-[spin_90s_linear_infinite_reverse] lg:block" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-x-16 gap-y-12 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <Eyebrow tile="bg-berry">{t(rangoli.eyebrow)}</Eyebrow>
            {/* The heading, with a rangoli beside it. */}
            <div className="flex items-center justify-between gap-4">
              <h2 className="mt-5 font-display text-4xl font-extrabold leading-[1.04] tracking-tight sm:text-5xl lg:text-6xl">
                <Accented text={t(rangoli.title)} accent={t(rangoli.accent)} />
              </h2>
              <RangoliFlower className="mt-4 w-24 shrink-0 drop-shadow-[5px_5px_0_rgb(14_11_38/0.9)] sm:-my-6 sm:w-40 lg:-mt-28 lg:mb-0 lg:w-56" />
            </div>
            <p className="mt-5 max-w-2xl text-lg font-medium">{t(rangoli.lead)}</p>
            {/* The rule every artist must know before registering, put as a request. */}
            <div className="mt-7 flex max-w-xl items-start gap-3.5 rounded-2xl border-[2.5px] border-ink bg-white px-4 py-3.5 shadow-[4px_4px_0_0_var(--color-ink)]">
              <span className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-sun text-ink">
                <HandHeart aria-hidden="true" className="size-5" />
              </span>
              <p>
                <span className="block text-xs font-bold uppercase tracking-[0.14em] text-ink/65">{t(rangoli.rule.label)}</span>
                <span className="font-display text-lg font-extrabold leading-snug">{t(rangoli.rule.text)}</span>
              </p>
            </div>
          </Reveal>

          <Reveal delay={90}>
            <CompetitionCard event={rangoli} category="rangoli" price={t(rangoli.free)} icons={FACT_ICONS} shadow="var(--color-leaf)" />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
