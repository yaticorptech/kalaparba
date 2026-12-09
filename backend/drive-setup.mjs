// One-time sign-in that lets the server keep photographs in a Google Drive:  npm run drive-setup
//
// It needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env first (the README says how to get
// them). It then opens Google's sign-in, where you choose the Google account whose Drive is to
// hold the photographs, makes the folder for them, and writes the two settings it obtains
// (GOOGLE_REFRESH_TOKEN and DRIVE_FOLDER_ID) into .env. Run it on your own computer, not on Railway.
import crypto from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { ROOT } from './config.mjs'
import { DRIVE_SCOPE, FOLDER_MIME, folderUrl } from './drive.mjs'

const FOLDER_NAME = 'Kala Parba 2027 artwork photographs'
const WAIT_MINUTES = 10

const envFile = path.join(ROOT, '.env')
if (fs.existsSync(envFile)) process.loadEnvFile(envFile)
const clientId = process.env.GOOGLE_CLIENT_ID?.trim()
const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim()

if (!clientId || !clientSecret) {
  console.error(
    [
      'GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are not in backend/.env yet.',
      '',
      'Get them from https://console.cloud.google.com (free):',
      '  1. Create a project, then enable "Google Drive API" (APIs & Services > Library).',
      '  2. Google Auth Platform > Audience: user type External, then press "Publish app" so it is "In production".',
      '  3. Google Auth Platform > Clients > Create client: application type "Desktop app".',
      '  4. Copy its Client ID and Client secret into backend/.env as GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.',
      '',
      'Then run this again:  npm run drive-setup',
    ].join('\n'),
  )
  process.exit(1)
}

const json = async (what, response) => {
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(`${what} failed (${response.status}): ${body.error_description || body.error?.message || body.error || 'no reason given'}`)
  return body
}

/** Sets NAME=value in .env, replacing the line if it is there already. */
function remember(values) {
  let text = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : ''
  for (const [name, value] of Object.entries(values)) {
    const line = `${name}=${value}`
    const existing = new RegExp(`^${name}=.*$`, 'm')
    if (existing.test(text)) text = text.replace(existing, () => line)
    else text = `${text}${text && !text.endsWith('\n') ? '\n' : ''}${line}\n`
  }
  fs.writeFileSync(envFile, text, { mode: 0o600 })
}

const state = crypto.randomBytes(16).toString('hex')
const page = (title, text) => `<!doctype html><meta charset="utf-8"><title>${title}</title><body style="font:18px/1.5 system-ui;max-width:32rem;margin:4rem auto;padding:0 1rem"><h1>${title}</h1><p>${text}</p>`

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1')
  if (url.pathname !== '/') return res.writeHead(404).end()
  const finish = (code, title, text) => {
    res.writeHead(code, { 'Content-Type': 'text/html; charset=utf-8' }).end(page(title, text))
    server.close()
  }
  try {
    if (url.searchParams.get('state') !== state) throw new Error('The answer did not come from the sign-in this script started. Run it again.')
    if (url.searchParams.get('error')) throw new Error(`Google did not give permission (${url.searchParams.get('error')}).`)

    const redirect = `http://127.0.0.1:${server.address().port}`
    const tokens = await json(
      'Signing in',
      await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ code: url.searchParams.get('code') ?? '', client_id: clientId, client_secret: clientSecret, redirect_uri: redirect, grant_type: 'authorization_code' }).toString(),
      }),
    )
    if (!tokens.refresh_token) throw new Error('Google gave no long-lived permission. Remove this app at https://myaccount.google.com/connections and run this again.')
    if (!String(tokens.scope ?? '').split(' ').includes(DRIVE_SCOPE)) throw new Error('The box that lets this app keep files in your Drive was not ticked on Google\'s page. Run this again and tick it.')
    const auth = { Authorization: `Bearer ${tokens.access_token}` }

    // Keep the folder already in .env if this account's sign-in can still see it; otherwise make one.
    let folderId = process.env.DRIVE_FOLDER_ID?.trim() || ''
    if (folderId) {
      const seen = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(folderId)}?supportsAllDrives=true&fields=id,trashed`, { headers: auth })
      if (!seen.ok || (await seen.json()).trashed) folderId = ''
    }
    const made = !folderId
    if (made) {
      const folder = await json(
        'Making the folder',
        await fetch('https://www.googleapis.com/drive/v3/files?fields=id', {
          method: 'POST',
          headers: { ...auth, 'Content-Type': 'application/json; charset=UTF-8' },
          body: JSON.stringify({ name: FOLDER_NAME, mimeType: FOLDER_MIME }),
        }),
      )
      folderId = folder.id
    }

    remember({ GOOGLE_REFRESH_TOKEN: tokens.refresh_token, DRIVE_FOLDER_ID: folderId })
    console.log(
      [
        '',
        'Done.',
        `  The folder${made ? ` "${FOLDER_NAME}" was made` : ' is'} here: ${folderUrl(folderId)}`,
        '  You may rename it, move it or share it with the jury in Drive. Do not delete it or anything in it: these are the only copies.',
        '  GOOGLE_REFRESH_TOKEN and DRIVE_FOLDER_ID have been written to backend/.env.',
        '',
        'On Railway, add these four to the service\'s Variables (they are secrets: do not share or commit them):',
        `  GOOGLE_CLIENT_ID=${clientId}`,
        '  GOOGLE_CLIENT_SECRET=(the same value as in backend/.env)',
        `  GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`,
        `  DRIVE_FOLDER_ID=${folderId}`,
        '',
        'Restart the server (npm run server). It moves every photograph it already holds to this folder, then each new one as it arrives.',
      ].join('\n'),
    )
    finish(200, 'Google Drive is connected', 'You can close this tab and go back to the terminal.')
  } catch (error) {
    console.error(`\n${error.message}`)
    finish(400, 'That did not work', 'Look at the terminal for the reason.')
    process.exitCode = 1
  }
})

server.listen(0, '127.0.0.1', () => {
  const redirect = `http://127.0.0.1:${server.address().port}`
  const signIn = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({ client_id: clientId, redirect_uri: redirect, response_type: 'code', scope: DRIVE_SCOPE, access_type: 'offline', prompt: 'consent', state })}`
  console.log(
    [
      'Open this address in a browser and sign in with the Google account whose Drive should hold the photographs:',
      '',
      signIn,
      '',
      `Waiting for you to finish there (up to ${WAIT_MINUTES} minutes)...`,
    ].join('\n'),
  )
  setTimeout(() => {
    console.error('\nNo answer came back from Google. Run  npm run drive-setup  again when you are ready.')
    process.exit(1)
  }, WAIT_MINUTES * 60_000).unref()
})
