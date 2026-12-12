// Where applications, record-event registrations and the organisers' settings are kept.
//
//   On your own computer:  one SQLite file in the data folder (nothing to install or sign up for).
//   In production:         MongoDB, as soon as MONGO_URI is set.
//
// Both answer the same questions in the same way, so the rest of the server does not know which
// it is talking to. An application is always handed over with its photographs' details in
// `artworks`; everything is found by its reference (KP27-..., GB27-...), never by a database id.
import fs from 'node:fs'
import { MongoClient } from 'mongodb'
import { openDb } from './db.mjs'

// What is registered for at the venue, each one of its own: the Mehendi and Rangoli competitions and a
// stall for the three days. Asked for by name, open to every age, nothing to upload.
export const VENUE_COMPETITIONS = ['mehendi', 'rangoli', 'stall']
// Which of them a category belongs to: the art competition (senior and junior together), or one of those.
export const competitionOf = (category) => (VENUE_COMPETITIONS.includes(category) ? category : 'art')

// What a new application starts with, beyond what the form gives.
const NEW_APPLICATION = { status: 'submitted', order_id: null, order_key: null, payment_id: null, payment_mode: null, paid_at: null, admin_note: '', drive_folder: null }
const APPLICATION_FIELDS = ['ref', 'token', 'created_at', 'lang', 'name', 'phone', 'email', 'dob', 'category', 'city', 'state', 'country', 'medium', 'bio', 'business', 'payment_status', 'amount_paise']
const ARTWORK_FIELDS = ['position', 'title', 'medium', 'size', 'file', 'mime', 'bytes']
const RECORD_FIELDS = ['ref', 'created_at', 'lang', 'kind', 'name', 'class', 'school', 'contact', 'phone', 'email', 'address', 'city', 'students', 'own_materials']
const pick = (fields, from) => Object.fromEntries(fields.map((field) => [field, from[field]]))
const sameName = (a, b) => String(a).toLowerCase() === String(b).toLowerCase()

// ---- SQLite -------------------------------------------------------------------

