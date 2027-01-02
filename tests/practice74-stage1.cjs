'use strict';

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

function mockApis() {
    window.__p74Test = { spoken: [], recognitions: [] };
    Object.defineProperty(window, 'speechSynthesis', {
        value: {
            getVoices: () => [{ name: 'Google 日本語', voiceURI: 'ja', lang: 'ja-JP' }],
            addEventListener() {},
            onvoiceschanged: null,
            speak(u) { window.__p74Test.spoken.push(u.text); setTimeout(() => u?.onend?.(), 0); },
            cancel() {}
        }
    });
    window.SpeechSynthesisUtterance = class {
        constructor(text) { this.text = text; }
    };
    Object.defineProperty(navigator, 'mediaDevices', {
        value: {
            getUserMedia: async () => ({
                getTracks: () => [{ readyState: 'live', stop() { this.readyState = 'ended'; }, addEventListener() {} }]
            })
        }
    });
    window.MediaRecorder = class {
        constructor() { this.state = 'inactive'; this.mimeType = 'audio/webm'; }
        start() { this.state = 'recording'; }
        stop() {
            this.state = 'inactive';
            setTimeout(() => {
                this.ondataavailable?.({ data: new Blob(['x']) });
                this.onstop?.();
            }, 0);
        }
    };
    const SR = class {
        constructor() { window.__p74Test.recognitions.push(this); }
        start() {}
        stop() { setTimeout(() => this.onend?.(), 0); }
        abort() { setTimeout(() => this.onend?.(), 0); }
    };
    window.SpeechRecognition = SR;
    window.webkitSpeechRecognition = SR;
    window.AudioContext = class {
        constructor() { this.state = 'running'; this.sampleRate = 48000; }
        resume() { return Promise.resolve(); }
        close() { return Promise.resolve(); }
        createMediaStreamSource() { return { connect() {}, disconnect() {} }; }
        createAnalyser() { return { fftSize: 2048, getFloatTimeDomainData(a) { a.fill(0.1); }, disconnect() {} }; }
    };
}

