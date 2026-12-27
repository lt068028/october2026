const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const executablePath = process.env.CHROMIUM_PATH && fs.existsSync(process.env.CHROMIUM_PATH)
  ? process.env.CHROMIUM_PATH
  : chromium.executablePath();
const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent((request.url || '/').split('?')[0]);
  const filePath = path.resolve(root, `.${pathname}`);
  if (!filePath.startsWith(root + path.sep) && filePath !== root) return response.writeHead(403).end();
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
    const page = await browser.newPage({ viewport: { width: 1000, height: 1100 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/practice5.3.html`);
    await page.waitForSelector('#drill4 .recording-table');
    await page.locator('#speechStyleControl [data-value="informal"]').click();

    const exampleLines = async drill => page.locator(`#drill${drill} > .example-box .p96-ex3-model-line`).evaluateAll(nodes => nodes.map(node => [...node.childNodes].filter(child => child.nodeType === Node.TEXT_NODE).map(child => child.textContent).join('').trim()));
    assert.deepEqual(await exampleLines(2), ['今、ちょっとさびしい。', 'その時、あまりさびしくなかった。'], 'Drill 2 examples follow Informal');
    assert.deepEqual(await exampleLines(3), ['それは、どんなへやか？', 'あかるいへやだ。', 'あかいへやだった。'], 'Drill 3 examples follow Informal');
    assert.deepEqual(await exampleLines(4), ['どうがは、おもしろいか？つまらないか？', 'おもしろい。つまらなくない。', 'おもしろくなかった。つまらなかった。'], 'Drill 4 examples follow Informal');

    const d1Choices = ['samui', 'atatakai', 'atsui', 'suzushii', 'samui', 'tsumetai', 'tsumetai', 'tsumetai', 'kakkoii', 'sono_tokei'];
    const d1Expected = [
      ['四月は、寒い。', '四月は、寒かった。'], ['四月は、暖かくない。', '四月は、暖かくなかった。'],
      ['九月は、暑い。', '九月は、暑かった。'], ['九月は、涼しくない。', '九月は、涼しくなかった。'],
      ['今日は、寒い。', '今日は、寒かった。'], ['おにいさんは、冷たい人だ。', 'おにいさんは、冷たい人だった。'],
      ['このお茶は、冷たい。', 'このお茶は、冷たかった。'], ['このお酒は、冷たい。', 'このお酒は、冷たかった。'],
      ['そのがくせいは、かっこいい。', 'そのがくせいは、かっこよかった。'], ['そのとけいは、古い。', 'そのとけいは、古かった。']
    ];
    for (let i = 0; i < d1Choices.length; i++) {
      await page.locator('#drill1 .p00-p53-select').nth(i).selectOption(d1Choices[i]);
      const actual = await page.evaluate(index => window.practice00State.rowsFor(0)[index][0].text, i);
      assert.equal(actual, d1Expected[i][0], `Drill 1 item ${i + 1} Informal Present model includes its cue noun`);
      const accepted = await page.evaluate(index => window.practice00State.rowsFor(0)[index][0].answerRule.accepted, i);
      assert.deepEqual(accepted, [d1Expected[i][0]], `Drill 1 item ${i + 1} accepts only the complete sentence`);
      await page.locator('#drill1 .p00-tense-btn[data-tense="past"]').nth(i).click();
      assert.equal(await page.evaluate(index => window.practice00State.rowsFor(0)[index][0].text, i), d1Expected[i][1], `Drill 1 item ${i + 1} Informal Past model includes its cue noun`);
      assert.deepEqual(await page.evaluate(index => window.practice00State.rowsFor(0)[index][0].answerRule.accepted, i), [d1Expected[i][1]], `Drill 1 item ${i + 1} Past accepts only the complete sentence`);
    }

    const d2Adverbs = ['sugoku', 'totemo', 'maamaa', 'chotto', 'amari', 'zenzen'];
    for (let i = 0; i < d2Adverbs.length; i++) {
      await page.locator('#drill2 .p00-p53-select').nth(i).selectOption(d2Adverbs[i]);
      const row = await page.evaluate(index => window.practice00State.rowsFor(1)[index][0], i);
      assert.equal(row.style, 'informal', `Drill 2 item ${i + 1} uses Informal`);
      assert.ok(row.text.endsWith('。'), `Drill 2 item ${i + 1} has a complete Informal sentence`);
      assert.ok(row.answerRule.accepted.includes(row.text), `Drill 2 item ${i + 1} accepts its displayed sentence`);
      if (['amari', 'zenzen'].includes(d2Adverbs[i])) assert.match(row.text, /くない。$/u, `Drill 2 ${d2Adverbs[i]} uses present negative`);
      await page.locator('#drill2 .p00-tense-btn[data-tense="past"]').nth(i).click();
      const past = await page.evaluate(index => window.practice00State.rowsFor(1)[index][0], i);
      assert.equal(past.style, 'informal');
      if (['amari', 'zenzen'].includes(d2Adverbs[i])) assert.match(past.text, /くなかった。$/u, `Drill 2 ${d2Adverbs[i]} uses past negative`);
    }

    await page.locator('#drill3 .p00-tense-btn[data-tense="past"]').first().click();
    const d3 = await page.evaluate(() => window.practice00State.rowsFor(2)[0].map(row => ({ text: row.text, accepted: row.answerRule?.accepted || [] })));
    assert.equal(d3[0].text, 'それは、どんな部屋だったか？', 'Drill 3 Q has Informal past form');
    assert.ok(d3[0].accepted.includes('どんな部屋だった？'), 'Drill 3 Q accepts Informal without か');
    assert.equal(d3[1].text, '暗い部屋だった。', 'Drill 3 A retains the noun from its cue');
    assert.equal(d3[2].text, '黒い部屋だった。', 'Drill 3 second A retains the noun from its cue');

    await page.locator('#drill4 .p00-tense-btn[data-tense="past"]').first().click();
    await page.evaluate(() => window.practice00State.updateYnChoice('p53-d4-1-a', 'yes'));
    let d4 = await page.evaluate(() => window.practice00State.rowsFor(3)[0].map(row => ({ text: row.text, accepted: row.answerRule?.accepted || [] })));
    assert.equal(d4[0].text, '問題は、簡単だったか？難しかったか？', 'Drill 4 Q uses Informal past for な-adjective');
    assert.equal(d4[1].text, '簡単だった。難しくなかった。', 'Drill 4 Y uses Informal past forms');
    assert.ok(d4[1].accepted.includes('うん、簡単だった。難しくなかった。'), 'Drill 4 accepts the common Informal affirmative lead');
    await page.evaluate(() => window.practice00State.updateYnChoice('p53-d4-1-a', 'no'));
    d4 = await page.evaluate(() => window.practice00State.rowsFor(3)[0][1].text);
    assert.equal(d4, '簡単じゃなかった。難しかった。', 'Drill 4 N uses Informal past forms');

    const d4NaIds = new Set(['kantan', 'shizuka', 'hima', 'yuumei', 'mumei', 'dame', 'daijoubu', 'oshare', 'benri', 'fuben', 'iya', 'taihen', 'raku']);
    for (let i = 0; i < 9; i++) {
      for (const tense of ['present', 'past']) {
        await page.locator(`#drill4 .p00-tense-btn[data-tense="${tense}"]`).nth(i).click();
        for (const answer of ['yes', 'no']) {
          await page.evaluate(({ index, value }) => window.practice00State.updateYnChoice(`p53-d4-${index + 1}-a`, value), { index: i, value: answer });
          const pair = await page.evaluate(index => window.practice00State.rowsFor(3)[index].map(row => ({ text: row.text, accepted: row.answerRule?.accepted || [], r: { aId: row.aId, bId: row.bId } })), i);
          assert.ok(pair[0].text.includes('か？'), `Drill 4 item ${i + 1} ${tense} question uses Informal か`);
          assert.ok(pair[0].accepted.includes(pair[0].text.replace(/か？/gu, '？')), `Drill 4 item ${i + 1} accepts question without か`);
          assert.ok(pair[1].accepted.includes(pair[1].text), `Drill 4 item ${i + 1} ${tense} ${answer} accepts its displayed answer`);
          assert.doesNotMatch(pair[1].text, /です|でした/u, `Drill 4 item ${i + 1} ${tense} ${answer} has no polite copula`);
          const positiveId = answer === 'yes' ? pair[1].r.aId : pair[1].r.bId;
          if (d4NaIds.has(positiveId)) assert.match(pair[1].text, tense === 'past' ? /だった/u : /だ/u, `Drill 4 item ${i + 1} ${tense} ${answer} gives a な-adjective its plain copula`);
        }
      }
    }

    assert.deepEqual(errors, [], 'page has no JavaScript errors');
    console.log('PASS: P5.3 Informal examples, Drill 1 complete-sentence answers, and Drill 2–4 models/answer rules.');
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
