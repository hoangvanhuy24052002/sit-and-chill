import { defineConfig, devices } from '@playwright/test';

/**
 * E2E against a running local stack (`pnpm db:start`). The web server is started
 * in dev mode, where the payment simulator is available when Stripe keys are absent.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000',
    locale: 'en-CA',
    timezoneId: 'America/Vancouver',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'mobile',
      // PW_CHANNEL=msedge uses the system Edge (e.g. where policy blocks downloaded browsers).
      use: { ...devices['Pixel 7'], ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}) },
    },
  ],
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3000/api/pickup-slots',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
