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
      await page.goto(`http://127.0.0.1:${server.address().port}/practice8.6.html`);
      await page.waitForSelector('#drill1 .recording-table');

      // Structural counts: 3 fixed Examples + 24 Drill rows = 27 items
      const counts = await page.evaluate(() => ({
        examples: document.querySelectorAll('.p81-example-row').length,
        d1Rows: document.querySelectorAll('#drill1Container tr').length,
        d2Rows: document.querySelectorAll('#drill2Container tr').length,
        d3Rows: document.querySelectorAll('#drill3Container tr').length,
        formulas: Array.from(document.querySelectorAll('.p86-formula')).map(el => el.textContent.trim()),
        descs: Array.from(document.querySelectorAll('.info-panel-desc')).map(el => el.textContent.trim()),
        lightbulbs: document.querySelectorAll('.info-panel-desc svg').length,
        copyButtons: document.querySelectorAll('.p82-copy-button').length,
        speechStyle: document.querySelectorAll('#speechStyleControl').length,
        speechStyleButtons: Array.from(document.querySelectorAll('#speechStyleControl button[data-value]')).map(btn => ({
          value: btn.dataset.value,
          disabled: btn.disabled,
          ariaDisabled: btn.getAttribute('aria-disabled'),
          ariaPressed: btn.getAttribute('aria-pressed'),
          selected: btn.classList.contains('is-selected')
        })),
        hintMode: document.querySelectorAll('#hintModeControl').length,
        beyond: document.querySelectorAll('#unlearnedAccordion').length,
        tooltips: document.querySelectorAll('.tooltip-wrap').length,
        translations: document.querySelectorAll('.translation-control').length,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
      }));

      assert.equal(counts.examples, 3, `Expected 3 fixed Examples at ${width}px`);
      assert.equal(counts.d1Rows, 8, `Expected 8 Drill 1 rows at ${width}px`);
      assert.equal(counts.d2Rows, 8, `Expected 8 Drill 2 rows at ${width}px`);
      assert.equal(counts.d3Rows, 8, `Expected 8 Drill 3 rows at ${width}px`);
      assert.deepEqual(counts.formulas, [], `Expected no .p86-formula at ${width}px`);
      assert.deepEqual(counts.descs, [
        'Convert each sentence into a quotation with 〜と思います.',
        'Report what each person said using 〜と言っていました.',
        'Refuse each request politely using 〜ないでください.'
      ], `Expected exact .info-panel-desc texts at ${width}px`);
      assert.equal(counts.lightbulbs, 3, `Expected 3 Lightbulb SVGs at ${width}px`);
      assert.equal(counts.copyButtons, 3, `Expected 3 Copy buttons at ${width}px`);
      assert.equal(counts.speechStyle, 1, 'Speech Style control must be present');
      assert.deepEqual(counts.speechStyleButtons, [
        { value: 'formal', disabled: false, ariaDisabled: null, ariaPressed: 'true', selected: true },
        { value: 'informal', disabled: false, ariaDisabled: null, ariaPressed: 'false', selected: false },
        { value: 'casual', disabled: false, ariaDisabled: null, ariaPressed: 'false', selected: false }
      ], 'Speech Style initial state must be Formal selected, Informal and Casual enabled');
      assert.equal(counts.hintMode, 0, 'Vocab/Hint mode control must be absent');
      assert.equal(counts.beyond, 1, 'Beyond accordion must be present');
      assert.ok(counts.tooltips > 0, 'Tooltip wraps must be present');
      assert.equal(counts.translations, 0, 'Translation controls must be absent');
      assert.ok(counts.overflow <= 0, `Horizontal overflow at ${width}px: ${counts.overflow}`);

      // Verify fixed Examples, grammar-highlight, and Script Mode toggle
      const ex1Kanji = await page.locator('#p86Example .p00-model-text').textContent();
      assert.equal(ex1Kanji.trim(), 'あしたは、天気がいい、と思います。');
      const ex1Hl = await page.locator('#p86Example .grammar-highlight').textContent();
      assert.equal(ex1Hl.trim(), 'と思います');
      const ex2Hls = await page.locator('#p86Example2 .grammar-highlight').allTextContents();
      assert.deepEqual(ex2Hls.map(s => s.trim()), ['が', 'と言っていました']);
      const ex3Neg = await page.locator('#p86Example3 .semantic-negative').textContent();
      assert.equal(ex3Neg.trim(), 'ないで');
      const ex3Hl = await page.locator('#p86Example3 .grammar-highlight').textContent();
      assert.equal(ex3Hl.trim(), 'ください');

      await page.click('#scriptModeControl [data-value="hiragana"]');
      const ex1Hiragana = await page.locator('#p86Example .p00-model-text').textContent();
      assert.equal(ex1Hiragana.trim(), 'あしたは、てんきがいい、とおもいます。');

      const ex2HiraganaLeft = await page.locator('#p86Example2 .p81-example-cue').evaluate(el => {
        const clone = el.cloneNode(true);
        clone.querySelectorAll('.tooltip-tip, .custom-tip-box').forEach(tip => tip.remove());
        return clone.textContent;
      });
      assert.ok(ex2HiraganaLeft.includes('メアリーさん、') && ex2HiraganaLeft.includes('「らいげつ、バーベキューをします。」'));

      await page.click('#scriptModeControl [data-value="kanji"]');
      const ex2KanjiLeft = await page.locator('#p86Example2 .p81-example-cue').evaluate(el => {
        const clone = el.cloneNode(true);
        clone.querySelectorAll('.tooltip-tip, .custom-tip-box').forEach(tip => tip.remove());
        return clone.textContent;
      });
      assert.ok(ex2KanjiLeft.includes('メアリーさん、') && ex2KanjiLeft.includes('「来月、バーベキューをします。」'));

      // Switch to Casual and verify pre-quote particles (は/が) are preserved
      await page.click('#speechStyleControl [data-value="casual"]');
      assert.equal((await page.locator('#p86Example .p00-model-text').textContent()).trim(), 'あしたは、天気がいい、と思うよ。');
      assert.equal((await page.locator('#p86Example2 .p00-model-text').textContent()).trim(), 'メアリーさんが、来月、バーベキューをするって言ってたよ。');
      assert.equal((await page.locator('#p86Example3 .p00-model-text').textContent()).trim(), 'ううん、あけないでね。');

      // Switch to Informal
      await page.click('#speechStyleControl [data-value="informal"]');
      assert.equal((await page.locator('#p86Example .p00-model-text').textContent()).trim(), 'あしたは、天気がいい、と思う。');
      assert.ok((await page.locator('#p86Example2 .p00-model-text').textContent()).includes('と言っていた。'));
      const stripTipText = locator => locator.evaluate(el => {
        const clone = el.cloneNode(true);
        clone.querySelectorAll('.tooltip-tip, .custom-tip-box').forEach(tip => tip.remove());
        return clone.textContent.trim();
      });
      assert.equal(await stripTipText(page.locator('#p86Example3 .p81-example-cue')), 'まどをあけてもいいか。');
      assert.equal((await page.locator('#p86Example3 .p00-model-text').textContent()).trim(), 'いや、あけないで。');
      assert.equal(await stripTipText(page.locator('#drill3Container tr').first().locator('.p81-cue-words')), 'よる、せんたくしてもいいか。');
      assert.deepEqual(
        (await page.locator('.info-panel-desc').allTextContents()).map(s => s.trim()),
        [
          'Convert each sentence into a quotation with 〜と思う.',
          'Report what each person said using 〜と言っていた.',
          'Refuse each request using 〜ないで.'
        ]
      );

      // Switch back to Formal
      await page.click('#speechStyleControl [data-value="formal"]');
      assert.equal((await page.locator('#p86Example .p00-model-text').textContent()).trim(), 'あしたは、天気がいい、と思います。');
      assert.equal((await page.locator('#p86Example3 .p00-model-text').textContent()).trim(), 'いいえ、あけないでください。');

      assert.deepEqual(errors, [], `Unexpected page errors at ${width}px: ${errors.join('; ')}`);
      await page.close();
    }

    console.log('practice86.cjs: ALL PASS (600/1000/1440px, 27 items, formulas, Script toggle, exclusions)');
  } finally {
    await browser.close();
    server.close();
  }
})();
