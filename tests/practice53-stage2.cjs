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
  ['あたたかい', 'あたたかい', 'L10', 'warm'], ['すずしい', 'すずしい', 'L10', 'cool'], ['つめたい', 'つめたい', 'Beyond L5', 'cold (to the touch)'],
  ['さびしい', 'さびしい', 'L9', 'lonely'], ['まぁまぁ', 'まぁまぁ', 'L11', 'so-so'],
  ['うれしい', 'うれしい', 'L13', 'happy; glad'], ['かなしい', 'かなしい', 'L13', 'sad'],
  ['はずかしい', 'はずかしい', 'L18', 'embarrassed'], ['くろい', 'くろい', 'L9', 'black'],
  ['あかい', 'あかい', 'L9', 'red'], ['あかるい', 'あかるい', 'L11', 'bright'],
  ['くらい', 'くらい', 'L18', 'dark'], ['かるい', 'かるい', 'L20', 'light'],
  ['べんり(な)', 'べんり(な)', 'L7', 'convenient'], ['だめ(な)', 'だめ(な)', 'L13', 'no good'],
  ['ゆうめい(な)', 'ゆうめい(な)', 'L15', 'famous'], ['ふべん(な)', 'ふべん(な)', 'L21', 'inconvenient'],
  ['うるさい', 'うるさい', 'L22', 'noisy'], ['らく(な)', 'らく(な)', 'L22', 'easy'],
  ['かじ', 'かじ', 'L22', 'housework'], ['かんたん(な)', 'かんたん(な)', 'L23', 'easy'],
  ['くるしい', 'くるしい', 'Beyond L5', 'painful'], ['くやしい', 'くやしい', 'Beyond L5', 'regretful'],
  ['え', 'え', 'Beyond L5', 'picture'],
  ['きょく', 'きょく', 'Beyond L5', 'song'], ['かわいい', 'かわいい', 'Beyond L5', 'cute'],
  ['どうが', 'どうが', 'Beyond L5', 'video'], ['もんだい', 'もんだい', 'Beyond L5', 'problem'],
  ['チャンネル', 'チャンネル', 'Beyond L5', 'channel'], ['アイデア', 'アイデア', 'Beyond L5', 'idea'],
  ['むめい(な)', 'むめい(な)', 'Beyond L5', 'unknown'], ['おしゃれ(な)', 'おしゃれ(な)', 'Beyond L5', 'stylish'],
  ['ダサい', 'ダサい', 'Beyond L5', 'uncool'], ['ピザ', 'ピザ', 'Beyond L5', 'pizza'],
  ['いや(な)', 'いや(な)', 'Beyond L5', 'unpleasant']
];
const drillByWord = {
  'あたたかい': 1, 'すずしい': 1, 'つめたい': 1,
  'さびしい': 2, 'まぁまぁ': 2, 'うれしい': 2, 'かなしい': 2, 'はずかしい': 2, 'くるしい': 2, 'くやしい': 2,
  'くろい': 3, 'あかい': 3, 'あかるい': 3, 'くらい': 3, 'かるい': 3, 'え': 3, 'きょく': 3, 'かわいい': 3,
  'べんり(な)': 4, 'だめ(な)': 4, 'ゆうめい(な)': 4, 'ふべん(な)': 4, 'うるさい': 4, 'らく(な)': 4, 'かじ': 4, 'かんたん(な)': 4,
  'どうが': 4, 'もんだい': 4, 'チャンネル': 4, 'アイデア': 4, 'むめい(な)': 4, 'おしゃれ(な)': 4, 'ダサい': 4, 'ピザ': 4, 'いや(な)': 4
};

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
      const [, drill, lesson] = li.textContent.match(/【Drill (\d+)・([^】]+)】/) || [];
      return [code.dataset.beyondKanji, code.dataset.beyondHiragana, Number(drill), lesson, li.textContent.split('】')[1].trim()];
    })), expected.map(([kanji, hira, lesson, meaning]) => [kanji, hira, drillByWord[kanji], lesson, meaning]), 'Beyond forms, Drill numbers, lesson labels, and English meanings match the approved P5.3 inventory');
    assert.equal(await page.locator('#unlearnedCounts').innerText(), 'ことば(35語)', 'word count is derived from the list');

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
