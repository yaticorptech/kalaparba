// Small building blocks shared by the application form screens.
import { useId } from 'react'
import { CircleAlert } from 'lucide-react'
import { form } from '../data/apply-form'
import { useLang } from '../lib/lang'

export const rupees = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`

/**
 * Keeps a mobile number to its ten digits as it is typed. A pasted number that
 * carries +91 or a leading 0 loses that prefix first, so the right ten remain.
 */
export const tenDigits = (raw) => {
  let digits = String(raw).replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
  return digits.slice(0, 10)
}

export const INPUT =
  'w-full rounded-xl border-[2.5px] border-ink bg-white px-3.5 py-3 text-base text-ink placeholder:text-ink/40 focus:outline-none focus:shadow-[4px_4px_0_0_var(--color-azure)] aria-[invalid=true]:border-flame aria-[invalid=true]:bg-flame/5'
export const PRIMARY =
  'pane pane-lift inline-flex items-center justify-center gap-2 rounded-full bg-sun px-6 py-3.5 text-base font-bold text-ink disabled:pointer-events-none disabled:opacity-60'
export const SECONDARY =
  'inline-flex items-center justify-center gap-2 rounded-full border-[2.5px] border-ink bg-white px-5 py-3 text-base font-bold text-ink transition-colors hover:bg-ink hover:text-white disabled:pointer-events-none disabled:opacity-60'

export function ErrorText({ id, code }) {
  const { t } = useLang()
  if (!code) return null
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold text-[#c8230b]">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {t(form.errors[code])}
    </p>
  )
}

/** A labelled input. `children` is called with the props the control needs for its label, hint and error. */
export function Field({ label, hint, error, optional = false, className = '', children }) {
  const { t } = useLang()
  const id = useId()
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className={className}>
      <label htmlFor={id} className="block font-display text-base font-bold">
        {label}
        {optional && <span className="ml-2 text-sm font-semibold text-ink/55">({t(form.optional)})</span>}
      </label>
      <div className="mt-1.5">{children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}</div>
      <ErrorText id={`${id}-error`} code={error} />
      {/* The hint sits under the box, so two fields side by side keep their boxes level. */}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink/65">
          {hint}
        </p>
      )}
    </div>
  )
}

/** A white card holding one group of fields, with a coloured icon beside its title. */
export function Group({ icon: Icon, tint = 'bg-sun text-ink', title, hint, children }) {
  return (
    <section className="pane rounded-3xl bg-white p-5 sm:p-6">
      <h4 className="flex items-center gap-3 font-display text-xl font-extrabold">
        <span className={`grid size-10 shrink-0 place-items-center rounded-xl border-2 border-ink ${tint}`}>
          <Icon aria-hidden="true" className="size-5" />
        </span>
        {title}
      </h4>
      {hint && <p className="mt-2.5 text-ink/70">{hint}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  )
}

/**
 * A row of pill buttons. One can be picked (radio buttons underneath), or with `multiple`
 * any number of them (checkboxes underneath): `value` is then the list of picked values.
 */
export function Choice({ legend, hint, name, options, value, onChange, error, multiple = false, className = '' }) {
  const id = useId()
  const picked = (key) => (multiple ? value.includes(key) : value === key)
  const pick = (key) => onChange(multiple ? (picked(key) ? value.filter((other) => other !== key) : [...value, key]) : key)
  return (
    <fieldset className={className} aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="font-display text-base font-bold">
        {legend}
        {hint && <span className="ml-2 text-sm font-semibold text-ink/55">({hint})</span>}
      </legend>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={`cursor-pointer rounded-full border-[2.5px] px-4 py-2 font-bold transition-colors has-[:focus-visible]:shadow-[4px_4px_0_0_var(--color-azure)] ${
              picked(option.value) ? 'border-ink bg-ink text-white' : `bg-white hover:bg-sun/40 ${error ? 'border-flame' : 'border-ink'}`
            }`}
          >
            <input
              type={multiple ? 'checkbox' : 'radio'}
              name={name}
              value={option.value}
              checked={picked(option.value)}
              onChange={() => pick(option.value)}
              aria-invalid={error ? true : undefined}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
      <ErrorText id={`${id}-error`} code={error} />
    </fieldset>
  )
}

/** A boxed message: red for a problem, blue for information. */
export function Notice({ tone = 'error', children }) {
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-2xl border-[2.5px] border-ink px-4 py-3 font-semibold ${tone === 'error' ? 'bg-flame text-white' : 'bg-white text-ink'}`}
    >
      <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <span>{children}</span>
    </p>
  )
}
