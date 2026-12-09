import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  use: {
    baseURL: 'http://localhost:4173/christmas-alps/',
    browserName: 'chromium',
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    locale: 'en-GB',
    timezoneId: 'Europe/Zurich',
  },
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173/christmas-alps/',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
