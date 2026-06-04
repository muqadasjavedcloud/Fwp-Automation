require('dotenv').config();
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

const CREDENTIALS = {
  email   : process.env.ADMIN_EMAIL    || 'admin@fwp.com',
  password: process.env.ADMIN_PASSWORD || 'secret',
};

test('Inspect ODD page textareas', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(CREDENTIALS.email, CREDENTIALS.password);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  // Navigate to operational-due-diligence step directly
  await page.goto('/admin/dd-forms/327?step=operational-due-diligence');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  console.log('Current URL:', page.url());

  // Let's get the outer HTML of the first 3 textareas and their parent containers
  const textareas = page.locator('textarea');
  const count = await textareas.count();
  console.log(`Found ${count} textareas`);
  for (let i = 0; i < Math.min(count, 5); i++) {
    const ta = textareas.nth(i);
    const html = await ta.evaluate(el => el.outerHTML);
    const parentHtml = await ta.evaluate(el => el.parentElement.innerHTML);
    console.log(`\n--- Textarea ${i} outerHTML ---`);
    console.log(html);
    console.log(`--- Parent HTML ---`);
    console.log(parentHtml);
  }
});
