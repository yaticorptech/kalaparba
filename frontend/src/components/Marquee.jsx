/**
 * An endless horizontal ticker. The content is rendered twice so the loop
 * has no seam; `children` may be a function of the copy index (0 or 1) so
 * the second copy can keep its buttons out of the tab order.
 */
export default function Marquee({ children, speed = 40, reverse = false, pausable = false, className = '' }) {
  const render = (copy) => (typeof children === 'function' ? children(copy) : children)
  return (
    <div
      className={`flex overflow-hidden ${reverse ? 'marquee-reverse' : ''} ${pausable ? 'marquee-pausable' : ''} ${className}`}
      style={{ '--speed': `${speed}s` }}
    >
      {[0, 1].map((copy) => (
        <div key={copy} aria-hidden={copy === 1 ? 'true' : undefined} className="marquee-track flex min-w-full shrink-0 items-center justify-around">
          {render(copy)}
        </div>
      ))}
    </div>
  )
}
