import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  // Half of the cores of whatever machine this runs on. With more workers than cores, long tests ran out of time
  workers: '50%',
  retries: process.env.CI ? 2 : 0,
  timeout: 10000,
  expect: {
    timeout: 10000,
  },
  reporter: process.env.CI ? 'github' : 'html',
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'on-first-retry',
    // Only offline.spec.ts turns this on, so other tests always see the network
    serviceWorkers: 'block',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npm run preview',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
