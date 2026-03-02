import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        context = await browser.new_context()
        page = await context.new_page()

        # We need to be logged in as admin
        print("Logging in as admin...")
        await page.goto("http://localhost:3000/login")
        await page.fill("input[name='email']", "admin@test.com")
        await page.fill("input[name='password']", "admin123")
        await page.click("button[type='submit']")
        await page.wait_for_timeout(2000)

        print("Navigating to http://localhost:3000/admin/tests/new...")
        await page.goto("http://localhost:3000/admin/tests/new", wait_until="networkidle")

        # Select Subject Practice
        await page.click("text=Mock Test") # Click the SelectTrigger
        await page.click("text=Subject Practice")
        print("Selected Subject Practice.")
        await page.wait_for_timeout(1000)

        # Open Subject dropdown
        await page.click("text=Choose Subject")
        await page.wait_for_timeout(1000)

        # Check if 'Mathematics' and 'English' are there
        is_math_visible = await page.get_by_role("option", name="Mathematics").is_visible()
        is_english_visible = await page.get_by_role("option", name="English").is_visible()

        if is_math_visible:
            print("SUCCESS: 'Mathematics' is visible in the dropdown.")
        else:
            print("FAILURE: 'Mathematics' NOT found in dropdown.")

        if is_english_visible:
            print("SUCCESS: 'English' is visible in the dropdown.")
        else:
            print("FAILURE: 'English' NOT found in dropdown.")

        await page.screenshot(path="/home/jules/verification/admin_test_dropdown.png")
        await browser.close()

asyncio.run(run())
