// The launch screen's controls: switch it on, set the moment of launch, press
// "Launch now", and look at it before visitors do. The screen itself is in src/launch/.
import { useCallback, useEffect, useState } from 'react'
import { ExternalLink, Eye, LoaderCircle, Maximize, PlayCircle, Rocket, Save, Timer, Volume2 } from 'lucide-react'
import { api } from '../lib/api'
import { useNow } from '../lib/hooks'
import { BTN_DARK, BTN_LIGHT, CARD, INPUT } from './shared'

const pad = (n) => String(n).padStart(2, '0')
/** A moment as the date-and-time box wants it, in this device's own time zone. */
const toBox = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
const fromBox = (text) => (text ? new Date(text).toISOString() : null)
const long = (ms) => new Date(ms).toLocaleString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' })
/** "2 days 3 hours", "4 hours 10 minutes", "50 seconds". */
function span(seconds) {
  const units = [
    [86400, 'day'],
    [3600, 'hour'],
    [60, 'minute'],
    [1, 'second'],
  ]
  const parts = []
  let rest = seconds
  for (const [size, name] of units) {
    const count = Math.floor(rest / size)
    rest -= count * size
    if (count || (name === 'second' && parts.length === 0)) parts.push(`${count} ${name}${count === 1 ? '' : 's'}`)
    if (parts.length === 2) break
  }
  return parts.join(' ')
}

function Switch({ checked, onChange, label, hint, icon: Icon }) {
  return (
    <label className="flex cursor-pointer items-start gap-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f2f1f9]">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{label}</span>
        <span className="mt-0.5 block text-sm text-ink/65">{hint}</span>
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="relative mt-1 h-7 w-12 shrink-0 rounded-full bg-ink/20 transition-colors after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-[#12995a] peer-checked:after:translate-x-5 peer-focus-visible:ring-4 peer-focus-visible:ring-azure/30"
      />
    </label>
  )
}

