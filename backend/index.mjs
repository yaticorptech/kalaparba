// Starts the application server:  npm run server
import fs from 'node:fs'
import path from 'node:path'
import { ROOT, loadConfig } from './config.mjs'
import { createApp } from './app.mjs'

const envFile = path.join(ROOT, '.env')
if (fs.existsSync(envFile)) process.loadEnvFile(envFile)

const config = loadConfig()
const { app, driveSync } = createApp(config)

app.listen(config.port, () => {
  console.log(`Kala Parba application server on http://localhost:${config.port}`)
  console.log(`  payments: ${{ razorpay: config.razorpayTest ? 'Razorpay with TEST keys (rzp_test_...), no money moves' : 'Razorpay (live keys loaded)', test: 'TEST MODE, no money moves', off: 'OFF (add Razorpay keys); the site shows "call to apply"' }[config.paymentMode]}`)
  console.log(`  organiser sign-in: ${!config.adminPassword ? 'LOCKED (set ADMIN_PASSWORD)' : config.adminUser ? 'user ID and password set' : 'password only (set ADMIN_USER to ask for a user ID too)'}`)
  console.log(`  data: ${config.dataDir}`)
  const drive = driveSync.status()
  console.log(`  photographs: ${drive.configured ? `moved to Google Drive (${drive.folder}), ${drive.waiting} waiting on this server` : 'kept on this server (Google Drive is not set up; see "Photographs in Google Drive" in the README)'}`)
  console.log(`  website allowed to call this server: ${config.corsOrigins.join(', ') || 'none set (CORS_ORIGIN); only the development proxy can reach it'}`)
})
