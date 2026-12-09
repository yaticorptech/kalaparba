import { Fragment } from 'react'

/** Wraps the `accent` words of a title: a brush stroke on light sections, coloured serif on dark ones. */
export function Accented({ text, accent, dark = false }) {
  const at = accent ? text.indexOf(accent) : -1
  if (at === -1) return text
  const after = text.slice(at + accent.length)
  // Punctuation straight after the accent stays on the line of its last word.
  const tail = after.match(/^\S*/)[0]
  const words = accent.split(' ')
  return (
    <>
      {text.slice(0, at)}
      {dark ? (
        <span className="accent-word font-serif font-normal italic text-accent">{accent}</span>
      ) : (
        // One pull of the brush per word, so a long accent can still wrap.
        words.map((word, i) => (
          <Fragment key={i}>
            {i > 0 && ' '}
            {i === words.length - 1 && tail ? (
              <span className="whitespace-nowrap">
                <span className="marker">{word}</span>
                {tail}
              </span>
            ) : (
              <span className="marker">{word}</span>
            )}
          </Fragment>
        ))
      )}
      {dark ? after : after.slice(tail.length)}
    </>
  )
}

/** The small pill above a heading. `icon` replaces the coloured tile (the hero puts the organiser's seal there). */
export function Eyebrow({ children, dark = false, tile = 'bg-flame', icon, className = '' }) {
  return (
    <p
      className={`inline-flex items-center gap-2.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.16em] ${
        dark ? 'border-white/25 bg-white/10 text-white' : 'border-ink bg-white text-ink'
      } ${className}`}
    >
      {icon ?? <span aria-hidden="true" className={`tile ${tile}`} />}
      {children}
    </p>
  )
}

/** `sub` is an optional line between the title and the lead (the name of the competition's awards, say). */
export default function SectionHeading({ eyebrow, title, accent, sub, lead, dark = false, tile, className = '' }) {
  return (
    <header className={`max-w-3xl ${className}`}>
      {eyebrow && (
        <Eyebrow dark={dark} tile={tile}>
          {eyebrow}
        </Eyebrow>
      )}
      <h2
        className={`mt-5 font-display text-4xl font-extrabold leading-[1.04] tracking-tight sm:text-5xl lg:text-6xl ${
          dark ? 'text-white' : 'text-ink'
        }`}
      >
        <Accented text={title} accent={accent} dark={dark} />
      </h2>
      {sub && <div className="mt-5">{sub}</div>}
      {lead && <p className={`mt-5 max-w-2xl text-lg ${dark ? 'text-white/75' : 'text-ink/75'}`}>{lead}</p>}
    </header>
  )
}
