// Every application in one sortable table, with the same filters as the overview. The
// competitions are judged apart, so the first choice on the page is which one to look at.
import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import ApplicationsTable, { SORTS } from './Table'
import { BTN_LIGHT, CARD, CATEGORY, DateRange, Empty, FilterChips, MEDIA, NO_FILTERS, SELECT, STATUS, capital, slices } from './shared'

const PER_PAGE = 20
const TABS = [[null, 'All'], ...Object.entries(STATUS).map(([key, { label }]) => [key, label])]
const COMPETITIONS = [...Object.entries(CATEGORY).map(([key, { label, ages }]) => [key, label, ages]), [null, 'All together', 'Every application']]

export default function Applications({ everyone, today, filters, setFilters, onOpen }) {
  const [sort, setSort] = useState({ key: 'applied', down: true })
  const [page, setPage] = useState(0)
  const set = (patch) => {
    setFilters((current) => ({ ...current, ...patch }))
    setPage(0)
  }

  const { view } = slices(everyone, filters, today)
  const byDecision = view('decision')
  const byCategory = view('category')
  const shown = view().sort((a, b) => SORTS[sort.key](a, b) * (sort.down ? -1 : 1) || b.createdAt.localeCompare(a.createdAt))
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE))
  const at = Math.min(page, pages - 1)
  const rows = shown.slice(at * PER_PAGE, (at + 1) * PER_PAGE)

  const changeSort = (key) => {
    setSort((current) => (current.key === key ? { key, down: !current.down } : { key, down: key === 'applied' }))
    setPage(0)
  }

  if (everyone.length === 0) return <Empty>No one has applied yet. Applications will be listed here as they come in.</Empty>

  return (
    <div className="space-y-4">
      <div role="group" aria-label="Competition" className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        {COMPETITIONS.map(([key, label, note]) => {
          const on = filters.category === key
          const total = key ? byCategory.filter((item) => item.category === key).length : byCategory.length
          return (
            <button
              key={label}
              type="button"
              aria-pressed={on}
              onClick={() => set({ category: key })}
              className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                on ? 'border-ink bg-ink text-white shadow-[0_10px_24px_-14px_rgb(14_11_38/0.7)]' : 'border-ink/15 bg-white text-ink hover:border-ink/40'
              }`}
            >
              <span className="min-w-0">
                <span className="block truncate text-base font-bold leading-tight">{label}</span>
                <span className={`block truncate text-xs font-semibold ${on ? 'text-white/65' : 'text-ink/55'}`}>{note}</span>
              </span>
              <span className="text-2xl font-bold tabular-nums">{total}</span>
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Decision" className="flex flex-wrap gap-1.5">
          {TABS.map(([key, label]) => {
            const on = filters.decision === key
            const total = key ? byDecision.filter((item) => item.status === key).length : byDecision.length
            return (
              <button
                key={label}
                type="button"
                aria-pressed={on}
                onClick={() => set({ decision: key })}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold transition-colors ${
                  on ? 'bg-ink text-white' : 'border border-ink/15 bg-white text-ink/75 hover:border-ink/30 hover:text-ink'
                }`}
              >
                {label}
                <span className={`rounded-md px-1.5 py-0.5 text-xs tabular-nums ${on ? 'bg-white/20' : 'bg-ink/[0.07]'}`}>{total}</span>
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select aria-label="Fee" value={filters.fee ?? ''} onChange={(event) => set({ fee: event.target.value || null })} className={SELECT}>
            <option value="">Fee: any</option>
            <option value="paid">Fee: paid</option>
            <option value="pending">Fee: not paid yet</option>
          </select>
          <select aria-label="Main medium" value={filters.medium ?? ''} onChange={(event) => set({ medium: event.target.value || null })} className={SELECT}>
            <option value="">Medium: any</option>
            {MEDIA.map((medium) => (
              <option key={medium} value={medium}>
                Medium: {capital(medium).toLowerCase()}
              </option>
            ))}
          </select>
          <DateRange filters={filters} set={set} />
        </div>
      </div>

      <FilterChips
        filters={filters}
        set={set}
        clear={() => {
          setFilters(NO_FILTERS)
          setPage(0)
        }}
      />

      {shown.length === 0 ? (
        <Empty>Nothing matches what you picked. Remove a filter above to see more.</Empty>
      ) : (
        <section className={`${CARD} overflow-hidden`}>
          <ApplicationsTable rows={rows} onOpen={onOpen} sort={sort} onSort={changeSort} />
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 px-4 py-3">
            <p role="status" className="text-sm font-semibold text-ink/65">
              {shown.length === everyone.length ? '' : `${shown.length} of ${everyone.length} applications · `}
              Showing {at * PER_PAGE + 1} to {at * PER_PAGE + rows.length} of {shown.length}
            </p>
            {pages > 1 && (
              <div className="flex items-center gap-2">
                <button type="button" disabled={at === 0} onClick={() => setPage(at - 1)} className={BTN_LIGHT}>
                  <ChevronLeft aria-hidden="true" className="size-4" />
                  Previous
                </button>
                <span className="text-sm font-bold tabular-nums">
                  {at + 1} / {pages}
                </span>
                <button type="button" disabled={at === pages - 1} onClick={() => setPage(at + 1)} className={BTN_LIGHT}>
                  Next
                  <ChevronRight aria-hidden="true" className="size-4" />
                </button>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
