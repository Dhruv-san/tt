import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 375, height: 812 } }); // iPhone 12/13 Mini

test('Mobile Navbar and Test Interface verification', async ({ page }) => {
  // 1. Navbar Mobile Menu
  await page.goto('http://localhost:3000');
  const menuButton = page.getByTestId('mobile-menu-toggle');
  await expect(menuButton).toBeVisible();
  await menuButton.click();

  // Mobile menu should be visible
  await expect(page.getByText('Premium Exam Vault')).toBeVisible();
  await page.screenshot({ path: 'test-results/mobile-navbar-menu.png' });

  // Close menu
  await page.getByRole('button').filter({ hasText: /^$/ }).nth(1).click(); // Close button inside menu
});
