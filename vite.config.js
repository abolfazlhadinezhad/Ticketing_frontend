import process from 'node:process'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: Object.fromEntries(
      ['/api', '/admin', '/static', '^/[A-Za-z0-9_-]{20,}(?:/|\\?|$)'].map((path) => [
        path, { target: process.env.TICKETING_API_TARGET || 'http://127.0.0.1:8000', changeOrigin: false },
      ]),
    ),
  },
})
