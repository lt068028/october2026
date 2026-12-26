// Manual cross-page regression for confirmed Japanese STT orthography variants.
// This checks the page judges, not the speech recognizer's possible outputs.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const browserPath = process.env.CHROMIUM_PATH || '/usr/bin/chromium';
const pages = ['practice0.0', 'practice5.1', 'practice5.2', 'practice5.3', 'practice7.6', 'practice8.2', 'practice9.6'];
const styleNames = ['formal', 'informal', 'casual'];
const variants = {
  'practice0.0': [
    ['p00-dr6-1-q2', 'きょうはもうよみましたか', 'きのうはもうよみましたか'],
    ['p00-dr6-2-q2', 'きょうはもうしましたか', 'きのうはもうしましたか'],
    ['p00-dr9-2-q', 'それはどんなじてんしゃですか', 'それはどんなじどうしゃですか'],
    ['p00-dr9-2-1', 'くろいじてんしゃです', 'くろいじどうしゃです'],
    ['p00-dr9-2-2', 'かるいじてんしゃです', 'かるいじどうしゃです']
  ],
  'practice7.6': [
    ['d1-5-1', '妹と街に行きます', '妹と学校に行きます'],
    ['d1-5-3', '妹と街にご飯に行きます', '妹と学校にご飯に行きます'],
    ['d2-1-3', '喫茶店に友達と話に行きます', '喫茶店に友達と花に行きます'],
    ['d2-2-2', '映画館で映画を観ます', '映画館で映画を食べます'],
    ['d4-7', '今朝家にスマホを取りに帰りました', '今夜家にスマホを取りに帰りました']
  ]
};

