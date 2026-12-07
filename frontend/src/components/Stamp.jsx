import { useId } from 'react'

/** A round rubber stamp: `text` runs around the spinning ring, `children` sit still in the middle. */
export default function Stamp({ text, children, className = '', disc = '#0e0b26', ink = '#ffffff', centre = 'bg-accent text-ink' }) {
  const id = useId()
  return (
    <div className={`relative grid aspect-square place-items-center ${className}`}>
      <svg viewBox="0 0 200 200" aria-hidden="true" className="spin-slow absolute inset-0 size-full">
        <circle cx="100" cy="100" r="97" fill={disc} stroke={ink} strokeWidth="2.5" />
        <defs>
          <path id={id} d="M100,100 m-75,0 a75,75 0 1,1 150,0 a75,75 0 1,1 -150,0" />
        </defs>
        <text fill={ink} fontSize="16.5" fontWeight="800" letterSpacing="1.5" style={{ fontFamily: 'var(--font-display)' }}>
          <textPath href={`#${id}`} textLength="464">
            {text}
          </textPath>
        </text>
      </svg>
      <div className={`relative grid size-[52%] place-items-center rounded-full border-[2.5px] border-ink p-1 text-center font-display font-extrabold leading-tight ${centre}`}>
        {children}
      </div>
    </div>
  )
}
