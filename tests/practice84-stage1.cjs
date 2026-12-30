const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const server = http.createServer((request, response) => {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const file = path.join(root, pathname.replace(/^\//, ''));
    if (!file.startsWith(root + path.sep)) {
        response.writeHead(403).end();
        return;
    }
    fs.readFile(file, (error, data) => {
        if (error) {
            response.writeHead(404).end();
            return;
        }
        const type = file.endsWith('.html') ? 'text/html' : file.endsWith('.js') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : 'application/octet-stream';
        response.writeHead(200, { 'content-type': type });
        response.end(data);
    });
});

(async () => {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_BIN || '/usr/bin/chromium' });
    try {
        for (const width of [600, 1000, 1440]) {
            const page = await browser.newPage({ viewport: { width, height: 1000 } });
            const errors = [];
            page.on('pageerror', error => errors.push(error.message));
            await page.goto(`http://127.0.0.1:${server.address().port}/practice8.4.html`);
            await page.waitForSelector('#drill1 .recording-table');

            const reference = await browser.newPage({ viewport: {width, height: 1000} });
            await reference.goto(`http://127.0.0.1:${server.address().port}/practice0.0.html`);
            await reference.waitForSelector('#drill10 .p81-arrow svg');
            const appearance = node => {
                const cs = getComputedStyle(node), rect = node.getBoundingClientRect();
                return {height: rect.height, fontSize: cs.fontSize, color: cs.color, display: cs.display, gap: cs.gap, padding: cs.padding};
            };
            for (const value of ['hiragana', 'kanji']) {
                const selector = `#scriptModeControl [data-value="${value}"]`;
                assert.deepEqual(await page.locator(selector).evaluate(appearance), await reference.locator(selector).evaluate(appearance), 'Script button matches P0.0 rendered style');
                assert.deepEqual(await page.locator(selector+' svg').evaluate(appearance), await reference.locator(selector+' svg').evaluate(appearance), 'Script icon matches P0.0 rendered style');
            }
            assert.equal(await page.locator('#p84Example .p81-arrow svg').first().evaluate(n=>n.outerHTML), await reference.locator('#drill10 .p81-arrow svg').first().evaluate(n=>n.outerHTML), 'Arrow is the P0.0 SVG');
            assert.equal(await page.locator('#drill1 .info-panel-desc svg').evaluate(n=>n.outerHTML), await reference.locator('#drill10 .info-panel-desc svg').evaluate(n=>n.outerHTML), 'Instruction uses P0.0 bulb');
            const gap = node => node.nextElementSibling.getBoundingClientRect().top - node.getBoundingClientRect().bottom;
            assert.equal(await page.locator('#p84Example').evaluate(gap), await reference.locator('#drill10 > .example-box').evaluate(gap), 'Ex to Drill gap matches P0.0');
            const statusStyle = node => {const cs=getComputedStyle(node);return {fontSize:cs.fontSize,color:cs.color,whiteSpace:cs.whiteSpace};};
            assert.deepEqual(await page.locator('#drill1 .not-recorded-yet').first().evaluate(statusStyle), await reference.locator('#drill10 .not-recorded-yet').first().evaluate(statusStyle), 'Not yet matches P0.0');
            assert.equal(await page.locator('.yn-answer-icon').count(), 0, 'Smile/Frown removed');
            await reference.close();
            assert.equal(await page.locator('#p84Example .p81-example-row').count(), 3, 'Example 1 has Q/Y/N rows');
            assert.equal(await page.locator('#p84Example2 .p81-example-row').count(), 3, 'Example 2 has Q/Y/N rows');
            assert.equal(await page.locator('#p84Example3 .p81-example-row').count(), 3, 'Example 3 has Q/Y/N rows');
            assert.deepEqual(await page.locator('#p84Example .p84-example-kind .conversation-role-circle').evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label'))), ['Question', 'Answer', 'Answer'], 'Example shows Q/A/A speech bubbles, following P0.0 Ex10');
            assert.equal(await page.locator('#p84Example .p81-arrow').count(), 3, 'Long Form to Casual arrow appears on all three rows');
            assert.equal(await page.locator('#scriptModeControl .p00-script-kana-icon').count(), 1, 'Hiragana button reuses P0.0 icon contract');
            assert.equal(await page.locator('#scriptModeControl .p00-script-kanji-icon').count(), 1, 'With Kanji button reuses P0.0 icon contract');
            const speechStyle = page.locator('#speechStyleControl');
            assert.deepEqual(await speechStyle.locator('button[data-value]').evaluateAll(buttons => buttons.map(button => ({
                value: button.dataset.value,
                disabled: button.disabled,
                ariaDisabled: button.getAttribute('aria-disabled'),
                pressed: button.getAttribute('aria-pressed'),
                selected: button.classList.contains('is-selected')
            }))), [
                { value: 'formal', disabled: true, ariaDisabled: 'true', pressed: 'false', selected: false },
                { value: 'informal', disabled: false, ariaDisabled: null, pressed: 'false', selected: false },
                { value: 'casual', disabled: false, ariaDisabled: null, pressed: 'true', selected: true }
            ], 'P8.4 supports Informal/Casual; Formal is non-applicable');
            for (const value of ['formal', 'informal', 'casual']) {
                assert.equal(await speechStyle.locator(`[data-value="${value}"] .p82-setting-icon`).count(), 1, `${value} uses the common SVG icon`);
            }
            const formalStyle = await speechStyle.locator('[data-value="formal"]').evaluate(button => {
                const style = getComputedStyle(button);
                return { opacity: style.opacity, backgroundColor: style.backgroundColor, borderStyle: style.borderStyle, cursor: style.cursor };
            });
            assert.equal(formalStyle.opacity, '0.55', 'Formal is visibly lighter than an available inactive style');
            assert.equal(formalStyle.backgroundColor, 'rgba(0, 0, 0, 0)', 'Formal has no individual button background');
            assert.equal(formalStyle.borderStyle, 'none', 'Formal has no individual button border');
            assert.equal(formalStyle.cursor, 'default', 'Formal is non-applicable, not forbidden');
            await speechStyle.locator('[data-value="formal"]').hover();
            assert.notEqual(await speechStyle.locator('[data-value="formal"]').evaluate(button => getComputedStyle(button, '::after').content), 'none', 'Formal has a PC hover-only non-applicable marker');
            assert.equal(await speechStyle.locator('[data-value="formal"]').evaluate(button => getComputedStyle(button).opacity), '1', 'Formal hover marker is not faded by the normal disabled opacity');
            assert.deepEqual(await page.locator('#p84Example .p81-example-row').evaluateAll(rows => rows.map(row => [...row.children].map(child => child.classList[0]))), [
                ['example-label-title', 'p81-example-cue', 'p81-arrow', 'example-button', 'p81-model'],
                ['example-label-title', 'p81-example-cue', 'p81-arrow', 'example-button', 'p81-model'],
                ['example-label-title', 'p81-example-cue', 'p81-arrow', 'example-button', 'p81-model']
            ], 'Example follows P0.0 five-part row structure');
            assert.equal(await page.locator('#drill1 .recording-table tbody > tr').count(), 24, 'Drill 1 has 8 cards x 3 rows');
            assert.equal(await page.locator('#drill2 .recording-table tbody > tr').count(), 24, 'Drill 2 has 8 cards x 3 rows');
            assert.equal(await page.locator('#drill3 .recording-table tbody > tr').count(), 24, 'Drill 3 has 8 cards x 3 rows');
            assert.equal(await page.locator('.p82-copy-button').count(), 3, 'Each of 3 drills has a Copy my sentences button');
            assert.equal(await page.locator('#unlearnedCounts').innerText(), 'ことば(1語)', 'Beyond L8 Words shows 1 word count');
            assert.equal(await page.locator('#drill1 .drill-number-cell').first().getAttribute('rowspan'), '3', 'one drill number spans all answer rows');
            assert.equal(await page.locator('#drill1 .drill-cue-cell').count(), 24, 'each Drill 1 row contains a Long Form cue');
            assert.equal(await page.locator('#drill1 .p81-controls .drill-listen-btn').count(), 24, 'each Drill 1 row has a speaker');
            assert.equal(await page.locator('#drill1 .p81-controls .drill-record-btn').count(), 24, 'each Drill 1 row has a microphone');
            const drillText = await page.locator('#drill1').innerText();
            for (const casualAnswer of ['おとうと、大学生？', 'うん、大学生だよ。', 'ううん、大学生じゃないよ。']) {
                assert.equal(drillText.includes(casualAnswer), false, `Drill does not reveal answer: ${casualAnswer}`);
            }
            assert.equal(await page.locator('#speechStyleControl [data-value="casual"]').getAttribute('aria-pressed'), 'true', 'Casual is default on load');
            assert.equal(await page.locator('#p84Example .p00-model-text').nth(0).innerText(), '今日、日曜日？', 'Q model has no よ');
            assert.equal(await page.locator('#p84Example .p00-model-text').nth(1).innerText(), 'うん、日曜日だよ。', 'affirmative model uses よ');
            assert.equal(await page.locator('#p84Example .p00-model-text').nth(2).innerText(), 'ううん、日曜日じゃないよ。', 'negative model uses よ');
            await page.locator('#speechStyleControl [data-value="informal"]').click();
            assert.equal(await page.locator('#p84Example .p00-model-text').nth(0).innerText(), '今日は、日曜日か？', 'Informal Q uses か？');
            assert.equal(await page.locator('#p84Example .p81-example-cue').nth(1).innerText(), '日曜日です。', 'Informal strips はい、 from left cue');
            await page.locator('#speechStyleControl [data-value="casual"]').click();
            await page.locator('#scriptModeControl [data-value="hiragana"]').click();
            assert.equal(await page.locator('#p84Example .p00-model-text').nth(0).innerText(), 'きょう、にちようび？', 'Hiragana mode converts controlled kanji');
            await page.locator('#scriptModeControl [data-value="kanji"]').click();
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `${width}px has no horizontal overflow`);
            assert.deepEqual(errors, [], `${width}px has no page errors`);
            await page.close();
        }
    } finally {
        await browser.close();
        await new Promise(resolve => server.close(resolve));
    }
    process.stdout.write('PASS: P8.4 full 3-drill structure, Beyond, Copy, Informal/Casual, hidden Drill answers, script toggle, and 600/1000/1440px layout.\n');
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
