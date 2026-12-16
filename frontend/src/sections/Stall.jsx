import { Armchair, CalendarDays, Hand, Laptop, MapPin, Megaphone, Users, Utensils } from 'lucide-react'
import CompetitionCard from '../components/CompetitionCard'
import PaintEdge from '../components/PaintEdge'
import Reveal from '../components/Reveal'
import { Accented, Eyebrow } from '../components/SectionHeading'
import { Mandala } from '../components/MehendiArt'
import { StallTent } from '../components/StallArt'
import { stall } from '../data/stall'
import { site } from '../data/site'
import { useLang } from '../lib/lang'

const FACT_ICONS = { for: Hand, where: MapPin, when: CalendarDays, provided: Armchair, food: Utensils, visitors: Users, register: Laptop }

/**
 * Stall booking: a stall for a mehendi artist at Kadri Park for the three days of Kala Parba, with a table, a
 * chair and meals. Booked online, with the stall fee; the button opens its form
 * (src/apply/CompetitionForm.jsx), which has the address /stall.
 */
export default function Stall() {
  const { t } = useLang()

  return (
    <section id="stall" className="relative overflow-hidden bg-azure pb-24 pt-32 text-ink lg:pb-28 lg:pt-44" style={{ '--marker': 'var(--color-sun)' }}>
      <div aria-hidden="true" className="dots absolute inset-0" />
      <PaintEdge kind="drip" className="bg-leaf" />
      <Mandala className="absolute -bottom-28 -left-28 w-72 text-white/30 motion-safe:animate-[spin_120s_linear_infinite] sm:-bottom-36 sm:-left-36 sm:w-[26rem]" />
      <Mandala className="absolute -right-20 top-24 hidden w-56 text-white/25 motion-safe:animate-[spin_90s_linear_infinite_reverse] lg:block" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-x-16 gap-y-12 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <Eyebrow tile="bg-flame">{t(stall.eyebrow)}</Eyebrow>
            {/* The heading, with a stall beside it. */}
            <div className="flex items-center justify-between gap-4">
              <h2 className="mt-5 font-display text-4xl font-extrabold leading-[1.04] tracking-tight sm:text-5xl lg:text-6xl">
                <Accented text={t(stall.title)} accent={t(stall.accent)} />
              </h2>
              <StallTent className="mt-4 w-24 shrink-0 -rotate-3 drop-shadow-[5px_5px_0_rgb(14_11_38/0.9)] sm:-my-6 sm:w-40 lg:-mt-28 lg:mb-0 lg:w-56" />
            </div>
            <p className="mt-5 max-w-2xl text-lg font-medium">{t(stall.lead)}</p>
            <p className="mt-7 inline-flex items-start gap-3 rounded-2xl border-[2.5px] border-ink bg-white px-4 py-3 font-bold shadow-[4px_4px_0_0_var(--color-ink)]">
              <Megaphone aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
              {t(stall.invite)}
            </p>
          </Reveal>

          <Reveal delay={90}>
            <CompetitionCard event={stall} category="stall" price={`₹${site.stallFee.toLocaleString('en-IN')}`} icons={FACT_ICONS} shadow="var(--color-azure)" />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
