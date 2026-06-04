// Page Object Model for the Login page
// URL: https://fwp.daticsai.com

class LoginPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Locators — update selectors if the app uses different attributes
    this.emailInput    = page.locator('input[type="email"], input[name="email"], input[placeholder*="email" i]').first();
    this.passwordInput = page.locator('input[type="password"]').first();
    this.signInButton  = page.locator('button[type="submit"], button:has-text("Sign In"), button:has-text("Login")').first();
  }

  /**
   * Navigate to the login page
   */
  async goto() {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Fill in credentials and click Sign In
   * @param {string} email
   * @param {string} password
   */
  async login(email, password) {
    // Wait for the page to stabilize:
    // Either the URL becomes a non-login URL (e.g. includes '/admin' or doesn't include 'signin'),
    // OR the sign in button is visible and enabled (meaning we need to log in).
    try {
      await this.page.waitForFunction(() => {
        const button = document.querySelector('button[type="submit"], button:has-text("Sign In"), button:has-text("Login")') 
          || document.querySelector('button[type="submit"]')
          || document.querySelector('button');
        const isLoginPage = window.location.pathname.includes('signin') || window.location.pathname.includes('login');
        
        // If we are no longer on the signin/login page, we are logged in.
        if (!isLoginPage) return true;
        
        // If the button is visible, enabled, and doesn't say "Signing in...", we need to login.
        if (button) {
          const isEnabled = !button.disabled;
          const text = button.innerText || '';
          const isNotSigningIn = !text.toLowerCase().includes('signing');
          if (isEnabled && isNotSigningIn) {
            return true;
          }
        }
        return false;
      }, null, { timeout: 5000 });
    } catch (e) {
      // Timeout means it didn't meet the conditions (e.g. still shows signing in/redirecting), but let's check.
    }

    // Now check if we are still on the login page
    const url = this.page.url();
    const isLoginPage = url.includes('signin') || url.includes('login') || url.endsWith('.com/');
    
    // Also check if the submit button is enabled/visible
    const isButtonEnabled = await this.signInButton.isEnabled().catch(() => false);
    const buttonText = await this.signInButton.innerText().catch(() => '');

    if (!isLoginPage || !isButtonEnabled || buttonText.toLowerCase().includes('signing')) {
      console.log(`Already logged in or redirecting (URL: ${url}, Button enabled: ${isButtonEnabled}, Text: ${buttonText}). Skipping login.`);
      
      // Wait for the redirect to complete
      await this.page.waitForURL(url => !url.pathname.includes('signin') && !url.pathname.includes('login'), { timeout: 15000 });
      return;
    }

    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
    await this.page.waitForURL(url => !url.pathname.includes('signin') && !url.pathname.includes('login'), { timeout: 15000 });
  }
}

module.exports = { LoginPage };
