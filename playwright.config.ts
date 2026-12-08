import { defineConfig, devices } from '@playwright/test'

const port = 4173

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  reporter: [['list']],
  outputDir: './node_modules/.tmp/playwright',
  use: {
    baseURL: `http://localhost:${port}`,
    locale: 'ja-JP',
  },
  projects: [{ name: 'chromium', use: { ...devices['Pixel 7'] } }],
  // Serve the built output and check that (look at what ships, not the dev server)
  webServer: {
    command: `npm run build && npm run preview -- --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
