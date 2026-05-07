import { test, expect } from '@playwright/test';

test('B2B Pages Verification', async ({ page }) => {
  // 1. Institute Signup Page
  await page.goto('http://localhost:3000/b2b/institute/signup');
  await expect(page.getByText('Details')).toBeVisible({ timeout: 15000 });
  await page.screenshot({ path: 'test-results/institute-signup.png' });

  // 2. Teacher Portal
  await page.goto('http://localhost:3000/dashboard/teacher');
  await expect(page.getByText('Teacher Portal')).toBeVisible({ timeout: 15000 });
  await page.screenshot({ path: 'test-results/teacher-portal.png' });

  // 3. Parent Portal
  await page.goto('http://localhost:3000/dashboard/parent');
  await expect(page.getByText('Parent Portal')).toBeVisible({ timeout: 15000 });
  await page.screenshot({ path: 'test-results/parent-portal.png' });
});
