// The free registration for the Golden Book of World Records event: one form
// that changes with who is filling it in (a student, a school or institution,
// or an art teacher), then a screen with the registration number.
import { useRef, useState } from 'react'
import { Award, Building2, Check, Copy, GraduationCap, Paintbrush, Palette, Phone } from 'lucide-react'
import Stamp from '../components/Stamp'
import { Choice, ErrorText, Field, Group, INPUT, Notice, PRIMARY, SECONDARY, tenDigits } from '../apply/ui'
import { policies } from '../data/policies'
import { recordForm as copy } from '../data/record-form'
import { ApiError, api } from '../lib/api'
import { useLang } from '../lib/lang'

export const RECORD_KINDS = ['student', 'institution', 'teacher']
// Students of classes 3 to 12 take part (the server checks the same: backend/app.mjs).
const CLASSES = Array.from({ length: 10 }, (_, i) => String(i + 3))
const MAX_STUDENTS = 1400
// `ownMaterials`: who brings their own colours and brushes. A student answers 'yes' or 'no'; a group types how many of its students do.
const EMPTY = { name: '', class: '', school: '', contact: '', phone: '', email: '', address: '', city: '', students: '', ownMaterials: '', agree: false }
const ICONS = { student: GraduationCap, institution: Building2, teacher: Palette }

/** What is wrong with each box, by the same rules the server applies. */
function check(kind, v) {
  const errors = {}
  if (v.name.trim().length < 2) errors.name = 'required'
  if (kind === 'student' && !CLASSES.includes(v.class)) errors.class = 'choose'
  if (kind !== 'institution' && v.school.trim().length < 2) errors.school = 'required'
  if (kind !== 'teacher' && v.contact.trim().length < 2) errors.contact = 'required'
  if (!/^[6-9]\d{9}$/.test(v.phone)) errors.phone = 'phone'
  if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) errors.email = 'email'
  if (kind === 'institution' && v.address.trim().length < 5) errors.address = 'required'
  if (v.city.trim().length < 2) errors.city = 'required'
  if (kind !== 'student' && !(/^\d{1,4}$/.test(v.students) && Number(v.students) >= 1 && Number(v.students) <= MAX_STUDENTS)) errors.students = 'students'
  if (kind === 'student' && !['yes', 'no'].includes(v.ownMaterials)) errors.ownMaterials = 'choose'
  // No more can bring their own than are coming (checked against the limit while the number of students is still wrong).
  const most = errors.students ? MAX_STUDENTS : Number(v.students)
  if (kind !== 'student' && !(/^\d{1,4}$/.test(v.ownMaterials) && Number(v.ownMaterials) <= most)) errors.ownMaterials = 'ownCount'
  if (!v.agree) errors.agree = 'agree'
  return errors
}

// The server names a problem per box; these are the messages to show for them.
const SERVER_CODES = { phone: 'phone', email: 'email', students: 'students', ownMaterials: 'ownCount', class: 'choose', agree: 'agree' }

/** The certificate or honour this group is given, as the organisers have announced it. */
function Receives({ kind, className = '' }) {
  const { t } = useLang()
  return (
    <div className={`rounded-2xl border-2 border-ink bg-sun/25 p-4 sm:flex sm:gap-3 ${className}`}>
      {/* On a phone the medal sits in the label line, so the wording gets the full width. */}
      <span aria-hidden="true" className="hidden size-10 shrink-0 place-items-center rounded-full bg-ink text-sun sm:grid">
        <Award className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-ink/65">
          <Award aria-hidden="true" className="size-4 shrink-0 sm:hidden" />
          {t(copy.receive)}
        </p>
        <p className="mt-1 font-bold leading-snug [overflow-wrap:anywhere] sm:mt-0.5">{t(copy.kinds[kind].award)}</p>
        <p className="mt-1 text-sm text-ink/75 [overflow-wrap:anywhere]">{t(copy.kinds[kind].awardNote)}</p>
      </div>
    </div>
  )
}

