// The applications table, used on the overview (latest few) and on the Applications screen.
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronRight } from 'lucide-react'
import { Avatar, Badge, CATEGORY, PAYMENT, STATUS, ago, mediaLabel, phoneText, when } from './shared'

const HEAD = 'px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.08em] text-ink/55'
const CELL = 'px-4 py-3 align-middle'

/** Columns that can be sorted, and how. */
export const SORTS = {
  name: (a, b) => a.name.localeCompare(b.name),
  applied: (a, b) => a.createdAt.localeCompare(b.createdAt),
  fee: (a, b) => a.fee.localeCompare(b.fee),
  decision: (a, b) => STATUS[a.status].label.localeCompare(STATUS[b.status].label),
}

function Heading({ id, sort, onSort, className = '', children }) {
  if (!onSort) return <th scope="col" className={`${HEAD} ${className}`}>{children}</th>
  const on = sort.key === id
  const Icon = on ? (sort.down ? ArrowDown : ArrowUp) : ArrowUpDown
  return (
    <th scope="col" aria-sort={on ? (sort.down ? 'descending' : 'ascending') : 'none'} className={`${HEAD} ${className}`}>
      <button type="button" onClick={() => onSort(id)} className={`-mx-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 uppercase tracking-[0.08em] hover:bg-ink/[0.07] hover:text-ink ${on ? 'text-ink' : ''}`}>
        {children}
        <Icon aria-hidden="true" className={`size-3.5 ${on ? '' : 'opacity-50'}`} />
      </button>
    </th>
  )
}

/** `sort` is { key, down } and `onSort(key)` changes it; leave both out for a plain table. `compact` drops the phone and medium columns. */
export default function ApplicationsTable({ rows, onOpen, sort, onSort, compact = false }) {
  const phone = compact ? 'hidden' : 'hidden lg:table-cell'
  const medium = compact ? 'hidden' : 'hidden xl:table-cell'
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="border-b border-ink/10 bg-ink/[0.025]">
          <tr>
            <Heading id="name" sort={sort} onSort={onSort}>
              Artist
            </Heading>
            <th scope="col" className={`${HEAD} ${phone}`}>
              Phone
            </th>
            <th scope="col" className={`${HEAD} hidden md:table-cell`}>
              From
            </th>
            <th scope="col" className={`${HEAD} ${medium}`}>
              Medium
            </th>
            <Heading id="applied" sort={sort} onSort={onSort} className="hidden sm:table-cell">
              Applied
            </Heading>
            <Heading id="fee" sort={sort} onSort={onSort}>
              Fee
            </Heading>
            <Heading id="decision" sort={sort} onSort={onSort} className="max-sm:hidden">
              Decision
            </Heading>
            <th scope="col" className="w-10">
              <span className="sr-only">Open</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => (
            <tr key={item.ref} onClick={() => onOpen(item.ref)} className="group cursor-pointer border-b border-ink/[0.07] transition-colors last:border-0 hover:bg-azure/[0.06]">
              <td className={CELL}>
                <span className="flex min-w-0 items-center gap-3">
                  <Avatar name={item.name} />
                  <span className="min-w-0">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation()
                        onOpen(item.ref)
                      }}
                      className="block max-w-full truncate text-left text-[0.95rem] font-bold group-hover:text-[#1b47a6]"
                    >
                      {item.name}
                    </button>
                    <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold text-ink/50">
                      <span className="whitespace-nowrap">{item.ref}</span>
                      <span className={`rounded px-1.5 py-px text-[0.68rem] font-bold uppercase tracking-wide ${item.category === 'junior' ? 'bg-[#e4ecff] text-[#1b47a6]' : 'bg-ink/[0.07] text-ink/70'}`}>
                        {CATEGORY[item.category]?.short ?? 'Senior'}
                      </span>
                    </span>
                  </span>
                </span>
              </td>
              <td className={`${CELL} ${phone} whitespace-nowrap tabular-nums text-ink/80`}>{phoneText(item)}</td>
              <td className={`${CELL} hidden md:table-cell`}>
                <span className="block max-w-44 truncate font-semibold">{item.city}</span>
                <span className="block max-w-44 truncate text-xs text-ink/55">{item.state}</span>
              </td>
              <td className={`${CELL} ${medium} text-ink/80`}>{mediaLabel(item.medium)}</td>
              <td className={`${CELL} hidden whitespace-nowrap sm:table-cell`} title={when(item.createdAt)}>
                <span className="block font-semibold">{ago(item.createdAt)}</span>
                <span className="block text-xs text-ink/55">{when(item.createdAt)}</span>
              </td>
              <td className={CELL}>
                <Badge kind={PAYMENT[item.payment.status] ?? PAYMENT.pending} />
              </td>
              <td className={`${CELL} max-sm:hidden`}>
                <Badge kind={STATUS[item.status]} />
              </td>
              <td className="pr-3 text-ink/35 group-hover:text-ink">
                <ChevronRight aria-hidden="true" className="size-5" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
