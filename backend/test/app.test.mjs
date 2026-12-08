// Run with:  npm test
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { after, describe, test } from 'node:test'
import { createApp } from '../app.mjs'

const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64, 1)])
const tempDirs = []
const servers = []

async function start(overrides = {}, deps = {}) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kalaparba-test-'))
  tempDirs.push(dataDir)
  const config = {
    production: false,
    dataDir,
    corsOrigins: ['https://site.example'],
    trustProxy: false,
    feeRupees: 1000,
    juniorFeeRupees: 500,
    deadline: new Date('2026-12-21T23:59:59+05:30'),
    recordDeadline: new Date('2026-12-21T23:59:59+05:30'),
    recordPlaces: 1400,
    adminPassword: 'organiser-pass',
    sessionSecret: 'test-session-secret',
    razorpay: { keyId: '', keySecret: '', webhookSecret: '' },
    paymentMode: 'test',
    ...overrides,
  }
  const clock = { now: new Date('2026-12-03T10:00:00+05:30') }
  const { app, db } = createApp(config, { now: () => clock.now, ...deps })
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s))
  })
  servers.push(server)
  const base = `http://127.0.0.1:${server.address().port}`
  const call = async (method, url, { body, headers = {} } = {}) => {
    const isForm = body instanceof FormData
    const response = await fetch(base + url, {
      method,
      headers: { ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: body && !isForm ? JSON.stringify(body) : body,
    })
    const text = await response.text()
    let json
    try {
      json = JSON.parse(text)
    } catch {
      json = null
    }
    return { status: response.status, json, text, headers: response.headers }
  }
  return { call, db, clock, config, dataDir }
}

function form(overrides = {}, { photos = [JPEG, JPEG, JPEG] } = {}) {
  const data = new FormData()
  const fields = {
    lang: 'en',
    name: 'Asha Rao',
    phone: '98450 12345',
    email: 'asha@example.com',
    dob: '1990-05-20',
    city: 'Udupi',
    state: 'Karnataka',
    country: 'India',
    medium: 'watercolour',
    bio: 'Paints coastal landscapes.',
    agree: 'yes',
    title1: 'Monsoon at Malpe', medium1: 'watercolour', size1: '18" x 24"',
    title2: 'Paddy fields', medium2: 'acrylic', size2: '',
    title3: 'Temple street', medium3: 'oil', size3: '24" x 30"',
    ...overrides,
  }
  for (const [key, value] of Object.entries(fields)) if (value !== undefined) data.set(key, value)
  photos.forEach((bytes, i) => bytes && data.set(`photo${i + 1}`, new Blob([bytes], { type: 'image/jpeg' }), `work${i + 1}.jpg`))
  return data
}

const adminLogin = async (call) => {
  const { json } = await call('POST', '/api/admin/login', { body: { password: 'organiser-pass' } })
  return { Authorization: `Bearer ${json.token}` }
}

after(() => {
  for (const server of servers) server.close()
  for (const dir of tempDirs) fs.rmSync(dir, { recursive: true, force: true })
})

