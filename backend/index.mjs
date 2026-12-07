// Starts the application server:  npm run server
import fs from 'node:fs'
import path from 'node:path'
import { ROOT, loadConfig } from './config.mjs'
import { createApp } from './app.mjs'

const envFile = path.join(ROOT, '.env')
if (fs.existsSync(envFile)) process.loadEnvFile(envFile)

const config = loadConfig()
const { app } = createApp(config)

app.listen(config.port, () => {
  console.log(`Kala Parba application server on http://localhost:${config.port}`)
  console.log(`  payments: ${{ razorpay: 'Razorpay (live keys loaded)', test: 'TEST MODE, no money moves', off: 'OFF (add Razorpay keys); the site shows "call to apply"' }[config.paymentMode]}`)
  console.log(`  organiser sign-in: ${config.adminPassword ? 'password set' : 'LOCKED (set ADMIN_PASSWORD)'}`)
  console.log(`  data: ${config.dataDir}`)
  console.log(`  website allowed to call this server: ${config.corsOrigins.join(', ') || 'none set (CORS_ORIGIN); only the development proxy can reach it'}`)
})
