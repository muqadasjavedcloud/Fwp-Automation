// ============================================================
// Test Suite  : People Module
// Module      : Add People
// Test Type   : Positive Test Case
// URL         : https://fwp.daticsai.com/admin/people
// ============================================================

require('dotenv').config();
const { test, expect } = require('@playwright/test');
const { AddPeoplePage } = require('../../pages/AddPeoplePage');

// ── Test Data ────────────────────────────────────────────────
const PEOPLE_DATA = {
  firstName: 'muqadas',
  lastName: `javeed ${Date.now()}`,
  email: `muqadasjaved${Date.now()}@datics.ai`,
  jobTitle: 'qa',
  fund: 'alpha fund',
};

// ── Suite ────────────────────────────────────────────────────
test.describe('People Module — Add Person (Positive Flow)', () => {

  // Reuse the authenticated session and navigate to home page
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  // ──────────────────────────────────────────────────────────
  // TC-PEOPLE-001: Add a new person with all mandatory fields
  // ──────────────────────────────────────────────────────────
  test('TC-PEOPLE-001: Should add a new person successfully with mandatory fields', async ({ page }) => {
    const peoplePage = new AddPeoplePage(page);

    // ── Navigate ──────────────────────────────────────────────
    await test.step('Navigate to People page', async () => {
      await peoplePage.navigateToPeople();
      await expect(page).toHaveURL(/\/admin\/people/i);
      console.log('✅ Navigated to People page');
    });

    // ── Open Modal ────────────────────────────────────────────
    await test.step('Open Add New Person modal', async () => {
      await peoplePage.openAddPersonModal();
      await expect(peoplePage.dialog).toBeVisible();
      console.log('✅ Add New Person modal opened');
    });

    // ── Fill Form ─────────────────────────────────────────────
    await test.step('Fill all mandatory fields', async () => {
      await peoplePage.fillForm({
        firstName: PEOPLE_DATA.firstName,
        lastName: PEOPLE_DATA.lastName,
        email: PEOPLE_DATA.email,
        jobTitle: PEOPLE_DATA.jobTitle,
        fund: PEOPLE_DATA.fund,
      });

      // Assertions — verify each field has the correct value
      await expect(peoplePage.firstNameInput).toHaveValue(PEOPLE_DATA.firstName);
      await expect(peoplePage.lastNameInput).toHaveValue(PEOPLE_DATA.lastName);
      await expect(peoplePage.emailInput).toHaveValue(PEOPLE_DATA.email);
      await expect(peoplePage.jobTitleInput).toHaveValue(PEOPLE_DATA.jobTitle);

      console.log(`✅ First Name    : "${PEOPLE_DATA.firstName}"`);
      console.log(`✅ Last Name     : "${PEOPLE_DATA.lastName}"`);
      console.log(`✅ Email Address : "${PEOPLE_DATA.email}"`);
      console.log(`✅ Job Title     : "${PEOPLE_DATA.jobTitle}"`);
      console.log(`✅ Fund          : "${PEOPLE_DATA.fund}"`);
    });

    // ── Submit ────────────────────────────────────────────────
    await test.step('Click Create Person and verify success', async () => {
      await expect(peoplePage.createPersonButton).toBeVisible();
      await peoplePage.submit();

      // Modal should close after successful creation
      await expect(peoplePage.dialog).not.toBeVisible({ timeout: 10000 });

      console.log(`✅ TC-PEOPLE-001 PASSED — Person created successfully. URL: ${page.url()}`);
    });
  });
});
