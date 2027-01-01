'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const mime = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json'
};

const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const file = path.resolve(root, `.${pathname}`);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(response);
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_PATH || process.env.CHROME_BIN || '/usr/bin/chromium',
    args: ['--no-sandbox']
  });
  try {
    for (const width of [600, 1000, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 1000 } });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(`http://127.0.0.1:${server.address().port}/practice9.1.html`);
      await page.waitForSelector('#drill1 .recording-table');

      const state = await page.evaluate(() => ({
        title: document.title,
        h1: document.querySelector('h1')?.textContent?.trim(),
        examples: document.querySelectorAll('.p81-example-row').length,
        d1Cards: document.querySelectorAll('#drill1Container .drill-row').length,
        d2Cards: document.querySelectorAll('#drill2Container .drill-row').length,
        d3Cards: document.querySelectorAll('#drill3Container .drill-row').length,
        totalRows: document.querySelectorAll('.p81-example-row, #drill1Container tr, #drill2Container tr, #drill3Container tr').length,
        speechStyleButtons: Array.from(document.querySelectorAll('#speechStyleControl button[data-value]')).map(btn => ({
          value: btn.dataset.value,
          disabled: btn.disabled,
          ariaDisabled: btn.getAttribute('aria-disabled'),
          ariaPressed: btn.getAttribute('aria-pressed'),
          selected: btn.classList.contains('is-selected')
        })),
        hasHintControl: document.querySelectorAll('#hintModeControl').length,
        lightbulbs: document.querySelectorAll('.info-panel-desc svg').length,
        copyButtons: document.querySelectorAll('.p82-copy-button').length,
        bodyText: document.body.textContent,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
      }));

      assert.equal(state.title, 'Practice 9.1: Short Forms Past— Nouns & Adjectives');
      assert.equal(state.h1, 'Practice 9.1: Short Forms Past— Nouns & Adjectives');
      assert.equal(state.examples, 9, `Expected 9 example rows at ${width}px`);
      assert.equal(state.d1Cards, 7, `Expected 7 Drill 1 cards at ${width}px`);
      assert.equal(state.d2Cards, 7, `Expected 7 Drill 2 cards at ${width}px`);
      assert.equal(state.d3Cards, 7, `Expected 7 Drill 3 cards at ${width}px`);
      assert.equal(state.totalRows, 72, `Expected 72 total rows at ${width}px`);
      assert.deepEqual(state.speechStyleButtons, [
        { value: 'formal', disabled: true, ariaDisabled: 'true', ariaPressed: 'false', selected: false },
        { value: 'informal', disabled: false, ariaDisabled: null, ariaPressed: 'false', selected: false },
        { value: 'casual', disabled: false, ariaDisabled: null, ariaPressed: 'true', selected: true }
      ]);
      assert.equal(state.hasHintControl, 1);
      assert.equal(state.lightbulbs, 3);
      assert.equal(state.copyButtons, 3);
      assert.ok(!state.bodyText.includes('その かばん'), 'Must not render space in そのかばん');
      assert.ok(!state.bodyText.includes('その 人'), 'Must not render space in その人');
      assert.ok(state.overflow <= 0, `Horizontal overflow at ${width}px: ${state.overflow}`);

      assert.deepEqual(
        await page.locator('#p91Example .grammar-highlight').allTextContents(),
        ['でしたか', 'だった？', 'でした', 'だった', 'じゃなかった', 'じゃなかった']
      );
      assert.deepEqual(
        await page.locator('#p91Example2 .grammar-highlight').allTextContents(),
        ['でしたか', 'だった？', 'でした', 'だった', 'じゃなかった', 'じゃなかった']
      );
      assert.deepEqual(
        await page.locator('#p91Example3 .grammar-highlight').allTextContents(),
        ['おいしかった', 'おいしかった？', 'おいしかった', 'おいしかった', 'おいしくなかった', 'おいしくなかった']
      );

      // Formal click must not change Casual state
      await page.click('#speechStyleControl [data-value="formal"]', { force: true });
      assert.equal((await page.locator('#p91Example .p00-model-text').first().textContent()).trim(), 'きのう、ゆきだった？');
      assert.equal((await page.locator('#p91Example .p00-model-text').nth(1).textContent()).trim(), 'うん、ゆきだったよ。');
      assert.equal((await page.locator('#p91Example .p00-model-text').nth(2).textContent()).trim(), 'ううん、ゆきじゃなかったよ。');
      assert.equal((await page.locator('#p91Example2 .p00-model-text').nth(1).textContent()).trim(), 'うん、ひまだったよ。');
      assert.equal((await page.locator('#p91Example2 .p00-model-text').nth(2).textContent()).trim(), 'ううん、ひまじゃなかったよ。');
      assert.equal((await page.locator('#p91Example3 .p00-model-text').nth(1).textContent()).trim(), 'うん、おいしかったよ。');
      assert.equal((await page.locator('#p91Example3 .p00-model-text').nth(2).textContent()).trim(), 'ううん、おいしくなかったよ。');

      // Switch to Informal and verify model/description update
      await page.click('#speechStyleControl [data-value="informal"]');
      assert.equal((await page.locator('#p91Example .p00-model-text').nth(0).textContent()).trim(), 'きのうは、ゆきだったか？');
      assert.equal((await page.locator('#p91Example .p00-model-text').nth(1).textContent()).trim(), 'ゆきだった。');
      assert.equal((await page.locator('#p91Example .p00-model-text').nth(2).textContent()).trim(), 'ゆきじゃなかった。');
      assert.equal((await page.locator('#drill1 .info-panel-title').textContent()).trim(), 'Drill 1: Nouns — Polite to Informal');

      // Switch back to Casual
      await page.click('#speechStyleControl [data-value="casual"]');
      assert.equal((await page.locator('#p91Example .p00-model-text').nth(0).textContent()).trim(), 'きのう、ゆきだった？');
      assert.equal((await page.locator('#p91Example .p00-model-text').nth(1).textContent()).trim(), 'うん、ゆきだったよ。');
      assert.equal((await page.locator('#p91Example .p00-model-text').nth(2).textContent()).trim(), 'ううん、ゆきじゃなかったよ。');

      assert.deepEqual(errors, [], `Unexpected page errors at ${width}px: ${errors.join('; ')}`);
      await page.close();
    }
    console.log('practice91.cjs: ALL PASS (600/1000/1440px, 72 rows, Casual/Informal/Formal-disabled)');
  } finally {
    await browser.close();
    server.close();
  }
})();
