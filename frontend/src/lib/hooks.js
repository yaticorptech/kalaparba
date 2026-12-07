import { useEffect, useRef, useState } from 'react'

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** [ref, inView]: flips to true once the element scrolls into view. */
export function useInView({ rootMargin = '0px 0px -8% 0px', threshold = 0.05 } = {}) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          io.disconnect()
        }
      },
      { rootMargin, threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [rootMargin, threshold])

  return [ref, inView]
}

const SECTION_IDS = ['about', 'highlights', 'apply', 'programme', 'gallery', 'brochure', 'visit']

/**
 * Where the reader is on the page: past the hero yet, close to the very end,
 * and which section is currently under the upper half of the screen.
 */
export function usePageScroll() {
  const [state, setState] = useState({ pastHero: false, nearEnd: false, section: null })

  useEffect(() => {
    const update = () => {
      const vh = window.innerHeight
      const max = document.documentElement.scrollHeight - vh
      const heroBottom = document.getElementById('top')?.getBoundingClientRect().bottom ?? 0
      let section = null
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= vh * 0.45) section = id
      }
      const next = { pastHero: heroBottom < vh * 0.3, nearEnd: window.scrollY > max - 120, section }
      setState((prev) =>
        prev.pastHero === next.pastHero && prev.nearEnd === next.nearEnd && prev.section === next.section ? prev : next,
      )
    }
    // Measure at most once per frame, however many scroll events arrive.
    let frame = 0
    const schedule = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0
          update()
        })
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return state
}

/**
 * [ref, progress]: progress runs 0 → 1 while the element travels up the screen,
 * from `from` to `to` (fractions of the screen height, measured from the top).
 * It never runs backwards, so whatever it draws stays drawn.
 */
export function useDrawProgress({ from = 0.92, to = 0.42 } = {}) {
  const ref = useRef(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReducedMotion()) {
      setProgress(1)
      return
    }
    let frame = 0
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    const stop = () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
    function measure() {
      frame = 0
      const vh = window.innerHeight
      const next = Math.min(1, Math.max(0, (vh * from - el.getBoundingClientRect().top) / (vh * (from - to))))
      setProgress((prev) => Math.max(prev, next))
      if (next >= 1) stop()
    }
    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      stop()
    }
  }, [from, to])

  return [ref, progress]
}

/** Props for a `.tilt` element that leans towards the mouse. */
export function useTilt(max = 7) {
  const ref = useRef(null)
  const set = (rx, ry) => {
    ref.current?.style.setProperty('--rx', `${rx}deg`)
    ref.current?.style.setProperty('--ry', `${ry}deg`)
  }
  return {
    ref,
    onPointerMove: (e) => {
      if (e.pointerType !== 'mouse' || !ref.current) return
      const r = ref.current.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      set(-py * max * 2, px * max * 2)
    },
    onPointerLeave: () => set(0, 0),
  }
}

/** The current time, refreshed on an interval. */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}
