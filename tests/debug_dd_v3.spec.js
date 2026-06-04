require('dotenv').config();
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

const CREDENTIALS = {
  email   : process.env.ADMIN_EMAIL    || 'admin@fwp.com',
  password: process.env.ADMIN_PASSWORD || 'secret',
};

test('Inspect fund table rows', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(CREDENTIALS.email, CREDENTIALS.password);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  await page.goto('/admin/funds');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  // Let's get the HTML of the first row
  const firstRow = page.locator('table tbody tr').first();
  if (await firstRow.count() > 0) {
    const html = await firstRow.innerHTML();
    console.log('--- FIRST ROW HTML ---');
    console.log(html);
    console.log('----------------------');
  } else {
    console.log('No rows found in table');
    // Let's print some HTML of the table itself
    const table = page.locator('table');
    if (await table.count() > 0) {
      console.log('--- TABLE HTML ---');
      console.log(await table.first().innerHTML());
      console.log('------------------');
    } else {
      console.log('No table found on the page at all!');
      // Dump body HTML
      console.log(await page.locator('body').innerHTML());
    }
  }
});
