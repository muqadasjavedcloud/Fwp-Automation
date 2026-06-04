require('dotenv').config();
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

const CREDENTIALS = {
  email   : process.env.ADMIN_EMAIL    || 'admin@fwp.com',
  password: process.env.ADMIN_PASSWORD || 'secret',
};

test('Inspect each step individually', async ({ page }) => {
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

  const baseUrl = page.url().split('?')[0];

  const steps = [
    { name: 'organization-overview', param: 'organization-overview' },
    { name: 'operational-due-diligence', param: 'operational-due-diligence' },
    { name: 'legal-review', param: 'legal-review' },
    { name: 'final-evaluation', param: 'final-evaluation' },
    { name: 'references', param: 'References' } // Note capital R
  ];

  for (const step of steps) {
    console.log(`\n=================== STEP: ${step.name} ===================`);
    const targetUrl = `${baseUrl}?step=${step.param}`;
    console.log('Navigating directly to:', targetUrl);
    await page.goto(targetUrl);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);

    // Verify we are indeed on the step
    console.log('Actual URL:', page.url());

    // Take screenshot
    await page.screenshot({ path: `artifacts/inspect_${step.name}.png`, fullPage: true });

    // Print all inputs
    const inputs = page.locator('input');
    const inputCount = await inputs.count();
    console.log(`Found ${inputCount} inputs:`);
    for (let i = 0; i < inputCount; i++) {
      const id = await inputs.nth(i).getAttribute('id');
      const placeholder = await inputs.nth(i).getAttribute('placeholder');
      const labelEl = page.locator(`label[for="${id}"]`);
      let labelText = '';
      if (await labelEl.count() > 0) {
        labelText = await labelEl.innerText();
      }
      if (labelText || id || placeholder) {
        console.log(`  - Input ${i}: ID="${id}", Placeholder="${placeholder}", Label="${labelText.replace(/\n/g, ' ')}"` + (labelText.includes('*') ? ' [MANDATORY]' : ''));
      }
    }

    // Print all textareas
    const textareas = page.locator('textarea');
    const taCount = await textareas.count();
    console.log(`Found ${taCount} textareas:`);
    for (let i = 0; i < taCount; i++) {
      const id = await textareas.nth(i).getAttribute('id');
      const placeholder = await textareas.nth(i).getAttribute('placeholder');
      const labelEl = page.locator(`label[for="${id}"]`);
      let labelText = '';
      if (await labelEl.count() > 0) {
        labelText = await labelEl.innerText();
      }
      if (labelText || id || placeholder) {
        console.log(`  - Textarea ${i}: ID="${id}", Placeholder="${placeholder}", Label="${labelText.replace(/\n/g, ' ')}"` + (labelText.includes('*') ? ' [MANDATORY]' : ''));
      }
    }
  }
});
