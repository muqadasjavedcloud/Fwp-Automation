require('dotenv').config();
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

const CREDENTIALS = {
  email   : process.env.ADMIN_EMAIL    || 'admin@fwp.com',
  password: process.env.ADMIN_PASSWORD || 'secret',
};

test('Dynamically fill mandatory fields and progress DD wizard', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(CREDENTIALS.email, CREDENTIALS.password);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  // Navigate to operational-due-diligence step directly
  await page.goto('/admin/dd-forms/327?step=operational-due-diligence');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  let currentStepNum = 1;

  while (true) {
    const url = page.url();
    console.log(`\n--- STEP ${currentStepNum} ---`);
    console.log('Current URL:', url);

    // Save screenshot of the initial step state
    await page.screenshot({ path: `artifacts/dynamic_step_${currentStepNum}_initial.png`, fullPage: true });

    // Find all labels on the page
    const labels = page.locator('label');
    const labelCount = await labels.count();
    console.log(`Found ${labelCount} labels on this page.`);

    // Iterate through labels to find mandatory ones
    for (let i = 0; i < labelCount; i++) {
      const labelText = await labels.nth(i).innerText();
      if (labelText.includes('*')) {
        console.log(`Mandatory field found: "${labelText.trim()}"`);

        // Check if there is a sibling textarea
        const siblingTextarea = labels.nth(i).locator('xpath=following-sibling::textarea').first();
        if (await siblingTextarea.count() > 0 && await siblingTextarea.isVisible()) {
          console.log(`Filling sibling textarea for label: "${labelText.trim()}"`);
          await siblingTextarea.fill('Automated mandatory comment input');
          continue;
        }

        // Check if there is a sibling input
        const siblingInput = labels.nth(i).locator('xpath=following-sibling::input').first();
        if (await siblingInput.count() > 0 && await siblingInput.isVisible()) {
          console.log(`Filling sibling input for label: "${labelText.trim()}"`);
          await siblingInput.fill('Automated mandatory input');
          continue;
        }

        // Sometimes the input/textarea might be nested in a sibling div or wrapper. Let's try locating within the parent
        const parent = labels.nth(i).locator('xpath=..');
        const nestedTextarea = parent.locator('textarea').first();
        if (await nestedTextarea.count() > 0 && await nestedTextarea.isVisible()) {
          const val = await nestedTextarea.inputValue();
          if (!val) {
            console.log(`Filling nested textarea for label: "${labelText.trim()}"`);
            await nestedTextarea.fill('Automated mandatory nested comment');
          }
          continue;
        }

        const nestedInput = parent.locator('input').first();
        if (await nestedInput.count() > 0 && await nestedInput.isVisible()) {
          const val = await nestedInput.inputValue();
          if (!val) {
            console.log(`Filling nested input for label: "${labelText.trim()}"`);
            await nestedInput.fill('Automated mandatory nested input');
          }
          continue;
        }
      }
    }

    // Save screenshot after filling fields
    await page.screenshot({ path: `artifacts/dynamic_step_${currentStepNum}_filled.png`, fullPage: true });

    // Look for "Move to Next Stage" button
    const nextBtn = page.locator('button:has-text("Move to Next Stage")');
    const completeBtn = page.locator('button:has-text("Complete & Export")');

    if (await nextBtn.isVisible()) {
      console.log('Clicking "Move to Next Stage"...');
      await nextBtn.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(4000);
      currentStepNum++;
    } else if (await completeBtn.isVisible()) {
      console.log('Clicking "Complete & Export"...');
      await completeBtn.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(4000);
      console.log('Wizard finished or review page reached.');
      break;
    } else {
      console.log('No next or complete button visible. Stopping.');
      break;
    }

    // If URL didn't change and we are still on the same step, break to prevent infinite loop
    if (page.url() === url) {
      console.log('URL did not change after clicking next. Possibly validation failed or final page.');
      break;
    }
  }

  console.log('Final URL:', page.url());
  await page.screenshot({ path: 'artifacts/dynamic_final.png', fullPage: true });
});