export function sqliteStore(file) {
  const db = openDb(file)
  const q = {
    byRef: db.prepare('SELECT * FROM applications WHERE ref = ?'),
    byOrder: db.prepare('SELECT * FROM applications WHERE order_id = ?'),
    paidWithPhone: db.prepare("SELECT category FROM applications WHERE phone = ? AND payment_status = 'paid'"),
    insert: db.prepare(`INSERT INTO applications (${APPLICATION_FIELDS.join(', ')}) VALUES (${APPLICATION_FIELDS.map(() => '?').join(', ')})`),
    addArtwork: db.prepare(`INSERT INTO artworks (application_id, ${ARTWORK_FIELDS.join(', ')}) VALUES ((SELECT id FROM applications WHERE ref = ?), ${ARTWORK_FIELDS.map(() => '?').join(', ')})`),
    artworksOf: db.prepare('SELECT position, title, medium, size, file, mime, bytes, drive_id FROM artworks WHERE application_id = ? ORDER BY position'),
    allArtworks: db.prepare('SELECT application_id, position, title, medium, size, file, mime, bytes, drive_id FROM artworks ORDER BY application_id, position'),
    setOrder: db.prepare('UPDATE applications SET order_id = ?, order_key = ? WHERE ref = ?'),
    markPaid: db.prepare("UPDATE applications SET payment_status = 'paid', payment_id = ?, payment_mode = ?, paid_at = ? WHERE ref = ? AND payment_status != 'paid'"),
    setStatus: db.prepare('UPDATE applications SET status = ? WHERE ref = ?'),
    setNote: db.prepare('UPDATE applications SET admin_note = ? WHERE ref = ?'),
    newestFirst: db.prepare('SELECT * FROM applications ORDER BY created_at DESC'),
    oldestFirst: db.prepare('SELECT * FROM applications ORDER BY created_at'),
    waiting: db.prepare(
      `SELECT applications.ref, applications.name, applications.category, applications.drive_folder,
              artworks.position, artworks.title, artworks.file, artworks.mime
         FROM artworks JOIN applications ON applications.id = artworks.application_id
        WHERE artworks.drive_id IS NULL
        ORDER BY artworks.id`,
    ),
    copied: db.prepare('SELECT applications.ref, artworks.position, artworks.file, artworks.drive_id FROM artworks JOIN applications ON applications.id = artworks.application_id WHERE artworks.drive_id IS NOT NULL ORDER BY artworks.id'),
    driveCounts: db.prepare('SELECT COUNT(drive_id) AS copied, COUNT(*) - COUNT(drive_id) AS waiting FROM artworks'),
    setDriveFolder: db.prepare('UPDATE applications SET drive_folder = ? WHERE ref = ?'),
    setDriveFile: db.prepare('UPDATE artworks SET drive_id = ? WHERE position = ? AND application_id = (SELECT id FROM applications WHERE ref = ?)'),
    recordsWithPhone: db.prepare('SELECT * FROM record_entries WHERE kind = ? AND phone = ?'),
    recordByRef: db.prepare('SELECT * FROM record_entries WHERE ref = ?'),
    insertRecord: db.prepare(`INSERT INTO record_entries (${RECORD_FIELDS.join(', ')}) VALUES (${RECORD_FIELDS.map(() => '?').join(', ')})`),
    recordsNewestFirst: db.prepare('SELECT * FROM record_entries ORDER BY created_at DESC'),
    recordsOldestFirst: db.prepare('SELECT * FROM record_entries ORDER BY created_at'),
    countRecords: db.prepare('SELECT COUNT(*) AS n FROM record_entries'),
    readSetting: db.prepare('SELECT value FROM site_settings WHERE name = ?'),
    allSettings: db.prepare('SELECT name, value FROM site_settings'),
    writeSetting: db.prepare('INSERT INTO site_settings (name, value) VALUES (?, ?) ON CONFLICT (name) DO UPDATE SET value = excluded.value'),
  }
  const whole = (row) => row && { ...row, artworks: q.artworksOf.all(row.id) }
  /** Runs an insert; false if the reference is already taken (the caller draws another). */
  const unlessTaken = (run) => {
    try {
      run()
      return true
    } catch (error) {
      if (String(error.message).includes('UNIQUE')) return false
      throw error
    }
  }

  return {
    kind: 'sqlite',
    describe: file,
    async close() {
      db.close()
    },
    applications: {
      async byRef(ref) {
        return whole(q.byRef.get(ref))
      },
      async byOrder(orderId) {
        return whole(q.byOrder.get(orderId))
      },
      // Has this phone number an entry that counts (paid, or free) in the same competition? `competition`
      // is 'art' (senior and junior together), 'mehendi', 'rangoli' or 'stall'; someone may enter each of them.
      async paidWithPhone(phone, competition = 'art') {
        return q.paidWithPhone.all(phone).some((row) => competitionOf(row.category) === competition)
      },
      async insert(row) {
        return unlessTaken(() => q.insert.run(...APPLICATION_FIELDS.map((field) => row[field])))
      },
      async addArtworks(ref, artworks) {
        for (const work of artworks) q.addArtwork.run(ref, ...ARTWORK_FIELDS.map((field) => work[field]))
      },
      async setOrder(ref, orderId, key) {
        q.setOrder.run(orderId, key, ref)
      },
      async markPaid(ref, paymentId, mode, paidAt) {
        q.markPaid.run(paymentId, mode, paidAt, ref)
      },
      async setStatus(ref, status) {
        q.setStatus.run(status, ref)
      },
      async setNote(ref, note) {
        q.setNote.run(note, ref)
      },
      async list({ newestFirst = false } = {}) {
        const byApplication = new Map()
        for (const { application_id: id, ...work } of q.allArtworks.all()) byApplication.set(id, [...(byApplication.get(id) ?? []), work])
        return (newestFirst ? q.newestFirst : q.oldestFirst).all().map((row) => ({ ...row, artworks: byApplication.get(row.id) ?? [] }))
      },
      // For the move to Google Drive (drive-sync.mjs).
      async waitingArtworks() {
        return q.waiting.all()
      },
      async copiedArtworks() {
        return q.copied.all()
      },
      async driveCounts() {
        return q.driveCounts.get()
      },
      async setDriveFolder(ref, folder) {
        q.setDriveFolder.run(folder, ref)
      },
      async setDriveFile(ref, position, driveId) {
        q.setDriveFile.run(driveId, position, ref)
      },
    },
    records: {
      /** An earlier registration of the same kind, phone number and name (capitals aside). */
      async findSame(kind, phone, name) {
        return q.recordsWithPhone.all(kind, phone).find((row) => sameName(row.name, name))
      },
      async byRef(ref) {
        return q.recordByRef.get(ref)
      },
      async insert(row) {
        return unlessTaken(() => q.insertRecord.run(...RECORD_FIELDS.map((field) => row[field])))
      },
      async list({ newestFirst = false } = {}) {
        return (newestFirst ? q.recordsNewestFirst : q.recordsOldestFirst).all()
      },
      async count() {
        return q.countRecords.get().n
      },
    },
    settings: {
      async get(name) {
        return q.readSetting.get(name)?.value
      },
      async set(name, value) {
        q.writeSetting.run(name, value)
      },
      async all() {
        return q.allSettings.all()
      },
    },
  }
}

