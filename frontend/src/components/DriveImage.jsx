import { useEffect, useRef, useState } from 'react'
import { ImageOff } from 'lucide-react'
import { TRANSPARENT_WIDTH, driveImage, driveRegion, driveSrcSet, driveThumb } from '../lib/drive'

const DEFAULT_WIDTHS = [320, 480, 800, 1200]

/**
 * An image loaded directly from Google Drive by file ID.
 * Tries Google's image server first, then Drive's thumbnail endpoint.
 * Shimmers while it loads, then sharpens in from a blur.
 * Pass `transparent` for logos with a see-through background.
 */
export default function DriveImage({
  id,
  alt,
  width = 800,
  widths = DEFAULT_WIDTHS,
  sizes = '(min-width: 1024px) 33vw, 100vw',
  eager = false,
  transparent = false,
  className = '',
  ...rest
}) {
  const [stage, setStage] = useState('primary') // primary -> fallback -> broken
  const [loaded, setLoaded] = useState(false)
  const ref = useRef(null)

  // An image served from cache can finish before React is listening.
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth > 0) setLoaded(true)
  }, [])

  if (stage === 'broken') {
    return (
      <span
        role="img"
        aria-label={alt}
        className={`grid place-items-center bg-black/10 ${className}`}
      >
        <ImageOff aria-hidden="true" className="size-6 opacity-60" />
      </span>
    )
  }

  const primary = stage === 'primary'
  const w = transparent ? TRANSPARENT_WIDTH : width
  const responsive = primary && !transparent
  return (
    <img
      src={primary ? driveImage(id, w) : driveThumb(id, w)}
      srcSet={responsive ? driveSrcSet(id, widths) : undefined}
      sizes={responsive ? sizes : undefined}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      referrerPolicy="no-referrer"
      ref={ref}
      onLoad={() => setLoaded(true)}
      onError={() => setStage(primary ? 'fallback' : 'broken')}
      className={`${transparent ? '' : loaded ? 'img-in' : 'img-wait'} ${className}`}
      {...rest}
    />
  )
}

/**
 * Shows only a rectangle of a Drive image (for artwork that shares a file
 * with other things, like the two wordmarks in kala.png).
 * `natural` is the size the `box` coordinates were measured on.
 */
export function DriveCrop({ id, natural, box, alt, width = 1200, eager = false, className = '', imgClassName = '' }) {
  const [loaded, setLoaded] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth > 0) setLoaded(true)
  }, [])
  const [x0, y0, x1, y1] = box
  const w = x1 - x0
  const h = y1 - y0
  return (
    <span
      className={`relative block overflow-hidden ${className}`}
      style={{ aspectRatio: `${w} / ${h}` }}
    >
      <img
        src={driveImage(id, width)}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        ref={ref}
        onLoad={() => setLoaded(true)}
        onError={(e) => {
          if (!e.currentTarget.dataset.fallback) {
            e.currentTarget.dataset.fallback = '1'
            e.currentTarget.src = driveThumb(id, width)
          }
        }}
        className={`absolute max-w-none transition-opacity duration-700 ${loaded ? '' : 'opacity-0'} ${imgClassName}`}
        style={{
          width: `${(natural[0] / w) * 100}%`,
          left: `${(-x0 / w) * 100}%`,
          top: `${(-y0 / h) * 100}%`,
        }}
      />
    </span>
  )
}

/**
 * A rectangle of a Drive image, cut out by Google's image server so only that
 * piece is downloaded (used for logos that live inside a large banner).
 * If the server ever refuses the crop, the whole image is loaded and cropped
 * in the page instead (DriveCrop).
 */
export function DriveRegion({ id, natural, box, alt, width = 600, eager = false, className = '' }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return <DriveCrop id={id} natural={natural} box={box} alt={alt} width={natural[0]} eager={eager} className={className} />
  }
  const [x0, y0, x1, y1] = box
  return (
    <img
      src={driveRegion(id, natural, box, width)}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`block ${className}`}
      style={{ aspectRatio: `${x1 - x0} / ${y1 - y0}` }}
    />
  )
}
