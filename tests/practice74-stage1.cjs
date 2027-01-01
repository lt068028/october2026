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
        for (const width of [600, 1000, 1440]) {
            for (const theme of ['light', 'dark']) {
                const context = await browser.newContext({ viewport: { width, height: 1000 }, colorScheme: theme });
                const page = await context.newPage();
                const errors = [];
                page.on('pageerror', err => errors.push(err.message));
                await page.addInitScript(mockApis);
                await page.goto(`http://127.0.0.1:${port}/practice7.4.html`, { waitUntil: 'networkidle' });
                await page.waitForSelector('#drill3Container .drill-row');
                await page.evaluate(t => {
                    document.documentElement.setAttribute('data-theme', t);
                    if (t === 'dark') document.body.classList.add('dark-mode');
                    else document.body.classList.remove('dark-mode');
                    const recToggle = document.querySelector('#toggleRecordMode');
                    if (recToggle?.checked) recToggle.click();
                    const playToggle = document.querySelector('#togglePlaybackMode');
                    if (playToggle?.checked) playToggle.click();
                }, theme);

                const state = await page.evaluate(() => ({
                    title: document.title,
                    h1: document.querySelector('h1')?.textContent?.trim(),
                    speechStyleCount: document.querySelectorAll('#speechStyleControl').length,
                    beyondCount: document.querySelectorAll('#unlearnedAccordion').length,
                    exCount: document.querySelectorAll('.p81-example-row').length,
                    drCount: document.querySelectorAll('.drill-row').length,
                    noteLabel: document.querySelector('#p74Ex1Note .p00-p53-note-label')?.textContent?.trim(),
                    noteText: document.querySelector('#p74Ex1Note')?.textContent || '',
                    ex1Left: document.querySelector('#p74Example .p81-example-cue')?.textContent?.trim(),
                    ex1Model: document.querySelector('#p74Example .p00-model-text')?.textContent?.trim(),
                    ex2Left: document.querySelector('#p74Example2 .p81-example-cue')?.textContent?.trim(),
                    ex2Model: document.querySelector('#p74Example2 .p00-model-text')?.textContent?.trim(),
                    ex3Left: document.querySelector('#p74Example3 .p81-example-cue')?.textContent?.trim(),
                    ex3Model: document.querySelector('#p74Example3 .p00-model-text')?.textContent?.trim(),
                    dr1Left: document.querySelector('#drill1Container .p81-cue-words')?.textContent?.trim(),
                    dr2Left: document.querySelector('#drill2Container .p81-cue-words')?.textContent?.trim(),
                    dr3Left: document.querySelector('#drill3Container .p81-cue-words')?.textContent?.trim(),
                    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
                }));

                assert.equal(state.title, 'Practice 7.4: Topic & Specifics — N1は N2が Adj');
                assert.equal(state.h1, 'Practice 7.4: Topic & Specifics — N1は N2が Adj');
                assert.equal(state.speechStyleCount, 0, 'Formal-only Stage 1 must not render Speech Style control');
                assert.equal(state.beyondCount, 0, 'Stage 1 must not render Beyond accordion');
                assert.equal(state.exCount, 3);
                assert.equal(state.drCount, 3);
                assert.equal(state.noteLabel, 'NOTE');
                assert.ok(state.noteText.includes('Topic (は) vs. Spotlight (が)'));
                assert.equal(state.ex1Left, 'ぞうのはなは、ながいです。');
                assert.equal(state.ex1Model, 'ぞうは、はながながいです。');
                assert.equal(state.ex2Left, 'たけしさん／せ／高い');
                assert.equal(state.ex2Model, 'たけしさんは、せが高いです。');
                assert.equal(state.ex3Left, 'メアリーさん／日本語／すき');
                assert.equal(state.ex3Model, 'メアリーさんは、日本語がすきです。');
                assert.equal(state.dr1Left, 'ぞうのみみは、大きいです。');
                assert.equal(state.dr2Left, 'ともこさん／かみ／ながい');
                assert.equal(state.dr3Left, 'たけしさん／コーヒー／すき');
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
                assert.equal((await page.locator('#drill1Container .p81-cue-words').textContent()).trim(), 'ぞうのみみは、おおきいです。');
                assert.equal((await page.locator('#p74Example3 .p00-model-text').textContent()).trim(), 'メアリーさんは、にほんごがすきです。');
                await page.click('#scriptModeControl [data-value="kanji"]');

                assert.deepEqual(errors, [], `Page errors at ${width}/${theme}: ${errors.join('; ')}`);
                await context.close();
            }
        }
        console.log('practice74-stage1.cjs: ALL PASS (600/1000/1440px, Light/Dark, 6 items, Note, TTS kanji, Script toggle)');
    } finally {
        await browser.close();
        server.close();
    }
})();
