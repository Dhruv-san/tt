import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });
  try {
    await page.goto('http://localhost:3007', { waitUntil: 'networkidle' });
    await page.screenshot({ path: 'desktop_check_v4.png', fullPage: true });
    console.log('Desktop screenshot saved');
  } catch (e) {
    console.error(e);
  }
  await browser.close();
})();
