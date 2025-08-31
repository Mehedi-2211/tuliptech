// Automated login test using Playwright
// To run: Install Playwright with `npm install playwright` and execute with `node login.js`

const { chromium } = require('playwright');

(async () => {
  try {
    const browser = await chromium.launch({ headless: false }); // Set headless: true for no UI
    const page = await browser.newPage();

  // Step 1: Navigate to login page
    console.log('Navigating to login page...');
    await page.goto('https://app-dev.empathika.com/app/medication/auth/login');

    // Step 2: Wait for email input and fill in credentials
    // Wait for the label text to appear
    console.log('Waiting for Email Address label...');
    await page.waitForSelector('text=Email Address', { timeout: 60000 });
    // Use the first and second input fields for email and password
    const inputs = await page.$$('input');
    if (inputs.length < 2) {
      throw new Error('Could not find both email and password input fields.');
    }
    console.log('Filling email and password fields...');
    await inputs[0].fill('zalam+org@tulip-tech.com');
    await inputs[1].fill('Bangladesh1#');

  // Step 3: Submit login form
    console.log('Submitting login form...');
    await page.click('button[type="submit"]');

  // Step 4: Assert redirection to dashboard
    console.log('Waiting for dashboard redirection...');
    try {
      await page.waitForURL('**/medication/', { timeout: 30000 });
      if (page.url().includes('/medication/')) {
        console.log('✅ Login successful, redirected to dashboard.');
      } else {
        console.log('❌ Login failed or not redirected to dashboard.');
        console.log('Current URL:', page.url());
      }
    } catch (err) {
      console.log('❌ Timeout waiting for dashboard redirection.');
      console.log('Current URL:', page.url());
    }

    await browser.close();
  } catch (err) {
    console.error('Error during login automation:', err);
  }
})();
