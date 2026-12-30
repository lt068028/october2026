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
      await page.goto(`http://127.0.0.1:${server.address().port}/practice8.5.html`);
      await page.waitForSelector('#drill1 .recording-table');

      const reference = await browser.newPage({ viewport: { width, height: 1000 } });
      await reference.goto(`http://127.0.0.1:${server.address().port}/practice8.4.html`);
      await reference.waitForSelector('#drill1 .recording-table');

      const appearance = node => {
        const cs = getComputedStyle(node);
        const rect = node.getBoundingClientRect();
        return { height: rect.height, fontSize: cs.fontSize, color: cs.color, display: cs.display, gap: cs.gap, padding: cs.padding };
      };
      for (const value of ['hiragana', 'kanji']) {
        const selector = `#scriptModeControl [data-value="${value}"]`;
        assert.deepEqual(await page.locator(selector).evaluate(appearance), await reference.locator(selector).evaluate(appearance), 'Script button matches P8.4');
      }
      const p00 = await browser.newPage({ viewport: { width, height: 1000 } });
      await p00.goto(`http://127.0.0.1:${server.address().port}/practice0.0.html`);
      await p00.waitForSelector('#drill1 .p81-arrow svg');
      const p00ArrowSvg = await p00.locator('#drill1 .p81-arrow svg').first().evaluate(n => n.outerHTML);
      const p00ArrowBox = await p00.locator('#drill1 .p81-arrow svg').first().evaluate(n => {
        const r = n.getBoundingClientRect();
        return { width: r.width, height: r.height, display: getComputedStyle(n).display };
      });
      await p00.close();

      const p85ArrowSvgs = await page.locator('.p81-arrow svg').evaluateAll(list => list.map(n => n.outerHTML));
      assert.equal(p85ArrowSvgs.length, 9, 'P8.5 has 9 Example arrows (1 + 1 + 7)');
      for (const svgHtml of p85ArrowSvgs) {
        assert.equal(svgHtml, p00ArrowSvg, 'Example arrow SVG matches P0.0');
      }
      const p85ArrowBox = await page.locator('#p85Example .p81-arrow svg').first().evaluate(n => {
        const r = n.getBoundingClientRect();
        return { width: r.width, height: r.height, display: getComputedStyle(n).display };
      });
      assert.deepEqual(p85ArrowBox, p00ArrowBox, 'Example arrow dimensions and display match P0.0');

      assert.equal(await page.locator('#drill1 .info-panel-desc svg').evaluate(n => n.outerHTML), await reference.locator('#drill1 .info-panel-desc svg').evaluate(n => n.outerHTML), 'Lightbulb matches P8.4 SVG');
      await reference.close();

      // Stage 1 exclusions
      assert.equal(await page.locator('#speechStyleControl').count(), 0, 'No Speech Style toggle in Stage 1');
      assert.equal(await page.locator('#hintModeControl').count(), 0, 'No Vocabulary Display toggle in Stage 1');
      assert.equal(await page.locator('#unlearnedAccordion').count(), 0, 'No Beyond section in Stage 1');
      assert.equal(await page.locator('.conversation-role-circle').count(), 0, 'No Q/A bubbles in P8.5 pair structure');
      assert.equal(await page.locator('.yn-segmented-control').count(), 0, 'No Y/N controls in P8.5');
      assert.equal(await page.locator('.translation-control').count(), 0, 'No translation controls in Stage 1');

      // Full Stage 1 Ex and Dr rows (9 Ex + 49 Dr = 58 items)
      assert.match(await page.locator('#drill2 .info-panel-title').innerText(), /Ichidan-Verbs/);
      assert.match(await page.locator('#drill3 .info-panel-title').innerText(), /Godan-Verbs/);
      assert.equal(await page.locator('#p85Example .p81-example-row').count(), 1, 'Ex1 has 1 pair row');
      assert.equal(await page.locator('#p85Example2 .p81-example-row').count(), 1, 'Ex2 has 1 pair row');
      assert.equal(await page.locator('#p85Example3 .p81-example-row').count(), 1, 'Ex3 top has 1 pair row (く group)');
      assert.equal(await page.locator('#drill3Container .p81-example-row').count(), 6, 'Drill 3 container has 6 additional Godan group Examples (ぐ has none)');
      assert.equal(await page.locator('#drill1 .recording-table tbody > tr').count(), 6, 'Dr1 has 6 rows');
      assert.equal(await page.locator('#drill2 .recording-table tbody > tr').count(), 6, 'Dr2 has 6 rows');
      assert.equal(await page.locator('#drill3 .recording-table tbody > tr').count(), 37, 'Dr3 has 37 rows');
      assert.equal(await page.locator('.p82-copy-button').count(), 3, 'Each drill has a Copy button');

      assert.equal(await page.locator('#p85Example .p00-model-text').innerText(), 'する／しない');
      assert.equal(await page.locator('#p85Example2 .p00-model-text').innerText(), '食べる／食べない');
      assert.equal(await page.locator('#p85Example3 .p00-model-text').innerText(), '聞く／聞かない');

      await page.locator('#scriptModeControl [data-value="hiragana"]').click();
      assert.equal(await page.locator('#p85Example2 .p00-model-text').innerText(), 'たべる／たべない');
      await page.locator('#scriptModeControl [data-value="kanji"]').click();

      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `${width}px has no horizontal overflow`);
      assert.deepEqual(errors, [], `${width}px has no page errors`);
      await page.close();
    }
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
  process.stdout.write('PASS: P8.5 Stage 1 full Ex/Dr (9 Ex + 49 Dr), P0.0 arrows, script toggle, and 600/1000/1440px layout.\n');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
