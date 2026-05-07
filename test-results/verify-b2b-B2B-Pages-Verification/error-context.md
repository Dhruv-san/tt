# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: verify-b2b.spec.ts >> B2B Pages Verification
- Location: verify-b2b.spec.ts:3:5

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Details')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByText('Details')

```

# Page snapshot

```yaml
- generic:
  - generic [active]:
    - generic [ref=e3]:
      - generic [ref=e4]:
        - generic [ref=e5]:
          - navigation [ref=e6]:
            - button "previous" [disabled] [ref=e7]:
              - img "previous" [ref=e8]
            - generic [ref=e10]:
              - generic [ref=e11]: 1/
              - text: "1"
            - button "next" [disabled] [ref=e12]:
              - img "next" [ref=e13]
          - img
        - generic [ref=e15]:
          - link "Next.js 15.5.15 (outdated) Webpack" [ref=e16] [cursor=pointer]:
            - /url: https://nextjs.org/docs/messages/version-staleness
            - img [ref=e17]
            - generic "An outdated version detected (latest is 16.2.4), upgrade is highly recommended!" [ref=e19]: Next.js 15.5.15 (outdated)
            - generic [ref=e20]: Webpack
          - img
      - dialog "Build Error" [ref=e22]:
        - generic [ref=e25]:
          - generic [ref=e26]:
            - generic [ref=e27]:
              - generic [ref=e29]: Build Error
              - generic [ref=e30]:
                - button "Copy Error Info" [ref=e31] [cursor=pointer]:
                  - img [ref=e32]
                - link "Go to related documentation" [ref=e34] [cursor=pointer]:
                  - /url: https://nextjs.org/docs/app/api-reference/directives/use-client
                  - img [ref=e35]
                - link "Learn more about enabling Node.js inspector for server code with Chrome DevTools" [ref=e37] [cursor=pointer]:
                  - /url: https://nextjs.org/docs/app/building-your-application/configuring/debugging#server-side-code
                  - img [ref=e38]
            - paragraph [ref=e47]: x The "use client" directive must be placed before other expressions. Move it to the top of the file to resolve this issue.
          - generic [ref=e49]:
            - generic [ref=e51]:
              - img [ref=e53]
              - generic [ref=e56]: ./src/components/layout/navbar.tsx
              - button "Open in editor" [ref=e57] [cursor=pointer]:
                - img [ref=e59]
            - generic [ref=e62]:
              - generic [ref=e63]: "Error:"
              - text: x
              - generic [ref=e64]: The "use client" directive must be placed before other expressions. Move it to the top of the file to resolve this issue. ,-[
              - text: /app/src/components/layout/navbar.tsx
              - generic [ref=e65]: :3:1]
              - text: "1"
              - generic [ref=e66]: "| import { useWhiteLabel } from \"./white-label-provider\";"
              - text: "2"
              - generic [ref=e67]: "| import Image from \"next/image\";"
              - text: "3"
              - generic [ref=e68]: "| \"use client\"; :"
              - text: ^^^^^^^^^^^^^ 4
              - generic [ref=e69]: "|"
              - text: "5"
              - generic [ref=e70]: "| import { useState, useEffect } from \"react\";"
              - text: "6"
              - generic [ref=e71]: "| import Link from \"next/link\"; `----"
              - text: x
              - generic [ref=e72]: "You're importing a component that needs `useState`. This React Hook only works in a Client Component. To fix, mark the file (or its parent) with the `\"use client\"` directive."
              - text: "| |"
              - generic [ref=e73]:
                - text: "Learn more:"
                - link "https://nextjs.org/docs/app/api-reference/directives/use-client" [ref=e74] [cursor=pointer]:
                  - /url: https://nextjs.org/docs/app/api-reference/directives/use-client
              - text: "|"
              - generic [ref=e75]: ",-["
              - text: /app/src/components/layout/navbar.tsx
              - generic [ref=e76]: :5:1]
              - text: "2"
              - generic [ref=e77]: "| import Image from \"next/image\";"
              - text: "3"
              - generic [ref=e78]: "| \"use client\";"
              - text: "4"
              - generic [ref=e79]: "|"
              - text: "5"
              - generic [ref=e80]: "| import { useState, useEffect } from \"react\"; :"
              - generic [ref=e81]: ^^^^^^^^
              - text: "6"
              - generic [ref=e82]: "| import Link from \"next/link\";"
              - text: "7"
              - generic [ref=e83]: "| import { useSession, signOut } from \"next-auth/react\";"
              - text: "8"
              - generic [ref=e84]: "| import { Button } from \"@/components/ui/button\"; `----"
              - text: x
              - generic [ref=e85]: "You're importing a component that needs `useEffect`. This React Hook only works in a Client Component. To fix, mark the file (or its parent) with the `\"use client\"` directive."
              - text: "| |"
              - generic [ref=e86]:
                - text: "Learn more:"
                - link "https://nextjs.org/docs/app/api-reference/directives/use-client" [ref=e87] [cursor=pointer]:
                  - /url: https://nextjs.org/docs/app/api-reference/directives/use-client
              - text: "|"
              - generic [ref=e88]: ",-["
              - text: /app/src/components/layout/navbar.tsx
              - generic [ref=e89]: :5:1]
              - text: "2"
              - generic [ref=e90]: "| import Image from \"next/image\";"
              - text: "3"
              - generic [ref=e91]: "| \"use client\";"
              - text: "4"
              - generic [ref=e92]: "|"
              - text: "5"
              - generic [ref=e93]: "| import { useState, useEffect } from \"react\"; :"
              - generic [ref=e94]: ^^^^^^^^^
              - text: "6"
              - generic [ref=e95]: "| import Link from \"next/link\";"
              - text: "7"
              - generic [ref=e96]: "| import { useSession, signOut } from \"next-auth/react\";"
              - text: "8"
              - generic [ref=e97]: "| import { Button } from \"@/components/ui/button\"; `----"
        - generic [ref=e98]:
          - generic [ref=e99]: "1"
          - generic [ref=e100]: "2"
    - generic [ref=e105] [cursor=pointer]:
      - button "Open Next.js Dev Tools" [ref=e106]:
        - img [ref=e107]
      - button "Open issues overlay" [ref=e111]:
        - generic [ref=e112]:
          - generic [ref=e113]: "0"
          - generic [ref=e114]: "1"
        - generic [ref=e115]: Issue
  - alert [ref=e116]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  |
  3  | test('B2B Pages Verification', async ({ page }) => {
  4  |   // 1. Institute Signup Page
  5  |   await page.goto('http://localhost:3000/b2b/institute/signup');
> 6  |   await expect(page.getByText('Details')).toBeVisible({ timeout: 15000 });
     |                                           ^ Error: expect(locator).toBeVisible() failed
  7  |   await page.screenshot({ path: 'test-results/institute-signup.png' });
  8  |
  9  |   // 2. Teacher Portal
  10 |   await page.goto('http://localhost:3000/dashboard/teacher');
  11 |   await expect(page.getByText('Teacher Portal')).toBeVisible({ timeout: 15000 });
  12 |   await page.screenshot({ path: 'test-results/teacher-portal.png' });
  13 |
  14 |   // 3. Parent Portal
  15 |   await page.goto('http://localhost:3000/dashboard/parent');
  16 |   await expect(page.getByText('Parent Portal')).toBeVisible({ timeout: 15000 });
  17 |   await page.screenshot({ path: 'test-results/parent-portal.png' });
  18 | });
  19 |
```