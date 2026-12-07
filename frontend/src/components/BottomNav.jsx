import { Brush, CalendarDays, Images, MapPin, Sparkles } from 'lucide-react'
import { site } from '../data/site'
import { bottomNav } from '../data/content'
import { usePageScroll } from '../lib/hooks'
import { useLang } from '../lib/lang'

/** Thumb-reach shortcuts on phones. The item for the section you are in lights up. */
export default function BottomNav() {
  const { t } = useLang()
  const { section } = usePageScroll()
  const applyOpen = Date.now() <= new Date(site.applyDeadline).getTime()
  const items = [
    { id: 'programme', Icon: CalendarDays, label: bottomNav.programme },
    { id: 'gallery', Icon: Images, label: bottomNav.gallery },
    { id: 'visit', Icon: MapPin, label: bottomNav.map },
    applyOpen
      ? { id: 'apply', Icon: Brush, label: bottomNav.apply, primary: true }
      : { id: 'highlights', Icon: Sparkles, label: bottomNav.highlights },
  ]

  return (
    <nav aria-label={t(bottomNav.label)} className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 md:hidden">
      <ul className="grid grid-cols-4 gap-1 rounded-[1.75rem] border-2 border-white/15 bg-ink/92 p-1.5 text-white shadow-[0_12px_30px_-10px_rgb(0_0_0/0.8)] backdrop-blur-md">
        {items.map(({ id, Icon, label, primary }) => {
          const active = section === id
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active ? 'location' : undefined}
                className={`flex flex-col items-center gap-0.5 rounded-[1.25rem] px-1 py-1.5 text-[0.72rem] font-bold leading-tight transition-colors ${
                  primary ? 'bg-accent text-ink' : active ? 'bg-white/12 text-accent' : 'text-white/75'
                }`}
              >
                <Icon aria-hidden="true" className="size-5" />
                {t(label)}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
