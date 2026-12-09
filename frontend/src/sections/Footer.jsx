import { ArrowUp, Navigation, Phone } from 'lucide-react'
import DriveImage from '../components/DriveImage'
import Marquee from '../components/Marquee'
import { Swatches } from '../components/ArtKit'
import { assets, brand, site } from '../data/site'
import { common, footer, visit } from '../data/content'
import { POLICY_ORDER, policies, policyCopy } from '../data/policies'
import { useLang } from '../lib/lang'

const STRIPES = ['bg-flame', 'bg-sun', 'bg-azure', 'bg-leaf', 'bg-berry']

export default function Footer() {
  const { t } = useLang()
  return (
    <footer className="grain relative overflow-hidden bg-ink text-white">
      <div aria-hidden="true" className="flex h-3 border-y-[3px] border-ink">
        {STRIPES.map((colour) => (
          <span key={colour} className={`flex-1 ${colour}`} />
        ))}
      </div>
      <div aria-hidden="true" className="lattice absolute inset-0" />

      <div aria-hidden="true" className="relative pt-12 font-display text-[22vw] font-extrabold uppercase leading-none tracking-[-0.04em] sm:text-[9.5rem]">
        <Marquee speed={45}>
          <span className="outline-text whitespace-nowrap px-6 text-white/50">Kala Parba 2027</span>
          <span className="whitespace-nowrap px-6 text-accent">✦</span>
          <span className="outline-text whitespace-nowrap px-6 text-white/50">Art Beyond Boundaries</span>
          <span className="whitespace-nowrap px-6 text-accent">✦</span>
        </Marquee>
      </div>

      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr] lg:px-8">
        <div>
          <div className="flex items-center gap-4">
            <DriveImage id={assets.emblem} alt="" transparent className="size-20" />
            <div>
              <p className="font-display text-3xl font-extrabold tracking-tight">
                {t(common.name)} <span className="text-accent">2027</span>
              </p>
              <p className="text-white/65">{t(common.descriptor)}</p>
              <p className="mt-0.5 text-sm text-white/45">{t(footer.alsoWritten)}</p>
            </div>
          </div>
          <p className="mt-7 font-serif text-3xl italic text-accent">{t(common.tagline)}</p>
          <p className="mt-2 font-semibold text-white/80">
            {t(common.dates)} · {t(common.venue)}
          </p>
          <Swatches className="mt-6" />
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white/50">{t(footer.organisedBy)}</h2>
          <div className="mt-4 flex items-start gap-3">
            <img src={brand.seal} alt="" loading="lazy" className="size-14 shrink-0 rounded-full border-2 border-white bg-white" />
            <address className="not-italic">
              <span className="block font-bold">{t(common.organiser)}</span>
              <span className="mt-1 block text-sm leading-relaxed text-white/65">{t(site.address) || t(footer.organiserAddress)}</span>
            </address>
          </div>
          <p className="mt-5 text-white/65">{t(footer.occasion)}</p>

          <h2 className="mt-9 text-xs font-bold uppercase tracking-[0.16em] text-white/50">{t(footer.contact)}</h2>
          <a
            href={`tel:+91${site.phone}`}
            className="mt-3 inline-flex items-center gap-3 font-display text-3xl font-extrabold tracking-tight transition-colors hover:text-accent"
          >
            <span className="grid size-10 place-items-center rounded-full bg-accent text-ink">
              <Phone aria-hidden="true" className="size-5" />
            </span>
            {site.phoneDisplay}
          </a>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white/50">{t(footer.support)}</h2>
          <ul className="mt-4 space-y-3">
            {footer.supporters.map((s, i) => (
              <li key={s.en} className="flex gap-3.5">
                <span aria-hidden="true" className={`tile mt-2 ${STRIPES[i % STRIPES.length]}`} />
                {t(s)}
              </li>
            ))}
          </ul>
        </div>

        {/* Where the fair is: the venue on a map, right across the foot of the page, with a button that opens it in Google Maps. */}
        <div className="md:col-span-2 lg:col-span-3">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white/50">{t(footer.findUs)}</h2>
              <p className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{t(common.venue)}</p>
            </div>
            <a
              href={site.mapsLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-accent px-5 py-2.5 font-bold text-ink shadow-[4px_4px_0_0_#ffffff] transition-transform hover:-translate-y-0.5"
            >
              <Navigation aria-hidden="true" className="size-4" />
              {t(visit.directions)}
            </a>
          </div>
          <div className="mt-5 overflow-hidden rounded-3xl border-[3px] border-white/25 bg-white/5">
            <iframe title={t(visit.mapTitle)} src={site.mapsEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block h-64 w-full border-0 sm:h-80" />
          </div>
        </div>
      </div>

      <nav aria-label={t(policyCopy.group)} className="relative border-t-2 border-white/10">
        <ul className="mx-auto flex max-w-7xl flex-wrap gap-x-7 gap-y-2 px-4 py-5 text-sm font-semibold sm:px-6 lg:px-8">
          {POLICY_ORDER.map((key) => (
            <li key={key}>
              <a href={policies[key].file} className="inline-flex min-h-9 items-center text-white/80 underline decoration-white/30 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent">
                {t(policies[key].title)}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="relative border-t-2 border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 pb-28 pt-5 text-sm text-white/55 sm:px-6 md:pb-5 lg:px-8">
          <p>© 2027 {t(common.organiser)}</p>
          <p className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="inline-flex items-center gap-2.5">
              {t(footer.productOf)}
              <a href={brand.yaticorpUrl} target="_blank" rel="noopener" className="rounded-sm opacity-90 transition-opacity hover:opacity-100">
                <img src={brand.yaticorp} alt="Yaticorp" width={brand.yaticorpSize[0]} height={brand.yaticorpSize[1]} loading="lazy" className="h-4 w-auto" />
              </a>
            </span>
            <a href="#top" aria-label={t(common.name)} className="grid size-9 place-items-center rounded-full border-2 border-white/30 text-white transition-colors hover:border-accent hover:bg-accent hover:text-ink">
              <ArrowUp aria-hidden="true" className="size-4" />
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