describe('applying', () => {
  test('a complete application is saved with its three photographs', async () => {
    const { call, dataDir } = await start()
    const { status, json } = await call('POST', '/api/applications', { body: form() })
    assert.equal(status, 201)
    assert.match(json.ref, /^KP27-[A-Z2-9]{6}$/)
    assert.equal(json.payment.status, 'pending')
    assert.equal(json.payment.amount, 1000)
    assert.equal(json.category, 'senior')
    assert.ok(json.token)
    assert.deepEqual(fs.readdirSync(path.join(dataDir, 'uploads', json.ref)).sort(), ['1.jpg', '2.jpg', '3.jpg'])
  })

  test('missing and invalid answers are named field by field', async () => {
    const { call } = await start()
    const body = form({ name: '', phone: '12345', email: 'not-an-email', dob: '2018-01-01', medium: 'crayon', agree: 'no', title2: '' }, { photos: [JPEG, null, Buffer.from('this is not a picture')] })
    const { status, json } = await call('POST', '/api/applications', { body })
    assert.equal(status, 400)
    assert.deepEqual(json.fields, {
      name: 'required', phone: 'invalid', email: 'invalid', dob: 'under_age', medium: 'required', agree: 'required',
      photo2: 'required', title2: 'required', photo3: 'not_an_image',
    })
  })

  test('an artist aged 10 to 17 is entered in the junior category at the junior fee', async () => {
    const { call } = await start()
    // The test clock reads 3 December 2026.
    const seventeen = await call('POST', '/api/applications', { body: form({ dob: '2008-12-04' }) })
    assert.equal(seventeen.status, 201)
    assert.equal(seventeen.json.category, 'junior')
    assert.equal(seventeen.json.payment.amount, 500)
    const ten = await call('POST', '/api/applications', { body: form({ dob: '2016-12-03', phone: '98450 12346' }) })
    assert.equal(ten.json.category, 'junior')
    assert.equal(ten.json.payment.amount, 500)
    const eighteen = await call('POST', '/api/applications', { body: form({ dob: '2008-12-03', phone: '98450 12347' }) })
    assert.equal(eighteen.json.category, 'senior')
    assert.equal(eighteen.json.payment.amount, 1000)
    const nine = await call('POST', '/api/applications', { body: form({ dob: '2016-12-04', phone: '98450 12348' }) })
    assert.equal(nine.status, 400)
    assert.equal(nine.json.fields.dob, 'under_age')
    assert.equal((await call('GET', '/api/config')).json.juniorFee, 500)
  })

  test('a junior sends one painting; the medium and three-artwork rules are for seniors only', async () => {
    const { call, dataDir } = await start()
    const junior = { dob: '2012-06-15', medium: undefined, title2: undefined, medium1: undefined, medium2: undefined, title3: undefined, medium3: undefined }
    const { status, json } = await call('POST', '/api/applications', { body: form(junior, { photos: [JPEG] }) })
    assert.equal(status, 201)
    assert.equal(json.category, 'junior')
    assert.deepEqual(fs.readdirSync(path.join(dataDir, 'uploads', json.ref)), ['1.jpg'])
    const missing = await call('POST', '/api/applications', { body: form({ ...junior, phone: '98450 12346', title1: '' }, { photos: [] }) })
    assert.equal(missing.status, 400)
    assert.deepEqual(missing.json.fields, { photo1: 'required', title1: 'required' })
    // The same answers from an adult are still checked against the senior rules.
    const senior = await call('POST', '/api/applications', { body: form({ ...junior, dob: '1990-05-20', phone: '98450 12347' }, { photos: [JPEG] }) })
    assert.deepEqual(senior.json.fields, { medium: 'required', medium1: 'required', photo2: 'required', title2: 'required', medium2: 'required', photo3: 'required', title3: 'required', medium3: 'required' })
  })

  test('applications are refused after the deadline', async () => {
    const { call, clock } = await start()
    clock.now = new Date('2026-12-22T00:00:01+05:30')
    assert.equal((await call('GET', '/api/config')).json.open, false)
    const { status, json } = await call('POST', '/api/applications', { body: form() })
    assert.equal(status, 403)
    assert.equal(json.error, 'closed')
  })

  test('with payments off the site is told applications are not open online', async () => {
    const { call } = await start({ paymentMode: 'off' })
    assert.equal((await call('GET', '/api/config')).json.open, false)
    assert.equal((await call('POST', '/api/applications', { body: form() })).status, 403)
  })

  test('naming another country does not skip the fee', async () => {
    const { call } = await start()
    const { status, json } = await call('POST', '/api/applications', { body: form({ country: 'Nepal' }) })
    assert.equal(status, 201)
    assert.equal(json.payment.status, 'pending')
    const abroad = await call('POST', '/api/applications', { body: form({ country: 'Nepal', phone: '+977 9812345678' }) })
    assert.equal(abroad.status, 400)
    assert.equal(abroad.json.fields.phone, 'invalid')
  })
})

