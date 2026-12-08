// Contract and self-consistency test for Practice 9.6: もう・まだ — Already / Not Yet.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');

const root = path.resolve(__dirname, '..');
const mimeTypes = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };

(async () => {
    const browser = await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
        headless: true,
        args: ['--no-sandbox']
    });
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));

    await page.route('http://p96.test/**', route => {
        const pathname = new URL(route.request().url()).pathname;
        const filePath = path.join(root, pathname);
        if (!fs.existsSync(filePath)) return route.fulfill({ status: 404, body: '' });
        let body = fs.readFileSync(filePath);
        if (pathname.endsWith('/practice9.6.js')) {
            let s = body.toString('utf8');
            const i = s.lastIndexOf('})();');
            if (i !== -1) s = s.slice(0, i) + 'window.audit96={rowsFor,evaluateAnswer,saved,render,speechText,sections,styledModelText,views,showResult};' + s.slice(i);
            body = s;
        }
        const ext = path.extname(filePath);
        return route.fulfill({ body, contentType: mimeTypes[ext] || 'application/octet-stream' });
    });

    await page.goto('http://p96.test/practice9.6.html');
    assert.deepEqual(errors, [], 'Practice 9.6 loads without page errors');
    const p96Settings = await page.evaluate(() => {
        const inspectTextSvg = (sel) => {
            const btn = document.querySelector(sel);
            const svg = btn?.querySelector('svg');
            const texts = Array.from(svg?.querySelectorAll('text') || []).map(t => {
                const r = t.getBoundingClientRect();
                return { ch: t.textContent, fs: parseFloat(t.getAttribute('font-size') || '0'), tf: t.getAttribute('transform') || '', top: r.top, left: r.left };
            });
            const r = svg?.getBoundingClientRect();
            const label = Array.from(btn?.childNodes || []).filter(n => n.nodeType === Node.TEXT_NODE).map(n => n.textContent.trim()).join('');
            return { label, text: texts.map(x => x.ch).join(''), hidden: svg?.getAttribute('aria-hidden') || '', vb: svg?.getAttribute('viewBox') || '', w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0, texts };
        };
        const dispSvg = document.querySelector('#hintModeControl [data-value="paren"] svg');
        const dispRect = dispSvg?.getBoundingClientRect();
        const transTriggers = Array.from(document.querySelectorAll('.translation-trigger'));
        const exTransSvg = document.querySelector('.example-box .translation-icon');
        const exTransRect = exTransSvg?.getBoundingClientRect();
        return {
            kana: inspectTextSvg('#scriptModeControl [data-value="hiragana"]'),
            kanji: inspectTextSvg('#scriptModeControl [data-value="kanji"]'),
            display: {
                d: dispSvg?.querySelector('path')?.getAttribute('d') || '',
                hidden: dispSvg?.getAttribute('aria-hidden') || '',
                vb: dispSvg?.getAttribute('viewBox') || '',
                w: dispRect ? Math.round(dispRect.width) : 0,
                h: dispRect ? Math.round(dispRect.height) : 0
            },
            translation: {
                count: transTriggers.length,
                allDictionary: transTriggers.length > 0 && transTriggers.every(el => el.dataset.translationIcon === 'dictionary'),
                vb: exTransSvg?.getAttribute('viewBox') || '',
                d: exTransSvg?.querySelector('path')?.getAttribute('d') || '',
                w: exTransRect ? Math.round(exTransRect.width) : 0,
                h: exTransRect ? Math.round(exTransRect.height) : 0
            }
        };
    });
    const DICTIONARY_PATH = 'M160-391h45l23-66h104l24 66h44l-97-258h-46l-97 258Zm81-103 38-107h2l38 107h-78Zm319-70v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-600q-38 0-73 9.5T560-564Zm0 220v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-380q-38 0-73 9t-67 27Zm0-110v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-490q-38 0-73 9.5T560-454ZM260-320q47 0 91.5 10.5T440-278v-394q-41-24-87-36t-93-12q-36 0-71.5 7T120-692v396q35-12 69.5-18t70.5-6Zm260 42q44-21 88.5-31.5T700-320q36 0 70.5 6t69.5 18v-396q-33-14-68.5-21t-71.5-7q-47 0-93 12t-87 36v394Zm-40 118q-48-38-104-59t-116-21q-42 0-82.5 11T100-198q-21 11-40.5-1T40-234v-482q0-11 5.5-21T62-752q46-24 96-36t102-12q58 0 113.5 15T480-740q51-30 106.5-45T700-800q52 0 102 12t96 36q11 5 16.5 15t5.5 21v482q0 23-19.5 35t-40.5 1q-37-20-77.5-31T700-240q-60 0-116 21t-104 59ZM280-499Z';
    assert.equal(p96Settings.kana.label, 'Hiragana', 'Practice 9.6 Script Mode label is Hiragana');
    assert.equal(p96Settings.kana.text, 'あア', 'Practice 9.6 Hiragana icon combines あ and ア');
    assert.equal(p96Settings.kana.hidden, 'true', 'Practice 9.6 Hiragana SVG is aria-hidden');
    assert.deepEqual([p96Settings.kana.vb, p96Settings.kana.w, p96Settings.kana.h], ['0 0 24 24', 24, 24], 'Practice 9.6 Hiragana SVG is 24x24');
    assert.equal(p96Settings.kana.texts[0].fs > p96Settings.kana.texts[1].fs && p96Settings.kana.texts[0].top < p96Settings.kana.texts[1].top && p96Settings.kana.texts[0].left < p96Settings.kana.texts[1].left && p96Settings.kana.texts[0].tf.includes('scale(0.62 1)'), true, 'Practice 9.6 Hiragana SVG uses 4-A diagonal condensed layout');
    assert.equal(p96Settings.kanji.label, 'With漢字', 'Practice 9.6 Kanji label is With漢字');
    assert.equal(p96Settings.kanji.text, 'あ漢', 'Practice 9.6 Kanji icon combines あ and 漢');
    assert.equal(p96Settings.kanji.hidden, 'true', 'Practice 9.6 Kanji SVG is aria-hidden');
    assert.deepEqual([p96Settings.kanji.vb, p96Settings.kanji.w, p96Settings.kanji.h], ['0 0 24 24', 24, 24], 'Practice 9.6 Kanji SVG is 24x24');
    assert.equal(p96Settings.kanji.texts[1].fs > p96Settings.kanji.texts[0].fs && p96Settings.kanji.texts[0].top < p96Settings.kanji.texts[1].top && p96Settings.kanji.texts[0].left < p96Settings.kanji.texts[1].left && p96Settings.kanji.texts[0].tf.includes('scale(0.62 1)'), true, 'Practice 9.6 Kanji SVG uses 4-A diagonal condensed layout');
    assert.equal(p96Settings.display.d, 'M4 14.25v-1.5h9.725v1.5H4Zm0-3v-1.5h16v1.5H4Z', 'Practice 9.6 Display icon uses Material Short Text path');
    assert.deepEqual([p96Settings.display.hidden, p96Settings.display.vb, p96Settings.display.w, p96Settings.display.h], ['true', '0 0 24 24', 24, 24], 'Practice 9.6 Display SVG is aria-hidden 24x24');
    assert.equal(p96Settings.translation.allDictionary, true, 'Practice 9.6 translation controls use Material Symbols Dictionary');
    assert.deepEqual([p96Settings.translation.vb, p96Settings.translation.w, p96Settings.translation.h], ['0 -960 960 960', 20, 20], 'Practice 9.6 Example translation SVG is 20x20 with Material Symbols viewBox');
    assert.equal(p96Settings.translation.d, DICTIONARY_PATH, 'Practice 9.6 translation SVG path matches official Material Symbols Dictionary');
    assert.equal((await page.locator('#drill1 .info-panel-title').textContent()).trim(), 'Drill 1: もう vs まだ — Already vs. Still Only', 'Drill 1 title uses the approved C wording');
    assert.equal((await page.locator('#drill1 .info-panel-desc').innerText()).trim(), 'Use もう for already at the time, and まだ for still only at that time.', 'Drill 1 description uses the approved C wording');

    const res = await page.evaluate(() => {
        const a = window.audit96;
        const styles = ['formal', 'informal', 'casual'];
        const selfFailures = [];
        const kanjiInHira = [];
        for (const style of styles) {
            document.querySelector(`#speechStyleControl [data-value="${style}"]`)?.click();
            for (let si = 0; si < 5; si++) {
                for (const card of a.rowsFor(si)) {
                    for (const r of card) {
                        if (r.text && a.evaluateAnswer(r.text, r) !== 'accepted') {
                            selfFailures.push({ style, id: r.id, text: r.text, got: a.evaluateAnswer(r.text, r) });
                        }
                        if (r.hira && a.evaluateAnswer(r.hira, r) !== 'accepted') {
                            selfFailures.push({ style, id: r.id, hira: r.hira, got: a.evaluateAnswer(r.hira, r) });
                        }
                        if (r.hira && /[\u4E00-\u9FFF]/.test(r.hira)) {
                            kanjiInHira.push({ style, id: r.id, hira: r.hira });
                        }
                    }
                }
            }
        }
        document.querySelector('#speechStyleControl [data-value="formal"]')?.click();
        const dr2a = a.rowsFor(1)[0][1];
        const dr2ShortOnly = a.evaluateAnswer('いいえ、まだです。', dr2a);
        const dr1q = a.rowsFor(0)[0][0];
        const dr1TwoQ = a.rowsFor(0)[1][0];
        const dr1a = a.rowsFor(0)[0][1];
        const dr1FiveQ = a.rowsFor(0)[2][0];
        const dr1NineQ = a.rowsFor(0)[3][0];
        const timeArabic = a.evaluateAnswer('もう、8時半です。出かけてください。', dr1q);
        const formalOptionalYo = a.evaluateAnswer('もう、8時半ですよ 出かけてください。', dr1q);
        const formalOptionalYoNoon = a.evaluateAnswer('もう、12時ですよ ひるごはんを、食べてください。', dr1TwoQ);
        const houseUchi = a.evaluateAnswer('まだ、8時半です。もうちょっと、うちにいます。', dr1a);
        const houseKanji = a.evaluateAnswer('もう、五時ですよ。家に、帰ってください。', dr1FiveQ);
        const old17Hour = a.evaluateAnswer('もう、17時ですよ。家に、帰ってください。', dr1FiveQ);
        const old21Hour = a.evaluateAnswer('もう、21時ですよ。おふろに、入ってください。', dr1NineQ);
        const modelTimes = [dr1FiveQ.text, dr1NineQ.text];
        const keepsKatakana = a.rowsFor(2)[2][0].hira.includes('ジム')
            && a.rowsFor(3)[0][0].hira.includes('レポート')
            && a.rowsFor(4)[1][0].hira.includes('テスト');
        return { selfFailures, kanjiInHira, dr2ShortOnly, timeArabic, formalOptionalYo, formalOptionalYoNoon, houseUchi, houseKanji, old17Hour, old21Hour, modelTimes, keepsKatakana };
    });

    assert.deepEqual(res.selfFailures, [], 'All 5 drills across all 3 styles self-evaluate as accepted');
    assert.deepEqual(res.kanjiInHira, [], 'Hiragana Only has no kanji');
    assert.equal(res.dr2ShortOnly, 'incomplete', 'Drill 2 requires 2 sentences (short answer is incomplete)');
    assert.equal(res.timeArabic, 'accepted', 'Time expression accepts Arabic numerals (8時)');
    assert.equal(res.formalOptionalYo, 'accepted', 'Formal Dr1-1 accepts optional よ at an internal declarative clause');
    assert.equal(res.formalOptionalYoNoon, 'accepted', 'Formal Dr1-2 accepts optional よ at an internal declarative clause');
    assert.equal(res.houseUchi, 'accepted', 'Dr1 accepts うち as a reading variant of 家 in the home context');
    assert.equal(res.houseKanji, 'accepted', 'Dr1 accepts STT 家 for model うち');
    assert.equal(res.old17Hour, 'accepted', 'Dr1 retains 17時 as a recognition variant of 五時 (5 p.m.)');
    assert.equal(res.old21Hour, 'accepted', 'Dr1 retains 21時 as a recognition variant of 九時 (9 p.m.)');
    assert.deepEqual(res.modelTimes, ['もう、五時ですよ。うちに、帰ってください。', 'もう、九時ですよ。おふろに、入ってください。'], 'Dr1 uses 五時 and 九時 in the updated model sentences');
    assert.equal(res.keepsKatakana, true, 'Hiragana Only preserves katakana');
    const ttsCheck = await page.evaluate(() => {
        const a = window.audit96;
        document.querySelector('#scriptModeControl [data-value="kanji"]')?.click();
        const t1 = a.speechText(a.rowsFor(2)[0][0].text);
        document.querySelector('#scriptModeControl [data-value="hiragana"]')?.click();
        const t2 = a.speechText(a.rowsFor(2)[0][0].text);
        return { t1, t2, clean: !/[\[\]⊖]/.test(t1) };
    });
    assert.equal(ttsCheck.t1, ttsCheck.t2, 'P9.6 TTS input is invariant across Script Mode');
    assert.equal(ttsCheck.clean, true, 'P9.6 TTS input excludes [ ] and ⊖');
    assert.equal(await page.locator('body').evaluate(b => b.innerText.includes('Drill 6: Practice with English cues')), true, 'English cues panel is Drill 6');
    assert.equal(await page.locator('#drill1 [data-row="dr1-1-a"] .drill-cue-cell').evaluate(el => el.textContent.includes('もうちょっと') && el.innerHTML.includes('a little longer')), true, 'もうちょっと has unified tooltip');
    await page.locator('#speechStyleControl [data-value="informal"]').click();
    assert.equal(await page.locator('#drill4 [data-row="dr4-1-a"] .drill-cue-cell').evaluate(el => !el.textContent.includes('いいえ') && el.querySelectorAll('.p96-neg-symbol').length === 1), true, 'Informal Drill 4 hides いいえ and adds ⊖');
    assert.equal((await page.locator('.unlearned-summary-title').textContent()).trim(), 'Beyond L9 Words', 'Beyond L9 Words title');
    assert.equal(await page.evaluate(() => window.audit96.speechText('おきてください。').includes('起きて')), true, 'TTS converts おきて to 起きて');
    await page.locator('#speechStyleControl [data-value="casual"]').click();
    assert.equal(await page.locator('#drill2 [data-row="dr2-1-a"] .drill-cue-cell').evaluate(el => el.textContent.includes('ううん')), true, 'Casual cue shows ううん');
    const casualModels = await page.evaluate(() => {
        const a = window.audit96;
        const ex = si => a.sections[si].example.map(spec => a.styledModelText(spec, 'casual'));
        const dr = si => a.rowsFor(si).flat().map(row => row.text);
        const all = [...ex(0), ...dr(0), ...ex(1), ...dr(1)];
        return {
            ex1: ex(0),
            dr1: dr(0),
            ex2: ex(1),
            dr2: dr(1),
            tts: all.map(text => a.speechText(text)),
            formalUnchanged: [0,1].every(si => a.sections[si].example.every(spec => a.styledModelText(spec, 'formal') === spec.model)),
            informalHasNoCasualParticles: [0,1].every(si => {
                const models = [...a.sections[si].example.map(spec => a.styledModelText(spec, 'informal')), ...a.rowsFor(si).flat().map(row => a.styledModelText(row, 'informal'))];
                return models.every(text => !/(?:だよ|するね|るね|たよ)。(?:今|$)/u.test(text));
            })
        };
    });
    assert.deepEqual(casualModels.ex1, ['[もう]、八時だよ。おきて。', '[まだ]、八時だよ。もうちょっと、ねるよ。'], 'Casual Ex1 displays よ on both required clauses');
    assert.deepEqual(casualModels.dr1, [
        'もう、八時半だよ。出かけて。',
        'まだ、八時半だよ。もうちょっと、家にいるよ。',
        'もう、十二時だよ。ひるごはん、食べて。',
        'まだ、十二時だよ。もうちょっと、仕事するよ。',
        'もう、五時だよ。うちに、帰って。',
        'まだ、五時だよ。もうちょっと、あそぶよ。',
        'もう、九時だよ。おふろに、入って。',
        'まだ、九時だよ。もうちょっと、勉強するよ。'
    ], 'Casual Dr1 displays よ in all eight model rows');
    assert.deepEqual(casualModels.ex2, ['[もう]、あさごはん、作った？', 'ううん、まだだよ。今、作るね。'], 'Casual Ex2 displays よ and ね in the answer');
    assert.deepEqual(casualModels.dr2, [
        'もう、友だちに、電話した？',
        'ううん、まだだよ。今、電話するね。',
        'もう、まど、しめた？',
        'ううん、まだだよ。今、しめるね。',
        'もう、としょかんの本、かえした？',
        'ううん、まだだよ。今、かえしに行くね。',
        'もう、クラスメートのノート、かりた？',
        'ううん、まだだよ。今、かりに行くね。'
    ], 'Casual Dr2 displays よ and ね in all corresponding answer models');
    assert.equal(casualModels.tts.length, 20, 'TTS check covers all Ex1/Ex2 and Dr1/Dr2 model texts');
    assert.equal(
        casualModels.tts[0].includes('八時だよ。')
            && casualModels.tts[1].includes('八時だよ。') && casualModels.tts[1].endsWith('寝るよ。')
            && casualModels.tts.slice(2, 10).every(text => text.includes('だよ。'))
            && casualModels.tts[10].endsWith('？')
            && casualModels.tts[11].includes('まだだよ。') && casualModels.tts[11].endsWith('作るね。')
            && casualModels.tts.slice(12, 20).every((text, i) => i % 2 === 0 ? text.endsWith('？') : text.includes('まだだよ。') && text.endsWith('ね。')),
        true,
        'TTS strings retain the selected Casual end particles and question form'
    );
    assert.equal(casualModels.formalUnchanged, true, 'Formal model source remains unchanged');
    assert.equal(casualModels.informalHasNoCasualParticles, true, 'Informal models do not receive the new Casual particles');
    const exMadaTooltip = page.locator('#drill1 .p81-example-row:nth-child(2) .p81-example-cue .tooltip-tip').filter({ hasText: /^mada, only$/u });
    const drillMadaTooltip = page.locator('#drill1 [data-row="dr1-1-a"] .drill-cue-cell .tooltip-tip').filter({ hasText: /^mada, only$/u });
    assert.equal(await exMadaTooltip.count(), 1, 'Ex1 まだ tooltip is unique');
    assert.equal(await exMadaTooltip.textContent(), 'mada, only', 'Ex1 まだ tooltip includes reading and meaning');
    assert.equal(await drillMadaTooltip.count(), 1, 'Dr1 まだ tooltip is unique');
    assert.equal(await drillMadaTooltip.textContent(), 'mada, only', 'Dr1 まだ tooltip includes reading and meaning');
    await page.locator('#speechStyleControl [data-value="informal"]').click();
    assert.equal(await page.locator('#drill5 [data-row="dr5-1-a"] .drill-cue-cell').evaluate(el => el.textContent.includes('いや') && el.querySelectorAll('.p96-neg-symbol').length === 1), true, 'Informal Drill 5 shows いや and ⊖');
    assert.ok(await page.locator('#drill3 .p96-neg-symbol').count() >= 1, 'Drill 3 renders .p96-neg-symbol');
    assert.equal(await page.locator('.example-box').count(), 5, 'All 5 drills render an example-box');
    assert.equal(await page.evaluate(() => [0,1,2,3,4].every(i => window.audit96.rowsFor(i).length === 4)), true, 'All 5 drills have 4 drill cards');
    assert.equal(await page.evaluate(() => document.body.classList.contains('practice96-page')), true, 'body has practice96-page');
    assert.equal(await page.evaluate(() => Array.from(document.querySelectorAll('.example-box')).some(e => e.textContent.includes('[') || e.textContent.includes(']'))), false, 'Example boxes have no literal [ or ]');

    const exampleLayoutResults = [];
    for (const width of [1440, 1280, 768, 600]) {
        await page.setViewportSize({ width, height: 1000 });
        for (const scriptMode of ['kanji', 'hiragana']) {
            for (const speechStyle of ['formal', 'informal', 'casual']) {
                for (const dark of [false, true]) {
                    const layout = await page.evaluate(async ({ scriptMode, speechStyle, dark }) => {
                        document.querySelector(`#scriptModeControl [data-value="${scriptMode}"]`)?.click();
                        document.querySelector(`#speechStyleControl [data-value="${speechStyle}"]`)?.click();
                        document.body.classList.toggle('dark-mode', dark);
                        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
                        const rows = [...document.querySelectorAll('.example-box .p81-example-row')];
                        const issues = [];
                        const positions = [];
                        for (const [index, row] of rows.entries()) {
                            const model = row.querySelector('.p81-model');
                            const modelText = model?.querySelector('.p00-model-text');
                            const lines = [...(modelText?.querySelectorAll('.p96-ex3-model-line') || [])];
                            const units = lines.length ? lines : [model];
                            const controls = units.map(unit => unit?.querySelector(':scope > .translation-control')).filter(Boolean);
                            if (!model || !modelText || controls.length !== units.length) {
                                issues.push({ index, reason: 'control-count', lineCount: lines.length, controlCount: controls.length });
                                continue;
                            }
                            for (const [lineIndex, unit] of units.entries()) {
                                const control = controls[lineIndex];
                                const controlRect = control.getBoundingClientRect();
                                const unitRect = unit.getBoundingClientRect();
                                const textRect = (lines.length ? unit.firstElementChild : modelText).getBoundingClientRect();
                                positions.push(controlRect.right);
                                if (controlRect.right > unitRect.right + 1.5 || Math.abs(controlRect.right - unitRect.right) > 2) {
                                    issues.push({ index, lineIndex, reason: 'not-right-aligned', controlRight: controlRect.right, unitRight: unitRect.right });
                                }
                                if (controlRect.top >= textRect.bottom || controlRect.bottom <= textRect.top) {
                                    issues.push({ index, lineIndex, reason: 'separate-row', controlTop: controlRect.top, textTop: textRect.top, textBottom: textRect.bottom });
                                }
                                if (lines.length) {
                                    const badge = unit.querySelector('.tense-badge');
                                    const badgeRect = badge?.getBoundingClientRect();
                                    if (!badge || badgeRect.right >= controlRect.left || controlRect.left - badgeRect.right < 2) {
                                        issues.push({ index, lineIndex, reason: 'badge-order-or-gap', badgeRight: badgeRect?.right, controlLeft: controlRect.left });
                                    }
                                }
                            }
                        }
                        const ex3Lines = [...document.querySelectorAll('.example-box .p81-example-row')].find(row => row.textContent.includes('コーヒー') && row.querySelectorAll('.p96-ex3-model-line').length === 2)?.querySelectorAll('.p96-ex3-model-line') || [];
                        const allTranslations = [...document.querySelectorAll('.example-box .translation-control')];
                        const maxOverflow = Math.max(document.documentElement.scrollWidth - innerWidth, document.body.scrollWidth - innerWidth);
                        return { issues, rowCount: rows.length, positions, ex3LineCount: ex3Lines.length, translationCount: allTranslations.length, overflow: maxOverflow };
                    }, { scriptMode, speechStyle, dark });
                    exampleLayoutResults.push({ width, scriptMode, speechStyle, dark, ...layout });
                }
            }
        }
    }
    assert.equal(exampleLayoutResults.every(result => result.issues.length === 0 && result.rowCount === 10 && result.ex3LineCount === 2 && result.translationCount === 11 && result.overflow === 0), true, 'All Example translation controls stay on their model line at 600/768/1280/1440px in both scripts, all speech styles, and both themes');
    assert.equal(exampleLayoutResults.every(result => Math.max(...result.positions) - Math.min(...result.positions) <= 2), true, 'All Example translation buttons share the same right edge');

    const ex3Translations = [
        [
            'You didn’t drink coffee yesterday, did you?',
            'Du hast gestern keinen Kaffee getrunken, oder?',
            'Ieri non hai bevuto il caffè, vero?',
            'Tu n’as pas bu de café hier, n’est-ce pas ?',
            'Ayer no tomaste café, ¿verdad?'
        ],
        [
            'Have you already drunk it today?',
            'Hast du ihn heute schon getrunken?',
            'L’hai già bevuto oggi?',
            'En as-tu déjà bu aujourd’hui ?',
            '¿Ya lo has tomado hoy?'
        ]
    ];
    const languages = ['en', 'de', 'it', 'fr', 'es'];
    for (let lineIndex = 0; lineIndex < 2; lineIndex++) {
        for (let languageIndex = 0; languageIndex < languages.length; languageIndex++) {
            const line = page.locator('.example-box .p81-example-row').filter({ hasText: 'コーヒー' }).locator('.p96-ex3-model-line').nth(lineIndex);
            await line.locator('.translation-trigger').click();
            await line.locator(`.translation-language-option[data-language="${languages[languageIndex]}"]`).click();
            assert.equal((await line.locator('.tooltip-tip').textContent()).trim(), ex3Translations[lineIndex][languageIndex], `Ex3-Q line ${lineIndex + 1} ${languages[languageIndex]} translation matches its sentence`);
        }
    }

    const drillLayout = await page.evaluate(() => {
        const a = window.audit96;
        const entry = [...a.views.entries()].find(([, view]) => view.r.id === 'dr1-1-a');
        const [key, view] = entry;
        a.saved.set(key, { raw: 'これは長い録音結果テキストの右寄せと折り返しを確認するための模擬文章です。これは二行目以降も結果領域を利用できることを確認します。', modelText: view.r.text, judgment: 'accepted', answerCandidates: view.r.answerRule?.accepted || [], url: 'blob:practice96-test', style: view.r.style });
        a.showResult(key);
        const actions = view.sttActions;
        const actionNames = [...actions.children].map(element => element.classList.contains('play-recording-btn') ? 'play' : element.classList.contains('translation-control') ? 'translation' : 'other');
        return { actionNames, rightAlign: getComputedStyle(view.wrap || view.result.parentElement.parentElement).textAlign, resultTextAlign: getComputedStyle(view.result).textAlign, actionsRight: actions.getBoundingClientRect().right, regionRight: view.result.parentElement.parentElement.getBoundingClientRect().right, visible: !view.translationControl.hidden };
    });
    assert.deepEqual(drillLayout.actionNames, ['play', 'translation'], 'Drill recording actions contain Play then Translation in one .stt-result-actions group');
    assert.equal(drillLayout.rightAlign, 'right', 'P9.6 STT result region retains right alignment');
    assert.equal(drillLayout.resultTextAlign, 'right', 'P9.6 STT text retains right alignment');
    assert.ok(Math.abs(drillLayout.actionsRight - drillLayout.regionRight) <= 1.5, 'P9.6 STT action group is flush with the result region right edge');
    assert.equal(drillLayout.visible, true, 'P9.6 translation button becomes visible after a saved result');

    await browser.close();
    console.log('PASS practice96');
})().catch(e => {
    console.error(e);
    process.exit(1);
});
