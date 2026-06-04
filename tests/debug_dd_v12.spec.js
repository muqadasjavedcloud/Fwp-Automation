require('dotenv').config();
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

const CREDENTIALS = {
  email   : process.env.ADMIN_EMAIL    || 'admin@fwp.com',
  password: process.env.ADMIN_PASSWORD || 'secret',
};

test('Inspect stars and other tabs', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(CREDENTIALS.email, CREDENTIALS.password);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  // Navigate to final-evaluation step directly
  await page.goto('/admin/dd-forms/327?step=final-evaluation');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  console.log('Current URL:', page.url());

  // Let's log details of buttons 21 to 25
  const buttons = page.locator('button');
  const btnCount = await buttons.count();
  console.log(`Total button count: ${btnCount}`);
  for (let i = 21; i <= Math.min(btnCount - 1, 30); i++) {
    const html = await buttons.nth(i).evaluate(el => el.outerHTML);
    console.log(`Button ${i} HTML:`);
    console.log(html);
  }

  // Let's list all the tabs
  const tabNames = [
    "Firm",
    "Investment Process Strategy Team",
    "Performance Track Record",
    "Impact Sustainability",
    "Risk"
  ];

  for (const name of tabNames) {
    console.log(`\n--- Tab: ${name} ---`);
    const tabBtn = page.locator(`button:has-text("${name}")`).first();
    await tabBtn.click();
    await page.waitForTimeout(1000);

    // List all labels on this tab
    const labels = page.locator('label');
    const labelCount = await labels.count();
    console.log(`Found ${labelCount} labels:`);
    for (let i = 0; i < labelCount; i++) {
      const txt = await labels.nth(i).innerText();
      if (txt.includes('*')) {
        console.log(`  - Label ${i}: "${txt.trim().replace(/\n/g, ' ')}" [MANDATORY]`);
      } else {
        console.log(`  - Label ${i}: "${txt.trim().replace(/\n/g, ' ')}"`);
      }
    }
  }
});
