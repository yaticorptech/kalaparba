// The guest of honour's launch button, for a launch ceremony.
//
// The organisers open it from their panel (Launch screen > "Open the guest's button"). It
// fills the screen with nothing but one big button. When the guest presses it, every launch
// screen that is open counts down the last seconds, and this screen shows that same
// countdown and then the website. It does what "Launch now" does; only the look differs.
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ExternalLink, LoaderCircle, Maximize, Minimize, Rocket } from 'lucide-react'
import StringLights from '../components/StringLights'
import { launch as copy } from '../data/launch'
import { api } from '../lib/api'
import { useNow } from '../lib/hooks'
import { LangProvider, useLang } from '../lib/lang'
import LaunchScreen, { LaunchTitle } from './LaunchScreen'
import { createSound } from './sound'

const ASK_EVERY_MS = 5000
// As big as the screen allows, leaving room on a short one for the name above and the invitation below.
const BUTTON_SIZE = 'max(9rem, min(54vmin, 24rem, 100dvh - 22rem))'
const QUIET_BUTTON = 'inline-flex items-center gap-2 rounded-full border-2 border-white/25 bg-ink/60 px-3.5 py-1.5 text-sm font-bold text-white/75 transition-colors hover:border-white hover:text-white'

function Stage({ token, onExit, onSignedOut }) {
  const { lang, setLang, t } = useLang()
  const [saved, setSaved] = useState(null) // what the server holds: { enabled, at, sound, now }
  const [offset, setOffset] = useState(0) // how far the server's clock is ahead of this device's
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState(null)
  const [playing, setPlaying] = useState(false) // the countdown has taken over the screen
  const [full, setFull] = useState(() => Boolean(document.fullscreenElement))
  const sound = useRef(null)
  const now = useNow(1000) + offset

  const take = useCallback((answer) => {
    setSaved(answer)
    setOffset(new Date(answer.now).getTime() - Date.now())
  }, [])

  // Ask now, then every few seconds, so the page knows if the organisers change something elsewhere.
  useEffect(() => {
    if (playing) return undefined
    let gone = false
    const ask = () =>
      api('/admin/launch', { admin: token }).then(
        (answer) => !gone && (take(answer), setProblem(null)),
        (failure) => !gone && (failure.status === 401 ? onSignedOut() : setProblem('The server could not be reached. Check the connection.')),
      )
    ask()
    const timer = setInterval(ask, ASK_EVERY_MS)
    return () => {
      gone = true
      clearInterval(timer)
    }
  }, [token, playing, take, onSignedOut])

  // The language of the launch screen is the visitor's own choice; the organisers' pages are in English.
  useEffect(() => () => (document.documentElement.lang = 'en'), [])
  useEffect(() => () => sound.current?.close(), [])
  useEffect(() => {
    const changed = () => setFull(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', changed)
    return () => document.removeEventListener('fullscreenchange', changed)
  }, [])

  const at = saved?.at ? new Date(saved.at).getTime() : null
  const left = at == null ? null : Math.ceil((at - now) / 1000)
  const covering = Boolean(saved?.enabled) && (at == null || left > 0)
  // The last seconds have begun (pressed here, or by an organiser elsewhere): show them.
  useEffect(() => {
    if (covering && left != null && left <= 20) setPlaying(true)
  }, [covering, left])

  const press = async () => {
    if (busy) return
    setBusy(true)
    setProblem(null)
    // The sound has to be started inside the press itself, or the browser keeps the countdown silent.
    if (saved.sound && !sound.current) {
      sound.current = createSound()
      sound.current.unlock()
    }
    try {
      take(await api('/admin/launch/now', { method: 'POST', admin: token }))
      setPlaying(true)
    } catch (failure) {
      if (failure.status === 401) return onSignedOut()
      setProblem(failure.code === 'not_active' ? null : 'The launch could not be started. Press the button again.')
      if (failure.code === 'not_active') api('/admin/launch', { admin: token }).then(take, () => {})
      setBusy(false)
    }
  }

  const leave = () => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
    onExit()
  }
  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen?.() : document.documentElement.requestFullscreen?.())?.catch(() => {})

  if (playing && at != null) {
    // When the launch has played out, this screen shows the website like every other.
    return <LaunchScreen at={at} offset={offset} wantSound={saved.sound} sound={sound.current} onDone={() => window.location.assign('/')} />
  }

  return (
    <main className="launch fixed inset-0 z-[60] flex flex-col overflow-y-auto overflow-x-hidden bg-ink text-white">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="lattice absolute inset-0" />
        <div className="blob -left-32 -top-24 size-[30rem] bg-flame/45" />
        <div className="blob -bottom-40 -right-24 size-[34rem] bg-azure/45" />
        <div className="blob left-1/3 top-1/2 size-80 bg-berry/30" />
        <div className="grain absolute inset-0" />
      </div>
      <StringLights className="fixed inset-x-0 top-0 z-[1]" />

      {/* For the organiser who set the screen up; kept quiet so the guest sees only the button. */}
      <div className="relative z-[2] flex items-center justify-between gap-3 px-4 pt-14 sm:px-8 sm:pt-16">
        <button type="button" onClick={leave} className={QUIET_BUTTON}>
          <ArrowLeft aria-hidden="true" className="size-4" />
          Organisers
        </button>
        <div className="flex items-center gap-2">
          <div role="group" aria-label={t(copy.language)} className="flex rounded-full border-2 border-white/25 bg-ink/60 p-0.5 text-sm font-bold">
            {[
              ['en', 'EN'],
              ['kn', 'ಕನ್ನಡ'],
            ].map(([key, name]) => (
              <button key={key} type="button" lang={key} aria-pressed={lang === key} onClick={() => setLang(key)} className={`rounded-full px-3 py-1 transition-colors ${lang === key ? 'bg-white text-ink' : 'text-white/75 hover:text-white'}`}>
                {name}
              </button>
            ))}
          </div>
          {document.documentElement.requestFullscreen && (
            <button type="button" onClick={toggleFull} aria-label={full ? 'Leave full screen' : 'Fill the screen'} title={full ? 'Leave full screen' : 'Fill the screen'} className="grid size-10 place-items-center rounded-full border-2 border-white/25 bg-ink/60 text-white/75 transition-colors hover:border-white hover:text-white">
              {full ? <Minimize aria-hidden="true" className="size-5" /> : <Maximize aria-hidden="true" className="size-5" />}
            </button>
          )}
        </div>
      </div>

      <div className="relative z-[2] flex flex-1 flex-col items-center justify-center gap-[5vmin] px-4 pb-10 pt-4 text-center">
        <LaunchTitle />

        {!saved ? (
          problem ? (
            <p role="alert" className="rounded-2xl bg-flame px-5 py-3 text-lg font-semibold">{problem}</p>
          ) : (
            <LoaderCircle aria-label="Loading" className="size-10 animate-spin text-white/60" />
          )
        ) : covering ? (
          <>
            <div className="relative" style={{ '--b': BUTTON_SIZE }}>
              <span aria-hidden="true" className="guest-ring absolute inset-0 rounded-full border-4 border-sun" />
              <span aria-hidden="true" className="guest-ring absolute inset-0 rounded-full border-4 border-sun" />
              <button
                type="button"
                onClick={press}
                disabled={busy}
                className="guest-button relative grid size-[var(--b)] place-items-center rounded-full border-[0.4rem] border-ink bg-[radial-gradient(circle_at_34%_26%,#ff9a82_0%,#ff4a2e_48%,#d6321a_100%)] text-white focus-visible:outline-4 focus-visible:outline-offset-8 focus-visible:outline-sun"
              >
                <span className="flex flex-col items-center gap-[calc(var(--b)*0.03)]">
                  {busy ? <LoaderCircle aria-hidden="true" className="size-[calc(var(--b)*0.21)] animate-spin" /> : <Rocket aria-hidden="true" className="size-[calc(var(--b)*0.21)]" />}
                  <span className="kn-roomy font-display text-[length:calc(var(--b)*0.14)] font-extrabold uppercase leading-none tracking-tight [text-shadow:0.06em_0.06em_0_rgb(14_11_38/0.55)]">{t(busy ? copy.guest.starting : copy.guest.button)}</span>
                </span>
              </button>
            </div>
            <p className="kn-roomy mt-[2vmin] max-w-2xl font-display text-[min(5vmin,2.25rem)] font-extrabold leading-tight text-sun">{t(copy.guest.invite)}</p>
            {problem && (
              <p role="alert" className="rounded-2xl bg-flame px-5 py-3 text-lg font-semibold">{problem}</p>
            )}
          </>
        ) : (
          // Nothing for a guest to press: a word to the organiser instead.
          <div className="max-w-lg rounded-3xl border-2 border-white/20 bg-ink/70 p-6 sm:p-8">
            <h2 className="text-2xl font-bold">{saved.enabled ? 'The website has been launched' : 'The launch screen is switched off'}</h2>
            <p className="mt-2 text-white/75">
              {saved.enabled
                ? 'Visitors already see the website, so there is nothing left to launch. To hold a launch again, set a new time or clear it in the launch settings.'
                : 'The button launches the website from behind the launch screen. Switch the launch screen on in the launch settings and save, then come back here.'}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={leave} className="inline-flex items-center gap-2 rounded-full bg-sun px-5 py-2.5 font-bold text-ink hover:bg-[#ffb300]">
                <ArrowLeft aria-hidden="true" className="size-4" />
                Launch settings
              </button>
              {saved.enabled && (
                <a href="/" className="inline-flex items-center gap-2 rounded-full border-2 border-white/40 px-5 py-2.5 font-bold hover:border-white">
                  Open the website
                  <ExternalLink aria-hidden="true" className="size-4" />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

export default function GuestLaunch(props) {
  return (
    <LangProvider>
      <Stage {...props} />
    </LangProvider>
  )
}
