require('dotenv').config();
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

const CREDENTIALS = {
  email   : process.env.ADMIN_EMAIL    || 'admin@fwp.com',
  password: process.env.ADMIN_PASSWORD || 'secret',
};

test('Fill all tabs in Final Evaluation and proceed', async ({ page }) => {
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

  const tabNames = [
    "Firm",
    "Investment Process Strategy Team",
    "Performance Track Record",
    "Impact Sustainability",
    "Risk"
  ];

  for (const name of tabNames) {
    console.log(`\n--- Filling Tab: ${name} ---`);
    const tabBtn = page.locator(`button:has-text("${name}")`).first();
    await tabBtn.click();
    await page.waitForTimeout(1000);

    // Locate all parent blocks that have labels
    // Each question/field is usually wrapped in a div. Let's find labels, then get their parent
    const labels = page.locator('label');
    const labelCount = await labels.count();
    console.log(`Found ${labelCount} labels on tab ${name}`);

    for (let i = 0; i < labelCount; i++) {
      const labelText = await labels.nth(i).innerText();
      if (labelText.includes('*')) {
        console.log(`Processing mandatory field: "${labelText.trim()}"`);
        const parent = labels.nth(i).locator('xpath=..');

        // Fill textarea if present
        const textarea = parent.locator('textarea').first();
        if (await textarea.count() > 0 && await textarea.isVisible()) {
          const currentVal = await textarea.inputValue();
          if (!currentVal) {
            await textarea.fill('Automated final evaluation comment for ' + labelText.substring(0, 20));
          }
        }

        // Click Rate 5 out of 5 star if present
        const star5 = parent.locator('button[aria-label="Rate 5 out of 5"]').first();
        if (await star5.count() > 0 && await star5.isVisible()) {
          console.log(`Clicking 5-star rating for: "${labelText.trim()}"`);
          await star5.click();
          await page.waitForTimeout(200);
        }
      }
    }

    await page.screenshot({ path: `artifacts/filled_tab_${name.replace(/\s+/g, '_')}.png`, fullPage: true });
  }

  // Choose a status in Status Update if available
  const statusTrigger = page.locator('button:has-text("Select status")');
  if (await statusTrigger.count() > 0 && await statusTrigger.isVisible()) {
    console.log('Selecting status: Approved');
    await statusTrigger.click();
    await page.waitForTimeout(500);
    // Click the "Approved" option (Radix Select items are usually divs or buttons in portal)
    const approvedOption = page.locator('div[role="option"]:has-text("Approved"), [role="option"]:has-text("Approved")').first();
    if (await approvedOption.count() > 0) {
      await approvedOption.click();
    } else {
      // Fallback: click first option
      await page.locator('[role="option"]').first().click();
    }
    await page.waitForTimeout(500);
  }

  await page.screenshot({ path: `artifacts/final_eval_ready.png`, fullPage: true });

  // Now, check if "Move to Next Stage" is enabled
  const nextBtn = page.locator('button:has-text("Move to Next Stage")');
  const completeBtn = page.locator('button:has-text("Complete & Export")');

  if (await nextBtn.isVisible()) {
    const isEnabled = await nextBtn.isEnabled();
    console.log(`Is "Move to Next Stage" enabled? ${isEnabled}`);
    if (isEnabled) {
      console.log('Clicking "Move to Next Stage"...');
      await nextBtn.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(4000);
      console.log('Navigated URL:', page.url());
      await page.screenshot({ path: `artifacts/after_final_eval_next.png`, fullPage: true });
    }
  } else if (await completeBtn.isVisible()) {
    const isEnabled = await completeBtn.isEnabled();
    console.log(`Is "Complete & Export" enabled? ${isEnabled}`);
    if (isEnabled) {
      console.log('Clicking "Complete & Export"...');
      await completeBtn.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(4000);
      console.log('Navigated URL:', page.url());
      await page.screenshot({ path: `artifacts/after_final_eval_complete.png`, fullPage: true });
    }
  }
});
