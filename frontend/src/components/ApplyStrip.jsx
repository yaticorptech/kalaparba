import { useState } from 'react'
import { Clock, X } from 'lucide-react'
import ApplyButton from './ApplyButton'
import { site } from '../data/site'
import { apply, common } from '../data/content'
import { useApply } from '../apply/ApplyProvider'
import { usePageScroll } from '../lib/hooks'
import { useLang } from '../lib/lang'

const DAY = 24 * 60 * 60 * 1000
const STORAGE_KEY = 'kalaparba-strip-closed'

/**
 * A reminder that follows the reader until the deadline: days left and the
 * apply button. It steps aside in the hero, in the apply section itself and at
 * the foot of the page, and stays closed for the visit once dismissed.
 */
export default function ApplyStrip() {
  const { t } = useLang()
  const { ready, online } = useApply()
  // The apply button is only there when it has a form to open; without it the strip is just the reminder.
  const hasButton = ready && (online || Boolean(site.registrationUrl))
  const { pastHero, nearEnd, section } = usePageScroll()
  const [closed, setClosed] = useState(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEY) === '1'
    } catch {
      return false
    }
  })

  const left = new Date(site.applyDeadline).getTime() - Date.now()
  if (left < 0 || closed) return null
  const days = Math.floor(left / DAY)
  const visible = pastHero && !nearEnd && section !== 'apply'

  const close = () => {
    setClosed(true)
    try {
      sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // Without storage it simply comes back on the next page load.
    }
  }

  return (
    <aside
      inert={!visible}
      aria-label={t(apply.eyebrow)}
      className={`fixed inset-x-3 bottom-[5.75rem] z-20 pr-1.5 transition-[translate,opacity] duration-300 md:inset-x-auto md:bottom-4 md:right-4 ${
        visible ? '' : 'translate-y-[250%] opacity-0'
      }`}
    >
      <div className="pane flex items-center gap-2 rounded-full bg-canvas p-1.5" style={{ '--pane-shadow': 'var(--accent)' }}>
        <p className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-flame px-2.5 py-2 font-display text-xs font-extrabold leading-none text-white sm:px-3 sm:text-sm">
          <Clock aria-hidden="true" className="hidden size-4 sm:block" />
          {days === 0 ? t(apply.lastDay) : t(apply.daysLeft)(days)}
        </p>
        <p className={`whitespace-nowrap px-1 text-sm font-semibold text-ink ${hasButton ? 'hidden lg:block' : 'min-w-0 truncate max-sm:text-xs'}`}>
          {/* On a phone without the button there is room for the label only from 400px up; the date always shows. */}
          <span className={hasButton ? '' : 'max-[400px]:hidden'}>{t(apply.deadlineLabel)}: </span>
          <span className="font-bold">{t(apply.deadline)}</span>
        </p>
        <ApplyButton variant="compact" to="#competitions" className="ml-auto whitespace-nowrap border-2 border-ink px-3! text-xs! sm:px-4! sm:text-sm!" />
        <button
          type="button"
          onClick={close}
          aria-label={t(common.close)}
          className={`grid size-9 shrink-0 place-items-center rounded-full text-ink/70 hover:bg-ink/10 hover:text-ink ${hasButton ? '' : 'ml-auto'}`}
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>
    </aside>
  )
}
