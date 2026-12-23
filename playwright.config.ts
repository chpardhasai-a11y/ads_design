import { defineConfig } from '@playwright/test'

const port = process.env.PORT || '3000'
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './tests',
  timeout: 45_000,
  workers: 1,
  use: { baseURL, channel: 'chrome', screenshot: 'only-on-failure', viewport: { width: 1440, height: 1000 } },
  webServer: {
    command: 'node .next/standalone/server.js',
    env: { HOSTNAME: '127.0.0.1', PORT: port },
    url: baseURL,
    reuseExistingServer: true,
  },
})
