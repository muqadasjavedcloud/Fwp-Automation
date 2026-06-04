require('dotenv').config();
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

const CREDENTIALS = {
  email   : process.env.ADMIN_EMAIL    || 'admin@fwp.com',
  password: process.env.ADMIN_PASSWORD || 'secret',
};

test('Traverse all DD stages', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(CREDENTIALS.email, CREDENTIALS.password);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  // Navigate to first fund's DD wizard directly
  await page.goto('/admin/funds');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  const fundCell = page.locator('table tbody tr td div.cursor-pointer').first();
  await fundCell.click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  const ddTab = page.locator('button:has-text("Due Diligence")').first();
  await ddTab.click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  const startDD = page.locator('button:has-text("Continue Due Diligence"), button:has-text("Start Due Diligence")').first();
  await startDD.click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(4000);

  const steps = [
    'organization-overview',
    'operational-due-diligence',
    'legal-review',
    'final-evaluation',
    'references'
  ];

  for (const step of steps) {
    console.log(`\n=================== STEP: ${step} ===================`);
    console.log('Current URL:', page.url());

    // Print all inputs
    const inputs = page.locator('input');
    const inputCount = await inputs.count();
    console.log(`Found ${inputCount} inputs:`);
    for (let i = 0; i < inputCount; i++) {
      const id = await inputs.nth(i).getAttribute('id');
      const name = await inputs.nth(i).getAttribute('name');
      const placeholder = await inputs.nth(i).getAttribute('placeholder');
      const type = await inputs.nth(i).getAttribute('type');
      const labelEl = page.locator(`label[for="${id}"]`);
      let labelText = '';
      if (await labelEl.count() > 0) {
        labelText = await labelEl.innerText();
      }
      console.log(`  - Input ${i}: ID="${id}", Name="${name}", Type="${type}", Placeholder="${placeholder}", Label="${labelText}"`);
    }

    // Print all textareas
    const textareas = page.locator('textarea');
    const taCount = await textareas.count();
    console.log(`Found ${taCount} textareas:`);
    for (let i = 0; i < taCount; i++) {
      const id = await textareas.nth(i).getAttribute('id');
      const name = await textareas.nth(i).getAttribute('name');
      const placeholder = await textareas.nth(i).getAttribute('placeholder');
      const labelEl = page.locator(`label[for="${id}"]`);
      let labelText = '';
      if (await labelEl.count() > 0) {
        labelText = await labelEl.innerText();
      }
      console.log(`  - Textarea ${i}: ID="${id}", Name="${name}", Placeholder="${placeholder}", Label="${labelText}"`);
    }

    // Fill in any inputs/textareas whose labels contain "*" or look mandatory
    for (let i = 0; i < inputCount; i++) {
      const id = await inputs.nth(i).getAttribute('id');
      const labelEl = page.locator(`label[for="${id}"]`);
      let labelText = '';
      if (await labelEl.count() > 0) {
        labelText = await labelEl.innerText();
      }
      if (labelText.includes('*')) {
        console.log(`Filling mandatory input ID="${id}"`);
        await inputs.nth(i).fill('Test AUM 123');
      }
    }

    for (let i = 0; i < taCount; i++) {
      const id = await textareas.nth(i).getAttribute('id');
      const labelEl = page.locator(`label[for="${id}"]`);
      let labelText = '';
      if (await labelEl.count() > 0) {
        labelText = await labelEl.innerText();
      }
      if (labelText.includes('*')) {
        console.log(`Filling mandatory textarea ID="${id}"`);
        await textareas.nth(i).fill('Test mandatory comment text');
      }
    }

    // Click Rate 5 out of 5 stars for any rating fields
    const stars = page.locator('button[aria-label="Rate 5 out of 5"]');
    const starCount = await stars.count();
    console.log(`Found ${starCount} 5-star rating buttons`);
    for (let i = 0; i < starCount; i++) {
      if (await stars.nth(i).isVisible()) {
        console.log(`Clicking star button ${i}`);
        await stars.nth(i).click();
        await page.waitForTimeout(200);
      }
    }

    // Take screenshot of step
    await page.screenshot({ path: `artifacts/step_${step}.png`, fullPage: true });

    // Look for "Move to Next Stage" or "Complete & Export" or "Review" buttons
    const nextBtn = page.locator('button:has-text("Move to Next Stage")');
    const completeBtn = page.locator('button:has-text("Complete & Export")');
    const reviewBtn = page.locator('button:has-text("Review"), button:has-text("Submit"), button:has-text("Finalize")');

    if (await nextBtn.isVisible()) {
      console.log('Clicking "Move to Next Stage"...');
      await nextBtn.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(3000);
    } else if (await completeBtn.isVisible()) {
      console.log('Clicking "Complete & Export"...');
      await completeBtn.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(3000);
    } else {
      console.log('No Next/Complete button found. Let us check what other buttons exist.');
      const buttons = page.locator('button');
      const btnCount = await buttons.count();
      for (let i = 0; i < btnCount; i++) {
        const txt = await buttons.nth(i).innerText();
        if (txt.trim()) {
          console.log(`Button option: "${txt.trim().replace(/\n/g, ' ')}"`);
        }
      }
      break;
    }
  }

  // Take a final screenshot after loop
  await page.screenshot({ path: 'artifacts/dd_wizard_final.png', fullPage: true });
});
