import { test, expect } from '@playwright/test';

test('B2B Pages Verification', async ({ page }) => {
  // 1. Institute Signup Page
  await page.goto('http://localhost:3002/b2b/institute/signup');
  // Use first() to avoid strict mode violation if text appears multiple times
  await expect(page.getByText('Details').first()).toBeVisible({ timeout: 15000 });
  await page.screenshot({ path: 'test-results/institute-signup.png' });

  // 2. Teacher Portal
  await page.goto('http://localhost:3002/dashboard/teacher');
  await expect(page.getByText('Teacher Portal')).toBeVisible({ timeout: 15000 });
  await page.screenshot({ path: 'test-results/teacher-portal.png' });

  // 3. Parent Portal
  await page.goto('http://localhost:3002/dashboard/parent');
  await expect(page.getByText('Parent Portal')).toBeVisible({ timeout: 15000 });
  await page.screenshot({ path: 'test-results/parent-portal.png' });
});
