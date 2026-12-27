const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const jsSource = fs.readFileSync(path.join(root, 'practice5.3.js'), 'utf8');

// 1. Static verification of all 180 sentence states x 5 languages = 900 translations
const match = jsSource.match(/const P53_TRANSLATIONS=\(\(\)=>\{[\s\S]*?\}\)\(\);/);
assert.ok(match, 'P53_TRANSLATIONS block must exist in practice5.3.js');
const P53_TRANSLATIONS = eval(match[0].replace('const P53_TRANSLATIONS=', ''));

const expectedKeys = [];
// Ex: 8
expectedKeys.push(
  'p53-ex2-1', 'p53-ex2-2',
  'p53-ex3-q', 'p53-ex3-a1', 'p53-ex3-a2',
  'p53-ex4-q', 'p53-ex4-y', 'p53-ex4-n'
);
// Drill 1: 10 x 2 choices x 2 tenses = 40
const d1Opts = {
  'p53-d1-1': ['samui', 'suzushii'],
  'p53-d1-2': ['atsui', 'atatakai'],
  'p53-d1-3': ['atsui', 'atatakai'],
  'p53-d1-4': ['samui', 'suzushii'],
  'p53-d1-5': ['samui', 'tsumetai'],
  'p53-d1-6': ['samui', 'tsumetai'],
  'p53-d1-7': ['samui', 'tsumetai'],
  'p53-d1-8': ['suzushii', 'tsumetai'],
  'p53-d1-9': ['kakkoii', 'suzushii'],
  'p53-d1-10': ['sono_hito', 'sono_tokei'],
};
for (const [id, opts] of Object.entries(d1Opts)) {
  for (const opt of opts) {
    expectedKeys.push(`${id}:present:${opt}`, `${id}:past:${opt}`);
  }
}
// Drill 2: 6 x 6 x 2 = 72
const advs = ['sugoku', 'totemo', 'maamaa', 'chotto', 'amari', 'zenzen'];
for (let i = 1; i <= 6; i++) {
  for (const adv of advs) {
    expectedKeys.push(`p53-d2-${i}:present:${adv}`, `p53-d2-${i}:past:${adv}`);
  }
}
// Drill 3: 5 x (2 + 2 + 2) = 30
const d3Opts = [
  ['kurai', 'kuroi'],
  ['kuroi', 'karui'],
  ['kirei', 'kirai'],
  ['kurai', 'kirai'],
  ['kawaii', 'kowai'],
];
d3Opts.forEach(([a1, a2], i) => {
  const cid = `p53-d3-${i + 1}`;
  expectedKeys.push(`${cid}-q:present`, `${cid}-q:past`);
  expectedKeys.push(`${cid}-a1:${a1}:present`, `${cid}-a1:${a1}:past`);
  expectedKeys.push(`${cid}-a2:${a2}:present`, `${cid}-a2:${a2}:past`);
});
// Drill 4: 9 x (2 + 2 + 2) = 54
for (let i = 1; i <= 9; i++) {
  const cid = `p53-d4-${i}`;
  expectedKeys.push(
    `${cid}-q:present`, `${cid}-q:past`,
    `${cid}-a:present:yes`, `${cid}-a:past:yes`,
    `${cid}-a:present:no`, `${cid}-a:past:no`
  );
}

