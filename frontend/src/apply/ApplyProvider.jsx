import { createContext, lazy, Suspense, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'

// The form is only downloaded when someone opens it.
const ApplyDialog = lazy(() => import('./ApplyDialog'))

const ApplyContext = createContext({ ready: false, online: false, hasServer: false, recordOpen: false, openForm() {}, openStatus() {}, openRecord() {} })

// A link can open a window directly: /?apply=form (or form:senior, form:junior to open it for
// one competition), /?apply=status, or /?apply=record for the
// record event registration (/?apply=record:institution or record:teacher to start on that tab).
const linkedView = () => {
  const wanted = new URLSearchParams(window.location.search).get('apply') ?? ''
  return wanted === 'status' || /^form(:(senior|junior))?$/.test(wanted) || /^record(:(student|institution|teacher))?$/.test(wanted) ? wanted : null
}

/**
 * Asks the application server whether artists can apply online, and owns the
 * application window. Any button can open it through `useApply()`.
 */
export function ApplyProvider({ children }) {
  const [config, setConfig] = useState(null) // null: still asking. false: no server answered.
  const [view, setView] = useState(linkedView) // 'form' | 'form:<category>' | 'status' | 'record' | 'record:<who>' | null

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
      // With 'senior' or 'junior' the form opens for that competition; without, the date of birth decides.
      // (Buttons also call this with their click event, which is ignored.)
      openForm: (category) => setView(category === 'senior' || category === 'junior' ? `form:${category}` : 'form'),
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
          <ApplyDialog view={view} config={config} onClose={() => setView(null)} />
        </Suspense>
      )}
    </ApplyContext.Provider>
  )
}

export const useApply = () => useContext(ApplyContext)
