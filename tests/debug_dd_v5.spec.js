require('dotenv').config();
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

const CREDENTIALS = {
  email   : process.env.ADMIN_EMAIL    || 'admin@fwp.com',
  password: process.env.ADMIN_PASSWORD || 'secret',
};

test('Go to Due Diligence tab and log content', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(CREDENTIALS.email, CREDENTIALS.password);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  // Navigate to /admin/funds
  await page.goto('/admin/funds');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  // Click the first fund
  const fundCell = page.locator('table tbody tr td div.cursor-pointer').first();
  await fundCell.click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  // Click "Due Diligence" tab
  const ddTab = page.locator('button:has-text("Due Diligence")').first();
  console.log('Clicking Due Diligence tab...');
  await ddTab.click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(4000);
  console.log('Due Diligence tab URL:', page.url());
  await page.screenshot({ path: 'artifacts/dd_tab_loaded.png', fullPage: true });

  // Let's log all text/buttons on the page to see what's there
  const buttons = page.locator('button');
  const btnCount = await buttons.count();
  console.log(`Found ${btnCount} buttons on DD tab`);
  for (let i = 0; i < btnCount; i++) {
    const text = await buttons.nth(i).innerText();
    if (text.trim()) {
      console.log(`Button ${i}: Text="${text.trim().replace(/\n/g, ' ')}"`);
    }
  }

  // Let's also search for any text that says "Start" or "Diligence"
  const bodyText = await page.locator('body').innerText();
  console.log('Is "Start Due Diligence" in text?', bodyText.includes('Start Due Diligence'));
  console.log('Is "Start DD" in text?', bodyText.includes('Start DD'));
  console.log('Is "Due Diligence" in text?', bodyText.includes('Due Diligence'));
});
