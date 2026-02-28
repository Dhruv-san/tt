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
            await page.goto("http://localhost:3000", wait_until="networkidle", timeout=10000)
        except Exception as e:
            print(f"Navigation failed: {e}")
            await browser.close()
            return

        # Check for the toggle button
        toggle = page.get_by_test_id("mobile-menu-toggle")
        if await toggle.is_visible():
            print("Mobile menu toggle button is visible.")
            await toggle.click()
            print("Clicked mobile menu toggle.")

            # Wait for transition (300ms + buffer)
            await page.wait_for_timeout(1000)

            # Look for "Tests" or "GET STARTED" inside the menu
            tests_link = page.get_by_role("link", name="Tests", exact=True)
            get_started = page.get_by_role("link", name="GET STARTED FOR FREE")

            is_tests_visible = await tests_link.is_visible()
            is_get_started_visible = await get_started.is_visible()

            if is_tests_visible:
                print("SUCCESS: 'Tests' link is visible in mobile menu.")
            else:
                print("FAILURE: 'Tests' link NOT visible.")

            if is_get_started_visible:
                print("SUCCESS: 'GET STARTED FOR FREE' button is visible in mobile menu.")
            else:
                print("FAILURE: 'GET STARTED FOR FREE' button NOT visible.")

            await page.screenshot(path="/home/jules/verification/mobile_menu_open_v3.png")
            print("Saved screenshot to /home/jules/verification/mobile_menu_open_v3.png")
        else:
            print("FAILURE: Mobile menu toggle button NOT found.")
            await page.screenshot(path="/home/jules/verification/mobile_menu_failed_v3.png")

        await browser.close()

asyncio.run(run())
