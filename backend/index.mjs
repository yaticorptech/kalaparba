// Starts the application server:  npm run server
import fs from 'node:fs'
import path from 'node:path'
import { ROOT, loadConfig } from './config.mjs'
import { createApp } from './app.mjs'
import { openStore } from './store.mjs'

const envFile = path.join(ROOT, '.env')
if (fs.existsSync(envFile)) process.loadEnvFile(envFile)

const config = loadConfig()
fs.mkdirSync(config.dataDir, { recursive: true })
console.log('Kala Parba application server')

// Applications are kept in MongoDB when MONGO_URI is set, otherwise in a SQLite file in the data folder.
// If MongoDB is asked for and cannot be reached, the server does not start: it never falls back to
// the file by itself, which would split the applications between two places.
let store
try {
  store = await openStore({ mongoUri: config.mongoUri, sqliteFile: path.join(config.dataDir, 'kalaparba.db') })
} catch (error) {
  console.error(`The database could not be opened: ${error.message}`)
  if (config.mongoUri) console.error('  Check MONGO_URI, and that MongoDB Atlas (Network Access) lets this server connect.')
  process.exit(1)
}
const { app, driveSync } = createApp(config, { store })
const drive = await driveSync.status()

app.listen(config.port, () => {
  console.log(`  listening on http://localhost:${config.port}`)
  console.log(`  payments: ${{ razorpay: config.razorpayTest ? 'Razorpay with TEST keys (rzp_test_...), no money moves' : 'Razorpay (live keys loaded)', test: 'TEST MODE, no money moves', off: 'OFF (add Razorpay keys); the site shows "call to apply"' }[config.paymentMode]}`)
  console.log(`  organiser sign-in: ${!config.adminPassword ? 'LOCKED (set ADMIN_PASSWORD)' : config.adminUser ? 'user ID and password set' : 'password only (set ADMIN_USER to ask for a user ID too)'}`)
  console.log(`  applications: ${store.kind === 'mongodb' ? store.describe : `SQLite file ${store.describe}`}`)
  console.log(`  photographs: ${drive.configured ? `moved to Google Drive (${drive.folder}), ${drive.waiting} waiting on this server` : `kept on this server in ${path.join(config.dataDir, 'uploads')} (Google Drive is not set up; see "Photographs in Google Drive" in the README)`}`)
  console.log(`  website allowed to call this server: ${config.corsOrigins.join(', ') || 'none set (CORS_ORIGIN); only the development proxy can reach it'}`)
})
