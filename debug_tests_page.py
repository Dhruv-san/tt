import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        await page.goto("http://localhost:3000/tests/all")
        await page.wait_for_load_state("networkidle")
        await page.screenshot(path="/home/jules/verification/debug_tests_all.png")
        print("Captured debug_tests_all.png")
        # Print some text content to see what's available
        content = await page.inner_text("body")
        print("Page text snippet:", content[:500])
        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
