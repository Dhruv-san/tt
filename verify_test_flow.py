import asyncio
from playwright.async_api import async_playwright
import os

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        context = await browser.new_context(viewport={'width': 390, 'height': 844})
        page = await context.new_page()

        print("Navigating to /tests...")
        await page.goto("http://localhost:3000/tests")
        await page.wait_for_load_state("networkidle")

        print("Selecting SSC category...")
        await page.click('a[href="/tests/SSC"]')
        await page.wait_for_load_state("networkidle")

        print("Selecting a test...")
        take_test_btn = page.locator('main a:has-text("Take Test")').first
        await take_test_btn.wait_for(state="visible", timeout=10000)
        await take_test_btn.click()

        print("Waiting for Details page...")
        await page.wait_for_selector('text=Start Examination', timeout=10000)

        print("Clicking Start Examination...")
        start_btn = page.get_by_role("link", name="Start Examination")
        await start_btn.click()

        print("Waiting for Start page navigation...")
        # Use a regex to match the start page URL
        await page.wait_for_url("**/start", timeout=20000)
        await page.wait_for_load_state("networkidle")
        await asyncio.sleep(2) # Give it a bit more time for React hydration

        await page.screenshot(path="/home/jules/verification/test_interface_actual.png")
        print("Captured actual test interface screenshot.")

        # Find radio buttons
        print("Selecting an answer...")
        # In TestInterface, options are Labels with RadioGroupItems inside
        # Let's try to click the label text or the item itself
        options = page.locator('label[for^="q-"]')
        count = await options.count()
        print(f"Found {count} options.")
        if count > 0:
            await options.nth(1).click()
            print("Clicked option 2.")
        else:
            print("No options found! Check screenshot.")
            await page.screenshot(path="/home/jules/verification/test_interface_error.png")
            await browser.close()
            return

        # Save & Next
        print("Clicking Next...")
        # The mobile button is in a div inside CardFooter.
        # In the code: <Button size="sm" className="... text-white bg-primary ...">Next <ChevronRight ... /></Button>
        next_btn = page.locator('button:has-text("Next")').first
        await next_btn.click()
        await asyncio.sleep(1)

        # Open palette to check progress bar
        print("Opening palette...")
        palette_toggle = page.locator('button[data-testid="palette-toggle"]')
        await palette_toggle.click()
        await asyncio.sleep(1)

        # Verify progress bar is visible and has > 0%
        progress_text = await page.locator('aside span:has-text("%")').inner_text()
        print(f"Progress: {progress_text}")

        await page.screenshot(path="/home/jules/verification/palette_progress_v2.png")

        # Close palette
        await page.locator('button[data-testid="palette-close-button"]').click()

        # Submit test
        print("Submitting test...")
        # There are two submit buttons (mobile and desktop).
        # Mobile is in the footer list. Desktop is in the aside.
        # Let's use the one in the aside if possible, or just the last one.
        submit_btn = page.locator('button:has-text("Submit")').last
        await submit_btn.click()

        # Confirm
        print("Checking for auth modal...")
        await asyncio.sleep(2)
        await page.screenshot(path="/home/jules/verification/auth_modal_check.png")

        auth_modal = page.locator('text=Sign in to save your results')
        if await auth_modal.is_visible():
            print("Auth modal appeared as expected for guest flow.")
        else:
            print("Auth modal did NOT appear. Check screenshot.")

        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
