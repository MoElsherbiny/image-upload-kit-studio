import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const app = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const base = 'http://127.0.0.1:' + app.httpServer.address().port;
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  for (const width of [390, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 840 }, isMobile: width < 600, hasTouch: width < 600,
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    const editor = page.getByRole('region', { name: 'Animated code editor' });
    await editor.waitFor();
    await page.evaluate(() => document.fonts.ready);
    const thumbnails = page.getByRole('radiogroup', { name: 'Source image' }).locator('img');
    const sizes = await thumbnails.evaluateAll(async images => Promise.all(images.map(async image => {
      await image.decode();
      return new URL(image.currentSrc).pathname;
    })));
    assert.equal(sizes.length, 4);
    for (const src of sizes) assert.match(src, /-128w\.avif$/);

    const position = () => page.locator('#lab').evaluate(el => el.getBoundingClientRect().top + scrollY);
    const initial = await position();
    await editor.evaluate(el => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
    await page.waitForFunction(() => document.querySelector('.code-view code')?.textContent.length > 8);
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await page.waitForTimeout(300);
    const text = await editor.locator('code').textContent();
    await page.waitForTimeout(350);
    assert.equal(await editor.locator('code').textContent(), text, 'Typing should pause offscreen');
    await editor.evaluate(el => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
    await page.waitForFunction(previous => document.querySelector('.code-view code').textContent !== previous, text);
    await editor.getByRole('button', { name: 'Skip' }).click();
    await page.waitForFunction(() => {
      const colors = [...document.querySelectorAll('.code-view .line span')].map(span => span.style.color);
      return new Set(colors.filter(Boolean)).size > 1;
    });
    const drift = Math.abs(await position() - initial);
    assert.ok(drift <= 2, `Section moved by ${drift}px during typing`);

    // A pointer sweep should never paint a viewport-sized mask or keep updating at rest.
    if (width > 1000) {
      await page.mouse.move(450, 390);
      const sample = await page.evaluate(async () => {
        const start = performance.now();
        let frames = 0;
        await new Promise(resolve => {
          function step(now) {
            const t = Math.min(1, (now - start) / 2000);
            const x = 320 + 700 * t;
            window.scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * t, behavior: 'instant' });
            document.elementFromPoint(x, 400)?.dispatchEvent(new PointerEvent('pointermove', {
              bubbles: true, clientX: x, clientY: 400, pointerType: 'mouse',
            }));
            frames++;
            if (t < 1) requestAnimationFrame(step);
            else resolve();
          }
          requestAnimationFrame(step);
        });
        return frames * 1000 / (performance.now() - start);
      });
      // Allow for slow shared CI hosts. The old fixed mask produced fewer than 5 fps.
      assert.ok(sample > 10, `Severe scroll stall (${sample.toFixed(1)} fps)`);
      console.log('Synthetic pointer sweep', sample.toFixed(1), 'fps');
      await page.waitForTimeout(300);
      const changes = await page.locator('.glow-backdrop').evaluate(async el => {
        let count = 0;
        const observer = new MutationObserver(records => { count += records.length; });
        observer.observe(el, { subtree: true, attributes: true, attributeFilter: ['style'] });
        await new Promise(resolve => setTimeout(resolve, 300));
        observer.disconnect();
        return count;
      });
      assert.equal(changes, 0, 'Idle glow should stop updating styles');
    }
    // Exercise all three on-demand chunks after hydration.
    const output = page.getByRole('region', { name: 'Live output' });
    const examples = page.getByRole('tablist', { name: 'Examples' }).getByRole('tab');
    await output.locator('img[data-state]').first().waitFor();
    await examples.nth(1).click();
    await output.getByText('Storage adapter', { exact: true }).waitFor();
    await examples.nth(2).click();
    await output.getByText('Paste (Ctrl+V)', { exact: true }).waitFor();
    assert.deepEqual(errors, []);
    console.log(`${width}px viewport passed with ${drift}px of section movement`);
    await page.close();
  }
} finally {
  await browser?.close();
  await app.close();
}
