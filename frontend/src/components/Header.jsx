import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import DriveImage from './DriveImage'
import ApplyButton from './ApplyButton'
import { Swatches } from './Palette'
import { assets, site } from '../data/site'
import { common, nav, paletteCopy } from '../data/content'
import { useLang } from '../lib/lang'

export function LangToggle() {
  const { lang, setLang } = useLang()
  const options = [
    { code: 'en', label: 'EN', name: 'English' },
    { code: 'kn', label: 'ಕನ್ನಡ', name: 'ಕನ್ನಡ' },
  ]
  return (
    <div role="group" aria-label="Language / ಭಾಷೆ" className="flex rounded-full border-2 border-white/20 p-0.5 text-sm">
      {options.map((o) => (
        <button
          key={o.code}
          type="button"
          lang={o.code}
          aria-pressed={lang === o.code}
          aria-label={o.name}
          onClick={() => setLang(o.code)}
          className={`rounded-full px-3 py-1 font-bold transition-colors ${
            lang === o.code ? 'bg-accent text-ink' : 'text-white/80 hover:bg-white/10 hover:text-white'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export default function Header() {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  const applyOpen = Date.now() <= new Date(site.applyDeadline).getTime()

  // While the full-screen menu is open, hold the page still and let Escape close it.
  useEffect(() => {
    if (!open) return
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 rounded-full border-2 border-white/15 bg-ink/85 px-2 text-white shadow-[0_12px_30px_-14px_rgb(0_0_0/0.7)] backdrop-blur-md">
          <a href="#top" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-full pr-2">
            <DriveImage id={assets.emblem} alt="" transparent eager className="size-10" />
            <span className="font-display text-base font-extrabold tracking-tight sm:text-lg">
              {t(common.name)} <span className="hidden text-accent sm:inline">2027</span>
            </span>
          </a>

          <nav aria-label="Main" className="hidden items-center gap-0.5 xl:flex">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-3.5 py-1.5 text-[0.95rem] font-semibold text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                {t(item)}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LangToggle />
            {applyOpen && (
              <span className="hidden md:block">
                <ApplyButton variant="compact" />
              </span>
            )}
            <button
              type="button"
              className="grid size-10 place-items-center rounded-full bg-white/10 hover:bg-white/20 xl:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label="Menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div id="mobile-nav" className="lattice fixed inset-0 z-30 overflow-y-auto bg-ink text-white xl:hidden">
          <nav aria-label="Main" className="mx-auto flex min-h-full max-w-xl flex-col px-6 pb-10 pt-24">
            <ul>
              {nav.map((item, i) => (
                <li key={item.href} className="rise border-b border-white/10" style={{ '--d': `${i * 45}ms` }}>
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="kn-roomy flex items-baseline gap-4 py-3.5 font-display text-4xl font-extrabold tracking-tight hover:text-accent"
                  >
                    <span aria-hidden="true" className="w-6 text-sm font-bold tabular-nums text-accent">
                      0{i + 1}
                    </span>
                    {t(item)}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex items-center gap-4">
              <span className="text-sm font-bold uppercase tracking-[0.16em] text-white/60">{t(paletteCopy.label)}</span>
              <Swatches />
            </div>
            {applyOpen && (
              <div className="mt-8 pr-2">
                <ApplyButton to="#competitions" onClick={() => setOpen(false)} className="w-full" />
              </div>
            )}
          </nav>
        </div>
      )}
    </>
  )
}
