// The e-certificate, shown as soon as the fee is paid and again under
// "Check your status": a preview, and buttons to keep it as a PDF or a picture.
import { useEffect, useState } from 'react'
import { Award, Download, Image as ImageIcon, LoaderCircle } from 'lucide-react'
import { form } from '../data/apply-form'
import { useLang } from '../lib/lang'
import { asJpeg, asPdf, drawCertificate, SIZE } from './certificate'
import { Notice, PRIMARY, SECONDARY } from './ui'

/** Hands a file to the browser to save. */
function save(blob, name) {
  const url = URL.createObjectURL(blob)
  const link = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.append(link)
  link.click()
  link.remove()
  // Some browsers start the download a moment after the click.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

/** `application` is what the server sends once the fee is paid (or from the status check). */
export default function Certificate({ application }) {
  const { t } = useLang()
  const copy = form.certificate
  const [made, setMade] = useState(null) // { jpeg, url } once drawn
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const paidAt = application.payment?.paidAt
  const mode = application.payment?.mode

  useEffect(() => {
    let gone = false
    let url
    setMade(null)
    setFailed(false)
    drawCertificate(application)
      .then(asJpeg)
      .then((jpeg) => {
        if (gone) return
        url = URL.createObjectURL(jpeg)
        setMade({ jpeg, url })
      })
      .catch(() => !gone && setFailed(true))
    return () => {
      gone = true
      if (url) URL.revokeObjectURL(url)
    }
    // Drawn again only when what is printed on it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [application.ref, application.name, application.category, paidAt, mode])

  const file = `Kala-Parba-2027-certificate-${application.ref}`
  const pdf = async () => {
    if (!made || busy) return
    setBusy(true)
    try {
      save(await asPdf(made.jpeg), `${file}.pdf`)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="pane rounded-3xl bg-white p-5 sm:p-7" style={{ '--pane-shadow': 'var(--color-sun)' }}>
      <h4 className="flex items-center gap-3 font-display text-xl font-extrabold sm:text-2xl">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border-2 border-ink bg-sun">
          <Award aria-hidden="true" className="size-5" />
        </span>
        {t(copy.heading)}
      </h4>
      <p className="mt-2.5 text-ink/75">{t(copy.intro)}</p>

      {failed ? (
        <div className="mt-4">
          <Notice>{t(copy.failed)}</Notice>
        </div>
      ) : (
        <>
          {/* The frame keeps the sheet's shape while it is being drawn, so nothing jumps when it arrives. */}
          <div className="mt-4 grid place-items-center overflow-hidden rounded-2xl border-2 border-ink bg-[#fffaf0]" style={{ aspectRatio: `${SIZE[0]} / ${SIZE[1]}` }}>
            {made ? (
              <img src={made.url} alt={t(copy.alt)(application.name)} width={SIZE[0]} height={SIZE[1]} className="size-full" />
            ) : (
              <p role="status" className="flex items-center gap-2 font-semibold text-ink/70">
                <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
                {t(copy.preparing)}
              </p>
            )}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={pdf} disabled={!made || busy} className={PRIMARY}>
              <Download aria-hidden="true" className="size-5" />
              {t(copy.pdf)}
            </button>
            <button type="button" onClick={() => made && save(made.jpeg, `${file}.jpg`)} disabled={!made} className={SECONDARY}>
              <ImageIcon aria-hidden="true" className="size-5" />
              {t(copy.image)}
            </button>
          </div>
        </>
      )}
    </section>
  )
}
