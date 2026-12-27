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

            assert.equal(await page.locator('#p84Example .p81-example-row').count(), 3, 'Example has Q/Y/N rows');
            assert.deepEqual(await page.locator('#p84Example .p84-example-kind .conversation-role-circle').evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label'))), ['Question', 'Answer', 'Answer'], 'Example shows Q/A/A speech bubbles, following P0.0 Ex10');
            assert.equal(await page.locator('#p84Example .p81-arrow').count(), 3, 'Long Form to Casual arrow appears on all three rows');
            assert.equal(await page.locator('#p84Example .ex-audio-btn[data-answer="yes"] .yn-inline-icon[data-answer="yes"]').count(), 1, 'affirmative speaker carries Smile');
            assert.equal(await page.locator('#p84Example .ex-audio-btn[data-answer="no"] .yn-inline-icon[data-answer="no"]').count(), 1, 'negative speaker carries Frown');
            assert.equal(await page.locator('#scriptModeControl .p00-script-kana-icon').count(), 1, 'Hiragana button reuses P0.0 icon contract');
            assert.equal(await page.locator('#scriptModeControl .p00-script-kanji-icon').count(), 1, 'With Kanji button reuses P0.0 icon contract');
            assert.deepEqual(await page.locator('#p84Example .p81-example-row').evaluateAll(rows => rows.map(row => [...row.children].map(child => child.classList[0]))), [
                ['example-label-title', 'p81-example-cue', 'p81-arrow', 'example-button', 'p81-model'],
                ['example-label-title', 'p81-example-cue', 'p81-arrow', 'example-button', 'p81-model'],
                ['example-label-title', 'p81-example-cue', 'p81-arrow', 'example-button', 'p81-model']
            ], 'Example follows P0.0 five-part row structure');
            assert.equal(await page.locator('#drill1 .recording-table tbody > tr').count(), 3, 'Drill 1-1 has Q/Y/N rows');
            assert.deepEqual(await page.locator('#drill1 .p84-drill-kind .conversation-role-circle').evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label'))), ['Question', 'Answer', 'Answer'], 'Drill shows Q/A/A bubbles while keeping each Long Form cue');
            assert.equal(await page.locator('#drill1 .drill-number-cell').getAttribute('rowspan'), '3', 'one drill number spans all answer rows');
            assert.equal(await page.locator('#drill1 .drill-cue-cell').count(), 3, 'each row contains a Long Form cue');
            assert.equal(await page.locator('#drill1 .p81-controls .drill-listen-btn').count(), 3, 'each row has a speaker');
            assert.equal(await page.locator('#drill1 .p81-controls .drill-record-btn').count(), 3, 'each row has a microphone');
            assert.equal(await page.locator('#drill1 .drill-listen-btn[data-answer="yes"] .yn-inline-icon[data-answer="yes"]').count(), 1, 'affirmative Drill model speaker carries Smile');
            assert.equal(await page.locator('#drill1 .drill-listen-btn[data-answer="no"] .yn-inline-icon[data-answer="no"]').count(), 1, 'negative Drill model speaker carries Frown');
            const drillText = await page.locator('#drill1').innerText();
            for (const casualAnswer of ['おとうと、大学生？', 'うん、大学生よ。', 'ううん、大学生じゃないよ。']) {
                assert.equal(drillText.includes(casualAnswer), false, `Drill does not reveal answer: ${casualAnswer}`);
            }
            assert.equal(await page.locator('#p84Example .p81-model').nth(0).innerText(), '今日、日曜日？', 'Q model has no よ');
            assert.equal(await page.locator('#p84Example .p81-model').nth(1).innerText(), 'うん、日曜日よ。', 'affirmative model uses よ');
            assert.equal(await page.locator('#p84Example .p81-model').nth(2).innerText(), 'ううん、日曜日じゃないよ。', 'negative model uses よ');
            await page.locator('#scriptModeControl [data-value="hiragana"]').click();
            assert.equal(await page.locator('#p84Example .p81-model').nth(0).innerText(), 'きょう、にちようび？', 'Hiragana mode converts controlled kanji');
            await page.locator('#scriptModeControl [data-value="kanji"]').click();
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `${width}px has no horizontal overflow`);
            assert.deepEqual(errors, [], `${width}px has no page errors`);
            await page.close();
        }
    } finally {
        await browser.close();
        await new Promise(resolve => server.close(resolve));
    }
    process.stdout.write('PASS: P8.4 Stage 1 P0.0 structure, hidden Drill answers, Casual models, script toggle, and 600/1000/1440px layout.\n');
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
