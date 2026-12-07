import { useEffect, useRef } from 'react'

/** A thin line of paint across the top that fills as you scroll. */
export default function ScrollProgress() {
  const ref = useRef(null)
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      ref.current.style.scale = `${max > 0 ? Math.min(window.scrollY / max, 1) : 0} 1`
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  return <div ref={ref} aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-accent" style={{ scale: '0 1' }} />
}
