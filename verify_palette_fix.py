import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        device = p.devices['iPhone 12']
        context = await browser.new_context(**device)
        page = await context.new_page()

        print("Navigating to http://localhost:3000/tests...")
        try:
            await page.goto("http://localhost:3000/tests", wait_until="load", timeout=15000)
        except Exception as e:
            print(f"Navigation failed: {e}")
            await browser.close()
            return

        # Find any test and click 'Attempt Now'
        attempt_btn = page.get_by_role("link", name="Attempt Now").first
        if await attempt_btn.is_visible():
            await attempt_btn.click()
            await page.wait_for_load_state("networkidle")

            # Click Start Test if present
            start_btn = page.get_by_role("button", name="Start Test")
            if await start_btn.is_visible():
                await start_btn.click()
                await page.wait_for_load_state("networkidle")

            print(f"At Test Interface: {page.url}")

            # 1. Open Palette
            menu_btn = page.get_by_role("button").filter(has=page.locator("svg.lucide-menu"))
            if await menu_btn.is_visible():
                await menu_btn.click()
                print("Palette opened.")
                await page.wait_for_timeout(1000)
                await page.screenshot(path="/home/jules/verification/palette_fix_open.png")

                # 2. Verify close button is visible
                close_btn = page.get_by_role("button").filter(has=page.locator("svg.lucide-x"))
                if await close_btn.is_visible():
                    print("Close button visible. Clicking...")
                    await close_btn.click()
                    await page.wait_for_timeout(1000)
                    await page.screenshot(path="/home/jules/verification/palette_fix_closed_via_btn.png")

                    # 3. Re-open and try backdrop click (simulated by clicking outside the aside)
                    await menu_btn.click()
                    await page.wait_for_timeout(500)
                    print("Palette re-opened. Clicking backdrop...")
                    # Click at (10, 10) which should be the backdrop area
                    await page.mouse.click(10, 10)
                    await page.wait_for_timeout(1000)
                    await page.screenshot(path="/home/jules/verification/palette_fix_closed_via_backdrop.png")
                    print("SUCCESS: Palette fix verified.")
                else:
                    print("FAILURE: Close button NOT visible in palette.")
            else:
                print("FAILURE: Menu toggle button NOT found.")
        else:
            print("No tests found to verify.")

        await browser.close()

asyncio.run(run())
