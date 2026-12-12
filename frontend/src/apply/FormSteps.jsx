// The three screens of the application form, and the checks each one runs
// before the artist can move on. The server repeats every check (backend/app.mjs).
import { useId, useState } from 'react'
import { Brush, Cake, Camera, Check, ImagePlus, MapPin, Pencil, Trash2, UserRound, Video } from 'lucide-react'
import { apply as applyCopy } from '../data/content'
import { INDIAN_STATES, form, media } from '../data/apply-form'
import { policies, policyCopy } from '../data/policies'
import { useLang } from '../lib/lang'
import { Choice, ErrorText, Field, Group, INPUT, rupees, tenDigits } from './ui'

export const EMPTY_ABOUT = { name: '', phone: '', email: '', dob: '', city: '', state: '', medium: '', bio: '' }
export const emptyWork = () => ({ title: '', medium: '', size: '', file: null, preview: '' })
const MEDIA_KEYS = Object.keys(media)
/**
 * An artist can work in several media. The form keeps them as one string, in the
 * order the buttons are shown ('watercolour,oil'), which is also what the server stores.
 */
export const mediaIn = (text) => MEDIA_KEYS.filter((key) => String(text ?? '').split(',').includes(key))

const pad = (n) => String(n).padStart(2, '0')
/** The latest birthday that makes someone `years` old today, as YYYY-MM-DD. */
const bornBy = (years) => {
  const today = new Date()
  return `${today.getFullYear() - years}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`
}
const [JUNIOR_MIN_AGE, SENIOR_MIN_AGE] = [10, 18]

/** 'junior' (10 to 17) or 'senior' (18 and above) for a date of birth; null if it is missing or the artist is under 10. */
export function categoryOf(dob) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || dob < '1900-01-01' || dob > bornBy(JUNIOR_MIN_AGE)) return null
  return dob > bornBy(SENIOR_MIN_AGE) ? 'junior' : 'senior'
}

/** How many artworks a category can send: up to three recent works for seniors, one painting on the topic for juniors. */
export const worksFor = (category) => (category === 'junior' ? 1 : 3)

/**
 * The artworks that will be sent, each with its number on the form. The first is
 * always one of them; a senior's second and third count once they have a photograph.
 */
export const worksToSend = (works, category) =>
  works
    .slice(0, worksFor(category))
    .map((work, i) => ({ work, n: i + 1 }))
    .filter(({ work, n }) => n === 1 || work.file)

/** `chosen` is the competition the form was opened for, if any: the date of birth must then belong to it. */
export function checkAbout(values, chosen) {
  const errors = {}
  if (values.name.trim().length < 2) errors.name = 'required'

  let digits = values.phone.replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
  if (!/^[6-9]\d{9}$/.test(digits)) errors.phone = 'phone'

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) errors.email = 'email'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.dob) || values.dob < '1900-01-01') errors.dob = 'dob'
  else if (values.dob > bornBy(JUNIOR_MIN_AGE)) errors.dob = 'underAge'
  else if (chosen && categoryOf(values.dob) !== chosen) errors.dob = chosen === 'senior' ? 'seniorAge' : 'juniorAge'
  if (values.city.trim().length < 2) errors.city = 'required'
  if (values.state.trim().length < 2) errors.state = 'choose'
  // The medium rule is the senior category's.
  if (mediaIn(values.medium).length === 0 && (chosen ?? categoryOf(values.dob)) !== 'junior') errors.medium = 'choose'
  return errors
}

export function checkWorks(works, current = {}, category = 'senior') {
  const errors = {}
  works.slice(0, worksFor(category)).forEach((work, i) => {
    const n = i + 1
    // Only the first artwork is compulsory. Another one left without a photograph and a title is not sent.
    if (n > 1 && !work.file && !work.title.trim()) return
    // A file the artist picked that turned out not to be a picture keeps its own message.
    if (!work.file) errors[`photo${n}`] = current[`photo${n}`] === 'notImage' ? 'notImage' : 'photo'
    if (!work.title.trim()) errors[`title${n}`] = 'required'
    if (!work.medium && category !== 'junior') errors[`medium${n}`] = 'choose'
  })
  return errors
}

const mediaOptions = (t) => MEDIA_KEYS.map((key) => ({ value: key, label: t(media[key]) }))

