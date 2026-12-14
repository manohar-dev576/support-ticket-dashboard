import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: './tests',
  reporter: 'list',
  use: { baseURL, headless: true },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  webServer: {
    command: 'node playwright-server.cjs',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
