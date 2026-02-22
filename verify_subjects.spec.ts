import { test, expect } from '@playwright/test';

test('verify subjects page', async ({ page }) => {
  await page.goto('http://localhost:3000/subjects');
  await page.waitForSelector('text=Subject Vault', { timeout: 10000 });
  await page.screenshot({ path: 'subjects_updated.png', fullPage: true });
});
