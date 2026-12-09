// Google Drive, where the artwork photographs are kept once they have been received.
//
// The server signs in as the Google account that ran `npm run drive-setup` (see drive-setup.mjs),
// with the "drive.file" permission: it can see and change only the folders and files it made
// itself, nothing else in that Drive. Plain HTTPS calls; no Google library to install.
const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const FILES_URL = 'https://www.googleapis.com/drive/v3/files'
const UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files'

export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file'
export const FOLDER_MIME = 'application/vnd.google-apps.folder'
export const folderUrl = (id) => `https://drive.google.com/drive/folders/${id}`

/** An error that carries Google's HTTP status, so callers can tell "gone" (404) from "try later". */
async function refused(what, response) {
  const detail = (await response.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300)
  const error = new Error(`Google Drive: ${what} was refused (${response.status}). ${detail}`.trim())
  error.status = response.status
  return error
}

/**
 * `folderId` is the folder that holds everything (made by drive-setup). With any of the four
 * settings missing, `configured` is false and nothing is ever sent to Google.
 */
export function createDrive({ clientId = '', clientSecret = '', refreshToken = '', folderId = '' } = {}, { fetchImpl = fetch, now = Date.now } = {}) {
  const configured = Boolean(clientId && clientSecret && refreshToken && folderId)
  let access = null // { token, expires }: Google's pass for about an hour, fetched with the refresh token

  async function accessToken() {
    if (access && access.expires - 60_000 > now()) return access.token
    const response = await fetchImpl(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken, grant_type: 'refresh_token' }).toString(),
    })
    if (!response.ok) throw await refused('signing in', response)
    const json = await response.json()
    access = { token: json.access_token, expires: now() + (Number(json.expires_in) || 3600) * 1000 }
    return access.token
  }

  /** One call to Drive. If Google says the pass is no longer good, a fresh one is fetched and the call made once more. */
  async function call(what, url, init) {
    for (let attempt = 0; ; attempt += 1) {
      const response = await fetchImpl(url, { ...init, headers: { ...init.headers, Authorization: `Bearer ${await accessToken()}` } })
      if (response.status === 401 && attempt === 0) {
        access = null
        continue
      }
      if (!response.ok) throw await refused(what, response)
      return response
    }
  }

  /** Makes a folder and returns its id. */
  async function createFolder(name, parent = folderId) {
    const response = await call('making a folder', `${FILES_URL}?supportsAllDrives=true&fields=id`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      body: JSON.stringify({ name, mimeType: FOLDER_MIME, parents: [parent] }),
    })
    return (await response.json()).id
  }

  /**
   * Puts a file in a folder and returns its id. Google's "resumable" upload, in two steps: say
   * what is coming, then send the bytes to the address Google answers with. It is the upload
   * Google recommends for anything over 5 MB, and a photograph here can be 10 MB.
   */
  async function upload({ name, mime, buffer, parent }) {
    const started = await call('starting an upload', `${UPLOAD_URL}?uploadType=resumable&supportsAllDrives=true`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': mime, 'X-Upload-Content-Length': String(buffer.length) },
      body: JSON.stringify({ name, parents: [parent] }),
    })
    const session = started.headers.get('location')
    if (!session) throw new Error('Google Drive: the upload could not be started (no address to send the file to).')
    const response = await call('uploading a photograph', session, { method: 'PUT', headers: { 'Content-Type': mime }, body: buffer })
    return (await response.json()).id
  }

  /** What Drive holds under this id: its fingerprint (MD5) and size, and whether it lies in the bin. */
  async function inspect(id) {
    const response = await call('looking at a photograph', `${FILES_URL}/${encodeURIComponent(id)}?supportsAllDrives=true&fields=id,md5Checksum,size,trashed`, { method: 'GET', headers: {} })
    const { md5Checksum, size, trashed } = await response.json()
    return { id, md5: md5Checksum ?? null, size: Number(size), trashed: Boolean(trashed) }
  }

  /** The file itself, as a response whose body can be passed straight on. */
  const download = (id) => call('fetching a photograph', `${FILES_URL}/${encodeURIComponent(id)}?supportsAllDrives=true&alt=media`, { method: 'GET', headers: {} })

  /** Takes a file out of Drive for good (used only for a copy that arrived damaged). */
  async function remove(id) {
    await call('removing a file', `${FILES_URL}/${encodeURIComponent(id)}?supportsAllDrives=true`, { method: 'DELETE', headers: {} })
  }

  return { configured, folderId, createFolder, upload, inspect, download, remove }
}
