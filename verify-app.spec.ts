import { test, expect } from '@playwright/test';

test('homepage loads correctly', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await expect(page.locator('text=MASTER YOUR EXAMS WITH INTELLIGENCE')).toBeVisible();
});

test('login page elements are present', async ({ page }) => {
  await page.goto('http://localhost:3000/login');
  await expect(page.locator('div[data-slot="card-title"]:has-text("Login")')).toBeVisible();
  await expect(page.locator('label:has-text("Email")')).toBeVisible();
  await expect(page.locator('label:has-text("Password")')).toBeVisible();
});

test('diagnostic route returns status', async ({ page }) => {
  const response = await page.goto('http://localhost:3000/api/db-check');
  const body = await response?.json();
  expect(body).toHaveProperty('status');
});
