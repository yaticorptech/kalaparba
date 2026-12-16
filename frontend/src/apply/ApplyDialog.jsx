// The full-screen application window: the three-step form, the payment step,
// the confirmation, and the "check your status" screen. The Mehendi competition's
// registration and a stall booking (one screen, then the fee), the Rangoli competition's
// (one screen, free) and the record event's free registration open in it too.
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ArrowRight, Check, Copy, FilePlus, LoaderCircle, Phone, Search, X } from 'lucide-react'
import { BrushPot, Splat } from '../components/ArtKit'
import DriveImage from '../components/DriveImage'
import RecordFlow from '../record/RecordFlow'
import { recordForm } from '../data/record-form'
import Stamp from '../components/Stamp'
import { apply as applyCopy } from '../data/content'
import { form } from '../data/apply-form'
import { mehendi } from '../data/mehendi'
import { rangoli } from '../data/rangoli'
import { stall } from '../data/stall'
import { assets, site } from '../data/site'
import { ApiError, api, submitApplication } from '../lib/api'
import { useLang } from '../lib/lang'
import { useApply } from './ApplyProvider'
import { AboutStep, EMPTY_ABOUT, ReviewStep, WorksStep, categoryOf, checkAbout, checkWorks, emptyWork, worksToSend } from './FormSteps'
import Certificate from './CertificatePanel'
import CompetitionForm from './CompetitionForm'
import PayPanel from './PayPanel'
import { prepareImage } from './image'
import { Field, INPUT, Notice, PRIMARY, SECONDARY, rupees, tenDigits } from './ui'

const SAVED_KEY = 'kalaparba-application' // { ref, token } of an application sent from this browser whose payment did not finish
const DRAFT_KEY = 'kalaparba-apply-draft' // what has been typed so far (not the photographs)
const MAX_UPLOAD = 10 * 1024 * 1024
// What is registered for at the venue, by its category on the server: each has wording of its own.
const EVENTS = { mehendi, rangoli, stall }
// Those with a fee. `saved` is where this browser keeps { ref, token } of a registration it sent
// whose fee is still to be paid; `fee` reads the fee from what the server said.
const PAID_EVENTS = {
  mehendi: { event: mehendi, saved: 'kalaparba-mehendi', fee: (config) => config.mehendiFee ?? site.mehendiFee },
  stall: { event: stall, saved: 'kalaparba-stall', fee: (config) => config.stallFee ?? site.stallFee },
}

const store = {
  read(storage, key) {
    try {
      return JSON.parse(storage.getItem(key))
    } catch {
      return null
    }
  },
  write(storage, key, value) {
    try {
      if (value === null) storage.removeItem(key)
      else storage.setItem(key, JSON.stringify(value))
    } catch {
      // Private browsing: carry on without remembering.
    }
  },
}

/**
 * The window frame: the side panel (wide screens), title bar, optional step
 * markers, scrolling body and optional button bar. `summary` goes in the side
 * panel and `chip` beside the step line on a phone.
 */
