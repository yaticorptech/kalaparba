import { Award, CalendarClock, Search } from 'lucide-react'
import DriveImage from '../components/DriveImage'
import ApplyButton from '../components/ApplyButton'
import CountUp from '../components/CountUp'
import PaintEdge from '../components/PaintEdge'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import Stamp from '../components/Stamp'
import { CategoryOverview, CategoryPanels } from './ApplyCategories'
import { site } from '../data/site'
import { apply } from '../data/content'
import { form } from '../data/apply-form'
import { useApply } from '../apply/ApplyProvider'
import { sectionPhotos } from '../data/curation'
import { useLang } from '../lib/lang'

const DAY = 24 * 60 * 60 * 1000

/** The prize ticket: what you can win above the perforation, the deadline below it. */
function Ticket() {
  const { t } = useLang()
  const { online, hasServer, openStatus } = useApply()
  const [fee, juniorFee] = [site.applicationFee, site.juniorFee].map((rupees) => `₹${rupees.toLocaleString('en-IN')}`)
  const left = new Date(site.applyDeadline).getTime() - Date.now()
  const open = left >= 0
  const days = Math.floor(left / DAY)

  return (
    <div className="relative">
      {open && (
        <div className="absolute -right-2 -top-14 z-10 sm:-right-8">
          <Stamp text="APPLY NOW ✦ ಈಗಲೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ ✦ APPLY NOW ✦ ಈಗಲೇ ಅರ್ಜಿ ✦" disc="#ff4a2e" centre="bg-white text-ink text-xs" className="w-28 sm:w-32">
            {t(apply.stamp)}
          </Stamp>
        </div>
      )}

      <div className="rotate-1 rounded-[2rem] border-[3px] border-ink bg-ink text-white shadow-[10px_10px_0_0_#ffffff]">
        <div className="p-6 sm:p-9">
          {/* Kept clear of the stamp on the ticket's top corner. */}
          <p className="flex items-center gap-2.5 pr-16 font-display text-lg font-extrabold leading-tight tracking-tight sm:pr-20 sm:text-xl">
            <Award aria-hidden="true" className="size-6 shrink-0 text-sun" />
            {t(apply.awardName)}
          </p>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-white/60">{t(apply.prize.label)}</p>
          <p className="mt-2 font-display text-[clamp(2.1rem,11.5vw,3.75rem)] font-extrabold leading-none tracking-tight text-sun sm:text-6xl lg:text-5xl xl:text-6xl">
            <CountUp value={apply.prize.value} />
          </p>
          <p className="mt-3 text-lg text-white/85">{t(apply.prize.note)}</p>
        </div>

        <div aria-hidden="true" className="relative h-0 border-t-[3px] border-dashed border-white/35">
          <span className="absolute -left-[15px] -top-3.5 size-7 rounded-full border-[3px] border-ink bg-sun" />
          <span className="absolute -right-[15px] -top-3.5 size-7 rounded-full border-[3px] border-ink bg-sun" />
        </div>

        <div className="p-6 sm:p-9">
          {/* On a phone the date gets a line to itself and the countdown sits under it. */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
            <div>
              <p className="flex items-center gap-2 whitespace-nowrap text-xs font-bold uppercase tracking-[0.16em] text-white/60">
                <CalendarClock aria-hidden="true" className="size-4 shrink-0" />
                {t(apply.deadlineLabel)}
              </p>
              <p className="mt-2 whitespace-nowrap font-display text-[clamp(1.4rem,7.2vw,1.875rem)] font-extrabold">{t(apply.deadline)}</p>
            </div>
            {open && days > 0 && (
              <p className="flex shrink-0 items-center gap-3 self-start rounded-2xl bg-sun px-4 py-2 text-ink sm:block sm:self-auto sm:text-center">
                <span className="font-display text-4xl font-extrabold leading-none tabular-nums sm:block sm:text-5xl">{days}</span>
                <span className="text-xs font-bold uppercase tracking-wide">{t(apply.daysLeftLabel)}</span>
              </p>
            )}
          </div>

          {open ? (
            <>
              {days === 0 && <p className="mt-4 inline-block rounded-full bg-flame px-4 py-1.5 font-bold">{t(apply.lastDay)}</p>}
              <div className="mt-7 pr-2">
                <ApplyButton to="#competitions" className="w-full" />
              </div>
              <p className="mt-5 text-sm text-white/60">
                {online ? t(form.sectionNote)(fee, juniorFee) : t(site.registrationUrl ? apply.formNote : apply.phoneNote)}
              </p>
            </>
          ) : (
            <p className="mt-5 inline-block rounded-full bg-white/15 px-4 py-1.5 font-bold">{t(apply.closed)}</p>
          )}
          {hasServer && (
            <button type="button" onClick={openStatus} className="mt-2 inline-flex min-h-11 items-center gap-2 text-left font-bold text-sun underline decoration-2 underline-offset-4 hover:text-white">
              <Search aria-hidden="true" className="size-4 shrink-0" />
              {t(form.checkStatus)}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Apply() {
  const { t } = useLang()

  return (
    <section id="apply" className="relative overflow-hidden bg-sun pb-24 pt-32 text-ink lg:pb-32 lg:pt-44">
      <div aria-hidden="true" className="dots absolute inset-0" />
      <PaintEdge kind="drip" className="bg-azure" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-x-16 gap-y-20 lg:grid-cols-[1.15fr_0.85fr]">
          <div style={{ '--marker': '#ffffff' }}>
            <Reveal>
              <SectionHeading
                eyebrow={t(apply.eyebrow)}
                title={t(apply.title)}
                accent={t(apply.accent)}
                sub={
                  <p className="inline-flex items-center gap-2.5 rounded-full border-[2.5px] border-ink bg-ink py-2 pl-3 pr-5 font-display text-lg font-extrabold leading-tight tracking-tight text-white shadow-[4px_4px_0_0_#ffffff] sm:text-xl">
                    <Award aria-hidden="true" className="size-6 shrink-0 text-sun" />
                    {t(apply.awardName)}
                  </p>
                }
                lead={t(apply.intro)}
                tile="bg-flame"
              />
            </Reveal>

            <CategoryOverview />
          </div>

          <Reveal className="lg:self-start">
            <Ticket />
          </Reveal>
        </div>

        <CategoryPanels className="mt-20" />

        <div className="mt-20 grid grid-cols-3 gap-3 sm:gap-6" aria-hidden="true">
          {sectionPhotos.apply.map((id, i) => (
            <Reveal key={id} delay={i * 90}>
              <div className={`pane rounded-2xl bg-white p-1.5 transition-[rotate] duration-300 hover:rotate-0 sm:p-2 ${['-rotate-2', 'rotate-1', '-rotate-1'][i]}`}>
                <DriveImage id={id} alt="" sizes="33vw" className="aspect-[3/2] w-full rounded-lg object-cover" />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
