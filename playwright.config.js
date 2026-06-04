// @ts-check
require('dotenv').config();
const { defineConfig, devices } = require('@playwright/test');
const fs = require('fs');

const authFile = 'playwright/.auth/user.json';
// Only load storageState if the file actually exists to avoid startup errors
const storageState = fs.existsSync(authFile) ? authFile : undefined;

module.exports = defineConfig({
  testDir: './tests',
  timeout: 90000,
  expect: {
    timeout: 10000,
  },
  retries: 1,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://fwp.daticsai.com',
    headless: false,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        storageState: storageState,
      },
    },
  ],
});