(async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true, args: ['--no-sandbox'] });
  let baselineCount = 0;
  let positiveCount = 0;
  let negativeCount = 0;
  let orthographyCount = 0;
  const summary = [];
  try {
    for (const pageName of pages) {
      const page = await browser.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('http://stt-audit.test/**', route => {
        const file = path.join(root, new URL(route.request().url()).pathname);
        if (!fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
        let source = fs.readFileSync(file, 'utf8');
        if (file.endsWith(`/${pageName}.js`)) {
          const end = source.lastIndexOf('})();');
          assert.notEqual(end, -1, `${pageName}: page script closure found`);
          const expose = `window.__sttAudit={sections:typeof sections==='undefined'?null:sections,choices:typeof choices==='undefined'?new Map():choices,rowsFor,evaluateAnswer,setStyle:s=>{speechStyle=s;},saved:typeof saved==='undefined'?null:saved,keyFor:typeof keyFor==='function'?keyFor:null};`;
          source = source.slice(0, end) + expose + source.slice(end);
        }
        return route.fulfill({ body: source, contentType: file.endsWith('.js') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html' });
      });
      await page.goto(`http://stt-audit.test/${pageName}.html`, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => !!window.__sttAudit);
      let pageBaseline = 0;
      let pagePositives = 0;
      let pageNegatives = 0;
      let pageOrthography = 0;
      let pageModelKana = 0;
      let pageRegisteredAccepted = 0;
      let pagePolarityRejections = 0;
      const pageStyles = styleNames;
      for (const style of pageStyles) {
        await page.evaluate(({ style, pageName }) => {
          const audit = window.__sttAudit;
          audit.setStyle(style);
          for (const section of audit.sections || []) for (const card of section.cards || []) for (const spec of card) {
            if (spec.yn) audit.choices.set(spec.id, 'yes');
            if (spec.selectDrink) audit.choices.set(spec.id, 'ocha');
            if (spec.hasSelect) {
              const selected = pageName === 'practice5.3' && spec.p53 === 'dr7'
                ? spec.correct
                : spec.p53 === 'dr7' ? 'atatakai' : spec.p53 === 'dr8' ? 'sugoku' : '';
              audit.choices.set(`select:${spec.cardId}`, selected || '');
            }
          }
          if (location.pathname.endsWith('practice8.2.html')) for (let i = 0; i < 5; i++) audit.choices.set(`yn-${i}-a`, 'yes');
        }, { style, pageName });
        const check = await page.evaluate(({ pageName, style }) => {
          const audit = window.__sttAudit;
          const sectionCount = pageName === 'practice8.2' ? 4 : pageName === 'practice5.3' ? 1 : audit.sections.length;
          const rows = [];
          for (let si = 0; si < sectionCount; si++) for (const card of audit.rowsFor(si)) for (const row of card) rows.push(row);
          const checks = [];
          for (const row of rows) {
            if (row.unselected || (!row.answerRule && !Array.isArray(row.refs))) continue;
            const forms = [['model', row.text], ['generated-kana', row.hira]];
            if (pageName === 'practice5.2') forms.push(...(row.answerRule?.accepted || []).map(input => ['registered-accepted', input]));
            for (const [kind, input] of forms) {
              if (!input) continue;
              checks.push({ id: row.id, kind, input, result: audit.evaluateAnswer(input, row) });
            }
          }
          return { checks, rowCount: rows.length, style };
        }, { pageName, style });
        const badBaseline = check.checks.filter(item => item.result !== 'accepted');
        assert.deepEqual(badBaseline, [], `${pageName} ${style}: every row model and generated kana should be accepted`);
        pageBaseline += check.checks.length;
        pageModelKana += check.checks.filter(item => item.kind !== 'registered-accepted').length;
        pageRegisteredAccepted += check.checks.filter(item => item.kind === 'registered-accepted').length;

        if (style === 'informal') {
          const informalQuestions = await page.evaluate(pageName => {
            const audit = window.__sttAudit;
            const rows = [];
            for (let si = 0; si < audit.sections.length; si++) for (const card of audit.rowsFor(si)) for (const row of card) {
              if (row.question && !row.confirmation && row.text) rows.push(row);
            }
            return rows.map(row => {
              const withoutKa = row.text.replace(/か(?=？)/gu, '');
              return {
                id: row.id,
                model: row.text,
                everyQuestionHasKa: !/(?<!か)？/u.test(row.text),
                canonicalAccepted: audit.evaluateAnswer(row.text, row) === 'accepted',
                withoutKaAccepted: audit.evaluateAnswer(withoutKa, row) === 'accepted'
              };
            });
          }, pageName);
          assert.ok(informalQuestions.length > 0, `${pageName}: Informal question rows exist`);
          assert.ok(informalQuestions.every(row => row.everyQuestionHasKa && row.canonicalAccepted && row.withoutKaAccepted), `${pageName}: Informal model uses か？ and accepts answers with or without か; failures: ${JSON.stringify(informalQuestions.filter(row => !row.everyQuestionHasKa || !row.canonicalAccepted || !row.withoutKaAccepted))}`);
        }

        if (pageName === 'practice5.2' && style === 'informal') {
          const informalContract = await page.evaluate(() => {
            const audit = window.__sttAudit;
            const rows = audit.sections.flatMap((_, si) => audit.rowsFor(si).flat());
            const questions = rows.filter(row => row.question);
            const responses = rows.filter(row => row.responsePolarity);
            const byId = new Map(rows.map(row => [row.id, row]));
            const presentNaModels = ['掃除が、得意だ。', '運動が、苦手だ。', '勉強が、嫌いだ。', '宿題が、好きだ。'];
            const twoSentenceModels = [
              'そのコーヒーは、あまくなかった。にがかった。',
              'そのカレーは、からくなかった。あまかった。',
              'そのリンゴは、おいしくなかった。すっぱかった。',
              'せんべいは、あまくなかった。しょっぱかった。'
            ];
            const questionChecks = questions.map(row => ({
              id: row.id,
              model: row.text,
              terminalKaAllowed: row.answerRule.accepted.some(value => /か？$/u.test(value)),
              noKaAccepted: audit.evaluateAnswer(row.text.replace(/か(?=？)/gu, ''), row) === 'accepted',
              canonicalAccepted: audit.evaluateAnswer(row.text, row) === 'accepted',
              formalQuestionRejected: audit.evaluateAnswer(row.text.replace(/？$/u, 'ですか。'), row) === 'mismatch'
            }));
            const responseChecks = responses.map(row => ({
              id: row.id,
              model: row.text,
              noPoliteResponseWord: !/^(?:はい|いいえ)、/u.test(row.text),
              modelAccepted: audit.evaluateAnswer(row.text, row) === 'accepted',
              expectedResponseWordsAccepted: (row.responsePolarity === 'yes' ? ['はい、', 'うん、'] : ['いいえ、', 'いや、']).every(prefix => audit.evaluateAnswer(prefix + row.text, row) === 'accepted')
            }));
            return { questionChecks, responseChecks, presentNaModels: [1, 2, 3, 4].map((n, i) => byId.get(`p52-d3-${n}a`)?.text === presentNaModels[i]), twoSentenceModels: [1, 2, 3, 4].map((n, i) => byId.get(`p52-d5-${n}`)?.text === twoSentenceModels[i]), controls: [...document.querySelectorAll('#speechStyleControl [data-value]')].map(button => button.dataset.value) };
          });
          assert.ok(informalContract.questionChecks.length > 0, 'practice5.2 Informal: questions are registered explicitly');
          assert.ok(informalContract.questionChecks.every(item => item.model.endsWith('か？') && item.terminalKaAllowed && item.noKaAccepted && item.canonicalAccepted && item.formalQuestionRejected), 'practice5.2 Informal: model uses canonical か？, both か variants are accepted, and formal ですか is rejected');
          assert.ok(informalContract.responseChecks.length > 0 && informalContract.responseChecks.every(item => item.noPoliteResponseWord && item.modelAccepted && item.expectedResponseWordsAccepted), 'practice5.2 Informal: response models omit はい／いいえ while common Informal response words are accepted');
          assert.deepEqual(informalContract.presentNaModels, [true, true, true, true], 'practice5.2 Informal: present な-adjective models use だ');
          assert.deepEqual(informalContract.twoSentenceModels, [true, true, true, true], 'practice5.2 Informal: both clauses in Drill 5 use plain forms');
          assert.deepEqual(informalContract.controls, ['formal', 'informal', 'casual'], 'practice5.2 exposes all three completed speech styles');
          await page.evaluate(() => window.__sttAudit.setStyle('formal'));
          await page.click('#speechStyleControl [data-value="informal"]');
          const examples = await page.locator('.example-box .p81-example-row .p00-model-text').allTextContents();
          assert.ok(examples.some(text => text.includes('ラーメンは、おいしかったか？')), 'practice5.2 Informal: Ex2 Q switches to canonical Informal question');
          assert.ok(examples.some(text => text.includes('子供のころ、ビデオゲームが下手だったか？')), 'practice5.2 Informal: Ex4 Q switches to canonical Informal past question');
          assert.ok(examples.some(text => text.includes('おいしかった。')), 'practice5.2 Informal: Ex answers switch to plain response models');
        }

        if (pageName === 'practice5.2' && style === 'casual') {
          const casualContract = await page.evaluate(() => {
            const audit = window.__sttAudit;
            const rows = audit.sections.flatMap((_, si) => audit.rowsFor(si).flat());
            const questions = rows.filter(row => row.question);
            const responses = rows.filter(row => row.responsePolarity);
            const byId = new Map(rows.map(row => [row.id, row]));
            return {
              questions: questions.map(row => ({
                model: row.text,
                terminalKaRejected: audit.evaluateAnswer(row.text.replace(/？$/u, 'か？'), row) === 'mismatch',
                noYParticle: !/よ/u.test(row.text),
                modelAccepted: audit.evaluateAnswer(row.text, row) === 'accepted'
              })),
              responses: responses.map(row => ({
                polarity: row.responsePolarity,
                model: row.text,
                modelAccepted: audit.evaluateAnswer(row.text, row) === 'accepted',
                casualResponseWords: (row.responsePolarity === 'yes' ? ['うん、'] : ['ううん、', 'いや、']).every(prefix => audit.evaluateAnswer(prefix + row.text.replace(/^(?:うん|ううん)、/u, ''), row) === 'accepted'),
                formalResponseWordRejected: audit.evaluateAnswer((row.responsePolarity === 'yes' ? 'はい、' : 'いいえ、') + row.text.replace(/^(?:うん|ううん)、/u, ''), row) === 'mismatch',
                particleVariantsAccepted: ['よ。', 'ね。', 'よね。'].every(end => audit.evaluateAnswer(row.text.replace(/よ。$/u, end), row) === 'accepted')
              })),
              d5: [1, 2, 3, 4].map(n => byId.get(`p52-d5-${n}`)?.text),
              controls: [...document.querySelectorAll('#speechStyleControl [data-value]')].map(button => button.dataset.value)
            };
          });
          assert.ok(casualContract.questions.length > 0 && casualContract.questions.every(item => item.model.endsWith('？') && item.terminalKaRejected && item.noYParticle && item.modelAccepted), 'practice5.2 Casual: question models use ？ without よ, and reject terminal か');
          assert.ok(casualContract.responses.length > 0 && casualContract.responses.every(item => item.modelAccepted && item.casualResponseWords && item.formalResponseWordRejected && item.particleVariantsAccepted), 'practice5.2 Casual: response words and terminal particle variants follow common rules');
          assert.deepEqual(casualContract.d5, [
            'そのコーヒーは、あまくなかったよ。にがかったよ。',
            'そのカレーは、からくなかったよ。あまかったよ。',
            'そのリンゴは、おいしくなかったよ。すっぱかったよ。',
            'せんべいは、あまくなかったよ。しょっぱかったよ。'
          ], 'practice5.2 Casual: both clauses of each Drill 5 model use Casual forms');
          await page.evaluate(() => window.__sttAudit.setStyle('formal'));
          await page.click('#speechStyleControl [data-value="casual"]');
          const examples = await page.locator('.example-box .p81-example-row .p00-model-text').allTextContents();
          assert.ok(examples.some(text => text.includes('ラーメンは、おいしかった？')), 'practice5.2 Casual: Ex2 question uses plain question model');
          assert.ok(examples.some(text => text.includes('うん、おいしかったよ。')), 'practice5.2 Casual: Ex positive response uses Casual form');
          assert.ok(examples.some(text => text.includes('ううん、おいしくなかったよ。')), 'practice5.2 Casual: Ex negative response uses Casual form');
        }

        const negativeStateChecks = await page.evaluate(pageName => {
          const audit = window.__sttAudit;
          const sectionCount = pageName === 'practice8.2' ? 4 : pageName === 'practice5.3' ? 1 : audit.sections.length;
          if (pageName === 'practice8.2') for (let i = 0; i < 5; i++) audit.choices.set(`yn-${i}-a`, 'no');
          else for (const section of audit.sections || []) for (const card of section.cards || []) for (const spec of card) if (spec.yn) audit.choices.set(spec.id, 'no');
          const checks = [];
          for (let si = 0; si < sectionCount; si++) for (const card of audit.rowsFor(si)) for (const row of card) {
            if (!row.yn || row.unselected || (!row.answerRule && !Array.isArray(row.refs))) continue;
            for (const [kind, input] of [['model', row.text], ['generated-kana', row.hira]]) if (input) checks.push({ id: row.id, kind, input, result: audit.evaluateAnswer(input, row) });
          }
          return checks;
        }, pageName);
        assert.deepEqual(negativeStateChecks.filter(item => item.result !== 'accepted'), [], `${pageName} ${style}: negative Y/N selection models and generated kana should be accepted`);
        pageBaseline += negativeStateChecks.length;
        pageModelKana += negativeStateChecks.length;

        if (pageName === 'practice5.2') {
          const oppositePolarity = await page.evaluate(() => {
            const audit = window.__sttAudit;
            const cases = [];
            for (let si = 0; si < audit.sections.length; si++) {
              const cards = audit.sections[si].cards || [];
              for (let ci = 0; ci < cards.length; ci++) {
                const spec = cards[ci].find(item => item.yn && item.responseRules);
                if (!spec) continue;
                audit.choices.set(spec.id, 'yes');
                const yes = audit.rowsFor(si)[ci].find(row => row.id === spec.id);
                audit.choices.set(spec.id, 'no');
                const no = audit.rowsFor(si)[ci].find(row => row.id === spec.id);
                for (const [selected, opposite] of [[yes, no], [no, yes]]) {
                  for (const input of selected.answerRule.accepted) {
                    cases.push({ id: spec.id, selected: selected.answer, input, result: audit.evaluateAnswer(input, opposite) });
                  }
                }
              }
            }
            return cases;
          });
          assert.ok(oppositePolarity.length > 0, 'practice5.2: selected Y/N states expose opposite-polarity controls');
          assert.deepEqual(oppositePolarity.filter(item => item.result !== 'mismatch'), [], `practice5.2 ${style}: every accepted answer candidate for one polarity is rejected under the opposite selected polarity`);
          pagePolarityRejections += oppositePolarity.length;
        }

        if (style === 'formal' && pageName === 'practice0.0') {
          const controls = await page.evaluate(() => {
            const audit = window.__sttAudit;
            const row = audit.rowsFor(6)[0][0];
            return {
              id: row.id,
              monthVariant: audit.evaluateAnswer('4月は、暖かくないです。', row),
              wrongAdjective: audit.evaluateAnswer('4月は、寒くないです。', row)
            };
          });
          assert.equal(controls.monthVariant, 'accepted', 'practice0.0 p00-dr7-1: numeric month form is accepted');
          assert.equal(controls.wrongAdjective, 'mismatch', 'practice0.0 p00-dr7-1: wrong adjective remains rejected');
          pageOrthography += 2;
        }

        if (style === 'formal' && pageName === 'practice5.3') {
          const controls = await page.evaluate(() => {
            const audit = window.__sttAudit;
            const cases = [
              ['p53-d1-1','samui','四月は、寒いです。','四月は、寒かったです。','4月は、涼しいです。','4月は、涼しかったです。'],
              ['p53-d1-2','atatakai','四月は、暖かくないです。','四月は、暖かくなかったです。','4月は、暑くないです。','4月は、暑くなかったです。'],
              ['p53-d1-3','atsui','九月は、暑いです。','九月は、暑かったです。','9月は、暖かいです。','9月は、暖かかったです。'],
              ['p53-d1-4','suzushii','九月は、涼しくないです。','九月は、涼しくなかったです。','9月は、寒くないです。','9月は、寒くなかったです。'],
              ['p53-d1-5','samui','今日は、寒いです。','今日は、寒かったです。','今日は、冷たいです。','今日は、冷たかったです。'],
              ['p53-d1-6','tsumetai','おにいさんは、冷たい人です。','おにいさんは、冷たい人でした。','おにいさんは、寒い人です。','おにいさんは、寒い人でした。'],
              ['p53-d1-7','tsumetai','このお茶は、冷たいです。','このお茶は、冷たかったです。','このお茶は、寒いです。','このお茶は、寒かったです。'],
              ['p53-d1-8','tsumetai','このお酒は、冷たいです。','このお酒は、冷たかったです。','このお酒は、涼しいです。','このお酒は、涼しかったです。'],
              ['p53-d1-9','kakkoii','そのがくせいは、かっこいいです。','そのがくせいは、かっこよかったです。','そのがくせいは、すずしいです。','そのがくせいは、すずしかったです。'],
              ['p53-d1-10','sono_tokei','そのとけいは、古いです。','そのとけいは、古かったです。','その人は、古いです。','その人は、古かったです。']
            ];
            return cases.flatMap(([id, choice, present, past, wrongPresent, wrongPast]) => ['present','past'].map(tense => {
              audit.choices.set(`select:${id}`, choice);
              audit.choices.set(`tense:${id}`, tense);
              const row = audit.rowsFor(0).flat().find(candidate => candidate.id === id);
              const expectedModel = tense === 'past' ? past : present;
              return {
                id, tense,
                expectedModel,
                actualModel: row.text,
                modelMatches: row.text === expectedModel,
                modelAccepted: audit.evaluateAnswer(row.text,row),
                kanaAccepted: audit.evaluateAnswer(row.hira,row),
                rejected: audit.evaluateAnswer(tense === 'past' ? wrongPast : wrongPresent,row)
              };
            }));
          });
          for (const item of controls) {
            assert.equal(item.modelMatches, true, `practice5.3 ${item.id} ${item.tense}: expected ${item.expectedModel}, got ${item.actualModel}`);
            assert.equal(item.modelAccepted, 'accepted', `practice5.3 ${item.id} ${item.tense}: generated model is accepted`);
            assert.equal(item.kanaAccepted, 'accepted', `practice5.3 ${item.id} ${item.tense}: generated kana form is accepted`);
            assert.equal(item.rejected, 'mismatch', `practice5.3 ${item.id}: wrong adjective remains rejected`);
          }
          pageOrthography += controls.length * 4;
        }

        if (pageName === 'practice5.2' && style === 'formal') {
          const controls = await page.evaluate(() => {
            const audit = window.__sttAudit;
            const cases = [
              ['p52-d2-1-q', '3月は、寒かったですか。', '三月は、暑かったですか。'],
              ['p52-d2-2-q', '4月は、暖かかったですか。', '四月は、寒かったですか。'],
              ['p52-d2-3-q', '8月は、暑かったですか。', '八月は、涼しかったですか。'],
              ['p52-d2-4-q', '9月は、涼しかったですか。', '九月は、暑かったですか。']
            ];
            const rows = new Map(audit.rowsFor(1).flat().map(row => [row.id, row]));
            return cases.map(([id, positive, negative]) => ({id, positive: audit.evaluateAnswer(positive, rows.get(id)), negative: audit.evaluateAnswer(negative, rows.get(id))}));
          });
          for (const item of controls) {
            assert.equal(item.positive, 'accepted', `practice5.2 ${item.id}: numeral month orthography accepted`);
            assert.equal(item.negative, 'mismatch', `practice5.2 ${item.id}: wrong month adjective rejected`);
          }
          pageOrthography += controls.length;
        }

        const known = variants[pageName] || [];
        // Human-confirmed transcripts were captured from the page's default
        // formal speech style. Keep those literal raw cases tied to that style.
        if (known.length && style === 'formal') {
          const results = await page.evaluate(({ style, known }) => {
            const audit = window.__sttAudit;
            const byId = new Map();
            for (let si = 0; si < audit.sections.length; si++) for (const card of audit.rowsFor(si)) for (const row of card) byId.set(row.id, row);
            return known.map(([id, positive, negative]) => {
              const row = byId.get(id);
              if (!row) return { id, missing: true };
              const rawBefore = positive;
              const key = audit.keyFor ? audit.keyFor(row) : row.id;
              if (audit.saved instanceof Map) audit.saved.set(key, { raw: positive });
              const positiveResult = audit.evaluateAnswer(positive, row);
              const negativeResult = audit.evaluateAnswer(negative, row);
              const rawAfter = audit.saved instanceof Map ? audit.saved.get(key)?.raw : positive;
              return { id, positive, positiveResult, negative, negativeResult, rawPreserved: rawBefore === rawAfter };
            });
          }, { style, known });
          for (const result of results) {
            assert.equal(result.missing, undefined, `${pageName} ${style}: case row ${result.id} exists`);
            assert.equal(result.positiveResult, 'accepted', `${pageName} ${style} ${result.id}: confirmed raw STT accepted: ${result.positive}`);
            assert.equal(result.negativeResult, 'mismatch', `${pageName} ${style} ${result.id}: negative control rejected: ${result.negative}`);
            assert.equal(result.rawPreserved, true, `${pageName} ${style} ${result.id}: raw STT unchanged`);
          }
          pagePositives += results.length;
          pageNegatives += results.length;
        }
      }
      assert.deepEqual(errors, [], `${pageName}: no page errors`);
      baselineCount += pageBaseline;
      positiveCount += pagePositives;
      negativeCount += pageNegatives;
      orthographyCount += pageOrthography;
      summary.push({ page: pageName, modelAndGeneratedKanaChecks: pageModelKana, registeredAcceptedCandidateChecks: pageRegisteredAccepted, confirmedRawCases: pagePositives, negativeControlCases: pageNegatives, orthographyAcceptedAndRejected: pageOrthography, oppositeYNPolarityRejected: pagePolarityRejections, pageErrors: errors.length });
      await page.close();
    }
  } finally {
    await browser.close();
  }
  console.log(JSON.stringify({ summary, totals: { modelAndGeneratedKana: baselineCount - summary.reduce((sum, item) => sum + item.registeredAcceptedCandidateChecks, 0), registeredAcceptedCandidates: summary.reduce((sum, item) => sum + item.registeredAcceptedCandidateChecks, 0), confirmedPositive: positiveCount, negativeControls: negativeCount, orthographyAcceptedAndRejected: orthographyCount, oppositeYNPolarityRejected: summary.reduce((sum, item) => sum + item.oppositeYNPolarityRejected, 0) } }, null, 2));
})().catch(error => { console.error(error); process.exitCode = 1; });
