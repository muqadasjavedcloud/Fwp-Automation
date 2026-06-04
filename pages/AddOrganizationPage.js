// Page Object Model — Add Organization
// URL: https://fwp.daticsai.com/admin/organizations/add?new=true

class AddOrganizationPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Navigation — org page has tab buttons "Funds" / "Organizations"; Add button is "Add Organization"
    this.addNewOrgButton = page.locator('button:has-text("Add Organization")').first();

    // Form fields
    this.orgNameInput  = page.locator('#name');
    this.domainInput   = page.locator('#domain');
    this.stateInput    = page.locator('#state');
    this.countryInput  = page.locator('#country');

    // Submit
    this.submitButton  = page.locator('button:has-text("Submit Organization")');
  }

  /** Navigate to Organizations page and click Add Organization */
  async navigateToAddOrganization() {
    await this.page.goto('/admin/organizations');
    await this.addNewOrgButton.waitFor({ state: 'visible', timeout: 15000 });
    await this.addNewOrgButton.click();
    await this.page.waitForTimeout(1000);
  }

  /** Fill all mandatory fields */
  async fillForm({ orgName, domain, state, country }) {
    await this.orgNameInput.fill(orgName);
    await this.domainInput.fill(domain);
    await this.stateInput.fill(state);
    await this.countryInput.fill(country);
  }

  /** Click Submit Organization */
  async submit() {
    await this.submitButton.click();
    await this.page.waitForTimeout(2000); // Wait for response or validation errors
  }
}

module.exports = { AddOrganizationPage };
