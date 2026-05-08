import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 1280, height: 800 } });

test('Comprehensive Platform Verification', async ({ page }) => {
  // Try with increased timeout and specific waiting
  const baseUrl = 'http://localhost:3002';

  // 1. Home Page
  console.log('Testing Home Page...');
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await expect(page.getByText(/SCORE.*VAULT/).first()).toBeVisible({ timeout: 20000 });
  await page.screenshot({ path: 'test-results/home-page.png' });

  // 2. Institute Signup Wizard
  console.log('Testing Signup Wizard...');
  await page.goto(`${baseUrl}/b2b/institute/signup`, { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Details').first()).toBeVisible({ timeout: 20000 });
  await page.screenshot({ path: 'test-results/signup-wizard.png' });

  // 3. Teacher Portal Shell
  console.log('Testing Teacher Portal...');
  await page.goto(`${baseUrl}/dashboard/teacher`, { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Teacher Portal')).toBeVisible({ timeout: 20000 });
  await page.screenshot({ path: 'test-results/teacher-portal.png' });

  // 4. Parent Portal Shell
  console.log('Testing Parent Portal...');
  await page.goto(`${baseUrl}/dashboard/parent`, { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Parent Portal')).toBeVisible({ timeout: 20000 });
  await page.screenshot({ path: 'test-results/parent-portal.png' });
});
