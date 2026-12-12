// The first screen: headline numbers, charts, the latest applications and who still has to pay.
import { ArrowRight, ClipboardList, Hourglass, Phone, ShieldCheck, Users } from 'lucide-react'
import { COLOURS, ChartCard, Meter, RankedBars, SegmentedCard, StatTile, TrendChart } from './charts'
import ApplicationsTable from './Table'
import {
  AGE_BANDS,
  Avatar,
  BTN_LIGHT,
  CARD,
  CATEGORY,
  DateRange,
  Empty,
  FilterChips,
  MEDIA,
  NO_FILTERS,
  OTHER_STATES,
  ago,
  capital,
  worksIn,
  dayLong,
  dayShort,
  isFiltered,
  noon,
  phoneLink,
  phoneText,
  plural,
  rupees,
  shiftDay,
  slices,
} from './shared'

const count = (rows, test) => rows.filter(test).length
const money = (rows) => rows.reduce((sum, item) => sum + item.payment.amount, 0)
const percent = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}%` : '0%')

export default function Overview({ everyone, today, filters, setFilters, go, onOpen }) {
  const set = (patch) => setFilters((current) => ({ ...current, ...patch }))
  /** Pressing the same bar, block or tile again takes the filter off. */
  const toggle = (key, value) => set({ [key]: filters[key] === value ? null : value })
  const pickDay = (key) => set(filters.range === 'day' && filters.day === key ? { range: 'all', day: null } : { range: 'day', day: key })

  const { stateCounts, view } = slices(everyone, filters, today)
  const shown = view()
  const byDate = view('date')
  const byFee = view('fee')
  const byCategory = view('category')
  const byDecision = view('decision')
  const byMedium = view('medium')
  const byAge = view('age')
  const otherStates = stateCounts.slice(6).reduce((sum, [, n]) => sum + n, 0)

  // The chart covers the last two weeks, or further back (up to 30 days) if applications started earlier.
  const first = everyone.reduce((earliest, item) => (item.day < earliest ? item.day : earliest), today)
  const span = Math.min(30, Math.max(14, Math.round((noon(today) - noon(first)) / 86400000) + 1))
  const firstShown = shiftDay(today, 1 - span)
  const days = Array.from({ length: span }, (_, i) => {
    const key = shiftDay(today, i - span + 1)
    const onDay = byDate.filter((item) => item.day === key)
    return { key, label: dayShort(key), long: dayLong(key), paid: count(onDay, (item) => item.fee === 'paid'), pending: count(onDay, (item) => item.fee === 'pending') }
  })
  const dayIsLit = (key) => (filters.range === 'today' ? key === today : filters.range === '7d' ? key >= shiftDay(today, -6) : filters.range === 'day' ? key === filters.day : true)
  const fortnight = days.slice(-14)

  // Fees are counted among the entries that have one: a free registration (the Rangoli competition) is left out.
  const charged = byFee.filter((item) => item.payment.mode !== 'free')
  const paid = charged.filter((item) => item.fee === 'paid')
  const unpaid = charged.filter((item) => item.fee === 'pending')
  const online = paid.filter((item) => item.payment.mode === 'razorpay')
  const direct = paid.filter((item) => item.payment.mode === 'offline')
  const trial = paid.filter((item) => item.payment.mode === 'test')
  const owed = [...unpaid].sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  const latest = [...shown].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 7)
  const newToday = count(shown, (item) => item.day === today)
  const toReview = count(byDecision, (item) => item.status === 'submitted')
  const selected = count(byDecision, (item) => item.status === 'selected')
  const notSelected = count(byDecision, (item) => item.status === 'not_selected')
  const filtered = isFiltered(filters)

  if (everyone.length === 0) {
    return <Empty>No one has applied yet. The numbers, charts and applications will appear here as they come in.</Empty>
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink/60">
          {filtered ? `${plural(shown.length, 'application')} of ${everyone.length} match what you picked.` : 'Press any number, bar or day to look closer.'}
        </p>
        <DateRange filters={filters} set={set} />
      </div>
      <FilterChips filters={filters} set={set} clear={() => setFilters(NO_FILTERS)} />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile
          icon={Users}
          tone="bg-azure text-white"
          stripe="#2f7bff"
          label="Applications"
          value={shown.length}
          delta={newToday > 0 ? `+${newToday} today` : null}
          sub={newToday > 0 ? null : 'None yet today'}
          trend={fortnight.map((day) => day.paid + day.pending)}
        />
        <StatTile
          icon={ShieldCheck}
          tone="bg-leaf text-ink"
          stripe="#1fbf75"
          label="Fees paid"
          value={paid.length}
          sub={`${percent(paid.length, charged.length)} of applications${charged.length < byFee.length ? ' with a fee' : ''}`}
          trend={fortnight.map((day) => day.paid)}
          pressed={filters.fee === 'paid'}
          dimmed={filters.fee === 'pending'}
          onPress={() => toggle('fee', 'paid')}
        />
        <StatTile
          icon={Hourglass}
          tone="bg-sun text-ink"
          stripe="#ffc61a"
          label="Payment not completed"
          value={unpaid.length}
          sub={unpaid.length ? 'Not registered until they pay' : 'Everyone has paid'}
          pressed={filters.fee === 'pending'}
          dimmed={filters.fee === 'paid'}
          onPress={() => toggle('fee', 'pending')}
        />
        <StatTile
          icon={ClipboardList}
          tone="bg-berry text-white"
          stripe="#ff3d8b"
          label="To review"
          value={toReview}
          sub={`${selected} selected so far`}
          pressed={filters.decision === 'submitted'}
          dimmed={Boolean(filters.decision) && filters.decision !== 'submitted'}
          onPress={() => toggle('decision', 'submitted')}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <TrendChart
          days={days}
          before={count(byDate, (item) => item.day < firstShown)}
          isLit={dayIsLit}
          pickedDay={filters.range === 'day' ? filters.day : null}
          onPick={pickDay}
          className="xl:col-span-2"
        />

        <ChartCard title="Fees collected" note="Money received online and paid to you directly.">
          <p className="text-5xl font-bold tracking-tight">{rupees(money(online) + money(direct))}</p>
          <div className="mt-4">
            <Meter value={paid.length} total={charged.length} label={`${paid.length} of ${charged.length} fees paid`} />
            <p className="mt-1.5 text-sm text-ink/60">
              <span className="font-bold text-ink">
                {paid.length} of {charged.length}
              </span>{' '}
              fees paid ({percent(paid.length, charged.length)})
            </p>
          </div>
          <dl className="mt-4 space-y-2 border-t border-ink/[0.08] pt-4 text-sm">
            {[
              ['Online (Razorpay)', online],
              ['Paid to organisers', direct],
            ].map(([label, rows]) => (
              <div key={label} className="flex items-baseline justify-between gap-3">
                <dt className="text-ink/65">
                  {label} <span className="text-ink/45">· {rows.length}</span>
                </dt>
                <dd className="font-bold tabular-nums">{rupees(money(rows))}</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink/65">
                Not completed <span className="text-ink/45">· {unpaid.length}</span>
              </dt>
              <dd className="font-bold tabular-nums text-ink/60">{rupees(money(unpaid))}</dd>
            </div>
          </dl>
          {trial.length > 0 && (
            <p className="mt-3 rounded-lg bg-mint/60 px-3 py-2 text-xs font-semibold">
              {plural(trial.length, 'test payment')} not counted: no money moved.
            </p>
          )}
          <div className="mt-auto pt-4">
            <button type="button" onClick={() => go('payments')} className={BTN_LIGHT}>
              All payments
              <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        </ChartCard>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <div className="flex flex-col gap-5">
          {/* How many have entered each competition; pressing one shows only that competition everywhere on the page. */}
          <RankedBars
            title="By competition"
            note="Senior and junior are the art competition."
            rows={Object.entries(CATEGORY).map(([key, { label }]) => ({ key, label, count: count(byCategory, (item) => item.category === key) }))}
            picked={filters.category}
            onPick={(key) => toggle('category', key)}
            labelWidth="10.5rem"
          />
          <SegmentedCard
            className="flex-1"
            title="Decision"
            note="What the artists have been told."
            parts={[
              { key: 'selected', label: 'Selected', count: selected, colour: COLOURS.paid },
              { key: 'submitted', label: 'To review', count: toReview, colour: COLOURS.review },
              { key: 'not_selected', label: 'Not selected', count: notSelected, colour: COLOURS.neutral },
            ]}
            picked={filters.decision}
            onPick={(key) => toggle('decision', key)}
          >
            <div className="mt-auto border-t border-ink/[0.08] pt-4">
              <Meter value={selected + notSelected} total={byDecision.length} colour={COLOURS.series} track="#d5e4ff" label={`${selected + notSelected} of ${byDecision.length} decided`} />
              <p className="mt-1.5 text-sm text-ink/60">
                <span className="font-bold text-ink">
                  {selected + notSelected} of {byDecision.length}
                </span>{' '}
                decided ({percent(selected + notSelected, byDecision.length)})
              </p>
            </div>
          </SegmentedCard>
        </div>

        <div className="flex flex-col gap-5">
          <RankedBars
            title="Main medium"
            note="An artist can name more than one."
            rows={MEDIA.map((key) => ({ key, label: capital(key), count: count(byMedium, (item) => worksIn(item, key)) }))}
            of={count(byMedium, (item) => item.medium)}
            picked={filters.medium}
            onPick={(key) => toggle('medium', key)}
          />
          <RankedBars
            title="Age of artists"
            rows={AGE_BANDS.map(([key, label]) => ({ key, label, count: count(byAge, (item) => item.age === key) }))}
            picked={filters.age}
            onPick={(key) => toggle('age', key)}
            className="flex-1"
          />
        </div>

        <RankedBars
          title="Where they are from"
          rows={[...stateCounts.slice(0, 6).map(([name, n]) => ({ key: name, label: name, count: n })), ...(otherStates ? [{ key: OTHER_STATES, label: 'Other states', count: otherStates }] : [])]}
          picked={filters.state}
          onPick={(key) => toggle('state', key)}
          labelWidth="7.5rem"
          className="md:max-xl:col-span-2"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <section className={`${CARD} flex flex-col overflow-hidden xl:col-span-2`}>
          <div className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h3 className="text-base font-bold leading-tight">Latest applications</h3>
              <p className="mt-0.5 text-sm text-ink/60">Newest first. Press a row to open it.</p>
            </div>
            <button type="button" onClick={() => go('applications')} className={BTN_LIGHT}>
              See all {shown.length}
              <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          </div>
          {latest.length ? <ApplicationsTable rows={latest} onOpen={onOpen} compact /> : <p className="px-5 pb-8 text-center font-semibold text-ink/50">Nothing matches what you picked.</p>}
        </section>

        <section className={`${CARD} flex flex-col p-5`}>
          <h3 className="text-base font-bold leading-tight">Payment not completed</h3>
          <p className="mt-0.5 text-sm text-ink/60">Filled in the form but did not pay, so not registered. Oldest first.</p>
          {owed.length === 0 ? (
            <p className="my-auto py-8 text-center font-semibold text-ink/50">No one is waiting to pay.</p>
          ) : (
            <ul className="mt-3 divide-y divide-ink/[0.07]">
              {owed.slice(0, 5).map((item) => (
                <li key={item.ref} className="flex items-center gap-3 py-2.5">
                  <Avatar name={item.name} />
                  <button type="button" onClick={() => onOpen(item.ref)} className="min-w-0 flex-1 text-left">
                    <span className="block truncate text-sm font-bold hover:text-[#1b47a6]">{item.name}</span>
                    <span className="block truncate text-xs text-ink/55">Applied {ago(item.createdAt)}</span>
                  </button>
                  <a
                    href={phoneLink(item)}
                    aria-label={`Call ${item.name} on ${phoneText(item)}`}
                    title={`Call ${phoneText(item)}`}
                    className="grid size-9 shrink-0 place-items-center rounded-xl border border-ink/15 text-ink hover:border-leaf hover:bg-leaf"
                  >
                    <Phone aria-hidden="true" className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
          {owed.length > 5 && (
            <button
              type="button"
              onClick={() => {
                set({ fee: 'pending' })
                go('applications')
              }}
              className={`${BTN_LIGHT} mt-3 self-start`}
            >
              See all {owed.length}
              <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          )}
        </section>
      </div>
    </div>
  )
}