describe('paying in test mode', () => {
  test('order, then test payment, marks the application paid; a second paid application from the same phone is refused', async () => {
    const { call } = await start()
    const created = (await call('POST', '/api/applications', { body: form() })).json
    const headers = { 'x-application-token': created.token }

    assert.equal((await call('POST', `/api/applications/${created.ref}/test-pay`, { headers })).status, 400, 'no payment before an order exists')
    const order = await call('POST', `/api/applications/${created.ref}/order`, { headers })
    assert.equal(order.json.mode, 'test')
    assert.equal(order.json.amount, 100000)

    const paid = await call('POST', `/api/applications/${created.ref}/test-pay`, { headers })
    assert.equal(paid.json.payment.status, 'paid')
    assert.equal(paid.json.payment.mode, 'test')

    assert.equal((await call('POST', `/api/applications/${created.ref}/order`, { headers })).status, 409)
    assert.equal((await call('POST', '/api/applications', { body: form() })).json.error, 'duplicate')
  })

  test('nobody can read or pay for an application without its token', async () => {
    const { call } = await start()
    const created = (await call('POST', '/api/applications', { body: form() })).json
    assert.equal((await call('GET', `/api/applications/${created.ref}`)).status, 404)
    assert.equal((await call('POST', `/api/applications/${created.ref}/order`, { headers: { 'x-application-token': 'wrong' } })).status, 404)
  })
})

