// Run with:  npm test
// The same tests run against MongoDB when TEST_MONGO_URI names a server (never the production one):
// each test then works in a database of its own, which is removed afterwards.
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { after, describe, test } from 'node:test'
import { createApp } from '../app.mjs'
import { createDrive } from '../drive.mjs'
import { mongoStore, sqliteStore } from '../store.mjs'

const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64, 1)])
const tempDirs = []
const servers = []
const stores = []
const MONGO = process.env.TEST_MONGO_URI
/** The store a test server uses: the data folder's own SQLite file, or its own MongoDB database. */
async function openTestStore(dataDir) {
  fs.mkdirSync(dataDir, { recursive: true })
  const store = MONGO ? await mongoStore(MONGO, { dbName: path.basename(dataDir) }) : sqliteStore(path.join(dataDir, 'kalaparba.db'))
  stores.push(store)
  return store
}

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
    mehendiFeeRupees: 350,
    stallFeeRupees: 3000,
    deadline: new Date('2026-12-21T23:59:59+05:30'),
    mehendiDeadline: new Date('2026-12-30T23:59:59+05:30'),
    recordDeadline: new Date('2026-12-21T23:59:59+05:30'),
    recordPlaces: 1400,
    adminPassword: 'organiser-pass',
    sessionSecret: 'test-session-secret',
    razorpay: { keyId: '', keySecret: '', webhookSecret: '' },
    paymentMode: 'test',
    ...overrides,
  }
  const clock = { now: new Date('2026-12-03T10:00:00+05:30') }
  const store = deps.store ?? (await openTestStore(config.dataDir))
  const { app, driveSync } = createApp(config, { now: () => clock.now, ...deps, store })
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
  call.base = base
  return { call, store, clock, config, dataDir: config.dataDir, driveSync }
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

