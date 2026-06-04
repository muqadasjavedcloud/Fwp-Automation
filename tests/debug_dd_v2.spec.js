require('dotenv').config();
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

const CREDENTIALS = {
  email   : process.env.ADMIN_EMAIL    || 'admin@fwp.com',
  password: process.env.ADMIN_PASSWORD || 'secret',
};

test('Debug DD flow details', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(CREDENTIALS.email, CREDENTIALS.password);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  // Navigate directly to /admin/funds (Listing page)
  console.log('Navigating directly to /admin/funds...');
  await page.goto('/admin/funds');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);
  console.log('Listing page URL:', page.url());
  await page.screenshot({ path: 'artifacts/listing_page.png', fullPage: true });

  // Print all links with /admin/funds/ in their href to find the fund ID/details link
  const links = page.locator('a');
  const count = await links.count();
  let clicked = false;
  for (let i = 0; i < count; i++) {
    const href = await links.nth(i).getAttribute('href');
    const text = await links.nth(i).innerText();
    if (href && href.startsWith('/admin/funds/') && href !== '/admin/funds/onboarding' && href !== '/admin/funds') {
      console.log(`Found fund link: Text="${text.trim()}", Href="${href}"`);
      if (!clicked) {
        console.log(`Clicking fund link: ${href}`);
        await links.nth(i).click();
        clicked = true;
        break;
      }
    }
  }

  // If no specific fund link was clicked by href prefix, let's click the first cell of the first row in the table body
  if (!clicked) {
    console.log('Trying to click first cell in table body...');
    const cell = page.locator('table tbody tr td a').first();
    if (await cell.count() > 0) {
      console.log('Clicking first table cell link:', await cell.innerText());
      await cell.click();
      clicked = true;
    }
  }

  if (clicked) {
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    console.log('Fund details page loaded. URL:', page.url());
    await page.screenshot({ path: 'artifacts/fund_details_page.png', fullPage: true });

    // Look for a tab or button called "DD" or "Due Diligence"
    const ddTab = page.locator('button:has-text("DD"), a:has-text("DD"), button:has-text("Due Diligence"), a:has-text("Due Diligence")').first();
    if (await ddTab.count() > 0) {
      console.log('Found DD tab. Text:', await ddTab.innerText());
      await ddTab.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(3000);
      console.log('DD Tab loaded. URL:', page.url());
      await page.screenshot({ path: 'artifacts/dd_tab_page.png', fullPage: true });

      // Look for "Start DD" button
      const startDD = page.locator('button:has-text("Start DD"), button:has-text("Start Due Diligence")').first();
      if (await startDD.count() > 0) {
        console.log('Found Start DD button. Clicking it...');
        await startDD.click();
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(3000);
        console.log('DD Started. URL:', page.url());
        await page.screenshot({ path: 'artifacts/start_dd_page.png', fullPage: true });

        // Let's dump all headings, buttons, and text areas to find stages and comments
        const textareas = page.locator('textarea');
        const taCount = await textareas.count();
        console.log(`Found ${taCount} textareas on DD page`);
        for (let i = 0; i < taCount; i++) {
          const id = await textareas.nth(i).getAttribute('id');
          const name = await textareas.nth(i).getAttribute('name');
          const placeholder = await textareas.nth(i).getAttribute('placeholder');
          const label = await page.locator(`label[for="${id}"]`).innerText().catch(() => '');
          console.log(`Textarea ${i}: ID="${id}", Name="${name}", Placeholder="${placeholder}", Label="${label}"`);
        }

        const buttons = page.locator('button');
        const btnCount = await buttons.count();
        console.log(`Found ${btnCount} buttons on DD page`);
        for (let i = 0; i < btnCount; i++) {
          const text = await buttons.nth(i).innerText();
          if (text.trim()) {
            console.log(`Button ${i}: Text="${text.trim().replace(/\n/g, ' ')}"`);
          }
        }
      } else {
        console.log('Start DD button not found. Maybe DD is already started? Let us check what is on the DD tab page.');
        // Let's dump the buttons and textareas on this page too
        const textareas = page.locator('textarea');
        const taCount = await textareas.count();
        console.log(`Found ${taCount} textareas on DD tab page`);
        for (let i = 0; i < taCount; i++) {
          const id = await textareas.nth(i).getAttribute('id');
          const label = await page.locator(`label[for="${id}"]`).innerText().catch(() => '');
          console.log(`Textarea ${i}: ID="${id}", Label="${label}"`);
        }
        const buttons = page.locator('button');
        const btnCount = await buttons.count();
        console.log(`Found ${btnCount} buttons on DD tab page`);
        for (let i = 0; i < btnCount; i++) {
          const text = await buttons.nth(i).innerText();
          if (text.trim()) {
            console.log(`Button ${i}: Text="${text.trim().replace(/\n/g, ' ')}"`);
          }
        }
      }
    } else {
      console.log('DD tab not found on fund details page!');
    }
  } else {
    console.log('Could not navigate to a specific fund details page.');
  }
});