assert.equal(expectedKeys.length, 204, 'Expected 204 translation keys');
assert.equal(P53_TRANSLATIONS['p53-d1-5:present:tsumetai'].en, 'Today feels cold.', 'Drill 1 item 5 English translation stays natural and does not duplicate the Note gloss');
assert.equal(P53_TRANSLATIONS['p53-d1-5:past:tsumetai'].es, 'Hoy hacía frío.', 'Drill 1 item 5 Spanish past translation keeps the Today cue');
const langs = ['en', 'de', 'it', 'fr', 'es'];
for (const key of expectedKeys) {
  assert.ok(P53_TRANSLATIONS[key], `Missing translation key: ${key}`);
  for (const lang of langs) {
    const val = P53_TRANSLATIONS[key][lang];
    assert.equal(typeof val, 'string', `Missing ${lang} for ${key}`);
    assert.ok(val.trim().length > 0, `Empty ${lang} for ${key}`);
  }
}
async function verifyRenderedExampleTranslations() {
  const server = http.createServer((request, response) => {
    const pathname = decodeURIComponent((request.url || '/').split('?')[0]);
    const target = path.resolve(root, `.${pathname}`);
    if (!target.startsWith(root + path.sep) && target !== root) return response.writeHead(403).end();
    fs.readFile(target, (error, data) => {
      if (error) return response.writeHead(404).end();
      const type = target.endsWith('.html') ? 'text/html; charset=utf-8'
        : target.endsWith('.js') ? 'application/javascript; charset=utf-8'
          : target.endsWith('.css') ? 'text/css; charset=utf-8' : 'application/octet-stream';
      response.writeHead(200, { 'content-type': type }).end(data);
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const executablePath = process.env.CHROMIUM_PATH && fs.existsSync(process.env.CHROMIUM_PATH)
    ? process.env.CHROMIUM_PATH
    : (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : chromium.executablePath());
  const browser = await chromium.launch({ executablePath, headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1000, height: 1000 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/practice5.3.html`);
    const controls = page.locator('#drill2 .example-box .translation-control, #drill3 .example-box .translation-control, #drill4 .example-box .translation-control');
    assert.equal(await controls.count(), 8, 'all eight translated Example rows render a translation control');
    const ids = await controls.locator('.translation-tooltip').evaluateAll(nodes => nodes.map(node => node.dataset.translationKey));
    assert.deepEqual(ids, expectedKeys.slice(0, 8), 'Example controls bind to their approved translation keys');
    for (let i = 0; i < ids.length; i++) {
      const control = controls.nth(i);
      for (const language of langs) {
        await control.locator('.translation-trigger').click();
        await control.locator(`button.translation-language-option[data-language="${language}"]`).click();
        const rendered = await control.locator('.translation-tooltip .tooltip-tip').textContent();
        assert.equal(rendered, P53_TRANSLATIONS[ids[i]][language], `${ids[i]} renders its ${language} translation`);
      }
    }

    await page.evaluate(() => {
      window.SpeechRecognition = function SpeechRecognitionMock() {};
      window.MediaRecorder = function MediaRecorderMock() {};
      window.DrillAudio.startRecordingSession = options => { window.__p53RecordingOptions = options; };
    });
    const submitDrillState = async (row, key) => {
      await row.locator('.drill-record-btn').click();
      await page.evaluate(() => {
        const options = window.__p53RecordingOptions;
        options.onStart({ key: options.key, manual: true, recordingStarted: true, stop() {}, abort() {} });
        options.onComplete({ recordingStarted: true, hasValidStt: true, raw: 'テストです。', hasAudio: false, url: null });
      });
      const control = row.locator('.translation-control');
      assert.equal(await control.isVisible(), true, `${key} translation appears after STT`);
      await control.locator('.translation-trigger').click();
      await control.locator('button.translation-language-option[data-language="en"]').click();
      assert.equal(await control.locator('.tooltip-tip').textContent(), P53_TRANSLATIONS[key].en, `${key} uses its own English translation after STT`);
    };

    const d1Card = page.locator('#drill1 .p81-card').first();
    await d1Card.locator('.p00-p53-select').selectOption('samui');
    await submitDrillState(d1Card.locator('.recording-table tr').first(), 'p53-d1-1:present:samui');
    await d1Card.locator('.p00-tense-btn[data-tense="past"]').click();
    await submitDrillState(d1Card.locator('.recording-table tr').first(), 'p53-d1-1:past:samui');

    const d2Card = page.locator('#drill2 .p81-card').first();
    await d2Card.locator('.p00-p53-select').selectOption('totemo');
    await d2Card.locator('.p00-tense-btn[data-tense="past"]').click();
    await submitDrillState(d2Card.locator('.recording-table tr').first(), 'p53-d2-1:past:totemo');

    const d3Card = page.locator('#drill3 .p81-card').first();
    await d3Card.locator('.recording-table tr').first().locator('.p00-tense-btn[data-tense="past"]').click();
    await submitDrillState(d3Card.locator('.recording-table tr').first(), 'p53-d3-1-q:past');

    const d4Card = page.locator('#drill4 .p81-card').first();
    const d4QuestionRow = d4Card.locator('.recording-table tr').first();
    const d4AnswerRow = d4Card.locator('.recording-table tr').nth(1);
    await d4Card.locator('.answer-choice[data-answer="yes"]').click();
    await d4QuestionRow.locator('.p00-tense-btn[data-tense="past"]').click();
    await submitDrillState(d4AnswerRow, 'p53-d4-1-a:past:yes');
    await d4Card.locator('.answer-choice[data-answer="no"]').click();
    await d4QuestionRow.locator('.p00-tense-btn[data-tense="present"]').click();
    await submitDrillState(d4AnswerRow, 'p53-d4-1-a:present:no');

    for (const width of [600, 1000, 1440]) {
      for (const colorScheme of ['light', 'dark']) {
        await page.setViewportSize({ width, height: 1000 });
        await page.emulateMedia({ colorScheme });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert.ok(overflow <= 0, `${colorScheme}/${width}px horizontal overflow: ${overflow}px`);
      }
    }
    assert.deepEqual(errors, [], 'no JavaScript page errors');
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}

verifyRenderedExampleTranslations().then(() => {
  console.log(`PASS: Verified ${expectedKeys.length} keys x ${langs.length} languages (${expectedKeys.length * langs.length} translations), all 8 Example controls across ${langs.length} languages, Drill state translation bindings, and responsive layouts.`);
}).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