const StepHeading = ({ title, intro }) => (
  <header>
    <h3 tabIndex={-1} data-step-heading className="font-display text-3xl font-extrabold tracking-tight focus:outline-none sm:text-4xl">
      {title}
    </h3>
    {intro && <p className="mt-2 text-lg text-ink/75">{intro}</p>}
  </header>
)

/** A valid YYYY-MM-DD from the three boxes, or '' while the date is unfinished or impossible (31 February). */
const isoDate = ({ d, m, y }) => {
  if (!d || !m || !y) return ''
  const date = new Date(Number(y), Number(m) - 1, Number(d))
  return date.getDate() === Number(d) && date.getMonth() === Number(m) - 1 ? `${y}-${pad(m)}-${pad(d)}` : ''
}

/**
 * Date of birth as three lists (day, month, year). A birthday decades back is
 * a long way to scroll in a calendar; three lists take three taps.
 * `minAge` is the youngest age the list of years allows for (the art competition's 10;
 * the Mehendi competition, open to every age, passes 0).
 */
export function DobField({ label, value, onChange, error, minAge = JUNIOR_MIN_AGE }) {
  const { lang, t } = useLang()
  const id = useId()
  const [parts, setParts] = useState(() => {
    const [y, m, d] = /^\d{4}-\d{2}-\d{2}$/.test(value) ? value.split('-') : []
    return { d: d ? String(Number(d)) : '', m: m ? String(Number(m)) : '', y: y ?? '' }
  })
  const change = (key, picked) => {
    const next = { ...parts, [key]: picked }
    setParts(next)
    onChange(isoDate(next))
  }
  const latest = new Date().getFullYear() - minAge
  const months = Array.from({ length: 12 }, (_, i) => new Date(2000, i, 1).toLocaleDateString(lang === 'kn' ? 'kn-IN' : 'en-IN', { month: 'long' }))
  const names = { d: t(form.dobParts.day), m: t(form.dobParts.month), y: t(form.dobParts.year) }
  const box = (key, autoComplete, options) => (
    <select
      aria-label={names[key]}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      autoComplete={autoComplete}
      value={parts[key]}
      onChange={(e) => change(key, e.target.value)}
      className={`${INPUT} px-2.5 sm:px-3.5`}
    >
      <option value="">{names[key]}</option>
      {options.map(([optionValue, text]) => (
        <option key={optionValue} value={optionValue}>
          {text}
        </option>
      ))}
    </select>
  )

  return (
    <fieldset>
      <legend className="font-display text-base font-bold">{label}</legend>
      <div className="mt-1.5 grid grid-cols-[1fr_1.7fr_1.25fr] gap-2 sm:max-w-md sm:gap-3">
        {box('d', 'bday-day', Array.from({ length: 31 }, (_, i) => [String(i + 1), String(i + 1)]))}
        {box('m', 'bday-month', months.map((name, i) => [String(i + 1), name]))}
        {box('y', 'bday-year', Array.from({ length: latest - 1919 }, (_, i) => [String(latest - i), String(latest - i)]))}
      </div>
      <ErrorText id={`${id}-error`} code={error} />
    </fieldset>
  )
}

// The two competitions, in the colours they wear on the main page.
const CATEGORY_LOOK = { senior: 'bg-ink text-white', junior: 'bg-flame text-white' }
const sends = (key) => applyCopy.categories[key].facts.find((fact) => fact.key === (key === 'junior' ? 'painting' : 'entries'))

/**
 * Both competitions side by side; the one the date of birth leads to lights up.
 * With `only`, just that competition shows: the form was opened from its own button.
 */
