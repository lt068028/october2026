// Independent template contract test for Practice 0.0 (Japanese) and Übung 0.0 (German).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');

const root = path.resolve(__dirname, '..');
const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.svg': 'image/svg+xml'
};

(async () => {
    const browser = await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
        headless: true,
        args: ['--no-sandbox']
    });
    let count = 0;
    const eq = (a, b, label) => { assert.deepEqual(a, b, label); count++; };

    async function openWithHook(htmlName, jsName, hookName, hookExpr) {
        const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        await page.route('http://tpl.test/**', route => {
            const pathname = new URL(route.request().url()).pathname;
            const filePath = path.join(root, pathname);
            if (!fs.existsSync(filePath)) return route.fulfill({ status: 404, body: '' });
            let body = fs.readFileSync(filePath);
            if (pathname.endsWith('/' + jsName)) {
                let s = body.toString('utf8');
                const i = s.lastIndexOf('})();');
                if (i !== -1) {
                    s = s.slice(0, i) + `window.${hookName}=${hookExpr};` + s.slice(i);
                    body = s;
                }
            }
            const ext = path.extname(filePath);
            return route.fulfill({ body, contentType: mimeTypes[ext] || 'application/octet-stream' });
        });
        await page.goto(`http://tpl.test/${htmlName}`);
        return { page, errors };
    }

    // -----------------------------------------------------------------
    // 1. Practice 0.0 (Japanese Template)
    // -----------------------------------------------------------------
    const { page: p00, errors: p00Errors } = await openWithHook(
        'practice0.0.html',
        'practice0.0.js',
        'audit00',
        '{rowsFor,evaluateAnswer,saved,render,speechText}'
    );
    eq(p00Errors, [], 'P0.0 loads without page errors');

    const p00Result = await p00.evaluate(() => {
        const a = window.audit00;
        const rDecl = a.rowsFor(0)[0][0]; // これ / テスト / する -> テストをします。
        const rQues = a.rowsFor(1)[0][0]; // もう / コーヒー / 飲む -> もうコーヒーを飲みましたか。

        // 1. Three-stage classification
        const acc = a.evaluateAnswer('テストをします', rDecl);
        const inc = a.evaluateAnswer('テストを', rDecl);
        const mis = a.evaluateAnswer('テストを食べます', rDecl);

        // 2. Question mark preservation & Formal か+よ/ね/よね rejection
        const declWithQ = a.evaluateAnswer('テストをします？', rDecl);
        const quesWithQ = a.evaluateAnswer('もうコーヒーを飲みましたか？', rQues);
        const quesNoQ = a.evaluateAnswer('もうコーヒーを飲みましたか', rQues);
        const quesKaParticles = [
            a.evaluateAnswer('もうコーヒーを飲みましたかよ', rQues),
            a.evaluateAnswer('もうコーヒーを飲みましたかね', rQues),
            a.evaluateAnswer('もうコーヒーを飲みましたかよね', rQues)
        ];

        // 3. Fillers: あの/まあ kept, えーと stripped at start
        const keepAno = DrillAnswer.stripSpeechFillers('あの人は学生です', 'ja');
        const keepMaa = DrillAnswer.stripSpeechFillers('まあまあです', 'ja');
        const stripEeto = DrillAnswer.stripSpeechFillers('えーとテストをします', 'ja');

        // 4. C4 collapseAdjacentRepeats removed
        const noCollapse = typeof DrillAnswer.collapseAdjacentRepeats === 'undefined';
        const iroiro = a.evaluateAnswer('いろいろ', rDecl);

        // 5. Self-consistency across all styles (kanji & hira)
        const styles = ['formal', 'informal', 'casual'];
        const selfFailures = [];
        const kanjiInHira = [];
        for (const style of styles) {
            document.querySelector(`#speechStyleControl [data-value="${style}"]`)?.click();
            for (let si = 0; si < 2; si++) {
                for (const card of a.rowsFor(si)) {
                    for (const r of card) {
                        if (r.text && a.evaluateAnswer(r.text, r) !== 'accepted') {
                            selfFailures.push({ style, id: r.id, text: r.text });
                        }
                        if (r.hira && a.evaluateAnswer(r.hira, r) !== 'accepted') {
                            selfFailures.push({ style, id: r.id, hira: r.hira });
                        }
                        if (r.hira && /[\u4E00-\u9FFF]/.test(r.hira)) {
                            kanjiInHira.push({ style, id: r.id, hira: r.hira });
                        }
                    }
                }
            }
        }

        // 6. Casual sentence-final particles (none / よ / ね / よね) & particle-retained/omitted
        document.querySelector('#speechStyleControl [data-value="casual"]')?.click();
        const casRow = a.rowsFor(0)[0][0];
        const casBegin = a.rowsFor(0)[1][0];
        const casParticles = [
            a.evaluateAnswer('テストする', casRow),
            a.evaluateAnswer('テストするよ', casRow),
            a.evaluateAnswer('テストするね', casRow),
            a.evaluateAnswer('テストするよね', casRow),
            a.evaluateAnswer('テストをするよ', casRow),
            a.evaluateAnswer('テストするよ', casRow),
            a.evaluateAnswer('テストをはじめるよ', casBegin),
            a.evaluateAnswer('テストはじめるよ', casBegin)
        ];

        // 7. Hiragana Only keeps katakana & Script Mode does not alter evaluation
        document.querySelector('#speechStyleControl [data-value="formal"]')?.click();
        const keepsKatakana = a.rowsFor(0)[0][0].hira.includes('テスト')
            && a.rowsFor(1)[0][0].hira.includes('コーヒー')
            && a.rowsFor(1)[1][0].hira.includes('ウィーン');
        document.querySelector('#scriptModeControl [data-value="kanji"]')?.click();
        const evalKanji = a.evaluateAnswer('テストをします', a.rowsFor(0)[0][0]);
        document.querySelector('#scriptModeControl [data-value="hiragana"]')?.click();
        const evalHira = a.evaluateAnswer('テストをします', a.rowsFor(0)[0][0]);
        const ttsKanji = a.speechText(a.rowsFor(0)[0][0].text);
        document.querySelector('#scriptModeControl [data-value="kanji"]')?.click();
        const ttsHiraSwitch = a.speechText(a.rowsFor(0)[0][0].text);
        document.querySelector('#scriptModeControl [data-value="hiragana"]')?.click();

        // 8. Shared kanji-to-reading dictionary (テストを始めます)
        const rBegin = a.rowsFor(0)[1][0];
        const beginKanji = a.evaluateAnswer('テストを始めます', rBegin);

        // 9. Mismatch display: no permanent Keep going! text, Fire icon has tooltip
        a.saved.set(rDecl.id + ':fixed', {
            raw: 'テストを食べます',
            judgment: 'mismatch',
            answerCandidates: rDecl.answerRule.accepted
        });
        a.render();
        const rowEl = document.querySelector(`tr[data-row="${rDecl.id}"] .result-text`);
        const hasKeepGoingText = Array.from(rowEl?.querySelectorAll('*') || []).some(el => !el.classList.contains('custom-tip-box') && Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.includes('Keep going!')));
        const fireTip = rowEl?.querySelector('.feedback-retry-label .custom-tip-box')?.textContent || '';

        return {
            acc, inc, mis, declWithQ, quesWithQ, quesNoQ, quesKaParticles,
            keepAno, keepMaa, stripEeto, noCollapse, iroiro,
            selfFailures, kanjiInHira, casParticles,
            keepsKatakana, evalKanji, evalHira, ttsKanji, ttsHiraSwitch, beginKanji,
            hasKeepGoingText, fireTip
        };
    });

    eq(p00Result.acc, 'accepted', 'P0.0 three-stage accepted');
    eq(p00Result.inc, 'incomplete', 'P0.0 three-stage incomplete');
    eq(p00Result.mis, 'mismatch', 'P0.0 three-stage mismatch');
    eq(p00Result.declWithQ, 'mismatch', 'P0.0 declarative + ？ is mismatch');
    eq(p00Result.quesWithQ, 'accepted', 'P0.0 question + ？ is accepted');
    eq(p00Result.quesNoQ, 'accepted', 'P0.0 question without ？ is accepted');
    eq(p00Result.quesKaParticles, ['mismatch', 'mismatch', 'mismatch'], 'P0.0 Formal question + かよ/かね/かよね is mismatch');
    eq(p00Result.keepAno, 'あの人は学生です', 'P0.0 keeps あの');
    eq(p00Result.keepMaa, 'まあまあです', 'P0.0 keeps まあ');
    eq(p00Result.stripEeto, 'テストをします', 'P0.0 strips leading えーと');
    eq(p00Result.noCollapse, true, 'C4 collapseAdjacentRepeats removed');
    eq(p00Result.selfFailures, [], 'P0.0 all models across all styles self-evaluate as accepted');
    eq(p00Result.kanjiInHira, [], 'P0.0 Hiragana Only has no kanji');
    eq(p00Result.casParticles, Array(8).fill('accepted'), 'P0.0 Casual accepts none/よ/ね/よね and particle-retained/omitted');
    eq(p00Result.keepsKatakana, true, 'P0.0 Hiragana Only keeps katakana');
    eq(p00Result.evalKanji, 'accepted', 'P0.0 Script Mode kanji evaluation');
    eq(p00Result.evalHira, 'accepted', 'P0.0 Script Mode hiragana evaluation');
    eq(p00Result.ttsKanji, p00Result.ttsHiraSwitch, 'P0.0 TTS input is invariant across Script Mode');
    eq(p00Result.beginKanji, 'accepted', 'P0.0 shared kanji-to-reading dictionary accepts テストを始めます');
    eq(p00Result.hasKeepGoingText, false, 'P0.0 Mismatch has no permanent Keep going! text');
    eq(p00Result.fireTip, 'Keep going!', 'P0.0 Mismatch Fire icon has Keep going! tooltip');

    // P0.0 TTS mock verification: Hiragana Only preserves kanji TTS, Speech Style updates utterance text
    await p00.evaluate(() => {
        window.__ttsCalls = [];
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel = () => {};
            window.speechSynthesis.speak = (u) => { window.__ttsCalls.push({ text: u.text, lang: u.lang }); };
        } else {
            window.SpeechSynthesisUtterance = function (text) { this.text = text; this.lang = ''; };
            window.speechSynthesis = {
                cancel() {},
                speak(u) { window.__ttsCalls.push({ text: u.text, lang: u.lang }); },
                getVoices() { return []; }
            };
        }
    });
    await p00.locator('#scriptModeControl [data-value="hiragana"]').click();
    await p00.locator('#drill2 .drill-listen-btn').first().click();
    const p00HiraTts = await p00.evaluate(() => window.__ttsCalls.slice(-1)[0]);
    assert.ok(p00HiraTts && p00HiraTts.text.includes('飲みましたか'), 'P0.0 Hiragana Only TTS still receives kanji 飲みましたか');
    count++;

    const expectedStyleTts = [
        ['formal', 'もう、コーヒーを、飲みましたか。'],
        ['informal', 'もう、コーヒーを、飲んだ？'],
        ['casual', 'もう、コーヒー、飲んだ？']
    ];
    for (const [styleVal, expectedText] of expectedStyleTts) {
        await p00.locator(`#speechStyleControl [data-value="${styleVal}"]`).click();
        await p00.locator('#drill2 .drill-listen-btn').first().click();
        const call = await p00.evaluate(() => window.__ttsCalls.slice(-1)[0]);
        eq(call && call.text, expectedText, `P0.0 ${styleVal} TTS receives ${expectedText}`);
    }
    await p00.close();

    // -----------------------------------------------------------------
    // 2. Übung 0.0 / D0.0 (German Template)
    // -----------------------------------------------------------------
    const d00Html = fs.readFileSync(path.join(root, 'uebung0.0.html'), 'utf8');
    global.window = global;
    require(path.join(root, 'drill-answer-rules.js'));
    global.DrillAnswer = global.window.DrillAnswer;
    const d00Module = require(path.join(root, 'uebung0.0.js'));
    for (const script of ['semantic-display.js', 'conversation-display.js', 'question-indicator.js', 'answer-icons.js', 'settings-appearance.js', 'content-layout.js']) {
        assert.ok(d00Html.includes(script), `D0.0 HTML includes ${script}`);
        count++;
    }
    assert.ok(!d00Html.includes('stt-display.js'), 'D0.0 HTML excludes Japanese-only stt-display.js');
    count++;

    // Question mark preservation
    const d00Ques = d00Module.drillsData[0].items[0];
    const d00Decl = d00Module.drillsData[0].items[1];
    eq(d00Module.evaluateGermanAnswer(d00Decl.model + '?', d00Decl, 'DE').judgment, 'mismatch', 'D0.0 declarative + ? is mismatch');
    eq(d00Module.evaluateGermanAnswer(d00Ques.model, d00Ques, 'DE').judgment, 'accepted', 'D0.0 question + ? is accepted');
    eq(d00Module.evaluateGermanAnswer(d00Ques.model.replace(/[?？]+$/, ''), d00Ques, 'DE').judgment, 'accepted', 'D0.0 question without ? is accepted');

    // Pattern A (d2_1, d2_2) & Pattern B (d2_3)
    const d2_1 = d00Module.drillsData[1].items[0];
    const d2_3 = d00Module.drillsData[1].items[2];
    const d2_1AtOnDe = d00Module.evaluateGermanAnswer('Kaufst du heute Erdäpfel?', d2_1, 'DE');
    eq(d2_1AtOnDe.judgment, 'accepted', 'D0.0 Pattern A accepts AT vocabulary on DE');
    eq(d2_1AtOnDe.supplement, '🇩🇪 ' + d2_1.regionalModels.DE, 'D0.0 Pattern A returns DE supplement');
    eq(d2_3.articleMarkers[3], 'd+', 'D0.0 Pattern B uses d+ article marker');
    eq(d2_3.regionalCuePlaces, undefined, 'D0.0 Pattern B omits regionalCuePlaces');
    const d2_3AtOnDe = d00Module.evaluateGermanAnswer('Gehst du heute in die Arbeit?', d2_3, 'DE');
    eq(d2_3AtOnDe.judgment, 'accepted', 'D0.0 Pattern B accepts AT expression on DE');
    eq(d2_3AtOnDe.supplement, '🇩🇪 ' + d2_3.regionalModels.DE, 'D0.0 Pattern B returns DE supplement');

    // Tooltip compliance
    eq(d00Module.getRegionalVocabularyDetail(d2_3, 2, 'DE'), '', 'D0.0 heute tooltip has no Sg./Pl. detail');
    eq(d00Module.getRegionalVocabularyDetail(d2_3, 3, 'DE'), '', 'D0.0 noun tooltip has no Sg./Pl. detail');

    // Browser check for D0.0: alt-line, Mismatch Fire tooltip, subRow
    const { page: d00Page, errors: d00Errors } = await openWithHook(
        'uebung0.0.html',
        'uebung0.0.js',
        'auditD00',
        '{}'
    );
    eq(d00Errors, [], 'D0.0 loads without page errors');
    const d00AltCount = await d00Page.locator('#drill2 .uebung-cue-alt-line').count();
    eq(d00AltCount >= 2, true, 'D0.0 Drill 2 renders .uebung-cue-alt-line for Pattern A');

    // D0.0 TTS mock verification: DE / AT / CH region switching updates utterance text and lang
    await d00Page.evaluate(() => {
        window.__d00TtsCalls = [];
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel = () => {};
            window.speechSynthesis.speak = (u) => { window.__d00TtsCalls.push({ text: u.text, lang: u.lang }); };
        } else {
            window.SpeechSynthesisUtterance = function (text) { this.text = text; this.lang = ''; };
            window.speechSynthesis = {
                cancel() {},
                speak(u) { window.__d00TtsCalls.push({ text: u.text, lang: u.lang }); },
                getVoices() { return []; }
            };
        }
    });
    const d00ExpectedRegions = [
        ['DE', 'de-DE', d2_1.regionalModels.DE],
        ['AT', 'de-AT', d2_1.regionalModels.AT],
        ['CH', 'de-CH', d2_1.regionalModels.CH]
    ];
    for (const [reg, expectedLang, expectedDr2Text] of d00ExpectedRegions) {
        await d00Page.locator(`[data-value="${reg}"]`).click();
        await d00Page.locator('#drill1 .example-box button').first().click();
        const exCall = await d00Page.evaluate(() => window.__d00TtsCalls.slice(-1)[0]);
        eq(exCall && exCall.lang, expectedLang, `D0.0 ${reg} Example TTS lang is ${expectedLang}`);
        await d00Page.locator('#drill2 .drill-listen-btn').first().click();
        const dr2Call = await d00Page.evaluate(() => window.__d00TtsCalls.slice(-1)[0]);
        eq(dr2Call && dr2Call.lang, expectedLang, `D0.0 ${reg} Drill 2 TTS lang is ${expectedLang}`);
        eq(dr2Call && dr2Call.text, expectedDr2Text, `D0.0 ${reg} Drill 2 TTS text is ${expectedDr2Text}`);
    }
    await d00Page.close();

    await browser.close();
    console.log('PASS p00-d00-template', count);
})().catch(e => {
    console.error(e);
    process.exit(1);
});
