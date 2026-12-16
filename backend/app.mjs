// The application server: artists submit their details and artwork photographs
// (one to three for the senior category, one for the junior category), pay the participation fee, and can look up their status.
// The Mehendi competition is registered for the same way, with no photographs: details, then the registration fee.
// The Rangoli competition is the same again without a fee: the details alone register the artist.
// A stall for the three days is booked the same way too: who runs it and what it offers, then the stall fee.
// Organisers sign in to review, select and export the applications.
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { Readable } from 'node:stream'
import express from 'express'
import multer from 'multer'
import { createDrive, folderUrl } from './drive.mjs'
import { createDriveSync } from './drive-sync.mjs'
import { createPayments } from './payments.mjs'
import { VENUE_COMPETITIONS, competitionOf, sqliteStore } from './store.mjs'

export const MEDIA = ['watercolour', 'acrylic', 'oil']
export const STATUSES = ['submitted', 'selected', 'not_selected']
// Who can put their name down for the Golden Book of World Records event.
export const RECORD_KINDS = ['student', 'institution', 'teacher']
// The record event is for students of classes 3 to 12.
const CLASSES = Array.from({ length: 10 }, (_, i) => String(i + 3))
// Two age categories, decided by the artist's age on the day they apply.
const JUNIOR_MIN_AGE = 10
const SENIOR_MIN_AGE = 18
const REF_PREFIX = { art: 'KP27', mehendi: 'MH27', rangoli: 'RG27', stall: 'ST27' }
const MAX_PHOTO_BYTES = 10 * 1024 * 1024
const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no 0/O or 1/I, so it survives being read out over the phone
const SESSION_HOURS = 12

const clean = (value, max) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max)

