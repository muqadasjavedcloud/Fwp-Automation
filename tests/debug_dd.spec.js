require('dotenv').config();
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

const CREDENTIALS = {
  email   : process.env.ADMIN_EMAIL    || 'admin@fwp.com',
  password: process.env.ADMIN_PASSWORD || 'secret',
};

test('Debug DD flow structure', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(CREDENTIALS.email, CREDENTIALS.password);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(5000);
  console.log('Logged in. Current URL:', page.url());
  await page.screenshot({ path: 'artifacts/step1_logged_in.png', fullPage: true });

  // Navigate to Funds
  await page.locator('a[href*="/admin/funds"], nav a:has-text("Funds")').first().click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);
  console.log('Funds page loaded. Current URL:', page.url());
  await page.screenshot({ path: 'artifacts/step2_funds_page.png', fullPage: true });

  // Let's print some links or table rows on this page to find a fund to click
  const rows = page.locator('table tr');
  const rowCount = await rows.count();
  console.log(`Found ${rowCount} table rows on Funds page`);

  const links = page.locator('a');
  const linkCount = await links.count();
  console.log(`Found ${linkCount} links on page`);
  for (let i = 0; i < Math.min(linkCount, 30); i++) {
    const text = await links.nth(i).innerText();
    const href = await links.nth(i).getAttribute('href');
    if (text.trim() || href) {
      console.log(`Link ${i}: Text="${text.trim()}", Href="${href}"`);
    }
  }

  // Find the first fund link and click it. Funds are typically in a table or list.
  // Let's look for links that match /admin/funds/ or similar, or just click the first row/cell with text.
  const fundLink = page.locator('table td a, a[href*="/admin/funds/"]').first();
  if (await fundLink.count() > 0) {
    const fundText = await fundLink.innerText();
    const fundHref = await fundLink.getAttribute('href');
    console.log(`Clicking fund link: Text="${fundText.trim()}", Href="${fundHref}"`);
    await fundLink.click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    console.log('Fund details page loaded. Current URL:', page.url());
    await page.screenshot({ path: 'artifacts/step3_fund_detail.png', fullPage: true });

    // Print all buttons/tabs/links on this page
    const detailLinks = page.locator('a, button');
    const detailCount = await detailLinks.count();
    console.log(`Found ${detailCount} clickable elements on fund detail page`);
    for (let i = 0; i < detailCount; i++) {
      const text = await detailLinks.nth(i).innerText();
      const tagName = await detailLinks.nth(i).evaluate(el => el.tagName.toLowerCase());
      const role = await detailLinks.nth(i).getAttribute('role');
      const id = await detailLinks.nth(i).getAttribute('id');
      const href = await detailLinks.nth(i).getAttribute('href');
      if (text.trim()) {
        console.log(`Element ${i}: Tag="${tagName}", Text="${text.trim().replace(/\n/g, ' ')}", Href="${href}", Role="${role}", ID="${id}"`);
      }
    }
  } else {
    console.log('No fund links found!');
  }
});