function Registered({ receipt, onAnother, onClose }) {
  const { t } = useLang()
  const [copied, setCopied] = useState(false)
  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(receipt.ref)
      setCopied(true)
    } catch {
      // No clipboard access; the number is on screen to write down.
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-5">
        <Stamp text="GOLDEN BOOK OF WORLD RECORDS ✦ KALA PARBA 2027 ✦ " disc="#1fbf75" ink="#0e0b26" centre="bg-white text-ink text-[0.65rem]" className="w-32 shrink-0">
          {t(copy.done.stamp)}
        </Stamp>
        <div>
          <h3 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{t(copy.done.heading)}</h3>
          <p className="mt-1 text-lg font-medium">{t(copy.done.thanks)(receipt.name)}</p>
        </div>
      </div>

      {receipt.already && <Notice tone="info">{t(copy.done.already)}</Notice>}

      <div className="pane rounded-3xl bg-white p-5 sm:p-7" style={{ '--pane-shadow': 'var(--color-leaf)' }}>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/60">{t(copy.done.number)}</p>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <p className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{receipt.ref}</p>
          <button type="button" onClick={copyNumber} className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1.5 text-sm font-bold hover:bg-ink hover:text-white">
            {copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
            <span aria-live="polite">{t(copied ? copy.done.copied : copy.done.copy)}</span>
          </button>
        </div>
        <p className="mt-3 text-ink/75">{t(copy.done.keep)}</p>
        <p className="mt-5 border-t-2 border-dashed border-ink/30 pt-4 font-display text-xl font-extrabold">
          {t(copy.kinds[receipt.kind].short)}
          {receipt.kind !== 'student' && <span className="font-sans text-base font-semibold text-ink/70"> · {t(copy.done.students)(receipt.students)}</span>}
        </p>
      </div>

      <Receives kind={receipt.kind} />

      <div>
        <h4 className="font-display text-xl font-extrabold">{t(copy.done.next)}</h4>
        <ol className="mt-3 space-y-3">
          {copy.done.steps.map((entry, i) => (
            <li key={entry.en} className="flex gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink font-display font-extrabold text-sun">{i + 1}</span>
              <p className="pt-0.5 text-lg font-medium">{t(entry)}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={onClose} className={PRIMARY}>
          {t(copy.done.finish)}
        </button>
        <button type="button" onClick={onAnother} className={SECONDARY}>
          {t(copy.done.another)}
        </button>
      </div>
    </div>
  )
}

/** `kind` is the tab to start on: the card the visitor pressed. */
export default function RecordFlow({ kind: startKind, onClose }) {
  const { lang, t } = useLang()
  const [kind, setKind] = useState(RECORD_KINDS.includes(startKind) ? startKind : 'student')
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState(null)
  const [receipt, setReceipt] = useState(null)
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
    const found = check(kind, values)
    setErrors(found)
    setProblem(Object.keys(found).length ? 'fix' : null)
    if (Object.keys(found).length) return showFirstProblem()

    setSending(true)
    try {
      setReceipt(await api('/record', { method: 'POST', body: { ...values, kind, lang, students: kind === 'student' ? 1 : Number(values.students), ownMaterials: kind === 'student' ? values.ownMaterials : Number(values.ownMaterials) } }))
    } catch (error) {
      if (error instanceof ApiError && error.code === 'validation') {
        setErrors(Object.fromEntries(Object.keys(error.body.fields ?? {}).map((name) => [name, name === 'ownMaterials' && kind === 'student' ? 'choose' : (SERVER_CODES[name] ?? 'required')])))
        setProblem('fix')
        showFirstProblem()
      } else {
        setProblem(error instanceof ApiError && copy.problems[error.code] ? error.code : 'other')
      }
    } finally {
      setSending(false)
    }
  }

  if (receipt) {
    // Registering another keeps how to reach you, since a parent or teacher often registers several.
    const another = () => {
      setValues((prev) => ({ ...EMPTY, contact: prev.contact, phone: prev.phone, email: prev.email, city: prev.city, school: kind === 'student' ? prev.school : '' }))
      setErrors({})
      setProblem(null)
      setReceipt(null)
    }
    return <Registered receipt={receipt} onAnother={another} onClose={onClose} />
  }

  const f = copy.fields
  // A group gives two numbers: how many students come, and how many of them bring their own colours and brushes.
  const students = (label) => (
    <>
      <Field label={label} hint={t(f.studentsHint)} error={errors.students}>
        {(field) => (
          <input {...field} type="text" inputMode="numeric" maxLength={4} value={values.students} onChange={(e) => set('students', e.target.value.replace(/\D/g, '').slice(0, 4))} className={`${INPUT} max-w-40`} />
        )}
      </Field>
      <Field label={t(f.ownCount)} hint={t(f.ownCountHint)} error={errors.ownMaterials}>
        {(field) => (
          <input {...field} type="text" inputMode="numeric" maxLength={4} value={values.ownMaterials} onChange={(e) => set('ownMaterials', e.target.value.replace(/\D/g, '').slice(0, 4))} className={`${INPUT} max-w-40`} />
        )}
      </Field>
    </>
  )

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="space-y-6">
      <div>
        <h3 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{t(copy.title)}</h3>
        <p className="mt-2 text-lg text-ink/80">{t(copy.about)}</p>
      </div>

      <Choice
        legend={t(copy.who)}
        name="record-kind"
        value={kind}
        onChange={(next) => {
          setKind(next)
          // A student's yes or no means nothing as a group's number, and the other way round.
          setValues((prev) => ({ ...prev, ownMaterials: '' }))
          setErrors({})
          setProblem(null)
        }}
        options={RECORD_KINDS.map((value) => ({ value, label: t(copy.kinds[value].label) }))}
      />

      <Receives kind={kind} />

      {/* What to bring on the day. */}
      <p className="flex items-start gap-2.5 rounded-2xl border-2 border-ink bg-white px-4 py-3">
        <Paintbrush aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        <span>
          <span className="block text-xs font-bold uppercase tracking-[0.12em] text-ink/65">{t(copy.bringLabel)}</span>
          <span className="block font-medium">{t(copy.bring)}</span>
        </span>
      </p>

      {kind === 'student' && (
        <Group icon={ICONS.student} tint="bg-sun text-ink" title={t(copy.groups.student)}>
          <Field label={t(f.studentName)} error={errors.name}>
            {text('name', { autoComplete: 'off', maxLength: 100 })}
          </Field>
          <div className="grid gap-5 sm:grid-cols-[11rem_1fr]">
            <Field label={t(f.class)} error={errors.class}>
              {(field) => (
                <select {...field} value={values.class} onChange={(e) => set('class', e.target.value)} className={INPUT}>
                  <option value="">{t(f.chooseClass)}</option>
                  {CLASSES.map((n) => (
                    <option key={n} value={n}>
                      {t(f.classN)(n)}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label={t(f.studentSchool)} error={errors.school}>
              {text('school', { autoComplete: 'off', maxLength: 120 })}
            </Field>
          </div>
          <Choice
            legend={t(f.own)}
            name="record-own-materials"
            value={values.ownMaterials}
            onChange={(answer) => set('ownMaterials', answer)}
            error={errors.ownMaterials}
            options={[
              { value: 'yes', label: t(f.ownYes) },
              { value: 'no', label: t(f.ownNo) },
            ]}
          />
        </Group>
      )}

      {kind === 'institution' && (
        <Group icon={ICONS.institution} tint="bg-azure text-white" title={t(copy.groups.institution)}>
          <Field label={t(f.institutionName)} error={errors.name}>
            {text('name', { autoComplete: 'organization', maxLength: 100 })}
          </Field>
          <Field label={t(f.address)} error={errors.address}>
            {(field) => <textarea {...field} rows={2} maxLength={200} autoComplete="street-address" value={values.address} onChange={(e) => set('address', e.target.value)} className={INPUT} />}
          </Field>
          {students(t(f.students))}
        </Group>
      )}

      {kind === 'teacher' && (
        <Group icon={ICONS.teacher} tint="bg-berry text-white" title={t(copy.groups.teacher)}>
          <Field label={t(f.teacherName)} error={errors.name}>
            {text('name', { autoComplete: 'name', maxLength: 100 })}
          </Field>
          <Field label={t(f.teaches)} error={errors.school}>
            {text('school', { autoComplete: 'organization', maxLength: 120 })}
          </Field>
          {students(t(f.students))}
        </Group>
      )}

      <Group icon={Phone} tint="bg-leaf text-ink" title={t(copy.groups.contact)}>
        {kind !== 'teacher' && (
          <Field label={t(kind === 'student' ? f.guardian : f.inCharge)} error={errors.contact}>
            {text('contact', { autoComplete: 'name', maxLength: 80 })}
          </Field>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t(f.phone)} error={errors.phone}>
            {(field) => (
              <input {...field} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98450 12345" value={values.phone} onChange={(e) => set('phone', tenDigits(e.target.value))} className={INPUT} />
            )}
          </Field>
          <Field label={t(f.city)} error={errors.city}>
            {text('city', { autoComplete: 'address-level2', maxLength: 60 })}
          </Field>
        </div>
        <p className="-mt-2 text-sm text-ink/65">{t(f.phoneHint)}</p>
        <Field label={t(f.email)} optional error={errors.email}>
          {text('email', { type: 'email', inputMode: 'email', autoComplete: 'email', maxLength: 120 })}
        </Field>
      </Group>

      <div>
        <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border-[2.5px] bg-white p-4 font-semibold ${errors.agree ? 'border-flame' : 'border-ink'}`}>
          <input
            type="checkbox"
            checked={values.agree}
            onChange={(e) => set('agree', e.target.checked)}
            aria-invalid={errors.agree ? true : undefined}
            className="mt-1 size-5 shrink-0 accent-[var(--color-ink)]"
          />
          <span>{t(kind === 'student' ? copy.agree.student : copy.agree.group)}</span>
        </label>
        <ErrorText code={errors.agree} />
        <p className="mt-2 text-sm text-ink/70">
          {t(copy.agree.privacy)}{' '}
          <a href={policies.privacy.file} target="_blank" rel="noreferrer" className="font-bold underline decoration-2 underline-offset-4">
            {t(policies.privacy.title)}
          </a>
        </p>
      </div>

      {problem && <Notice>{t(problem === 'fix' ? copy.fix : copy.problems[problem])}</Notice>}

      <button type="submit" disabled={sending} className={`${PRIMARY} w-full sm:w-auto sm:min-w-56`}>
        {t(sending ? copy.sending : copy.submit)}
      </button>
    </form>
  )
}
