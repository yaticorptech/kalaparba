// The registration form for a competition held at the venue (Mehendi, Rangoli): who
// the artist is and how to reach them, on one screen. A stall is booked on it too: it
// asks for the stall's name and what it will offer, and not for a date of birth. There is nothing to upload. The
// server keeps it as an application of that category (backend/app.mjs). Where there is
// a registration fee it is then paid exactly as an art entry's is (PayPanel); where
// there is none, the registration is complete as soon as it is sent.
import { useRef, useState } from 'react'
import { HandHeart, LoaderCircle, MapPin, Phone, Store, UserRound } from 'lucide-react'
import { INDIAN_STATES, form } from '../data/apply-form'
import { policies, policyCopy } from '../data/policies'
import { ApiError, submitApplication } from '../lib/api'
import { useLang } from '../lib/lang'
import { DobField } from './FormSteps'
import { ErrorText, Field, Group, INPUT, Notice, PRIMARY, rupees, tenDigits } from './ui'

const EMPTY = { name: '', business: '', bio: '', phone: '', email: '', dob: '', city: '', state: '', agree: false }
const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD, by this device's clock

/** What is wrong with each box, by the same rules the server applies. `ask` says which boxes this form has. */
function check(v, ask) {
  const errors = {}
  if (v.name.trim().length < 2) errors.name = 'required'
  if (!/^[6-9]\d{9}$/.test(v.phone)) errors.phone = 'phone'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) errors.email = 'email'
  // Any age can take part; the date only has to be a real birthday.
  if (ask.dob && (!/^\d{4}-\d{2}-\d{2}$/.test(v.dob) || v.dob < '1900-01-01' || v.dob > today())) errors.dob = 'dob'
  if (ask.business && v.business.trim().length < 2) errors.business = 'required'
  if (ask.offer && v.bio.trim().length < 3) errors.bio = 'required'
  if (v.city.trim().length < 2) errors.city = 'required'
  if (v.state.trim().length < 2) errors.state = 'choose'
  if (!v.agree) errors.agree = 'agree'
  return errors
}

// The server names a problem per box; these are the messages to show for them.
const SERVER_CODES = { phone: 'phone', email: 'email', dob: 'dob', state: 'choose', agree: 'agree' }

/**
 * `event` is the competition's wording (src/data/mehendi.js, rangoli.js, stall.js) and `category` its name on
 * the server. `fee` is in rupees, 0 for a free competition. `onRegistered` is given the saved
 * registration (with its token), so that a fee can be paid.
 */
