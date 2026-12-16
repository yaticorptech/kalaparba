// Settings for the application server, read from the environment (.env in development).
import crypto from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { settings } from './settings.mjs'

// The backend folder: .env and the default data folder live here.
export const ROOT = path.dirname(fileURLToPath(import.meta.url))

export function loadConfig(env = process.env) {
  const production = env.NODE_ENV === 'production'
  const razorpay = {
    keyId: env.RAZORPAY_KEY_ID?.trim() || '',
    keySecret: env.RAZORPAY_KEY_SECRET?.trim() || '',
    webhookSecret: env.RAZORPAY_WEBHOOK_SECRET?.trim() || '',
  }
  const hasKeys = Boolean(razorpay.keyId && razorpay.keySecret)

  // razorpay: real payments. test: a stand-in screen, no money moves.
  // off: no way to take the fee, so the site falls back to "call to apply".
  // Test mode never switches itself on in production; it has to be asked for.
  let paymentMode = 'off'
  if (hasKeys) paymentMode = 'razorpay'
  else if (!production || env.PAYMENTS === 'test') paymentMode = 'test'

  return {
    production,
    port: Number(env.PORT) || 8200,
    dataDir: path.resolve(ROOT, env.DATA_DIR || 'data'),
    // Production keeps its applications in MongoDB: the connection string, database name included.
    // Left unset (as on your own computer), they are kept in a SQLite file in the data folder.
    mongoUri: env.MONGO_URI?.trim() || '',
    // The website runs on another address (Vercel), so browsers must be told it may call this server.
    // A comma-separated list, for example: https://kalaparba.vercel.app,https://www.example.in
    corsOrigins: (env.CORS_ORIGIN || '').split(',').map((origin) => origin.trim().replace(/\/$/, '')).filter(Boolean),
    trustProxy: env.TRUST_PROXY ? Number(env.TRUST_PROXY) || env.TRUST_PROXY : false,
    feeRupees: settings.applicationFee,
    juniorFeeRupees: settings.juniorFee,
    mehendiFeeRupees: settings.mehendiFee,
    stallFeeRupees: settings.stallFee,
    deadline: new Date(settings.applyDeadline),
    mehendiDeadline: new Date(settings.mehendiDeadline),
    recordDeadline: new Date(settings.recordDeadline),
    recordPlaces: settings.recordPlaces,
    // The organisers' user ID (an email address, say). Capitals do not matter. If unset, the password alone signs in.
    adminUser: (env.ADMIN_USER || '').trim().toLowerCase(),
    // Without a password the organiser pages stay locked.
    adminPassword: env.ADMIN_PASSWORD || '',
    // Signs organiser sessions. If unset, sessions end whenever the server restarts.
    sessionSecret: env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
    razorpay,
    paymentMode,
    // Razorpay's practice keys: the real payment window, but no money moves.
    razorpayTest: hasKeys && razorpay.keyId.startsWith('rzp_test_'),
    // A copy of every artwork photograph goes to this Google Drive folder. All four are needed; `npm run drive-setup` gives the last two.
    drive: {
      clientId: env.GOOGLE_CLIENT_ID?.trim() || '',
      clientSecret: env.GOOGLE_CLIENT_SECRET?.trim() || '',
      refreshToken: env.GOOGLE_REFRESH_TOKEN?.trim() || '',
      folderId: env.DRIVE_FOLDER_ID?.trim() || '',
    },
  }
}
