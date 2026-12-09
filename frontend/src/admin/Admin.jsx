// The organisers' panel, opened at /admin. English only.
// A sidebar and a top bar around five screens (overview, applications, payments, the
// record event registrations and the launch screen's controls); the first three can open a single application. The address after the # says where you are,
// so the browser's back button works.
import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react'
import { CalendarClock, CloudUpload, Download, ExternalLink, Eye, EyeOff, FlaskConical, LayoutDashboard, LoaderCircle, LogOut, Menu, RefreshCw, Rocket, Search, Trophy, Users, Wallet, X } from 'lucide-react'
import DriveImage from '../components/DriveImage'
import { assets, site } from '../data/site'
import { ApiError, api, apiUrl } from '../lib/api'
import Applications from './Applications'
import Detail from './Detail'
import Launch from './Launch'
import Overview from './Overview'
import Payments from './Payments'
import RecordEntries from './RecordEntries'
import { BTN_SUN, INPUT, NO_FILTERS, day, dayFull, dayKey, enrich } from './shared'

// The guest of honour's launch button fills the screen on its own (#/launch/guest) and brings the launch screen with it.
const GuestLaunch = lazy(() => import('../launch/GuestLaunch'))

const SESSION_KEY = 'kalaparba-admin'
const PAGES = {
  overview: { label: 'Overview', icon: LayoutDashboard },
  applications: { label: 'Applications', icon: Users },
  payments: { label: 'Payments', icon: Wallet },
  record: { label: 'World record registration', icon: Trophy },
  launch: { label: 'Launch screen', icon: Rocket },
}