export default function CompetitionForm({ event, category, fee, onRegistered }) {
  const { lang, t } = useLang()
  const copy = event.form
  // A competition asks for the artist's date of birth; a stall for its name and what it will offer instead.
  const ask = { dob: true, business: null, offer: null, ...copy.ask }
  const f = form.fields
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState(null)
  const formRef = useRef(null)

  const set = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev))
  }
  const text = (name, props = {}) => (field) => <input {...field} {...props} value={values[name]} onChange={(e) => set(name, e.target.value)} className={INPUT} />
  const showFirstProblem = () => requestAnimationFrame(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus())

  const submit = async (event) => {
    event.preventDefault()
    if (sending) return
    const found = check(values, ask)
    setErrors(found)
    setProblem(Object.keys(found).length ? t(form.fixErrors) : null)
    if (Object.keys(found).length) return showFirstProblem()

    setSending(true)
    try {
      const data = new FormData()
      const { agree, dob, business, bio, ...answers } = values
      if (ask.dob) answers.dob = dob
      if (ask.business) answers.business = business
      if (ask.offer) answers.bio = bio
      for (const [key, value] of Object.entries({ ...answers, category, lang, agree: 'yes' })) data.set(key, value)
      onRegistered(await submitApplication(data))
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 'validation') {
        setErrors(Object.fromEntries(Object.keys(failure.body.fields ?? {}).map((name) => [name, SERVER_CODES[name] ?? 'required'])))
        setProblem(t(form.fixErrors))
        showFirstProblem()
      } else {
        const known = { closed: copy.closedError, duplicate: copy.duplicate, rate_limited: form.errors.rateLimited }
        setProblem(t(failure instanceof ApiError ? (failure.status === 0 ? form.errors.network : (known[failure.code] ?? form.errors.server)) : form.errors.server))
      }
    } finally {
      setSending(false)
    }
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="space-y-6">
      <div>
        <h3 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{t(copy.title)}</h3>
        <p className="mt-2 text-lg text-ink/80">{t(copy.about)(rupees(fee))}</p>
      </div>

      <Group icon={ask.business ? Store : UserRound} tint="bg-berry text-white" title={t(copy.groups.artist)}>
        <Field label={t(f.name.label)} hint={t(copy.nameHint)} error={errors.name}>
          {text('name', { type: 'text', autoComplete: 'name', maxLength: 80 })}
        </Field>
        {ask.dob && <DobField label={t(f.dob.label)} value={values.dob} onChange={(dob) => set('dob', dob)} error={errors.dob} minAge={0} />}
        {ask.business && (
          <Field label={t(ask.business.label)} hint={t(ask.business.hint)} error={errors.business}>
            {text('business', { type: 'text', autoComplete: 'organization', maxLength: 100 })}
          </Field>
        )}
        {ask.offer && (
          <Field label={t(ask.offer.label)} hint={t(ask.offer.hint)} error={errors.bio}>
            {(field) => <textarea {...field} rows={3} maxLength={600} value={values.bio} onChange={(e) => set('bio', e.target.value)} className={INPUT} />}
          </Field>
        )}
      </Group>

      <Group icon={Phone} tint="bg-azure text-white" title={t(copy.groups.contact)} hint={t(copy.groups.contactHint)}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t(f.phone.label)} hint={t(f.phone.hint)} error={errors.phone}>
            {(field) => (
              <input {...field} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="9845012345" value={values.phone} onChange={(e) => set('phone', tenDigits(e.target.value))} className={INPUT} />
            )}
          </Field>
          <Field label={t(f.email.label)} error={errors.email}>
            {text('email', { type: 'email', inputMode: 'email', autoComplete: 'email', maxLength: 120 })}
          </Field>
        </div>
      </Group>

      <Group icon={MapPin} tint="bg-leaf text-ink" title={t(form.groups.place.title)}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t(f.city.label)} error={errors.city}>
            {text('city', { type: 'text', autoComplete: 'address-level2', maxLength: 60 })}
          </Field>
          <Field label={t(f.state.label)} error={errors.state}>
            {(field) => (
              <select {...field} value={values.state} onChange={(e) => set('state', e.target.value)} autoComplete="address-level1" className={INPUT}>
                <option value="">{t(f.state.choose)}</option>
                {INDIAN_STATES.map((state) => (
                  <option key={state}>{state}</option>
                ))}
              </select>
            )}
          </Field>
        </div>
      </Group>

      {fee > 0 && (
        <section className="rounded-3xl border-[2.5px] border-ink bg-ink p-5 text-white shadow-[6px_6px_0_0_var(--color-sun)] sm:p-6">
          <div className="flex items-baseline justify-between gap-4">
            <h4 className="font-display text-xl font-extrabold">{t(event.feeLabel)}</h4>
            <p className="font-display text-4xl font-extrabold text-sun">{rupees(fee)}</p>
          </div>
          <p className="mt-2 text-white/80">{t(copy.feeNote)}</p>
          {/* The policies open in a new tab so the form stays as it is. */}
          <p className="mt-2 font-semibold text-white">
            {t(policyCopy.payNote)}{' '}
            <a href={policies.terms.file} target="_blank" rel="noreferrer" className="text-sun underline decoration-2 underline-offset-4">
              {t(policies.terms.title)}
            </a>{' '}
            {t(policyCopy.and)}{' '}
            <a href={policies.refund.file} target="_blank" rel="noreferrer" className="text-sun underline decoration-2 underline-offset-4">
              {t(policies.refund.title)}
            </a>
            .
          </p>
        </section>
      )}

      {/* A rule the artist must know before registering, asked for once more (politely) above the box they tick. */}
      {event.rule && (
        <section className="flex items-start gap-3.5 rounded-3xl border-[2.5px] border-ink bg-white p-5 shadow-[6px_6px_0_0_var(--color-sun)] sm:p-6">
          <span className="grid size-11 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-sun text-ink">
            <HandHeart aria-hidden="true" className="size-6" />
          </span>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-ink/65">{t(event.rule.label)}</h4>
            <p className="mt-0.5 font-display text-xl font-extrabold leading-snug">{t(event.rule.text)}</p>
          </div>
        </section>
      )}

      <div>
        <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border-[2.5px] bg-white p-4 font-semibold ${errors.agree ? 'border-flame' : 'border-ink'}`}>
          <input
            type="checkbox"
            checked={values.agree}
            onChange={(e) => set('agree', e.target.checked)}
            aria-invalid={errors.agree ? true : undefined}
            className="mt-1 size-5 shrink-0 accent-[var(--color-ink)]"
          />
          <span>{t(copy.agree)}</span>
        </label>
        <ErrorText code={errors.agree} />
      </div>

      {/* "Check the answers marked in red" goes away once nothing is marked any more. */}
      {problem && (problem !== t(form.fixErrors) || Object.values(errors).some(Boolean)) && <Notice>{problem}</Notice>}

      <button type="submit" disabled={sending} className={`${PRIMARY} w-full sm:w-auto sm:min-w-56`}>
        {sending && <LoaderCircle aria-hidden="true" className="size-5 shrink-0 animate-spin" />}
        {sending ? t(copy.sending) : t(copy.submit)(rupees(fee))}
      </button>
    </form>
  )
}
