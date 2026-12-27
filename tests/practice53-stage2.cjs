const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const executablePath = process.env.CHROMIUM_PATH && fs.existsSync(process.env.CHROMIUM_PATH)
  ? process.env.CHROMIUM_PATH
  : chromium.executablePath();
const expected = [
  ['あたたかい', 'あたたかい', 'L10', 'warm'], ['すずしい', 'すずしい', 'L10', 'cool'],
  ['さびしい', 'さびしい', 'L9', 'lonely'], ['まぁまぁ', 'まぁまぁ', 'L11', 'so-so'],
  ['うれしい', 'うれしい', 'L13', 'happy; glad'], ['かなしい', 'かなしい', 'L13', 'sad'],
  ['はずかしい', 'はずかしい', 'L18', 'embarrassed'], ['くろい', 'くろい', 'L9', 'black'],
  ['あかい', 'あかい', 'L9', 'red'], ['あかるい', 'あかるい', 'L11', 'bright'],
  ['くらい', 'くらい', 'L18', 'dark'], ['かるい', 'かるい', 'L20', 'light'],
  ['べんり(な)', 'べんり(な)', 'L7', 'convenient'], ['だめ(な)', 'だめ(な)', 'L13', 'no good'],
  ['ゆうめい(な)', 'ゆうめい(な)', 'L15', 'famous'], ['ふべん(な)', 'ふべん(な)', 'L21', 'inconvenient'],
  ['うるさい', 'うるさい', 'L22', 'noisy'], ['らく(な)', 'らく(な)', 'L22', 'easy'],
  ['かじ', 'かじ', 'L22', 'housework'], ['かんたん(な)', 'かんたん(な)', 'L23', 'easy'],
  ['くるしい', 'くるしい', 'Genki外', 'painful'], ['くやしい', 'くやしい', 'Genki外', 'regretful'],
  ['え', 'え', 'Genki外', 'picture'],
  ['きょく', 'きょく', 'Genki外', 'song'], ['かわいい', 'かわいい', 'Genki外', 'cute'],
  ['どうが', 'どうが', 'Genki外', 'video'], ['もんだい', 'もんだい', 'Genki外', 'problem'],
  ['チャンネル', 'チャンネル', 'Genki外', 'channel'], ['アイデア', 'アイデア', 'Genki外', 'idea'],
  ['むめい(な)', 'むめい(な)', 'Genki外', 'unknown'], ['おしゃれ(な)', 'おしゃれ(な)', 'Genki外', 'stylish'],
  ['ダサい', 'ダサい', 'Genki外', 'uncool'], ['ピザ', 'ピザ', 'Genki外', 'pizza'],
  ['いや(な)', 'いや(な)', 'Genki外', 'unpleasant']
];

const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent((request.url || '/').split('?')[0]);
  const filePath = path.resolve(root, `.${pathname}`);
  if (!filePath.startsWith(root + path.sep) && filePath !== root) {
    response.writeHead(403).end();
    return;
  }
  fs.readFile(filePath, (error, data) => {
    if (error) return response.writeHead(404).end();
    response.writeHead(200, { 'content-type': filePath.endsWith('.html') ? 'text/html' : filePath.endsWith('.js') ? 'text/javascript' : 'text/css' });
    response.end(data);
  });
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ executablePath, headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1000, height: 1000 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/practice5.3.html`);
    const entries = page.locator('.unlearned-vocab-group li');
    assert.equal(await page.locator('#unlearnedAccordion .unlearned-summary-title').innerText(), 'Beyond L5 Words');
    assert.equal(await entries.count(), expected.length, 'Beyond list contains only page-used words not taught by L5');
    assert.deepEqual(await entries.evaluateAll(nodes => nodes.map(li => {
      const code = li.querySelector('code');
      const suffix = [...li.childNodes].filter(node => node !== code).map(node => node.textContent).join('').trim();
      const [, label, meaning] = suffix.match(/^【(L\d+|Genki外)】(.+)$/) || [];
      return [code.dataset.beyondKanji, code.dataset.beyondHiragana, label, meaning?.trim()];
    })), expected, 'Beyond entries follow Japanese【lesson or Genki外】English and match the approved P5.3 inventory');
    assert.equal(await page.locator('#unlearnedCounts').innerText(), 'ことば(34語)', 'word count is derived from the approved Beyond list');

    await page.locator('#scriptModeControl [data-value="kanji"]').click();
    assert.deepEqual(await entries.locator('code').evaluateAll(nodes => nodes.map(node => node.textContent)), expected.map(([kanji]) => kanji), 'Kanji mode follows the L5 kanji-controlled display forms');
    await page.locator('#scriptModeControl [data-value="hiragana"]').click();
    assert.deepEqual(await entries.locator('code').evaluateAll(nodes => nodes.map(node => node.textContent)), expected.map(([, hira]) => hira), 'Hiragana mode shows the registered readings');

    await page.locator('#unlearnedAccordion > summary').click();
    assert.equal(await page.locator('#unlearnedAccordion').evaluate(node => node.open), true, 'Beyond accordion opens');
    for (const width of [600, 1000, 1440]) {
      for (const colorScheme of ['light', 'dark']) {
        await page.setViewportSize({ width, height: 1000 });
        await page.emulateMedia({ colorScheme });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert.ok(overflow <= 0, `${colorScheme}/${width}px horizontal overflow: ${overflow}px`);
      }
    }
    assert.deepEqual(errors, [], 'no JavaScript page errors');
    console.log(`PASS: practice53-stage2 (${expected.length} Beyond words, script modes, accordion, responsive checks)`);
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
  server.close();
});