function Emblem({ className }) {
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-xl bg-white p-1 ${className}`}>
      <DriveImage id={assets.emblemColour} alt="" eager width={200} widths={[100, 200]} sizes="48px" className="size-full object-contain" />
    </span>
  )
}

function SignIn({ onSignedIn }) {
  const [user, setUser] = useState('')
  const [password, setPassword] = useState('')
  const [shown, setShown] = useState(false) // the eye in the password box
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      onSignedIn((await api('/admin/login', { method: 'POST', body: { user, password } })).token)
    } catch (problem) {
      const code = problem instanceof ApiError ? problem.code : 'network'
      setError(
        {
          wrong_password: 'That user ID or password is not right.',
          admin_not_configured: 'No organiser password has been set on the server yet. Add ADMIN_PASSWORD to the .env file and restart it.',
          rate_limited: 'Too many tries. Wait fifteen minutes and try again.',
          network: 'Could not reach the application server. Check that it is running.',
        }[code] ?? 'Something went wrong. Try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-dvh bg-[#f2f1f9] lg:grid-cols-[1.1fr_1fr]" style={{ '--accent': '#2f7bff' }}>
      <div className="relative hidden overflow-hidden bg-night p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="blob -left-24 -top-24 size-96 bg-flame/50" />
        <div aria-hidden="true" className="blob -bottom-24 right-0 size-[28rem] bg-azure/50" />
        <div aria-hidden="true" className="blob left-1/3 top-1/2 size-72 bg-berry/35" />
        <div className="relative flex items-center gap-3">
          <Emblem className="size-12" />
          <p className="text-lg font-bold">Kala Parba 2027</p>
        </div>
        <div className="relative">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-sun">Organisers&rsquo; panel</p>
          <p className="mt-3 max-w-md text-5xl font-bold leading-[1.05] tracking-tight">Every application, every fee, one screen.</p>
          <p className="mt-4 max-w-sm text-lg text-white/70">See who has applied, who has paid, and choose the artists for the fair.</p>
        </div>
        <p className="relative text-sm text-white/50">Sharadhi Prathishtana (R), Mangaluru</p>
      </div>

      <div className="grid place-items-center p-5">
        <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-ink/[0.08] bg-white p-7 shadow-[0_24px_60px_-30px_rgb(14_11_38/0.5)] sm:p-8">
          <Emblem className="size-12 border border-ink/10 lg:hidden" />
          <h1 className="mt-4 text-3xl font-bold tracking-tight lg:mt-0">Sign in</h1>
          <p className="mt-1.5 text-ink/65">For organisers of Kala Parba 2027.</p>
          <label htmlFor="user" className="mt-6 block text-sm font-bold">
            User ID
          </label>
          <input
            id="user"
            type="text"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus
            required
            value={user}
            onChange={(event) => setUser(event.target.value)}
            aria-describedby={error ? 'sign-in-error' : undefined}
            className={`${INPUT} mt-1.5`}
          />
          <label htmlFor="password" className="mt-4 block text-sm font-bold">
            Password
          </label>
          <div className="relative mt-1.5">
            <input
              id="password"
              type={shown ? 'text' : 'password'}
              autoComplete="current-password"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-describedby={error ? 'sign-in-error' : undefined}
              className={`${INPUT} pr-12`}
            />
            {/* The eye: look at what was typed before sending it. A button of its own kind, so Enter still signs in. */}
            <button
              type="button"
              onClick={() => setShown((now) => !now)}
              aria-label={shown ? 'Hide password' : 'Show password'}
              aria-pressed={shown}
              title={shown ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-xl text-ink/55 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-azure/20"
            >
              {shown ? <EyeOff aria-hidden="true" className="size-5" /> : <Eye aria-hidden="true" className="size-5" />}
            </button>
          </div>
          {error && (
            <p id="sign-in-error" role="alert" className="mt-3 rounded-xl bg-flame px-3.5 py-2.5 text-sm font-semibold text-white">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-3 font-bold text-white transition-colors hover:bg-[#2a1f7a] disabled:opacity-60">
            {busy && <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />}
            Sign in
          </button>
        </form>
      </div>
    </main>
  )
}

/** Where the address bar says we are: #/applications, #/payments/KP27-ABC123, and so on. */
function useRoute() {
  const read = () => {
    const [page, ref] = window.location.hash.replace(/^#\/?/, '').split('/')
    // The record event list and the launch screen have no single-entry screen, so anything after their names is ignored.
    return { page: PAGES[page] ? page : 'overview', ref: ref && page !== 'record' && page !== 'launch' ? ref.toUpperCase() : null, guest: page === 'launch' && ref === 'guest' }
  }
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const changed = () => {
      setRoute(read())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', changed)
    return () => window.removeEventListener('hashchange', changed)
  }, [])
  const go = useCallback((page, ref) => {
    window.location.hash = `/${page}${ref ? `/${ref}` : ''}`
  }, [])
  return [route, go]
}

/** The artwork photographs are moved from the server to Google Drive: how far that has got, and the folder. */
function DriveCopy({ drive }) {
  if (!drive) return null
  const { configured, folder, copied, waiting, error } = drive
  return (
    <div className="rounded-2xl bg-white/10 p-4">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-white/60">
        <CloudUpload aria-hidden="true" className="size-4" />
        Photographs in Drive
      </p>
      {!configured ? (
        <p className="mt-1.5 text-sm text-white/70">Not set up. The photographs are kept on the server only.</p>
      ) : (
        <>
          <p className="mt-1.5 font-bold">
            {waiting === 0 ? (copied === 0 ? 'Ready' : `All ${copied} in Drive`) : `${copied} in Drive, ${waiting} waiting on the server`}
          </p>
          {error && (
            <p role="status" className="mt-1.5 rounded-lg bg-flame px-2.5 py-1.5 text-sm font-semibold text-white">
              {error}
            </p>
          )}
          <a href={folder} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-sun underline decoration-2 underline-offset-2 hover:text-white">
            Open the folder
            <ExternalLink aria-hidden="true" className="size-3.5" />
          </a>
        </>
      )}
    </div>
  )
}

function Sidebar({ page, go, counts, drive, open, onClose, onSignOut }) {
  const left = new Date(site.applyDeadline).getTime() - Date.now()
  const daysLeft = Math.floor(left / 86400000)

  return (
    <>
      {open && <button type="button" aria-label="Close menu" onClick={onClose} className="fixed inset-0 z-30 bg-ink/60 lg:hidden" />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[linear-gradient(180deg,#1d1360_0%,#0e0b26_70%)] text-white transition-[translate,visibility] duration-200 lg:visible lg:translate-x-0 ${
          open ? 'translate-x-0' : 'invisible -translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 px-5 pb-5 pt-6">
          <Emblem className="size-11" />
          <div className="min-w-0">
            <p className="truncate text-base font-bold leading-tight">Kala Parba 2027</p>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sun">Organisers</p>
          </div>
          <button type="button" aria-label="Close menu" onClick={onClose} className="ml-auto grid size-9 place-items-center rounded-lg hover:bg-white/10 lg:hidden">
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        <nav aria-label="Screens" className="flex-1 space-y-1 overflow-y-auto px-3">
          {Object.entries(PAGES).map(([key, { label, icon: Icon }]) => {
            const on = page === key
            return (
              <a
                key={key}
                href={`#/${key}`}
                aria-current={on ? 'page' : undefined}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-bold transition-colors ${on ? 'bg-sun text-ink' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}
              >
                <Icon aria-hidden="true" className="size-5 shrink-0" />
                <span className="flex-1 leading-tight">{label}</span>
                {counts[key] != null && (
                  <span className={`rounded-md px-1.5 py-0.5 text-xs tabular-nums ${on ? 'bg-ink/15' : 'bg-white/15'}`}>{counts[key]}</span>
                )}
              </a>
            )
          })}
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-bold text-white/75 transition-colors hover:bg-white/10 hover:text-white">
            <ExternalLink aria-hidden="true" className="size-5 shrink-0" />
            Open the website
          </a>
        </nav>

        <div className="space-y-3 p-3">
          <DriveCopy drive={drive} />
          <div className="rounded-2xl bg-white/10 p-4">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-white/60">
              <CalendarClock aria-hidden="true" className="size-4" />
              Applications close
            </p>
            {left < 0 ? (
              <p className="mt-2 text-lg font-bold">Closed</p>
            ) : (
              <p className="mt-1 flex items-baseline gap-2">
                <span className="text-4xl font-bold tabular-nums text-sun">{daysLeft}</span>
                <span className="font-semibold text-white/80">{daysLeft === 1 ? 'day left' : 'days left'}</span>
              </p>
            )}
            <p className="mt-1 text-sm text-white/60">{day(dayKey(site.applyDeadline))}</p>
          </div>
          <button type="button" onClick={onSignOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-bold text-white/75 transition-colors hover:bg-white/10 hover:text-white">
            <LogOut aria-hidden="true" className="size-5" />
            Sign out
          </button>
        </div>
      </aside>
    </>
  )
}

