import { test, expect } from '@playwright/test';

test('Home page and Signup page render', async ({ page }) => {
  await page.goto('http://localhost:3000', { timeout: 30000 });
  await expect(page).toHaveTitle(/SCOREVAULT/);

  await page.goto('http://localhost:3000/b2b/institute/signup', { timeout: 30000 });
  await expect(page.getByText(/Institute Name/i).first()).toBeVisible();
});
