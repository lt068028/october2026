'use strict';

// Full-item classification contract test for Composition 1 (all 8 items) and Pronunciation 2 (all 5 items).
// Verifies DrillAnswer.classifyThreeStage unification across:
// - Formal / Informal / Casual models
// - Hiragana / Kanji / Katakana variants (including multi-char kanji in Pronunciation 2)
// - は/が particle interchangeability and "Both 'ga' and 'wa' are correct in this context." on Composition 1
// - Speech fillers, final particles (Formal/Casual allowed vs Informal rejected per §5.1)
// - Declarative ? mismatch (§6.4.1), question ? optionality, Casual か? rejection
// - Incomplete prefixes and Mismatch cases

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.json': 'application/json'
};

function startServer() {
    const server = http.createServer((req, res) => {
        const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
        const filePath = path.join(ROOT, pathname === '/' ? 'index.html' : pathname);
        if (!filePath.startsWith(ROOT + path.sep) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
            res.writeHead(404).end();
            return;
        }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
    });
    return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

(async () => {
    const server = await startServer();
    const port = server.address().port;
    const browser = await chromium.launch({
        headless: true,
        executablePath: process.env.CHROMIUM_PATH || chromium.executablePath(),
        args: ['--no-sandbox']
    });

    let checks = 0;
    try {
        // 1. Composition 1 (all 8 items)
        const compPage = await browser.newPage();
        compPage.on('pageerror', err => { throw err; });
        await compPage.goto(`http://127.0.0.1:${port}/composition1.html`, { waitUntil: 'networkidle' });
        await compPage.waitForSelector('#drill1Container .recording-actions button');

        const compResults = await compPage.evaluate(() => {
            const out = [];
            const test = (label, style, rowIndex, raw, expected) => {
                document.querySelector(`#speechStyleControl [data-value="${style}"]`)?.click();
                const item = drill1Data[rowIndex];
                const model = compositionModel(item);
                const refs = [model, compositionModel(item, false)];
                const actual = compositionClassify(raw, refs, { style, question: Boolean(item.question) });
                out.push({ label, actual, expected });
            };

            // All 8 items across Formal / Informal / Casual
            const formalModels = [
                '天気がいいです', '時計がほしいです', '仕事は楽しいです', '勉強はおもしろいです',
                '時間がないですか？', '天気が悪いですか？', '天気が良くないです', '傘がほしいです'
            ];
            const informalModels = [
                '天気がいい', '時計がほしい', '仕事は楽しい', '勉強はおもしろい',
                '時間がない？', '天気が悪い？', '天気が良くない', '傘がほしい'
            ];
            const casualOmittedModels = [
                '天気いいよ', '時計ほしいよ', '仕事楽しいよ', '勉強おもしろいよ',
                '時間ない？', '天気悪い？', '天気良くないよ', '傘ほしいよ'
            ];
            const casualKeptModels = [
                '天気がいいよ', '時計がほしいよ', '仕事は楽しいよ', '勉強はおもしろいよ',
                '時間がない？', '天気が悪い？', '天気が良くないよ', '傘がほしいよ'
            ];
            formalModels.forEach((raw, i) => test(`comp1 item${i + 1} formal`, 'formal', i, raw, 'accepted'));
            informalModels.forEach((raw, i) => test(`comp1 item${i + 1} informal`, 'informal', i, raw, 'accepted'));
            casualOmittedModels.forEach((raw, i) => test(`comp1 item${i + 1} casual omitted`, 'casual', i, raw, 'accepted'));
            casualKeptModels.forEach((raw, i) => test(`comp1 item${i + 1} casual kept`, 'casual', i, raw, 'accepted'));

            // Variants: hiragana, kanji, は/が interchangeability, fillers, final particles, ?, incomplete, mismatch
            test('comp1 hiragana', 'formal', 0, 'てんきがいいです', 'accepted');
            test('comp1 kanji 欲しい', 'formal', 1, '時計が欲しいです', 'accepted');
            test('comp1 kanji 面白い', 'formal', 3, '勉強が面白いです', 'accepted');
            test('comp1 は->が swap', 'formal', 2, '仕事が楽しいです', 'accepted');
            test('comp1 が->は swap', 'formal', 0, '天気はいいです', 'accepted');
            test('comp1 question は/が swap + no ?', 'formal', 4, '時間はないですか', 'accepted');
            test('comp1 filler accepted', 'formal', 0, 'えーと、天気がいいです', 'accepted');
            test('comp1 formal final particle yo accepted', 'formal', 0, '天気がいいですよ', 'accepted');
            test('comp1 casual final particle ne accepted', 'casual', 0, '天気いいね', 'accepted');
            test('comp1 informal final particle yo rejected', 'informal', 0, '天気がいいよ', 'mismatch');
            test('comp1 formal ? without か rejected', 'formal', 4, '時間がない？', 'mismatch');
            test('comp1 casual question with か？ rejected', 'casual', 4, '時間ないか？', 'mismatch');
            test('comp1 declarative with ? rejected (§6.4.1)', 'formal', 0, '天気がいいです？', 'mismatch');
            test('comp1 incomplete prefix hira', 'formal', 0, 'てんきが', 'incomplete');
            test('comp1 incomplete prefix kanji', 'formal', 2, '仕事', 'incomplete');
            test('comp1 mismatch unrelated', 'formal', 0, '時間がありません', 'mismatch');

            // Verify "Both 'ga' and 'wa' are correct in this context." DOM message on は/が swap
            document.querySelector('#speechStyleControl [data-value="formal"]')?.click();
            const row0 = document.querySelector('#drill1Container .drill-row');
            savedResults[0] = { rawTranscript: '天気はいいです' };
            renderAll();
            const row0Text = document.querySelector('#drill1Container .drill-row .result-text')?.textContent || '';
            const hasGaWaMsg = row0Text.includes("Both 'ga' and 'wa' are correct in this context.");

            return { out, hasGaWaMsg };
        });

        for (const r of compResults.out) {
            assert.equal(r.actual, r.expected, `${r.label}: expected ${r.expected}, got ${r.actual}`);
            checks++;
        }
        assert.ok(compResults.hasGaWaMsg, 'comp1 は/が swap displays Both ga and wa message');
        checks++;
        await compPage.close();

        // 2. Pronunciation 2 (all 5 items)
        const p2Page = await browser.newPage();
        p2Page.on('pageerror', err => { throw err; });
        await p2Page.goto(`http://127.0.0.1:${port}/pronunciation2.html`, { waitUntil: 'networkidle' });
        await p2Page.waitForSelector('#drill1List .recording-actions button');

        const p2Results = await p2Page.evaluate(() => {
            const out = [];
            const test = (label, style, rowIndex, raw, expected) => {
                document.querySelector(`#speechStyleControl [data-value="${style}"]`)?.click();
                const item = drill1Data[rowIndex];
                const m = p2Model(item);
                const refs = [m.kanji, m.hira, p2Model(item, false).kanji, p2Model(item, false).hira];
                const actual = p2Classify(raw, refs, { style, question: Boolean(item.question) });
                out.push({ label, actual, expected });
            };

            const formalModels = [
                '天気が、いいです', '時間が、ないです', '仕事が、ほしいです', '先生は、おもしろいです', '学校は、たのしいです'
            ];
            const informalModels = [
                '天気が、いい', '時間が、ない', '仕事が、ほしい', '先生は、おもしろい', '学校は、たのしい'
            ];
            formalModels.forEach((raw, i) => test(`p2 item${i + 1} formal`, 'formal', i, raw, 'accepted'));
            informalModels.forEach((raw, i) => test(`p2 item${i + 1} informal`, 'informal', i, raw, 'accepted'));

            // Multi-character kanji normalization in p2Normalize (previously broken char-by-char)
            test('p2 kanji 良い', 'formal', 0, '天気が良いです', 'accepted');
            test('p2 kanji 欲しい', 'formal', 2, '仕事が欲しいです', 'accepted');
            test('p2 kanji 面白い', 'formal', 3, '先生は面白いです', 'accepted');
            test('p2 kanji 楽しい', 'formal', 4, '学校は楽しいです', 'accepted');
            test('p2 hiragana', 'formal', 1, 'じかんがないです', 'accepted');
            test('p2 filler accepted', 'formal', 1, 'あのう、時間が、ないです', 'accepted');
            test('p2 formal final particle yo accepted', 'formal', 0, '天気がいいですよ', 'accepted');
            test('p2 informal final particle yo rejected', 'informal', 0, '天気がいいよ', 'mismatch');
            test('p2 declarative with ? rejected (§6.4.1)', 'formal', 0, '天気がいいです？', 'mismatch');
            test('p2 incomplete prefix kanji', 'formal', 4, '学校', 'incomplete');
            test('p2 incomplete prefix hira', 'formal', 3, 'せんせいは', 'incomplete');
            test('p2 mismatch unrelated', 'formal', 0, '時間がありません', 'mismatch');

            return out;
        });

        for (const r of p2Results) {
            assert.equal(r.actual, r.expected, `${r.label}: expected ${r.expected}, got ${r.actual}`);
            checks++;
        }
        await p2Page.close();

        console.log(`PASS comp1-p2-classification (${checks} classification/variant checks across all 8 Comp1 + 5 P2 items)`);
    } finally {
        await browser.close();
        server.close();
    }
})();
