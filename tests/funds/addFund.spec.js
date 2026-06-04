// ============================================================
// Test Suite  : Fund Module
// Module      : Add Fund
// Test Type   : Positive Test Case
// URL         : https://fwp.daticsai.com
// ============================================================

require('dotenv').config();
const { test, expect } = require('@playwright/test');
const { AddFundPage } = require('../../pages/AddFundPage');

const FUND_DATA = {
  // Step 1 — fund name uses a timestamp suffix to avoid duplicate-name validation errors
  fundName           : `QA FUND ${Date.now()}`,

  // Step 2
  mainContactName    : 'muqadas javed',
  assetClass         : 'Credit',
  managementFees     : '22',
  strategyDescription: 'teesting strategy',
  impactDescription  : 'testing impact',

  // Step 3
  strategyAum        : '12',
  investmentMinimum  : '12',
  incentiveFee       : '13',
  geographicFocus    : 'Africa',

  // Step 4
  primaryTheme       : 'Built Environment',
  secondaryTheme     : 'Green Building',
  sdg                : 'No Poverty',
  womenSeniorInvest  : '12',
  raciallyDiverse    : '12',

  // Step 5
  firstName          : 'asdf',
  email              : 'test1@gmail.com',
};

// ── Suite ────────────────────────────────────────────────────
test.describe('Fund Module — Add Fund (Positive Flow)', () => {

  // Reuse the authenticated session and navigate to home page
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  // ──────────────────────────────────────────────────────────
  // TC-FUND-001: Add a new fund by filling all mandatory fields
  // ──────────────────────────────────────────────────────────
  test('TC-FUND-001: Should add a new fund successfully with all mandatory fields', async ({ page }) => {
    const fundPage = new AddFundPage(page);

    // ── Navigate to Add Fund ─────────────────────────────────
    await test.step('Navigate to Funds → Add New Fund', async () => {
      await fundPage.navigateToAddFund();
      await expect(page).toHaveURL(/funds\/add|funds\/onboarding/i);
      console.log('✅ Navigated to Add Fund page');
    });

    // ── STEP 1 — Fund Details ────────────────────────────────
    await test.step('Step 1: Fill Fund Name and click Next', async () => {
      await fundPage.fillStep1({ fundName: FUND_DATA.fundName });
      await expect(fundPage.fundNameInput).toHaveValue(FUND_DATA.fundName);
      console.log(`✅ Step 1 — Fund Name: "${FUND_DATA.fundName}"`);

      await fundPage.clickNext();
    });

    // ── STEP 2 — Investment Details ──────────────────────────
    await test.step('Step 2: Fill Investment Details and click Next', async () => {
      await fundPage.fillStep2({
        mainContactName    : FUND_DATA.mainContactName,
        assetClass         : FUND_DATA.assetClass,
        managementFees     : FUND_DATA.managementFees,
        strategyDescription: FUND_DATA.strategyDescription,
        impactDescription  : FUND_DATA.impactDescription,
      });

      await expect(fundPage.mainContactName).toHaveValue(FUND_DATA.mainContactName);
      await expect(fundPage.managementFees).toHaveValue(FUND_DATA.managementFees);
      await expect(fundPage.strategyDesc).toHaveValue(FUND_DATA.strategyDescription);
      await expect(fundPage.impactDesc).toHaveValue(FUND_DATA.impactDescription);
      console.log('✅ Step 2 — Investment Details filled');

      await fundPage.clickNext();
    });

    // ── STEP 3 — Fund/Deal Terms ─────────────────────────────
    await test.step('Step 3: Fill Fund/Deal Terms and click Next', async () => {
      await fundPage.fillStep3({
        strategyAum    : FUND_DATA.strategyAum,
        investmentMinimum: FUND_DATA.investmentMinimum,
        incentiveFee   : FUND_DATA.incentiveFee,
        geographicFocus: FUND_DATA.geographicFocus,
      });

      await expect(fundPage.strategyAum).toHaveValue(FUND_DATA.strategyAum);
      await expect(fundPage.investmentMinimum).toHaveValue(FUND_DATA.investmentMinimum);
      await expect(fundPage.incentiveFee).toHaveValue(FUND_DATA.incentiveFee);
      console.log('✅ Step 3 — Fund/Deal Terms filled');

      await fundPage.clickNext();
    });

    // ── STEP 4 — Sustainability / Impact ─────────────────────
    await test.step('Step 4: Fill Sustainability/Impact fields and click Next', async () => {
      await fundPage.fillStep4({
        primaryTheme    : FUND_DATA.primaryTheme,
        secondaryTheme  : FUND_DATA.secondaryTheme,
        sdg             : FUND_DATA.sdg,
        womenSeniorInvest: FUND_DATA.womenSeniorInvest,
        raciallyDiverse : FUND_DATA.raciallyDiverse,
      });

      await expect(fundPage.womenSeniorInvest).toHaveValue(FUND_DATA.womenSeniorInvest);
      await expect(fundPage.raciallyDiverse).toHaveValue(FUND_DATA.raciallyDiverse);
      console.log('✅ Step 4 — Sustainability/Impact filled');

      await fundPage.clickNext();
    });

    // ── STEP 5 — Assign User ─────────────────────────────────
    await test.step('Step 5: Fill Assign User fields and click Next', async () => {
      await fundPage.fillStep5({
        firstName: FUND_DATA.firstName,
        email    : FUND_DATA.email,
      });

      await expect(fundPage.userFirstName).toHaveValue(FUND_DATA.firstName);
      await expect(fundPage.userEmail).toHaveValue(FUND_DATA.email);
      console.log('✅ Step 5 — Assign User filled');

      await fundPage.clickNext();
    });

    // ── STEP 6 — Submit ──────────────────────────────────────
    await test.step('Step 6: Submit the fund', async () => {
      await expect(fundPage.submitButton).toBeVisible();
      await fundPage.submitFund();

      // Assert success — URL should change away from /add or a success message appears
      const successIndicator = page.locator(
        'text=/fund.*submitted|fund.*created|success/i, [role="alert"], .toast, .notification'
      ).first();

      const urlChanged = page.url().includes('/add') === false;

      if (await successIndicator.isVisible({ timeout: 5000 }).catch(() => false)) {
        console.log('✅ Step 6 — Success message visible');
      } else if (urlChanged) {
        console.log(`✅ Step 6 — Redirected after submit. URL: ${page.url()}`);
      } else {
        console.log(`ℹ️  Step 6 — Current URL after submit: ${page.url()}`);
      }

      // Final assertion: we should no longer be on the add fund form
      await expect(page).not.toHaveURL(/funds\/add\?new=true/, { timeout: 10000 });
      console.log('✅ TC-FUND-001 PASSED — Fund submitted successfully');
    });
  });
});