function Shell({ title, step, summary, chip, onRequestClose, footer, bodyRef, children }) {
  const { t } = useLang()
  const frame = useRef(null)

  useEffect(() => {
    const opener = document.activeElement
    const root = document.getElementById('root')
    const { overflow } = document.documentElement.style
    document.documentElement.style.overflow = 'hidden'
    root.inert = true // the page behind cannot be reached while the window is open
    frame.current?.focus()
    return () => {
      document.documentElement.style.overflow = overflow
      root.inert = false
      opener?.focus?.()
    }
  }, [])

  const stepped = step !== undefined
  const stepLabel = stepped ? t(form.stepOf)(step + 1, form.steps.length) : ''

  return createPortal(
    <div
      ref={frame}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
      onKeyDown={(e) => e.key === 'Escape' && onRequestClose()}
      className="fixed inset-0 z-[80] flex bg-canvas text-ink focus:outline-none"
    >
      {/* Wide screens: a dark panel beside the form with the steps, the entry so far and who to call. */}
      <aside className="grain relative hidden w-[21rem] shrink-0 flex-col overflow-y-auto overflow-x-hidden bg-ink px-7 py-8 text-white lg:flex xl:w-[24rem] xl:px-9">
        <div aria-hidden="true" className="lattice absolute inset-0" />
        <Splat shape={1} className="absolute -bottom-16 -right-16 w-60 text-azure/30" />

        <div className="relative flex items-center gap-3.5">
          <DriveImage id={assets.emblem} alt="" transparent eager className="size-14 shrink-0" />
          <p>
            <span className="block font-display text-2xl font-extrabold leading-tight tracking-tight">
              Kala Parba <span className="text-sun">2027</span>
            </span>
            <span className="font-semibold text-white/65">{title}</span>
          </p>
        </div>

        {stepped && (
          <ol aria-label={stepLabel} className="relative mt-10">
            {form.steps.map((entry, i) => (
              <li key={entry.en} aria-current={i === step ? 'step' : undefined} className="relative flex items-center gap-4 pb-6 last:pb-0">
                {i < form.steps.length - 1 && <span aria-hidden="true" className={`absolute left-[1.3rem] top-11 h-[calc(100%-2.75rem)] w-0.5 ${i < step ? 'bg-leaf' : 'bg-white/20'}`} />}
                <span
                  className={`grid size-11 shrink-0 place-items-center rounded-full border-[2.5px] font-display text-lg font-extrabold ${
                    i === step ? 'border-sun bg-sun text-ink' : i < step ? 'border-leaf bg-leaf text-ink' : 'border-white/30 text-white/55'
                  }`}
                >
                  {i < step ? <Check aria-hidden="true" className="size-5" /> : i + 1}
                </span>
                <span className={i === step ? 'font-display text-xl font-extrabold' : `text-lg font-semibold ${i < step ? 'text-white/85' : 'text-white/50'}`}>{t(entry)}</span>
              </li>
            ))}
          </ol>
        )}

        {summary && <div className="relative mt-9">{summary}</div>}

        <div className="relative mt-auto flex items-end justify-between gap-4 pt-10">
          <a href={`tel:+91${site.phone}`} className="group min-w-0">
            <span className="block text-sm font-semibold text-white/60">{t(form.summary.help)}</span>
            <span className="mt-1 inline-flex items-center gap-2.5 font-display text-2xl font-extrabold tracking-tight group-hover:text-sun">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sun text-ink">
                <Phone aria-hidden="true" className="size-4.5" />
              </span>
              {site.phoneDisplay}
            </span>
          </a>
          <BrushPot className="w-[4.5rem] shrink-0" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b-[2.5px] border-ink bg-ink px-4 py-3 text-white sm:px-6 lg:bg-white lg:px-10 lg:text-ink">
          <span aria-hidden="true" className="tile bg-sun" />
          <p className="min-w-0 flex-1 truncate font-display text-lg font-extrabold lg:hidden">
            {title} <span className="font-semibold text-white/60">· Kala Parba 2027</span>
          </p>
          <p className="hidden min-w-0 flex-1 items-baseline gap-3 lg:flex">
            {stepped && <span className="shrink-0 text-xs font-bold uppercase tracking-[0.14em] text-ink/55">{stepLabel}</span>}
            <span className="truncate font-display text-xl font-extrabold">{stepped ? t(form.steps[step]) : title}</span>
          </p>
          <button
            type="button"
            onClick={onRequestClose}
            aria-label={t(form.close)}
            className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-white/30 hover:bg-white hover:text-ink lg:border-ink lg:hover:bg-ink lg:hover:text-white"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </header>

        {/* Phones and tablets: where you are, as one line and a bar. */}
        {stepped && (
          <div className="border-b-[2.5px] border-ink bg-white px-4 py-2.5 sm:px-6 lg:hidden">
            <div className="flex items-center justify-between gap-3">
              <p className="min-w-0 truncate text-sm font-bold">
                <span className="text-ink/55">{stepLabel} ·</span> {t(form.steps[step])}
              </p>
              {chip}
            </div>
            <ol aria-label={stepLabel} className="mt-2 flex gap-1.5">
              {form.steps.map((entry, i) => (
                <li key={entry.en} aria-current={i === step ? 'step' : undefined} className={`h-2.5 flex-1 rounded-full border-2 border-ink ${i < step ? 'bg-leaf' : i === step ? 'bg-sun' : 'bg-white'}`}>
                  <span className="sr-only">{t(entry)}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        <div ref={bodyRef} className="dots flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">{children}</div>
        </div>

        {footer && (
          <footer className="border-t-[2.5px] border-ink bg-white py-3">
            <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 pb-1.5 sm:px-6">{footer}</div>
          </footer>
        )}
      </div>
    </div>,
    document.body,
  )
}

/** The entry as it stands: category and fee once the date of birth is in, and the last date. */
function EntrySummary({ category, fees }) {
  const { t } = useLang()
  const rows = [
    [t(form.category.label), category && t(form.category[category]), ''],
    [t(form.review.fee), category && rupees(fees[category]), 'text-sun'],
    [t(applyCopy.deadlineLabel), t(applyCopy.deadline), ''],
  ]
  return (
    <div className="rounded-3xl border-2 border-white/20 bg-white/[0.07] p-5">
      <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-white/55">{t(form.summary.title)}</h3>
      <dl className="mt-3.5 space-y-3.5">
        {rows.map(([label, value, colour]) => (
          <div key={label}>
            <dt className="text-sm font-semibold text-white/60">{label}</dt>
            <dd className={value ? `font-display text-xl font-extrabold ${colour}` : 'text-sm text-white/45'}>{value || t(form.summary.pending)}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Unavailable() {
  const { t } = useLang()
  return (
    <div className="space-y-5">
      <Notice tone="info">{t(form.errors.unavailable)(site.phoneDisplay)}</Notice>
      <a href={`tel:+91${site.phone}`} className={PRIMARY}>
        <Phone aria-hidden="true" className="size-5" />
        {site.phoneDisplay}
      </a>
    </div>
  )
}

const Loading = () => (
  <div className="grid place-items-center py-24">
    <LoaderCircle aria-hidden="true" className="size-10 animate-spin" />
  </div>
)

/** The receipt shown once an application is in (and paid, where a fee applies). */
function Done({ application, onClose }) {
  const { t } = useLang()
  const [copied, setCopied] = useState(false)
  const { payment } = application
  // A Mehendi or Rangoli registration, or a stall booking, is worded as one, has no jury stage to describe, and no e-certificate.
  const event = EVENTS[application.category]
  const words = event ? { ...form.done, ...event.done } : form.done
  const next = event ? event.done.steps : application.category === 'junior' ? [form.done.juniorNext, form.done.juniorVideo] : applyCopy.categories.senior.steps.slice(1)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(application.ref)
      setCopied(true)
    } catch {
      // No clipboard access; the reference is on screen to write down.
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-5">
        <Stamp text="KALA PARBA 2027 ✦ ಕಲಾಪರ್ಬ ✦ KALA PARBA 2027 ✦ ಕಲಾಪರ್ಬ ✦" disc="#1fbf75" ink="#0e0b26" centre={`bg-white text-ink ${event ? 'text-[0.65rem]' : 'text-xs'}`} className="w-28 shrink-0 sm:w-32">
          {t(words.stamp)}
        </Stamp>
        <div>
          <h3 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{t(words.heading)}</h3>
          <p className="mt-1 text-lg font-medium">{t(form.done.thanks)(application.name)}</p>
        </div>
      </div>

      <div className="pane rounded-3xl bg-white p-5 sm:p-7" style={{ '--pane-shadow': 'var(--color-leaf)' }}>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/60">{t(words.reference)}</p>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <p className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{application.ref}</p>
          <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1.5 text-sm font-bold hover:bg-ink hover:text-white">
            {copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
            <span aria-live="polite">{t(copied ? form.done.copied : form.done.copy)}</span>
          </button>
        </div>
        <p className="mt-3 text-ink/75">{t(words.keep)}</p>

        <div className="mt-5 border-t-2 border-dashed border-ink/30 pt-4 font-semibold">
          {payment.status === 'paid' && payment.mode === 'test' && <p>{t(form.done.testPaid)}</p>}
          {/* A free competition: nothing was paid, and the receipt says so. */}
          {payment.mode === 'free' && <p className="font-display text-xl font-extrabold">{t(rangoli.done.free)}</p>}
          {payment.status === 'paid' && !['test', 'free'].includes(payment.mode) && (
            <>
              <p className="font-display text-xl font-extrabold">{t(form.done.paid)(rupees(payment.amount))}</p>
              {payment.mode === 'razorpay' && (
                <p className="mt-0.5 break-all text-sm text-ink/70">
                  {t(form.done.paymentId)}: {payment.paymentId}
                </p>
              )}
            </>
          )}
        </div>
      </div>

      {/* The participation e-certificate is theirs the moment the fee is paid. */}
      {payment.status === 'paid' && !event && <Certificate application={application} />}

      <div>
        <h4 className="font-display text-xl font-extrabold">{t(form.done.next)}</h4>
        <ol className="mt-3 space-y-3">
          {next.map((entry, i) => (
            <li key={entry.en} className="flex gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink font-display font-extrabold text-sun">{i + 1}</span>
              <p className="pt-0.5 text-lg font-medium">{t(entry)}</p>
            </li>
          ))}
        </ol>
      </div>

      <button type="button" onClick={onClose} className={PRIMARY}>
        {t(form.done.finish)}
      </button>
    </div>
  )
}

function useFormFlow({ fees, chosen, onClose, registerGuard }) {
  const { lang, t } = useLang()
  const draft = useRef(store.read(sessionStorage, DRAFT_KEY)).current
  // Only the answers the form still asks for are taken from a saved draft.
  const [about, setAbout] = useState(() => Object.fromEntries(Object.keys(EMPTY_ABOUT).map((key) => [key, draft?.about?.[key] ?? EMPTY_ABOUT[key]])))
  const [works, setWorks] = useState(() => [0, 1, 2].map((i) => ({ ...emptyWork(), ...draft?.works?.[i] })))
  const [agree, setAgree] = useState(false)
  // The button that opened the form may have chosen the competition; otherwise the date of birth
  // decides it. The category decides the fee.
  const { openForm } = useApply()
  const category = chosen ?? categoryOf(about.dob) ?? 'senior'
  const fee = fees[category]
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState({})
  const [problem, setProblem] = useState(null)
  const [busy, setBusy] = useState(null)
  // checking: is an earlier application still waiting for its fee?  form → pay → done
  const [flow, setFlow] = useState({ phase: 'checking' })
  const body = useRef(null)
  const worksRef = useRef(works)
  worksRef.current = works

  // A payment from this browser that did not finish: if the money did arrive (the bank was slow,
  // or the page was closed too soon) show the receipt; if not, ask for the fee again.
  useEffect(() => {
    const saved = store.read(localStorage, SAVED_KEY)
    if (!saved?.ref || !saved?.token) return setFlow({ phase: 'form' })
    let cancelled = false
    api(`/applications/${saved.ref}`, { token: saved.token }).then(
      (application) => {
        if (cancelled) return
        if (application.payment.status === 'pending') return setFlow({ phase: 'pay', application, token: saved.token, resumed: true })
        store.write(localStorage, SAVED_KEY, null)
        setFlow(application.payment.status === 'paid' ? { phase: 'done', application } : { phase: 'form' })
      },
      () => !cancelled && setFlow({ phase: 'form' }),
    )
    return () => {
      cancelled = true
    }
  }, [])

  // Remember what has been typed, so closing the window by accident costs only the photographs.
  useEffect(() => {
    store.write(sessionStorage, DRAFT_KEY, { about, works: works.map(({ title, medium, size }) => ({ title, medium, size })) })
  }, [about, works])

  useEffect(() => () => worksRef.current.forEach((work) => work.preview && URL.revokeObjectURL(work.preview)), [])

  // Closing asks first only while there are photographs that would be lost.
  useEffect(() => {
    registerGuard(() => flow.phase !== 'form' || !works.some((work) => work.file) || window.confirm(t(form.leave)))
  })

  // After a step change, or a failed check, put the reader where they need to be.
  const settle = useRef(null)
  useEffect(() => {
    if (!settle.current) return
    const target = settle.current === 'error' ? body.current?.querySelector('[aria-invalid="true"]') : body.current?.querySelector('[data-step-heading]')
    settle.current = null
    if (!target) return
    target.scrollIntoView({ block: 'center' })
    target.focus({ preventScroll: true })
  })

  const set = (key, value) => {
    setAbout((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }
  const setWork = (i, patch) => {
    setWorks((prev) => prev.map((work, at) => (at === i ? { ...work, ...patch } : work)))
    setErrors((prev) => ({ ...prev, ...Object.fromEntries(Object.keys(patch).map((key) => [`${key}${i + 1}`, undefined])) }))
  }
  const pickPhoto = (i, file) => {
    if (!file) return
    const key = `photo${i + 1}`
    if (!file.type.startsWith('image/')) return setErrors((prev) => ({ ...prev, [key]: 'notImage' }))
    if (works[i].preview) URL.revokeObjectURL(works[i].preview)
    setWorks((prev) => prev.map((work, at) => (at === i ? { ...work, file, preview: URL.createObjectURL(file) } : work)))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }
  const removePhoto = (i) => {
    if (works[i].preview) URL.revokeObjectURL(works[i].preview)
    setWorks((prev) => prev.map((work, at) => (at === i ? { ...work, file: null, preview: '' } : work)))
    setErrors((prev) => ({ ...prev, [`photo${i + 1}`]: undefined }))
  }

  const goTo = (next) => {
    setProblem(null)
    setStep(next)
    settle.current = 'step'
  }
  const showErrors = (found, atStep = step) => {
    setErrors(found)
    setProblem(t(form.fixErrors))
    setStep(atStep)
    settle.current = 'error'
  }
  const advance = () => {
    const found = step === 0 ? checkAbout(about, chosen) : checkWorks(works, errors, category)
    if (Object.keys(found).length) return showErrors(found)
    setErrors({})
    goTo(step + 1)
  }

  /** Turns the server's answer to a rejected form into messages on the right step. */
  const serverErrors = (fields) => {
    const codes = { 'phone:invalid': 'phone', 'email:invalid': 'email', 'dob:invalid': 'dob', 'dob:under_age': 'underAge', 'agree:required': 'agree' }
    const found = {}
    for (const [key, reason] of Object.entries(fields)) {
      if (key.startsWith('photo')) found[key] = reason === 'not_an_image' ? 'notImage' : 'photo'
      else if (key.startsWith('medium') || key === 'state') found[key] = 'choose'
      else found[key] = codes[`${key}:${reason}`] ?? 'required'
    }
    const onWorks = Object.keys(found).some((key) => /\d$/.test(key))
    const onAbout = Object.keys(found).some((key) => key in EMPTY_ABOUT)
    showErrors(found, onAbout ? 0 : onWorks ? 1 : 2)
  }

  const submit = async () => {
    if (!agree) return showErrors({ agree: 'agree' })
    setProblem(null)
    setErrors({})
    setBusy(t(form.progress.preparing))
    try {
      const data = new FormData()
      for (const [key, value] of Object.entries({ ...about, lang, agree: 'yes' })) data.set(key, value)
      // A junior sends one painting; a senior sends one, two or three.
      for (const { work, n } of worksToSend(works, category)) {
        const photo = await prepareImage(work.file)
        if (photo.size > MAX_UPLOAD) {
          setBusy(null)
          return showErrors({ [`photo${n}`]: 'tooLarge' }, 1)
        }
        data.set(`photo${n}`, photo, photo.name)
        data.set(`title${n}`, work.title)
        data.set(`medium${n}`, work.medium)
        data.set(`size${n}`, work.size)
      }

      setBusy(t(form.progress.sending)(0))
      const { token, ...application } = await submitApplication(data, (sent) => setBusy(t(form.progress.sending)(Math.round(sent * 100))))
      store.write(sessionStorage, DRAFT_KEY, null)
      if (application.payment.status === 'pending') {
        store.write(localStorage, SAVED_KEY, { ref: application.ref, token })
        setFlow({ phase: 'pay', application, token })
      } else {
        setFlow({ phase: 'done', application })
      }
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 'validation') serverErrors(failure.body.fields ?? {})
      else if (failure instanceof ApiError && failure.code === 'file_too_large') showErrors({}, 1)
      else {
        const known = { closed: 'closed', duplicate: 'duplicate', rate_limited: 'rateLimited' }
        const key = failure instanceof ApiError ? (failure.status === 0 ? 'network' : (known[failure.code] ?? 'server')) : 'server'
        setProblem(t(form.errors[key]))
      }
    } finally {
      setBusy(null)
    }
  }

  const paid = (application) => {
    store.write(localStorage, SAVED_KEY, null)
    setFlow({ phase: 'done', application })
  }

  // Leaves an unpaid application from an earlier visit as it is (it does not count until its fee is
  // paid) and opens an empty form: for another artist on the same device, or to begin again.
  const startAgain = () => {
    store.write(localStorage, SAVED_KEY, null)
    store.write(sessionStorage, DRAFT_KEY, null)
    worksRef.current.forEach((work) => work.preview && URL.revokeObjectURL(work.preview))
    setAbout({ ...EMPTY_ABOUT })
    setWorks([0, 1, 2].map(() => emptyWork()))
    setAgree(false)
    setErrors({})
    setProblem(null)
    setStep(0)
    setFlow({ phase: 'form' })
  }

  if (flow.phase === 'checking') return { content: <Loading /> }
  if (flow.phase === 'done') return { content: <Done application={flow.application} onClose={onClose} /> }
  if (flow.phase === 'pay') {
    return {
      content: (
        <div className="space-y-6">
          <div>
            <h3 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{t(form.pay.heading)}</h3>
            {flow.resumed && <p className="mt-2 text-lg font-medium">{t(form.pay.resumed)(flow.application.name)}</p>}
          </div>
          <PayPanel application={flow.application} token={flow.token} autoStart={!flow.resumed} onPaid={paid} />
          {/* Opened again later: the fee can still be paid, but nobody is held to the earlier form. */}
          {flow.resumed && (
            <div className="border-t-2 border-dashed border-ink/30 pt-6">
              <h4 className="font-display text-xl font-extrabold">{t(form.pay.freshHeading)}</h4>
              <p className="mt-1 text-ink/75">{t(form.pay.freshBody)}</p>
              <button type="button" onClick={startAgain} className={`${SECONDARY} mt-4 w-full sm:w-auto`}>
                <FilePlus aria-hidden="true" className="size-5" />
                {t(form.pay.fresh)}
              </button>
            </div>
          )}
        </div>
      ),
    }
  }

  const last = step === form.steps.length - 1
  // "Check the answers marked in red" goes away once nothing is marked any more.
  const showProblem = problem && (problem !== t(form.fixErrors) || Object.values(errors).some(Boolean))
  return {
    step,
    category: chosen ?? categoryOf(about.dob), // null until the date of birth settles it, unless a button chose it
    bodyRef: body,
    content: (
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          if (!busy) (last ? submit : advance)()
        }}
        id="apply-form"
        className="space-y-6"
      >
        {showProblem && <Notice>{problem}</Notice>}
        {step === 0 && (
          <AboutStep
            values={about}
            set={set}
            errors={errors}
            fees={fees}
            chosen={chosen}
            onSwitch={(next) => {
              setErrors((prev) => ({ ...prev, dob: undefined }))
              openForm(next)
            }}
          />
        )}
        {step === 1 && <WorksStep works={works} setWork={setWork} pickPhoto={pickPhoto} removePhoto={removePhoto} errors={errors} category={category} />}
        {step === 2 && (
          <ReviewStep
            values={about}
            works={works}
            agree={agree}
            setAgree={(value) => {
              setAgree(value)
              setErrors((prev) => ({ ...prev, agree: undefined }))
            }}
            errors={errors}
            goTo={goTo}
            category={category}
            fee={fee}
          />
        )}
      </form>
    ),
    footer: (
      <>
        {step === 0 ? (
          <button type="button" onClick={onClose} disabled={Boolean(busy)} className={SECONDARY}>
            {t(form.close)}
          </button>
        ) : (
          <button type="button" onClick={() => goTo(step - 1)} disabled={Boolean(busy)} className={`${SECONDARY} shrink-0`}>
            <ArrowLeft aria-hidden="true" className="size-4" />
            {/* On the narrowest phones only the arrow shows, so the pay button keeps to one line. */}
            <span className="max-[24rem]:sr-only">{t(form.back)}</span>
          </button>
        )}
        <button type="submit" form="apply-form" disabled={Boolean(busy)} className={`${PRIMARY} min-w-0 whitespace-nowrap max-[24rem]:px-5`}>
          {busy ? (
            <>
              <LoaderCircle aria-hidden="true" className="size-5 shrink-0 animate-spin" />
              <span aria-live="polite" className="truncate">
                {busy}
              </span>
            </>
          ) : last ? (
            t(form.review.submitPay)(rupees(fee))
          ) : (
            <>
              {t(form.next)}
              <ArrowRight aria-hidden="true" className="size-4" />
            </>
          )}
        </button>
      </>
    ),
  }
}

function StatusFlow() {
  const { lang, t } = useLang()
  const s = form.status
  const [ref, setRef] = useState('')
  const [phone, setPhone] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState(null)
  const [found, setFound] = useState(null)

  const look = async (e) => {
    e.preventDefault()
    setProblem(null)
    setBusy(true)
    try {
      setFound(await api('/status', { method: 'POST', body: { ref: ref.trim(), phone } }))
    } catch (failure) {
      const key = failure.status === 0 ? 'network' : failure.code === 'rate_limited' ? 'rateLimited' : failure.status === 404 ? null : 'server'
      setProblem(key ? t(form.errors[key]) : t(s.notFound))
    } finally {
      setBusy(false)
    }
  }

  if (found) {
    const application = found
    const event = EVENTS[application.category]
    const submitted = new Date(application.submittedAt).toLocaleDateString(lang === 'kn' ? 'kn-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    const tone = { submitted: 'bg-sun', selected: 'bg-leaf', not_selected: 'bg-white' }[application.status]
    return (
      <div className="space-y-6">
        <div className="pane rounded-3xl bg-white p-5 sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/60">{t(form.done.reference)}</p>
          <p className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{application.ref}</p>
          <p className="mt-1 text-lg font-semibold">{application.name}</p>
          <dl className="mt-5 space-y-4 border-t-2 border-dashed border-ink/30 pt-4">
            <div>
              <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/55">{t(s.submitted)}</dt>
              <dd className="font-semibold">{submitted}</dd>
            </div>
            {/* The art competition has a jury's decision to report; the Mehendi and Rangoli competitions only that the artist is in, a stall that it is booked. */}
            {event ? (
              <div>
                <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/55">{t(event.status.label)}</dt>
                <dd className="mt-1 inline-block rounded-2xl border-2 border-ink bg-leaf px-3.5 py-2 font-display text-lg font-bold">{t(event.status.registered)}</dd>
              </div>
            ) : (
              <div>
                <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/55">{t(s.decision)}</dt>
                <dd className={`mt-1 inline-block rounded-2xl border-2 border-ink px-3.5 py-2 font-display text-lg font-bold ${tone}`}>{t(s.states[application.status])}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/55">{t(s.payment)}</dt>
              <dd className="font-semibold">
                {application.payment.mode === 'free' ? t(rangoli.status.free) : `${rupees(application.payment.amount)} · ${t(s.payments[application.payment.status])}`}
              </dd>
            </div>
          </dl>
        </div>

        {application.payment.status === 'paid' && !event && <Certificate application={application} />}

        <button type="button" onClick={() => setFound(null)} className={SECONDARY}>
          {t(s.another)}
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={look} className="space-y-6">
      <header>
        <h3 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{t(s.title)}</h3>
        <p className="mt-2 text-lg text-ink/75">{t(s.intro)}</p>
      </header>
      {problem && <Notice>{problem}</Notice>}
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label={t(s.ref)}>
          {(control) => (
            <input {...control} required value={ref} onChange={(e) => setRef(e.target.value.toUpperCase())} placeholder="KP27-XXXXXX" maxLength={20} autoCapitalize="characters" autoComplete="off" spellCheck={false} className={`${INPUT} font-display font-bold tracking-wide`} />
          )}
        </Field>
        <Field label={t(form.fields.phone.label)}>
          {(control) => <input {...control} required type="tel" inputMode="numeric" autoComplete="tel-national" pattern="[0-9]{10}" value={phone} onChange={(e) => setPhone(tenDigits(e.target.value))} className={INPUT} />}
        </Field>
      </div>
      <button type="submit" disabled={busy} className={PRIMARY}>
        {busy ? <LoaderCircle aria-hidden="true" className="size-5 animate-spin" /> : <Search aria-hidden="true" className="size-5" />}
        {t(s.check)}
      </button>
    </form>
  )
}

/** The form runs as a hook so the frame around it can show its step markers and buttons. */
function FormWindow({ fees, chosen, onClose }) {
  const { t } = useLang()
  const guard = useRef(() => true)
  const requestClose = () => guard.current() && onClose()
  const view = useFormFlow({ fees, chosen, onClose: requestClose, registerGuard: (check) => (guard.current = check) })
  return (
    <Shell
      title={t(form.title)}
      step={view.step}
      summary={view.step !== undefined && <EntrySummary category={view.category} fees={fees} />}
      chip={
        view.category && (
          <span className="shrink-0 rounded-full border-2 border-ink bg-sun px-2.5 py-0.5 text-xs font-bold">
            {t(form.category[view.category])} · {rupees(fees[view.category])}
          </span>
        )
      }
      bodyRef={view.bodyRef}
      footer={view.footer}
      onRequestClose={requestClose}
    >
      {view.content}
    </Shell>
  )
}

/**
 * A registration with a fee (the Mehendi competition, a stall): the form, then the fee, then the receipt.
 * A registration from this browser whose fee was not paid is picked up again, as an art entry is.
 * `event` is its wording, `category` its name on the server, `saved` where this browser remembers it.
 */
function PaidEventWindow({ event, category, saved: savedKey, fee, onClose }) {
  const { t } = useLang()
  // checking: is an earlier registration still waiting for its fee?  form → pay → done
  const [flow, setFlow] = useState({ phase: 'checking' })

  useEffect(() => {
    const saved = store.read(localStorage, savedKey)
    if (!saved?.ref || !saved?.token) return setFlow({ phase: 'form' })
    let cancelled = false
    api(`/applications/${saved.ref}`, { token: saved.token }).then(
      (application) => {
        if (cancelled) return
        if (application.payment.status === 'pending') return setFlow({ phase: 'pay', application, token: saved.token, resumed: true })
        store.write(localStorage, savedKey, null)
        setFlow(application.payment.status === 'paid' ? { phase: 'done', application } : { phase: 'form' })
      },
      () => !cancelled && setFlow({ phase: 'form' }),
    )
    return () => {
      cancelled = true
    }
  }, [savedKey])

  const registered = ({ token, ...application }) => {
    if (application.payment.status !== 'pending') return setFlow({ phase: 'done', application })
    store.write(localStorage, savedKey, { ref: application.ref, token })
    setFlow({ phase: 'pay', application, token })
  }
  const paid = (application) => {
    store.write(localStorage, savedKey, null)
    setFlow({ phase: 'done', application })
  }
  // Leaves an unpaid registration as it is (it does not count until its fee is paid) and opens an empty form.
  const startAgain = () => {
    store.write(localStorage, savedKey, null)
    setFlow({ phase: 'form' })
  }

  return (
    <Shell title={t(event.form.title)} onRequestClose={onClose}>
      {flow.phase === 'checking' && <Loading />}
      {flow.phase === 'form' && <CompetitionForm event={event} category={category} fee={fee} onRegistered={registered} />}
      {flow.phase === 'pay' && (
        <div className="space-y-6">
          <div>
            <h3 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{t(event.pay.heading)}</h3>
            {flow.resumed && <p className="mt-2 text-lg font-medium">{t(event.pay.resumed)(flow.application.name)}</p>}
          </div>
          <PayPanel application={flow.application} token={flow.token} autoStart={!flow.resumed} onPaid={paid} copy={event.pay} />
          {flow.resumed && (
            <div className="border-t-2 border-dashed border-ink/30 pt-6">
              <h4 className="font-display text-xl font-extrabold">{t(event.pay.freshHeading)}</h4>
              <p className="mt-1 text-ink/75">{t(event.pay.freshBody)}</p>
              <button type="button" onClick={startAgain} className={`${SECONDARY} mt-4 w-full sm:w-auto`}>
                <FilePlus aria-hidden="true" className="size-5" />
                {t(event.pay.fresh)}
              </button>
            </div>
          )}
        </div>
      )}
      {flow.phase === 'done' && <Done application={flow.application} onClose={onClose} />}
    </Shell>
  )
}

/** The Rangoli competition's registration: the form, then the receipt. It is free, so there is nothing in between. */
function RangoliWindow({ onClose }) {
  const { t } = useLang()
  const [application, setApplication] = useState(null)
  const body = useRef(null)
  // The receipt replaces a form that was scrolled to its last button: show it from the top.
  useEffect(() => {
    if (application) body.current?.scrollTo(0, 0)
  }, [application])

  return (
    <Shell title={t(rangoli.form.title)} bodyRef={body} onRequestClose={onClose}>
      {application ? <Done application={application} onClose={onClose} /> : <CompetitionForm event={rangoli} category="rangoli" fee={0} onRegistered={({ token, ...saved }) => setApplication(saved)} />}
    </Shell>
  )
}

export default function ApplyDialog({ view, config, onClose }) {
  const { t } = useLang()
  // The record event has its own, free registration: view is 'record' or 'record:<who>'.
  if (view.startsWith('record')) {
    return (
      <Shell title={t(recordForm.title)} onRequestClose={onClose}>
        {config === null ? <Loading /> : config?.record?.open ? <RecordFlow kind={view.split(':')[1]} onClose={onClose} /> : <Notice tone="info">{t(config ? recordForm.closedNote : recordForm.callNote)}</Notice>}
      </Shell>
    )
  }
  // The Rangoli competition is free, so its form ('form:rangoli') does not wait for payments to be switched on.
  if (view === 'form:rangoli') {
    if (config?.rangoli?.open) return <RangoliWindow onClose={onClose} />
    return (
      <Shell title={t(rangoli.form.title)} onRequestClose={onClose}>
        {config === null ? <Loading /> : config?.rangoli ? <Notice tone="info">{t(rangoli.closed)}</Notice> : <Unavailable />}
      </Shell>
    )
  }
  // The Mehendi competition and a stall are registered for on a form of their own: 'form:mehendi', 'form:stall'.
  const category = view.startsWith('form:') ? view.slice(5) : null
  const paid = Object.hasOwn(PAID_EVENTS, category) ? PAID_EVENTS[category] : null
  // The Mehendi competition stays open until its own last date, after the art competition has closed.
  const paidOpen = category === 'mehendi' ? (config?.mehendi?.open ?? config?.open) : config?.open
  if (paid && paidOpen) return <PaidEventWindow key={category} event={paid.event} category={category} saved={paid.saved} fee={paid.fee(config)} onClose={onClose} />
  // 'form' lets the date of birth pick the competition; 'form:senior' and 'form:junior' open it for that one.
  if (view.startsWith('form') && config?.open) return <FormWindow fees={{ senior: config.fee, junior: config.juniorFee ?? config.fee }} chosen={view.split(':')[1]} onClose={onClose} />
  return (
    <Shell title={t(view === 'status' ? form.status.title : paid ? paid.event.form.title : form.title)} onRequestClose={onClose}>
      {config === null ? <Loading /> : view === 'status' && config ? <StatusFlow /> : <Unavailable />}
    </Shell>
  )
}
