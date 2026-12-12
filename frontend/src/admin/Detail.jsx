// One application: its artworks (up to three), the artist, the fee and the decision.
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Check, ExternalLink, LoaderCircle, Mail, Phone } from 'lucide-react'
import { api, apiUrl } from '../lib/api'
import { Avatar, BTN_DARK, BTN_LIGHT, Badge, CARD, CATEGORY, INPUT, PAID_THROUGH, STATUS, VENUE_COMPETITIONS, capital, day, mediaLabel, paymentBadge, phoneLink, phoneText, rupees, when } from './shared'

/** An artwork photo. It needs the organiser's sign-in, so it is fetched and shown from memory. */
function Artwork({ token, reference, work }) {
  const [url, setUrl] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let made = null
    let cancelled = false
    fetch(apiUrl(`/admin/applications/${reference}/artworks/${work.position}`), { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => (response.ok ? response.blob() : Promise.reject(new Error('missing'))))
      .then((blob) => {
        if (cancelled) return
        made = URL.createObjectURL(blob)
        setUrl(made)
      })
      .catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
      if (made) URL.revokeObjectURL(made)
    }
  }, [token, reference, work.position])

  return (
    <figure className={`${CARD} overflow-hidden`}>
      <div className="relative grid aspect-[4/3] place-items-center bg-ink">
        {url ? (
          <a href={url} target="_blank" rel="noreferrer" title="Open full size" className="absolute inset-0">
            <img src={url} alt={`Artwork ${work.position}: ${work.title}`} className="size-full object-contain" />
          </a>
        ) : failed ? (
          <p className="px-4 text-center font-semibold text-white/80">The photo could not be loaded.</p>
        ) : (
          <LoaderCircle aria-label="Loading photo" className="size-7 animate-spin text-white/60" />
        )}
        <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 grid size-7 place-items-center rounded-full bg-sun text-sm font-bold text-ink">
          {work.position}
        </span>
      </div>
      <figcaption className="px-4 py-3">
        <p className="font-bold">{work.title}</p>
        <p className="text-sm text-ink/60">
          {[capital(work.medium), work.size].filter(Boolean).join(' · ')}
        </p>
      </figcaption>
    </figure>
  )
}

function Fact({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-bold uppercase tracking-[0.1em] text-ink/50">{label}</dt>
      <dd className="mt-0.5 break-words font-semibold">{children || '—'}</dd>
    </div>
  )
}

