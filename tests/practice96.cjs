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
            if (i !== -1) s = s.slice(0, i) + 'window.audit96={rowsFor,evaluateAnswer,saved,render,speechText};' + s.slice(i);
            body = s;
        }
        const ext = path.extname(filePath);
        return route.fulfill({ body, contentType: mimeTypes[ext] || 'application/octet-stream' });
    });

    await page.goto('http://p96.test/practice9.6.html');
    assert.deepEqual(errors, [], 'Practice 9.6 loads without page errors');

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
        const timeArabic = a.evaluateAnswer('もう、8時半です。出かけてください。', dr1q);
        const keepsKatakana = a.rowsFor(2)[2][0].hira.includes('ジム')
            && a.rowsFor(3)[0][0].hira.includes('レポート')
            && a.rowsFor(4)[1][0].hira.includes('テスト');
        return { selfFailures, kanjiInHira, dr2ShortOnly, timeArabic, keepsKatakana };
    });

    assert.deepEqual(res.selfFailures, [], 'All 5 drills across all 3 styles self-evaluate as accepted');
    assert.deepEqual(res.kanjiInHira, [], 'Hiragana Only has no kanji');
    assert.equal(res.dr2ShortOnly, 'incomplete', 'Drill 2 requires 2 sentences (short answer is incomplete)');
    assert.equal(res.timeArabic, 'accepted', 'Time expression accepts Arabic numerals (8時)');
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
    await page.locator('#speechStyleControl [data-value="informal"]').click();
    assert.equal(await page.locator('#drill5 [data-row="dr5-1-a"] .drill-cue-cell').evaluate(el => el.textContent.includes('いや') && el.querySelectorAll('.p96-neg-symbol').length === 1), true, 'Informal Drill 5 shows いや and ⊖');
    assert.ok(await page.locator('#drill3 .p96-neg-symbol').count() >= 1, 'Drill 3 renders .p96-neg-symbol');
    assert.equal(await page.locator('.example-box').count(), 5, 'All 5 drills render an example-box');
    assert.equal(await page.evaluate(() => [0,1,2,3,4].every(i => window.audit96.rowsFor(i).length === 4)), true, 'All 5 drills have 4 drill cards');
    assert.equal(await page.evaluate(() => document.body.classList.contains('practice96-page')), true, 'body has practice96-page');
    assert.equal(await page.evaluate(() => Array.from(document.querySelectorAll('.example-box')).some(e => e.textContent.includes('[') || e.textContent.includes(']'))), false, 'Example boxes have no literal [ or ]');

    await browser.close();
    console.log('PASS practice96');
})().catch(e => {
    console.error(e);
    process.exit(1);
});
