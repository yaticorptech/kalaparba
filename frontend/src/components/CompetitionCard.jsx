import { CalendarClock } from 'lucide-react'
import ApplyButton from './ApplyButton'
import { apply } from '../data/content'
import { form } from '../data/apply-form'
import { site } from '../data/site'
import { useLang } from '../lib/lang'

const FACT_COLOURS = ['bg-azure text-white', 'bg-leaf text-ink', 'bg-sun text-ink', 'bg-berry text-white']

/**
 * The white card of a competition held at the venue (Mehendi, Rangoli), or of stall booking: who it is for and what
 * it costs, its facts, the note about what is still to come, the last date and the button that
 * opens its registration. `event` is its wording, `category` its name on the server, `price`
 * what to show as the cost, `icons` an icon for each fact by its key, and `shadow` the colour
 * of the button's offset shadow. `deadline` is its last moment to register, for a competition
 * that closes on a day of its own (its wording then has that day as `event.deadline`); without
 * it, the art competition's last date applies. Someone who came in by the competition's
 * address and closes the form is left at this card.
 */
export default function CompetitionCard({ event, category, price, icons, shadow, deadline = site.applyDeadline }) {
  const { t } = useLang()
  const open = Date.now() <= new Date(deadline).getTime()

  return (
    <article id={`category-${category}`} className="pane scroll-mt-28 overflow-hidden rounded-[2rem] bg-white">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b-[2.5px] border-ink bg-ink px-5 py-4 text-white sm:px-7 sm:py-5">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.14em] opacity-80">{t(event.name)}</h3>
          <p className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{t(event.who)}</p>
        </div>
        <p className="text-right max-sm:flex max-sm:items-baseline max-sm:gap-2">
          <span className="block text-xs font-bold uppercase tracking-[0.14em] opacity-80">{t(event.feeLabel)}</span>
          <span className="font-display text-3xl font-extrabold leading-tight tabular-nums text-sun sm:text-4xl">{price}</span>
        </p>
      </header>

      <div className="flex flex-col gap-6 p-5 sm:p-7">
        <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
          {event.facts.map((fact, i) => {
            const Icon = icons[fact.key]
            const { label, value } = t(fact)
            return (
              <div key={fact.key} className="flex items-start gap-3.5">
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl border-2 border-ink ${FACT_COLOURS[i % FACT_COLOURS.length]}`}>
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/60">{label}</dt>
                  <dd className="mt-0.5 font-display text-lg font-bold leading-snug">{value}</dd>
                </div>
              </div>
            )
          })}
        </dl>

        <p className="rounded-2xl bg-ink/[0.06] px-4 py-3 font-medium">{t(event.note)}</p>

        <div className="border-t-2 border-ink/10 pt-6">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-bold">
            <CalendarClock aria-hidden="true" className="size-4 shrink-0" />
            <span className="uppercase tracking-[0.12em] text-ink/60">{t(event.deadlineLabel)}</span>
            <span className="font-display text-base font-extrabold">{t(event.deadline ?? apply.deadline)}</span>
          </p>
          {open ? (
            <div className="mt-4 pb-1.5 pr-1.5">
              <ApplyButton variant="ink" shadow={shadow} label={event.button ?? form.register} category={category} className="w-full" />
            </div>
          ) : (
            <p className="mt-4 inline-block rounded-full bg-ink/10 px-4 py-1.5 font-bold">{t(event.closed)}</p>
          )}
        </div>
      </div>
    </article>
  )
}
