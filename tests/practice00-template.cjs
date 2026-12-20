'use strict';
const assert = require('assert');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const root = process.cwd();
  const server = http.createServer((req, res) => {
    const clean = (req.url || '/').split('?')[0];
    const p = path.join(root, clean === '/' ? 'practice0.0.html' : clean);
    if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) {
      res.statusCode = 404;
      return res.end('Not found');
    }
    const ext = path.extname(p);
    const mime = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' }[ext] || 'application/octet-stream';
    res.setHeader('Content-Type', mime);
    fs.createReadStream(p).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const executablePath = process.env.CHROMIUM_PATH || undefined;
  const browser = await chromium.launch({ ...(executablePath ? { executablePath } : {}), headless: true });

  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push('console: ' + msg.text()); });

    await page.goto(`http://127.0.0.1:${port}/practice0.0.html`, { waitUntil: 'networkidle' });

    for (let i = 1; i <= 6; i++) {
      assert.strictEqual(await page.locator(`#drill${i} .p81-card`).count(), 2, `Drill ${i} must have 2 cards`);
    }
    assert.strictEqual(await page.locator('#drill3 .p81-example-row').count(), 2, 'Ex3 must have 2 rows');
    assert.strictEqual(await page.locator('#drill4 .p81-example-row').count(), 7, 'Ex4 (P5.1 Ex6) must have 7 rows');
    assert.strictEqual(await page.locator('#drill5 .p81-example-row').count(), 2, 'Ex5 must have 2 rows');
    assert.strictEqual(await page.locator('#drill6 .p81-example-row').count(), 2, 'Ex6 must have 2 rows');

    // Ex3: tooltip, underline, bg, negative color
    assert.strictEqual(await page.locator('#drill3 .optional-particle .p00-highlight-bg').count(), 1);
    assert.strictEqual(await page.locator('#drill3 .degree-negative').count(), 1);

    // Ex4: P5.1 Ex6 exact 7-line text
    const ex4Text = await page.locator('#drill4 .p81-example').innerText();
    assert(ex4Text.includes('きぶんが、まぁまぁ、いいです。'), 'Ex4-3 must use まぁまぁ');
    assert(ex4Text.includes('きぶんが、あまりよくないです。'), 'Ex4-5 must use きぶんが、あまりよくないです。');
    assert(ex4Text.includes('きぶんが、ぜんぜんよくないです。'), 'Ex4-6 must use きぶんが、ぜんぜんよくないです。');

    // Dr3: Y/N unselected lock & selection
    const dr3aRec = page.locator('#drill3 tr[data-row="p00-dr3-1-a"] .drill-record-btn');
    assert.strictEqual(await dr3aRec.isDisabled(), true, 'Dr3-1-a locked when unselected');
    await page.locator('#drill3 button.answer-choice[data-response="p00-dr3-1-a"][data-answer="no"]').click();
    assert.strictEqual(await dr3aRec.isDisabled(), false, 'Dr3-1-a unlocked after N choice');

    // Dr4: Select lock, exclusion, tooltip, 2-col picker, restoration
    const dr4Rec1 = page.locator('#drill4 tr[data-row="p00-dr4-1"] .drill-record-btn');
    assert.strictEqual(await dr4Rec1.isDisabled(), true, 'Dr4-1 locked when unselected');
    await page.locator('#drill4 select[data-choice="p00-dr4-1"]').selectOption('koohii');
    assert.strictEqual(await page.locator('#drill4 tr[data-row="p00-dr4-1"] .drill-record-btn').isDisabled(), false, 'Dr4-1 unlocked after Select');
    const dr42Opts = await page.locator('#drill4 select[data-choice="p00-dr4-2"] option').evaluateAll(els => els.map(e => e.value));
    assert(!dr42Opts.includes('koohii'), 'Dr4-2 must exclude koohii selected in Dr4-1');
    assert.strictEqual(await page.locator('#drill4 .p00-choice-select-slot .tooltip-tip').count(), 1, 'Dr4-1 selected choice must show Hover tooltip');

    // Dr6: 3-row Q1/Q2/A, tense badges, ていません/てません, Copy Q: label
    assert.strictEqual(await page.locator('#drill6 .p81-card').first().locator('tr').count(), 3, 'Dr6-1 must have 3 rows (Q1, Q2, A)');
    assert.strictEqual(await page.locator('#drill6 .tense-badge--past').count(), 2, 'Ex6-q must have 2 Past badges');
    assert.strictEqual(await page.locator('#drill6 .tense-badge--present-state').count(), 1, 'Ex6-a must have ているPresent badge');
    const dr6Check = await page.evaluate(() => {
      const st = window.practice00State;
      const rowA = st.rowsFor(5)[0][2];
      const okFull = st.matchesAnswer('いいえ、まだ、読んでいません。', rowA);
      const okShort = st.matchesAnswer('いいえ、まだ、読んでません。', rowA);
      const rowQ2 = st.rowsFor(5)[0][1];
      st.saved.set(st.keyFor(rowQ2), { raw: '今日は、もう、読みましたか。', style: 'formal', judgment: 'accepted', status: 'accepted', answerCandidates: rowQ2.answerRule.accepted });
      const copyQ2 = st.entriesFor82(5);
      return { okFull, okShort, copyQ2 };
    });
    assert.strictEqual(dr6Check.okFull, true);
    assert.strictEqual(dr6Check.okShort, true);
    assert(dr6Check.copyQ2[0].includes('Q: '), 'Dr6 Q2 Copy must output Q: label');

    // Speech style switching & choice retention
    await page.locator('#speechStyleControl button[data-value="informal"]').click();
    assert.strictEqual(await page.evaluate(() => window.practice00State.rowsFor(2)[0][1].text), 'かっこよくない。');
    await page.locator('#speechStyleControl button[data-value="casual"]').click();
    assert.strictEqual(await page.evaluate(() => window.practice00State.rowsFor(2)[0][1].text), 'ううん、かっこよくないよ。');
    assert.strictEqual(await page.locator('#drill4 select[data-choice="p00-dr4-1"]').inputValue(), 'koohii', 'Dr4-1 choice preserved across style switch');

    // Dark mode check
    await page.evaluate(() => document.body.classList.add('dark-mode'));
    const darkBg = await page.locator('#drill3 .p00-highlight-bg').evaluate(el => getComputedStyle(el).backgroundColor);
    assert(darkBg && darkBg !== 'rgba(0, 0, 0, 0)', 'Dark mode highlight bg must be applied');

    assert.strictEqual(errors.length, 0, 'Errors: ' + errors.join('; '));
    console.log('PASS: practice00-template (Ex/Dr 1-6 verified)');
  } finally {
    await browser.close();
    server.close();
  }
})();
