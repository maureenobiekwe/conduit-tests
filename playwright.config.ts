import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

// playwright-bdd turns the .feature files + step definitions into runnable
// Playwright test files (into .features-gen/) when `bddgen` runs.
const testDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: 'steps/**/*.ts',
});

export default defineConfig({
  testDir,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  // The demo backend is shared and throttles bursts of traffic, so we run
  // serially with retries for reliability (standard practice against a public demo).
  fullyParallel: false,
  workers: 1,
  retries: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    // baseURL is the UI. API calls use absolute URLs in helpers/apiClient.ts.
    baseURL: 'https://demo.realworld.show',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