function CategoryTiles({ category, fees, only }) {
  const { t } = useLang()
  return (
    <div>
      <ul className={`grid gap-2.5 pr-1 sm:gap-3 ${only ? '' : 'grid-cols-2'}`}>
        {(only ? [only] : ['senior', 'junior']).map((key) => {
          const copy = applyCopy.categories[key]
          const on = category === key
          return (
            <li
              key={key}
              className={`rounded-2xl border-[2.5px] border-ink p-3 transition-[opacity,background-color,box-shadow] duration-300 sm:p-4 ${
                on ? `${CATEGORY_LOOK[key]} shadow-[4px_4px_0_0_var(--color-sun)]` : `bg-canvas ${category ? 'opacity-45' : ''}`
              }`}
            >
              <p className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <span className="font-display text-base font-extrabold leading-tight sm:text-lg">{t(copy.name)}</span>
                {on && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-ink">
                    <Check aria-hidden="true" className="size-3.5" />
                    {t(form.groups.category.yours)}
                  </span>
                )}
              </p>
              <p className="text-sm font-semibold opacity-85 sm:text-base">{t(copy.age)}</p>
              <p className={`mt-2 font-display text-2xl font-extrabold sm:text-3xl leading-none tabular-nums ${on && key === 'senior' ? 'text-sun' : ''}`}>{rupees(fees[key])}</p>
              <p className="mt-2 text-sm font-medium opacity-85">
                {t(sends(key)).value}
                {key === 'junior' && ` · ${t(form.category.juniorTopic)}`}
              </p>
            </li>
          )
        })}
      </ul>
      {/* Said aloud to screen readers when the date of birth settles the category. */}
      <p role="status" className="sr-only">
        {category ? t(form.category.placed)(t(form.category[category]), rupees(fees[category])) : ''}
      </p>
    </div>
  )
}

export function AboutStep({ values, set, errors, fees, chosen, onSwitch }) {
  const { t } = useLang()
  const f = form.fields
  const g = form.groups
  // What the date of birth says, and the competition the form is for (the chosen one, if a button chose it).
  const byAge = categoryOf(values.dob)
  const category = chosen ?? byAge
  const mismatch = chosen && byAge && byAge !== chosen ? byAge : null
  const text = (key, extra = {}) => (control) => (
    <input {...control} {...extra} value={values[key]} onChange={(e) => set(key, e.target.value)} className={INPUT} />
  )

  return (
    <div className="space-y-6">
      <StepHeading title={t(form.about.heading)} intro={t(form.about.intro)} />

      <Group icon={Cake} tint="bg-sun text-ink" title={t(g.category.title)} hint={t(chosen ? g.category.chosenHint[chosen] : g.category.hint)}>
        {chosen && <CategoryTiles category={chosen} fees={fees} only={chosen} />}
        <DobField label={t(f.dob.label)} value={values.dob} onChange={(dob) => set('dob', dob)} error={errors.dob} />
        {!chosen && <CategoryTiles category={category} fees={fees} />}
        {/* The date of birth belongs to the other competition: offer to move the form there. */}
        {mismatch && (
          <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[2.5px] border-ink bg-sun/30 px-4 py-3">
            <p className="font-semibold">{t(g.category.other[mismatch])}</p>
            <button type="button" onClick={() => onSwitch(mismatch)} className="rounded-full border-[2.5px] border-ink bg-ink px-4 py-2 text-sm font-bold text-white hover:bg-night">
              {t(g.category.switchTo[mismatch])}
            </button>
          </div>
        )}
      </Group>

      <Group icon={UserRound} tint="bg-azure text-white" title={t(g.contact.title)} hint={t(g.contact.hint)}>
        <Field label={t(f.name.label)} hint={t(f.name.hint)} error={errors.name}>
          {text('name', { type: 'text', autoComplete: 'name', maxLength: 80 })}
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t(f.phone.label)} hint={t(f.phone.hint)} error={errors.phone}>
            {(control) => (
              <input
                {...control}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="9845012345"
                value={values.phone}
                onChange={(e) => set('phone', tenDigits(e.target.value))}
                className={INPUT}
              />
            )}
          </Field>
          <Field label={t(f.email.label)} error={errors.email}>
            {text('email', { type: 'email', inputMode: 'email', autoComplete: 'email', maxLength: 120 })}
          </Field>
        </div>
      </Group>

      <Group icon={MapPin} tint="bg-leaf text-ink" title={t(g.place.title)}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t(f.city.label)} error={errors.city}>
            {text('city', { type: 'text', autoComplete: 'address-level2', maxLength: 60 })}
          </Field>
          <Field label={t(f.state.label)} error={errors.state}>
            {(control) => (
              <select {...control} value={values.state} onChange={(e) => set('state', e.target.value)} autoComplete="address-level1" className={INPUT}>
                <option value="">{t(f.state.choose)}</option>
                {INDIAN_STATES.map((state) => (
                  <option key={state}>{state}</option>
                ))}
              </select>
            )}
          </Field>
        </div>
      </Group>

      <Group icon={Brush} tint="bg-berry text-white" title={t(g.art.title)}>
        {category !== 'junior' && (
          <Choice
            multiple
            legend={t(f.medium.label)}
            hint={t(f.medium.hint)}
            name="apply-medium"
            value={mediaIn(values.medium)}
            onChange={(keys) => set('medium', mediaIn(keys.join(',')).join(','))}
            options={mediaOptions(t)}
            error={errors.medium}
          />
        )}
        <Field label={t(f.bio.label)} hint={t(f.bio.hint)} optional>
          {(control) => <textarea {...control} rows={4} maxLength={600} value={values.bio} onChange={(e) => set('bio', e.target.value)} className={INPUT} />}
        </Field>
      </Group>
    </div>
  )
}

