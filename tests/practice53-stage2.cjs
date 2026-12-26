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
  ['暖かい', 'あたたかい', 'L10', 'warm'], ['涼しい', 'すずしい', 'L10', 'cool'],
  ['寂しい', 'さびしい', 'L9', 'lonely'], ['まぁまぁ', 'まぁまぁ', 'L11', 'so-so'],
  ['嬉しい', 'うれしい', 'L13', 'happy; glad'], ['悲しい', 'かなしい', 'L13', 'sad'],
  ['恥ずかしい', 'はずかしい', 'L18', 'embarrassed'], ['黒い', 'くろい', 'L9', 'black'],
  ['赤い', 'あかい', 'L9', 'red'], ['明るい', 'あかるい', 'L11', 'bright'],
  ['暗い', 'くらい', 'L18', 'dark'], ['軽い', 'かるい', 'L20', 'light'],
  ['便利(な)', 'べんり(な)', 'L7', 'convenient'], ['だめ(な)', 'だめ(な)', 'L13', 'no good'],
  ['有名(な)', 'ゆうめい(な)', 'L15', 'famous'], ['不便(な)', 'ふべん(な)', 'L21', 'inconvenient'],
  ['うるさい', 'うるさい', 'L22', 'noisy'], ['楽(な)', 'らく(な)', 'L22', 'easy; comfortable'],
  ['家事', 'かじ', 'L22', 'housework'], ['簡単(な)', 'かんたん(な)', 'L23', 'easy'],
  ['苦しい', 'くるしい', 'Genki外', 'painful; difficult'], ['悔しい', 'くやしい', 'Genki外', 'frustrated'],
  ['ぜんぜん', 'ぜんぜん', 'Genki外', 'not at all'], ['絵', 'え', 'Genki外', 'picture'],
  ['曲', 'きょく', 'Genki外', 'song; piece of music'], ['かわいい', 'かわいい', 'Genki外', 'cute'],
  ['動画', 'どうが', 'Genki外', 'video'], ['問題', 'もんだい', 'Genki外', 'problem'],
  ['チャンネル', 'チャンネル', 'Genki外', 'channel'], ['アイデア', 'アイデア', 'Genki外', 'idea'],
  ['無名(な)', 'むめい(な)', 'Genki外', 'unknown'], ['おしゃれ(な)', 'おしゃれ(な)', 'Genki外', 'stylish'],
  ['ださい', 'ださい', 'Genki外', 'uncool'], ['ピザ', 'ピザ', 'Genki外', 'pizza'],
  ['嫌(な)', 'いや(な)', 'Genki外', 'unpleasant; disliked']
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
    assert.equal(await entries.count(), expected.length, 'Beyond list has exactly the 35 page-used words');
    assert.deepEqual(await entries.evaluateAll(nodes => nodes.map(li => {
      const code = li.querySelector('code');
      return [code.dataset.beyondKanji, code.dataset.beyondHiragana, li.textContent.match(/【([^】]+)】/)?.[1], li.textContent.split('】')[1].trim()];
    })), expected, 'Beyond forms, lesson labels, and English meanings match the approved P5.3 vocabulary inventory');
    assert.equal(await page.locator('#unlearnedCounts').innerText(), 'ことば(35語)', 'word count is derived from the list');

    await page.locator('#scriptModeControl [data-value="kanji"]').click();
    assert.deepEqual(await entries.locator('code').evaluateAll(nodes => nodes.map(node => node.textContent)), expected.map(([kanji]) => kanji), 'Kanji mode shows the Beyond kanji forms');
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
