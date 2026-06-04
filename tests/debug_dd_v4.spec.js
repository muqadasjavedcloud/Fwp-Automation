require('dotenv').config();
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

const CREDENTIALS = {
  email   : process.env.ADMIN_EMAIL    || 'admin@fwp.com',
  password: process.env.ADMIN_PASSWORD || 'secret',
};

test('Click fund and explore DD', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(CREDENTIALS.email, CREDENTIALS.password);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  // Navigate to /admin/funds
  await page.goto('/admin/funds');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  // Click the first fund name
  const fundCell = page.locator('table tbody tr td div.cursor-pointer').first();
  const fundNameText = await fundCell.innerText();
  console.log(`Clicking fund: "${fundNameText}"`);
  await fundCell.click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);
  console.log('Fund details page loaded. URL:', page.url());
  await page.screenshot({ path: 'artifacts/fund_details_page.png', fullPage: true });

  // Now, let's look for "DD" tab/button or similar on this page
  // Print all tabs or button texts to help us find the right selector
  const buttons = page.locator('button, a');
  const btnCount = await buttons.count();
  console.log(`Found ${btnCount} buttons/links on fund details page`);
  for (let i = 0; i < btnCount; i++) {
    const text = await buttons.nth(i).innerText();
    const href = await buttons.nth(i).getAttribute('href');
    if (text.trim()) {
      console.log(`Element ${i}: Text="${text.trim().replace(/\n/g, ' ')}", Href="${href}"`);
    }
  }
});
