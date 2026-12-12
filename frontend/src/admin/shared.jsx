// Pieces every screen of the organisers' panel uses: formatting, labels,
// the look of cards and buttons, and the filters that the charts and tables share.
import { X } from 'lucide-react'

export const rupees = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`
export const when = (iso) =>
  iso ? new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : ''
export const day = (date) => (date ? new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '')
export const capital = (word) => (word ? word[0].toUpperCase() + word.slice(1) : '')
/** Numbers are stored as ten digits. */
export const phoneText = (item) => (item.phone.length === 10 ? `${item.phone.slice(0, 5)} ${item.phone.slice(5)}` : `+${item.phone}`)
export const phoneLink = (item) => `tel:+${item.phone.length === 10 ? '91' : ''}${item.phone}`
export const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`

/** "5 min ago", "3 hours ago", "2 days ago". */
export function ago(iso) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  if (minutes < 60 * 24) return `${plural(Math.round(minutes / 60), 'hour')} ago`
  return `${plural(Math.round(minutes / (60 * 24)), 'day')} ago`
}

export const STATUS = {
  submitted: { label: 'To review', tone: 'bg-[#e4ecff] text-[#1b47a6]', dot: '#2f7bff' },
  selected: { label: 'Selected', tone: 'bg-[#dcf5e8] text-[#0a6238]', dot: '#12995a' },
  not_selected: { label: 'Not selected', tone: 'bg-ink/[0.07] text-ink/70', dot: '#8a8799' },
}
export const PAYMENT = {
  paid: { label: 'Paid', tone: 'bg-[#dcf5e8] text-[#0a6238]', dot: '#12995a' },
  pending: { label: 'Not paid', tone: 'bg-[#ffefc2] text-[#6f4a00]', dot: '#f2a600' },
  free: { label: 'Free', tone: 'bg-[#e4ecff] text-[#1b47a6]', dot: '#2f7bff' },
}
/** The badge for an application's fee: paid, not paid, or free (a competition with no fee). */
export const paymentBadge = (payment) => (payment.mode === 'free' ? PAYMENT.free : (PAYMENT[payment.status] ?? PAYMENT.pending))
export const PAID_THROUGH = { razorpay: 'Razorpay', test: 'Test payment', offline: 'Paid to organisers', free: 'Free registration' }

export const CARD = 'rounded-2xl border border-ink/[0.08] bg-white shadow-[0_1px_2px_rgb(14_11_38/0.05),0_12px_28px_-20px_rgb(14_11_38/0.35)]'
const BUTTON = 'inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold transition-colors disabled:pointer-events-none disabled:opacity-55'
export const BTN_DARK = `${BUTTON} bg-ink text-white hover:bg-[#2a1f7a]`
export const BTN_SUN = `${BUTTON} bg-sun text-ink hover:bg-[#ffb300]`
export const BTN_LIGHT = `${BUTTON} border border-ink/15 bg-white text-ink hover:border-ink/30 hover:bg-ink/[0.04]`
export const INPUT =
  'w-full rounded-xl border border-ink/20 bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-ink/40 focus:border-azure focus:outline-none focus:ring-4 focus:ring-azure/20'
export const SELECT = 'rounded-xl border border-ink/15 bg-white py-2 pl-3 pr-8 text-sm font-semibold text-ink hover:border-ink/30 focus:border-azure focus:outline-none focus:ring-4 focus:ring-azure/20'

export function Badge({ kind }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${kind.tone}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full" style={{ background: kind.dot }} />
      {kind.label}
    </span>
  )
}

