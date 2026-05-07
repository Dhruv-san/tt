# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: verify-b2b.spec.ts >> B2B Pages Verification
- Location: verify-b2b.spec.ts:3:5

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.goto: net::ERR_ABORTED; maybe frame was detached?
Call log:
  - navigating to "http://localhost:3002/b2b/institute/signup", waiting until "load"

```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  |
  3  | test('B2B Pages Verification', async ({ page }) => {
  4  |   // 1. Institute Signup Page
> 5  |   await page.goto('http://localhost:3002/b2b/institute/signup');
     |              ^ Error: page.goto: net::ERR_ABORTED; maybe frame was detached?
  6  |   // Use first() to avoid strict mode violation if text appears multiple times
  7  |   await expect(page.getByText('Details').first()).toBeVisible({ timeout: 15000 });
  8  |   await page.screenshot({ path: 'test-results/institute-signup.png' });
  9  |
  10 |   // 2. Teacher Portal
  11 |   await page.goto('http://localhost:3002/dashboard/teacher');
  12 |   await expect(page.getByText('Teacher Portal')).toBeVisible({ timeout: 15000 });
  13 |   await page.screenshot({ path: 'test-results/teacher-portal.png' });
  14 |
  15 |   // 3. Parent Portal
  16 |   await page.goto('http://localhost:3002/dashboard/parent');
  17 |   await expect(page.getByText('Parent Portal')).toBeVisible({ timeout: 15000 });
  18 |   await page.screenshot({ path: 'test-results/parent-portal.png' });
  19 | });
  20 |
```