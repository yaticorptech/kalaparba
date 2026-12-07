import { useEffect, useRef, useState } from 'react'
import { FlaskConical, IndianRupee, LoaderCircle } from 'lucide-react'
import { form } from '../data/apply-form'
import { site } from '../data/site'
import { ApiError, api } from '../lib/api'
import { useLang } from '../lib/lang'
import { payWithRazorpay } from './razorpay'
import { Notice, PRIMARY, SECONDARY, rupees } from './ui'

/**
 * Collects the fee for a saved application. `autoStart` opens the payment
 * window straight away (used right after the form is submitted). `compact`
 * leaves out the reference card, for screens that already show it.
 */
export default function PayPanel({ application, token, autoStart = false, compact = false, onPaid }) {
  const { t } = useLang()
  const [busy, setBusy] = useState(null) // 'opening' | 'confirming'
  const [error, setError] = useState(null)
  const [testing, setTesting] = useState(false)
  const started = useRef(false)
  const { ref } = application
  const fee = rupees(application.payment.amount)

  const fail = (problem) => {
    if (problem instanceof ApiError && problem.code === 'already_paid') return onPaid(problem.body.application)
    if (problem?.message === 'dismissed') return setError(t(form.pay.notCompleted)(site.phoneDisplay))
    if (problem?.message === 'checkout_unavailable') return setError(t(form.pay.checkoutUnavailable))
    if (problem instanceof ApiError && problem.status === 0) return setError(t(form.errors.network))
    if (problem instanceof ApiError && problem.code === 'rate_limited') return setError(t(form.errors.rateLimited))
    setError(t(form.errors.server))
  }

  const pay = async () => {
    setError(null)
    setBusy('opening')
    try {
      const order = await api(`/applications/${ref}/order`, { method: 'POST', token })
      if (order.mode === 'test') {
        setTesting(true)
        return
      }
      const receipt = await payWithRazorpay(order, { name: 'Kala Parba 2027', description: `${t(form.pay.description)} · ${ref}` })
      setBusy('confirming')
      try {
        onPaid(await api(`/applications/${ref}/verify`, { method: 'POST', token, body: receipt }))
      } catch {
        // The money may have gone through even though this call failed; Razorpay
        // also tells the server directly, so look before reporting a problem.
        const latest = await api(`/applications/${ref}`, { token })
        if (latest.payment.status === 'paid') onPaid(latest)
        else setError(t(form.pay.notCompleted)(site.phoneDisplay))
      }
    } catch (problem) {
      fail(problem)
    } finally {
      setBusy(null)
    }
  }

  const testPay = async () => {
    setBusy('confirming')
    try {
      onPaid(await api(`/applications/${ref}/test-pay`, { method: 'POST', token }))
    } catch (problem) {
      setTesting(false)
      fail(problem)
    } finally {
      setBusy(null)
    }
  }

  useEffect(() => {
    if (!autoStart || started.current) return
    started.current = true
    pay()
    // Runs once, when the panel first appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="space-y-5">
      {!compact && (
        <div className="pane rounded-3xl bg-white p-5 sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/60">{t(form.done.reference)}</p>
          <p className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{ref}</p>
          <p className="mt-4 text-lg font-medium">{t(form.pay.pending)}</p>
        </div>
      )}

      {error && <Notice>{error}</Notice>}

      {testing ? (
        <div className="rounded-3xl border-[2.5px] border-dashed border-ink bg-mint p-5 sm:p-7">
          <p className="inline-flex items-center gap-2 rounded-full bg-ink px-3 py-1 text-sm font-bold uppercase tracking-wide text-white">
            <FlaskConical aria-hidden="true" className="size-4" />
            {t(form.pay.test.badge)}
          </p>
          <p className="mt-3 text-lg font-medium">{t(form.pay.test.body)}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={testPay} disabled={Boolean(busy)} className={PRIMARY}>
              {t(form.pay.test.succeed)}
            </button>
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() => {
                setTesting(false)
                setError(t(form.pay.notCompleted)(site.phoneDisplay))
              }}
              className={SECONDARY}
            >
              {t(form.pay.test.cancel)}
            </button>
          </div>
        </div>
      ) : (
        <>
          <button type="button" onClick={pay} disabled={Boolean(busy)} className={`${PRIMARY} w-full sm:w-auto`}>
            {busy ? <LoaderCircle aria-hidden="true" className="size-5 animate-spin" /> : <IndianRupee aria-hidden="true" className="size-5" />}
            {busy ? t(form.progress[busy]) : t(form.pay.payNow)(fee)}
          </button>
          {!compact && <p className="text-ink/70">{t(form.pay.later)}</p>}
        </>
      )}
    </div>
  )
}
