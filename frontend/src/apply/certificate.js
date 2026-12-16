// The participation e-certificate an artist receives as soon as the fee is paid.
// It is drawn in the browser, on a canvas, from what the server says about the
// application (name, category, reference, the day the fee was paid), and saved
// as a picture or as a one-page PDF. Nothing is uploaded or stored for it: the
// same certificate can be drawn again any time from "Check your status".
import { brand, site } from '../data/site'

// A4, lying on its side.
export const SIZE = [2000, 1414]
const [W, H] = SIZE
const INK = '#0e0b26'
const PAPER = '#fffaf0'
const SUN = '#ffc61a'
const FLAME = '#ff4a2e'
const STROKES = [SUN, FLAME, '#2f6bff', '#1fbf75', '#ff3d8b']

const DISPLAY = '"Bricolage Grotesque", "Baloo Tamma 2", system-ui, sans-serif'
const SERIF = '"Instrument Serif", "Baloo Tamma 2", Georgia, serif'
const SANS = '"Figtree", "Baloo Tamma 2", system-ui, sans-serif'

export const CATEGORIES = {
  senior: 'Senior Category (age 18 and above)',
  junior: 'Junior Category (age 10 to 17)',
}

/** A picture to draw, or nothing if it cannot be fetched: the certificate is still good without its emblems. */
const picture = (src, crossOrigin) =>
  new Promise((resolve) => {
    const img = new Image()
    if (crossOrigin) img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })

/**
 * The developer's wordmark as it goes on the cream paper: its lettering is white (it was made for
 * dark backgrounds), so the white is turned to ink here and the blue mark is left as it is.
 * Nothing if the picture cannot be read back, since white letters on cream would not show.
 */
function wordmarkOnPaper(img) {
  try {
    const copy = document.createElement('canvas')
    copy.width = img.width
    copy.height = img.height
    const k = copy.getContext('2d')
    k.drawImage(img, 0, 0)
    const sheet = k.getImageData(0, 0, copy.width, copy.height)
    const px = sheet.data
    for (let i = 0; i < px.length; i += 4) {
      if (px[i] > 200 && px[i + 1] > 200 && px[i + 2] > 200) [px[i], px[i + 1], px[i + 2]] = [14, 11, 38] // INK
    }
    k.putImageData(sheet, 0, 0)
    return copy
  } catch {
    return null
  }
}

/** Waits for the site's own typefaces, so the certificate is not drawn in a fallback one. */
async function typefaces(name) {
  const wanted = [`800 80px "Bricolage Grotesque"`, `700 40px "Bricolage Grotesque"`, `400 80px "Instrument Serif"`, `italic 400 80px "Instrument Serif"`, `500 34px "Figtree"`, `700 34px "Figtree"`]
  try {
    await Promise.all([...wanted.map((font) => document.fonts.load(font)), document.fonts.load('800 80px "Baloo Tamma 2"', name)])
  } catch {
    // An old browser without the font loading API: whatever is already loaded gets used.
  }
}

const dayOf = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })

/**
 * Draws the certificate and returns its canvas.
 * `application` is what the server sends after payment or from the status check.
 */
