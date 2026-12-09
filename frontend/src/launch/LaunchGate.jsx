// Stands in front of the website and asks the server whether it has been
// launched yet. Until it has, visitors get the launch screen instead of the
// website. The organisers switch the screen on, set the time and press
// "Launch now" from their panel (/admin, Launch screen).
//
// Three addresses are for the organisers (their panel links to them):
//   /?preview=<key>    the website itself, while the launch screen is covering it
//   /?launch=preview   the launch screen as visitors see it, or would see it
//   /?launch=final     a rehearsal of the last minute and the opening
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { api } from '../lib/api'

const LaunchScreen = lazy(() => import('./LaunchScreen'))

const REMEMBER_KEY = 'kalaparba-launched'
const ASK_EVERY_MS = 5000 // how soon a showing screen hears that the organisers pressed Launch now
const GIVE_UP_MS = 3500 // with no answer from the server, show the website
const REHEARSAL_SECONDS = 63 // a few seconds of the plain clock, then the last minute

const remembered = () => {
  try {
    return localStorage.getItem(REMEMBER_KEY) === '1'
  } catch {
    return false
  }
}
const remember = (launched) => {
  try {
    if (launched) localStorage.setItem(REMEMBER_KEY, '1')
    else localStorage.removeItem(REMEMBER_KEY)
  } catch {
    // Not being able to remember only means asking again next time.
  }
}

/** A dark page while the answer is on its way, so the website never flashes up before a launch. */
const Waiting = () => (
  <div className="fixed inset-0 z-[70] grid place-items-center bg-ink">
    <span role="status" aria-label="Loading" className="launch-wait size-10 rounded-full border-4 border-white/15 border-t-sun" />
  </div>
)

export default function LaunchGate({ children }) {
  const [query] = useState(() => new URLSearchParams(window.location.search))
  const demo = ['preview', 'final'].includes(query.get('launch')) ? query.get('launch') : null
  const key = query.get('preview')

  // 'asking' | 'launch' | 'site'. A browser that has seen the website open goes straight to it,
  // and is only sent back to the launch screen if the server says it is on again.
  const [stage, setStage] = useState(() => (!demo && remembered() ? 'site' : 'asking'))
  const [launch, setLaunch] = useState(null) // { at, offset, sound }
  const stageNow = useRef(stage)
  const opened = useRef(false) // the launch has played out here: nothing can bring the screen back
  stageNow.current = stage

  useEffect(() => {
    let gone = false
    let timer

    const ask = async () => {
      let answer
      try {
        answer = await api(`/launch${key ? `?preview=${encodeURIComponent(key)}` : ''}`)
      } catch (failure) {
        // A server that answers, but not this question (an older version of it), has no launch screen.
        return failure.status ? { active: false, launched: false, at: null, offset: 0, sound: true, unknown: true } : null
      }
      if (gone) return null
      const offset = new Date(answer.now).getTime() - Date.now()
      const at = answer.at ? new Date(answer.at).getTime() : null
      return { active: answer.active, launched: at != null && at <= Date.now() + offset, at, offset, sound: answer.sound }
    }

    const follow = async () => {
      const answer = await ask()
      if (gone) return
      if (demo) {
        // The organisers' own look at the screen: nothing is asked again, and it closes with a button.
        const offset = answer?.offset ?? 0
        const rehearsal = Date.now() + offset + REHEARSAL_SECONDS * 1000
        const at = demo === 'final' ? rehearsal : answer?.at != null && !answer.launched ? answer.at : null
        setLaunch({ at, offset, sound: answer?.sound ?? true })
        setStage('launch')
        return
      }
      if (opened.current) return
      if (!answer) {
        // The server did not answer. A showing screen keeps asking; a first try is given up on below.
        if (stageNow.current !== 'site') timer = setTimeout(follow, ASK_EVERY_MS)
        return
      }
      if (answer.active) {
        remember(false)
        setLaunch({ at: answer.at, offset: answer.offset, sound: answer.sound })
        setStage('launch')
        timer = setTimeout(follow, ASK_EVERY_MS)
        return
      }
      if (stageNow.current === 'launch' && answer.launched) {
        // The time has come: the screen that is showing plays the launch out by itself.
        setLaunch((current) => ({ ...current, at: answer.at, offset: answer.offset }))
        return
      }
      // Not on, or switched off while it was showing.
      if (!answer.unknown) remember(true)
      setStage('site')
    }

    follow()
    const giveUp = setTimeout(() => !gone && stageNow.current === 'asking' && setStage('site'), GIVE_UP_MS)
    return () => {
      gone = true
      clearTimeout(timer)
      clearTimeout(giveUp)
    }
  }, [demo, key])

  const open = () => {
    opened.current = true
    if (!demo) remember(true)
    setStage('site')
  }

  if (stage === 'site') return children
  if (stage === 'asking' || !launch) return <Waiting />
  return (
    <Suspense fallback={<Waiting />}>
      <LaunchScreen at={launch.at} offset={launch.offset} wantSound={launch.sound} preview={Boolean(demo)} onClose={open} onDone={open} />
    </Suspense>
  )
}
