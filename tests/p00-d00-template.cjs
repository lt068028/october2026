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
    const settle = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));

    async function openWithHook(htmlName, jsName, hookName, hookExpr, context = null) {
        const page = context
            ? await context.newPage()
            : await browser.newPage({ viewport: { width: 1440, height: 1000 } });
        if (context) await page.setViewportSize({ width: 1440, height: 1000 });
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
                } else {
                    const j = s.lastIndexOf('renderAll();');
                    if (j !== -1) {
                        s = s.slice(0, j) + `window.${hookName}=${hookExpr};` + s.slice(j);
                        body = s;
                    }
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
        '{rowsFor,evaluateAnswer,saved,render,showResult,views,speechText,translationControls,translationEligible,TRANSLATION_STORAGE_KEY,TRANSLATION_LANGUAGES,selectedTranslationLanguage,refreshTranslationControls}'
    );
    eq(p00Errors, [], 'P0.0 loads without page errors');
    const p00ScriptLabels = await p00.evaluate(() => {
        const inspectIcon = (selector) => {
            const svg = document.querySelector(selector);
            const texts = Array.from(svg?.querySelectorAll('text') || []).map(text => {
                const rect = text.getBoundingClientRect();
                return {
                    ch: text.textContent,
                    fontSize: parseFloat(text.getAttribute('font-size') || '0'),
                    transform: text.getAttribute('transform') || '',
                    left: rect.left,
                    top: rect.top,
                    width: rect.width,
                    height: rect.height
                };
            });
            const svgRect = svg?.getBoundingClientRect();
            return {
                text: texts.map(item => item.ch).join(''),
                hidden: svg?.getAttribute('aria-hidden') || '',
                viewBox: svg?.getAttribute('viewBox') || '',
                width: svgRect ? Math.round(svgRect.width) : 0,
                height: svgRect ? Math.round(svgRect.height) : 0,
                texts
            };
        };
        return {
            hiragana: Array.from(document.querySelectorAll('#scriptModeControl [data-value="hiragana"]')[0]?.childNodes || []).filter(child => child.nodeType === Node.TEXT_NODE).map(child => child.textContent.trim()).join(''),
            kanaIcon: inspectIcon('#scriptModeControl [data-value="hiragana"] svg'),
            kanjiIcon: inspectIcon('#scriptModeControl [data-value="kanji"] svg')
        };
    });
    eq(p00ScriptLabels.hiragana, 'Hiragana', 'P0.0 Script Mode label is Hiragana');
    eq(p00ScriptLabels.kanaIcon.text, 'あア', 'P0.0 Hiragana Script Mode icon combines あ and ア');
    eq(p00ScriptLabels.kanaIcon.hidden, 'true', 'P0.0 Hiragana Script Mode SVG is decorative to assistive technology');
    eq(p00ScriptLabels.kanaIcon.viewBox, '0 0 24 24', 'P0.0 Hiragana Script Mode SVG uses 24x24 viewBox');
    eq(p00ScriptLabels.kanaIcon.width, 24, 'P0.0 Hiragana Script Mode SVG renders at 24px width');
    eq(p00ScriptLabels.kanaIcon.height, 24, 'P0.0 Hiragana Script Mode SVG renders at 24px height');
    eq(p00ScriptLabels.kanaIcon.texts[0].fontSize > p00ScriptLabels.kanaIcon.texts[1].fontSize, true, 'P0.0 Hiragana icon makes あ larger than ア');
    eq(p00ScriptLabels.kanaIcon.texts[0].top < p00ScriptLabels.kanaIcon.texts[1].top && p00ScriptLabels.kanaIcon.texts[0].left < p00ScriptLabels.kanaIcon.texts[1].left, true, 'P0.0 Hiragana icon arranges あ and ア diagonally');
    eq(p00ScriptLabels.kanaIcon.texts[0].transform.includes('scale(0.62 1)'), true, 'P0.0 Hiragana icon condenses あ horizontally');
    eq(p00ScriptLabels.kanjiIcon.text, 'あ漢', 'P0.0 Kanji Script Mode icon combines あ and 漢');
    eq(p00ScriptLabels.kanjiIcon.hidden, 'true', 'P0.0 Kanji Script Mode SVG is decorative to assistive technology');
    eq(p00ScriptLabels.kanjiIcon.viewBox, '0 0 24 24', 'P0.0 Kanji Script Mode SVG uses 24x24 viewBox');
    eq(p00ScriptLabels.kanjiIcon.width, 24, 'P0.0 Kanji Script Mode SVG renders at 24px width');
    eq(p00ScriptLabels.kanjiIcon.height, 24, 'P0.0 Kanji Script Mode SVG renders at 24px height');
    eq(p00ScriptLabels.kanjiIcon.texts[1].fontSize > p00ScriptLabels.kanjiIcon.texts[0].fontSize, true, 'P0.0 Kanji icon makes 漢 larger than あ');
    eq(p00ScriptLabels.kanjiIcon.texts[0].top < p00ScriptLabels.kanjiIcon.texts[1].top && p00ScriptLabels.kanjiIcon.texts[0].left < p00ScriptLabels.kanjiIcon.texts[1].left, true, 'P0.0 Kanji icon arranges あ and 漢 diagonally');
    eq(p00ScriptLabels.kanjiIcon.texts[0].transform.includes('scale(0.62 1)'), true, 'P0.0 Kanji icon condenses あ horizontally');

    const p00DisplayIcon = await p00.locator('#hintModeControl [data-value="paren"] svg path').getAttribute('d');
    eq(p00DisplayIcon, 'M4 14.25v-1.5h9.725v1.5H4Zm0-3v-1.5h16v1.5H4Z', 'P0.0 Display control uses the requested Material Short Text path');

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

    // P0.0 static translation assistance: Ex is visible; Drill translation appears after STT/error.
    await p00.evaluate(() => {
        window.audit00.saved.clear();
        window.audit00.translationEligible.clear();
        window.audit00.render();
    });
    const DICTIONARY_PATH = 'M160-391h45l23-66h104l24 66h44l-97-258h-46l-97 258Zm81-103 38-107h2l38 107h-78Zm319-70v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-600q-38 0-73 9.5T560-564Zm0 220v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-380q-38 0-73 9t-67 27Zm0-110v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-490q-38 0-73 9.5T560-454ZM260-320q47 0 91.5 10.5T440-278v-394q-41-24-87-36t-93-12q-36 0-71.5 7T120-692v396q35-12 69.5-18t70.5-6Zm260 42q44-21 88.5-31.5T700-320q36 0 70.5 6t69.5 18v-396q-33-14-68.5-21t-71.5-7q-47 0-93 12t-87 36v394Zm-40 118q-48-38-104-59t-116-21q-42 0-82.5 11T100-198q-21 11-40.5-1T40-234v-482q0-11 5.5-21T62-752q46-24 96-36t102-12q58 0 113.5 15T480-740q51-30 106.5-45T700-800q52 0 102 12t96 36q11 5 16.5 15t5.5 21v482q0 23-19.5 35t-40.5 1q-37-20-77.5-31T700-240q-60 0-116 21t-104 59ZM280-499Z';
    const p00TranslationState = await p00.evaluate(() => ({
        examples: Array.from(document.querySelectorAll('.example-box .translation-control')).map(control => ({
            hidden: control.hidden,
            tooltip: control.querySelector('.tooltip-tip')?.textContent || '',
            icon: control.querySelector('.translation-trigger')?.dataset.translationIcon || '',
            iconViewBox: control.querySelector('.translation-icon')?.getAttribute('viewBox') || '',
            iconPathCount: control.querySelectorAll('.translation-icon path').length,
            iconPathD: control.querySelector('.translation-icon path')?.getAttribute('d') || ''
        })),
        drills: Array.from(document.querySelectorAll('.drill-row .translation-control')).map(control => control.hidden),
        drillIcons: {
            drill1: Array.from(document.querySelectorAll('#drill1 .drill-row .translation-trigger')).map(el => el.dataset.translationIcon),
            drill2: Array.from(document.querySelectorAll('#drill2 .drill-row .translation-trigger')).map(el => el.dataset.translationIcon)
        },
        languages: window.audit00.TRANSLATION_LANGUAGES.map(language => language.id)
    }));
    eq(p00TranslationState.examples.length, 10, 'P0.0 has Example translation controls for Ex1(1), Ex3(2), and Ex4(7)');
    eq(p00TranslationState.examples.every(example => !example.hidden), true, 'P0.0 Ex translations are initially visible');
    eq(p00TranslationState.examples[0].tooltip, 'This is a test.', 'P0.0 Ex tooltip shows translated text only without language label');
    eq(p00TranslationState.examples[0].icon, 'dictionary', 'P0.0 Example uses Google Material Symbols Dictionary');
    eq(p00TranslationState.examples[0].iconViewBox, '0 -960 960 960', 'P0.0 translation icon uses the Material Symbols viewBox');
    eq(p00TranslationState.examples[0].iconPathCount, 1, 'P0.0 translation icon contains the Dictionary vector path');
    eq(p00TranslationState.examples[0].iconPathD, DICTIONARY_PATH, 'P0.0 translation icon path matches official Material Symbols Dictionary');
    eq(p00TranslationState.drills.every(hidden => hidden), true, 'P0.0 Drill translations start hidden');
    eq(p00TranslationState.drillIcons.drill1.every(icon => icon === 'dictionary'), true, 'P0.0 Drill 1 uses Google Material Symbols Dictionary');
    eq(p00TranslationState.drillIcons.drill2.every(icon => icon === 'dictionary'), true, 'P0.0 Drill 2 uses Google Material Symbols Dictionary');
    eq(p00TranslationState.languages, ['en', 'de', 'it', 'fr', 'es'], 'P0.0 exposes the five selected translation languages');
    const p00DrillView = await p00.evaluate(() => {
        const a = window.audit00;
        const row = a.rowsFor(0)[0][0];
        const key = row.id + ':fixed';
        a.showResult(key, 'Recording error.');
        const control = document.querySelector(`#drill1 tr[data-row="${row.id}"] .translation-control`);
        const errorShown = a.views?.get?.(key)?.translationControl?.hidden === false || !control?.hidden;
        control?.querySelector('.translation-trigger')?.click();
        control?.querySelector('[data-language="fr"]')?.click();
        const resultRect = control?.closest('.result-main-row')?.getBoundingClientRect();
        const actionGroup = control?.closest('.stt-result-actions');
        const actionRect = actionGroup?.getBoundingClientRect();
        const triggerRect = control?.querySelector('.translation-trigger')?.getBoundingClientRect();
        const rightAligned = Boolean(resultRect && triggerRect && Math.abs(resultRect.right - triggerRect.right) <= 2);
        const actionContainsTranslation = Boolean(actionGroup?.contains(control) && actionRect && triggerRect && triggerRect.left >= actionRect.left && triggerRect.right <= actionRect.right);
        return {
            errorShown,
            stored: localStorage.getItem(a.TRANSLATION_STORAGE_KEY),
            tooltip: control?.querySelector('.tooltip-tip')?.textContent || '',
            frPressed: control?.querySelector('[data-language="fr"]')?.getAttribute('aria-pressed'),
            rightAligned,
            actionContainsTranslation,
            geometry: { result: resultRect && [resultRect.left, resultRect.right], action: actionRect && [actionRect.left, actionRect.right], trigger: triggerRect && [triggerRect.left, triggerRect.right], style: actionGroup && {display:getComputedStyle(actionGroup).display,float:getComputedStyle(actionGroup).float,margin:getComputedStyle(actionGroup).margin, width:getComputedStyle(actionGroup).width, parentDisplay:getComputedStyle(actionGroup.parentElement).display, parentWidth:getComputedStyle(actionGroup.parentElement).width,padding:getComputedStyle(actionGroup.parentElement).padding} }
        };
    });
    eq(p00DrillView.errorShown, true, 'P0.0 translation appears after recording error');
    eq(p00DrillView.stored, 'fr', 'P0.0 selected translation language is saved');
    eq(p00DrillView.tooltip, 'Je passe un test.', 'P0.0 selected language updates tooltip without language label prefix');
    eq(p00DrillView.rightAligned, true, 'P0.0 Drill translation button is aligned to the right edge');
    eq(p00DrillView.actionContainsTranslation, true, 'P0.0 Drill translation is inside the first-line action group');
    const p00ExTooltip = p00.locator('.example-box .translation-tooltip').first();
    await p00ExTooltip.hover();
    await p00.waitForFunction(() => {
        const tip = document.querySelector('.example-box .translation-tooltip .tooltip-tip');
        return tip && getComputedStyle(tip).visibility === 'visible' && parseFloat(getComputedStyle(tip).opacity) >= 0.99;
    }, { timeout: 2000 });
    eq(await p00ExTooltip.locator('.tooltip-tip').textContent(), 'C’est un test.', 'P0.0 translation tooltip appears on mouse hover without language label');
    await p00.mouse.move(1430, 980);
    await p00ExTooltip.evaluate(host => {
        const trigger = host.querySelector('.translation-trigger');
        trigger.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: 20, clientY: 20 }));
        trigger.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: 20, clientY: 20 }));
    });
    eq(await p00ExTooltip.evaluate(host => host.classList.contains('tap-tip-open')), true, 'P0.0 translation tooltip opens on a Touch tap');
    await p00.setViewportSize({ width: 600, height: 900 });
    const p00LayoutAt600 = await p00.evaluate(() => {
        const row = document.querySelector('.p81-example-row');
        const listen = row?.querySelector('.ex-audio-btn')?.getBoundingClientRect();
        const translation = row?.querySelector('.translation-trigger')?.getBoundingClientRect();
        const model = row?.querySelector('.p81-model');
        const modelRect = model?.getBoundingClientRect();
        const textNode = model && [...(function* walk(node) { const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, { acceptNode: text => text.parentElement?.closest('.translation-control') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT }); let text; while ((text = walker.nextNode())) yield text; })(model)][0];
        const range = document.createRange();
        if (textNode) range.selectNodeContents(textNode);
        const modelText = textNode ? range.getBoundingClientRect() : null;
        const overlaps = (a, b) => a && b && a.right > b.left + 0.5 && b.right > a.left + 0.5 && a.bottom > b.top + 0.5 && b.bottom > a.top + 0.5;
        return {
            visible: [listen, translation, modelText].every(rect => rect && rect.width > 0 && rect.height > 0),
            listenTranslationOverlap: overlaps(listen, translation),
            translationModelOverlap: overlaps(translation, modelText),
            rightAligned: Boolean(modelRect && translation && Math.abs(modelRect.right - translation.right) <= 2),
            rightOfModel: Boolean(modelText && translation && translation.left >= modelText.right - 0.5)
        };
    });
    eq(p00LayoutAt600.visible, true, 'P0.0 Example listen, translation, and model remain visible at 600px');
    eq(p00LayoutAt600.listenTranslationOverlap, false, 'P0.0 Example listen and translation do not overlap at 600px');
    eq(p00LayoutAt600.translationModelOverlap, false, 'P0.0 Example translation and model do not overlap at 600px');
    eq(p00LayoutAt600.rightAligned, true, 'P0.0 Example translation button is aligned to the right edge at 600px');
    eq(p00LayoutAt600.rightOfModel, true, 'P0.0 Example translation button sits to the right of model text at 600px');
    await p00.setViewportSize({ width: 1440, height: 1000 });
    const p00MeasuredCue = await p00.evaluate(async () => {
        const root = document.querySelector('.example-box.p81-example');
        const cue = root?.querySelector('.p81-example-cue');
        const original = cue?.innerHTML || '';
        if (cue) cue.textContent = Array.from({ length: 24 }, () => 'キュー語').join('、');
        window.dispatchEvent(new Event('resize'));
        await new Promise(resolve => setTimeout(resolve, 120));
        const cueRect = cue?.getBoundingClientRect();
        const rootRect = root?.getBoundingClientRect();
        const model = root?.querySelector('.p81-model');
        const modelRect = model?.getBoundingClientRect();
        const result = {
            cueTrackOverHalf: Boolean(cueRect && rootRect && cueRect.width > rootRect.width * 0.5),
            modelAfterCue: Boolean(cueRect && modelRect && modelRect.left >= cueRect.right - 0.5),
            modelBelowCue: Boolean(cueRect && modelRect && modelRect.top >= cueRect.bottom - 0.5),
            modelHasPositiveWidth: Boolean(modelRect && modelRect.width > 0),
            mode: model?.dataset.contentModel || '',
            geometry: { rootWidth: rootRect?.width, cueWidth: cueRect?.width, cueTextLength: cue?.textContent.length, cueHtmlLength: cue?.innerHTML.length, rootClass: root?.className, columns: root ? getComputedStyle(root).gridTemplateColumns : '' }
        };
        if (cue) cue.innerHTML = original;
        return result;
    });
    eq(p00MeasuredCue.cueTrackOverHalf, true, 'P0.0 Example measured cue can exceed the former 60% cap when required');
    eq(p00MeasuredCue.modelAfterCue || p00MeasuredCue.modelBelowCue, true, 'P0.0 Example model is placed after or below the measured cue');
    eq(p00MeasuredCue.modelHasPositiveWidth, true, 'P0.0 Example model retains positive residual width');
    eq(['inline', 'below'].includes(p00MeasuredCue.mode), true, 'P0.0 Example records the measured Inline/Stacked decision');
    const p00SttFlow = await p00.evaluate(() => {
        const a = window.audit00;
        const item = a.rowsFor(0)[0][0];
        const key = item.id + ':fixed';
        const raw = 'テストをします、'.repeat(12);
        a.saved.set(key, { raw, judgment: 'accepted', url: 'blob:stt-flow', modelText: item.text, style: 'formal' });
        a.translationEligible.add(item.id);
        a.showResult(key);
        const v = a.views.get(key);
        const range = document.createRange();
        range.selectNodeContents(v.result.querySelector('.feedback-accepted-text') || v.result);
        const lines = [...range.getClientRects()].filter(rect => rect.width > 0 && rect.height > 0).sort((x, y) => x.top - y.top);
        const action = v.sttActions.getBoundingClientRect();
        const textLines = [];
        for (const rect of lines) {
            const existing = textLines.find(line => Math.abs(line.top - rect.top) < 1);
            if (existing) { existing.right = Math.max(existing.right, rect.right); existing.bottom = Math.max(existing.bottom, rect.bottom); }
            else textLines.push({ top: rect.top, right: rect.right, bottom: rect.bottom });
        }
        const order = [...v.sttActions.children].map(element => element.dataset.audioRole || (element.classList.contains('translation-control') ? 'translation' : 'other'));
        a.saved.delete(key);
        a.translationEligible.delete(item.id);
        a.showResult(key);
        return {
            order,
            firstLineAvoidsActions: Boolean(textLines[0] && textLines[0].right <= action.left + 0.5),
            secondLineBelowActions: Boolean(textLines[1] && textLines[1].top >= action.bottom - 0.5),
            secondLineUsesFullWidth: Boolean(textLines[1] && textLines[1].right > action.left + 1),
            hiddenActionsReleaseSpace: getComputedStyle(v.sttActions).display === 'none',
            geometry: { action: [action.left, action.right, action.top, action.bottom], lines: textLines, text: v.result.textContent }
        };
    });
    eq(p00SttFlow.order, ['play', 'translation'], 'P0.0 first-line controls order playback then translation');
    eq(p00SttFlow.firstLineAvoidsActions, true, 'P0.0 STT first line avoids the action group');
    eq(p00SttFlow.secondLineBelowActions, true, 'P0.0 STT second line starts below the full action group height');
    eq(p00SttFlow.secondLineUsesFullWidth, true, 'P0.0 STT second line uses the full result width');
    eq(p00SttFlow.hiddenActionsReleaseSpace, true, 'P0.0 hidden STT actions reserve no width');
    await settle(p00);
    const p00DrillCueTracks = await p00.locator('#drill1 table.recording-table').evaluateAll(tables => {
        const tracks = tables.map(table => parseFloat(table.style.getPropertyValue('--content-cue-width'))).filter(Number.isFinite);
        return { count: tracks.length, spread: tracks.length ? Math.max(...tracks) - Math.min(...tracks) : Infinity };
    });
    eq(p00DrillCueTracks.count > 1, true, 'P0.0 Drill 1 exposes multiple measured question rows');
    eq(p00DrillCueTracks.spread <= .25, true, 'P0.0 questions in one Drill share the longest measured cue track');
    const p00StorageState = await p00.context().storageState();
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

    // Browser check for D0.0: alt-line, Q marker geometry/non-overlap, Mismatch Fire tooltip, subRow
    const sharedLanguageContext = await browser.newContext({ storageState: p00StorageState });
    const { page: d00Page, errors: d00Errors } = await openWithHook(
        'uebung0.0.html',
        'uebung0.0.js',
        'auditD00',
        '{saved,showResult,views,drillsData,evaluateGermanAnswer,translationControls,translationEligible,TRANSLATION_STORAGE_KEY,TRANSLATION_LANGUAGES,D00_TRANSLATIONS}',
        sharedLanguageContext
    );
    eq(d00Errors, [], 'D0.0 loads without page errors');
    await d00Page.setViewportSize({ width: 900, height: 900 });
    await settle(d00Page);
    const d00UserGeometry = await d00Page.evaluate(() => {
        const tables = [...document.querySelectorAll('#drill1 .drill-row table.recording-table')];
        const tracks = tables.map(table => parseFloat(table.style.getPropertyValue('--content-cue-width'))).filter(Number.isFinite);
        const controls = tables.map(table => table.querySelector('.recording-controls')?.getBoundingClientRect()).filter(Boolean);
        const cue = document.querySelector('#drill2 .example-box .drill-example-table .cue-content');
        const cueLines = cue ? [...cue.querySelectorAll('.tooltip-wrap > .target-word, .target-word')]
            .map(element => element.getBoundingClientRect()).filter(rect => rect.width && rect.height)
            .map(rect => Math.round(rect.top)) : [];
        return {
            drillTrackSpread: tracks.length ? Math.max(...tracks) - Math.min(...tracks) : Infinity,
            controlsStartSpread: controls.length ? Math.max(...controls.map(rect => rect.left)) - Math.min(...controls.map(rect => rect.left)) : Infinity,
            exampleCueLineCount: new Set(cueLines).size
        };
    });
    eq(d00UserGeometry.drillTrackSpread <= .25, true, 'D0.0 Drill 1 questions share the longest measured cue track');
    eq(d00UserGeometry.controlsStartSpread <= .25, true, 'D0.0 Drill 1 controls align after the shared cue track');
    eq(d00UserGeometry.exampleCueLineCount, 1, 'D0.0 Ex2 cue stays on one line at 900px');
    await d00Page.setViewportSize({ width: 1440, height: 1000 });
    await settle(d00Page);
    const d00TranslationState = await d00Page.evaluate(() => ({
        examples: Array.from(document.querySelectorAll('.example-box .translation-control')).map(control => ({
            hidden: control.hidden,
            tooltip: control.querySelector('.tooltip-tip')?.textContent || '',
            icon: control.querySelector('.translation-trigger')?.dataset.translationIcon || '',
            svgVisible: (() => { const r = control.querySelector('.translation-icon')?.getBoundingClientRect(); return Boolean(r && r.width > 0 && r.height > 0); })(),
            iconViewBox: control.querySelector('.translation-icon')?.getAttribute('viewBox') || '',
            iconPathCount: control.querySelectorAll('.translation-icon path').length,
            iconPathD: control.querySelector('.translation-icon path')?.getAttribute('d') || ''
        })),
        drills: Array.from(document.querySelectorAll('.drill-row .translation-control')).map(control => control.hidden),
        drillIcons: {
            drill1: Array.from(document.querySelectorAll('#drill1 .drill-row .translation-trigger')).map(el => el.dataset.translationIcon),
            drill2: Array.from(document.querySelectorAll('#drill2 .drill-row .translation-trigger')).map(el => el.dataset.translationIcon)
        },
        languages: window.auditD00.TRANSLATION_LANGUAGES.map(language => ({ id: language.id, label: language.label })),
        japaneseTranslations: ['DE', 'AT', 'CH'].map(variety => window.auditD00.D00_TRANSLATIONS.ex_drill2[variety].ja)
    }));
    eq(d00TranslationState.examples.length, 2, 'D0.0 retains one Ex per Drill with translation controls');
    eq(d00TranslationState.examples.every(example => !example.hidden), true, 'D0.0 Ex translations are initially visible');
    eq(d00TranslationState.examples.every(example => example.svgVisible), true, 'D0.0 Ex translation SVGs render with non-zero bounding rect');
    eq(d00TranslationState.examples.map(example => example.icon), ['dictionary', 'dictionary'], 'D0.0 Ex1 and Ex2 use Google Material Symbols Dictionary');
    eq(d00TranslationState.examples.map(example => example.iconViewBox), ['0 -960 960 960', '0 -960 960 960'], 'D0.0 translation icons use the Material Symbols viewBox');
    eq(d00TranslationState.examples.map(example => example.iconPathCount), [1, 1], 'D0.0 translation icons contain the Dictionary vector path');
    eq(d00TranslationState.examples.map(example => example.iconPathD), [DICTIONARY_PATH, DICTIONARY_PATH], 'D0.0 translation icon paths match official Material Symbols Dictionary');
    eq(d00TranslationState.examples[0].tooltip, 'C’est un test.', 'D0.0 reads the translation language saved on P0.0 without language label prefix');
    eq(d00TranslationState.drills.every(hidden => hidden), true, 'D0.0 Drill translations start hidden');
    eq(d00TranslationState.drillIcons.drill1.every(icon => icon === 'dictionary'), true, 'D0.0 Drill 1 uses Google Material Symbols Dictionary');
    eq(d00TranslationState.drillIcons.drill2.every(icon => icon === 'dictionary'), true, 'D0.0 Drill 2 uses Google Material Symbols Dictionary');
    const d00DisplayIcon = await d00Page.locator('#hintModeControl [data-value="paren"] svg path').getAttribute('d');
    eq(d00DisplayIcon, 'M4 14.25v-1.5h9.725v1.5H4Zm0-3v-1.5h16v1.5H4Z', 'D0.0 Display control uses the requested Material Short Text path');

    // Translation and Fire tooltips must remain active even while Auto-Compare relay playback is running
    const d00RelayTipActive = await d00Page.evaluate(() => {
        const a = window.auditD00;
        a.saved.set('d1_1', { raw: 'Ich esse einen Test.', judgment: 'mismatch', correct: false });
        a.showResult('d1_1');
        const tok = window.DrillTooltips?.beginAudioAction?.();
        const transHost = a.views.get('d1_1').translationControl.querySelector('.translation-tooltip');
        const fireHost = a.views.get('d1_1').result.querySelector('.feedback-retry-label');
        const transSuppressed = transHost?.hasAttribute('data-tip-action-suppressed');
        const fireSuppressed = fireHost?.hasAttribute('data-tip-action-suppressed');
        window.DrillTooltips?.endAudioAction?.(tok);
        a.saved.delete('d1_1');
        a.showResult('d1_1');
        return !transSuppressed && !fireSuppressed;
    });
    eq(d00RelayTipActive, true, 'D0.0 translation and Fire tooltips are not suppressed during relay audio playback');
    eq(d00TranslationState.languages, [
        { id: 'en', label: 'English' },
        { id: 'ja', label: 'Japanese' },
        { id: 'it', label: 'Italiano' },
        { id: 'fr', label: 'Français' },
        { id: 'es', label: 'Español' }
    ], 'D0.0 replaces Deutsch with Japanese in translation language list');
    eq(d00TranslationState.japaneseTranslations, ['携帯電話を持っていますか？', '携帯電話を持っていますか？', '携帯電話を持っていますか？'], 'D0.0 Drill 2 provides Japanese translations across DE/AT/CH');

    // Select Japanese on D0.0 and verify label-free Japanese tooltips
    const d00JapaneseCheck = await d00Page.evaluate(() => {
        const control = document.querySelector('#drill1 .example-box .translation-control');
        control?.querySelector('.translation-trigger')?.click();
        control?.querySelector('[data-language="ja"]')?.click();
        return {
            stored: localStorage.getItem(window.auditD00.TRANSLATION_STORAGE_KEY),
            ex1Tip: document.querySelector('#drill1 .example-box .translation-tooltip .tooltip-tip')?.textContent || '',
            ex2Tip: document.querySelector('#drill2 .example-box .translation-tooltip .tooltip-tip')?.textContent || ''
        };
    });
    eq(d00JapaneseCheck.stored, 'ja', 'D0.0 saves Japanese selection to storage');
    eq(d00JapaneseCheck.ex1Tip, 'これはテストです。', 'D0.0 Ex1 tooltip updates to Japanese without language label');
    eq(d00JapaneseCheck.ex2Tip, '携帯電話を持っていますか？', 'D0.0 Ex2 tooltip updates to Japanese without language label');

    await d00Page.setViewportSize({ width: 600, height: 900 });
    const d00LayoutAt600 = await d00Page.evaluate(() => {
        const row = document.querySelector('#drill1 .drill-example-table tr');
        const controls = row?.querySelector('.example-audio-cell')?.getBoundingClientRect();
        const modelCell = row?.querySelector('.example-model-cell')?.getBoundingClientRect();
        const modelText = row?.querySelector('.example-model-cell .model-text')?.getBoundingClientRect();
        const translation = row?.querySelector('.example-model-cell .translation-trigger')?.getBoundingClientRect();
        const overlaps = (a, b) => a && b && a.right > b.left + 0.5 && b.right > a.left + 0.5 && a.bottom > b.top + 0.5 && b.bottom > a.top + 0.5;
        return {
            controlsVisible: Boolean(controls && controls.width > 0 && controls.height > 0),
            modelVisible: Boolean(modelText && modelText.width > 0 && modelText.height > 0),
            translationVisible: Boolean(translation && translation.width > 0 && translation.height > 0),
            overlap: overlaps(controls, modelCell) || overlaps(modelText, translation),
            rightAligned: Boolean(modelCell && translation && Math.abs(modelCell.right - translation.right) <= 2),
            rightOfModel: Boolean(modelText && translation && translation.left >= modelText.right - 0.5)
        };
    });
    eq(d00LayoutAt600.controlsVisible, true, 'D0.0 Example listen control remains visible at 600px');
    eq(d00LayoutAt600.modelVisible, true, 'D0.0 Example model remains visible at 600px');
    eq(d00LayoutAt600.translationVisible, true, 'D0.0 Example translation button remains visible at 600px');
    eq(d00LayoutAt600.overlap, false, 'D0.0 Example controls, model, and translation do not overlap at 600px');
    eq(d00LayoutAt600.rightAligned, true, 'D0.0 Example translation button is aligned to the right edge at 600px');
    eq(d00LayoutAt600.rightOfModel, true, 'D0.0 Example translation button sits to the right of model text at 600px');
    await d00Page.setViewportSize({ width: 1440, height: 1000 });
    const d00MeasuredLayout = await d00Page.evaluate(async () => {
        const exTable = document.querySelector('#drill1 .example-box .drill-example-table');
        const exCue = exTable?.querySelector('.drill-cue-cell');
        const originalExCue = exCue?.innerHTML || '';
        if (exCue) exCue.textContent = Array.from({ length: 30 }, () => 'キュー語').join('、');
        const drillTable = document.querySelector('#drill1 .drill-row .recording-table');
        const drillCue = drillTable?.querySelector('.drill-cue-cell');
        const originalDrillCue = drillCue?.innerHTML || '';
        if (drillCue) drillCue.textContent = Array.from({ length: 9 }, () => 'Lehrbuch').join(' / ');
        window.dispatchEvent(new Event('resize'));
        await new Promise(resolve => setTimeout(resolve, 120));
        const exCueRect = exCue?.getBoundingClientRect();
        const exRect = exTable?.getBoundingClientRect();
        const exModel = exTable?.querySelector('.example-model-cell');
        const exModelRect = exModel?.getBoundingClientRect();
        const drillRect = drillTable?.getBoundingClientRect();
        const drillCueRect = drillTable?.querySelector('.drill-cue-cell')?.getBoundingClientRect();
        const drillColumns = getComputedStyle(drillTable).gridTemplateColumns.split(/\s+/).map(value => parseFloat(value));
        const result = {
            exampleHasSharedGrid: exTable?.classList.contains('content-example-grid') || false,
            exampleCueOverHalf: Boolean(exCueRect && exRect && exCueRect.width > exRect.width * 0.5),
            exampleModelAfterCue: Boolean(exCueRect && exModelRect && exModelRect.left >= exCueRect.right - 0.5),
            exampleModelHasWidth: Boolean(exModelRect && exModelRect.width > 0),
            drillInline: drillTable?.dataset.contentLayout === 'inline',
            drillCueOverHalf: Boolean(drillCueRect && drillRect && drillCueRect.width > drillRect.width * 0.5),
            drillCueTrack: drillColumns[1] || 0
        };
        if (exCue) exCue.innerHTML = originalExCue;
        if (drillCue) drillCue.innerHTML = originalDrillCue;
        return result;
    });
    eq(d00MeasuredLayout.exampleHasSharedGrid, true, 'D0.0 Example uses the shared measured-grid adapter');
    eq(d00MeasuredLayout.exampleCueOverHalf, true, 'D0.0 Example cue is not capped at 50% or 55%');
    eq(d00MeasuredLayout.exampleModelAfterCue, true, 'D0.0 Example model follows the measured cue track');
    eq(d00MeasuredLayout.exampleModelHasWidth, true, 'D0.0 Example model retains residual width');
    eq(d00MeasuredLayout.drillInline, true, 'D0.0 Drill remains inline when measured required widths fit');
    eq(d00MeasuredLayout.drillCueOverHalf, true, 'D0.0 Drill cue is not capped at 50% or 55%');
    eq(d00MeasuredLayout.drillCueTrack > 0, true, 'D0.0 Drill uses its measured cue track');
    const d00DrillAvailability = await d00Page.evaluate(() => {
        const a = window.auditD00;
        a.showResult('d1_1', 'No transcription available.');
        const errorShown = !a.views.get('d1_1').translationControl.hidden;
        a.saved.set('d1_1', { raw: 'Ich mache einen Test.', judgment: 'accepted', correct: true });
        a.showResult('d1_1');
        const control = a.views.get('d1_1').translationControl;
        const sttShown = !control.hidden;
        const resultRect = control.closest('.result-main-row')?.getBoundingClientRect();
        const actionGroup = control.closest('.stt-result-actions');
        const actionRect = actionGroup?.getBoundingClientRect();
        const triggerRect = control.querySelector('.translation-trigger')?.getBoundingClientRect();
        const rightAligned = Boolean(resultRect && triggerRect && Math.abs(resultRect.right - triggerRect.right) <= 2);
        const actionContainsTranslation = Boolean(actionGroup?.contains(control) && actionRect && triggerRect && triggerRect.left >= actionRect.left && triggerRect.right <= actionRect.right);
        return { errorShown, sttShown, rightAligned, actionContainsTranslation };
    });
    eq(d00DrillAvailability.errorShown, true, 'D0.0 translation appears after empty STT');
    eq(d00DrillAvailability.sttShown, true, 'D0.0 translation appears after recognized text');
    eq(d00DrillAvailability.rightAligned, true, 'D0.0 Drill translation button is aligned to the right edge');
    eq(d00DrillAvailability.actionContainsTranslation, true, 'D0.0 Drill translation is inside the first-line action group');
    const d00SttFlow = await d00Page.evaluate(() => {
        const a = window.auditD00;
        const raw = 'Ich mache heute sehr gerne einen Test und trinke danach Kaffee. '.repeat(5);
        a.saved.set('d1_1', { raw, judgment: 'accepted', correct: true, url: 'blob:d00-stt-flow' });
        a.showResult('d1_1');
        const v = a.views.get('d1_1');
        const range = document.createRange();
        range.selectNodeContents(v.result);
        const rects = [...range.getClientRects()].filter(rect => rect.width > 0 && rect.height > 0).sort((x, y) => x.top - y.top);
        const action = v.sttActions.getBoundingClientRect();
        const lines = [];
        for (const rect of rects) {
            const existing = lines.find(line => Math.abs(line.top - rect.top) < 1);
            if (existing) { existing.right = Math.max(existing.right, rect.right); existing.bottom = Math.max(existing.bottom, rect.bottom); }
            else lines.push({ top: rect.top, right: rect.right, bottom: rect.bottom });
        }
        const order = [...v.sttActions.children].map(element => element.dataset.audioRole || (element.classList.contains('translation-control') ? 'translation' : 'other'));
        a.saved.delete('d1_1');
        a.translationEligible.delete('d1_1');
        a.showResult('d1_1');
        return {
            order,
            firstLineAvoidsActions: Boolean(lines[0] && lines[0].right <= action.left + 0.5),
            secondLineBelowActions: Boolean(lines[1] && lines[1].top >= action.bottom - 0.5),
            secondLineUsesFullWidth: Boolean(lines[1] && lines[1].right > action.left + 1),
            hiddenActionsReleaseSpace: getComputedStyle(v.sttActions).display === 'none'
        };
    });
    eq(d00SttFlow.order, ['play', 'translation'], 'D0.0 first-line controls order playback then translation');
    eq(d00SttFlow.firstLineAvoidsActions, true, 'D0.0 STT first line avoids the action group');
    eq(d00SttFlow.secondLineBelowActions, true, 'D0.0 STT second line starts below the full action group height');
    eq(d00SttFlow.secondLineUsesFullWidth, true, 'D0.0 STT second line uses the full result width');
    eq(d00SttFlow.hiddenActionsReleaseSpace, true, 'D0.0 hidden STT actions reserve no width');
    await d00Page.evaluate(() => { window.auditD00.saved.delete('d1_1'); window.auditD00.showResult('d1_1'); });
    await d00Page.setViewportSize({ width: 1440, height: 1000 });
    const d00AltCount = await d00Page.locator('#drill2 .uebung-cue-alt-line').count();
    eq(d00AltCount >= 2, true, 'D0.0 Drill 2 renders .uebung-cue-alt-line for Pattern A');

    // D0.0 Q marker real-browser visibility, position, and non-overlap (Example + Drill items)
    const qMarkerCheck = await d00Page.evaluate(() => {
        const drill1Count = document.querySelectorAll('#drill1 .uebung00-question-marker').length;
        const measureMarkers = (selector) => Array.from(document.querySelectorAll(selector)).map((marker, index) => {
            const svg = marker.querySelector('.uebung00-question-marker-svg');
            const cue = marker.nextElementSibling;
            const markerRect = marker.getBoundingClientRect();
            const svgRect = svg ? svg.getBoundingClientRect() : null;
            const cueRect = cue ? cue.getBoundingClientRect() : null;
            const cueFirstRect = cue ? (cue.getClientRects()[0] || cueRect) : null;
            const visible = markerRect.width > 0 && markerRect.height > 0
                && Boolean(svgRect && svgRect.width > 0 && svgRect.height > 0);
            const cueVisible = Boolean(cue && cue.classList.contains('cue-content') && cueRect && cueRect.width > 0 && cueRect.height > 0);
            const noHorizontalOverlap = Boolean(
                svgRect && cueFirstRect && cueRect
                && markerRect.right <= cueFirstRect.left + 0.5
                && svgRect.right <= cueFirstRect.left + 0.5
            );
            const sameLine = Boolean(
                cueFirstRect
                && markerRect.bottom > cueFirstRect.top
                && markerRect.top < cueFirstRect.bottom
            );
            return { index, visible, cueVisible, noHorizontalOverlap, sameLine };
        });
        return {
            drill1Count,
            exampleMarkers: measureMarkers('#drill2 .example-box .uebung00-question-marker'),
            drillMarkers: measureMarkers('#drill2 .drill-row .uebung00-question-marker')
        };
    });
    eq(qMarkerCheck.drill1Count, 0, 'D0.0 Drill 1 declarative cues have no Q marker');
    eq(qMarkerCheck.exampleMarkers.length, 1, 'D0.0 Drill 2 Example renders 1 Q marker');
    eq(qMarkerCheck.drillMarkers.length, 3, 'D0.0 Drill 2 renders 3 Drill Q markers');
    for (const [kind, entries] of [['Example', qMarkerCheck.exampleMarkers], ['Drill', qMarkerCheck.drillMarkers]]) {
        for (const entry of entries) {
            eq(entry.visible, true, `D0.0 ${kind} Q marker[${entry.index}] and SVG have non-zero bounding rect`);
            eq(entry.cueVisible, true, `D0.0 ${kind} Q marker[${entry.index}] has visible adjacent .cue-content`);
            eq(entry.noHorizontalOverlap, true, `D0.0 ${kind} Q marker[${entry.index}] does not overlap adjacent cue text`);
            eq(entry.sameLine, true, `D0.0 ${kind} Q marker[${entry.index}] aligns on the same line as adjacent cue text`);
        }
    }

    // D0.0 Mismatch Fire tooltip and .result-sub-row real-browser verification
    const d00MismatchBeforeHover = await d00Page.evaluate(() => {
        const a = window.auditD00;
        const item = a.drillsData[0].items[0]; // d1_1
        const evalMis = a.evaluateGermanAnswer('Ich esse einen Test.', item, 'DE');
        a.saved.set('d1_1', {
            raw: 'Ich esse einen Test.',
            judgment: evalMis.judgment,
            correct: false,
            diffTokens: evalMis.diffTokens
        });
        a.showResult('d1_1');

        const v = a.views.get('d1_1');
        const fireWrap = v.result.querySelector('.feedback-retry-label.custom-tip-wrap');
        const fireSvg = fireWrap?.querySelector('.feedback-retry-fire');
        const tip = fireWrap?.querySelector('.custom-tip-box');
        const hasKeepGoingTextOutsideTip = Array.from(v.result.querySelectorAll('*')).some(
            el => !el.classList.contains('custom-tip-box')
                && Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.includes('Keep going!'))
        );
        const fireRect = fireSvg ? fireSvg.getBoundingClientRect() : null;
        const tipStyle = tip ? getComputedStyle(tip) : null;
        const subRowStyle = getComputedStyle(v.subRow);

        return {
            judgment: evalMis.judgment,
            hasFireWrap: Boolean(fireWrap),
            ariaLabel: fireWrap?.getAttribute('aria-label') || '',
            tabIndex: fireWrap?.tabIndex,
            fireSvgVisible: Boolean(fireRect && fireRect.width > 0 && fireRect.height > 0),
            tipRole: tip?.getAttribute('role') || '',
            tipText: tip?.textContent || '',
            hasKeepGoingTextOutsideTip,
            tipHiddenBeforeHover: Boolean(tipStyle && tipStyle.visibility === 'hidden' && tipStyle.opacity === '0'),
            plainMismatchSubRowHidden: v.subRow.hidden && subRowStyle.display === 'none'
        };
    });
    eq(d00MismatchBeforeHover.judgment, 'mismatch', 'D0.0 browser evaluation classifies wrong verb as mismatch');
    eq(d00MismatchBeforeHover.hasFireWrap, true, 'D0.0 Mismatch renders .feedback-retry-label.custom-tip-wrap');
    eq(d00MismatchBeforeHover.ariaLabel, 'Keep going!', 'D0.0 Mismatch Fire wrapper has Keep going! aria-label');
    eq(d00MismatchBeforeHover.tabIndex, 0, 'D0.0 Mismatch Fire wrapper is keyboard focusable');
    eq(d00MismatchBeforeHover.fireSvgVisible, true, 'D0.0 Mismatch Fire SVG has non-zero bounding rect');
    eq(d00MismatchBeforeHover.tipRole, 'tooltip', 'D0.0 Mismatch Fire tooltip has role=tooltip');
    eq(d00MismatchBeforeHover.tipText, 'Keep going!', 'D0.0 Mismatch Fire tooltip text is Keep going!');
    eq(d00MismatchBeforeHover.hasKeepGoingTextOutsideTip, false, 'D0.0 Mismatch has no permanent Keep going! text outside tooltip');
    eq(d00MismatchBeforeHover.tipHiddenBeforeHover, true, 'D0.0 Mismatch Fire tooltip is hidden before hover');
    eq(d00MismatchBeforeHover.plainMismatchSubRowHidden, true, 'D0.0 plain Mismatch without notice keeps .result-sub-row hidden');

    // Hover on Fire wrapper reveals Keep going! tooltip in browser (wait for 0.2s opacity transition)
    const d00FireWrap = d00Page.locator('#drill1 .drill-row').first().locator('.feedback-retry-label.custom-tip-wrap');
    await d00FireWrap.hover();
    await d00Page.waitForFunction(() => {
        const tip = window.auditD00.views.get('d1_1').result.querySelector('.feedback-retry-label .custom-tip-box');
        return tip && parseFloat(getComputedStyle(tip).opacity) >= 0.99;
    }, { timeout: 2000 });
    const d00TipOnHover = await d00Page.evaluate(() => {
        const tip = window.auditD00.views.get('d1_1').result.querySelector('.feedback-retry-label .custom-tip-box');
        const cs = tip ? getComputedStyle(tip) : null;
        const rect = tip ? tip.getBoundingClientRect() : null;
        return {
            visibility: cs?.visibility || '',
            opacityPositive: Boolean(cs && parseFloat(cs.opacity) >= 0.99),
            hasSize: Boolean(rect && rect.width > 0 && rect.height > 0)
        };
    });
    eq(d00TipOnHover.visibility, 'visible', 'D0.0 Mismatch Fire tooltip becomes visible on hover');
    eq(d00TipOnHover.opacityPositive, true, 'D0.0 Mismatch Fire tooltip reaches full opacity on hover');
    eq(d00TipOnHover.hasSize, true, 'D0.0 Mismatch Fire tooltip has non-zero bounding rect on hover');

    // D0.0 .result-sub-row becomes visible for Mismatch + session notice and Accepted + regional supplement
    const d00SubRowVisibleCheck = await d00Page.evaluate(() => {
        const a = window.auditD00;
        const noticeText = 'No speech detected within 5 seconds.';
        a.showResult('d1_1', noticeText);
        const v1 = a.views.get('d1_1');
        const noticeSubHidden = v1.subRow.hidden;
        const noticeSubDisplay = getComputedStyle(v1.subRow).display;
        const noticeSubRect = v1.subRow.getBoundingClientRect();
        const noticeDisplayed = v1.subRow.querySelector('.result-notice')?.textContent || '';

        const d2Item = a.drillsData[1].items[0]; // d2_1
        const evalReg = a.evaluateGermanAnswer('Kaufst du heute Erdäpfel?', d2Item, 'DE');
        a.saved.set('d2_1', {
            raw: 'Kaufst du heute Erdäpfel?',
            judgment: evalReg.judgment,
            correct: true,
            supplement: evalReg.supplement
        });
        a.showResult('d2_1');
        const v2 = a.views.get('d2_1');
        const regSubHidden = v2.subRow.hidden;
        const regSubDisplay = getComputedStyle(v2.subRow).display;
        const regSubRect = v2.subRow.getBoundingClientRect();
        const regNote = v2.subRow.querySelector('.uebung-regional-note');
        const regFlag = regNote?.querySelector('svg');
        const regFlagRect = regFlag ? regFlag.getBoundingClientRect() : null;

        // Clean up synthetic test entries before TTS checks
        a.saved.delete('d1_1');
        a.saved.delete('d2_1');
        a.showResult('d1_1');
        a.showResult('d2_1');

        return {
            noticeSubHidden,
            noticeSubVisible: noticeSubDisplay !== 'none' && noticeSubRect.height > 0,
            noticeDisplayed,
            regSubHidden,
            regSubVisible: regSubDisplay !== 'none' && regSubRect.height > 0,
            regNoteText: regNote?.textContent?.trim() || '',
            regFlagVisible: Boolean(regFlagRect && regFlagRect.width > 0 && regFlagRect.height > 0)
        };
    });
    eq(d00SubRowVisibleCheck.noticeSubHidden, false, 'D0.0 Mismatch with notice sets .result-sub-row hidden=false');
    eq(d00SubRowVisibleCheck.noticeSubVisible, true, 'D0.0 Mismatch with notice renders visible .result-sub-row');
    eq(d00SubRowVisibleCheck.noticeDisplayed, 'No speech detected within 5 seconds.', 'D0.0 Mismatch .result-sub-row displays session notice');
    eq(d00SubRowVisibleCheck.regSubHidden, false, 'D0.0 Accepted with regional supplement sets .result-sub-row hidden=false');
    eq(d00SubRowVisibleCheck.regSubVisible, true, 'D0.0 Accepted with regional supplement renders visible .result-sub-row');
    eq(d00SubRowVisibleCheck.regNoteText, d2_1.regionalModels.DE, 'D0.0 regional supplement .result-sub-row displays DE model');
    eq(d00SubRowVisibleCheck.regFlagVisible, true, 'D0.0 regional supplement .result-sub-row renders visible flag SVG');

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
    await d00Page.evaluate(() => { localStorage.removeItem(window.auditD00.TRANSLATION_STORAGE_KEY); });
    await d00Page.close();
    await sharedLanguageContext.close();

    // -----------------------------------------------------------------
    // 3. Practice 0.0 Phase 1: P5.1-ported Ex/Dr 3 & 4 verification
    // -----------------------------------------------------------------
    const { page: p00P1, errors: p00P1Errors } = await openWithHook(
        'practice0.0.html',
        'practice0.0.js',
        'auditP00P1',
        '{rowsFor,keyFor,saved,choices,matchesAnswer,evaluateAnswer,entriesFor82}'
    );
    const p00P1ConsoleErrors = [];
    p00P1.on('console', msg => { if (msg.type() === 'error') p00P1ConsoleErrors.push(msg.text()); });

    // Card & example counts
    eq(await p00P1.locator('#drill1Container section.p81-section').count(), 4, 'P0.0 has 4 drill sections');
    eq(await p00P1.locator('#drill3 .p81-example-row').count(), 2, 'P0.0 Ex3 has 2 rows (Q/A)');
    eq(await p00P1.locator('#drill3 .p81-card').count(), 2, 'P0.0 Dr3 has 2 cards');
    eq(await p00P1.locator('#drill4 .p81-example-row').count(), 7, 'P0.0 Ex4 (P5.1 Ex6) has 7 rows');
    eq(await p00P1.locator('#drill4 .p81-card').count(), 2, 'P0.0 Dr4 (P5.1 Dr6) has 2 cards');

    // Existing Dr2 Y/N lock regression
    eq(await p00P1.locator('#drill2 tr[data-row="dr2-1-a"] .drill-record-btn').isDisabled(), true, 'P0.0 Dr2-1-a locked when unselected');
    await p00P1.locator('#drill2 button.answer-choice[data-response="dr2-1-a"][data-answer="yes"]').click();
    eq(await p00P1.locator('#drill2 tr[data-row="dr2-1-a"] .drill-record-btn').isDisabled(), false, 'P0.0 Dr2-1-a unlocked after Y choice');

    // Ex3 tooltip, underline, bg, negative color (Light & Dark)
    const ex3Tip = await p00P1.locator('#drill3 .optional-particle .tooltip-tip').textContent();
    eq(ex3Tip, 'Although いい is more commonly used today, its formal base form is よい, which gives the negative form よくない.', 'P0.0 Ex3 よ tooltip matches P5.1');
    eq(await p00P1.locator('#drill3 .optional-particle .p51-na-highlight').count(), 1, 'P0.0 Ex3 よ highlight span exists');
    eq(await p00P1.locator('#drill3 .degree-negative').count(), 1, 'P0.0 Ex3 くない negative span exists');
    const ex3Light = await p00P1.locator('#drill3 .optional-particle .tooltip-tip').evaluate(el => ({ bg: getComputedStyle(el).backgroundColor, color: getComputedStyle(el).color }));
    eq(ex3Light.color, 'rgb(255, 255, 255)', 'P0.0 Ex3 tooltip text is white in Light mode');
    const p00P1Dark = await openWithHook('practice0.0.html', 'practice0.0.js', 'auditP00P1Dark', '{rowsFor}');
    await p00P1Dark.page.emulateMedia({ colorScheme: 'dark' });
    await p00P1Dark.page.evaluate(() => document.body.classList.add('dark-mode'));
    const ex3Dark = await p00P1Dark.page.locator('#drill3 .optional-particle .tooltip-tip').evaluate(el => {
        el.style.transition = 'none';
        return { bg: getComputedStyle(el).backgroundColor, color: getComputedStyle(el).color };
    });
    eq(ex3Dark.color, 'rgb(0, 0, 0)', 'P0.0 Ex3 tooltip text is black in Dark mode');
    await p00P1Dark.page.close();

    // Dr3: P5.1 yn:false fixed negative answer, no Y/N buttons, style switching & judgment
    eq(await p00P1.locator('#drill3 .answer-choice').count(), 0, 'P0.0 Dr3 has no Y/N buttons (yn:false)');
    eq(await p00P1.locator('#drill3 tr[data-row="p00-dr3-1-a"] .drill-record-btn').isDisabled(), false, 'P0.0 Dr3-1-a is immediately recordable');
    const dr3Formal = await p00P1.evaluate(() => {
        const st = window.auditP00P1;
        const a1 = st.rowsFor(2)[0][1];
        const a2 = st.rowsFor(2)[1][1];
        return {
            t1: a1.text,
            t2: a2.text,
            ok1: st.matchesAnswer('いいえ、かっこよくないです。', a1),
            ok2: st.matchesAnswer('いいえ、きもちよくないです。', a2)
        };
    });
    eq(dr3Formal, { t1: 'いいえ、かっこよくないです。', t2: 'いいえ、きもちよくないです。', ok1: true, ok2: true }, 'P0.0 Dr3 Formal fixed negative models and judgment');

    // Ex4 (P5.1 Ex6) exact 7-line text
    const ex4Models = await p00P1.locator('#drill4 .p81-example-row .p00-model-text').allTextContents();
    eq(ex4Models, [
        'きぶんが、すごく、いいです。',
        'きぶんが、とても、いいです。',
        'きぶんが、まぁまぁ、いいです。',
        'きぶんが、ちょっと、いいです。',
        'きぶんが、あまりよくないです。',
        'きぶんが、ぜんぜんよくないです。',
        'きぶんが、わるいです。'
    ], 'P0.0 Ex4 matches P5.1 Ex6 7 lines verbatim');

    // Dr4 Select lock, 6 drinks, exclusion, restore, tooltip Hover/Display/Off
    eq(await p00P1.locator('#drill4 tr[data-row="p00-dr4-1"] .drill-record-btn').isDisabled(), true, 'P0.0 Dr4-1 locked when unselected');
    eq(await p00P1.locator('#drill4 tr[data-row="p00-dr4-2"] .drill-record-btn').isDisabled(), true, 'P0.0 Dr4-2 locked when unselected');
    const dr4InitialOpts = await p00P1.locator('#drill4 select[data-choice="p00-dr4-1"] option').evaluateAll(els => els.map(e => e.value));
    eq(dr4InitialOpts, ['', 'ocha', 'koohii', 'koora', 'wain', 'biiru', 'omizu'], 'P0.0 Dr4-1 offers all 6 P5.1 drinks');

    await p00P1.locator('#drill4 select[data-choice="p00-dr4-1"]').selectOption('koohii');
    await settle(p00P1);
    eq(await p00P1.locator('#drill4 tr[data-row="p00-dr4-1"] .drill-record-btn').isDisabled(), false, 'P0.0 Dr4-1 unlocked after Select');
    const dr42OptsAfter = await p00P1.locator('#drill4 select[data-choice="p00-dr4-2"] option').evaluateAll(els => els.map(e => e.value));
    eq(dr42OptsAfter.includes('koohii'), false, 'P0.0 Dr4-2 excludes koohii selected in Dr4-1');
    eq(await p00P1.locator('#drill4 .p51-drink-select-slot .tooltip-tip').count(), 1, 'P0.0 Dr4 Hover mode shows tooltip on selected drink');

    // Display mode (paren) & Off mode
    await p00P1.locator('#hintModeControl button[data-value="paren"]').click();
    await settle(p00P1);
    eq(await p00P1.locator('#drill4 .p51-drink-select-slot .vocab-inline').count(), 1, 'P0.0 Dr4 Display mode shows inline vocab');
    await p00P1.locator('#hintModeControl button[data-value="off"]').click();
    await settle(p00P1);
    eq(await p00P1.locator('#drill4 .p51-drink-select-slot .tooltip-tip, #drill4 .p51-drink-select-slot .vocab-inline').count(), 0, 'P0.0 Dr4 Off mode hides drink hint');
    await p00P1.locator('#hintModeControl button[data-value="hover"]').click();
    await settle(p00P1);

    // Save result for Dr4-1:koohii and switch speech styles
    await p00P1.evaluate(() => {
        const st = window.auditP00P1;
        const r = st.rowsFor(3)[0][0];
        st.saved.set(st.keyFor(r), { raw: 'コーヒーが、すごく、すきです。', style: 'formal', judgment: 'accepted', status: 'accepted', answerCandidates: r.answerRule.accepted });
    });
    await p00P1.locator('#speechStyleControl button[data-value="informal"]').click();
    await settle(p00P1);
    eq(await p00P1.locator('#drill3 tr[data-row="p00-dr3-1-a"] .p51-neg-mark').count(), 1, 'P0.0 Dr3 Informal shows ⊖ mark');
    eq(await p00P1.evaluate(() => window.auditP00P1.rowsFor(2)[0][1].text), 'かっこよくない。', 'P0.0 Dr3 Informal model');
    eq(await p00P1.locator('#drill4 select[data-choice="p00-dr4-1"]').inputValue(), 'koohii', 'P0.0 Dr4-1 selection preserved in Informal');
    await p00P1.locator('#speechStyleControl button[data-value="casual"]').click();
    await settle(p00P1);
    eq(await p00P1.evaluate(() => window.auditP00P1.rowsFor(2)[0][1].text), 'ううん、かっこよくないよ。', 'P0.0 Dr3 Casual model');
    eq(await p00P1.locator('#drill4 select[data-choice="p00-dr4-1"]').inputValue(), 'koohii', 'P0.0 Dr4-1 selection preserved in Casual');
    const savedRawAfterSwitch = await p00P1.evaluate(() => window.auditP00P1.saved.get('p00-dr4-1:koohii')?.raw);
    eq(savedRawAfterSwitch, 'コーヒーが、すごく、すきです。', 'P0.0 Dr4-1 saved result preserved across style switch');

    // Deselect restores candidate in Dr4-2
    await p00P1.locator('#drill4 select[data-choice="p00-dr4-1"]').selectOption('');
    await settle(p00P1);
    const dr42OptsRestored = await p00P1.locator('#drill4 select[data-choice="p00-dr4-2"] option').evaluateAll(els => els.map(e => e.value));
    eq(dr42OptsRestored.includes('koohii'), true, 'P0.0 Dr4-2 restores koohii after Dr4-1 deselected');

    // Responsive check at 600 / 800 / 1440px (no horizontal overflow)
    for (const width of [600, 800, 1440]) {
        await p00P1.setViewportSize({ width, height: 900 });
        await p00P1.evaluate(() => window.dispatchEvent(new Event('resize')));
        await settle(p00P1);
        const overflow = await p00P1.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        eq(overflow <= 1, true, `P0.0 no horizontal overflow at ${width}px (got ${overflow}px)`);
    }

    eq(p00P1Errors, [], 'P0.0 Phase 1 has no pageerror');
    eq(p00P1ConsoleErrors, [], 'P0.0 Phase 1 has no console error');
    await p00P1.close();

    await browser.close();
    console.log('PASS p00-d00-template', count);
})().catch(e => {
    console.error(e);
    process.exit(1);
});