after(async () => {
  for (const server of servers) server.close()
  for (const store of stores) {
    await store.drop?.().catch(() => {})
    await store.close().catch(() => {})
  }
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
    const body = form({ name: '', phone: '12345', email: 'not-an-email', dob: '2018-01-01', medium: 'crayon', agree: 'no', title1: '' }, { photos: [JPEG, null, Buffer.from('this is not a picture')] })
    const { status, json } = await call('POST', '/api/applications', { body })
    assert.equal(status, 400)
    assert.deepEqual(json.fields, {
      name: 'required', phone: 'invalid', email: 'invalid', dob: 'under_age', medium: 'required', agree: 'required',
      title1: 'required', photo2: 'required', photo3: 'not_an_image',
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

  test('a junior sends one painting; the medium rules are for seniors only', async () => {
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
    assert.deepEqual(senior.json.fields, { medium: 'required', medium1: 'required' })
  })

  test('a senior must send the first artwork; the second and third are optional', async () => {
    const { call, dataDir } = await start()
    const headers = await adminLogin(call)
    const none = { title2: undefined, medium2: undefined, size2: undefined, title3: undefined, medium3: undefined, size3: undefined }
    const titles = async (ref) => (await call('GET', `/api/admin/applications/${ref}`, { headers })).json.artworks.map((work) => `${work.position} ${work.title}`)

    const one = await call('POST', '/api/applications', { body: form(none, { photos: [JPEG] }) })
    assert.equal(one.status, 201)
    assert.deepEqual(fs.readdirSync(path.join(dataDir, 'uploads', one.json.ref)), ['1.jpg'])
    assert.deepEqual(await titles(one.json.ref), ['1 Monsoon at Malpe'])

    // A first and a third artwork are stored as 1 and 2. A medium chosen for an artwork that was not sent is ignored.
    const gap = await call('POST', '/api/applications', { body: form({ phone: '98450 12346', title2: undefined, size2: undefined }, { photos: [JPEG, null, JPEG] }) })
    assert.equal(gap.status, 201)
    assert.deepEqual(await titles(gap.json.ref), ['1 Monsoon at Malpe', '2 Temple street'])

    const noFirst = await call('POST', '/api/applications', { body: form({ phone: '98450 12347' }, { photos: [null, JPEG, JPEG] }) })
    assert.deepEqual(noFirst.json.fields, { photo1: 'required' })
    // An artwork that is started has to be finished: a title needs its photograph, a photograph its title and medium.
    const half = await call('POST', '/api/applications', { body: form({ phone: '98450 12347', title3: undefined, medium3: undefined }, { photos: [JPEG, null, JPEG] }) })
    assert.deepEqual(half.json.fields, { photo2: 'required', title3: 'required', medium3: 'required' })
  })

  test('a senior can name more than one main medium', async () => {
    const { call } = await start()
    const headers = await adminLogin(call)
    // Stored in the order the form shows them, whatever order they arrive in.
    const all = await call('POST', '/api/applications', { body: form({ medium: 'oil,watercolour,acrylic' }) })
    assert.equal(all.status, 201)
    assert.equal((await call('GET', `/api/admin/applications/${all.json.ref}`, { headers })).json.medium, 'watercolour,acrylic,oil')
    const two = await call('POST', '/api/applications', { body: form({ medium: 'oil, watercolour', phone: '98450 12346' }) })
    assert.equal((await call('GET', `/api/admin/applications/${two.json.ref}`, { headers })).json.medium, 'watercolour,oil')
    for (const medium of ['', 'oil,crayon', 'oil,']) {
      const refused = await call('POST', '/api/applications', { body: form({ medium, phone: '98450 12347' }) })
      assert.deepEqual(refused.json.fields, { medium: 'required' }, medium)
    }
    assert.ok((await call('GET', '/api/admin/export.csv', { headers })).text.includes('"watercolour, acrylic, oil"'))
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

describe('the Mehendi competition', () => {
  // What its form sends: who the artist is, and nothing about paintings.
  const mehendi = (overrides = {}) => form({ category: 'mehendi', medium: undefined, bio: undefined, title1: undefined, medium1: undefined, size1: undefined, title2: undefined, medium2: undefined, size2: undefined, title3: undefined, medium3: undefined, size3: undefined, ...overrides }, { photos: [] })

  test('is registered for with no photographs, at its own fee, and gets a number of its own', async () => {
    const { call, store, dataDir } = await start()
    assert.equal((await call('GET', '/api/config')).json.mehendiFee, 350)

    const created = await call('POST', '/api/applications', { body: mehendi() })
    assert.equal(created.status, 201)
    assert.match(created.json.ref, /^MH27-[A-Z2-9]{6}$/)
    assert.equal(created.json.category, 'mehendi')
    assert.deepEqual(created.json.payment, { status: 'pending', amount: 350, paidAt: null, paymentId: null, mode: null })

    const saved = await store.applications.byRef(created.json.ref)
    assert.equal(saved.medium, '')
    assert.deepEqual(saved.artworks, [])
    assert.equal(fs.existsSync(path.join(dataDir, 'uploads', created.json.ref)), false, 'no folder is made for photographs that will never come')
  })

  test('stays open after the art competition has closed, until its own last date', async () => {
    const { call, clock } = await start()
    clock.now = new Date('2026-12-22T00:00:01+05:30')
    const config = (await call('GET', '/api/config')).json
    assert.equal(config.open, false)
    assert.deepEqual(config.mehendi, { open: true, deadline: new Date('2026-12-30T23:59:59+05:30').toISOString() })
    assert.equal((await call('POST', '/api/applications', { body: form() })).status, 403, 'the art competition has closed')
    assert.equal((await call('POST', '/api/applications', { body: mehendi() })).status, 201)

    clock.now = new Date('2026-12-31T00:00:01+05:30')
    assert.equal((await call('GET', '/api/config')).json.mehendi.open, false)
    const late = await call('POST', '/api/applications', { body: mehendi({ phone: '98450 33333' }) })
    assert.equal(late.status, 403)
    assert.equal(late.json.error, 'closed')
  })

  test('is open to every age, and still asks for everything else', async () => {
    const { call } = await start()
    assert.equal((await call('POST', '/api/applications', { body: mehendi({ dob: '2019-06-01', phone: '98450 11111' }) })).status, 201, 'a child of seven')
    assert.equal((await call('POST', '/api/applications', { body: mehendi({ dob: '1950-06-01', phone: '98450 22222' }) })).status, 201)
    assert.deepEqual((await call('POST', '/api/applications', { body: mehendi({ dob: '2027-06-01' }) })).json.fields, { dob: 'invalid' }, 'a date still to come')

    const empty = await call('POST', '/api/applications', { body: mehendi({ name: '', phone: '123', email: 'nobody', dob: '', city: '', state: '', agree: undefined }) })
    assert.equal(empty.status, 400)
    assert.deepEqual(Object.keys(empty.json.fields).sort(), ['agree', 'city', 'dob', 'email', 'name', 'phone', 'state'])
  })

  test('is paid for like any entry; one paid entry per phone number, apart from the art competition', async () => {
    const { call } = await start()
    const headers = await adminLogin(call)
    const created = (await call('POST', '/api/applications', { body: mehendi() })).json
    const token = { 'x-application-token': created.token }
    const order = await call('POST', `/api/applications/${created.ref}/order`, { headers: token })
    assert.equal(order.json.amount, 35000)
    assert.equal((await call('POST', `/api/applications/${created.ref}/test-pay`, { headers: token })).json.payment.status, 'paid')

    assert.equal((await call('POST', '/api/applications', { body: mehendi() })).json.error, 'duplicate', 'a second Mehendi entry from the same phone')
    // The same artist may also enter the art competition, and having done so does not block the Mehendi one.
    const painting = await call('POST', '/api/applications', { body: form() })
    assert.equal(painting.status, 201)
    assert.equal(painting.json.category, 'senior')
    await call('PATCH', `/api/admin/applications/${painting.json.ref}`, { headers, body: { markPaidOffline: true } })
    assert.equal((await call('POST', '/api/applications', { body: form() })).json.error, 'duplicate')

    const status = await call('POST', '/api/status', { body: { ref: created.ref, phone: '9845012345' } })
    assert.equal(status.json.category, 'mehendi')
    const list = (await call('GET', '/api/admin/applications', { headers })).json
    assert.deepEqual(list.applications.map((item) => item.category).sort(), ['mehendi', 'senior'])
    const csv = (await call('GET', '/api/admin/export.csv', { headers })).text
    assert.match(csv, new RegExp(`${created.ref},[^\n]*,mehendi,`))
  })

  test('a painting entry paid first does not block a Mehendi entry from the same phone', async () => {
    const { call } = await start()
    const headers = await adminLogin(call)
    const painting = (await call('POST', '/api/applications', { body: form() })).json
    await call('PATCH', `/api/admin/applications/${painting.ref}`, { headers, body: { markPaidOffline: true } })
    assert.equal((await call('POST', '/api/applications', { body: mehendi() })).status, 201)
  })
})

describe('booking a stall', () => {
  // What its form sends: who runs the stall, its name and what it will offer. No date of birth, nothing about paintings.
  const stall = (overrides = {}) => form({ category: 'stall', business: 'Henna House', bio: 'Mehendi designs and mehendi cones.', dob: undefined, medium: undefined, title1: undefined, medium1: undefined, size1: undefined, title2: undefined, medium2: undefined, size2: undefined, title3: undefined, medium3: undefined, size3: undefined, ...overrides }, { photos: [] })

  test('is booked with no date of birth and no photographs, at the stall fee, and gets a number of its own', async () => {
    const { call, store, dataDir } = await start()
    assert.equal((await call('GET', '/api/config')).json.stallFee, 3000)

    const created = await call('POST', '/api/applications', { body: stall() })
    assert.equal(created.status, 201)
    assert.match(created.json.ref, /^ST27-[A-Z2-9]{6}$/)
    assert.equal(created.json.category, 'stall')
    assert.deepEqual(created.json.payment, { status: 'pending', amount: 3000, paidAt: null, paymentId: null, mode: null })

    const saved = await store.applications.byRef(created.json.ref)
    assert.equal(saved.business, 'Henna House')
    assert.equal(saved.bio, 'Mehendi designs and mehendi cones.')
    assert.equal(saved.dob, '')
    assert.equal(saved.medium, '')
    assert.deepEqual(saved.artworks, [])
    assert.equal(fs.existsSync(path.join(dataDir, 'uploads', created.json.ref)), false)
  })

  test('asks for the stall\'s name and what it offers, and for how to reach whoever runs it', async () => {
    const { call } = await start()
    const empty = await call('POST', '/api/applications', { body: stall({ name: '', business: '', bio: '', phone: '123', email: 'nobody', city: '', state: '', agree: undefined }) })
    assert.equal(empty.status, 400)
    assert.deepEqual(Object.keys(empty.json.fields).sort(), ['agree', 'bio', 'business', 'city', 'email', 'name', 'phone', 'state'])
    // A date of birth sent anyway is not kept, and a wrong one is not a reason to refuse.
    const created = await call('POST', '/api/applications', { body: stall({ dob: 'not a date' }) })
    assert.equal(created.status, 201)
  })

  test('is paid for like any entry, one paid stall per phone number, and shows for the organisers', async () => {
    const { call } = await start()
    const headers = await adminLogin(call)
    const created = (await call('POST', '/api/applications', { body: stall() })).json
    const token = { 'x-application-token': created.token }
    assert.equal((await call('POST', `/api/applications/${created.ref}/order`, { headers: token })).json.amount, 300000)
    assert.equal((await call('POST', '/api/status', { body: { ref: created.ref, phone: '9845012345' } })).status, 404, 'not booked until the fee is paid')
    assert.equal((await call('POST', `/api/applications/${created.ref}/test-pay`, { headers: token })).json.payment.status, 'paid')

    assert.equal((await call('POST', '/api/applications', { body: stall() })).json.error, 'duplicate', 'a second stall from the same phone')
    // Whoever runs a stall may also enter the competitions: each is counted apart.
    const mehendi = await call('POST', '/api/applications', { body: stall({ category: 'mehendi', dob: '1990-05-20' }) })
    assert.equal(mehendi.status, 201)
    assert.equal(mehendi.json.category, 'mehendi')
    assert.equal((await call('POST', '/api/applications', { body: form() })).status, 201)

    const status = await call('POST', '/api/status', { body: { ref: created.ref, phone: '9845012345' } })
    assert.equal(status.json.category, 'stall')
    assert.equal(status.json.payment.amount, 3000)

    const list = (await call('GET', '/api/admin/applications', { headers })).json
    const listed = list.applications.find((item) => item.ref === created.ref)
    assert.equal(listed.category, 'stall')
    assert.equal(listed.business, 'Henna House')
    assert.equal(listed.bio, 'Mehendi designs and mehendi cones.')
    assert.equal(listed.dob, '')
    assert.equal(list.applications.find((item) => item.ref === mehendi.json.ref).business, '', 'only a stall has a business name')
    const detail = (await call('GET', `/api/admin/applications/${created.ref}`, { headers })).json
    assert.equal(detail.business, 'Henna House')

    const csv = (await call('GET', '/api/admin/export.csv', { headers })).text
    assert.match(csv.split('\r\n')[0], /,Stall or business name$/)
    assert.match(csv, new RegExp(`${created.ref},[^\n]*,,stall,[^\n]*,paid,3000,[^\n]*,Henna House\r\n`))
  })

  test('closes with the art competition: after the last date, or while payments are off', async () => {
    const late = await start({}, { now: () => new Date('2026-12-22T00:00:00+05:30') })
    assert.equal((await late.call('POST', '/api/applications', { body: stall() })).status, 403)
    const off = await start({ paymentMode: 'off' })
    assert.equal((await off.call('POST', '/api/applications', { body: stall() })).status, 403)
  })
})

describe('the Rangoli competition', () => {
  // What its form sends: who the artist is. Nothing about paintings, and nothing to pay.
  const rangoli = (overrides = {}) => form({ category: 'rangoli', medium: undefined, bio: undefined, title1: undefined, medium1: undefined, size1: undefined, title2: undefined, medium2: undefined, size2: undefined, title3: undefined, medium3: undefined, size3: undefined, ...overrides }, { photos: [] })

  test('is free: the registration is complete as soon as it is sent, with a number of its own', async () => {
    const { call, store, dataDir, clock } = await start()
    assert.deepEqual((await call('GET', '/api/config')).json.rangoli, { open: true })

    const created = await call('POST', '/api/applications', { body: rangoli() })
    assert.equal(created.status, 201)
    assert.match(created.json.ref, /^RG27-[A-Z2-9]{6}$/)
    assert.equal(created.json.category, 'rangoli')
    assert.deepEqual(created.json.payment, { status: 'paid', amount: 0, paidAt: clock.now.toISOString(), paymentId: '', mode: 'free' })

    const saved = await store.applications.byRef(created.json.ref)
    assert.deepEqual(saved.artworks, [])
    assert.equal(fs.existsSync(path.join(dataDir, 'uploads', created.json.ref)), false)
    // There is nothing to pay, so no payment can be started for it.
    const order = await call('POST', `/api/applications/${created.json.ref}/order`, { headers: { 'x-application-token': created.json.token } })
    assert.equal(order.json.error, 'already_paid')

    const status = await call('POST', '/api/status', { body: { ref: created.json.ref, phone: '9845012345' } })
    assert.equal(status.status, 200)
    assert.equal(status.json.category, 'rangoli')
  })

  test('is open to every age, asks for the same details, and takes one entry per phone number', async () => {
    const { call } = await start()
    assert.equal((await call('POST', '/api/applications', { body: rangoli({ dob: '2019-06-01', phone: '98450 11111' }) })).status, 201, 'a child of seven')
    assert.equal((await call('POST', '/api/applications', { body: rangoli({ dob: '1950-06-01', phone: '98450 22222' }) })).status, 201)
    const empty = await call('POST', '/api/applications', { body: rangoli({ name: '', phone: '123', email: 'nobody', dob: '', city: '', state: '', agree: undefined }) })
    assert.equal(empty.status, 400)
    assert.deepEqual(Object.keys(empty.json.fields).sort(), ['agree', 'city', 'dob', 'email', 'name', 'phone', 'state'], 'agree carries the rule against rangoli of gods')

    assert.equal((await call('POST', '/api/applications', { body: rangoli({ phone: '98450 11111' }) })).json.error, 'duplicate')
  })

  test('is counted apart from the art and Mehendi competitions, and shows on the organisers\' pages', async () => {
    const { call } = await start()
    const headers = await adminLogin(call)
    const entry = (await call('POST', '/api/applications', { body: rangoli() })).json
    // The same phone number can still enter the other two, and paying for them is not blocked.
    const painting = await call('POST', '/api/applications', { body: form() })
    assert.equal(painting.status, 201)
    const mehendi = await call('POST', '/api/applications', { body: rangoli({ category: 'mehendi' }) })
    assert.equal(mehendi.status, 201)
    assert.match(mehendi.json.ref, /^MH27-/)
    assert.equal(mehendi.json.payment.status, 'pending')
    await call('PATCH', `/api/admin/applications/${painting.json.ref}`, { headers, body: { markPaidOffline: true } })
    await call('PATCH', `/api/admin/applications/${mehendi.json.ref}`, { headers, body: { markPaidOffline: true } })
    assert.equal((await call('POST', '/api/applications', { body: rangoli() })).json.error, 'duplicate')

    const list = (await call('GET', '/api/admin/applications', { headers })).json
    assert.deepEqual(list.applications.map((item) => item.category).sort(), ['mehendi', 'rangoli', 'senior'])
    assert.equal(list.applications.find((item) => item.ref === entry.ref).payment.mode, 'free')
    assert.equal(list.totals.collected, 0)
    const csv = (await call('GET', '/api/admin/export.csv', { headers })).text
    assert.match(csv, new RegExp(`${entry.ref},[^\n]*,rangoli,[^\n]*,paid,0,,[^\n]*,free,`))
  })

  test('stays open while payments are switched off, and closes after the last date', async () => {
    const { call, clock } = await start({ paymentMode: 'off' })
    assert.equal((await call('GET', '/api/config')).json.open, false)
    assert.equal((await call('POST', '/api/applications', { body: rangoli() })).status, 201)
    assert.equal((await call('POST', '/api/applications', { body: rangoli({ category: 'mehendi', phone: '98450 33333' }) })).json.error, 'closed', 'a competition with a fee cannot be entered')

    clock.now = new Date('2026-12-22T00:00:01+05:30')
    assert.deepEqual((await call('GET', '/api/config')).json.rangoli, { open: false })
    assert.equal((await call('POST', '/api/applications', { body: rangoli({ phone: '98450 44444' }) })).json.error, 'closed')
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

  test('an order left by the practice screen or by other keys is replaced with one Razorpay knows', async () => {
    const { call, store } = await start({ paymentMode: 'razorpay', razorpay }, { fetchImpl })
    const created = (await call('POST', '/api/applications', { body: form() })).json
    const headers = { 'x-application-token': created.token }
    const ask = async () => (await call('POST', `/api/applications/${created.ref}/order`, { headers })).json.orderId
    const leave = (orderId, key) => store.applications.setOrder(created.ref, orderId, key)

    // Started while the server had no keys: the practice screen left a pretend order behind.
    for (const key of ['', null]) {
      await leave('order_test_0123456789abcdef', key)
      const before = orders.length
      const fresh = await ask()
      assert.equal(orders.length, before + 1, 'Razorpay is asked for a real order')
      assert.doesNotMatch(fresh, /^order_test_/)
      assert.equal(await ask(), fresh, 'and that one is kept')
    }

    // Made with test keys that have since been swapped for other ones.
    await leave('order_fromOtherKeys', 'rzp_test_previous')
    assert.notEqual(await ask(), 'order_fromOtherKeys')

    // From before the key was recorded, and not a practice one: still good.
    await leave('order_olderReal', null)
    const before = orders.length
    assert.equal(await ask(), 'order_olderReal')
    assert.equal(orders.length, before)
  })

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
    const lookUp = () => call('POST', '/api/status', { body: { ref: created.ref.toLowerCase(), phone: '+91 98450 12345' } })
    assert.equal((await lookUp()).status, 404, 'not registered until the fee is paid')

    const pay = { headers: { 'x-application-token': created.token } }
    await call('POST', `/api/applications/${created.ref}/order`, pay)
    await call('POST', `/api/applications/${created.ref}/test-pay`, pay)
    const found = await lookUp()
    assert.equal(found.status, 200)
    assert.equal(found.json.status, 'submitted')
    assert.equal(found.json.payment.status, 'paid')
    assert.equal(found.json.token, undefined, 'the status screen is not a way to pay')
  })
})

describe('organisers', () => {
  test('with a user ID set, both the user ID and the password are needed', async () => {
    const { call } = await start({ adminUser: 'admin@example.org' })
    const signIn = async (body) => (await call('POST', '/api/admin/login', { body })).status
    assert.equal(await signIn({ password: 'organiser-pass' }), 401, 'the password alone')
    assert.equal(await signIn({ user: 'someone@example.org', password: 'organiser-pass' }), 401, 'the wrong user ID')
    assert.equal(await signIn({ user: 'admin@example.org', password: 'guess' }), 401, 'the wrong password')
    assert.equal(await signIn({ user: ' Admin@Example.org ', password: 'organiser-pass' }), 200, 'capitals and stray spaces in the user ID do not matter')
  })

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

// A stand-in for Google Drive that keeps what it is given. `refuse(n)` makes the next n uploads
// fail; `damage(n)` makes the next n arrive altered, as a broken transfer would.
function fakeDrive() {
  const folders = []
  const files = []
  let failing = 0
  let damaging = 0
  const held = (id) => {
    const file = files.find((item) => item.id === id && !item.removed)
    if (!file) throw Object.assign(new Error('File not found'), { status: 404 })
    return file
  }
  return {
    configured: true,
    folderId: 'top-folder',
    folders,
    files,
    kept: () => files.filter((file) => !file.removed),
    refuse: (times) => (failing = times),
    damage: (times) => (damaging = times),
    async createFolder(name) {
      folders.push(name)
      return `folder-${folders.length}`
    },
    async upload({ name, mime, buffer, parent }) {
      if (failing > 0) {
        failing -= 1
        throw Object.assign(new Error('Drive is down'), { status: 503 })
      }
      const stored = damaging > 0 ? Buffer.concat([buffer, Buffer.from('?')]) : Buffer.from(buffer)
      if (damaging > 0) damaging -= 1
      files.push({ id: `file-${files.length + 1}`, name, mime, parent, stored })
      return files.at(-1).id
    },
    async inspect(id) {
      const file = held(id)
      return { id, md5: crypto.createHash('md5').update(file.stored).digest('hex'), size: file.stored.length, trashed: false }
    },
    async download(id) {
      return new Response(held(id).stored)
    },
    async remove(id) {
      held(id).removed = true
    },
  }
}
const quiet = { error() {} }
const onServer = (dataDir) => fs.readdirSync(path.join(dataDir, 'uploads'), { recursive: true }).filter((name) => /\.\w+$/.test(name)).sort()

describe('keeping the photographs in Google Drive', () => {
  test('is off, and nothing is sent anywhere, until Drive is set up', async () => {
    const sent = []
    const { call, dataDir } = await start({}, { fetchImpl: async (url) => sent.push(String(url)) })
    const created = (await call('POST', '/api/applications', { body: form() })).json
    const headers = await adminLogin(call)
    assert.deepEqual((await call('GET', '/api/admin/applications', { headers })).json.drive, { configured: false, folder: null, copied: 0, waiting: 0, error: null, errorAt: null })
    assert.equal((await call('GET', `/api/admin/applications/${created.ref}`, { headers })).json.driveFolder, null)
    assert.deepEqual(sent, [])
    assert.equal(onServer(dataDir).length, 3, 'the photographs stay on the server')
  })

  test('each application gets a folder named after it; its photographs move there and leave the server', async () => {
    const drive = fakeDrive()
    const { call, driveSync, dataDir } = await start({}, { drive })
    const senior = (await call('POST', '/api/applications', { body: form() })).json
    const painting = Buffer.concat([JPEG, Buffer.from('a child\'s painting')])
    const junior = (await call('POST', '/api/applications', { body: form({ name: 'Diya / Shetty', phone: '9845099999', dob: '2012-03-10', medium: undefined, title2: '', title3: '' }, { photos: [painting] }) })).json
    assert.equal(junior.category, 'junior')
    await driveSync.settled()

    assert.deepEqual(drive.folders, [`${senior.ref} Asha Rao (senior)`, `${junior.ref} Diya Shetty (junior)`])
    assert.deepEqual(
      drive.files.map((file) => [file.parent, file.name, file.mime, file.stored.length]),
      [
        ['folder-1', '1 Monsoon at Malpe.jpg', 'image/jpeg', JPEG.length],
        ['folder-1', '2 Paddy fields.jpg', 'image/jpeg', JPEG.length],
        ['folder-1', '3 Temple street.jpg', 'image/jpeg', JPEG.length],
        ['folder-2', '1 Monsoon at Malpe.jpg', 'image/jpeg', painting.length],
      ],
    )
    assert.deepEqual(fs.readdirSync(path.join(dataDir, 'uploads')), [], 'nothing is left on the server')

    const headers = await adminLogin(call)
    const list = (await call('GET', '/api/admin/applications', { headers })).json
    assert.deepEqual(list.drive, { configured: true, folder: 'https://drive.google.com/drive/folders/top-folder', copied: 4, waiting: 0, error: null, errorAt: null })
    const detail = (await call('GET', `/api/admin/applications/${senior.ref}`, { headers })).json
    assert.equal(detail.driveFolder, 'https://drive.google.com/drive/folders/folder-1')
    assert.deepEqual(detail.artworks.map((work) => work.inDrive), [true, true, true])
    assert.equal(detail.artworks[0].drive_id, undefined)
    assert.ok((await call('GET', '/api/admin/export.csv', { headers })).text.includes('https://drive.google.com/drive/folders/folder-2'))

    // The organisers still see the photograph: it is fetched from Drive.
    const shown = await fetch(`${call.base}/api/admin/applications/${junior.ref}/artworks/1`, { headers })
    assert.equal(shown.status, 200)
    assert.equal(shown.headers.get('content-type'), 'image/jpeg')
    assert.deepEqual(Buffer.from(await shown.arrayBuffer()), painting)
    assert.equal((await call('GET', `/api/admin/applications/${junior.ref}/artworks/1`)).status, 401, 'and only the organisers do')

    // Deleted in Drive by someone: it is gone, and the page is told so.
    await drive.remove('file-4')
    assert.equal((await call('GET', `/api/admin/applications/${junior.ref}/artworks/1`, { headers })).status, 404)
  })

  test('an application is accepted while Drive is down; its photographs wait on the server and move when Drive is back', async () => {
    const drive = fakeDrive()
    drive.refuse(2)
    const { call, driveSync, dataDir } = await start({}, { drive, driveRetryMs: 15, log: quiet })
    const created = await call('POST', '/api/applications', { body: form() })
    assert.equal(created.status, 201)
    await driveSync.settled()

    const headers = await adminLogin(call)
    const during = (await call('GET', '/api/admin/applications', { headers })).json.drive
    assert.equal(during.copied, 0)
    assert.equal(during.waiting, 3)
    assert.match(during.error, /\(503\)/)
    assert.equal(onServer(dataDir).length, 3)
    assert.equal((await call('GET', `/api/admin/applications/${created.json.ref}/artworks/1`, { headers })).status, 200, 'shown from the server meanwhile')

    // Tried again by itself: once more in vain, then it goes through.
    for (let tries = 0; tries < 200 && (await driveSync.status()).waiting; tries += 1) await new Promise((resolve) => setTimeout(resolve, 10))
    await driveSync.settled()
    assert.deepEqual(await driveSync.status(), { configured: true, folder: 'https://drive.google.com/drive/folders/top-folder', copied: 3, waiting: 0, error: null, errorAt: null })
    assert.equal(drive.folders.length, 1, 'the folder made on the first try is used again')
    assert.deepEqual(drive.files.map((file) => file.parent), ['folder-1', 'folder-1', 'folder-1'])
    assert.deepEqual(onServer(dataDir), [])
  })

  test('a photograph that reaches Drive damaged stays on the server and is sent again', async () => {
    const drive = fakeDrive()
    drive.damage(1)
    const { call, driveSync, dataDir } = await start({}, { drive, driveRetryMs: 60_000, log: quiet })
    assert.equal((await call('POST', '/api/applications', { body: form({ title2: '', title3: '' }, { photos: [JPEG] }) })).status, 201)
    await driveSync.settled()
    assert.equal(onServer(dataDir).length, 1, 'the server keeps its copy')
    assert.deepEqual(drive.kept(), [], 'the damaged one is taken out of Drive')
    assert.equal((await driveSync.status()).waiting, 1)

    await driveSync.kick()
    assert.deepEqual(drive.kept().map((file) => file.stored), [JPEG])
    assert.deepEqual(onServer(dataDir), [])
  })

  test('photographs received before Drive was set up move when the server next starts', async () => {
    const before = await start()
    const created = (await before.call('POST', '/api/applications', { body: form() })).json
    const drive = fakeDrive()
    const { driveSync } = await start({ dataDir: before.dataDir }, { drive })
    await driveSync.settled()
    assert.deepEqual(drive.folders, [`${created.ref} Asha Rao (senior)`])
    assert.equal(drive.files.length, 3)
    assert.deepEqual(onServer(before.dataDir), [])
  })

  test('a file left on the server by a stop at the wrong moment is cleared at the next start, or sent again if Drive does not have it', async () => {
    const drive = fakeDrive()
    const first = await start({}, { drive })
    const created = (await first.call('POST', '/api/applications', { body: form({ title3: '' }, { photos: [JPEG, JPEG] }) })).json
    await first.driveSync.settled()
    // As if the server had stopped before removing them; and the second was meanwhile deleted in Drive.
    fs.mkdirSync(path.join(first.dataDir, 'uploads', created.ref))
    for (const name of ['1.jpg', '2.jpg']) fs.writeFileSync(path.join(first.dataDir, 'uploads', created.ref, name), JPEG)
    await drive.remove('file-2')

    const { driveSync } = await start({ dataDir: first.dataDir }, { drive })
    await driveSync.settled()
    assert.deepEqual(onServer(first.dataDir), [])
    assert.deepEqual(drive.kept().map((file) => [file.id, file.name]), [['file-1', '1 Monsoon at Malpe.jpg'], ['file-3', '2 Paddy fields.jpg']])
    assert.equal((await driveSync.status()).copied, 2)
  })
})

describe('talking to Google Drive', () => {
  const settings = { clientId: 'client-1', clientSecret: 'secret-1', refreshToken: 'refresh-1', folderId: 'top-folder' }

  test('needs all four settings', () => {
    assert.equal(createDrive(settings).configured, true)
    for (const name of Object.keys(settings)) assert.equal(createDrive({ ...settings, [name]: '' }).configured, false, name)
    assert.equal(createDrive().configured, false)
  })

  test('signs in with the long-lived permission, makes a folder, and uploads in two steps', async () => {
    const calls = []
    let passes = 0
    const fetchImpl = async (url, init) => {
      calls.push({ url: String(url), ...init })
      if (String(url) === 'https://oauth2.googleapis.com/token') return Response.json({ access_token: `pass-${(passes += 1)}`, expires_in: 3600 })
      // The first pass is turned away once, as Google does when a pass has been withdrawn early.
      if (init.headers.Authorization === 'Bearer pass-1') return new Response('{}', { status: 401 })
      if (String(url).startsWith('https://www.googleapis.com/drive/v3/files')) return Response.json({ id: 'folder-9' })
      if (String(url).startsWith('https://www.googleapis.com/upload/drive/v3/files')) return new Response('', { headers: { Location: 'https://upload.example/session-1' } })
      if (String(url) === 'https://upload.example/session-1') return Response.json({ id: 'file-7' })
      return new Response('not found', { status: 404 })
    }
    // Looking at a file, fetching it and removing it are one call each.
    const seen = []
    const reading = createDrive(settings, {
      fetchImpl: async (url, init) => {
        seen.push(`${init.method} ${url}`)
        if (String(url).includes('oauth2')) return Response.json({ access_token: 'pass', expires_in: 3600 })
        if (String(url).includes('alt=media')) return new Response(JPEG)
        return init.method === 'DELETE' ? new Response(null, { status: 204 }) : Response.json({ id: 'file-7', md5Checksum: 'abc123', size: '68', trashed: false })
      },
    })
    assert.deepEqual(await reading.inspect('file-7'), { id: 'file-7', md5: 'abc123', size: 68, trashed: false })
    assert.deepEqual(Buffer.from(await (await reading.download('file-7')).arrayBuffer()), JPEG)
    await reading.remove('file-7')
    assert.deepEqual(seen.slice(1), [
      'GET https://www.googleapis.com/drive/v3/files/file-7?supportsAllDrives=true&fields=id,md5Checksum,size,trashed',
      'GET https://www.googleapis.com/drive/v3/files/file-7?supportsAllDrives=true&alt=media',
      'DELETE https://www.googleapis.com/drive/v3/files/file-7?supportsAllDrives=true',
    ])
    const drive = createDrive(settings, { fetchImpl })

    assert.equal(await drive.createFolder('KP27-ABCDEF Asha Rao (senior)'), 'folder-9')
    assert.equal(await drive.upload({ name: '1 Monsoon.jpg', mime: 'image/jpeg', buffer: JPEG, parent: 'folder-9' }), 'file-7')

    const [signIn, refusedOnce, signInAgain, folder, begin, bytes] = calls
    assert.equal(calls.length, 6, 'the second pass is kept for the calls that follow')
    assert.deepEqual(Object.fromEntries(new URLSearchParams(signIn.body)), { client_id: 'client-1', client_secret: 'secret-1', refresh_token: 'refresh-1', grant_type: 'refresh_token' })
    assert.equal(refusedOnce.headers.Authorization, 'Bearer pass-1')
    assert.equal(signInAgain.url, 'https://oauth2.googleapis.com/token')
    assert.equal(folder.headers.Authorization, 'Bearer pass-2')
    assert.deepEqual(JSON.parse(folder.body), { name: 'KP27-ABCDEF Asha Rao (senior)', mimeType: 'application/vnd.google-apps.folder', parents: ['top-folder'] })
    assert.match(begin.url, /uploadType=resumable/)
    assert.equal(begin.headers['X-Upload-Content-Type'], 'image/jpeg')
    assert.equal(begin.headers['X-Upload-Content-Length'], String(JPEG.length))
    assert.deepEqual(JSON.parse(begin.body), { name: '1 Monsoon.jpg', parents: ['folder-9'] })
    assert.equal(bytes.method, 'PUT')
    assert.equal(bytes.body, JPEG)
  })

  test('a refusal is reported with Google\'s status', async () => {
    const fetchImpl = async (url) => (String(url).includes('oauth2') ? Response.json({ access_token: 'pass', expires_in: 3600 }) : new Response('{"error":{"message":"The user has exceeded their Drive storage quota"}}', { status: 403 }))
    await assert.rejects(createDrive(settings, { fetchImpl }).createFolder('x'), (error) => error.status === 403 && /storage quota/.test(error.message))
  })
})

describe('the launch screen', () => {
  test('is off until the organisers switch it on, and only they can change it', async () => {
    const { call } = await start()
    const first = (await call('GET', '/api/launch')).json
    assert.deepEqual(first, { active: false, at: null, sound: true, now: '2026-12-03T04:30:00.000Z' })
    assert.equal((await call('PUT', '/api/admin/launch', { body: { enabled: true } })).status, 401)
    assert.equal((await call('POST', '/api/admin/launch/now')).status, 401)
    assert.equal((await call('GET', '/api/launch')).json.active, false)
  })

  test('covers the website until the time set, then opens by itself', async () => {
    const { call, clock } = await start()
    const headers = await adminLogin(call)
    const saved = await call('PUT', '/api/admin/launch', { headers, body: { enabled: true, at: '2026-12-05T18:00:00+05:30', sound: false } })
    assert.equal(saved.status, 200)
    assert.equal(saved.json.at, '2026-12-05T12:30:00.000Z')
    assert.deepEqual((await call('GET', '/api/launch')).json, { active: true, at: '2026-12-05T12:30:00.000Z', sound: false, now: '2026-12-03T04:30:00.000Z' })

    // Organisers can look at the website behind it; a wrong key does not get past.
    assert.equal((await call('GET', `/api/launch?preview=${saved.json.previewKey}`)).json.active, false)
    assert.equal((await call('GET', '/api/launch?preview=guess')).json.active, true)

    clock.now = new Date('2026-12-05T18:00:00+05:30')
    assert.equal((await call('GET', '/api/launch')).json.active, false)
    assert.equal((await call('GET', '/api/admin/launch', { headers })).json.enabled, true, 'the setting is kept; only the time has passed')
  })

  test('with no time set it waits for Launch now, which opens the website a minute later', async () => {
    const { call, clock } = await start()
    const headers = await adminLogin(call)
    assert.equal((await call('POST', '/api/admin/launch/now', { headers })).status, 409, 'nothing to launch while the screen is off')
    await call('PUT', '/api/admin/launch', { headers, body: { enabled: true, at: null } })
    assert.deepEqual((await call('GET', '/api/launch')).json, { active: true, at: null, sound: true, now: '2026-12-03T04:30:00.000Z' })

    const launched = await call('POST', '/api/admin/launch/now', { headers })
    assert.equal(launched.json.at, '2026-12-03T04:31:00.000Z')
    assert.equal((await call('GET', '/api/launch')).json.active, true)
    clock.now = new Date(clock.now.getTime() + 60000)
    assert.equal((await call('GET', '/api/launch')).json.active, false)

    // Switching it off, or a date that is not a date, behave as expected.
    assert.equal((await call('PUT', '/api/admin/launch', { headers, body: { at: 'tomorrow evening' } })).json.fields.at, 'invalid')
    await call('PUT', '/api/admin/launch', { headers, body: { enabled: false, at: null } })
    assert.equal((await call('GET', '/api/launch')).json.active, false)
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
    assert.equal(settings.mehendiFee, site.mehendiFee)
    assert.equal(settings.stallFee, site.stallFee)
    assert.equal(settings.applyDeadline, site.applyDeadline)
    assert.equal(settings.mehendiDeadline, site.mehendiDeadline)
    assert.equal(settings.recordDeadline, site.recordDeadline)
  })
})

describe('registering for the record event', () => {
  const student = { kind: 'student', name: 'Diya Shetty', class: '7', school: 'Canara High School', contact: 'Suma Shetty', phone: '98450 12345', city: 'Mangaluru', ownMaterials: 'yes', agree: true }
  const institution = { kind: 'institution', name: 'St Aloysius High School', address: 'Light House Hill Road, Kodialbail', contact: 'Ravi Kumar', phone: '9900112233', email: 'office@school.example', city: 'Mangaluru', students: 60, ownMaterials: 45, agree: true }
  const teacher = { kind: 'teacher', name: 'Asha Rao', school: 'Chitra Art Classes', phone: '9741000111', city: 'Udupi', students: 12, ownMaterials: 0, agree: true }

  test('a student, an institution and an art teacher each get a registration number, with no fee', async () => {
    // Payments switched off: the art competition is closed, the free record registration is not.
    const { call, store } = await start({ paymentMode: 'off' })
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

    const saved = await store.records.byRef(one.json.ref)
    assert.equal(saved.phone, '9845012345')
    assert.equal(saved.class, '7')
    assert.equal(saved.contact, 'Suma Shetty')
    // Who brings their own colours and brushes is kept as a number of students.
    assert.equal(saved.own_materials, 1)
    assert.equal((await store.records.byRef(many.json.ref)).own_materials, 45)
    assert.equal((await store.records.byRef(guide.json.ref)).own_materials, 0)
  })

  test('asks who brings their own colours and brushes: yes or no for a student, a number for a group', async () => {
    const { call, store } = await start()
    const no = await call('POST', '/api/record', { body: { ...student, ownMaterials: 'no' } })
    assert.equal((await store.records.byRef(no.json.ref)).own_materials, 0)

    assert.deepEqual((await call('POST', '/api/record', { body: { ...student, name: 'Arav Shetty', ownMaterials: 'maybe' } })).json.fields, { ownMaterials: 'invalid' })
    // No more can bring their own than are coming.
    assert.deepEqual((await call('POST', '/api/record', { body: { ...institution, ownMaterials: 61 } })).json.fields, { ownMaterials: 'invalid' })
    assert.deepEqual((await call('POST', '/api/record', { body: { ...institution, ownMaterials: -1 } })).json.fields, { ownMaterials: 'invalid' })
    assert.deepEqual((await call('POST', '/api/record', { body: { ...teacher, ownMaterials: 2.5 } })).json.fields, { ownMaterials: 'invalid' })
    assert.equal((await call('POST', '/api/record', { body: { ...institution, ownMaterials: 60 } })).status, 201)

    // A copy of the form opened before the question was added still registers; the answer stays empty.
    const { ownMaterials, ...old } = teacher
    const before = await call('POST', '/api/record', { body: old })
    assert.equal(before.status, 201)
    assert.equal((await store.records.byRef(before.json.ref)).own_materials, null)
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
    // Classes 1 and 2 are too young for the record event; class 3 is the youngest that takes part.
    assert.deepEqual((await call('POST', '/api/record', { body: { ...student, class: '2' } })).json.fields, { class: 'required' })
    assert.equal((await call('POST', '/api/record', { body: { ...student, name: 'Tanvi Shetty', class: '3' } })).status, 201)
    assert.deepEqual((await call('POST', '/api/record', { body: { ...institution, students: 5000 } })).json.fields, { students: 'invalid' })
    assert.deepEqual((await call('POST', '/api/record', { body: { ...institution, students: 2.5 } })).json.fields, { students: 'invalid' })
    assert.deepEqual((await call('POST', '/api/record', { body: { ...teacher, email: 'not-an-email' } })).json.fields, { email: 'invalid' })
    assert.deepEqual((await call('POST', '/api/record', { body: { ...student, kind: 'visitor' } })).json.fields, { kind: 'required' })
  })

  test('sending the same registration twice gives back the same number', async () => {
    const { call, store } = await start()
    const first = (await call('POST', '/api/record', { body: student })).json
    const again = await call('POST', '/api/record', { body: { ...student, name: 'diya shetty' } })
    assert.equal(again.status, 200)
    assert.equal(again.json.ref, first.ref)
    assert.equal(again.json.already, true)
    // A brother or sister on the same phone number is a separate registration.
    const sibling = await call('POST', '/api/record', { body: { ...student, name: 'Arav Shetty', class: '6' } })
    assert.equal(sibling.status, 201)
    assert.equal(await store.records.count(), 2)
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
    // The fourth registered before the form asked about colours and brushes.
    const early = { ...student, name: 'Arav Shetty', ownMaterials: undefined }
    for (const body of [student, institution, teacher, early]) await call('POST', '/api/record', { body })
    assert.equal((await call('GET', '/api/admin/record')).status, 401)

    const login = await call('POST', '/api/admin/login', { body: { password: 'organiser-pass' } })
    const headers = { Authorization: `Bearer ${login.json.token}` }
    const list = (await call('GET', '/api/admin/record', { headers })).json
    assert.equal(list.entries.length, 4)
    assert.deepEqual(list.totals, {
      entries: 4,
      students: 74,
      places: 1400,
      byKind: { student: { entries: 2, students: 2 }, institution: { entries: 1, students: 60 }, teacher: { entries: 1, students: 12 } },
      // 1 + 45 + 0 bring their own; 0 + 15 + 12 are to be given them; one student was not asked.
      materials: { bringing: 46, needed: 27, unanswered: 1 },
    })
    assert.deepEqual(Object.fromEntries(list.entries.map((entry) => [entry.name, entry.ownMaterials])), { 'Diya Shetty': 1, 'St Aloysius High School': 45, 'Asha Rao': 0, 'Arav Shetty': null })
    assert.equal(list.entries.find((entry) => entry.kind === 'institution').address, 'Light House Hill Road, Kodialbail')

    const csv = await call('GET', '/api/admin/record.csv', { headers })
    assert.equal(csv.status, 200)
    assert.match(csv.headers.get('content-disposition'), /kala-parba-record-event\.csv/)
    assert.ok(csv.text.includes('St Aloysius High School'))
    assert.ok(csv.text.includes('"Light House Hill Road, Kodialbail"'))
    assert.ok(csv.text.split('\r\n')[0].endsWith('Students,Bringing own colours and brushes,To be given colours and brushes'))
    assert.ok(csv.text.split('\r\n').some((line) => line.includes('St Aloysius High School') && line.endsWith(',60,45,15')))
    assert.ok(csv.text.split('\r\n').some((line) => line.includes('Arav Shetty') && line.endsWith(',1,,')))
  })
})

describe('moving from the SQLite file to MongoDB', { skip: !MONGO && 'needs TEST_MONGO_URI' }, () => {
  test('the first start on MongoDB brings everything over from the file, once, and nothing is lost', async () => {
    const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kalaparba-test-'))
    tempDirs.push(dataDir)
    const file = path.join(dataDir, 'kalaparba.db')
    const quietly = { log() {}, error() {} }

    // The server as it ran before: everything in the SQLite file.
    const old = sqliteStore(file)
    stores.push(old)
    const before = await start({ dataDir }, { store: old })
    const paid = (await before.call('POST', '/api/applications', { body: form() })).json
    const tokenHeader = { 'x-application-token': paid.token }
    await before.call('POST', `/api/applications/${paid.ref}/order`, { headers: tokenHeader })
    await before.call('POST', `/api/applications/${paid.ref}/test-pay`, { headers: tokenHeader })
    const unpaid = (await before.call('POST', '/api/applications', { body: form({ name: 'Second Artist', phone: '9876500002' }) })).json
    const entry = (await before.call('POST', '/api/record', { body: { kind: 'teacher', name: 'Asha Rao', school: 'Chitra Art Classes', phone: '9741000111', city: 'Udupi', students: 12, agree: true } })).json
    const oldAdmin = await adminLogin(before.call)
    await before.call('PUT', '/api/admin/launch', { headers: oldAdmin, body: { enabled: true, at: '2027-01-01T04:30:00.000Z' } })
    await before.call('PATCH', `/api/admin/applications/${paid.ref}`, { headers: oldAdmin, body: { status: 'selected', note: 'Strong work' } })
    const listedBefore = (await before.call('GET', '/api/admin/applications', { headers: oldAdmin })).json
    const detailBefore = (await before.call('GET', `/api/admin/applications/${paid.ref}`, { headers: oldAdmin })).json

    // The same server started with MONGO_URI set.
    const open = async () => {
      const store = await mongoStore(MONGO, { dbName: path.basename(dataDir), importFrom: file, log: quietly })
      stores.push(store)
      return store
    }
    const { call } = await start({ dataDir }, { store: await open() })
    const admin = await adminLogin(call)
    const listed = (await call('GET', '/api/admin/applications', { headers: admin })).json
    assert.deepEqual(listed.applications, listedBefore.applications)
    assert.deepEqual(listed.totals, listedBefore.totals)
    assert.deepEqual((await call('GET', `/api/admin/applications/${paid.ref}`, { headers: admin })).json, detailBefore)
    assert.equal((await call('GET', `/api/admin/applications/${paid.ref}/artworks/2`, { headers: admin })).status, 200, 'the photographs are still served')
    assert.equal((await call('GET', `/api/applications/${unpaid.ref}`, { headers: { 'x-application-token': unpaid.token } })).json.payment.status, 'pending', 'an artist can still come back and pay')
    assert.equal((await call('POST', '/api/status', { body: { ref: paid.ref, phone: '9845012345' } })).status, 200)
    assert.deepEqual((await call('GET', '/api/admin/record', { headers: admin })).json.entries.map((row) => row.ref), [entry.ref])
    assert.equal((await call('GET', '/api/launch')).json.at, '2027-01-01T04:30:00.000Z')

    // Life goes on in MongoDB; a later restart does not copy the file again.
    await call('POST', '/api/record', { body: { kind: 'teacher', name: 'Ravi Kumar', school: 'Kala Kendra', phone: '9741000222', city: 'Udupi', students: 5, agree: true } })
    const again = await open()
    assert.equal(await again.records.count(), 2)
    assert.equal((await again.applications.list()).length, 2)
  })
})