describe('paying through Razorpay', () => {
  const razorpay = { keyId: 'rzp_test_key', keySecret: 'key-secret', webhookSecret: 'hook-secret' }
  const orders = []
  const fetchImpl = async (url, init) => {
    orders.push({ url, auth: init.headers.Authorization, body: JSON.parse(init.body) })
    return new Response(JSON.stringify({ id: `order_${orders.length}abc`, amount: 100000, currency: 'INR' }), { status: 200 })
  }
  const signPayment = (orderId, paymentId) => crypto.createHmac('sha256', razorpay.keySecret).update(`${orderId}|${paymentId}`).digest('hex')

  test('the order is created with the right amount and only a correctly signed payment is accepted', async () => {
    const { call } = await start({ paymentMode: 'razorpay', razorpay }, { fetchImpl })
    const created = (await call('POST', '/api/applications', { body: form() })).json
    const headers = { 'x-application-token': created.token }

    const order = (await call('POST', `/api/applications/${created.ref}/order`, { headers })).json
    assert.equal(order.keyId, 'rzp_test_key')
    const sent = orders.at(-1)
    assert.equal(sent.url, 'https://api.razorpay.com/v1/orders')
    assert.equal(sent.auth, `Basic ${Buffer.from('rzp_test_key:key-secret').toString('base64')}`)
    assert.deepEqual(sent.body, { amount: 100000, currency: 'INR', receipt: created.ref, notes: { application: created.ref } })

    // Asking again reuses the same order instead of opening a second one.
    assert.equal((await call('POST', `/api/applications/${created.ref}/order`, { headers })).json.orderId, order.orderId)

    assert.equal((await call('POST', `/api/applications/${created.ref}/test-pay`, { headers })).status, 404, 'no test payments when real keys are loaded')

    const forged = await call('POST', `/api/applications/${created.ref}/verify`, {
      headers,
      body: { razorpay_order_id: order.orderId, razorpay_payment_id: 'pay_1', razorpay_signature: 'f'.repeat(64) },
    })
    assert.equal(forged.status, 400)

    const otherOrder = await call('POST', `/api/applications/${created.ref}/verify`, {
      headers,
      body: { razorpay_order_id: 'order_else', razorpay_payment_id: 'pay_1', razorpay_signature: signPayment('order_else', 'pay_1') },
    })
    assert.equal(otherOrder.status, 400, 'a valid signature for a different order does not count')

    const good = await call('POST', `/api/applications/${created.ref}/verify`, {
      headers,
      body: { razorpay_order_id: order.orderId, razorpay_payment_id: 'pay_1', razorpay_signature: signPayment(order.orderId, 'pay_1') },
    })
    assert.equal(good.status, 200)
    assert.equal(good.json.payment.status, 'paid')
    assert.equal(good.json.payment.paymentId, 'pay_1')
  })

  test('a signed webhook marks the application paid; an unsigned one is ignored', async () => {
    const { call } = await start({ paymentMode: 'razorpay', razorpay }, { fetchImpl })
    const created = (await call('POST', '/api/applications', { body: form() })).json
    const headers = { 'x-application-token': created.token }
    const order = (await call('POST', `/api/applications/${created.ref}/order`, { headers })).json
    const body = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: { id: 'pay_hook', order_id: order.orderId, amount: 100000 } } } })
    const post = (signature) =>
      fetch(`http://127.0.0.1:${servers.at(-1).address().port}/api/webhooks/razorpay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-razorpay-signature': signature },
        body,
      })

    assert.equal((await post('0'.repeat(64))).status, 400)
    assert.equal((await call('GET', `/api/applications/${created.ref}`, { headers })).json.payment.status, 'pending')

    assert.equal((await post(crypto.createHmac('sha256', razorpay.webhookSecret).update(body).digest('hex'))).status, 200)
    const after = (await call('GET', `/api/applications/${created.ref}`, { headers })).json
    assert.equal(after.payment.status, 'paid')
    assert.equal(after.payment.paymentId, 'pay_hook')
  })
})

describe('checking status', () => {
  test('needs both the reference and the phone number', async () => {
    const { call } = await start()
    const created = (await call('POST', '/api/applications', { body: form() })).json
    assert.equal((await call('POST', '/api/status', { body: { ref: created.ref, phone: '9999999999' } })).status, 404)
    assert.equal((await call('POST', '/api/status', { body: { ref: 'KP27-ZZZZZZ', phone: '9845012345' } })).status, 404)
    const found = await call('POST', '/api/status', { body: { ref: created.ref.toLowerCase(), phone: '+91 98450 12345' } })
    assert.equal(found.status, 200)
    assert.equal(found.json.status, 'submitted')
    assert.equal(found.json.token, created.token, 'an unpaid application can be paid from the status screen')
  })
})

describe('organisers', () => {
  test('everything is locked without signing in, and a wrong password is refused', async () => {
    const { call } = await start()
    const created = (await call('POST', '/api/applications', { body: form() })).json
    for (const url of ['/api/admin/applications', `/api/admin/applications/${created.ref}`, `/api/admin/applications/${created.ref}/artworks/1`, '/api/admin/export.csv']) {
      assert.equal((await call('GET', url)).status, 401, url)
    }
    assert.equal((await call('GET', '/api/admin/applications', { headers: { Authorization: `Bearer ${Date.now() + 99999}.${'a'.repeat(64)}` } })).status, 401)
    assert.equal((await call('POST', '/api/admin/login', { body: { password: 'guess' } })).status, 401)
  })

  test('sign-in is impossible until a password is configured', async () => {
    const { call } = await start({ adminPassword: '' })
    assert.equal((await call('POST', '/api/admin/login', { body: { password: '' } })).status, 503)
  })

  test('can list, open, view artwork, select, mark paid offline and export', async () => {
    const { call } = await start()
    const created = (await call('POST', '/api/applications', { body: form({ name: '=HYPERLINK("http://x")' }) })).json
    const headers = await adminLogin(call)

    const list = (await call('GET', '/api/admin/applications', { headers })).json
    assert.equal(list.totals.applications, 1)
    assert.equal(list.totals.pending, 1)
    assert.equal(list.applications[0].phone, '9845012345')

    const detail = (await call('GET', `/api/admin/applications/${created.ref}`, { headers })).json
    assert.deepEqual(detail.artworks.map((work) => work.title), ['Monsoon at Malpe', 'Paddy fields', 'Temple street'])
    assert.equal(detail.artworks[0].file, undefined, 'storage paths stay on the server')

    const image = await call('GET', `/api/admin/applications/${created.ref}/artworks/2`, { headers })
    assert.equal(image.status, 200)
    assert.equal(image.headers.get('content-type'), 'image/jpeg')

    const updated = (await call('PATCH', `/api/admin/applications/${created.ref}`, { headers, body: { status: 'selected', note: 'Strong watercolours', markPaidOffline: true } })).json
    assert.equal(updated.status, 'selected')
    assert.equal(updated.note, 'Strong watercolours')
    assert.equal(updated.payment.status, 'paid')
    assert.equal(updated.payment.mode, 'offline')
    assert.equal((await call('PATCH', `/api/admin/applications/${created.ref}`, { headers, body: { status: 'winner' } })).status, 400)

    const totals = (await call('GET', '/api/admin/applications', { headers })).json.totals
    assert.equal(totals.collected, 0, 'offline fees are not counted as online takings')

    const csv = await call('GET', '/api/admin/export.csv', { headers })
    assert.equal(csv.status, 200)
    assert.ok(csv.text.includes(created.ref))
    assert.ok(csv.text.includes(`"'=HYPERLINK(""http://x"")"`), 'a name that looks like a formula is exported as plain text')
  })
})

describe('running apart from the website', () => {
  test('only the website named in CORS_ORIGIN may call the server from a browser', async () => {
    const { call } = await start()

    const preflight = await call('OPTIONS', '/api/admin/applications', {
      headers: { Origin: 'https://site.example', 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'authorization' },
    })
    assert.equal(preflight.status, 204)
    assert.equal(preflight.headers.get('access-control-allow-origin'), 'https://site.example')
    assert.match(preflight.headers.get('access-control-allow-headers'), /Authorization/)
    assert.match(preflight.headers.get('access-control-allow-headers'), /x-application-token/)
    assert.match(preflight.headers.get('access-control-allow-methods'), /PATCH/)

    const allowed = await call('GET', '/api/config', { headers: { Origin: 'https://site.example' } })
    assert.equal(allowed.status, 200)
    assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://site.example')

    const refused = await call('GET', '/api/config', { headers: { Origin: 'https://someone-else.example' } })
    assert.equal(refused.headers.get('access-control-allow-origin'), null, 'a browser on another site is not let in')

    const errorReply = await call('GET', '/api/admin/applications', { headers: { Origin: 'https://site.example' } })
    assert.equal(errorReply.status, 401)
    assert.equal(errorReply.headers.get('access-control-allow-origin'), 'https://site.example', 'the website can read error replies too')
  })

  test('answers the host health check and serves no website', async () => {
    const { call } = await start()
    const health = await call('GET', '/health')
    assert.equal(health.status, 200)
    assert.deepEqual(health.json, { ok: true })
    assert.equal((await call('GET', '/admin')).status, 404)
  })

  test('the fees and last date match what the website shows', async (t) => {
    const siteFile = path.resolve(import.meta.dirname, '../../frontend/src/data/site.js')
    if (!fs.existsSync(siteFile)) return t.skip('the website folder is not next to the server here')
    const { site } = await import(siteFile)
    const { settings } = await import('../settings.mjs')
    assert.equal(settings.applicationFee, site.applicationFee)
    assert.equal(settings.juniorFee, site.juniorFee)
    assert.equal(settings.applyDeadline, site.applyDeadline)
    assert.equal(settings.recordDeadline, site.recordDeadline)
  })
})

describe('registering for the record event', () => {
  const student = { kind: 'student', name: 'Diya Shetty', class: '7', school: 'Canara High School', contact: 'Suma Shetty', phone: '98450 12345', city: 'Mangaluru', agree: true }
  const institution = { kind: 'institution', name: 'St Aloysius High School', address: 'Light House Hill Road, Kodialbail', contact: 'Ravi Kumar', phone: '9900112233', email: 'office@school.example', city: 'Mangaluru', students: 60, agree: true }
  const teacher = { kind: 'teacher', name: 'Asha Rao', school: 'Chitra Art Classes', phone: '9741000111', city: 'Udupi', students: 12, agree: true }

  test('a student, an institution and an art teacher each get a registration number, with no fee', async () => {
    // Payments switched off: the art competition is closed, the free record registration is not.
    const { call, db } = await start({ paymentMode: 'off' })
    const config = (await call('GET', '/api/config')).json
    assert.equal(config.open, false)
    assert.deepEqual(config.record, { open: true, deadline: '2026-12-21T18:29:59.000Z', places: 1400 })

    const one = await call('POST', '/api/record', { body: student })
    assert.equal(one.status, 201)
    assert.match(one.json.ref, /^GB27-[A-Z2-9]{6}$/)
    assert.deepEqual({ ...one.json, ref: '' }, { ref: '', kind: 'student', name: 'Diya Shetty', students: 1 })

    const many = await call('POST', '/api/record', { body: institution })
    assert.equal(many.status, 201)
    assert.equal(many.json.students, 60)

    const guide = await call('POST', '/api/record', { body: teacher })
    assert.equal(guide.status, 201)
    assert.equal(guide.json.students, 12)

    const saved = db.prepare('SELECT * FROM record_entries WHERE ref = ?').get(one.json.ref)
    assert.equal(saved.phone, '9845012345')
    assert.equal(saved.class, '7')
    assert.equal(saved.contact, 'Suma Shetty')
  })

  test('says what is missing, and what each kind does not need is not asked for', async () => {
    const { call } = await start()
    const empty = await call('POST', '/api/record', { body: { kind: 'student' } })
    assert.equal(empty.status, 400)
    assert.deepEqual(Object.keys(empty.json.fields).sort(), ['agree', 'city', 'class', 'contact', 'name', 'phone', 'school'])

    const school = await call('POST', '/api/record', { body: { kind: 'institution', agree: true } })
    assert.deepEqual(Object.keys(school.json.fields).sort(), ['address', 'city', 'contact', 'name', 'phone', 'students'])

    const guide = await call('POST', '/api/record', { body: { kind: 'teacher', agree: true } })
    assert.deepEqual(Object.keys(guide.json.fields).sort(), ['city', 'name', 'phone', 'school', 'students'])

    assert.deepEqual((await call('POST', '/api/record', { body: { ...student, class: '13' } })).json.fields, { class: 'required' })
    assert.deepEqual((await call('POST', '/api/record', { body: { ...institution, students: 5000 } })).json.fields, { students: 'invalid' })
    assert.deepEqual((await call('POST', '/api/record', { body: { ...institution, students: 2.5 } })).json.fields, { students: 'invalid' })
    assert.deepEqual((await call('POST', '/api/record', { body: { ...teacher, email: 'not-an-email' } })).json.fields, { email: 'invalid' })
    assert.deepEqual((await call('POST', '/api/record', { body: { ...student, kind: 'visitor' } })).json.fields, { kind: 'required' })
  })

  test('sending the same registration twice gives back the same number', async () => {
    const { call, db } = await start()
    const first = (await call('POST', '/api/record', { body: student })).json
    const again = await call('POST', '/api/record', { body: { ...student, name: 'diya shetty' } })
    assert.equal(again.status, 200)
    assert.equal(again.json.ref, first.ref)
    assert.equal(again.json.already, true)
    // A brother or sister on the same phone number is a separate registration.
    const sibling = await call('POST', '/api/record', { body: { ...student, name: 'Arav Shetty', class: '4' } })
    assert.equal(sibling.status, 201)
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM record_entries').get().n, 2)
  })

  test('closes after the last date', async () => {
    const { call, clock } = await start()
    clock.now = new Date('2026-12-22T00:00:01+05:30')
    assert.equal((await call('GET', '/api/config')).json.record.open, false)
    const late = await call('POST', '/api/record', { body: student })
    assert.equal(late.status, 403)
    assert.equal(late.json.error, 'closed')
  })

  test('organisers see everyone who registered, the totals, and a spreadsheet', async () => {
    const { call } = await start()
    for (const body of [student, institution, teacher]) await call('POST', '/api/record', { body })
    assert.equal((await call('GET', '/api/admin/record')).status, 401)

    const login = await call('POST', '/api/admin/login', { body: { password: 'organiser-pass' } })
    const headers = { Authorization: `Bearer ${login.json.token}` }
    const list = (await call('GET', '/api/admin/record', { headers })).json
    assert.equal(list.entries.length, 3)
    assert.deepEqual(list.totals, {
      entries: 3,
      students: 73,
      places: 1400,
      byKind: { student: { entries: 1, students: 1 }, institution: { entries: 1, students: 60 }, teacher: { entries: 1, students: 12 } },
    })
    assert.equal(list.entries.find((entry) => entry.kind === 'institution').address, 'Light House Hill Road, Kodialbail')

    const csv = await call('GET', '/api/admin/record.csv', { headers })
    assert.equal(csv.status, 200)
    assert.match(csv.headers.get('content-disposition'), /kala-parba-record-event\.csv/)
    assert.ok(csv.text.includes('St Aloysius High School'))
    assert.ok(csv.text.includes('"Light House Hill Road, Kodialbail"'))
  })
})
