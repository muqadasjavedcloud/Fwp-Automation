// Page Object Model — Add People (modal dialog)
// URL: https://fwp.daticsai.com/admin/people

class AddPeoplePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Navigation trigger
    this.addNewPersonButton = page.locator('button:has-text("Add New Person")').first();

    // Modal form fields (scoped inside dialog)
    this.dialog         = page.locator('[role="dialog"]');
    this.firstNameInput = page.locator('[role="dialog"] #firstName');
    this.lastNameInput  = page.locator('[role="dialog"] #lastName');
    this.emailInput     = page.locator('[role="dialog"] #email');
    this.jobTitleInput  = page.locator('[role="dialog"] #jobTitle');
    this.fundButton     = page.locator('[role="dialog"] button:has-text("Select fund")');

    // Submit / Cancel
    this.createPersonButton = page.locator('[role="dialog"] button:has-text("Create Person")');
    this.cancelButton       = page.locator('[role="dialog"] button:has-text("Cancel")');
  }

  /** Navigate to People page */
  async navigateToPeople() {
    await this.page.locator('a[href="/admin/people"]').first().click();
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(500);
  }

  /** Open the Add New Person modal */
  async openAddPersonModal() {
    await this.addNewPersonButton.click();
    await this.dialog.waitFor({ state: 'visible' });
    await this.page.waitForTimeout(400);
  }

  async selectFund(fundName) {
    await this.fundButton.click();
    await this.page.waitForTimeout(600);
    // The dropdown options render inside a max-h-[200px] container. Click the first matching or available option.
    const options = this.page.locator('div[class*="max-h-[200px]"] > div');
    if (fundName) {
      await options.filter({ hasText: new RegExp(fundName, 'i') }).first().click();
    } else {
      await options.first().click();
    }
    await this.page.waitForTimeout(300);
  }

  /** Fill all mandatory fields */
  async fillForm({ firstName, lastName, email, jobTitle, fund }) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.emailInput.fill(email);
    await this.jobTitleInput.fill(jobTitle);
    await this.selectFund(fund);
  }

  /** Click Create Person */
  async submit() {
    await this.createPersonButton.click();
    await this.page.waitForLoadState('networkidle');
  }
}

module.exports = { AddPeoplePage };