const COLOURS = ['bg-flame text-white', 'bg-azure text-white', 'bg-leaf text-ink']

export function WorksStep({ works, setWork, pickPhoto, removePhoto, errors, category }) {
  const { t } = useLang()
  const w = form.works
  const junior = category === 'junior'
  const lead = junior ? w.junior : w

  return (
    <div className="space-y-6">
      <StepHeading title={t(lead.heading)} intro={t(lead.intro)} />
      {junior && (
        <p className="flex items-start gap-3 rounded-2xl border-[2.5px] border-ink bg-sun/50 px-4 py-3 font-semibold">
          <Video aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          {t(w.junior.video)}
        </p>
      )}

      {works.slice(0, worksFor(category)).map((work, i) => {
        const n = i + 1
        const photoError = errors[`photo${n}`]
        const name = junior ? t(w.junior.work) : t(w.work)(n)
        return (
          <section key={n} aria-label={name} className="pane rounded-3xl bg-white p-4 sm:p-5">
            <h4 className="flex items-center gap-3 font-display text-xl font-extrabold">
              <span className={`grid size-9 place-items-center rounded-full border-2 border-ink text-base ${COLOURS[i]}`}>{n}</span>
              {name}
              {n > 1 && <span className="text-sm font-semibold text-ink/55">({t(form.optional)})</span>}
            </h4>

            <div className="mt-4 grid gap-5 sm:grid-cols-[12rem_1fr]">
              <div>
                <label
                  className={`group relative grid aspect-[4/3] cursor-pointer place-items-center overflow-hidden rounded-2xl border-[2.5px] text-center transition-colors has-[:focus-visible]:shadow-[4px_4px_0_0_var(--color-azure)] sm:aspect-square ${
                    work.preview ? 'border-ink bg-ink' : `border-dashed bg-canvas hover:bg-sun/40 ${photoError ? 'border-flame' : 'border-ink'}`
                  }`}
                >
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    aria-label={work.preview ? t(w.change) : t(w.photoOf)(n)}
                    aria-invalid={photoError ? true : undefined}
                    onChange={(e) => {
                      pickPhoto(i, e.target.files?.[0])
                      e.target.value = '' // so choosing the same file again still counts as a change
                    }}
                    className="sr-only"
                  />
                  {work.preview ? (
                    <>
                      <img src={work.preview} alt={t(w.photoOf)(n)} className="size-full object-contain" />
                      <span className="absolute inset-x-2 bottom-2 inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-ink bg-white px-2 py-1.5 text-sm font-bold">
                        <Camera aria-hidden="true" className="size-4" />
                        {t(w.change)}
                      </span>
                    </>
                  ) : (
                    <span className="px-3">
                      <ImagePlus aria-hidden="true" className="mx-auto size-9" />
                      <span className="mt-2 block font-bold">{t(w.add)}</span>
                      <span className="mt-0.5 block text-sm text-ink/60">{t(w.addHint)}</span>
                    </span>
                  )}
                </label>
                <ErrorText code={photoError} />
                {/* An artwork that is optional can be taken out again. */}
                {n > 1 && work.preview && (
                  <button type="button" onClick={() => removePhoto(i)} className="mt-2 inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1 text-sm font-bold hover:bg-ink hover:text-white">
                    <Trash2 aria-hidden="true" className="size-4" />
                    {t(w.remove)}
                  </button>
                )}
              </div>

              <div className="space-y-4">
                <Field label={t(w.title)} error={errors[`title${n}`]}>
                  {(control) => <input {...control} type="text" maxLength={100} value={work.title} onChange={(e) => setWork(i, { title: e.target.value })} className={INPUT} />}
                </Field>
                {!junior && <Choice legend={t(w.medium)} name={`apply-medium-${n}`} value={work.medium} onChange={(value) => setWork(i, { medium: value })} options={mediaOptions(t)} error={errors[`medium${n}`]} />}
                <Field label={t(w.size)} hint={t(w.sizeHint)} optional>
                  {(control) => <input {...control} type="text" maxLength={40} value={work.size} onChange={(e) => setWork(i, { size: e.target.value })} className={INPUT} />}
                </Field>
              </div>
            </div>
          </section>
        )
      })}
    </div>
  )
}