export default function Launch({ token, onSignedOut }) {
  const [saved, setSaved] = useState(null) // what the server holds: { enabled, at, sound, active, now, previewKey }
  const [offset, setOffset] = useState(0) // how far the server's clock is ahead of this device's
  const [draft, setDraft] = useState(null) // what is on the screen: { enabled, at (as the box holds it), sound }
  const [busy, setBusy] = useState(null) // 'save' | 'launch'
  const [problem, setProblem] = useState(null)
  const [note, setNote] = useState(null)
  const now = useNow(1000) + offset

  const take = useCallback((answer, { keepDraft = false } = {}) => {
    setSaved(answer)
    setOffset(new Date(answer.now).getTime() - Date.now())
    if (!keepDraft) setDraft({ enabled: answer.enabled, at: toBox(answer.at), sound: answer.sound })
  }, [])
  const failed = useCallback(
    (failure, message) => {
      if (failure.status === 401) onSignedOut()
      else setProblem(message)
    },
    [onSignedOut],
  )

  useEffect(() => {
    let gone = false
    api('/admin/launch', { admin: token }).then(
      (answer) => !gone && take(answer),
      (failure) => !gone && failed(failure, 'The launch settings could not be loaded. Check that the application server is running, then refresh.'),
    )
    return () => {
      gone = true
    }
  }, [token, take, failed])

  if (!saved || !draft) {
    return problem ? (
      <p role="alert" className="rounded-xl bg-flame px-4 py-3 font-semibold text-white">
        {problem}
      </p>
    ) : (
      <LoaderCircle aria-label="Loading" className="size-8 animate-spin text-ink/50" />
    )
  }

  const at = saved.at ? new Date(saved.at).getTime() : null
  const left = at == null ? null : Math.ceil((at - now) / 1000)
  const covering = saved.enabled && (at == null || left > 0)
  const launching = covering && left != null && left <= 20
  const changed = draft.enabled !== saved.enabled || draft.sound !== saved.sound || draft.at !== toBox(saved.at)
  const draftPast = draft.enabled && draft.at && new Date(draft.at).getTime() <= now

  const save = async (event) => {
    event.preventDefault()
    setBusy('save')
    setProblem(null)
    setNote(null)
    try {
      take(await api('/admin/launch', { method: 'PUT', admin: token, body: { enabled: draft.enabled, at: fromBox(draft.at), sound: draft.sound } }))
      setNote('Saved. Open pages pick the change up within five seconds.')
    } catch (failure) {
      failed(failure, 'The changes could not be saved. Try again.')
    } finally {
      setBusy(null)
    }
  }

  const launchNow = async () => {
    if (!window.confirm('Launch the website now?\n\nEvery launch screen that is open counts down the last seconds, and then the website opens for everyone.')) return
    setBusy('launch')
    setProblem(null)
    setNote(null)
    try {
      take(await api('/admin/launch/now', { method: 'POST', admin: token }))
    } catch (failure) {
      failed(failure, failure.code === 'not_active' ? 'The launch screen is not on, so there is nothing to launch. Switch it on and save first.' : 'The launch could not be started. Try again.')
    } finally {
      setBusy(null)
    }
  }

  const status = !saved.enabled
    ? { tone: 'bg-white', dot: '#8a8799', title: 'The launch screen is off', text: 'Visitors see the website as usual.' }
    : launching
      ? { tone: 'bg-sun', dot: '#0e0b26', title: `Launching: the website opens in ${span(Math.max(0, left))}`, text: 'Every open launch screen is counting down the last seconds.' }
      : covering && at != null
        ? { tone: 'bg-[#dcf5e8]', dot: '#12995a', title: 'The launch screen is on', text: `Visitors see the clock counting down. The website opens by itself on ${long(at)}, in ${span(left)}.` }
        : covering
          ? { tone: 'bg-[#dcf5e8]', dot: '#12995a', title: 'The launch screen is on', text: 'Visitors see the clock and “Launching soon”. The website stays hidden until you press Launch now, or set a time below.' }
          : { tone: 'bg-[#e4ecff]', dot: '#2f7bff', title: 'The website has been launched', text: `It opened on ${long(at)}. Visitors see the website. To use the launch screen again, set a new time below.` }

  const link = (href) => ({ href, target: '_blank', rel: 'noreferrer', className: `${BTN_LIGHT} justify-start` })

  return (
    <div className="grid gap-5 xl:grid-cols-[1.25fr_1fr]">
      <div className="space-y-5">
        <section aria-live="polite" className={`flex items-start gap-4 rounded-2xl border border-ink/[0.08] p-5 sm:p-6 ${status.tone}`}>
          <span aria-hidden="true" className="mt-1.5 size-3.5 shrink-0 rounded-full" style={{ backgroundColor: status.dot }} />
          <div>
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{status.title}</h2>
            <p className="mt-1 text-ink/75">{status.text}</p>
          </div>
        </section>

        <form onSubmit={save} className={`${CARD} space-y-6 p-5 sm:p-6`}>
          <h2 className="text-lg font-bold">Settings</h2>
          <Switch
            icon={Timer}
            label="Show the launch screen"
            hint="Everyone who opens the website sees a ticking clock instead of it, until the launch."
            checked={draft.enabled}
            onChange={(enabled) => setDraft((current) => ({ ...current, enabled }))}
          />

          <div className="flex items-start gap-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f2f1f9]">
              <Rocket aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <label htmlFor="launch-at" className="block font-bold">
                Launch date and time
              </label>
              <p id="launch-at-hint" className="mt-0.5 text-sm text-ink/65">
                The clock counts down to this moment and the website opens by itself. Leave it empty to launch by hand with the Launch now button. The time is by this device&rsquo;s clock.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <input
                  id="launch-at"
                  type="datetime-local"
                  aria-describedby="launch-at-hint"
                  value={draft.at}
                  onChange={(event) => setDraft((current) => ({ ...current, at: event.target.value }))}
                  className={`${INPUT} max-w-xs`}
                />
                {draft.at && (
                  <button type="button" onClick={() => setDraft((current) => ({ ...current, at: '' }))} className={BTN_LIGHT}>
                    Clear
                  </button>
                )}
              </div>
              {draftPast && <p className="mt-2 rounded-lg bg-[#fff1d6] px-3 py-2 text-sm font-semibold">This time has already passed, so visitors would see the website, not the launch screen.</p>}
            </div>
          </div>

          <Switch
            icon={Volume2}
            label="Ticking sound"
            hint="The clock ticks, and the last ten seconds get a drum beat. It plays by itself. A browser stays silent until the page has been touched once, so on a screen nobody has touched the sound begins at the first tap, click or key press (the guest's Launch button counts)."
            checked={draft.sound}
            onChange={(sound) => setDraft((current) => ({ ...current, sound }))}
          />

          <div className="flex flex-wrap items-center gap-3 border-t border-ink/10 pt-5">
            <button type="submit" disabled={!changed || busy !== null} className={BTN_DARK}>
              {busy === 'save' ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Save aria-hidden="true" className="size-4" />}
              Save changes
            </button>
            {changed && <span className="text-sm font-semibold text-ink/60">You have changes that are not saved yet.</span>}
            {!changed && note && (
              <span role="status" className="text-sm font-semibold text-[#0a6238]">
                {note}
              </span>
            )}
          </div>
        </form>

        {problem && (
          <p role="alert" className="rounded-xl bg-flame px-4 py-3 font-semibold text-white">
            {problem}
          </p>
        )}
      </div>

      <div className="space-y-5">
        <section className="relative overflow-hidden rounded-2xl bg-[linear-gradient(140deg,#1d1360_0%,#0e0b26_75%)] p-5 text-white sm:p-6">
          <div aria-hidden="true" className="blob -right-16 -top-16 size-56 bg-flame/50" />
          <div className="relative">
            <h2 className="text-lg font-bold">Launch by hand</h2>
            <p className="mt-1 text-white/75">
              For a launch ceremony. Every launch screen that is open counts down the last seconds together, and then the website opens for everyone. It takes one minute from the press: the clock uncovers photographs of five of the fair's events, the National Art Competition first, naming each beside the clock, then counts the last ten seconds.
            </p>
            <button
              type="button"
              onClick={launchNow}
              disabled={!covering || launching || changed || busy !== null}
              className="mt-5 inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-sun px-5 py-4 text-xl font-bold text-ink transition-colors hover:bg-[#ffb300] disabled:opacity-50"
            >
              {busy === 'launch' ? <LoaderCircle aria-hidden="true" className="size-6 animate-spin" /> : <Rocket aria-hidden="true" className="size-6" />}
              {launching ? `Opens in ${span(Math.max(0, left))}` : 'Launch now'}
            </button>
            {!covering && <p className="mt-3 text-sm font-semibold text-white/65">Switch the launch screen on and save to use this button.</p>}
            {covering && changed && <p className="mt-3 text-sm font-semibold text-white/65">Save your changes first.</p>}

            {/* For a guest of honour: the whole screen, with nothing on it but one big button. */}
            <div className="mt-5 border-t border-white/15 pt-5">
              <h3 className="font-bold">A button for your guest</h3>
              <p className="mt-1 text-sm text-white/75">Fills the screen with one big Launch button for the guest of honour to press. The countdown and the website then follow on the same screen.</p>
              <a
                href="#/launch/guest"
                onClick={() => document.documentElement.requestFullscreen?.().catch(() => {})}
                className="mt-3 inline-flex w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-white/40 px-5 py-3 font-bold text-white transition-colors hover:border-white hover:bg-white hover:text-ink"
              >
                <Maximize aria-hidden="true" className="size-5" />
                Open the guest&rsquo;s button
              </a>
            </div>
          </div>
        </section>

        <section className={`${CARD} p-5 sm:p-6`}>
          <h2 className="text-lg font-bold">Look before visitors do</h2>
          <p className="mt-1 text-sm text-ink/65">Each opens in a new tab and changes nothing for visitors.</p>
          <div className="mt-4 grid gap-2">
            <a {...link('/?launch=preview')}>
              <Eye aria-hidden="true" className="size-4" />
              See the launch screen
              <ExternalLink aria-hidden="true" className="ml-auto size-4 text-ink/45" />
            </a>
            <a {...link('/?launch=final')}>
              <PlayCircle aria-hidden="true" className="size-4" />
              Rehearse the last minute
              <ExternalLink aria-hidden="true" className="ml-auto size-4 text-ink/45" />
            </a>
            <a {...link(`/?preview=${saved.previewKey}`)}>
              <ExternalLink aria-hidden="true" className="size-4" />
              See the website behind the launch screen
              <ExternalLink aria-hidden="true" className="ml-auto size-4 text-ink/45" />
            </a>
          </div>
        </section>

        <section className={`${CARD} p-5 text-sm text-ink/75 sm:p-6`}>
          <h2 className="text-lg font-bold text-ink">Good to know</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>For the sound at a ceremony, open the website on the big screen and tap or click the page once before the launch. On the guest&rsquo;s button the press itself starts the sound.</li>
            <li>Pages that are already open hear about a change within five seconds; nobody has to refresh.</li>
            <li>This panel, the policy pages and applications already made are not affected by the launch screen.</li>
          </ul>
        </section>
      </div>
    </div>
  )
}