export async function drawCertificate(application) {
  const name = String(application.name ?? '').trim()
  const [, seal, logo, state, festival, partner, stamp, developer] = await Promise.all([
    typefaces(name),
    picture(brand.seal),
    picture(brand.kalaParbaLogo),
    picture(brand.karnatakaSeal),
    picture(brand.karavaliUtsava),
    picture(brand.slShet),
    picture(brand.presidentStamp),
    picture(brand.yaticorp),
  ])
  // Without the president's stamp and signature it is not a certificate: better none than an unsigned one.
  if (!stamp) throw new Error('the stamp could not be loaded')

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')
  const spaced = (px) => {
    if ('letterSpacing' in c) c.letterSpacing = `${px}px`
  }
  const text = (words, x, y, font, colour = INK, spacing = 0) => {
    c.font = font
    c.fillStyle = colour
    spaced(spacing)
    c.fillText(words, x, y)
    spaced(0)
  }
  const box = (x, y, w, h, r) => {
    c.beginPath()
    c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h)
  }

  // The sheet: cream paper, a dark frame with a thin gold line inside it.
  c.fillStyle = PAPER
  c.fillRect(0, 0, W, H)
  c.lineWidth = 12
  c.strokeStyle = INK
  box(44, 44, W - 88, H - 88, 36)
  c.stroke()
  c.lineWidth = 4
  c.strokeStyle = SUN
  box(68, 68, W - 136, H - 136, 22)
  c.stroke()

  // Paint in two corners, behind everything else.
  c.save()
  box(70, 70, W - 140, H - 140, 20)
  c.clip()
  // The top corner is the smaller one, to stay clear of the seals beside it.
  for (const [x, y, reach, colours] of [
    [70, 70, 210, [SUN, FLAME, '#ff3d8b']],
    [W - 70, H - 70, 250, ['#2f6bff', '#1fbf75', SUN]],
  ]) {
    colours.forEach((colour, i) => {
      c.globalAlpha = 0.9
      c.fillStyle = colour
      c.beginPath()
      c.arc(x, y, reach * (1 - i * 0.31), 0, Math.PI * 2)
      c.fill()
    })
  }
  c.globalAlpha = 1
  c.restore()

  c.textAlign = 'center'
  c.textBaseline = 'alphabetic'
  const mid = W / 2

  // Who gives it, and with whom. Left of the organisers' name: their own seal. Right of it: the
  // Government of Karnataka seal and the Karavali Utsava logo, with the S. L. Shet logo below them.
  const ROW = 283 // the height the logos are centred on
  if (seal) {
    const radius = 74
    c.save()
    c.beginPath()
    c.arc(444, ROW, radius, 0, Math.PI * 2)
    c.fillStyle = '#ffffff'
    c.fill()
    c.clip()
    const scale = Math.max((radius * 2) / seal.width, (radius * 2) / seal.height)
    c.drawImage(seal, 444 - (seal.width * scale) / 2, ROW - (seal.height * scale) / 2, seal.width * scale, seal.height * scale)
    c.restore()
    c.lineWidth = 5
    c.strokeStyle = INK
    c.beginPath()
    c.arc(444, ROW, radius, 0, Math.PI * 2)
    c.stroke()
  }
  // The two emblems stand side by side, and the S. L. Shet logo sits just below them, the whole group as
  // tall as the fair's logo beside it. Each is fitted into its own box (width, height); any that could not
  // be loaded is left out and the others close up.
  {
    const CENTRE = 1590 // the group is centred on this line, just clear of the heading
    const fit = (img, wide, high, left, top) => {
      const scale = Math.min(wide / img.width, high / img.height)
      c.drawImage(img, left + (wide - img.width * scale) / 2, top + (high - img.height * scale) / 2, img.width * scale, img.height * scale)
    }
    const emblems = [
      [state, 100, 100],
      [festival, 96, 102],
    ].filter(([img]) => img)
    const BETWEEN = 14 // between the two emblems
    const BELOW = 8 // between them and the logo under them
    const [underWide, underHigh] = [200, 100]
    const rowWide = emblems.reduce((sum, [, wide]) => sum + wide, 0) + BETWEEN * Math.max(0, emblems.length - 1)
    const rowHigh = Math.max(0, ...emblems.map(([, , high]) => high))
    const high = rowHigh + (emblems.length && partner ? BELOW : 0) + (partner ? underHigh : 0)
    const top = ROW - high / 2
    let x = CENTRE - rowWide / 2
    for (const [img, wide, tall] of emblems) {
      fit(img, wide, tall, x, top + (rowHigh - tall) / 2)
      x += wide + BETWEEN
    }
    if (partner) fit(partner, underWide, underHigh, CENTRE - underWide / 2, top + high - underHigh)
  }
  text('SHARADHI PRATHISHTANA (R), MANGALURU', mid, 128, `700 27px ${SANS}`, INK, 5)
  text('presents', mid, 163, `italic 400 34px ${SERIF}`, INK)
  // The fair's own logo (its name in Kannada and in English, with the emblem), as the organisers drew it.
  // If it cannot be fetched, the name is set in type instead.
  if (logo) {
    const wide = 880
    const high = (logo.height * wide) / logo.width
    c.drawImage(logo, mid - wide / 2, 178, wide, high)
  } else {
    text('Kala Parba', mid, 312, `800 96px ${DISPLAY}`, INK)
  }

  // What it is.
  text('Certificate of Participation', mid, 522, `400 112px ${SERIF}`, INK)
  STROKES.forEach((colour, i) => {
    c.fillStyle = colour
    box(mid - 5 * 43 + i * 86 + 8, 560, 70, 12, 6)
    c.fill()
  })
  text('This is to certify that', mid, 642, `500 38px ${SANS}`, INK)

  // Whose it is: as large as fits, on a pull of yellow paint.
  let size = 112
  do {
    c.font = `800 ${size}px ${DISPLAY}`
    size -= 4
  } while (c.measureText(name).width > W - 420 && size > 40)
  const wide = Math.min(W - 380, c.measureText(name).width + 90)
  c.fillStyle = SUN
  box(mid - wide / 2, 763, wide, 26, 13)
  c.fill()
  text(name, mid, 768, c.font, INK)

  // What for.
  const lines = [
    `is a participant in the ${CATEGORIES[application.category] ?? CATEGORIES.senior}`,
    'of Kala Parba 2027 National Art Competition and Exhibition,',
    'Kadri Park, Mangaluru, 8, 9 and 10 January 2027.',
  ]
  lines.forEach((line, i) => text(line, mid, 852 + i * 52, `500 38px ${SANS}`, INK))
  // The name of the competition's awards, on a line of its own, as the organisers asked: in gold
  // letters on a dark band, a medal before it, and a line of gold running out to either side.
  {
    const award = 'Late Raghunath Shet Awards'
    const face = `italic 400 60px ${SERIF}`
    c.font = face
    const MEDAL = 50 // the room the medal takes, and the gap after it
    const GAP = 18
    const PAD = 40 // the band's own margin, left and right of the medal and the name
    const [TOP, HIGH] = [982, 74]
    const wide = MEDAL + GAP + c.measureText(award).width
    const from = mid - wide / 2 - PAD
    const to = mid + wide / 2 + PAD
    c.fillStyle = INK
    box(from, TOP, to - from, HIGH, HIGH / 2)
    c.fill()
    c.lineWidth = 3
    c.strokeStyle = SUN
    box(from + 6, TOP + 6, to - from - 12, HIGH - 12, HIGH / 2 - 6)
    c.stroke()
    const gold = c.createLinearGradient(0, TOP + 12, 0, TOP + HIGH - 10)
    gold.addColorStop(0, '#ffe58a')
    gold.addColorStop(0.55, SUN)
    gold.addColorStop(1, '#f0a800')
    c.textAlign = 'left'
    text(award, from + PAD + MEDAL + GAP, TOP + 55, face, gold)
    c.textAlign = 'center'

    // The medal: two ribbon tails, then a gold disc with a star on it, drawn a little smaller than
    // its measurements below so that it stays clear of the band's gold line.
    c.save()
    c.translate(from + PAD + MEDAL / 2, TOP + 29)
    c.scale(0.8, 0.8)
    const [mx, my] = [0, 0]
    c.lineJoin = 'round'
    c.lineWidth = 3.5
    c.strokeStyle = INK
    for (const [side, colour] of [
      [-1, FLAME],
      [1, '#2f6bff'],
    ]) {
      c.beginPath()
      c.moveTo(mx + side * 15, my + 6)
      c.lineTo(mx + side * 1, my + 14)
      c.lineTo(mx + side * 7, my + 41)
      c.lineTo(mx + side * 14, my + 33)
      c.lineTo(mx + side * 23, my + 37)
      c.closePath()
      c.fillStyle = colour
      c.fill()
      c.stroke()
    }
    c.beginPath()
    c.arc(mx, my, 21, 0, Math.PI * 2)
    c.fillStyle = SUN
    c.fill()
    c.stroke()
    c.beginPath()
    for (let i = 0; i < 10; i++) {
      const reach = i % 2 ? 5 : 12
      const turn = -Math.PI / 2 + (i * Math.PI) / 5
      c.lineTo(mx + reach * Math.cos(turn), my + reach * Math.sin(turn))
    }
    c.closePath()
    c.fillStyle = INK
    c.fill()
    c.restore()

    // The gold lines: each fades away from the name, and ends in a small red diamond beside it.
    for (const [near, side] of [
      [from - 34, -1],
      [to + 34, 1],
    ]) {
      const far = near + side * 170
      const fade = c.createLinearGradient(near, 0, far, 0)
      fade.addColorStop(0, SUN)
      fade.addColorStop(1, 'rgba(255, 198, 26, 0)')
      c.fillStyle = fade
      c.fillRect(Math.min(near, far), 1017, 170, 5)
      c.save()
      c.translate(near, 1019.5)
      c.rotate(Math.PI / 4)
      c.fillStyle = FLAME
      c.fillRect(-7, -7, 14, 14)
      c.restore()
    }
  }

  // The foot: the president's stamp and signature in the middle of a dashed line, with the
  // application number on one side of it and the day of issue on the other.
  const STAMP = 230
  c.setLineDash([14, 12])
  c.lineWidth = 3
  c.strokeStyle = 'rgba(14, 11, 38, 0.35)'
  for (const [from, to] of [
    [330, mid - STAMP / 2 - 30],
    [mid + STAMP / 2 + 30, W - 330],
  ]) {
    c.beginPath()
    c.moveTo(from, 1128)
    c.lineTo(to, 1128)
    c.stroke()
  }
  c.setLineDash([])
  c.drawImage(stamp, mid - STAMP / 2, 1066, STAMP, STAMP)
  const particular = (label, value, x) => {
    text(label, x, 1182, `700 22px ${SANS}`, 'rgba(14, 11, 38, 0.62)', 4)
    text(value, x, 1230, `800 36px ${DISPLAY}`, INK)
  }
  particular('APPLICATION NUMBER', application.ref, 540)
  particular('DATE OF ISSUE', dayOf(application.payment?.paidAt ?? application.submittedAt ?? Date.now()), W - 540)
  text(`This e-certificate is issued online. To verify it, call the organisers on ${site.phoneDisplay} with the application number.`, mid, 1322, `500 22px ${SANS}`, 'rgba(14, 11, 38, 0.7)')

  // The developer's wordmark, small, in the bottom left corner, level with the line above.
  const wordmark = developer && wordmarkOnPaper(developer)
  if (wordmark) {
    const high = 30
    c.imageSmoothingQuality = 'high'
    c.drawImage(wordmark, 112, 1314 - high / 2, (wordmark.width * high) / wordmark.height, high)
  }

  // A practice payment (no money taken) must not pass for the real thing.
  if (application.payment?.mode === 'test') {
    c.save()
    c.translate(mid, H / 2)
    c.rotate(-Math.PI / 9)
    text('PRACTICE', 0, 90, `800 330px ${DISPLAY}`, 'rgba(255, 74, 46, 0.2)', 20)
    c.restore()
  }
  return canvas
}

