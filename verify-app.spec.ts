import { test, expect } from '@playwright/test';

test('homepage loads correctly', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await expect(page.locator('text=MASTER YOUR EXAMS WITH INTELLIGENCE')).toBeVisible();
  await page.screenshot({ path: 'homepage.png' });
});

test('login page loads correctly', async ({ page }) => {
  await page.goto('http://localhost:3000/login');
  // CardTitle uses a div now
  await expect(page.locator('div[data-slot="card-title"]:has-text("Login")')).toBeVisible();
  await page.screenshot({ path: 'login-page.png' });
});
