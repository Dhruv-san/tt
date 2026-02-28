import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        # Emulate iPhone 12
        device = p.devices['iPhone 12']
        context = await browser.new_context(**device)
        page = await context.new_page()

        print("Navigating to http://localhost:3000...")
        try:
            # Use 'load' instead of 'networkidle'
            await page.goto("http://localhost:3000", wait_until="load", timeout=15000)
            print("Page loaded.")
        except Exception as e:
            print(f"Navigation failed: {e}")
            await browser.close()
            return

        # Explicitly check for the toggle button using multiple locators
        toggle = page.get_by_test_id("mobile-menu-toggle")
        if not await toggle.is_visible():
             # fallback to aria-label
             toggle = page.get_by_role("button", name="Toggle menu")

        if await toggle.is_visible():
            print("Mobile menu toggle button is visible.")
            await toggle.click()
            print("Clicked mobile menu toggle.")

            # Wait for transition (300ms + buffer)
            await page.wait_for_timeout(1000)

            # Look for "Tests" or "GET STARTED" inside the menu
            tests_link = page.get_by_role("link", name="Tests", exact=True)
            # The label in the code is "Tests" but it is displayed with text-sm inside a span
            # We can use text content

            is_tests_visible = await tests_link.is_visible()

            if is_tests_visible:
                print("SUCCESS: 'Tests' link is visible in mobile menu.")
            else:
                # Try finding by text
                is_tests_visible = await page.get_by_text("Tests").is_visible()
                if is_tests_visible:
                    print("SUCCESS: 'Tests' text found in mobile menu.")
                else:
                    print("FAILURE: 'Tests' link NOT visible.")

            await page.screenshot(path="/home/jules/verification/mobile_menu_open_v4.png")
            print("Saved screenshot to /home/jules/verification/mobile_menu_open_v4.png")
        else:
            print("FAILURE: Mobile menu toggle button NOT found.")
            await page.screenshot(path="/home/jules/verification/mobile_menu_failed_v4.png")

        await browser.close()

asyncio.run(run())
