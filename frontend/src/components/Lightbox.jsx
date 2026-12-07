import { useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react'
import { driveImage, driveThumb, driveView } from '../lib/drive'
import { useLang } from '../lib/lang'
import { common } from '../data/content'

/**
 * Full-screen viewer. `items` is [{ id, alt, caption? }]; `index` is the open
 * item or null. Arrow keys and swipes move between items; Escape closes.
 */
export default function Lightbox({ items, index, onIndex, onClose }) {
  const { t } = useLang()
  const closeRef = useRef(null)
  const touchX = useRef(null)
  const open = index !== null && index !== undefined
  const count = items.length

  const step = useCallback(
    (delta) => onIndex((index + delta + count) % count),
    [index, count, onIndex],
  )

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = overflow
      previouslyFocused?.focus?.()
    }
    // Only when the viewer opens or closes, not on every slide change.
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft') step(-1)
      else if (e.key === 'ArrowRight') step(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose, step])

  // Warm the neighbouring images so stepping feels instant.
  useEffect(() => {
    if (!open || count < 2) return
    for (const d of [1, -1]) {
      const img = new Image()
      img.referrerPolicy = 'no-referrer'
      img.src = driveImage(items[(index + d + count) % count].id, 1600)
    }
  }, [open, index, count, items])

  if (!open) return null
  const item = items[index]

  // Rendered on <body> so it sits above the sticky header.
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.alt}
      className="fixed inset-0 z-50 flex flex-col bg-ink/95 backdrop-blur-md"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        touchX.current = null
        if (Math.abs(dx) > 50 && count > 1) step(dx < 0 ? 1 : -1)
      }}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3 text-white">
        <p className="rounded-full bg-accent px-3 py-1 font-display text-sm font-extrabold tabular-nums text-ink" aria-live="polite">
          {index + 1} / {count}
        </p>
        <div className="flex items-center gap-1">
          <a
            href={driveView(item.id)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm hover:bg-white/10"
          >
            <ExternalLink aria-hidden="true" className="size-4" />
            <span className="hidden sm:inline">{t(common.openInDrive)}</span>
            <span className="sm:hidden">Drive</span>
          </a>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t(common.close)}
            className="grid size-10 place-items-center rounded-full hover:bg-white/10"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>

      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <img
          key={item.id}
          src={driveImage(item.id, 1600)}
          alt={item.alt}
          referrerPolicy="no-referrer"
          onError={(e) => {
            if (!e.currentTarget.dataset.fallback) {
              e.currentTarget.dataset.fallback = '1'
              e.currentTarget.src = driveThumb(item.id, 1600)
            }
          }}
          className="rise max-h-full max-w-full rounded-lg border-[3px] border-white object-contain shadow-[8px_8px_0_0_var(--accent)]"
        />
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label={t(common.previous)}
              className="absolute left-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border-2 border-ink bg-accent text-ink transition-transform hover:scale-110 sm:left-4"
            >
              <ChevronLeft aria-hidden="true" className="size-6" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label={t(common.next)}
              className="absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border-2 border-ink bg-accent text-ink transition-transform hover:scale-110 sm:right-4"
            >
              <ChevronRight aria-hidden="true" className="size-6" />
            </button>
          </>
        )}
      </div>

      <p className="min-h-12 px-6 py-3 text-center text-sm font-medium text-white/85">{item.caption}</p>
    </div>,
    document.body,
  )
}
