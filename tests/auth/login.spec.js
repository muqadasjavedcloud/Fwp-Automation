// ============================================================
// Test Suite  : Login Module
// Module      : Authentication
// Test Type   : Positive Test Cases
// URL         : https://fwp.daticsai.com
// ============================================================

require('dotenv').config();
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');

test.use({ storageState: { cookies: [], origins: [] } });

// Read credentials from .env
const EMAIL    = process.env.ADMIN_EMAIL    || 'admin@fwp.com';
const PASSWORD = process.env.ADMIN_PASSWORD || 'secret';

test.describe('Login Module - Positive Test Cases', () => {

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  // ----------------------------------------------------------
  // TC-LOGIN-001: Successful login with valid credentials
  // ----------------------------------------------------------
  test('TC-LOGIN-001: Should login successfully with valid admin credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // Step 1: Verify login page is loaded
    await expect(page).toHaveURL(/fwp\.daticsai\.com/);

    // Step 2: Verify email input is visible
    await expect(loginPage.emailInput).toBeVisible();

    // Step 3: Verify password input is visible
    await expect(loginPage.passwordInput).toBeVisible();

    // Step 4: Verify Sign In button is visible
    await expect(loginPage.signInButton).toBeVisible();

    // Step 5: Fill in email
    await loginPage.emailInput.fill(EMAIL);
    await expect(loginPage.emailInput).toHaveValue(EMAIL);

    // Step 6: Fill in password
    await loginPage.passwordInput.fill(PASSWORD);

    // Step 7: Click Sign In
    await loginPage.signInButton.click();

    // Step 8: Wait for navigation after login
    await page.waitForLoadState('networkidle');

    // Step 9: Assert user is redirected away from login page (logged in)
    // The URL should change from the login page after successful authentication
    await page.waitForURL(url => !url.pathname.includes('signin') && !url.pathname.includes('login'), { timeout: 15000 });
    await page.waitForLoadState('networkidle');

    console.log(`✅ Login successful. Current URL: ${page.url()}`);

    // Save storage state for other tests to use
    await page.context().storageState({ path: 'playwright/.auth/user.json' });
  });

});
