import { createContext, lazy, Suspense, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'

// The form is only downloaded when someone opens it.
const ApplyDialog = lazy(() => import('./ApplyDialog'))

const ApplyContext = createContext({ online: false, hasServer: false, openForm() {}, openStatus() {} })

// A link can open either window directly: /?apply=form or /?apply=status
const linkedView = () => {
  const wanted = new URLSearchParams(window.location.search).get('apply')
  return wanted === 'form' || wanted === 'status' ? wanted : null
}

/**
 * Asks the application server whether artists can apply online, and owns the
 * application window. Any button can open it through `useApply()`.
 */
export function ApplyProvider({ children }) {
  const [config, setConfig] = useState(null) // null: still asking. false: no server answered.
  const [view, setView] = useState(linkedView) // 'form' | 'status' | null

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
      // Until the server answers, assume it will, so the buttons do not flash "call to apply" first.
      online: config === null || Boolean(config?.open),
      // The status check stays available after the deadline, as long as the server is there.
      hasServer: config === null || Boolean(config),
      openForm: () => setView('form'),
      openStatus: () => setView('status'),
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
