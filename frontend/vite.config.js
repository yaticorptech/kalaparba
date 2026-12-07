import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// On this computer the application server (backend/, `npm run server`) answers everything under /api.
// The deployed site calls the server's own address instead: VITE_API_URL, see src/lib/api.js.
const proxy = { '/api': 'http://localhost:8200' }

// While developing, /admin opens the organisers' page, as it does on the real server.
const adminAddress = {
  name: 'admin-address',
  configureServer: (server) => {
    server.middlewares.use((req, res, next) => {
      if (req.url === '/admin' || req.url === '/admin/') req.url = '/admin.html'
      next()
    })
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss(), adminAddress],
  server: { port: 5200, strictPort: true, proxy },
  preview: { port: 5200, strictPort: true, proxy },
  build: {
    // The public site, the organisers' page (admin.html, opened at /admin) and the policy pages.
    rollupOptions: {
      input: {
        main: 'index.html',
        admin: 'admin.html',
        terms: 'terms.html',
        privacy: 'privacy.html',
        refund: 'refund.html',
        shipping: 'shipping.html',
        contact: 'contact.html',
      },
    },
  },
})