export function ReviewStep({ values, works, agree, setAgree, errors, goTo, category, fee }) {
  const { lang, t } = useLang()
  const f = form.fields
  const r = form.review
  const born = values.dob && new Date(`${values.dob}T00:00:00`).toLocaleDateString(lang === 'kn' ? 'kn-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
  const rows = [
    [t(f.name.label), values.name],
    [t(f.phone.label), values.phone],
    [t(f.email.label), values.email],
    [t(f.dob.label), born],
    [t(form.category.label), t(form.category[category])],
    [t(f.city.label), [values.city, values.state].filter(Boolean).join(', ')],
    category !== 'junior' && [t(f.medium.label), mediaIn(values.medium).map((key) => t(media[key])).join(', ')],
  ].filter(Boolean)
  const EditButton = ({ step }) => (
    <button type="button" onClick={() => goTo(step)} className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1 text-sm font-bold hover:bg-ink hover:text-white">
      <Pencil aria-hidden="true" className="size-3.5" />
      {t(r.edit)}
    </button>
  )

  return (
    <div className="space-y-6">
      <StepHeading title={t(r.heading)} />

      <section className="pane rounded-3xl bg-white p-5">
        <div className="flex items-center justify-between gap-3">
          <h4 className="font-display text-xl font-extrabold">{t(r.you)}</h4>
          <EditButton step={0} />
        </div>
        <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/55">{label}</dt>
              <dd className="break-words font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="pane rounded-3xl bg-white p-5">
        <div className="flex items-center justify-between gap-3">
          <h4 className="font-display text-xl font-extrabold">{t(r.artworks)}</h4>
          <EditButton step={1} />
        </div>
        <ul className="mt-4 grid grid-cols-3 gap-3">
          {worksToSend(works, category).map(({ work, n }) => (
            <li key={n}>
              <img src={work.preview} alt="" className="aspect-square w-full rounded-xl border-2 border-ink bg-ink object-contain" />
              <p className="mt-1.5 break-words text-sm font-bold leading-snug">{work.title}</p>
              <p className="text-sm text-ink/65">{[category !== 'junior' && t(media[work.medium]), work.size].filter(Boolean).join(' · ')}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl border-[2.5px] border-ink bg-ink p-5 text-white shadow-[6px_6px_0_0_var(--color-sun)] sm:p-6">
        <div className="flex items-baseline justify-between gap-4">
          <h4 className="font-display text-xl font-extrabold">{t(r.fee)}</h4>
          <p className="font-display text-4xl font-extrabold text-sun">{rupees(fee)}</p>
        </div>
        <p className="mt-2 text-white/80">{t(r.feeNote)}</p>
        {/* The policies open in a new tab so the form, and its photographs, stay as they are. */}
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

      <div>
        <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border-[2.5px] bg-white p-4 font-semibold ${errors.agree ? 'border-flame' : 'border-ink'}`}>
          <input
            type="checkbox"
            checked={agree}
            onChange={(e) => setAgree(e.target.checked)}
            aria-invalid={errors.agree ? true : undefined}
            className="mt-1 size-5 shrink-0 accent-[var(--color-ink)]"
          />
          {t(r.agree[category])}
        </label>
        <ErrorText code={errors.agree} />
      </div>
    </div>
  )
}
