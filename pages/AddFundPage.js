// Page Object Model — Add Fund (6-step form)
// URL: https://fwp.daticsai.com/admin/funds/add?new=true

class AddFundPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // ── Navigation ──────────────────────────────────────────
    this.addNewFundButton = page.locator('button:has-text("Add New Fund"), a:has-text("Add New Fund")').first();
    this.nextButton       = page.locator('button:has-text("Next")');
    this.submitButton     = page.locator('button:has-text("Submit Fund")');

    // ── STEP 1 — Fund Details ────────────────────────────────
    this.fundNameInput    = page.locator('#fundName');

    // ── STEP 2 — Investment Details ──────────────────────────
    this.mainContactName  = page.locator('#mainContactName');
    this.assetClassCombo  = page.locator('[role="combobox"]:has-text("Select asset class")');
    this.managementFees   = page.locator('#managementFees');
    this.strategyDesc     = page.locator('#strategyDescription');
    this.impactDesc       = page.locator('#impactDescription');

    // ── STEP 3 — Fund/Deal Terms ─────────────────────────────
    this.strategyAum       = page.locator('#strategyAum');
    this.investmentMinimum = page.locator('#investmentMinimum');
    this.incentiveFee      = page.locator('#incentiveFeeCarriedInterest');
    this.geoFocusCombo     = page.locator('[role="combobox"]:has-text("Select geographic focus")');

    // ── STEP 4 — Sustainability / Impact ─────────────────────
    this.primaryThemeCombo   = page.locator('[role="combobox"]:has-text("Select primary impact theme")');
    this.secondaryThemeBtn   = page.locator('button[aria-haspopup="dialog"]:has-text("Select secondary theme(s)")');
    this.sdgBtn              = page.locator('button[aria-haspopup="dialog"]:has-text("Select SDG(s)")');
    this.womenSeniorInvest   = page.locator('#womenSeniorInvestPct');
    this.raciallyDiverse     = page.locator('#diverseSeniorInvestPct');

    // ── STEP 5 — Assign User ─────────────────────────────────
    this.userFirstName = page.locator('#userFirstName');
    this.userEmail     = page.locator('#userEmail');
  }

  // ────────────────────────────────────────────────────────────
  // Helpers
  // ────────────────────────────────────────────────────────────

  /**
   * Select an option from a Radix combobox by visible text
   * @param {import('@playwright/test').Locator} comboLocator
   * @param {string} optionText
   */
  async selectComboOption(comboLocator, optionText) {
    await comboLocator.click();
    await this.page.waitForSelector('[role="option"]', { state: 'visible' });
    await this.page.locator(`[role="option"]:has-text("${optionText}")`).first().click();
    await this.page.waitForTimeout(300);
  }

  /**
   * Click the Next button and wait for the next step to load
   */
  async clickNext() {
    await this.nextButton.click();
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(500);
  }

  // ────────────────────────────────────────────────────────────
  // Step methods
  // ────────────────────────────────────────────────────────────

  /** Navigate to Funds → Fund Onboarding → Add New Fund */
  async navigateToAddFund() {
    await this.page.locator('a[href*="/admin/funds"], nav a:has-text("Funds")').first().click();
    await this.page.waitForLoadState('networkidle');
    await this.addNewFundButton.click();
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(500);
  }

  /** STEP 1 — Fund Details */
  async fillStep1({ fundName }) {
    await this.fundNameInput.fill(fundName);
  }

  /** STEP 2 — Investment Details */
  async fillStep2({ mainContactName, assetClass, managementFees, strategyDescription, impactDescription }) {
    await this.mainContactName.fill(mainContactName);
    await this.selectComboOption(this.assetClassCombo, assetClass);
    await this.managementFees.fill(managementFees);
    await this.strategyDesc.fill(strategyDescription);
    await this.impactDesc.fill(impactDescription);
  }

  /** STEP 3 — Fund/Deal Terms */
  async fillStep3({ strategyAum, investmentMinimum, incentiveFee, geographicFocus }) {
    await this.strategyAum.fill(strategyAum);
    await this.investmentMinimum.fill(investmentMinimum);
    await this.incentiveFee.fill(incentiveFee);
    await this.selectComboOption(this.geoFocusCombo, geographicFocus);
  }

  /** STEP 4 — Sustainability / Impact */
  async fillStep4({ primaryTheme, secondaryTheme, sdg, womenSeniorInvest, raciallyDiverse }) {
    // 1. Primary Impact Theme (Radix combobox)
    await this.selectComboOption(this.primaryThemeCombo, primaryTheme);
    await this.page.waitForTimeout(600); // wait for secondary to unlock

    // 2. Secondary Impact Theme (cmdk dialog)
    await this.secondaryThemeBtn.click();
    await this.page.waitForSelector('[cmdk-item]', { state: 'visible' });
    await this.page.locator(`[cmdk-item]:has-text("${secondaryTheme}")`).first().click();
    await this.page.keyboard.press('Escape');
    await this.page.waitForTimeout(300);

    // 3. SDG (image-grid dialog) — items have text "SDG N\nTitle"
    await this.sdgBtn.click();
    await this.page.waitForSelector('.cursor-pointer', { state: 'visible' });
    // Use partial text match — sdg param is e.g. "No Poverty"
    await this.page.locator('.cursor-pointer').filter({ hasText: new RegExp(sdg, 'i') }).first().click();
    await this.page.keyboard.press('Escape');
    await this.page.waitForTimeout(300);

    // 4. Numeric diversity fields
    await this.womenSeniorInvest.fill(womenSeniorInvest);
    await this.raciallyDiverse.fill(raciallyDiverse);
  }

  /** STEP 5 — Assign User */
  async fillStep5({ firstName, email }) {
    await this.userFirstName.fill(firstName);
    await this.userEmail.fill(email);
  }

  /** STEP 6 — Submit */
  async submitFund() {
    await this.submitButton.click();
    await this.page.waitForLoadState('networkidle');
  }
}

module.exports = { AddFundPage };
