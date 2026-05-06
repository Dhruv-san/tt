import { test, expect } from '@playwright/test';

test('verify landing page loads', async ({ page }) => {
  await page.goto('https://tt-crju.onrender.com');
  await expect(page.getByText(/SCOREVAULT/i)).toBeVisible();
});

test('verify dashboard access requires login', async ({ page }) => {
  await page.goto('https://tt-crju.onrender.com/dashboard');
  await expect(page).toHaveURL(/.*login/);
});

test('verify api db-check is healthy', async ({ page }) => {
  const response = await page.request.get('https://tt-crju.onrender.com/api/db-check');
  expect(response.ok()).toBeTruthy();
  const data = await response.json();
  expect(data.status).toBe('CONNECTED');
});