// ---- MongoDB ------------------------------------------------------------------

const TAKEN = 11000 // MongoDB's code for "that unique value is already there"
const IMPORTED = '_imported_from_sqlite' // a note among the settings, so the copy below is made once only
const plain = { projection: { _id: 0 } }

/**
 * `uri` is the connection string; the database is the one it names (`dbName` overrides it).
 * `importFrom` is the SQLite file this server used before: the first time MongoDB is found empty,
 * everything in that file is copied across, so switching over loses nothing.
 */
export async function mongoStore(uri, { dbName, importFrom, log = console } = {}) {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 15_000 })
  await client.connect()
  const db = client.db(dbName)
  const applications = db.collection('applications')
  const records = db.collection('record_entries')
  const settings = db.collection('site_settings')
  await Promise.all([
    applications.createIndex({ ref: 1 }, { unique: true }),
    applications.createIndex({ phone: 1 }),
    applications.createIndex({ order_id: 1 }),
    applications.createIndex({ created_at: 1 }),
    records.createIndex({ ref: 1 }, { unique: true }),
    records.createIndex({ phone: 1 }),
    records.createIndex({ created_at: 1 }),
    settings.createIndex({ name: 1 }, { unique: true }),
  ])

  const unlessTaken = async (insert) => {
    try {
      await insert()
      return true
    } catch (error) {
      if (error.code === TAKEN) return false
      throw error
    }
  }
  // Entries made in the same instant come out in the order they were made, as SQLite gives them.
  const inOrder = (newestFirst) => ({ created_at: newestFirst ? -1 : 1, _id: 1 })

  const store = {
    kind: 'mongodb',
    describe: `MongoDB, database "${db.databaseName}" on ${uri.match(/^[a-z+]+:\/\/(?:[^@/]*@)?([^/?]+)/i)?.[1] ?? 'the server in MONGO_URI'}`,
    async close() {
      await client.close()
    },
    /** Removes the whole database. For tests, which work in a database of their own. */
    async drop() {
      await db.dropDatabase()
    },
    applications: {
      async byRef(ref) {
        return (await applications.findOne({ ref }, plain)) ?? undefined
      },
      async byOrder(orderId) {
        return (await applications.findOne({ order_id: orderId }, plain)) ?? undefined
      },
      async paidWithPhone(phone, competition = 'art') {
        return Boolean(await applications.findOne({ phone, payment_status: 'paid', category: competition === 'art' ? { $nin: VENUE_COMPETITIONS } : competition }, { projection: { _id: 1 } }))
      },
      async insert(row) {
        return unlessTaken(() => applications.insertOne({ ...pick(APPLICATION_FIELDS, row), ...NEW_APPLICATION, artworks: [] }))
      },
      async addArtworks(ref, artworks) {
        await applications.updateOne({ ref }, { $push: { artworks: { $each: artworks.map((work) => ({ ...pick(ARTWORK_FIELDS, work), drive_id: null })) } } })
      },
      async setOrder(ref, orderId, key) {
        await applications.updateOne({ ref }, { $set: { order_id: orderId, order_key: key } })
      },
      async markPaid(ref, paymentId, mode, paidAt) {
        await applications.updateOne({ ref, payment_status: { $ne: 'paid' } }, { $set: { payment_status: 'paid', payment_id: paymentId, payment_mode: mode, paid_at: paidAt } })
      },
      async setStatus(ref, status) {
        await applications.updateOne({ ref }, { $set: { status } })
      },
      async setNote(ref, note) {
        await applications.updateOne({ ref }, { $set: { admin_note: note } })
      },
      async list({ newestFirst = false } = {}) {
        return applications.find({}, plain).sort(inOrder(newestFirst)).toArray()
      },
      async waitingArtworks() {
        const found = await applications.find({ artworks: { $elemMatch: { drive_id: null } } }, { projection: { _id: 0, ref: 1, name: 1, category: 1, drive_folder: 1, artworks: 1 } }).sort({ _id: 1 }).toArray()
        return found.flatMap(({ artworks, ...application }) => artworks.filter((work) => work.drive_id == null).map(({ position, title, file, mime }) => ({ ...application, position, title, file, mime })))
      },
      async copiedArtworks() {
        const found = await applications.find({ 'artworks.drive_id': { $type: 'string' } }, { projection: { _id: 0, ref: 1, artworks: 1 } }).sort({ _id: 1 }).toArray()
        return found.flatMap(({ ref, artworks }) => artworks.filter((work) => work.drive_id != null).map(({ position, file, drive_id }) => ({ ref, position, file, drive_id })))
      },
      async driveCounts() {
        const [counted] = await applications
          .aggregate([{ $unwind: '$artworks' }, { $group: { _id: null, all: { $sum: 1 }, copied: { $sum: { $cond: [{ $ifNull: ['$artworks.drive_id', false] }, 1, 0] } } } }])
          .toArray()
        return { copied: counted?.copied ?? 0, waiting: (counted?.all ?? 0) - (counted?.copied ?? 0) }
      },
      async setDriveFolder(ref, folder) {
        await applications.updateOne({ ref }, { $set: { drive_folder: folder } })
      },
      async setDriveFile(ref, position, driveId) {
        await applications.updateOne({ ref, 'artworks.position': position }, { $set: { 'artworks.$.drive_id': driveId } })
      },
    },
    records: {
      async findSame(kind, phone, name) {
        return (await records.find({ kind, phone }, plain).sort({ _id: 1 }).toArray()).find((row) => sameName(row.name, name))
      },
      async byRef(ref) {
        return (await records.findOne({ ref }, plain)) ?? undefined
      },
      async insert(row) {
        return unlessTaken(() => records.insertOne(pick(RECORD_FIELDS, row)))
      },
      async list({ newestFirst = false } = {}) {
        return records.find({}, plain).sort(inOrder(newestFirst)).toArray()
      },
      async count() {
        return records.countDocuments()
      },
    },
    settings: {
      async get(name) {
        return (await settings.findOne({ name }))?.value
      },
      async set(name, value) {
        await settings.updateOne({ name }, { $set: { value } }, { upsert: true })
      },
      async all() {
        return settings.find({}, plain).toArray()
      },
    },
  }

  // The move from SQLite, once: only into a MongoDB that holds nothing yet, and the file itself is left as it is.
  if (importFrom && fs.existsSync(importFrom) && !(await store.settings.get(IMPORTED))) {
    if ((await applications.estimatedDocumentCount()) + (await records.estimatedDocumentCount()) === 0) {
      const old = sqliteStore(importFrom)
      const [oldApplications, oldRecords, oldSettings] = [await old.applications.list(), await old.records.list(), await old.settings.all()]
      await old.close()
      if (oldApplications.length) await applications.insertMany(oldApplications.map(({ id, ...row }) => row))
      if (oldRecords.length) await records.insertMany(oldRecords.map(({ id, ...row }) => row))
      for (const { name, value } of oldSettings) if ((await store.settings.get(name)) === undefined) await store.settings.set(name, value)
      await store.settings.set(IMPORTED, JSON.stringify({ applications: oldApplications.length, records: oldRecords.length }))
      log.log(`  brought over from the SQLite file: ${oldApplications.length} application(s), ${oldRecords.length} record-event registration(s)`)
    }
  }
  return store
}

/** The store this server should use: MongoDB when MONGO_URI is set, otherwise the SQLite file in the data folder. */
export async function openStore({ mongoUri, sqliteFile }, { log = console } = {}) {
  return mongoUri ? mongoStore(mongoUri, { importFrom: sqliteFile, log }) : sqliteStore(sqliteFile)
}
