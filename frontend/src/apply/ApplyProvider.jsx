import { createContext, lazy, Suspense, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'

// The form is only downloaded when someone opens it.
const ApplyDialog = lazy(() => import('./ApplyDialog'))

const ApplyContext = createContext({ ready: false, online: false, hasServer: false, recordOpen: false, rangoliOpen: false, mehendiOpen: false, openForm() {}, openStatus() {}, openRecord() {} })

// Each competition's form has an address of its own, for advertisements and shared links:
// /senior and /junior for the art competition, /mehendi and /rangoli for those competitions, /stall for
// booking a stall. The address
// bar shows it whenever that form is open and goes back to / when it closes. Anything after
// a "?" (an advertisement's tracking tags, say) is kept.
const COMPETITIONS = ['senior', 'junior', 'mehendi', 'rangoli', 'stall']
const pathCategory = () => window.location.pathname.match(/^\/(senior|junior|mehendi|rangoli|stall)\/?$/)?.[1] ?? null
// The record event's registration has one too: /record. It is shown the same way, whichever
// button or link opened the registration.
const pathRecord = () => /^\/record\/?$/.test(window.location.pathname)
const TITLES = {
  senior: 'Senior category · Apply · Kala Parba 2027',
  junior: 'Junior category · Apply · Kala Parba 2027',
  mehendi: 'Mehendi competition · Register · Kala Parba 2027',
  rangoli: 'Rangoli competition · Register · Kala Parba 2027',
  stall: 'Book a mehendi stall · Kala Parba 2027',
  record: 'Record event registration · Kala Parba 2027',
}
const showAddress = (path) => {
  const query = new URLSearchParams(window.location.search)
  query.delete('apply')
  const rest = query.toString()
  // Replaced, not added: the Back button keeps doing what it did before the form was opened.
  window.history.replaceState(window.history.state, '', `${path}${rest ? `?${rest}` : ''}`)
}

// A link can also open a window directly: /?apply=form (or form:senior, form:junior, form:mehendi, form:rangoli, form:stall,
// the older way to open it for one competition), /?apply=status, or /?apply=record for the
// record event registration (/?apply=record:institution or record:teacher to start on that tab).
const linkedView = () => {
  const category = pathCategory()
  if (category) return `form:${category}`
  if (pathRecord()) return 'record'
  const wanted = new URLSearchParams(window.location.search).get('apply') ?? ''
  return wanted === 'status' || /^form(:(senior|junior|mehendi|rangoli|stall))?$/.test(wanted) || /^record(:(student|institution|teacher))?$/.test(wanted) ? wanted : null
}

/**
 * Asks the application server whether artists can apply online, and owns the
 * application window. Any button can open it through `useApply()`.
 */
export function ApplyProvider({ children }) {
  const [config, setConfig] = useState(null) // null: still asking. false: no server answered.
  const [view, setView] = useState(linkedView) // 'form' | 'form:<category>' | 'status' | 'record' | 'record:<who>' | null
  const [arrived] = useState(pathCategory) // the competition whose address the visitor came in by, if any
  const [arrivedAtRecord] = useState(pathRecord) // whether the visitor came in by /record

  // While a competition's form is open, the address and the tab's title are that competition's.
  const formFor = view?.startsWith('form:') ? view.slice(5) : null
  useEffect(() => {
    if (!formFor) return
    const title = document.title
    if (pathCategory() !== formFor) showAddress(`/${formFor}`)
    document.title = TITLES[formFor]
    return () => {
      document.title = title
    }
  }, [formFor])

  // The same for the record event's registration: /record, on any of its three tabs.
  const onRecord = view === 'record' || Boolean(view?.startsWith('record:'))
  useEffect(() => {
    if (!onRecord) return
    const title = document.title
    if (!pathRecord()) showAddress('/record')
    document.title = TITLES.record
    return () => {
      document.title = title
    }
  }, [onRecord])

  const close = () => {
    const category = pathCategory()
    const record = pathRecord()
    setView(null)
    if (record) {
      showAddress('/')
      // Someone who came in by /record is left at the record event's part of the page.
      if (arrivedAtRecord) requestAnimationFrame(() => document.getElementById('record')?.scrollIntoView())
      return
    }
    if (!category) return
    showAddress('/')
    // Someone who came in by a competition's address is left at that competition's details.
    if (category === arrived) requestAnimationFrame(() => document.getElementById(`category-${category}`)?.scrollIntoView())
  }

  useEffect(() => {
    let cancelled = false
    api('/config').then(
      (answer) => !cancelled && setConfig(answer),
      () => !cancelled && setConfig(false),
    )
    return () => {
      cancelled = true
    }
  }, [])

  const value = useMemo(
    () => ({
      // Whether the server has answered yet. The small Apply pill waits for this, so it never shows and then vanishes.
      ready: config !== null,
      // Until the server answers, assume it will, so the big buttons do not change under the reader.
      online: config === null || Boolean(config?.open),
      // The status check stays available after the deadline, as long as the server is there.
      hasServer: config === null || Boolean(config),
      // Registering for the record event is free, so it is open whenever the server says so, payments or not.
      recordOpen: config === null || Boolean(config?.record?.open),
      // The Rangoli competition is free too, and is open on the same terms.
      rangoliOpen: config === null || Boolean(config?.rangoli?.open),
      // The Mehendi competition has a last date of its own, later than the art competition's. (A server
      // that does not say so yet is one that still closes them together.)
      mehendiOpen: config === null || Boolean(config?.mehendi?.open ?? config?.open),
      // With 'senior' or 'junior' the form opens for that competition, with 'mehendi' or 'rangoli' that
      // competition's registration, and with 'stall' the stall booking; without, the date of birth decides between senior and junior.
      // (Buttons also call this with their click event, which is ignored.)
      openForm: (category) => setView(COMPETITIONS.includes(category) ? `form:${category}` : 'form'),
      openStatus: () => setView('status'),
      openRecord: (who) => setView(who ? `record:${who}` : 'record'),
    }),
    [config],
  )

  return (
    <ApplyContext.Provider value={value}>
      {children}
      {view && (
        <Suspense fallback={null}>
          <ApplyDialog view={view} config={config} onClose={close} />
        </Suspense>
      )}
    </ApplyContext.Provider>
  )
}

export const useApply = () => useContext(ApplyContext)
