require('dotenv').config();
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

const CREDENTIALS = {
  email   : process.env.ADMIN_EMAIL    || 'admin@fwp.com',
  password: process.env.ADMIN_PASSWORD || 'secret',
};

test('Click Continue DD and inspect stages', async ({ page }) => {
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
  await ddTab.click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  // Click "Continue Due Diligence" or "Start Due Diligence"
  const startDD = page.locator('button:has-text("Continue Due Diligence"), button:has-text("Start Due Diligence"), button:has-text("Start DD")').first();
  if (await startDD.count() > 0) {
    console.log(`Clicking button: "${await startDD.innerText()}"`);
    await startDD.click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(4000);
    console.log('DD Wizard loaded. URL:', page.url());
    await page.screenshot({ path: 'artifacts/dd_wizard.png', fullPage: true });

    // Print all buttons, headings, textareas, inputs
    const headings = page.locator('h1, h2, h3, h4');
    const hCount = await headings.count();
    console.log(`Found ${hCount} headings on wizard page`);
    for (let i = 0; i < hCount; i++) {
      console.log(`Heading ${i}: "${await headings.nth(i).innerText()}"`);
    }

    const textareas = page.locator('textarea');
    const taCount = await textareas.count();
    console.log(`Found ${taCount} textareas on wizard page`);
    for (let i = 0; i < taCount; i++) {
      const id = await textareas.nth(i).getAttribute('id');
      const placeholder = await textareas.nth(i).getAttribute('placeholder');
      const label = await page.locator(`label[for="${id}"]`).innerText().catch(() => '');
      console.log(`Textarea ${i}: ID="${id}", Placeholder="${placeholder}", Label="${label}"`);
    }

    const buttons = page.locator('button');
    const btnCount = await buttons.count();
    console.log(`Found ${btnCount} buttons on wizard page`);
    for (let i = 0; i < btnCount; i++) {
      const text = await buttons.nth(i).innerText();
      if (text.trim()) {
        console.log(`Button ${i}: Text="${text.trim().replace(/\n/g, ' ')}"`);
      }
    }
  } else {
    console.log('No Start/Continue DD button found!');
  }
});
