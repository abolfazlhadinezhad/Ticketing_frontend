import process from 'node:process'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// مثل nginx.conf، بررسی دسترسی مسیر قدیمی مدیریت را به جنگو بسپار.
function redirectLegacyAdmin(req, res, next) {
  if (!/^\/app\/admin(?:\/|\?|$)/.test(req.url)) return next()
  res.writeHead(302, { Location: '/admin/', 'Cache-Control': 'no-store' })
  res.end()
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'legacy-admin-redirect',
      configureServer(server) {
        server.middlewares.use(redirectLegacyAdmin)
      },
    },
  ],
  server: {
    proxy: Object.fromEntries(
      ['/api', '/admin', '/static', '^/[A-Za-z0-9_-]{20,}(?:/|\\?|$)'].map((path) => [
        path, { target: process.env.TICKETING_API_TARGET || 'http://127.0.0.1:8000', changeOrigin: false },
      ]),
    ),
  },
})
