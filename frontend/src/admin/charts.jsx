// Charts and figures for the organisers' panel, drawn with plain HTML, CSS and a little SVG
// (no chart library). Bars, columns, blocks and rows are buttons: pressing one filters the panel.
import { useMemo, useState } from 'react'
import { ChartColumn, Table2, TrendingUp } from 'lucide-react'
import { CARD, plural } from './shared'

// Chart colours. Green, amber and blue are checked for colour-blind separation;
// amber is pale on white, so every chart that uses it also prints its numbers.
export const COLOURS = {
  paid: '#12995a',
  paidTrack: '#cfeedd',
  pending: '#f2a600',
  review: '#2f7bff',
  neutral: '#8a8799',
  series: '#2f7bff',
  muted: '#cfccd9',
}

const share = (count, total) => (total ? `${Math.round((count / total) * 100)}%` : '0%')

/** Near-black or white, whichever reads better on a filled block of this colour. */
function inkOn(hex) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  const light = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return 1.05 / (light + 0.05) > (light + 0.05) / 0.0575 ? '#ffffff' : '#0e0b26'
}

export function ChartCard({ title, note, action, className = '', children }) {
  return (
    <section className={`${CARD} flex flex-col p-5 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold leading-tight">{title}</h3>
          {note && <p className="mt-0.5 text-sm text-ink/60">{note}</p>}
        </div>
        {action}
      </div>
      <div className="mt-4 flex min-h-0 flex-1 flex-col">{children}</div>
    </section>
  )
}

const Swatch = ({ colour }) => <span aria-hidden="true" className="size-3 shrink-0 rounded-[3px]" style={{ background: colour }} />

/** The last two weeks as a small line; the newest day is the blue dot. */
function Sparkline({ values }) {
  const max = Math.max(1, ...values)
  const points = values.map((value, i) => [(i / (values.length - 1)) * 76 + 2, 26 - (value / max) * 22])
  const [lastX, lastY] = points.at(-1)
  return (
    <svg aria-hidden="true" viewBox="0 0 80 30" className="h-8 w-20 shrink-0">
      <polyline points={points.map((point) => point.join(',')).join(' ')} fill="none" stroke={COLOURS.neutral} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lastX} cy={lastY} r="3" fill={COLOURS.series} stroke="#ffffff" strokeWidth="1.5" />
    </svg>
  )
}

/**
 * One headline number. `tone` colours the icon tile and `stripe` the top edge.
 * With `onPress` the whole tile is a button that switches a filter on and off;
 * `dimmed` fades it while a different slice of the same split is picked.
 */
export function StatTile({ icon: Icon, tone, stripe, label, value, delta, sub, trend, pressed, dimmed, onPress }) {
  const Tag = onPress ? 'button' : 'div'
  return (
    <Tag
      {...(onPress ? { type: 'button', onClick: onPress, 'aria-pressed': Boolean(pressed) } : {})}
      className={`${CARD} relative block w-full overflow-hidden p-4 text-left sm:p-5 ${
        onPress ? 'transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_2px_4px_rgb(14_11_38/0.06),0_18px_30px_-18px_rgb(14_11_38/0.45)]' : ''
      } ${pressed ? 'ring-2 ring-ink' : dimmed ? 'opacity-55 hover:opacity-100' : ''}`}
    >
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1" style={{ background: stripe }} />
      <span className="flex items-start justify-between gap-2">
        <span className={`grid size-10 place-items-center rounded-xl ${tone}`}>
          <Icon aria-hidden="true" className="size-5" />
        </span>
        {trend && <Sparkline values={trend} />}
      </span>
      <span className="mt-3 block text-sm font-semibold text-ink/60">{label}</span>
      <span className="block text-3xl font-bold tracking-tight sm:text-[2rem]">{value}</span>
      <span className="mt-0.5 block min-h-5 text-sm text-ink/60">
        {delta && <span className="mr-1.5 font-bold text-[#0a6238]">{delta}</span>}
        {sub}
      </span>
    </Tag>
  )
}

/** A share of a whole as a filled track. */
export function Meter({ value, total, colour = COLOURS.paid, track = COLOURS.paidTrack, label }) {
  return (
    <div role="img" aria-label={label} className="h-2.5 overflow-hidden rounded-full" style={{ background: track }}>
      <div className="h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none" style={{ width: total ? `${(value / total) * 100}%` : 0, background: colour }} />
    </div>
  )
}

/** A clean top value and step for a count axis, so ticks land on whole numbers. */
function axis(highest) {
  const target = Math.max(highest, 4)
  for (let power = 1; ; power *= 10) {
    for (const base of [1, 2, 5]) {
      const step = base * power
      if (step * 4 >= target) {
        const max = step * Math.ceil(target / step)
        return { max, ticks: Array.from({ length: max / step + 1 }, (_, i) => i * step) }
      }
    }
  }
}

const MODES = [
  ['daily', 'Per day', ChartColumn],
  ['total', 'Running total', TrendingUp],
  ['table', 'Table', Table2],
]

/**
 * Applications over time. "Per day" stacks each day into paid and not paid;
 * "Running total" draws how the count has grown; "Table" lists the same numbers.
 * `days` is [{ key, label, long, paid, pending }], `before` the applications older
 * than the first day shown. `isLit(key)` says whether a day is inside the date filter.
 */
export function TrendChart({ days, before = 0, isLit, pickedDay, onPick, className = '' }) {
  const [mode, setMode] = useState('daily')
  const [active, setActive] = useState(null)
  const totals = useMemo(() => {
    let running = before
    return days.map((day) => (running += day.paid + day.pending))
  }, [days, before])

  const growing = mode === 'total'
  const { max, ticks } = axis(growing ? totals.at(-1) : Math.max(0, ...days.map((day) => day.paid + day.pending)))
  const height = (i) => ((growing ? totals[i] : days[i].paid + days[i].pending) / max) * 100
  const every = Math.ceil(days.length / 7)
  const hovered = active === null ? null : days[active]
  const inView = days.reduce((sum, day) => sum + day.paid + day.pending, 0)
  const line = totals.map((total, i) => `${i + 0.5},${100 - (total / max) * 100}`)

  return (
    <ChartCard
      title="Applications over time"
      note={inView ? 'Press a day to see only that day.' : 'No applications in these days yet.'}
      className={className}
      action={
        <div role="group" aria-label="How to show it" className="inline-flex rounded-xl border border-ink/15 p-0.5">
          {MODES.map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              aria-pressed={mode === key}
              onClick={() => setMode(key)}
              className={`inline-flex items-center gap-1.5 rounded-[0.6rem] px-2.5 py-1.5 text-sm font-bold transition-colors ${
                mode === key ? 'bg-ink text-white' : 'text-ink/70 hover:bg-ink/[0.06] hover:text-ink'
              }`}
            >
              <Icon aria-hidden="true" className="size-4" />
              <span className={mode === key ? '' : 'max-sm:sr-only'}>{label}</span>
            </button>
          ))}
        </div>
      }
    >
      {mode === 'daily' && (
        <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
          <li className="flex items-center gap-2">
            <Swatch colour={COLOURS.paid} />
            Paid or free
          </li>
          <li className="flex items-center gap-2">
            <Swatch colour={COLOURS.pending} />
            Not paid yet
          </li>
        </ul>
      )}

      {mode === 'table' ? (
        <div className="max-h-80 flex-1 overflow-y-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-white text-xs uppercase tracking-wider text-ink/55">
              <tr>
                <th className="py-2 font-bold">Day</th>
                <th className="py-2 text-right font-bold">Applications</th>
                <th className="py-2 text-right font-bold">Paid or free</th>
                <th className="py-2 text-right font-bold">Not paid</th>
                <th className="py-2 text-right font-bold">Total so far</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {days
                .map((day, i) => (
                  <tr key={day.key} className="border-t border-ink/[0.08]">
                    <th scope="row" className="py-2 font-semibold">
                      {day.long}
                    </th>
                    <td className="py-2 text-right font-bold">{day.paid + day.pending}</td>
                    <td className="py-2 text-right">{day.paid}</td>
                    <td className="py-2 text-right">{day.pending}</td>
                    <td className="py-2 text-right">{totals[i]}</td>
                  </tr>
                ))
                .reverse()}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div className="relative min-h-52 flex-1" onPointerLeave={() => setActive(null)}>
            {ticks.map((tick) => (
              <div key={tick} aria-hidden="true" className="absolute inset-x-0 flex translate-y-1/2 items-center" style={{ bottom: `${(tick / max) * 100}%` }}>
                <span className="w-8 pr-2 text-right text-xs tabular-nums text-ink/50">{tick}</span>
                <span className={`h-px flex-1 ${tick === 0 ? 'bg-ink/25' : 'bg-ink/[0.08]'}`} />
              </div>
            ))}

            {growing && (
              <svg aria-hidden="true" viewBox={`0 0 ${days.length} 100`} preserveAspectRatio="none" className="absolute inset-y-0 left-8 h-full w-[calc(100%-2rem)] overflow-visible">
                <polygon points={`0.5,100 ${line.join(' ')} ${days.length - 0.5},100`} fill={COLOURS.series} opacity="0.1" />
                <polyline points={line.join(' ')} fill="none" stroke={COLOURS.series} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
            )}

            <div className="absolute inset-y-0 left-8 right-0 flex">
              {days.map((day, i) => {
                const count = day.paid + day.pending
                const picked = pickedDay === day.key
                return (
                  <button
                    key={day.key}
                    type="button"
                    aria-pressed={picked}
                    aria-label={`${day.long}: ${plural(count, 'application')}, ${day.paid} paid, ${day.pending} not paid, ${totals[i]} in total so far`}
                    onPointerEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    onClick={() => onPick(day.key)}
                    className={`relative flex h-full min-w-0 flex-1 items-end justify-center rounded-t-md px-px focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-azure ${
                      picked ? 'bg-ink/10' : active === i && !growing ? 'bg-ink/[0.05]' : ''
                    }`}
                  >
                    {growing ? (
                      <>
                        {active === i && <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-ink/40" />}
                        {(active === i || picked || i === days.length - 1) && (
                          <span
                            aria-hidden="true"
                            className="absolute left-1/2 size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-white"
                            style={{ bottom: `${height(i)}%`, background: COLOURS.series }}
                          />
                        )}
                      </>
                    ) : (
                      <span
                        className={`flex w-full max-w-6 flex-col gap-0.5 transition-[height,opacity] duration-500 motion-reduce:transition-none ${isLit(day.key) ? '' : 'opacity-30'} ${
                          active === i ? 'brightness-110' : ''
                        }`}
                        style={{ height: `${height(i)}%` }}
                      >
                        {day.pending > 0 && <span className="rounded-t-[4px]" style={{ flex: day.pending, background: COLOURS.pending }} />}
                        {day.paid > 0 && <span className={day.pending > 0 ? '' : 'rounded-t-[4px]'} style={{ flex: day.paid, background: COLOURS.paid }} />}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {hovered && (
              <div
                role="status"
                className="pointer-events-none absolute z-10 w-max rounded-xl bg-ink px-3 py-2 text-sm text-white shadow-[0_10px_24px_-8px_rgb(14_11_38/0.6)]"
                style={{
                  left: `calc(2rem + (100% - 2rem) * ${(active + 0.5) / days.length})`,
                  bottom: `min(calc(${height(active)}% + 0.75rem), calc(100% - 5.5rem))`,
                  transform: `translateX(${active / days.length < 0.25 ? '-18%' : active / days.length > 0.72 ? '-82%' : '-50%'})`,
                }}
              >
                <p className="text-xs font-semibold text-white/65">{hovered.long}</p>
                {growing ? (
                  <>
                    <p className="text-base font-bold">{plural(totals[active], 'application')} so far</p>
                    <p className="flex items-center gap-2">
                      <span aria-hidden="true" className="h-0.5 w-3.5 rounded-full" style={{ background: COLOURS.series }} />
                      <span className="font-bold tabular-nums">+{hovered.paid + hovered.pending}</span>
                      <span className="text-white/75">that day</span>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-base font-bold">{plural(hovered.paid + hovered.pending, 'application')}</p>
                    {[
                      [COLOURS.paid, hovered.paid, 'paid or free'],
                      [COLOURS.pending, hovered.pending, 'not paid yet'],
                    ].map(([colour, value, label]) => (
                      <p key={label} className="flex items-center gap-2">
                        <span aria-hidden="true" className="h-0.5 w-3.5 rounded-full" style={{ background: colour }} />
                        <span className="font-bold tabular-nums">{value}</span>
                        <span className="text-white/75">{label}</span>
                      </p>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>

          <div aria-hidden="true" className="ml-8 mt-2 flex h-5">
            {days.map((day, i) => (
              <span key={day.key} className="relative min-w-0 flex-1">
                {(days.length - 1 - i) % every === 0 && (
                  // On a phone every second date is left out so the labels do not run together.
                  <span
                    className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-xs ${i === days.length - 1 ? 'font-bold text-ink' : 'text-ink/55'} ${
                      ((days.length - 1 - i) / every) % 2 === 1 ? 'max-sm:hidden' : ''
                    }`}
                  >
                    {i === days.length - 1 ? 'Today' : day.label}
                  </span>
                )}
              </span>
            ))}
          </div>
        </>
      )}
    </ChartCard>
  )
}