export default function Admin() {
  const [token, setToken] = useState(() => {
    const saved = sessionStorage.getItem(SESSION_KEY)
    return saved && Number(saved.split('.')[0]) > Date.now() ? saved : null
  })
  const [data, setData] = useState(null)
  const [record, setRecord] = useState(null) // registrations for the record event
  const [problem, setProblem] = useState(null)
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState(NO_FILTERS) // shared by the overview and the applications table
  const [exporting, setExporting] = useState(false)
  const [menu, setMenu] = useState(false)
  const [route, go] = useRoute()

  const signedIn = (next) => {
    sessionStorage.setItem(SESSION_KEY, next)
    setToken(next)
  }
  const signOut = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY)
    setToken(null)
    setData(null)
    setRecord(null)
    setFilters(NO_FILTERS)
    setMenu(false)
  }, [])

  const load = useCallback(
    async ({ quiet = false } = {}) => {
      if (!token) return
      if (!quiet) setLoading(true)
      try {
        // The record list is loaded beside the applications; if it alone fails, the rest still shows.
        const [applications, registrations] = await Promise.all([api('/admin/applications', { admin: token }), api('/admin/record', { admin: token }).catch(() => null)])
        setData(applications)
        setRecord(registrations)
        setProblem(null)
      } catch (failure) {
        if (failure.status === 401) signOut()
        else if (!quiet) setProblem('The applications could not be loaded. Check that the application server is running, then try again.')
      } finally {
        if (!quiet) setLoading(false)
      }
    },
    [token, signOut],
  )

  // Load now, then quietly once a minute while the page is in view, so new applications show up by themselves.
  useEffect(() => {
    load()
    const timer = setInterval(() => document.visibilityState === 'visible' && load({ quiet: true }), 60000)
    return () => clearInterval(timer)
  }, [load])

  const today = dayKey(Date.now())
  const everyone = useMemo(() => enrich(data?.applications ?? [], today), [data, today])

  const onRecord = route.page === 'record'
  const exportCsv = async () => {
    setExporting(true)
    try {
      const response = await fetch(apiUrl(onRecord ? '/admin/record.csv' : '/admin/export.csv'), { headers: { Authorization: `Bearer ${token}` } })
      if (response.status === 401) return signOut()
      if (!response.ok) throw new Error('export')
      const url = URL.createObjectURL(await response.blob())
      const link = Object.assign(document.createElement('a'), { href: url, download: onRecord ? 'kala-parba-record-event.csv' : 'kala-parba-applications.csv' })
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 5000)
    } catch {
      setProblem('The spreadsheet could not be downloaded. Try again.')
    } finally {
      setExporting(false)
    }
  }

  if (!token) return <SignIn onSignedIn={signedIn} />
  if (route.guest) {
    return (
      <Suspense fallback={<div className="fixed inset-0 bg-ink" />}>
        <GuestLaunch token={token} onExit={() => go('launch')} onSignedOut={signOut} />
      </Suspense>
    )
  }

  const search = (query) => {
    setFilters((current) => ({ ...current, query }))
    if (!onRecord && (route.page !== 'applications' || route.ref)) go('applications')
  }
  const open = (ref) => go(route.page, ref)
  const screen = { everyone, today, filters, setFilters, go, onOpen: open }

  return (
    <div className="min-h-dvh bg-[#f2f1f9] text-ink lg:pl-64" style={{ '--accent': '#2f7bff' }}>
      <Sidebar
        page={route.page}
        go={go}
        counts={{ record: record ? record.totals.students || null : null, applications: data ? everyone.length : null, payments: data ? everyone.filter((item) => item.fee === 'pending').length || null : null }}
        drive={data?.drive}
        open={menu}
        onClose={() => setMenu(false)}
        onSignOut={signOut}
      />

      <header className="sticky top-0 z-20 border-b border-ink/[0.08] bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-[96rem] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-6">
          <button type="button" aria-label="Open menu" onClick={() => setMenu(true)} className="grid size-10 place-items-center rounded-xl border border-ink/15 hover:bg-ink/[0.05] lg:hidden">
            <Menu aria-hidden="true" className="size-5" />
          </button>
          <div className="mr-auto min-w-0">
            <h1 className="truncate text-xl font-bold leading-tight tracking-tight sm:text-2xl">{route.ref ? 'Application' : PAGES[route.page].label}</h1>
            <p className="truncate text-xs font-semibold text-ink/55 sm:text-sm">{dayFull(today)}</p>
          </div>

          {data?.paymentMode === 'test' && (
            <span title="No money is being collected. Add the Razorpay keys to the server to take real payments." className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1.5 text-xs font-bold max-sm:hidden">
              <FlaskConical aria-hidden="true" className="size-4" />
              Test payments
            </span>
          )}
          {data?.razorpayTest && (
            <span title="The server has Razorpay's test keys (rzp_test_...). Artists see the real payment window, but no money is collected. Put the live keys on the server before opening applications." className="inline-flex items-center gap-1.5 rounded-full bg-sun px-3 py-1.5 text-xs font-bold max-sm:hidden">
              <FlaskConical aria-hidden="true" className="size-4" />
              Razorpay test keys
            </span>
          )}
          <div className="relative max-sm:order-last max-sm:w-full sm:w-64 xl:w-80">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink/45" />
            <input
              type="search"
              aria-label={onRecord ? 'Search registrations by name, school, number, phone or city' : 'Search applications by name, reference, phone or city'}
              placeholder={onRecord ? 'Search name, school, phone, city' : 'Search name, reference, phone, city'}
              value={filters.query}
              onChange={(event) => search(event.target.value)}
              className="w-full rounded-xl border border-ink/15 bg-[#f2f1f9] py-2 pl-9 pr-3 text-sm placeholder:text-ink/45 focus:border-azure focus:bg-white focus:outline-none focus:ring-4 focus:ring-azure/20"
            />
          </div>
          <button type="button" onClick={() => load()} disabled={loading} aria-label="Refresh" title="Refresh" className="grid size-10 place-items-center rounded-xl border border-ink/15 hover:bg-ink/[0.05] disabled:opacity-60">
            <RefreshCw aria-hidden="true" className={`size-[1.125rem] ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button type="button" onClick={exportCsv} disabled={exporting} className={`${BTN_SUN} h-10`}>
            <Download aria-hidden="true" className="size-4" />
            <span className="max-md:sr-only">Download spreadsheet</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[96rem] space-y-5 px-4 py-5 sm:px-6 sm:py-6">
        {data?.paymentMode === 'test' && (
          <p className="flex items-start gap-2.5 rounded-xl bg-mint px-4 py-3 text-sm font-semibold sm:hidden">
            <FlaskConical aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            Test payments are on: no money is being collected.
          </p>
        )}
        {data?.razorpayTest && (
          <p className="flex items-start gap-2.5 rounded-xl bg-sun px-4 py-3 text-sm font-semibold sm:hidden">
            <FlaskConical aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            Razorpay test keys are on: no money is being collected.
          </p>
        )}
        {data?.paymentMode === 'off' && (
          <p className="flex items-start gap-2.5 rounded-xl bg-flame px-4 py-3 font-semibold text-white">
            <X aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            <span>
              Online applications are switched off because the Razorpay keys are missing. The website is telling artists to call {site.phoneDisplay} instead.
            </span>
          </p>
        )}
        {problem && (
          <p role="alert" className="rounded-xl bg-flame px-4 py-3 font-semibold text-white">
            {problem}
          </p>
        )}

        {route.ref ? (
          <Detail
            key={route.ref}
            token={token}
            reference={route.ref}
            backLabel={`Back to ${PAGES[route.page].label.toLowerCase()}`}
            onBack={() => go(route.page)}
            onChanged={() => load({ quiet: true })}
            onSignedOut={signOut}
          />
        ) : route.page === 'launch' ? (
          <Launch token={token} onSignedOut={signOut} />
        ) : !data ? (
          !problem && <LoaderCircle aria-label="Loading" className="size-8 animate-spin text-ink/50" />
        ) : onRecord ? (
          <RecordEntries record={record} query={filters.query} />
        ) : route.page === 'applications' ? (
          <Applications {...screen} />
        ) : route.page === 'payments' ? (
          <Payments {...screen} paymentMode={data.paymentMode} />
        ) : (
          <Overview {...screen} />
        )}
      </main>
    </div>
  )
}
