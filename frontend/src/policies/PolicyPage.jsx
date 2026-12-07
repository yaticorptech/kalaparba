import { useEffect } from 'react'
import { ArrowLeft, CalendarDays, Landmark, Mail, MapPin, Phone } from 'lucide-react'
import DriveImage from '../components/DriveImage'
import { LangToggle } from '../components/Header'
import { assets, site } from '../data/site'
import { common, footer } from '../data/content'
import { POLICY_ORDER, UPDATED, policies, policyCopy } from '../data/policies'
import { useLang } from '../lib/lang'

/** The organisers' address: the full one from site.js once it is filled in, the town until then. */
const addressOf = (t) => t(site.address) || t(footer.organiserAddress)

/** Who to reach and how. `full` adds the fair's dates and place (the contact page). */
function ContactCard({ full = false }) {
  const { t } = useLang()
  const c = policyCopy.contact
  const rows = [
    [Landmark, t(c.organiser), t(common.organiser)],
    [MapPin, t(c.address), addressOf(t)],
    [Phone, t(c.phone), <a key="phone" href={`tel:+91${site.phone}`} className="underline decoration-2 underline-offset-4">+91 {site.phoneDisplay}</a>],
    site.email && [Mail, t(c.email), <a key="email" href={`mailto:${site.email}`} className="break-all underline decoration-2 underline-offset-4">{site.email}</a>],
    full && [CalendarDays, t(c.event), `${t(common.dates)} · ${t(common.venue)}`],
  ].filter(Boolean)

  return (
    <dl className="pane grid gap-x-8 gap-y-5 rounded-3xl bg-white p-5 sm:grid-cols-2 sm:p-7" style={{ '--pane-shadow': 'var(--color-azure)' }}>
      {rows.map(([Icon, label, value]) => (
        <div key={label} className="flex items-start gap-3.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border-2 border-ink bg-sun">
            <Icon aria-hidden="true" className="size-5" />
          </span>
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/60">{label}</dt>
            <dd className="mt-0.5 text-lg font-bold leading-snug">{value}</dd>
          </div>
        </div>
      ))}
    </dl>
  )
}

/** One paragraph or one list of a policy. A paragraph can end with a link to another policy. */
function Block({ item }) {
  const { t } = useLang()
  if (item.list) {
    return (
      <ul className="space-y-2.5">
        {item.list.map((line) => (
          <li key={line.en} className="flex gap-3">
            <span aria-hidden="true" className="tile mt-2.5 bg-flame" />
            <span>{t(line)}</span>
          </li>
        ))}
      </ul>
    )
  }
  return (
    <p>
      {t(item)}
      {item.link && (
        <>
          {' '}
          <a href={policies[item.link].file} className="font-bold underline decoration-2 underline-offset-4 hover:text-azure">
            {t(policies[item.link].title)}
          </a>
        </>
      )}
    </p>
  )
}

/** A policy page: terms, privacy, refunds, delivery or contact. */
export default function PolicyPage({ page }) {
  const { t } = useLang()
  const policy = policies[page] ?? policies.terms
  const title = t(policy.title)

  useEffect(() => {
    document.title = `${title} · ${t(common.name)} 2027`
  }, [title, t])

  return (
    <div className="flex min-h-svh flex-col bg-canvas text-ink">
      <header className="bg-ink text-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
          <a href="/" className="flex items-center gap-2.5 rounded-full pr-2">
            <DriveImage id={assets.emblem} alt="" transparent eager className="size-10" />
            <span className="font-display text-lg font-extrabold tracking-tight">
              {t(common.name)} <span className="text-sun">2027</span>
            </span>
          </a>
          <LangToggle />
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-20 pt-8 sm:px-6 sm:pt-10">
        <a href="/" className="inline-flex min-h-11 items-center gap-2 font-bold underline decoration-2 underline-offset-4 hover:text-azure">
          <ArrowLeft aria-hidden="true" className="size-4" />
          {t(policyCopy.home)}
        </a>

        <nav aria-label={t(policyCopy.group)} className="mt-4 flex flex-wrap gap-2">
          {POLICY_ORDER.map((key) => (
            <a
              key={key}
              href={policies[key].file}
              aria-current={key === page ? 'page' : undefined}
              className={`rounded-full border-2 border-ink px-4 py-1.5 text-sm font-bold transition-colors ${key === page ? 'bg-ink text-white' : 'bg-white hover:bg-sun'}`}
            >
              {t(policies[key].short)}
            </a>
          ))}
        </nav>

        <h1 className="mt-9 font-display text-4xl font-extrabold leading-[1.06] tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm font-semibold text-ink/60">
          {t(policyCopy.updated)}: {t(UPDATED)}
        </p>

        <p className="pane mt-7 rounded-3xl bg-sun p-5 text-lg font-semibold sm:p-6">{t(policy.intro)}</p>

        {page === 'contact' && (
          <div className="mt-8 pr-1.5">
            <ContactCard full />
          </div>
        )}

        <div className="mt-10 max-w-3xl space-y-9 text-[1.06rem] leading-relaxed">
          {policy.sections.map((section, i) => (
            <section key={section.h.en}>
              <h2 className="flex items-baseline gap-3 font-display text-2xl font-extrabold tracking-tight">
                <span className="text-flame tabular-nums">{i + 1}.</span>
                {t(section.h)}
              </h2>
              <div className="mt-3 space-y-3.5 text-ink/85">
                {section.body.map((item, j) => (
                  <Block key={j} item={item} />
                ))}
              </div>
            </section>
          ))}
          {t(policyCopy.english) && <p className="text-sm font-semibold text-ink/60">{t(policyCopy.english)}</p>}
        </div>

        {page !== 'contact' && (
          <aside className="mt-12 pr-1.5">
            <h2 className="mb-4 font-display text-2xl font-extrabold tracking-tight">{t(policyCopy.questions)}</h2>
            <ContactCard />
          </aside>
        )}
      </main>

      <footer className="bg-ink text-white/65">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-6 text-sm sm:px-6">
          <p>© 2027 {t(common.organiser)}</p>
          <p className="flex flex-wrap gap-x-5 gap-y-2">
            {POLICY_ORDER.map((key) => (
              <a key={key} href={policies[key].file} className="font-semibold text-white/85 hover:text-sun">
                {t(policies[key].short)}
              </a>
            ))}
          </p>
        </div>
      </footer>
    </div>
  )
}
