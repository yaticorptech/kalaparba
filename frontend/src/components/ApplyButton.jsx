import { ArrowUpRight, Brush, Phone } from 'lucide-react'
import { site } from '../data/site'
import { common } from '../data/content'
import { form } from '../data/apply-form'
import { useApply } from '../apply/ApplyProvider'
import { useLang } from '../lib/lang'

// accent: for dark backgrounds. ink: for light or yellow backgrounds. compact: the header pill.
const STYLES = {
  accent: 'pane pane-lift bg-accent text-ink px-6 py-3.5 text-base',
  ink: 'pane pane-lift bg-ink text-white px-6 py-3.5 text-base',
  compact: 'bg-accent text-ink px-4 py-2 text-sm transition-transform hover:scale-105',
}
const SHADOWS = { accent: 'var(--color-canvas)', ink: '#ffffff' }

/**
 * The main call to action, named "Participate in competition" at full size.
 * Opens the online application form. If the
 * application server is not there (or cannot take payments), it falls back to
 * the Google Form in `site.registrationUrl`, or to dialling the organisers
 * (the compact pill simply disappears in that last case).
 * `shadow` replaces the colour of the offset shadow (for a button on a white panel).
 * `label` replaces the full-size wording: a bilingual { en, kn } pair.
 * `to` turns it into a plain link down the page (for example "#competitions"),
 * for a button that should lead to the two competitions and not start anything itself.
 * `category` ('senior' or 'junior') opens the form already set to that competition;
 * 'mehendi' and 'rangoli' open those competitions' registrations, and 'stall' the stall booking. The Rangoli competition is free,
 * so its button works whenever the server is taking names, payments or not; the Mehendi competition's
 * works until its own last date, which is after the art competition's.
 */
export default function ApplyButton({ variant = 'accent', shadow, label = form.participate, to, category, onClick, className = '' }) {
  const { t } = useLang()
  const { ready, online: paying, rangoliOpen, mehendiOpen, openForm } = useApply()
  const online = category === 'rangoli' ? rangoliOpen : category === 'mehendi' ? mehendiOpen : paying
  const props = {
    className: `inline-flex items-center justify-center gap-2 rounded-full font-bold ${STYLES[variant]} ${className}`,
    style: (shadow ?? SHADOWS[variant]) ? { '--pane-shadow': shadow ?? SHADOWS[variant] } : undefined,
  }

  // The small pill in the header and the deadline strip waits until the server has said whether
  // there is a form to open, and is left out when there is none: the organisers do not want a
  // "Call to apply" button there.
  const compact = variant === 'compact'
  if (compact && (!ready || !(online || site.registrationUrl))) return null

  if (to) {
    return (
      <a href={to} onClick={onClick} {...props}>
        <Brush aria-hidden="true" className="size-4" />
        {t(compact ? form.applyShort : label)}
      </a>
    )
  }
  if (online) {
    return (
      <button type="button" onClick={() => openForm(category)} {...props}>
        <Brush aria-hidden="true" className="size-4" />
        {t(compact ? form.applyShort : label)}
      </button>
    )
  }
  if (site.registrationUrl) {
    return (
      <a href={site.registrationUrl} target="_blank" rel="noreferrer" {...props}>
        {t(common.apply)}
        <ArrowUpRight aria-hidden="true" className="size-4" />
      </a>
    )
  }
  return (
    <a href={`tel:+91${site.phone}`} {...props}>
      <Phone aria-hidden="true" className="size-4" />
      {t(label)}
    </a>
  )
}
