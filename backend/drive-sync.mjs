// Moves every artwork photograph to Google Drive, one folder for each application.
//
// A photograph is saved on this server first, as always, so an artist never waits for Google
// and an application is never lost because Drive could not be reached. A moment later, in the
// background, it is sent to Drive; the server then asks Drive what it holds, and only when
// that is the very same file (same fingerprint) is the server's own copy removed. That keeps
// the server's disk nearly empty however many photographs arrive (Railway's volume is small).
//
// Whatever is not in Drive yet is tried again until it is: after a failure, when the server
// restarts, and whenever a new application arrives. Applications that were received before
// Drive was set up are moved the same way.
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { folderUrl } from './drive.mjs'

// Names in Drive are for people to read. Line breaks and slashes would only confuse.
const tidy = (text, max) => String(text).replace(/[\u0000-\u001f\u007f/\\]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max)

/** "KP27-7QX4MB Asha Rao (senior)" */
export const folderName = (work) => `${work.ref} ${tidy(work.name, 80)} (${work.category})`
/** "1 Monsoon at Malpe.jpg" */
export const fileName = (work) => `${[work.position, tidy(work.title, 100)].filter(Boolean).join(' ')}${path.extname(work.file)}`

const FIRST_RETRY_MS = 60_000
const LONGEST_RETRY_MS = 15 * 60_000

export function createDriveSync({ db, drive, uploadsDir, now = () => new Date(), log = console, retryMs = FIRST_RETRY_MS }) {
  const waiting = db.prepare(
    `SELECT artworks.id, artworks.position, artworks.title, artworks.file, artworks.mime,
            applications.id AS application_id, applications.ref, applications.name, applications.category, applications.drive_folder
       FROM artworks JOIN applications ON applications.id = artworks.application_id
      WHERE artworks.drive_id IS NULL
      ORDER BY artworks.id`,
  )
  const inDrive = db.prepare('SELECT id, file, drive_id FROM artworks WHERE drive_id IS NOT NULL ORDER BY id')
  const counts = db.prepare('SELECT COUNT(drive_id) AS copied, COUNT(*) - COUNT(drive_id) AS waiting FROM artworks')
  const setFolder = db.prepare('UPDATE applications SET drive_folder = ? WHERE id = ?')
  const setFile = db.prepare('UPDATE artworks SET drive_id = ? WHERE id = ?')

  let running = null // the work in progress, if any
  let timer = null // the next try after a failure
  let failures = 0
  let problem = null // { message, at }: why the last try stopped, for the organisers' page
  let checkedLeftovers = false

  /** Is the file Drive holds under this id the very photograph we have here? */
  async function identical(id, buffer) {
    const seen = await drive.inspect(id)
    return !seen.trashed && seen.md5 === crypto.createHash('md5').update(buffer).digest('hex')
  }

  /** Removes the server's own copy, and the application's folder here once it is empty. */
  function release(file) {
    fs.rmSync(file, { force: true })
    try {
      fs.rmdirSync(path.dirname(file))
    } catch {
      // other photographs of the same application are still waiting in it
    }
  }

  /**
   * Once after each start: a photograph recorded as in Drive whose file is still here (the server
   * stopped at just the wrong moment). It is removed here if Drive really has it; if Drive does
   * not, it is sent again.
   */
  async function clearLeftovers() {
    for (const work of inDrive.all()) {
      const file = path.join(uploadsDir, work.file)
      if (!fs.existsSync(file)) continue
      let safe = false
      try {
        safe = await identical(work.drive_id, fs.readFileSync(file))
      } catch (error) {
        if (error.status !== 404) throw error
      }
      if (safe) release(file)
      else setFile.run(null, work.id)
    }
    checkedLeftovers = true
  }

  async function moveAll() {
    if (!checkedLeftovers) await clearLeftovers()
    const lost = new Set() // photographs whose file is no longer on this server
    for (;;) {
      // Asked afresh each time round: applications keep arriving while earlier ones are moved.
      const work = waiting.all().find((item) => !lost.has(item.id))
      if (!work) break
      const file = path.join(uploadsDir, work.file)
      if (!fs.existsSync(file)) {
        lost.add(work.id)
        continue
      }
      try {
        let folder = work.drive_folder
        if (!folder) {
          folder = await drive.createFolder(folderName(work))
          setFolder.run(folder, work.application_id)
        }
        const buffer = fs.readFileSync(file)
        const id = await drive.upload({ name: fileName(work), mime: work.mime, buffer, parent: folder })
        if (!(await identical(id, buffer))) {
          await drive.remove(id).catch(() => {})
          throw new Error(`The copy of ${work.ref} photograph ${work.position} that reached Drive is not the same as the one here. It is kept on the server and sent again.`)
        }
        // Recorded first, removed second: if the server stops between the two, the file is merely left over (see clearLeftovers).
        setFile.run(id, work.id)
        release(file)
      } catch (error) {
        // The application's folder was deleted in Drive: forget it, so the next try makes a new one.
        if (error.status === 404 && work.drive_folder) setFolder.run(null, work.application_id)
        throw error
      }
    }
    if (lost.size) throw Object.assign(new Error(`${lost.size} photograph(s) are neither on the server nor in Drive.`), { lost: true })
  }

  /** Starts moving whatever is waiting, unless that is already under way. Never throws. */
  function kick() {
    if (!drive.configured) return Promise.resolve()
    if (running) return running
    clearTimeout(timer)
    running = moveAll()
      .then(() => {
        failures = 0
        problem = null
      })
      .catch((error) => {
        problem = { message: error.lost ? error.message : `Google Drive could not be reached or refused a photograph${error.status ? ` (${error.status})` : ''}. It is safe on the server and is tried again by itself.`, at: now().toISOString() }
        log.error(`Photographs to Google Drive: ${error.message}`)
        // Missing files will not come back by waiting; everything else is tried again, at longer and longer intervals.
        if (!error.lost) {
          timer = setTimeout(kick, Math.min(retryMs * 2 ** failures, LONGEST_RETRY_MS))
          timer.unref?.()
          failures += 1
        }
      })
      .finally(() => {
        running = null
      })
    return running
  }

  /** What the organisers' page shows: how many photographs are in Drive and how many still wait on the server. */
  function status() {
    if (!drive.configured) return { configured: false, folder: null, copied: 0, waiting: 0, error: null, errorAt: null }
    const { copied, waiting: left } = counts.get()
    return { configured: true, folder: folderUrl(drive.folderId), copied, waiting: left, error: left ? (problem?.message ?? null) : null, errorAt: left ? (problem?.at ?? null) : null }
  }

  /** Resolves when the work now in progress (if any) has finished. For tests. */
  const settled = () => running ?? Promise.resolve()

  return { kick, status, settled }
}
