import asyncio
from playwright.async_api import async_playwright
import os

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        # Desktop viewport
        context = await browser.new_context(viewport={'width': 1280, 'height': 800})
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

        print("Clicking Start Examination...")
        start_btn = page.get_by_role("link", name="Start Examination")
        await start_btn.wait_for(state="visible")
        await start_btn.click()

        print("Waiting for Start page...")
        await page.wait_for_url("**/start", timeout=20000)
        await page.wait_for_load_state("networkidle")
        await asyncio.sleep(2)

        # Select an answer
        print("Selecting an answer...")
        options = page.locator('label[for^="q-"]')
        await options.nth(1).wait_for(state="visible")
        await options.nth(1).click()

        # Submit test (on desktop it's in the sidebar)
        print("Submitting test...")
        # The button text is "Submit" with an icon
        submit_btn = page.locator('aside button:has-text("Submit")')
        await submit_btn.wait_for(state="visible")
        await submit_btn.click()

        # Confirm auth modal
        print("Checking for auth modal...")
        await asyncio.sleep(2)
        await page.screenshot(path="/home/jules/verification/auth_modal_desktop.png")

        auth_modal = page.locator('text=Sign in to save your results')
        if await auth_modal.is_visible():
            print("SUCCESS: Auth modal appeared as expected for guest flow.")
        else:
            print("FAILURE: Auth modal did NOT appear. Check screenshot.")

        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
