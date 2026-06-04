// ============================================================
// Test Suite  : Organization Module
// Module      : Add Organization
// Test Type   : Positive Test Case
// URL         : https://fwp.daticsai.com/admin/organizations
// ============================================================

require('dotenv').config();
const { test, expect } = require('@playwright/test');
const { AddOrganizationPage } = require('../../pages/AddOrganizationPage');

// ── Test Data ────────────────────────────────────────────────
const ORG_DATA = {
  orgName : `test regression org ${Date.now()}`,
  domain  : `testing${Date.now()}.com`,
  state   : 'punjab',
  country : 'pakistan',
};

// ── Suite ────────────────────────────────────────────────────
test.describe('Organization Module — Add Organization (Positive Flow)', () => {

  // Reuse the authenticated session and navigate to home page
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  // ──────────────────────────────────────────────────────────
  // TC-ORG-001: Add a new organization with all mandatory fields
  // ──────────────────────────────────────────────────────────
  test('TC-ORG-001: Should add a new organization successfully with mandatory fields', async ({ page }) => {
    const orgPage = new AddOrganizationPage(page);

    // ── Navigate ─────────────────────────────────────────────
    await test.step('Navigate to Organizations → Add New Organization', async () => {
      await orgPage.navigateToAddOrganization();
      await expect(page).toHaveURL(/organizations\/add|organizations/i);
      console.log('✅ Navigated to Add Organization page');
    });

    // ── Fill Form ─────────────────────────────────────────────
    await test.step('Fill all mandatory fields', async () => {
      await orgPage.fillForm({
        orgName : ORG_DATA.orgName,
        domain  : ORG_DATA.domain,
        state   : ORG_DATA.state,
        country : ORG_DATA.country,
      });

      // Assertions — verify each field has the correct value
      await expect(orgPage.orgNameInput).toHaveValue(ORG_DATA.orgName);
      await expect(orgPage.domainInput).toHaveValue(ORG_DATA.domain);
      await expect(orgPage.stateInput).toHaveValue(ORG_DATA.state);
      await expect(orgPage.countryInput).toHaveValue(ORG_DATA.country);

      console.log(`✅ Organization Name : "${ORG_DATA.orgName}"`);
      console.log(`✅ Domain            : "${ORG_DATA.domain}"`);
      console.log(`✅ State             : "${ORG_DATA.state}"`);
      console.log(`✅ Country           : "${ORG_DATA.country}"`);
    });

    // ── Submit ────────────────────────────────────────────────
    await test.step('Click Submit Organization and verify success', async () => {
      await expect(orgPage.submitButton).toBeVisible();
      await orgPage.submit();

      // DEBUG: Capture screenshot to see validation errors
      await page.screenshot({ path: 'debug_org_submit.png', fullPage: true });

      // Assert redirect away from the add page after successful submission
      await expect(page).not.toHaveURL(/organizations\/add\?new=true/, { timeout: 10000 });

      console.log(`✅ TC-ORG-001 PASSED — Organization submitted. URL: ${page.url()}`);
    });
  });
});
