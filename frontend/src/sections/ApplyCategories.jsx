import { ArrowDown, Award, Brush, CalendarClock, Image, Images, Laptop, Lightbulb, Ruler } from 'lucide-react'
import ApplyButton from '../components/ApplyButton'
import Reveal from '../components/Reveal'
import { BrushPot, Splat } from '../components/ArtKit'
import { site } from '../data/site'
import { apply } from '../data/content'
import { form } from '../data/apply-form'
import { useLang } from '../lib/lang'

const KEYS = ['senior', 'junior']
const FEES = { senior: site.applicationFee, junior: site.juniorFee }
const rupees = (amount) => `₹${amount.toLocaleString('en-IN')}`
// Each competition has its own colour, carried from its summary card to its panel.
const LOOK = {
  senior: { on: 'bg-ink text-white', fee: 'text-sun', colour: 'var(--color-ink)', shadow: '#ffffff', button: 'var(--color-sun)', turn: '-rotate-1' },
  junior: { on: 'bg-flame text-white', fee: 'text-white', colour: 'var(--color-flame)', shadow: 'var(--color-ink)', button: 'var(--color-flame)', turn: 'rotate-1' },
}
const FACT_ICONS = { medium: Brush, size: Ruler, entries: Images, gift: Award, kind: Laptop, topic: Lightbulb, painting: Image }
const FACT_COLOURS = ['bg-azure text-white', 'bg-leaf text-ink', 'bg-berry text-white', 'bg-sun text-ink']

/**
 * "Two competitions": both are named side by side, with who they are for and
 * what they cost, so nobody has to click to learn that there are two. Each
 * card jumps down to its full panel (CategoryPanels).
 */
export function CategoryOverview() {
  const { t } = useLang()
  const copy = apply.categories

  return (
    <Reveal>
      <div className="mt-10 flex items-end justify-between gap-4 pr-3">
        <h3 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{t(copy.title)}</h3>
        <BrushPot className="w-[4.5rem] shrink-0 sm:w-24" />
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-3 pr-1.5 sm:gap-5">
        {KEYS.map((key, i) => (
          <li key={key}>
            <a
              href={`#category-${key}`}
              className={`pane pane-lift flex h-full flex-col rounded-3xl px-4 py-3.5 sm:px-5 sm:py-4 ${LOOK[key].on} ${LOOK[key].turn}`}
              style={{ '--pane-shadow': LOOK[key].shadow }}
            >
              <span className="flex items-center gap-2.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white font-display text-sm font-extrabold text-ink">{i + 1}</span>
                <span className="font-display text-lg font-extrabold leading-tight tracking-tight sm:text-2xl">{t(copy[key].name)}</span>
              </span>
              <span className="mt-2 block font-semibold sm:text-lg">{t(copy[key].age)}</span>
              <span className="mt-0.5 block text-sm font-medium opacity-85 sm:text-base">
                {t(copy.fee)}: <span className="font-bold">{rupees(FEES[key])}</span>
              </span>
              <span className="mt-auto flex items-center gap-1.5 pt-3 text-sm font-bold underline decoration-2 underline-offset-4">
                {t(copy.details)}
                <ArrowDown aria-hidden="true" className="size-4" />
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-5 font-medium text-ink/80">{t(copy.same)}</p>
    </Reveal>
  )
}

/** Everything about one competition: who it is for, the fee, its rules, its prizes and its steps. */
function Panel({ id }) {
  const { t } = useLang()
  const copy = apply.categories
  const category = copy[id]
  const look = LOOK[id]
  const open = Date.now() <= new Date(site.applyDeadline).getTime()

  return (
    <article id={`category-${id}`} className="pane flex h-full scroll-mt-28 flex-col overflow-hidden rounded-[2rem] bg-white" style={{ '--pane-shadow': look.colour }}>
      <header className={`flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b-[2.5px] border-ink px-5 py-4 sm:px-7 sm:py-5 ${look.on}`}>
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.14em] opacity-80">{t(category.name)}</h3>
          <p className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{t(category.age)}</p>
        </div>
        <p className="text-right max-sm:flex max-sm:items-baseline max-sm:gap-2">
          <span className="block text-xs font-bold uppercase tracking-[0.14em] opacity-80">{t(copy.fee)}</span>
          <span className={`font-display text-3xl font-extrabold leading-tight tabular-nums ${look.fee} sm:text-4xl`}>{rupees(FEES[id])}</span>
        </p>
      </header>

      <div className="flex flex-1 flex-col gap-7 p-5 sm:p-7">
        {/* The rules of this competition. */}
        <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
          {category.facts.map((fact, i) => {
            const Icon = FACT_ICONS[fact.key]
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

        {/* The prizes, one box each. */}
        <div className="rounded-3xl bg-ink p-4 text-white sm:p-5">
          <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-white/60">{t(copy.prizes)}</h4>
          <ul className={`mt-3 grid gap-2.5 ${category.prizeGrid}`}>
            {category.prizes.map((prize, i) => (
              <li key={i} className={`rounded-2xl border-2 border-white/20 bg-white/8 px-3 py-2.5 ${prize.span ?? ''}`}>
                <span className="block font-display text-2xl font-extrabold leading-tight tabular-nums text-sun">{prize.value}</span>
                <span className="text-sm font-semibold text-white/80">{t(prize)}</span>
              </li>
            ))}
          </ul>
          {category.prizeNote && <p className="mt-3 text-sm font-medium text-white/70">{t(category.prizeNote)}</p>}
        </div>

        {/* What happens, in order. */}
        <div>
          <h4 className="font-display text-xl font-extrabold tracking-tight">{t(copy.steps)}</h4>
          <ol className="mt-4 space-y-3.5">
            {category.steps.map((step, i) => (
              <li key={step.en} className="flex gap-3.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink font-display text-lg font-extrabold text-sun">{i + 1}</span>
                <p className="pt-1 text-[1.05rem] font-medium">{t(step)}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Apply from here: the form opens set to this competition. Pinned to the bottom so the two buttons line up. */}
        <div className="mt-auto border-t-2 border-ink/10 pt-6">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-bold">
            <CalendarClock aria-hidden="true" className="size-4 shrink-0" />
            <span className="uppercase tracking-[0.12em] text-ink/60">{t(apply.deadlineLabel)}</span>
            <span className="font-display text-base font-extrabold">{t(apply.deadline)}</span>
          </p>
          {open ? (
            <div className="mt-4 pb-1.5 pr-1.5">
              <ApplyButton variant="ink" shadow={look.button} label={form.register} category={id} className="w-full" />
            </div>
          ) : (
            <p className="mt-4 inline-block rounded-full bg-ink/10 px-4 py-1.5 font-bold">{t(apply.closed)}</p>
          )}
        </div>
      </div>
    </article>
  )
}

/** Both competitions in full, side by side on wide screens and one after the other on phones. */
export function CategoryPanels({ className = '' }) {
  return (
    // The "Participate in competition" buttons at the top of the page scroll to here.
    <div id="competitions" className={`relative scroll-mt-4 ${className}`}>
      <Splat shape={2} className="absolute -left-14 -top-14 w-40 text-white sm:-left-20 sm:-top-16 sm:w-56" />
      <Splat shape={0} className="absolute -bottom-14 -right-12 w-40 text-white sm:-bottom-20 sm:-right-20 sm:w-56" />
      <div className="relative grid gap-8 lg:grid-cols-2 lg:gap-9">
        {KEYS.map((key, i) => (
          <Reveal key={key} delay={i * 90}>
            <Panel id={key} />
          </Reveal>
        ))}
      </div>
    </div>
  )
}
