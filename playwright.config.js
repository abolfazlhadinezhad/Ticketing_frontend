import { defineConfig } from '@playwright/test'
import process from 'node:process'

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: process.env.TICKETING_TEST_URL || 'http://127.0.0.1:4175',
    channel: process.env.TICKETING_BROWSER_CHANNEL || undefined,
  },
  webServer: process.env.TICKETING_TEST_URL ? undefined : {
    command: 'npm run dev -- --host 127.0.0.1 --port 4175 --strictPort',
    url: 'http://127.0.0.1:4175',
  },
})