(async () => {
    const server = await startServer();
    const port = server.address().port;
    const browser = await chromium.launch({
        headless: true,
        executablePath: process.env.CHROMIUM_PATH || chromium.executablePath(),
        args: ['--no-sandbox']
    });
    try {
        // Verify Index link opens practice7.4.html
        {
            const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
            const page = await ctx.newPage();
            await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'networkidle' });
            const link = page.locator('a[href="practice7.4.html"]');
            assert.equal(await link.count(), 1, 'Index must link to practice7.4.html');
            assert.ok((await link.textContent()).includes('Topic & Specifics — N₁はN₂がAdj'));
            await Promise.all([page.waitForURL('**/practice7.4.html'), link.click()]);
            await page.waitForSelector('#drill3 .drill-row');
            await ctx.close();
        }

        for (const width of [600, 1000, 1440]) {
            for (const theme of ['light', 'dark']) {
                const context = await browser.newContext({ viewport: { width, height: 1000 }, colorScheme: theme });
                const page = await context.newPage();
                const errors = [];
                page.on('pageerror', err => errors.push(err.message));
                await page.addInitScript(mockApis);
                await page.goto(`http://127.0.0.1:${port}/practice7.4.html`, { waitUntil: 'networkidle' });
                await page.waitForSelector('#drill3 .drill-row');
                await page.evaluate(t => {
                    document.documentElement.setAttribute('data-theme', t);
                    if (t === 'dark') document.body.classList.add('dark-mode');
                    else document.body.classList.remove('dark-mode');
                    const recToggle = document.querySelector('#toggleRecordMode');
                    if (recToggle?.checked) recToggle.click();
                    const playToggle = document.querySelector('#togglePlaybackMode');
                    if (playToggle?.checked) playToggle.click();
                }, theme);

                const state = await page.evaluate(() => {
                    const ex1 = document.querySelector('#p74Example');
                    const leftNote = ex1?.querySelector('.p74-ex1-left-note');
                    const rightNote = ex1?.querySelector('#p74Ex1Note');
                    const cueEl = ex1?.querySelector('.p81-example-cue');
                    const arrowEl = ex1?.querySelector('.p81-arrow');
                    const arrowSvg = arrowEl?.querySelector('svg');
                    const audioBtn = ex1?.querySelector('.ex-audio-btn');
                    const audioIconWrap = audioBtn?.querySelector('.ex-audio-icon');
                    const leftJaEl = cueEl?.querySelector('.p74-ex1-cue-ja');
                    const leftEnEl = cueEl?.querySelector('.p74-ex1-translation');
                    const modelEl = ex1?.querySelector('.p00-model-text');
                    const modelEnEl = ex1?.querySelector('.p81-model .p74-ex1-translation');
                    const boxOf = el => el ? el.getBoundingClientRect().toJSON() : null;
                    const styleOf = el => el ? { fontFamily: getComputedStyle(el).fontFamily, fontSize: parseFloat(getComputedStyle(el).fontSize), color: getComputedStyle(el).color } : null;
                    return {
                        title: document.title,
                        h1: document.querySelector('h1')?.textContent?.trim(),
                        hasP00Class: document.body.classList.contains('practice00-page'),
                        speechStyleCount: document.querySelectorAll('#speechStyleControl').length,
                        beyondCount: document.querySelectorAll('#unlearnedAccordion').length,
                        exCount: document.querySelectorAll('.p81-example-row').length,
                        drCount: document.querySelectorAll('.drill-row').length,
                        duplicateIds: document.querySelectorAll('#drill1Container').length,
                        arrowWidth: arrowSvg?.getAttribute('width'),
                        arrowHeight: arrowSvg?.getAttribute('height'),
                        arrowFill: arrowSvg?.getAttribute('fill'),
                        exAudioHasExampleBtnClass: Boolean(audioBtn?.classList.contains('example-button')),
                        exAudioHasIconWrap: Boolean(audioIconWrap?.querySelector('svg.fluent-icon-speaker2')),
                        drillButtonsHaveExampleClass: [...document.querySelectorAll('.drill-listen-btn, .drill-record-btn, .p82-copy-button')].every(b => b.classList.contains('example-button')),
                        leftNoteInsideEx1: Boolean(leftNote),
                        rightNoteInsideEx1: Boolean(rightNote),
                        leftNoteLabel: leftNote?.querySelector('.p00-p53-note-label')?.textContent?.trim(),
                        leftNoteText: leftNote?.textContent || '',
                        noteLabel: rightNote?.querySelector('.p00-p53-note-label')?.textContent?.trim(),
                        rightNoteText: rightNote?.textContent || '',
                        ex1Box: boxOf(ex1),
                        cueBox: boxOf(cueEl),
                        leftJaBox: boxOf(leftJaEl),
                        leftEnBox: boxOf(leftEnEl),
                        arrowBox: boxOf(arrowEl),
                        audioBox: boxOf(audioBtn),
                        modelBox: boxOf(modelEl),
                        modelEnBox: boxOf(modelEnEl),
                        leftNoteBox: boxOf(leftNote),
                        rightNoteBox: boxOf(rightNote),
                        leftEnHasP82Class: Boolean(leftEnEl?.classList.contains('p82-translation-text') && leftEnEl?.classList.contains('vocab-inline')),
                        modelEnHasP82Class: Boolean(modelEnEl?.classList.contains('p82-translation-text') && modelEnEl?.classList.contains('vocab-inline')),
                        leftEnStyle: styleOf(leftEnEl),
                        modelEnStyle: styleOf(modelEnEl),
                        modelStyle: styleOf(modelEl),
                        dr1Desc: document.querySelector('#drill1 .info-panel-desc')?.textContent?.trim(),
                        dr2Desc: document.querySelector('#drill2 .info-panel-desc')?.textContent?.trim(),
                        dr3Desc: document.querySelector('#drill3 .info-panel-desc')?.textContent?.trim(),
                        ex1Left: leftJaEl?.textContent?.trim(),
                        ex1LeftEn: leftEnEl?.textContent?.trim(),
                        ex1Model: modelEl?.textContent?.trim(),
                        ex1ModelEn: modelEnEl?.textContent?.trim(),
                        ex2Left: document.querySelector('#p74Example2 .p81-example-cue')?.textContent?.trim(),
                        ex2Model: document.querySelector('#p74Example2 .p00-model-text')?.textContent?.trim(),
                        ex3Left: document.querySelector('#p74Example3 .p81-example-cue')?.textContent?.trim(),
                        ex3Model: document.querySelector('#p74Example3 .p00-model-text')?.textContent?.trim(),
                        dr1Left: document.querySelector('#drill1 .p81-cue-words')?.textContent?.trim(),
                        dr2Left: document.querySelector('#drill2 .p81-cue-words')?.textContent?.trim(),
                        dr3Left: document.querySelector('#drill3 .p81-cue-words')?.textContent?.trim(),
                        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
                    };
                });

                const overlaps = (a, b) => a && b && !(a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1);

                assert.equal(state.title, 'Practice 7.4: Topic & Specifics — N₁はN₂がAdj');
                assert.equal(state.h1, 'Practice 7.4: Topic & Specifics — N₁はN₂がAdj');
                assert.equal(state.hasP00Class, true, 'P7.4 must include practice00-page class');
                assert.equal(state.duplicateIds, 1, 'Must not duplicate #drill1Container');
                assert.equal(state.speechStyleCount, 0, 'Formal-only Stage 1 must not render Speech Style control');
                assert.equal(state.beyondCount, 0, 'Stage 1 must not render Beyond accordion');
                assert.equal(state.exCount, 3);
                assert.equal(state.drCount, 3);
                assert.equal(state.arrowWidth, '28', 'P0.0 arrow SVG width must be 28');
                assert.equal(state.arrowHeight, '28', 'P0.0 arrow SVG height must be 28');
                assert.equal(state.arrowFill, '#F28C28', 'P0.0 arrow SVG fill must be #F28C28');
                assert.equal(state.exAudioHasExampleBtnClass, true, 'Ex audio button must have .example-button');
                assert.equal(state.exAudioHasIconWrap, true, 'Ex audio button must wrap speaker SVG in .ex-audio-icon');
                assert.equal(state.drillButtonsHaveExampleClass, true, 'Drill/Copy buttons must have .example-button');
                assert.equal(state.leftNoteInsideEx1, true, 'Left NOTE must be inside #p74Example');
                assert.equal(state.rightNoteInsideEx1, true, 'Right NOTE must be inside #p74Example');
                assert.equal(state.leftNoteLabel, 'NOTE');
                assert.equal(state.leftNoteText, 'NOTEHere, N₁’s N₂ is the topic; the adjective describes that part.');
                assert.equal(state.noteLabel, 'NOTE');
                assert.equal(state.rightNoteText, 'NOTEN₁ is the topic; が singles out N₂ as the feature being described.');
                assert.equal(state.leftEnHasP82Class, true, 'Ex1 left translation must use P8.2 .p82-translation-text.vocab-inline');
                assert.equal(state.modelEnHasP82Class, true, 'Ex1 right translation must use P8.2 .p82-translation-text.vocab-inline');
                assert.ok(/Lato/i.test(state.leftEnStyle.fontFamily) && /Lato/i.test(state.modelEnStyle.fontFamily), 'Translations must use --font-latin (Lato)');
                assert.ok(state.modelEnStyle.fontSize < state.modelStyle.fontSize, 'Translation font size (0.85em) must be smaller than Japanese model');
                assert.ok(state.leftEnBox.top >= state.leftJaBox.bottom - 1, `${width}/${theme}: left English translation must sit below left Japanese`);
                assert.ok(state.modelEnBox.top >= state.modelBox.bottom - 1, `${width}/${theme}: right English translation must sit below right Japanese`);
                for (const noteBox of [state.leftNoteBox, state.rightNoteBox]) {
                    assert.ok(noteBox.left >= state.ex1Box.left - 1 && noteBox.right <= state.ex1Box.right + 1, `${width}/${theme}: note inside ex1 horizontally`);
                    assert.ok(noteBox.top >= state.ex1Box.top - 1 && noteBox.bottom <= state.ex1Box.bottom + 1, `${width}/${theme}: note inside ex1 vertically`);
                    for (const elBox of [state.cueBox, state.arrowBox, state.audioBox, state.modelBox, state.modelEnBox]) {
                        assert.equal(overlaps(noteBox, elBox), false, `${width}/${theme}: note must not overlap example row`);
                    }
                }
                assert.equal(overlaps(state.leftNoteBox, state.rightNoteBox), false, `${width}/${theme}: left and right notes must not overlap`);
                assert.ok(state.dr1Desc.includes('N₁のN₂はAdjです') && state.dr1Desc.includes('N₁はN₂がAdjです'));
                assert.ok(state.dr2Desc.includes('N₁はN₂がAdjです') && state.dr2Desc.includes('N₂＋が'));
                assert.ok(state.dr3Desc.includes('N₁はN₂がAdjです'));
                assert.equal(state.ex1Left, 'ぞうのはなは、ながいです。');
                assert.equal(state.ex1LeftEn, '“The elephant’s trunk is long.”');
                assert.equal(state.ex1Model, 'ぞうは、はながながいです。');
                assert.equal(state.ex1ModelEn, '“As for the elephant, its trunk is long.”');
                assert.equal(state.ex2Left, 'たけしさん / せ / 高い');
                assert.equal(state.ex2Model, 'たけしさんは、せが高いです。');
                assert.equal(state.ex3Left, 'メアリーさん / 日本語 / すき');
                assert.equal(state.ex3Model, 'メアリーさんは、日本語がすきです。');
                assert.equal(state.dr1Left, 'ぞうのみみは、大きいです。');
                assert.equal(state.dr2Left, 'ともこさん / かみ / ながい');
                assert.equal(state.dr3Left, 'たけしさん / コーヒー / すき');
                assert.ok(state.overflow <= 0, `Horizontal overflow at ${width}/${theme}: ${state.overflow}`);

                // Verify TTS uses specified kanji completion sentences
                await page.click('#p74Example .ex-audio-btn');
                await page.click('#p74Example2 .ex-audio-btn');
                await page.click('#p74Example3 .ex-audio-btn');
                await page.waitForTimeout(30);
                const spoken = await page.evaluate(() => window.__p74Test.spoken);
                assert.deepEqual(spoken, [
                    '象は、鼻が長いです。',
                    'たけしさんは、背が高いです。',
                    'メアリーさんは、日本語が好きです。'
                ]);

                // Verify Script Mode toggle
                await page.click('#scriptModeControl [data-value="hiragana"]');
                assert.equal((await page.locator('#drill1 .p81-cue-words').textContent()).trim(), 'ぞうのみみは、おおきいです。');
                assert.equal((await page.locator('#p74Example3 .p00-model-text').textContent()).trim(), 'メアリーさんは、にほんごがすきです。');
                await page.click('#scriptModeControl [data-value="kanji"]');

                assert.deepEqual(errors, [], `Page errors at ${width}/${theme}: ${errors.join('; ')}`);
                await context.close();
            }
        }
        console.log('practice74-stage1.cjs: ALL PASS (Index link, P0.0 arrow/buttons, 600/1000/1440px, Light/Dark, 6 items, Note, TTS kanji, Script toggle)');
    } finally {
        await browser.close();
        server.close();
    }
})();
