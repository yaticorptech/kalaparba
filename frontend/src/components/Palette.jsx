import { PALETTE, useAccent } from '../lib/accent'
import { useLang } from '../lib/lang'
import { paletteCopy } from '../data/content'

/** The row of paint pots. Picking one recolours the whole site. */
export function Swatches({ className = '', size = 'size-7' }) {
  const { accent, setAccent } = useAccent()
  const { t } = useLang()
  return (
    <div role="group" aria-label={t(paletteCopy.label)} className={`flex items-center gap-2 ${className}`}>
      {PALETTE.map((paint) => {
        const selected = paint.key === accent
        return (
          <button
            key={paint.key}
            type="button"
            title={t(paint)}
            aria-label={t(paint)}
            aria-pressed={selected}
            onClick={() => setAccent(paint.key)}
            style={{ backgroundColor: paint.hex }}
            className={`${size} shrink-0 rounded-full border-[2.5px] transition-[scale,border-color] duration-200 hover:scale-125 ${
              selected ? 'scale-125 border-white shadow-[0_0_0_2px_#0e0b26]' : 'border-ink/70'
            }`}
          />
        )
      })}
    </div>
  )
}
