import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        await page.goto("http://localhost:3000/tests")
        await page.wait_for_load_state("networkidle")
        await page.click('a[href="/tests/SSC"]')
        await page.wait_for_load_state("networkidle")

        test_link = page.locator('a[href^="/tests/paper/"]')
        await test_link.first.wait_for(state="visible", timeout=10000)
        await test_link.first.click()
        await page.wait_for_load_state("networkidle")

        await page.screenshot(path="/home/jules/verification/debug_test_details.png")
        print("Captured debug_test_details.png")

        # Print inner text of the main section
        main_content = await page.inner_text("main")
        print("Main content text:", main_content[:500])

        # List all buttons
        buttons = await page.get_by_role("button").all()
        print(f"Found {len(buttons)} buttons.")
        for i, btn in enumerate(buttons):
            text = await btn.inner_text()
            print(f"Button {i}: {text}")

        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
