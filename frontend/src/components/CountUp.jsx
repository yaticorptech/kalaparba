import { useEffect, useState } from 'react'
import { prefersReducedMotion, useInView } from '../lib/hooks'

/** Counts the number inside `value` ("3,000+", "₹60,000") up from zero when it scrolls into view. */
export default function CountUp({ value, duration = 1500 }) {
  const [ref, inView] = useInView()
  const match = value.match(/[\d,.]+/)
  const digits = match?.[0] ?? ''
  const target = Number(digits.replaceAll(',', '')) || 0
  const decimals = digits.includes('.') ? digits.split('.')[1].length : 0
  const [n, setN] = useState(0)

  useEffect(() => {
    if (!inView) return
    if (prefersReducedMotion()) {
      setN(target)
      return
    }
    let raf
    const t0 = performance.now()
    const tick = (now) => {
      const p = Math.min((now - t0) / duration, 1)
      setN(target * (1 - (1 - p) ** 3))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, target, duration])

  if (!match) return value
  const shown = n.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  return (
    <span ref={ref} className="tabular-nums">
      <span aria-hidden="true">{value.replace(digits, shown)}</span>
      <span className="sr-only">{value}</span>
    </span>
  )
}
