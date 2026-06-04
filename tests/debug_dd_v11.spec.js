require('dotenv').config();
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

const CREDENTIALS = {
  email   : process.env.ADMIN_EMAIL    || 'admin@fwp.com',
  password: process.env.ADMIN_PASSWORD || 'secret',
};

test('Inspect Final Evaluation elements', async ({ page }) => {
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

  // Let's find elements that look like stars
  const stars = page.locator('svg');
  const starCount = await stars.count();
  console.log(`Found ${starCount} SVG/star elements on the page.`);
  for (let i = 0; i < Math.min(starCount, 15); i++) {
    const parentHtml = await stars.nth(i).evaluate(el => el.parentElement.outerHTML);
    console.log(`\n--- SVG ${i} Parent HTML ---`);
    console.log(parentHtml);
  }

  // Let's log all tabs on the page
  const tabButtons = page.locator('[role="tab"], button');
  const btnCount = await tabButtons.count();
  console.log(`\nFound ${btnCount} buttons/tabs:`);
  for (let i = 0; i < btnCount; i++) {
    const text = await tabButtons.nth(i).innerText();
    const role = await tabButtons.nth(i).getAttribute('role');
    const id = await tabButtons.nth(i).getAttribute('id');
    if (text.trim()) {
      console.log(`Button ${i}: Text="${text.trim().replace(/\n/g, ' ')}", Role="${role}", ID="${id}"`);
    }
  }

  // Check Status dropdown
  const statusTrigger = page.locator('button:has-text("Select status")');
  if (await statusTrigger.count() > 0) {
    console.log('\nFound Status dropdown trigger!');
    const html = await statusTrigger.evaluate(el => el.outerHTML);
    console.log(html);
  }
});
