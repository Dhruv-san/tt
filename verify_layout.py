import asyncio
from playwright.async_api import async_playwright
import subprocess
import time
import os

async def main():
    # Start dev server
    print("Starting dev server...")
    process = subprocess.Popen(["npm", "run", "dev", "--", "-p", "3006"],
                             stdout=subprocess.PIPE, stderr=subprocess.STDOUT)

    # Wait for server to be ready
    time.sleep(15)

    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={'width': 1280, 'height': 800})

        try:
            print("Checking Homepage...")
            await page.goto('http://localhost:3006', timeout=60000)
            await page.wait_for_load_state('networkidle')
            await page.screenshot(path='homepage_check.png', full_page=True)

            print("Checking Subjects...")
            await page.goto('http://localhost:3006/subjects', timeout=60000)
            await page.wait_for_load_state('networkidle')
            await page.screenshot(path='subjects_check.png', full_page=True)

            print("Checking PYQs...")
            await page.goto('http://localhost:3006/pyqs', timeout=60000)
            await page.wait_for_load_state('networkidle')
            await page.screenshot(path='pyqs_check.png', full_page=True)

            print("Screenshots captured.")
        except Exception as e:
            print(f"Error during verification: {e}")
        finally:
            process.terminate()
            await browser.close()

if __name__ == '__main__':
    asyncio.run(main())
