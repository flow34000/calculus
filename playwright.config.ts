import { defineConfig, devices } from '@playwright/test'

const url = 'http://localhost:4173/calculus/'

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: url },
  projects: [{ name: 'android', use: { ...devices['Pixel 7'] } }],
  webServer: {
    command: 'pnpm build && pnpm preview --port 4173 --strictPort',
    url,
    reuseExistingServer: !process.env['CI'],
  },
})