export const asJpeg = (canvas) => new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('no picture'))), 'image/jpeg', 0.94))

/**
 * A one-page A4 PDF with the certificate filling the page. The page holds the
 * JPEG as it is (PDF readers show JPEGs natively), so no PDF library is needed.
 */
export async function asPdf(jpeg, [width, height] = SIZE) {
  const picture = new Uint8Array(await jpeg.arrayBuffer())
  const encoder = new TextEncoder()
  const parts = []
  const offsets = []
  let length = 0
  const push = (chunk) => {
    const bytes = typeof chunk === 'string' ? encoder.encode(chunk) : chunk
    parts.push(bytes)
    length += bytes.length
  }
  const object = (number, ...chunks) => {
    offsets[number] = length
    push(`${number} 0 obj\n`)
    chunks.forEach(push)
    push('\nendobj\n')
  }
  const [pageWidth, pageHeight] = [841.89, 595.28] // A4 on its side, in points
  const draw = `q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /Im0 Do Q`

  push('%PDF-1.4\n')
  object(1, '<< /Type /Catalog /Pages 2 0 R >>')
  object(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>')
  object(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`)
  object(4, `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${picture.length} >>\nstream\n`, picture, '\nendstream')
  object(5, `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`)
  object(6, '<< /Title (Kala Parba 2027 e-certificate) /Producer (kalaparba.com) >>')
  const table = length
  push(`xref\n0 7\n0000000000 65535 f \n${[1, 2, 3, 4, 5, 6].map((number) => `${String(offsets[number]).padStart(10, '0')} 00000 n \n`).join('')}`)
  push(`trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${table}\n%%EOF\n`)
  return new Blob(parts, { type: 'application/pdf' })
}
