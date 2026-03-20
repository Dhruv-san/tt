import { test, expect } from '@playwright/test';

test('homepage visual check', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/SCOREVAULT/);
  await page.screenshot({ path: 'homepage.png', fullPage: true });
});

test('navbar visual check', async ({ page }) => {
  await page.goto('/');
  const navbar = page.locator('nav');
  await expect(navbar).toBeVisible();
  await navbar.screenshot({ path: 'navbar.png' });
});