const AVATARS = ['bg-azure text-white', 'bg-flame text-white', 'bg-leaf text-ink', 'bg-berry text-white', 'bg-sun text-ink', 'bg-night text-white']
/** A coloured disc with the artist's initials; the colour is always the same for the same name. */
export function Avatar({ name, className = 'size-9 text-sm' }) {
  const words = name.trim().split(/\s+/)
  const initials = ((words[0]?.[0] ?? '') + (words.length > 1 ? words.at(-1)[0] : '')).toUpperCase()
  let sum = 0
  for (const letter of name) sum += letter.codePointAt(0)
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full font-bold ${AVATARS[sum % AVATARS.length]} ${className}`}>
      {initials}
    </span>
  )
}

export function Empty({ children }) {
  return <p className="rounded-2xl border-2 border-dashed border-ink/20 px-6 py-10 text-center font-semibold text-ink/55">{children}</p>
}

// ---- Days, in Indian time ---------------------------------------------------

const IST = { timeZone: 'Asia/Kolkata' }
/** The calendar day in India, as YYYY-MM-DD, whatever clock the organiser's computer keeps. */
export const dayKey = (date) => new Date(date).toLocaleDateString('en-CA', IST)
export const noon = (key) => new Date(`${key}T12:00:00+05:30`)
export const shiftDay = (key, by) => dayKey(noon(key).getTime() + by * 86400000)
export const dayShort = (key) => noon(key).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', ...IST })
export const dayLong = (key) => noon(key).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', ...IST })
export const dayFull = (key) => noon(key).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', ...IST })

// ---- Filters ----------------------------------------------------------------

export const AGE_BANDS = [
  ['10-17', 'Up to 17', 17],
  ['18-25', '18 to 25', 25],
  ['26-35', '26 to 35', 35],
  ['36-50', '36 to 50', 50],
  ['51+', '51 and over', Infinity],
]
function ageBand(dob, today) {
  // A stall is not asked for a date of birth: it is in no age band, and is left out of that chart.
  if (!dob) return null
  const [y, m, d] = dob.split('-').map(Number)
  const [ty, tm, td] = today.split('-').map(Number)
  const age = ty - y - (tm < m || (tm === m && td < d) ? 1 : 0)
  // A date of birth that cannot be read is counted in the last band; it never stops the page.
  return (AGE_BANDS.find(([, , upTo]) => age <= upTo) ?? AGE_BANDS[AGE_BANDS.length - 1])[0]
}

export const MEDIA = ['watercolour', 'acrylic', 'oil']
/** A senior can work in several media, stored together as 'watercolour,oil'. */
export const worksIn = (item, medium) => (item.medium ?? '').split(',').includes(medium)
export const mediaLabel = (medium) => (medium ?? '').split(',').filter(Boolean).map(capital).join(', ')
export const OTHER_STATES = 'other'
export const RANGES = [
  ['all', 'All dates'],
  ['7d', 'Last 7 days'],
  ['today', 'Today'],
]
export const NO_FILTERS = { query: '', range: 'all', day: null, category: null, fee: null, decision: null, medium: null, age: null, state: null }

// What an artist can enter: the art competition's two age categories, and the Mehendi and Rangoli
// competitions (registered for with no artwork; Mehendi at its own fee, with numbers that begin MH27,
// and Rangoli free, with numbers that begin RG27). A stall for the three days is booked the same way
// (numbers that begin ST27): it has a stall or business name, and no date of birth.
export const VENUE_COMPETITIONS = ['mehendi', 'rangoli', 'stall']
export const CATEGORY = {
  senior: { label: 'Senior category', short: 'Senior', ages: 'Ages 18 and above', full: 'Senior (18 and above)', badge: 'bg-ink/[0.07] text-ink/70' },
  junior: { label: 'Junior category', short: 'Junior', ages: 'Ages 10 to 17', full: 'Junior (10 to 17)', badge: 'bg-[#e4ecff] text-[#1b47a6]' },
  mehendi: { label: 'Mehendi competition', short: 'Mehendi', ages: 'Open to all ages', full: 'Mehendi competition (any age)', badge: 'bg-[#ffe0ec] text-[#a3144f]' },
  rangoli: { label: 'Rangoli competition', short: 'Rangoli', ages: 'Open to all ages · free', full: 'Rangoli competition (any age, free)', badge: 'bg-[#dcf5e8] text-[#0a6238]' },
  stall: { label: 'Stall bookings', short: 'Stall', ages: 'A stall for all three days', full: 'Stall at Kadri Park (all three days)', badge: 'bg-[#ffefc2] text-[#6f4a00]' },
}

/** Adds what the filters and charts need to each application: its day, age band and fee state. */
export const enrich = (applications, today) =>
  applications.map((item) => ({ ...item, day: dayKey(item.createdAt), age: ageBand(item.dob, today), fee: item.payment.status === 'paid' ? 'paid' : 'pending' }))

/** Does an application pass the filters? `skip` leaves one filter out, for the chart that sets it. */
export function passes(item, filters, { skip, today, topStates }) {
  if (skip !== 'date') {
    if (filters.range === 'today' && item.day !== today) return false
    if (filters.range === '7d' && item.day < shiftDay(today, -6)) return false
    if (filters.range === 'day' && item.day !== filters.day) return false
  }
  if (skip !== 'category' && filters.category && item.category !== filters.category) return false
  if (skip !== 'fee' && filters.fee && item.fee !== filters.fee) return false
  if (skip !== 'decision' && filters.decision && item.status !== filters.decision) return false
  if (skip !== 'medium' && filters.medium && !worksIn(item, filters.medium)) return false
  if (skip !== 'age' && filters.age && item.age !== filters.age) return false
  if (skip !== 'state' && filters.state) {
    if (filters.state === OTHER_STATES ? topStates.includes(item.state) : item.state !== filters.state) return false
  }
  const words = filters.query.trim().toLowerCase()
  if (!words) return true
  const digits = words.replace(/\D/g, '')
  return (
    item.name.toLowerCase().includes(words) ||
    item.ref.toLowerCase().includes(words) ||
    (item.city ?? '').toLowerCase().includes(words) ||
    (item.business ?? '').toLowerCase().includes(words) ||
    (digits.length >= 3 && item.phone.includes(digits))
  )
}

/**
 * The applications as the current filters see them.
 * `view()` is everything that passes; `view('fee')` ignores the fee filter, and so on,
 * so a chart can still show the slices it lets you choose between.
 */
export function slices(everyone, filters, today) {
  // The six busiest states get a bar each; the rest share one.
  const counts = new Map()
  for (const item of everyone) if (passes(item, filters, { skip: 'state', today, topStates: [] })) counts.set(item.state, (counts.get(item.state) ?? 0) + 1)
  const stateCounts = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  const topStates = stateCounts.slice(0, 6).map(([name]) => name)
  const view = (skip) => everyone.filter((item) => passes(item, filters, { skip, today, topStates }))
  return { stateCounts, topStates, view }
}

export const isFiltered = (filters) => Object.keys(NO_FILTERS).some((key) => key !== 'day' && filters[key] !== NO_FILTERS[key])

/** All dates, last 7 days, today. */
export function DateRange({ filters, set }) {
  return (
    <div role="group" aria-label="Dates" className="inline-flex rounded-xl border border-ink/15 bg-white p-0.5">
      {RANGES.map(([key, label]) => (
        <button
          key={key}
          type="button"
          aria-pressed={filters.range === key}
          onClick={() => set({ range: key, day: null })}
          className={`rounded-[0.6rem] px-3 py-1.5 text-sm font-bold transition-colors ${filters.range === key ? 'bg-ink text-white' : 'text-ink/70 hover:bg-ink/[0.06] hover:text-ink'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

/** The filters in force, each one a chip that removes it. */
export function FilterChips({ filters, set, clear }) {
  const chips = [
    filters.query.trim() && ['Search', `“${filters.query.trim()}”`, { query: '' }],
    filters.range === 'day' && ['Day', dayLong(filters.day), { range: 'all', day: null }],
    (filters.range === '7d' || filters.range === 'today') && ['Dates', RANGES.find(([key]) => key === filters.range)[1], { range: 'all' }],
    filters.category && ['Competition', CATEGORY[filters.category].label, { category: null }],
    filters.fee && ['Fee', filters.fee === 'paid' ? 'Paid' : 'Not paid yet', { fee: null }],
    filters.decision && ['Decision', STATUS[filters.decision].label, { decision: null }],
    filters.medium && ['Medium', capital(filters.medium), { medium: null }],
    filters.age && ['Age', AGE_BANDS.find(([key]) => key === filters.age)[1], { age: null }],
    filters.state && ['State', filters.state === OTHER_STATES ? 'Other states' : filters.state, { state: null }],
  ].filter(Boolean)
  if (chips.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-bold uppercase tracking-[0.1em] text-ink/50">Showing only</span>
      {chips.map(([kind, label, off]) => (
        <button
          key={kind}
          type="button"
          onClick={() => set(off)}
          aria-label={`Remove filter: ${kind} ${label}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-ink py-1 pl-3 pr-2 text-sm font-bold text-white hover:bg-flame"
        >
          <span className="font-semibold text-white/65">{kind}</span> {label}
          <X aria-hidden="true" className="size-3.5" />
        </button>
      ))}
      <button type="button" onClick={clear} className="rounded-full px-2 py-1 text-sm font-bold text-ink/70 underline decoration-2 underline-offset-4 hover:text-flame">
        Clear all
      </button>
    </div>
  )
}
