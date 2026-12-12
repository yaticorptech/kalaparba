// The SQLite file: where applications live on your own computer, and where the live server kept
// them before it moved to MongoDB (store.mjs). Node's built-in driver, nothing to install.
import { DatabaseSync } from 'node:sqlite'

export function openDb(file) {
  const db = new DatabaseSync(file)
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS applications (
      id             INTEGER PRIMARY KEY,
      ref            TEXT NOT NULL UNIQUE,      -- what the artist quotes, e.g. KP27-7QX4MB
      token          TEXT NOT NULL,             -- lets the artist's own browser resume payment
      created_at     TEXT NOT NULL,
      lang           TEXT NOT NULL DEFAULT 'en',
      name           TEXT NOT NULL,
      phone          TEXT NOT NULL,
      email          TEXT NOT NULL,
      dob            TEXT NOT NULL,                       -- empty for a stall, which is not asked for one
      category       TEXT NOT NULL DEFAULT 'senior',      -- senior (18 and above) | junior (10 to 17), by age when applying | mehendi, rangoli (the Mehendi and Rangoli competitions, any age) | stall (a stall for the three days)
      city           TEXT NOT NULL,
      state          TEXT NOT NULL,
      country        TEXT NOT NULL,
      medium         TEXT NOT NULL,
      bio            TEXT NOT NULL DEFAULT '',            -- about the artist; for a stall, what it will offer
      business       TEXT NOT NULL DEFAULT '',            -- a stall's name, or the business that runs it
      status         TEXT NOT NULL DEFAULT 'submitted',   -- submitted | selected | not_selected
      payment_status TEXT NOT NULL DEFAULT 'pending',     -- pending | paid
      amount_paise   INTEGER NOT NULL,
      order_id       TEXT,
      order_key      TEXT,                                -- the Razorpay key that made the order ('' for the practice screen)
      payment_id     TEXT,
      payment_mode   TEXT,                                -- razorpay | test | offline | free (the Rangoli competition: nothing to pay)
      paid_at        TEXT,
      admin_note     TEXT NOT NULL DEFAULT '',
      drive_folder   TEXT                                 -- this application's folder in Google Drive, once made
    );
    CREATE INDEX IF NOT EXISTS applications_phone ON applications (phone);
    CREATE INDEX IF NOT EXISTS applications_order ON applications (order_id);

    CREATE TABLE IF NOT EXISTS artworks (
      id             INTEGER PRIMARY KEY,
      application_id INTEGER NOT NULL REFERENCES applications (id) ON DELETE CASCADE,
      position       INTEGER NOT NULL,          -- 1, 2 or 3
      title          TEXT NOT NULL,
      medium         TEXT NOT NULL,
      size           TEXT NOT NULL DEFAULT '',
      file           TEXT NOT NULL,             -- path under the uploads folder
      mime           TEXT NOT NULL,
      bytes          INTEGER NOT NULL,
      drive_id       TEXT,                      -- the copy in Google Drive; empty until it has been made
      UNIQUE (application_id, position)
    );
  `)
  // People who have put their names down for the Golden Book of World Records
  // event: a student, a school or institution, or an art teacher. No fee.
  db.exec(`
    CREATE TABLE IF NOT EXISTS record_entries (
      id         INTEGER PRIMARY KEY,
      ref        TEXT NOT NULL UNIQUE,        -- what they quote, e.g. GB27-7QX4MB
      created_at TEXT NOT NULL,
      lang       TEXT NOT NULL DEFAULT 'en',
      kind       TEXT NOT NULL,               -- student | institution | teacher
      name       TEXT NOT NULL,               -- the student, the institution, or the teacher
      class      TEXT NOT NULL DEFAULT '',    -- a student's class, 3 to 12
      school     TEXT NOT NULL DEFAULT '',    -- a student's school; where a teacher teaches
      contact    TEXT NOT NULL DEFAULT '',    -- a student's parent or guardian; an institution's teacher in charge
      phone      TEXT NOT NULL,
      email      TEXT NOT NULL DEFAULT '',
      address    TEXT NOT NULL DEFAULT '',    -- an institution's address
      city       TEXT NOT NULL,
      students   INTEGER NOT NULL DEFAULT 1,  -- how many children this entry brings
      own_materials INTEGER                   -- how many of them bring their own colours and brushes; empty if it was not asked
    );
    CREATE INDEX IF NOT EXISTS record_entries_phone ON record_entries (phone);
  `)
  // What the organisers set from their panel, kept as JSON under a name (for now only 'launch').
  db.exec(`
    CREATE TABLE IF NOT EXISTS site_settings (
      name  TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `)
  // Databases created before the junior category existed: every application in them is a senior one.
  if (!db.prepare('PRAGMA table_info(applications)').all().some((column) => column.name === 'category')) {
    db.exec("ALTER TABLE applications ADD COLUMN category TEXT NOT NULL DEFAULT 'senior'")
  }
  // Databases created before the photographs were copied to Google Drive: nothing in them has been copied yet.
  const has = (table, column) => db.prepare(`PRAGMA table_info(${table})`).all().some((entry) => entry.name === column)
  // Databases created before stalls could be booked: no application in them is a stall.
  if (!has('applications', 'business')) db.exec("ALTER TABLE applications ADD COLUMN business TEXT NOT NULL DEFAULT ''")
  if (!has('applications', 'order_key')) db.exec('ALTER TABLE applications ADD COLUMN order_key TEXT')
  if (!has('applications', 'drive_folder')) db.exec('ALTER TABLE applications ADD COLUMN drive_folder TEXT')
  // Registrations from before the form asked who brings their own colours and brushes: left empty, not counted either way.
  if (!has('record_entries', 'own_materials')) db.exec('ALTER TABLE record_entries ADD COLUMN own_materials INTEGER')
  if (!has('artworks', 'drive_id')) db.exec('ALTER TABLE artworks ADD COLUMN drive_id TEXT')
  return db
}
