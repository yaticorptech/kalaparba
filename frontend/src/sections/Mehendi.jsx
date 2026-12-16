import { Award, CalendarDays, Cone, Laptop, MapPin, Megaphone, Trophy } from 'lucide-react'
import CompetitionCard from '../components/CompetitionCard'
import PaintEdge from '../components/PaintEdge'
import Reveal from '../components/Reveal'
import { Accented, Eyebrow } from '../components/SectionHeading'
import { HennaHand, Mandala } from '../components/MehendiArt'
import { mehendi } from '../data/mehendi'
import { site } from '../data/site'
import { useLang } from '../lib/lang'

const FACT_ICONS = { where: MapPin, when: CalendarDays, prizes: Trophy, certificate: Award, register: Laptop, bring: Cone }

/**
 * The Mehendi competition: a competition of its own beside the art competition, held at
 * Kadri Park during Kala Parba. Registration is online only, with a registration fee; the
 * button opens its form (src/apply/CompetitionForm.jsx), which has the address /mehendi.
 */
export default function Mehendi() {
  const { t } = useLang()

  return (
    <section id="mehendi" className="relative overflow-hidden bg-berry pb-24 pt-32 text-ink lg:pb-28 lg:pt-44" style={{ '--marker': 'var(--color-sun)' }}>
      <div aria-hidden="true" className="dots absolute inset-0" />
      <PaintEdge kind="drip" className="bg-sun" />
      {/* Mandalas in the corners, turning very slowly (still for anyone who has asked for less motion). */}
      <Mandala className="absolute -bottom-28 -left-28 w-72 text-white/35 motion-safe:animate-[spin_120s_linear_infinite] sm:-bottom-36 sm:-left-36 sm:w-[26rem]" />
      <Mandala className="absolute -right-20 top-24 hidden w-56 text-white/30 motion-safe:animate-[spin_90s_linear_infinite_reverse] lg:block" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-x-16 gap-y-12 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <Eyebrow tile="bg-sun">{t(mehendi.eyebrow)}</Eyebrow>
            {/* The heading, with a hand wearing a mehendi design beside it. */}
            <div className="flex items-center justify-between gap-4">
              <h2 className="mt-5 font-display text-4xl font-extrabold leading-[1.04] tracking-tight sm:text-5xl lg:text-6xl">
                <Accented text={t(mehendi.title)} accent={t(mehendi.accent)} />
              </h2>
              <HennaHand className="-my-2 w-28 shrink-0 rotate-6 drop-shadow-[5px_5px_0_rgb(14_11_38/0.9)] sm:-my-6 sm:w-40 lg:-mt-28 lg:mb-0 lg:w-52" />
            </div>
            <p className="mt-5 max-w-2xl text-lg font-medium">{t(mehendi.lead)}</p>
            <p className="mt-7 inline-flex items-start gap-3 rounded-2xl border-[2.5px] border-ink bg-white px-4 py-3 font-bold shadow-[4px_4px_0_0_var(--color-ink)]">
              <Megaphone aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
              {t(mehendi.invite)}
            </p>
          </Reveal>

          <Reveal delay={90}>
            <CompetitionCard event={mehendi} category="mehendi" price={`₹${site.mehendiFee.toLocaleString('en-IN')}`} icons={FACT_ICONS} shadow="var(--color-berry)" deadline={site.mehendiDeadline} />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