export default function Detail({ token, reference, backLabel, onBack, onChanged, onSignedOut }) {
  const [application, setApplication] = useState(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(null)
  const [message, setMessage] = useState(null)
  const [confirmPaid, setConfirmPaid] = useState(false)
  const heading = useRef(null)

  useEffect(() => {
    let cancelled = false
    api(`/admin/applications/${reference}`, { admin: token }).then(
      (found) => {
        if (cancelled) return
        setApplication(found)
        setNote(found.note ?? '')
        heading.current?.focus()
      },
      (problem) => {
        if (cancelled) return
        if (problem.status === 401) onSignedOut()
        else setMessage({ tone: 'error', text: problem.status === 404 ? 'There is no application with this reference.' : 'This application could not be loaded.' })
      },
    )
    return () => {
      cancelled = true
    }
  }, [token, reference, onSignedOut])

  const change = async (what, body, done) => {
    setBusy(what)
    setMessage(null)
    try {
      const updated = await api(`/admin/applications/${reference}`, { method: 'PATCH', admin: token, body })
      setApplication((current) => ({ ...current, ...updated }))
      setMessage({ tone: 'ok', text: done })
      onChanged()
    } catch (problem) {
      if (problem.status === 401) onSignedOut()
      else setMessage({ tone: 'error', text: 'That change was not saved. Try again.' })
    } finally {
      setBusy(null)
      setConfirmPaid(false)
    }
  }

  const back = (
    <button type="button" onClick={onBack} className={BTN_LIGHT}>
      <ArrowLeft aria-hidden="true" className="size-4" />
      {backLabel}
    </button>
  )

  if (!application) {
    return (
      <div className="space-y-5">
        {back}
        {message ? <p className="font-semibold">{message.text}</p> : <LoaderCircle aria-label="Loading" className="size-8 animate-spin text-ink/50" />}
      </div>
    )
  }

  const { payment } = application
  return (
    <div className="space-y-5">
      {back}

      <div className={`${CARD} flex flex-wrap items-center justify-between gap-4 p-5`}>
        <div className="flex min-w-0 items-center gap-4">
          <Avatar name={application.name} className="size-14 text-xl" />
          <div className="min-w-0">
            <p className="text-sm font-bold text-ink/55">{application.ref}</p>
            <h2 ref={heading} tabIndex={-1} className="truncate text-2xl font-bold tracking-tight focus:outline-none sm:text-3xl">
              {application.name}
            </h2>
            <p className="text-sm text-ink/60">
              {[application.city, application.state].filter(Boolean).join(', ')} · applied {when(application.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge kind={paymentBadge(payment)} />
          <Badge kind={STATUS[application.status]} />
        </div>
      </div>

      {message && (
        <p
          role={message.tone === 'error' ? 'alert' : 'status'}
          className={`rounded-xl px-4 py-3 font-semibold ${message.tone === 'error' ? 'bg-flame text-white' : 'bg-[#dcf5e8] text-[#0a6238]'}`}
        >
          {message.text}
        </p>
      )}

      {application.artworks.length > 0 && (
        <section aria-label="Artworks" className="grid gap-4 md:grid-cols-3">
          {application.artworks.map((work) => (
            <Artwork key={work.position} token={token} reference={application.ref} work={work} />
          ))}
        </section>
      )}

      {/* Where the photographs are kept once the server has moved them to Google Drive. */}
      {application.driveFolder && (
        <p className="text-sm font-semibold text-ink/65">
          <a href={application.driveFolder} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[#1b47a6] underline decoration-2 underline-offset-2">
            Open these photographs in Google Drive
            <ExternalLink aria-hidden="true" className="size-4" />
          </a>
          {application.artworks.some((work) => !work.inDrive) && ' (some are still on their way there)'}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <section className={`${CARD} self-start p-5 sm:p-6`}>
          <h3 className="text-base font-bold">{application.category === 'stall' ? 'The stall' : 'The artist'}</h3>
          <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {application.category === 'stall' && (
              <div className="sm:col-span-2">
                <Fact label="Stall or business name">{application.business}</Fact>
              </div>
            )}
            <Fact label="Phone">
              <a href={phoneLink(application)} className="inline-flex items-center gap-1.5 text-[#1b47a6] underline decoration-2 underline-offset-2">
                <Phone aria-hidden="true" className="size-4" />
                {phoneText(application)}
              </a>
            </Fact>
            <Fact label="Email">
              {application.email && (
                <a href={`mailto:${application.email}`} className="inline-flex items-center gap-1.5 text-[#1b47a6] underline decoration-2 underline-offset-2">
                  <Mail aria-hidden="true" className="size-4 shrink-0" />
                  {application.email}
                </a>
              )}
            </Fact>
            {/* A stall is not asked for a date of birth. */}
            {application.dob && <Fact label="Date of birth">{day(application.dob)}</Fact>}
            <Fact label="Category">{(CATEGORY[application.category] ?? CATEGORY.senior).full}</Fact>
            {/* The Mehendi and Rangoli competitions have no painting medium to name. */}
            {!VENUE_COMPETITIONS.includes(application.category) && <Fact label="Works in">{mediaLabel(application.medium) || 'Any medium (junior)'}</Fact>}
            <Fact label="Lives in">{[application.city, application.state].filter(Boolean).join(', ')}</Fact>
            <Fact label="Applied">
              {when(application.createdAt)} · {application.lang === 'kn' ? 'in Kannada' : 'in English'}
            </Fact>
            <div className="sm:col-span-2">
              <Fact label={application.category === 'stall' ? 'What the stall will offer' : 'About the artist'}>{application.bio && <span className="whitespace-pre-line font-medium">{application.bio}</span>}</Fact>
            </div>
          </dl>
        </section>

        <div className="space-y-5">
          <section className={`${CARD} p-5 sm:p-6`}>
            <h3 className="text-base font-bold">Fee</h3>
            {payment.mode === 'free' ? (
              <>
                <p className="mt-2 text-3xl font-bold tracking-tight">Free</p>
                <p className="mt-1 text-sm text-ink/70">This competition has no fee. Registered on {when(payment.paidAt)}.</p>
              </>
            ) : payment.status === 'paid' ? (
              <>
                <p className="mt-2 text-3xl font-bold tracking-tight">{rupees(payment.amount)}</p>
                <p className="mt-1 text-sm text-ink/70">
                  Paid on {when(payment.paidAt)} · {PAID_THROUGH[payment.mode] ?? payment.mode}
                  {payment.mode === 'test' && ' (no money moved)'}
                </p>
                {payment.mode === 'razorpay' && payment.paymentId && <p className="mt-1 break-all font-mono text-xs text-ink/60">Payment ID {payment.paymentId}</p>}
              </>
            ) : (
              <>
                <p className="mt-2 text-3xl font-bold tracking-tight">{rupees(payment.amount)}</p>
                <p className="mt-1 text-sm text-ink/70">Not paid yet. The artist can still pay from the website with their reference number.</p>
                {confirmPaid ? (
                  <div className="mt-4 rounded-xl bg-[#ffefc2] p-4">
                    <p className="font-semibold">Mark the fee as received by you? This cannot be undone from here.</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" disabled={busy === 'paid'} onClick={() => change('paid', { markPaidOffline: true }, 'Marked as paid.')} className={BTN_DARK}>
                        Yes, we received it
                      </button>
                      <button type="button" onClick={() => setConfirmPaid(false)} className={BTN_LIGHT}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button type="button" onClick={() => setConfirmPaid(true)} className={`${BTN_LIGHT} mt-4`}>
                    Mark as paid to us directly
                  </button>
                )}
              </>
            )}
          </section>

          <section className={`${CARD} p-5 sm:p-6`}>
            <h3 className="text-base font-bold">Decision</h3>
            <p className="mt-0.5 text-sm text-ink/60">
              {VENUE_COMPETITIONS.includes(application.category)
                ? application.category === 'stall'
                  ? 'For your own records. A stall has no selection stage: whoever booked it sees only that it is booked.'
                  : 'For your own records. This competition has no selection stage, so the artist sees only that they are registered.'
                : 'The artist sees this when they check their status on the website.'}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.entries(STATUS).map(([value, { label }]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={application.status === value}
                  disabled={Boolean(busy)}
                  onClick={() => application.status !== value && change('status', { status: value }, `Saved: ${label.toLowerCase()}.`)}
                  className={application.status === value ? BTN_DARK : BTN_LIGHT}
                >
                  {application.status === value && <Check aria-hidden="true" className="size-4" />}
                  {label}
                </button>
              ))}
            </div>

            <label htmlFor="note" className="mt-5 block text-sm font-bold">
              Note for organisers
            </label>
            <p className="text-sm text-ink/60">Only seen on this page.</p>
            <textarea id="note" rows={3} maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} className={`${INPUT} mt-1.5`} />
            <button type="button" disabled={Boolean(busy) || note === (application.note ?? '')} onClick={() => change('note', { note }, 'Note saved.')} className={`${BTN_LIGHT} mt-2`}>
              Save note
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}
