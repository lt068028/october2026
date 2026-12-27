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
    await page.locator('#speechStyleControl [data-value="casual"]').click();

    const examples = async drill => page.locator(`#drill${drill} > .example-box .p96-ex3-model-line`).evaluateAll(nodes => nodes.map(node => [...node.childNodes].filter(child => child.nodeType === Node.TEXT_NODE).map(child => child.textContent).join('').trim()));
    assert.deepEqual(await examples(2), ['今、ちょっとさびしいよ。', 'その時、あまりさびしくなかったよ。'], 'Drill 2 examples use Casual');
    assert.deepEqual(await examples(3), ['それ、どんなへや？', 'あかるいへやだよ。', 'あかいへやだったよ。'], 'Drill 3 examples use Casual');
    assert.deepEqual(await examples(4), ['どうがは、おもしろい？つまらない？', 'おもしろいよ。つまらなくないよ。', 'おもしろくなかったよ。つまらなかったよ。'], 'Drill 4 examples use Casual');

    const d1Choices = ['samui', 'atatakai', 'atsui', 'suzushii', 'samui', 'tsumetai', 'tsumetai', 'tsumetai', 'kakkoii', 'sono_tokei'];
    for (let i = 0; i < d1Choices.length; i++) {
      await page.locator('#drill1 .p00-p53-select').nth(i).selectOption(d1Choices[i]);
      const row = await page.evaluate(index => window.practice00State.rowsFor(0)[index][0], i);
      assert.equal(row.style, 'casual');
      assert.ok(row.text.endsWith('よ。'), `Drill 1 item ${i + 1} model ends in よ`);
      for (const accepted of [row.text, row.text.replace(/よ。$/u, '。'), row.text.replace(/よ。$/u, 'ね。'), row.text.replace(/よ。$/u, 'よね。')]) {
        assert.ok(row.answerRule.accepted.includes(accepted), `Drill 1 item ${i + 1} accepts ${accepted}`);
      }
      await page.locator('#drill1 .p00-tense-btn[data-tense="past"]').nth(i).click();
      assert.ok((await page.evaluate(index => window.practice00State.rowsFor(0)[index][0], i)).text.endsWith('よ。'), `Drill 1 item ${i + 1} Casual past generated`);
    }

    const adverbs = ['sugoku', 'totemo', 'maamaa', 'chotto', 'amari', 'zenzen'];
    for (let i = 0; i < adverbs.length; i++) {
      await page.locator('#drill2 .p00-p53-select').nth(i).selectOption(adverbs[i]);
      const row = await page.evaluate(index => window.practice00State.rowsFor(1)[index][0], i);
      assert.ok(row.answerRule.accepted.includes(row.text), `Drill 2 ${adverbs[i]} accepts model`);
      assert.ok(row.answerRule.accepted.includes(row.text.replace(/よ。$/u, 'ね。')), `Drill 2 ${adverbs[i]} accepts ね`);
      if (['amari', 'zenzen'].includes(adverbs[i])) assert.match(row.text, /くないよ。$/u);
      await page.locator('#drill2 .p00-tense-btn[data-tense="past"]').nth(i).click();
      const past = await page.evaluate(index => window.practice00State.rowsFor(1)[index][0], i);
      if (['amari', 'zenzen'].includes(adverbs[i])) assert.match(past.text, /くなかったよ。$/u);
    }

    for (let i = 0; i < 5; i++) {
      const tense = i % 2 ? 'past' : 'present';
      if (tense === 'past') await page.locator('#drill3 .p00-tense-btn[data-tense="past"]').nth(i).click();
      const rows = await page.evaluate(index => window.practice00State.rowsFor(2)[index].map(row => ({ text: row.text, accepted: row.answerRule?.accepted || [] })), i);
      assert.match(rows[0].text, /？$/u, `Drill 3 item ${i + 1} Q has question mark`);
      assert.doesNotMatch(rows[0].text, /か|よ/u, `Drill 3 item ${i + 1} Q has neither か nor よ`);
      for (const answer of rows.slice(1)) {
        assert.ok(answer.text.endsWith('よ。'), `Drill 3 item ${i + 1} answer uses Casual よ`);
        assert.ok(answer.accepted.includes(answer.text.replace(/よ。$/u, '。')), `Drill 3 item ${i + 1} accepts answer without よ`);
      }
    }

    const d4Questions = [
      ['問題、簡単？難しい？', '問題、簡単だった？難しかった？'],
      ['図書館、静か？うるさい？', '図書館、静かだった？うるさかった？'],
      ['週末、暇？忙しい？', '週末、暇だった？忙しかった？'],
      ['チャンネル、有名？無名？', 'チャンネル、有名だった？無名だった？'],
      ['アイデア、だめ？大丈夫？', 'アイデア、だめだった？大丈夫だった？'],
      ['弟、おしゃれ？ださい？', '弟、おしゃれだった？ださかった？'],
      ['バス、便利？不便？', 'バス、便利だった？不便だった？'],
      ['ピザ、嫌？いい？', 'ピザ、嫌だった？よかった？'],
      ['家事、大変？楽？', '家事、大変だった？楽だった？']
    ];
    const d4Answers = [
      ['簡単だよ。難しくないよ。', '簡単じゃないよ。難しいよ。', '簡単だったよ。難しくなかったよ。', '簡単じゃなかったよ。難しかったよ。'],
      ['静かだよ。うるさくないよ。', '静かじゃないよ。うるさいよ。', '静かだったよ。うるさくなかったよ。', '静かじゃなかったよ。うるさかったよ。'],
      ['暇だよ。忙しくないよ。', '暇じゃないよ。忙しいよ。', '暇だったよ。忙しくなかったよ。', '暇じゃなかったよ。忙しかったよ。'],
      ['有名だよ。無名じゃないよ。', '有名じゃないよ。無名だよ。', '有名だったよ。無名じゃなかったよ。', '有名じゃなかったよ。無名だったよ。'],
      ['だめだよ。大丈夫じゃないよ。', 'だめじゃないよ。大丈夫だよ。', 'だめだったよ。大丈夫じゃなかったよ。', 'だめじゃなかったよ。大丈夫だったよ。'],
      ['おしゃれだよ。ださくないよ。', 'おしゃれじゃないよ。ださいよ。', 'おしゃれだったよ。ださくなかったよ。', 'おしゃれじゃなかったよ。ださかったよ。'],
      ['便利だよ。不便じゃないよ。', '便利じゃないよ。不便だよ。', '便利だったよ。不便じゃなかったよ。', '便利じゃなかったよ。不便だったよ。'],
      ['嫌だよ。よくないよ。', '嫌じゃないよ。いいよ。', '嫌だったよ。よくなかったよ。', '嫌じゃなかったよ。よかったよ。'],
      ['大変だよ。楽じゃないよ。', '大変じゃないよ。楽だよ。', '大変だったよ。楽じゃなかったよ。', '大変じゃなかったよ。楽だったよ。']
    ];
    for (let i = 0; i < 9; i++) {
      for (const tense of ['present', 'past']) {
        await page.locator(`#drill4 .p00-tense-btn[data-tense="${tense}"]`).nth(i).click();
        for (const answer of ['yes', 'no']) {
          await page.evaluate(({ index, value }) => window.practice00State.updateYnChoice(`p53-d4-${index + 1}-a`, value), { index: i, value: answer });
          const pair = await page.evaluate(index => window.practice00State.rowsFor(3)[index].map(row => ({ text: row.text, accepted: row.answerRule?.accepted || [] })), i);
          assert.equal(pair[0].text, d4Questions[i][tense === 'past' ? 1 : 0], `Drill 4 item ${i + 1} Q uses Casual form without question particles`);
          assert.ok(pair[0].text.endsWith('？'), `Drill 4 item ${i + 1} Q ends with ？`);
          assert.equal(pair[1].text, d4Answers[i][(tense === 'past' ? 2 : 0) + (answer === 'no' ? 1 : 0)], `Drill 4 item ${i + 1} ${tense} ${answer} model matches its polarity and tense`);
          assert.ok(pair[1].text.includes('よ。'), `Drill 4 item ${i + 1} response has Casual よ`);
          assert.ok(pair[1].accepted.includes(pair[1].text), `Drill 4 item ${i + 1} accepts displayed response`);
          assert.ok(pair[1].accepted.some(candidate => candidate.startsWith(answer === 'yes' ? 'うん、' : 'ううん、')), `Drill 4 item ${i + 1} accepts matching Casual response word`);
          assert.equal(pair[1].accepted.some(candidate => candidate.startsWith('はい、')), false, `Drill 4 item ${i + 1} rejects はい in Casual`);
          assert.equal(pair[1].accepted.some(candidate => candidate.includes('？') || /か？/u.test(candidate)), false, `Drill 4 item ${i + 1} does not accept a question as an answer`);
        }
      }
    }
    assert.deepEqual(errors, [], 'page has no JavaScript errors');
    console.log('PASS: P5.3 Casual Ex/Dr models, D1–D4 answers, question forms, and Y/N acceptance.');
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
