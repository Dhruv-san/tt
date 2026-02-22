import { test, expect } from '@playwright/test';

test('verify core pages', async ({ page }) => {
  // Check Category Detail (SSC)
  await page.goto('http://localhost:3000/tests/ssc');
  await page.waitForSelector('text=SSC CGL', { timeout: 5000 });
  await page.screenshot({ path: 'verify_ssc_detail.png', fullPage: true });

  // Check Dashboard
  await page.goto('http://localhost:3000/dashboard');
  await page.waitForSelector('text=Learning Progress', { timeout: 5000 });
  await page.screenshot({ path: 'verify_dashboard.png', fullPage: true });

  // Check Leaderboard
  await page.goto('http://localhost:3000/leaderboard');
  await page.waitForSelector('text=Global Leaderboard', { timeout: 5000 });
  await page.screenshot({ path: 'verify_leaderboard.png', fullPage: true });

  // Check Admin
  await page.goto('http://localhost:3000/admin');
  await page.waitForSelector('text=Admin Dashboard', { timeout: 5000 });
  await page.screenshot({ path: 'verify_admin.png', fullPage: true });
});