/** Reads the first bytes of an upload; the browser's stated file type is not trusted. */
function sniffImage(buffer) {
  if (buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return { mime: 'image/jpeg', ext: 'jpg' }
  if (buffer.length > 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { mime: 'image/png', ext: 'png' }
  if (buffer.length > 12 && buffer.toString('latin1', 0, 4) === 'RIFF' && buffer.toString('latin1', 8, 12) === 'WEBP') return { mime: 'image/webp', ext: 'webp' }
  return null
}

function normalisePhone(raw) {
  let digits = String(raw ?? '').replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
  return /^[6-9]\d{9}$/.test(digits) ? digits : null
}

function ageOn(dob, now) {
  const [y, m, d] = dob.split('-').map(Number)
  let age = now.getFullYear() - y
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age -= 1
  return age
}

/**
 * Returns { values, artworks } or { fields } naming what is wrong with each input.
 * The art competition's category comes from the date of birth. The Mehendi and Rangoli competitions
 * are asked for by name (`category: 'mehendi'` or `'rangoli'`): open to every age, with no artwork to send.
 * A stall (`category: 'stall'`) is asked for by name as well. It is run by a business, not entered by an
 * artist: no date of birth is asked, and it gives its name and what it will offer instead.
 */
function validate(body, files, now) {
  const fields = {}
  const venue = VENUE_COMPETITIONS.includes(body.category) ? body.category : null
  const stall = venue === 'stall'
  let junior = false
  const values = {
    lang: body.lang === 'kn' ? 'kn' : 'en',
    name: clean(body.name, 80),
    phone: normalisePhone(body.phone),
    email: clean(body.email, 120).toLowerCase(),
    dob: stall ? '' : clean(body.dob, 10),
    city: clean(body.city, 60),
    state: clean(body.state, 60),
    country: 'India', // the form is for artists in India; every applicant pays the fee online
    medium: '',
    bio: clean(body.bio, 600), // for a stall: what it will offer
    business: stall ? clean(body.business, 100) : '',
  }

  if (values.name.length < 2) fields.name = 'required'
  if (!values.phone) fields.phone = 'invalid'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) fields.email = 'invalid'
  if (stall) {
    values.category = 'stall'
    if (values.business.length < 2) fields.business = 'required'
    if (values.bio.length < 3) fields.bio = 'required'
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(values.dob) || Number.isNaN(Date.parse(values.dob))) fields.dob = 'invalid'
  else {
    const age = ageOn(values.dob, now)
    if (venue) {
      // Any age; only a date that cannot be a birthday (in the future, or over a century ago) is refused.
      if (age < 0 || age > 110) fields.dob = 'invalid'
      else values.category = venue
    } else if (age < JUNIOR_MIN_AGE) fields.dob = 'under_age'
    else if (age > 110) fields.dob = 'invalid'
    else {
      values.category = age < SENIOR_MIN_AGE ? 'junior' : 'senior'
      junior = values.category === 'junior'
    }
  }
  if (values.city.length < 2) fields.city = 'required'
  if (values.state.length < 2) fields.state = 'required'
  // The medium rule belongs to the senior category, which sends one to three artworks (of any size).
  // A junior sends one finished painting on the set topic, in any medium.
  // A senior names one or more main media; they are stored together, as 'watercolour,oil'.
  if (!junior && !venue) {
    const named = clean(body.medium, 60).split(',').map((medium) => medium.trim())
    if (named[0] === '' || named.some((medium) => !MEDIA.includes(medium))) fields.medium = 'required'
    else values.medium = MEDIA.filter((medium) => named.includes(medium)).join(',')
  }
  if (body.agree !== 'yes') fields.agree = 'required'

  // Only the first artwork is compulsory. A second or third counts once it has a photograph or a title.
  // The Mehendi and Rangoli competitions are held at the venue: there is nothing to send.
  const sent = (venue ? [] : junior ? [1] : [1, 2, 3]).map((n) => {
    const upload = files?.[`photo${n}`]?.[0]
    if (n > 1 && !upload && !clean(body[`title${n}`], 100)) return null
    const image = upload && sniffImage(upload.buffer)
    const work = {
      position: n,
      title: clean(body[`title${n}`], 100),
      medium: junior ? '' : clean(body[`medium${n}`], 20),
      size: clean(body[`size${n}`], 40),
      buffer: upload?.buffer,
      image,
    }
    if (!upload) fields[`photo${n}`] = 'required'
    else if (!image) fields[`photo${n}`] = 'not_an_image'
    if (!work.title) fields[`title${n}`] = 'required'
    if (!junior && !MEDIA.includes(work.medium)) fields[`medium${n}`] = 'required'
    return work
  })
  // Stored without gaps: a first and a third artwork become 1 and 2.
  const artworks = sent.filter(Boolean).map((work, i) => ({ ...work, position: i + 1 }))

  return Object.keys(fields).length ? { fields } : { values, artworks }
}

/**
 * A registration for the record event. A student gives their class, school and
 * a parent or guardian; an institution its address, a teacher in charge and how
 * many students it brings; an art teacher where they teach and how many students.
 * Everyone is asked who brings their own colours and brushes: a student answers yes
 * or no, a group says how many of its students do. Kept as a number of students
 * (`own_materials`), so the organisers can add it up; empty when the answer is not
 * sent, as from a copy of the form opened before the question was added.
 * Returns { values } or { fields } naming what is wrong with each input.
 */
function validateRecord(body, places) {
  const fields = {}
  const kind = RECORD_KINDS.includes(body.kind) ? body.kind : null
  if (!kind) return { fields: { kind: 'required' } }
  const values = {
    lang: body.lang === 'kn' ? 'kn' : 'en',
    kind,
    name: clean(body.name, 100),
    class: kind === 'student' ? clean(body.class, 2) : '',
    school: kind === 'institution' ? '' : clean(body.school, 120),
    contact: kind === 'teacher' ? '' : clean(body.contact, 80),
    phone: normalisePhone(body.phone),
    email: clean(body.email, 120).toLowerCase(),
    address: kind === 'institution' ? clean(body.address, 200) : '',
    city: clean(body.city, 60),
    students: kind === 'student' ? 1 : Number(body.students),
  }
  const own = body.ownMaterials
  const unanswered = own === undefined || own === null || own === ''
  values.own_materials = unanswered ? null : kind === 'student' ? ({ yes: 1, no: 0 }[own] ?? NaN) : Number(own)
  if (values.name.length < 2) fields.name = 'required'
  if (kind === 'student' && !CLASSES.includes(values.class)) fields.class = 'required'
  if (kind !== 'institution' && values.school.length < 2) fields.school = 'required'
  if (kind !== 'teacher' && values.contact.length < 2) fields.contact = 'required'
  if (!values.phone) fields.phone = 'invalid'
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) fields.email = 'invalid'
  if (kind === 'institution' && values.address.length < 5) fields.address = 'required'
  if (values.city.length < 2) fields.city = 'required'
  if (!Number.isInteger(values.students) || values.students < 1 || values.students > places) fields.students = 'invalid'
  // No more can bring their own than are coming.
  const most = Number.isInteger(values.students) ? Math.min(values.students, places) : places
  if (!unanswered && !(Number.isInteger(values.own_materials) && values.own_materials >= 0 && values.own_materials <= most)) fields.ownMaterials = 'invalid'
  if (body.agree !== true && body.agree !== 'yes') fields.agree = 'required'
  return Object.keys(fields).length ? { fields } : { values }
}

