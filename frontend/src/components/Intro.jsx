import { useState } from 'react'
import PaintEdge from './PaintEdge'
import { prefersReducedMotion } from '../lib/hooks'

// Three coats of paint, peeled off one after another to reveal the page.
const COATS = [
  { colour: 'bg-sun', z: 'z-[63]', delay: 380 },
  { colour: 'bg-flame', z: 'z-[62]', delay: 500 },
  { colour: 'bg-azure', z: 'z-[61]', delay: 620 },
]

/** How long the hero waits before its own entrance, so it plays as the last coat lifts. */
export const INTRO_MS = 1050

export default function Intro() {
  const [done, setDone] = useState(prefersReducedMotion)
  if (done) return null
  return (
    <div aria-hidden="true">
      {COATS.map((coat, i) => (
        <div
          key={coat.colour}
          className={`intro-coat fixed inset-0 ${coat.z} ${coat.colour}`}
          style={{ '--d': `${coat.delay}ms` }}
          onAnimationEnd={i === COATS.length - 1 ? () => setDone(true) : undefined}
        >
          {i === 0 && (
            <span className="absolute inset-0 grid place-items-center">
              <span className="intro-kite size-20 rounded-xl border-[5px] border-ink bg-white sm:size-24" />
            </span>
          )}
          <PaintEdge kind="drip" className={`top-full! h-20! sm:h-28! ${coat.colour}`} />
        </div>
      ))}
    </div>
  )
}
