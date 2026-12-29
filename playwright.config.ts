import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'

const url = 'http://localhost:4173/calculus/'

// Les sessions Claude Code cloud fournissent un Chromium, mais pas forcément celui de la version de
// Playwright du projet, et ne peuvent pas télécharger ce dernier. Absent ailleurs, CI comprise.
const cloudChromium = '/opt/pw-browsers/chromium'
const launchOptions = existsSync(cloudChromium) ? { executablePath: cloudChromium } : {}

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: url },
  projects: [{ name: 'android', use: { ...devices['Pixel 7'], launchOptions } }],
  webServer: {
    command: 'pnpm build && pnpm preview --port 4173 --strictPort',
    url,
    reuseExistingServer: !process.env['CI'],
  },
})