/** Allows `max` requests per address in each window; enough to stop scripted abuse of a small site. */
function rateLimit({ max, windowMs }) {
  const hits = new Map()
  return (req, res, next) => {
    const now = Date.now()
    const recent = (hits.get(req.ip) ?? []).filter((at) => now - at < windowMs)
    if (recent.length >= max) return res.status(429).json({ error: 'rate_limited' })
    recent.push(now)
    hits.set(req.ip, recent)
    if (hits.size > 5000) for (const [ip, list] of hits) if (!list.some((at) => now - at < windowMs)) hits.delete(ip)
    next()
  }
}

const safeEqual = (a, b) => {
  const [x, y] = [crypto.createHash('sha256').update(String(a)).digest(), crypto.createHash('sha256').update(String(b)).digest()]
  return crypto.timingSafeEqual(x, y)
}

// Spreadsheets run cells that start with = + - @ as formulas; a leading quote keeps them as text.
const csvCell = (value) => {
  let text = String(value ?? '')
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

/** `store` is where everything is kept (store.mjs). Left out, it is the SQLite file in the data folder. */
export function createApp(config, { store: given, now = () => new Date(), fetchImpl, drive = createDrive(config.drive, { fetchImpl }), driveRetryMs, log = console } = {}) {
  const uploadsDir = path.join(config.dataDir, 'uploads')
  fs.mkdirSync(uploadsDir, { recursive: true })
  const store = given ?? sqliteStore(path.join(config.dataDir, 'kalaparba.db'))
  // Each photograph is moved to Google Drive in the background (drive-sync.mjs) and then removed from
  // this server. Whatever an earlier run left here, or was received before Drive was set up, goes now.
  const driveSync = createDriveSync({ store, drive, uploadsDir, now, log, retryMs: driveRetryMs })
  driveSync.kick()
  const payments = createPayments({ mode: config.paymentMode, ...config.razorpay, fetchImpl })
  // The Rangoli competition is free: its registration is complete as soon as it is sent.
  const fees = { senior: config.feeRupees, junior: config.juniorFeeRupees ?? config.feeRupees, mehendi: config.mehendiFeeRupees ?? config.feeRupees, rangoli: 0, stall: config.stallFeeRupees ?? config.feeRupees }
  const feePaise = (category) => (fees[category] ?? fees.senior) * 100
  const isOpen = () => config.paymentMode !== 'off' && now() <= config.deadline
  // Nothing is paid for the Rangoli competition, so it does not depend on payments being switched on.
  const rangoliOpen = () => now() <= config.deadline
  // The Mehendi competition has a last date of its own, later than the art competition's.
  const mehendiDeadline = config.mehendiDeadline ?? config.deadline
  const mehendiOpen = () => config.paymentMode !== 'off' && now() <= mehendiDeadline
  const openFor = (category) => (category === 'rangoli' ? rangoliOpen() : category === 'mehendi' ? mehendiOpen() : isOpen())
  const recordOpen = () => now() <= config.recordDeadline
  /** What someone sees after registering for the record event. */
  const recordReceipt = (row) => ({ ref: row.ref, kind: row.kind, name: row.name, students: row.students })

  const findByRef = (ref) => store.applications.byRef(ref)
  const markPaid = (ref, paymentId, mode) => store.applications.markPaid(ref, paymentId, mode, now().toISOString())

  // ---- The launch screen ------------------------------------------------------
  // Before the website is launched the organisers can cover it with a launch screen: a ticking
  // clock that counts down to a time they set. The website asks here whether to show it.
  // `at` is the moment of launch (null: "launching soon", until the organisers press Launch now).
  const LAUNCH_OFF = { enabled: false, at: null, sound: true }
  // Every open launch screen asks every few seconds, so the answer is remembered for a second
  // and the database is asked once for all of them.
  let launchKept = null // { launch, until }
  const launchSetting = async () => {
    if (launchKept && Date.now() < launchKept.until) return launchKept.launch
    const saved = await store.settings.get('launch')
    let launch = LAUNCH_OFF
    try {
      launch = { ...LAUNCH_OFF, ...JSON.parse(saved ?? '{}') }
    } catch {
      // not JSON: treated as never set
    }
    launchKept = { launch, until: Date.now() + 1000 }
    return launch
  }
  const saveLaunch = async (launch) => {
    await store.settings.set('launch', JSON.stringify(launch))
    launchKept = { launch: { ...LAUNCH_OFF, ...launch }, until: Date.now() + 1000 }
  }
  /** Is the launch screen covering the website at this moment? */
  const launchActive = (launch) => launch.enabled && (!launch.at || now() < new Date(launch.at))
  /** What every visitor's browser is told. `now` lets it count down by the server's clock, not its own. */
  const launchView = (launch) => ({ active: launchActive(launch), at: launch.at, sound: launch.sound, now: now().toISOString() })
  // Organisers look at the website behind the launch screen with this key in the address.
  const previewKey = crypto.createHmac('sha256', config.sessionSecret).update('launch-preview').digest('hex').slice(0, 20)
  const LAUNCH_NOW_SECONDS = 60 // "Launch now" starts the last minute: every open screen hears about it within five seconds and uncovers its photographs together

  /** What the artist is allowed to see about their own application. */
  const publicView = (row) => ({
    ref: row.ref,
    name: row.name,
    submittedAt: row.created_at,
    category: row.category,
    status: row.status,
    payment: {
      status: row.payment_status,
      amount: row.amount_paise / 100,
      paidAt: row.paid_at,
      paymentId: row.payment_id,
      mode: row.payment_mode,
    },
  })

  const app = express()
  app.disable('x-powered-by')
  if (config.trustProxy) app.set('trust proxy', config.trustProxy)

  // The website is served from another address, so browsers ask first whether it may call this
  // server. Only the addresses in CORS_ORIGIN get a yes; nothing here relies on cookies.
  const allowed = new Set(config.corsOrigins ?? [])
  app.use('/api', (req, res, next) => {
    const origin = req.get('origin')
    if (origin && allowed.has(origin)) {
      res.set('Access-Control-Allow-Origin', origin)
      res.vary('Origin')
      if (req.method === 'OPTIONS') {
        res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, OPTIONS')
        res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-application-token')
        res.set('Access-Control-Max-Age', '600')
      }
    }
    if (req.method === 'OPTIONS') return res.sendStatus(204)
    next()
  })

  // The host pings this to see that the server is up.
  app.get('/health', (req, res) => res.json({ ok: true }))

  // Razorpay signs the exact bytes it sent, so this route reads the body raw, before the JSON parser.
  app.post('/api/webhooks/razorpay', express.raw({ type: () => true, limit: '1mb' }), async (req, res) => {
    if (!payments.verifyWebhook(req.body, req.get('x-razorpay-signature'))) return res.status(400).json({ error: 'bad_signature' })
    let event
    try {
      event = JSON.parse(req.body.toString('utf8'))
    } catch {
      return res.status(400).json({ error: 'bad_body' })
    }
    const payment = event?.payload?.payment?.entity
    if (['payment.captured', 'order.paid'].includes(event?.event) && payment?.order_id) {
      const row = await store.applications.byOrder(payment.order_id)
      if (row && payment.amount === row.amount_paise) await markPaid(row.ref, payment.id, 'razorpay')
    }
    res.json({ ok: true })
  })

  app.use(express.json({ limit: '50kb' }))

  // ---- For artists ----------------------------------------------------------

  app.get('/api/config', (req, res) => {
    res.json({
      open: isOpen(),
      fee: fees.senior,
      juniorFee: fees.junior,
      mehendiFee: fees.mehendi,
      stallFee: fees.stall,
      deadline: config.deadline.toISOString(),
      paymentMode: config.paymentMode,
      media: MEDIA,
      rangoli: { open: rangoliOpen() },
      mehendi: { open: mehendiOpen(), deadline: mehendiDeadline.toISOString() },
      // The record event takes names without a fee, so it does not depend on payments being switched on.
      record: { open: recordOpen(), deadline: config.recordDeadline.toISOString(), places: config.recordPlaces },
    })
  })

  // Asked by the website as it opens, and every few seconds by a launch screen that is showing.
  app.get('/api/launch', async (req, res) => {
    const view = launchView(await launchSetting())
    res.set('Cache-Control', 'no-store')
    res.json(req.query.preview && safeEqual(req.query.preview, previewKey) ? { ...view, active: false } : view)
  })

  // ---- The Golden Book of World Records event: free registration ---------------

  app.post('/api/record', rateLimit({ max: 40, windowMs: 60 * 60 * 1000 }), async (req, res) => {
    if (!recordOpen()) return res.status(403).json({ error: 'closed' })
    const result = validateRecord(req.body ?? {}, config.recordPlaces)
    if (result.fields) return res.status(400).json({ error: 'validation', fields: result.fields })
    const { values } = result

    // Sent twice (a double tap, or a second try): hand back the number they already have.
    const earlier = await store.records.findSame(values.kind, values.phone, values.name)
    if (earlier) return res.json({ ...recordReceipt(earlier), already: true })

    let ref
    let saved = false
    for (let attempt = 0; attempt < 5 && !saved; attempt += 1) {
      // A clash on the random number: draw again.
      ref = `GB27-${Array.from({ length: 6 }, () => REF_ALPHABET[crypto.randomInt(REF_ALPHABET.length)]).join('')}`
      saved = await store.records.insert({ ...values, ref, created_at: now().toISOString() })
    }
    if (!saved) throw new Error('Could not allocate a registration number')
    res.status(201).json(recordReceipt({ ...values, ref }))
  })

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_PHOTO_BYTES, files: 3, fields: 40, fieldSize: 20 * 1024 },
  }).fields([1, 2, 3].map((n) => ({ name: `photo${n}`, maxCount: 1 })))

  app.post('/api/applications', rateLimit({ max: 8, windowMs: 60 * 60 * 1000 }), upload, async (req, res) => {
    if (!openFor(req.body?.category)) return res.status(403).json({ error: 'closed' })
    const result = validate(req.body ?? {}, req.files, now())
    if (result.fields) return res.status(400).json({ error: 'validation', fields: result.fields })
    const { values, artworks } = result

    // One entry that counts (paid, or free) for each phone number in a competition; the same person may enter several competitions.
    const competition = competitionOf(values.category)
    if (await store.applications.paidWithPhone(values.phone, competition)) return res.status(409).json({ error: 'duplicate' })

    const token = crypto.randomBytes(24).toString('hex')
    let ref
    let saved = false
    for (let attempt = 0; attempt < 5 && !saved; attempt += 1) {
      // A clash on the random reference: draw again.
      ref = `${REF_PREFIX[competition]}-${Array.from({ length: 6 }, () => REF_ALPHABET[crypto.randomInt(REF_ALPHABET.length)]).join('')}`
      saved = await store.applications.insert({ ...values, ref, token, created_at: now().toISOString(), payment_status: 'pending', amount_paise: feePaise(values.category) })
    }
    if (!saved) throw new Error('Could not allocate an application reference')
    // With no fee to wait for, the registration counts from this moment.
    if (feePaise(values.category) === 0) await markPaid(ref, '', 'free')

    // The photographs are written first and recorded second, so nothing is ever recorded that is not there.
    const folder = path.join(uploadsDir, ref)
    if (artworks.length) fs.mkdirSync(folder, { recursive: true })
    const saving = artworks.map((work) => ({ position: work.position, title: work.title, medium: work.medium, size: work.size, file: `${ref}/${work.position}.${work.image.ext}`, mime: work.image.mime, bytes: work.buffer.length, buffer: work.buffer }))
    for (const work of saving) fs.writeFileSync(path.join(uploadsDir, work.file), work.buffer)
    if (saving.length) await store.applications.addArtworks(ref, saving)

    res.status(201).json({ ...publicView(await findByRef(ref)), token })
    driveSync.kick() // on to Google Drive; the artist does not wait for it
  })

  /** Loads the application named in the URL if the caller holds its token. */
  const withToken = async (req, res, next) => {
    const row = await findByRef(String(req.params.ref).toUpperCase())
    const token = req.get('x-application-token') || req.body?.token
    if (!row || !token || !safeEqual(row.token, token)) return res.status(404).json({ error: 'not_found' })
    req.application = row
    next()
  }
  const payLimit = rateLimit({ max: 40, windowMs: 15 * 60 * 1000 })

  app.get('/api/applications/:ref', payLimit, withToken, (req, res) => res.json(publicView(req.application)))

  app.post('/api/applications/:ref/order', payLimit, withToken, async (req, res) => {
    const row = req.application
    if (row.payment_status === 'paid') return res.status(409).json({ error: 'already_paid', application: publicView(row) })
    if (row.payment_status !== 'pending' || row.amount_paise === 0 || config.paymentMode === 'off') return res.status(400).json({ error: 'not_payable' })

    // An order belongs to the keys that made it. One left over from the practice screen, or from
    // other keys (test keys since swapped for live ones), means nothing to Razorpay now and its
    // payment window fails with "Something went wrong", so a fresh order is made instead.
    // Orders from before the key was recorded: the practice ones are told by their name.
    const madeWith = row.order_key ?? (String(row.order_id).startsWith('order_test_') ? '' : payments.keyId)
    let orderId = row.order_id && madeWith === payments.keyId ? row.order_id : null
    if (!orderId) {
      const order = await payments.createOrder({ amountPaise: row.amount_paise, receipt: row.ref, notes: { application: row.ref } })
      orderId = order.id
      await store.applications.setOrder(row.ref, orderId, payments.keyId)
    }
    res.json({
      mode: payments.mode,
      keyId: payments.keyId,
      orderId,
      amount: row.amount_paise,
      currency: 'INR',
      prefill: { name: row.name, email: row.email, contact: row.phone },
    })
  })

  app.post('/api/applications/:ref/verify', payLimit, withToken, async (req, res) => {
    const row = req.application
    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body ?? {}
    if (row.payment_status !== 'paid') {
      if (!row.order_id || orderId !== row.order_id || !payments.verifyPayment({ orderId, paymentId, signature })) {
        return res.status(400).json({ error: 'payment_not_verified' })
      }
      await markPaid(row.ref, paymentId, 'razorpay')
    }
    res.json(publicView(await findByRef(row.ref)))
  })

  // Stand-in for the payment screen while no Razorpay keys are configured. Not registered otherwise.
  if (config.paymentMode === 'test') {
    app.post('/api/applications/:ref/test-pay', payLimit, withToken, async (req, res) => {
      const row = req.application
      if (row.payment_status === 'pending' && row.order_id) await markPaid(row.ref, `pay_test_${crypto.randomBytes(7).toString('hex')}`, 'test')
      else if (row.payment_status !== 'paid') return res.status(400).json({ error: 'not_payable' })
      res.json(publicView(await findByRef(row.ref)))
    })
  }

  // "Check my status": the reference plus the phone number given on the form.
  app.post('/api/status', rateLimit({ max: 12, windowMs: 10 * 60 * 1000 }), async (req, res) => {
    const row = await findByRef(clean(req.body?.ref, 20).toUpperCase())
    const phone = String(req.body?.phone ?? '').replace(/\D/g, '')
    // An application counts only once its fee is paid; until then there is nothing to look up, and no way to pay from here.
    if (!row || row.payment_status !== 'paid' || !phone || !(phone === row.phone || phone.endsWith(row.phone))) return res.status(404).json({ error: 'not_found' })
    res.json(publicView(row))
  })

  // ---- For organisers -------------------------------------------------------

  const sign = (expires) => crypto.createHmac('sha256', config.sessionSecret).update(`admin.${expires}`).digest('hex')

  app.post('/api/admin/login', rateLimit({ max: 8, windowMs: 15 * 60 * 1000 }), (req, res) => {
    if (!config.adminPassword) return res.status(503).json({ error: 'admin_not_configured' })
    // Both are checked every time, and the answer does not say which of the two was wrong.
    const userOk = !config.adminUser || safeEqual(String(req.body?.user ?? '').trim().toLowerCase(), config.adminUser)
    const passwordOk = safeEqual(req.body?.password ?? '', config.adminPassword)
    if (!userOk || !passwordOk) return res.status(401).json({ error: 'wrong_password' })
    const expires = Date.now() + SESSION_HOURS * 60 * 60 * 1000
    res.json({ token: `${expires}.${sign(expires)}`, expires })
  })

  const admin = express.Router()
  admin.use((req, res, next) => {
    const [expires, signature] = (req.get('authorization') ?? '').replace(/^Bearer\s+/i, '').split('.')
    if (!config.adminPassword || !expires || !signature || Number(expires) < Date.now() || !safeEqual(signature, sign(expires))) {
      return res.status(401).json({ error: 'unauthorised' })
    }
    next()
  })

  const adminRow = (row) => ({
    ref: row.ref,
    createdAt: row.created_at,
    lang: row.lang,
    name: row.name,
    phone: row.phone,
    email: row.email,
    dob: row.dob,
    category: row.category,
    city: row.city,
    state: row.state,
    country: row.country,
    medium: row.medium,
    bio: row.bio,
    business: row.business ?? '', // only a stall has one; entries from before stalls have none
    status: row.status,
    note: row.admin_note,
    payment: {
      status: row.payment_status,
      amount: row.amount_paise / 100,
      orderId: row.order_id,
      paymentId: row.payment_id,
      mode: row.payment_mode,
      paidAt: row.paid_at,
    },
  })

  admin.get('/applications', async (req, res) => {
    const rows = await store.applications.list({ newestFirst: true })
    const paid = rows.filter((row) => row.payment_status === 'paid')
    res.json({
      applications: rows.map(adminRow),
      totals: {
        applications: rows.length,
        paid: paid.length,
        pending: rows.filter((row) => row.payment_status === 'pending').length,
        selected: rows.filter((row) => row.status === 'selected').length,
        // Money that actually came in through Razorpay; test and offline entries are left out.
        collected: paid.filter((row) => row.payment_mode === 'razorpay').reduce((sum, row) => sum + row.amount_paise, 0) / 100,
      },
      paymentMode: config.paymentMode,
      razorpayTest: Boolean(config.razorpayTest),
      drive: await driveSync.status(),
    })
  })

  const loadApplication = async (req, res, next) => {
    req.application = await findByRef(String(req.params.ref).toUpperCase())
    if (!req.application) return res.status(404).json({ error: 'not_found' })
    next()
  }

  admin.get('/applications/:ref', loadApplication, (req, res) => {
    const artworks = req.application.artworks.map(({ file, drive_id: driveId, ...work }) => ({ ...work, inDrive: Boolean(driveId) }))
    res.json({ ...adminRow(req.application), artworks, driveFolder: req.application.drive_folder ? folderUrl(req.application.drive_folder) : null })
  })

  // A photograph is on this server until it has been moved to Google Drive, and is fetched from there afterwards.
  admin.get('/applications/:ref/artworks/:position', loadApplication, async (req, res) => {
    const work = req.application.artworks.find((item) => item.position === Number(req.params.position))
    const file = work && path.resolve(uploadsDir, work.file)
    const here = Boolean(file) && file.startsWith(uploadsDir + path.sep) && fs.existsSync(file)
    if (!here && !(work?.drive_id && drive.configured)) return res.status(404).json({ error: 'not_found' })
    const headers = { 'Content-Type': work.mime, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=3600' }
    if (here) return fs.createReadStream(file).pipe(res.set(headers))
    let fetched
    try {
      fetched = await drive.download(work.drive_id)
    } catch (error) {
      // 404: someone deleted it in Drive. Anything else: Drive cannot be reached just now.
      return res.status(error.status === 404 ? 404 : 502).json({ error: error.status === 404 ? 'not_found' : 'drive_unavailable' })
    }
    Readable.fromWeb(fetched.body).on('error', () => res.destroy()).pipe(res.set(headers))
  })

  admin.patch('/applications/:ref', loadApplication, async (req, res) => {
    const row = req.application
    const { status, note, markPaidOffline } = req.body ?? {}
    if (status !== undefined) {
      if (!STATUSES.includes(status)) return res.status(400).json({ error: 'bad_status' })
      await store.applications.setStatus(row.ref, status)
    }
    if (note !== undefined) await store.applications.setNote(row.ref, String(note).slice(0, 1000))
    // For a fee the organisers received directly (cash or bank transfer).
    if (markPaidOffline === true && row.payment_status !== 'paid') await markPaid(row.ref, 'received by organisers', 'offline')
    res.json(adminRow(await findByRef(row.ref)))
  })

  // ---- Organisers: the launch screen -------------------------------------------

  const launchForAdmin = async () => {
    const launch = await launchSetting()
    return { ...launch, ...launchView(launch), previewKey }
  }

  admin.get('/launch', async (req, res) => res.json(await launchForAdmin()))

  admin.put('/launch', async (req, res) => {
    const { enabled, at, sound } = req.body ?? {}
    const next = { ...(await launchSetting()) }
    if (enabled !== undefined) next.enabled = enabled === true
    if (sound !== undefined) next.sound = sound === true
    if (at !== undefined) {
      if (at === null || at === '') next.at = null
      else if (typeof at !== 'string' || Number.isNaN(Date.parse(at))) return res.status(400).json({ error: 'validation', fields: { at: 'invalid' } })
      else next.at = new Date(at).toISOString()
    }
    await saveLaunch(next)
    res.json(await launchForAdmin())
  })

  // Opens the website for everyone after the last minute has played on every launch screen that is showing.
  admin.post('/launch/now', async (req, res) => {
    const launch = await launchSetting()
    if (!launchActive(launch)) return res.status(409).json({ error: 'not_active' })
    await saveLaunch({ ...launch, at: new Date(now().getTime() + LAUNCH_NOW_SECONDS * 1000).toISOString() })
    res.json(await launchForAdmin())
  })

  admin.get('/export.csv', async (req, res) => {
    const rows = await store.applications.list()
    const header = ['Reference', 'Submitted', 'Name', 'Phone', 'Email', 'Date of birth', 'Category', 'City', 'State', 'Country', 'Medium', 'Artworks', 'Status', 'Payment', 'Amount (₹)', 'Payment ID', 'Paid at', 'Paid through', 'About the artist (a stall: what it offers)', 'Organiser note', 'Photographs in Google Drive', 'Stall or business name']
    const lines = rows.map((row) => {
      const titles = row.artworks.map((work) => [work.title, [work.medium, work.size].filter(Boolean).join(', ')].filter(Boolean).join(' — ')).join('; ')
      return [row.ref, row.created_at, row.name, row.phone, row.email, row.dob, row.category, row.city, row.state, row.country, row.medium.replaceAll(',', ', '), titles, row.status, row.payment_status, row.amount_paise / 100, row.payment_id, row.paid_at, row.payment_mode, row.bio, row.admin_note, row.drive_folder ? folderUrl(row.drive_folder) : '', row.business ?? '']
    })
    res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="kala-parba-applications.csv"' })
    res.send(`﻿${[header, ...lines].map((line) => line.map(csvCell).join(',')).join('\r\n')}\r\n`)
  })

  // ---- Organisers: who has registered for the record event --------------------

  const recordRow = (row) => ({
    ref: row.ref,
    createdAt: row.created_at,
    lang: row.lang,
    kind: row.kind,
    name: row.name,
    class: row.class,
    school: row.school,
    contact: row.contact,
    phone: row.phone,
    email: row.email,
    address: row.address,
    city: row.city,
    students: row.students,
    // How many of them bring their own colours and brushes; null if this registration was not asked.
    ownMaterials: row.own_materials ?? null,
  })

  admin.get('/record', async (req, res) => {
    const rows = await store.records.list({ newestFirst: true })
    const count = (kind) => rows.filter((row) => row.kind === kind)
    const sum = (list) => list.reduce((total, row) => total + row.students, 0)
    const asked = rows.filter((row) => row.own_materials !== null && row.own_materials !== undefined)
    const bringing = asked.reduce((total, row) => total + row.own_materials, 0)
    res.json({
      entries: rows.map(recordRow),
      totals: {
        entries: rows.length,
        students: sum(rows),
        places: config.recordPlaces,
        byKind: Object.fromEntries(RECORD_KINDS.map((kind) => [kind, { entries: count(kind).length, students: sum(count(kind)) }])),
        // Colours and brushes, in students: who brings their own, who is to be given them at the venue,
        // and those whose registration was not asked.
        materials: { bringing, needed: sum(asked) - bringing, unanswered: sum(rows) - sum(asked) },
      },
      open: recordOpen(),
      deadline: config.recordDeadline.toISOString(),
    })
  })

  admin.get('/record.csv', async (req, res) => {
    const rows = await store.records.list()
    const header = ['Registration number', 'Registered', 'Type', 'Name', 'Class', 'School / art class', 'Parent, guardian or teacher in charge', 'Phone', 'Email', 'Address', 'City', 'Students', 'Bringing own colours and brushes', 'To be given colours and brushes']
    // The last two are numbers of students, so a column can be added up; both are blank where the question was not asked.
    const answered = (row) => row.own_materials !== null && row.own_materials !== undefined
    const lines = rows.map((row) => [row.ref, row.created_at, row.kind, row.name, row.class, row.school, row.contact, row.phone, row.email, row.address, row.city, row.students, answered(row) ? row.own_materials : '', answered(row) ? row.students - row.own_materials : ''])
    res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="kala-parba-record-event.csv"' })
    res.send(`\uFEFF${[header, ...lines].map((line) => line.map(csvCell).join(',')).join('\r\n')}\r\n`)
  })

  app.use('/api/admin', admin)
  app.use('/api', (req, res) => res.status(404).json({ error: 'not_found' }))

  // The website itself is a separate deployment (frontend/); this server only answers /api.
  app.get('/', (req, res) => res.json({ service: 'Kala Parba application server', ok: true }))

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)
    if (error instanceof multer.MulterError) {
      return res.status(error.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ error: error.code === 'LIMIT_FILE_SIZE' ? 'file_too_large' : 'bad_upload' })
    }
    if (error?.type === 'entity.parse.failed' || error?.type === 'entity.too.large') return res.status(400).json({ error: 'bad_body' })
    console.error(error)
    res.status(500).json({ error: 'server_error' })
  })

  return { app, store, payments, driveSync }
}