/**
 * One whole split into a few named parts: a bar of blocks with each share printed
 * inside, then a row per part with its count. `parts` is [{ key, label, count, colour }].
 */
export function SegmentedCard({ title, note, parts, picked, onPick, className = '', children }) {
  const [hover, setHover] = useState(null)
  const total = parts.reduce((sum, part) => sum + part.count, 0)
  const lit = (key) => (hover ? hover === key : !picked || picked === key)

  return (
    <ChartCard title={title} note={note} className={className}>
      <div className="flex h-7 gap-0.5">
        {total === 0 && <span className="flex-1 rounded-[4px] bg-ink/[0.08]" />}
        {parts
          .filter((part) => part.count > 0)
          .map((part) => (
            <button
              key={part.key}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              title={`${part.label}: ${part.count} (${share(part.count, total)})`}
              onClick={() => onPick(part.key)}
              onPointerEnter={() => setHover(part.key)}
              onPointerLeave={() => setHover(null)}
              className={`min-w-1 overflow-hidden rounded-[4px] px-2 text-left text-xs font-bold transition-[flex-grow,opacity] duration-500 motion-reduce:transition-none ${lit(part.key) ? '' : 'opacity-30'}`}
              style={{ flex: part.count, background: part.colour, color: inkOn(part.colour) }}
            >
              {part.count / total >= 0.14 && share(part.count, total)}
            </button>
          ))}
      </div>
      <ul className="mt-3 space-y-0.5">
        {parts.map((part) => (
          <li key={part.key}>
            <button
              type="button"
              aria-pressed={picked === part.key}
              aria-label={`${part.label}: ${part.count}, ${share(part.count, total)}`}
              onClick={() => onPick(part.key)}
              onPointerEnter={() => setHover(part.key)}
              onPointerLeave={() => setHover(null)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors ${picked === part.key ? 'bg-ink text-white' : 'hover:bg-ink/[0.06]'}`}
            >
              <span aria-hidden="true" className={`size-3 shrink-0 rounded-[3px] ${picked === part.key ? 'ring-2 ring-white' : ''}`} style={{ background: part.colour }} />
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">{part.label}</span>
              <span className="text-base font-bold leading-none tabular-nums">{part.count}</span>
            </button>
          </li>
        ))}
      </ul>
      {children}
    </ChartCard>
  )
}

/**
 * Horizontal bars on one baseline, one row per category, with the count at the
 * tip. `rows` is [{ key, label, count }], already in the order to show.
 */
/** `of` is what the percentages are a share of, where one item can be counted in several rows; otherwise the rows' sum. */
export function RankedBars({ title, note, rows, of, picked, onPick, labelWidth = '6.5rem', className = '' }) {
  const total = of ?? rows.reduce((sum, row) => sum + row.count, 0)
  const max = Math.max(1, ...rows.map((row) => row.count))

  return (
    <ChartCard title={title} note={note} className={className}>
      {rows.length === 0 ? (
        <p className="py-6 text-center font-semibold text-ink/50">Nothing to show here.</p>
      ) : (
        <ul className="space-y-0.5">
          {rows.map((row) => (
            <li key={row.key}>
              <button
                type="button"
                aria-pressed={picked === row.key}
                onClick={() => onPick(row.key)}
                title={row.label}
                className={`group grid w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors ${picked === row.key ? 'bg-ink/10' : 'hover:bg-ink/[0.05]'}`}
                style={{ gridTemplateColumns: `${labelWidth} 1fr` }}
              >
                <span className={`truncate text-sm ${picked === row.key ? 'font-extrabold' : 'font-semibold'}`}>{row.label}</span>
                <span className="flex items-center gap-2 border-l border-ink/25">
                  <span
                    className="h-4 rounded-r-[4px] transition-[width,background-color] duration-500 group-hover:brightness-90 motion-reduce:transition-none"
                    style={{
                      width: `calc((100% - 4.75rem) * ${row.count / max})`,
                      minWidth: row.count ? 3 : 0,
                      background: picked && picked !== row.key ? COLOURS.muted : COLOURS.series,
                    }}
                  />
                  <span className="text-sm font-bold tabular-nums">{row.count}</span>
                  <span className="text-xs tabular-nums text-ink/50">{share(row.count, total)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </ChartCard>
  )
}
