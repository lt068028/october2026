'use strict';

// Regression test for three-state feedback (Accepted / Incomplete / Mismatch) on:
// - practice1.2
// - composition1
// - pronunciation2
// Verifies actual recording/STT flow, 25x25px Incomplete Footprints SVG, Light/Dark colors,
// ARIA attributes, absence of mismatch artifacts on Incomplete, and clean transitions at 600/1440px.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');

function mockBrowserApis() {
    window.__testRec = { recognitions: [], recorders: [], tracks: [] };
    Object.defineProperty(window, 'speechSynthesis', {
        value: {
            getVoices: () => [{ name: 'Google A', voiceURI: 'a', lang: 'ja-JP' }],
            addEventListener() {},
            onvoiceschanged: null,
            speak(u) { setTimeout(() => u?.onend?.(), 0); },
            cancel() {}
        }
    });
    window.SpeechSynthesisUtterance = class {
        constructor(text) { this.text = text; }
    };
    Object.defineProperty(navigator, 'mediaDevices', {
        value: {
            getUserMedia: async () => {
                const track = { readyState: 'live', stop() { this.readyState = 'ended'; }, addEventListener() {} };
                window.__testRec.tracks.push(track);
                return { getTracks: () => [track] };
            }
        }
    });
    window.MediaRecorder = class {
        constructor(stream) { this.stream = stream; this.state = 'inactive'; this.mimeType = 'audio/webm'; window.__testRec.recorders.push(this); }
        start() { this.state = 'recording'; }
        stop() {
            this.state = 'inactive';
            setTimeout(() => {
                this.ondataavailable?.({ data: new Blob(['recorded']) });
                this.onstop?.();
            }, 0);
        }
    };
    const SR = class {
        constructor() { window.__testRec.recognitions.push(this); }
        start() {}
        stop() { setTimeout(() => this.onend?.(), 0); }
        abort() { setTimeout(() => this.onend?.(), 0); }
    };
    window.SpeechRecognition = SR;
    window.webkitSpeechRecognition = SR;
    window.Audio = class {
        constructor(url) { this.url = url; this.src = url; }
        play() { return Promise.resolve(); }
        pause() {}
    };
    window.AudioContext = class {
        constructor() { this.state = 'running'; this.sampleRate = 48000; }
        resume() { return Promise.resolve(); }
        close() { this.state = 'closed'; return Promise.resolve(); }
        createMediaStreamSource() { return { connect() {}, disconnect() {} }; }
        createAnalyser() { return { fftSize: 2048, getFloatTimeDomainData(a) { a.fill(0.1); }, disconnect() {} }; }
        decodeAudioData() {
            return Promise.resolve({ sampleRate: 48000, numberOfChannels: 1, length: 48000, getChannelData: () => new Float32Array(48000) });
        }
    };
}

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

async function openPage(browser, port, pageName, width, theme) {
    const context = await browser.newContext({
        viewport: { width, height: 900 },
        colorScheme: theme
    });
    const page = await context.newPage();
    page.errors = [];
    page.on('pageerror', err => page.errors.push(err.message));
    await page.addInitScript(mockBrowserApis);
    await page.goto(`http://127.0.0.1:${port}/${pageName}.html`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.recording-actions button');
    await page.evaluate(t => {
        document.documentElement.setAttribute('data-theme', t);
        if (t === 'dark') document.body.classList.add('dark-mode');
        else document.body.classList.remove('dark-mode');
        const recToggle = document.querySelector('#toggleRecordMode');
        if (recToggle?.checked) recToggle.click();
        const playToggle = document.querySelector('#togglePlaybackMode');
        if (playToggle?.checked) playToggle.click();
    }, theme);
    return { context, page };
}

async function recordOnFirstDrill(page, containerSelector, transcript) {
    const prevCount = await page.evaluate(() => window.__testRec.recognitions.length);
    await page.evaluate(sel => {
        const container = document.querySelector(sel);
        const btn = Array.from(container.querySelectorAll('.recording-actions button'))
            .find(b => !b.disabled && /とる/.test(b.textContent || b.getAttribute('aria-label') || ''));
        if (!btn) throw new Error(`Record button not found in ${sel}`);
        btn.click();
    }, containerSelector);

    await page.waitForFunction(n => window.__testRec.recognitions.length > n, prevCount);
    await page.waitForFunction(sel => {
        const container = document.querySelector(sel);
        return Array.from(container.querySelectorAll('.recording-actions button'))
            .some(b => !b.disabled && (b.classList.contains('stop-btn-active') || /おわる|stop/i.test(b.textContent || b.getAttribute('aria-label') || '')));
    }, containerSelector);
    await page.waitForTimeout(360);

    await page.evaluate(({ sel, text }) => {
        const r = window.__testRec.recognitions.at(-1);
        const res = [{ transcript: text }];
        res.isFinal = true;
        r?.onresult?.({ resultIndex: 0, results: [res] });
        const container = document.querySelector(sel);
        const stopBtn = Array.from(container.querySelectorAll('.recording-actions button'))
            .find(b => !b.disabled && (b.classList.contains('stop-btn-active') || /おわる|stop/i.test(b.textContent || b.getAttribute('aria-label') || '')));
        if (!stopBtn) throw new Error(`Stop button not found in ${sel}`);
        stopBtn.click();
    }, { sel: containerSelector, text: transcript });

    try {
        await page.waitForFunction(sel => {
            const res = document.querySelector(`${sel} .result-text`);
            return res && !res.classList.contains('not-recorded-yet') && !/Recording|Preparing/i.test(res.textContent || '');
        }, containerSelector, { timeout: 5000 });
    } catch (err) {
        const diag = await page.evaluate(sel => {
            const res = document.querySelector(`${sel} .result-text`);
            return { url: location.pathname, className: res?.className, text: res?.textContent };
        }, containerSelector);
        throw new Error(`${err.message} | diag=${JSON.stringify(diag)}`);
    }
    await page.waitForTimeout(40);
}

async function inspectRow(page, containerSelector) {
    return page.evaluate(sel => {
        const row = document.querySelector(`${sel} .recording-controls`)?.closest('tr, .drill-row, .p81-drill-row, .drill-card') || document.querySelector(sel);
        const resultText = document.querySelector(`${sel} .result-text`);
        const correctionBox = document.querySelector(`${sel} .correction-box`);
        const incomplete = resultText?.querySelector('.feedback-status-incomplete');
        const incompleteSvg = incomplete?.querySelector('svg');
        const accepted = resultText?.querySelector('.feedback-status-accepted');
        const acceptedSvg = accepted?.querySelector('svg');
        const retryLabel = correctionBox?.querySelector('.feedback-retry-label');
        const retryFire = retryLabel?.querySelector('.feedback-retry-fire');
        const correctionVisible = correctionBox ? getComputedStyle(correctionBox).display !== 'none' : false;
        const redSpans = Array.from(resultText?.querySelectorAll('span') || []).filter(s => {
            const c = s.style.color || '';
            return c.includes('error-text');
        });
        return {
            resultText: resultText?.textContent || '',
            hasIncomplete: Boolean(incomplete),
            incompleteRole: incomplete?.getAttribute('role') || null,
            incompleteAriaLabel: incomplete?.getAttribute('aria-label') || null,
            incompleteColor: incomplete ? getComputedStyle(incomplete).color : null,
            incompleteSize: incompleteSvg ? [Math.round(incompleteSvg.getBoundingClientRect().width), Math.round(incompleteSvg.getBoundingClientRect().height)] : null,
            hasAccepted: Boolean(accepted),
            acceptedColor: accepted ? getComputedStyle(accepted).color : null,
            acceptedSize: acceptedSvg ? [Math.round(acceptedSvg.getBoundingClientRect().width), Math.round(acceptedSvg.getBoundingClientRect().height)] : null,
            correctionVisible,
            hasRetry: Boolean(retryLabel && retryFire),
            retryColor: retryLabel ? getComputedStyle(retryLabel).color : null,
            retrySize: retryFire ? [Math.round(retryFire.getBoundingClientRect().width), Math.round(retryFire.getBoundingClientRect().height)] : null,
            hasRedDiff: redSpans.length > 0 || (resultText?.textContent || '').includes('＿'),
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth
        };
    }, containerSelector);
}

const PAGES = [
    {
        name: 'practice1.2',
        container: '#drill1Container',
        incompleteInput: 'おにいさんは',
        acceptedInput: 'おにいさんはがくせいですか',
        mismatchInput: 'これはペンですか'
    },
    {
        name: 'composition1',
        container: '#drill1Container',
        incompleteInput: '天気が',
        acceptedInput: '天気がいいです',
        mismatchInput: '時間がありません'
    },
    {
        name: 'pronunciation2',
        container: '#drill1List',
        incompleteInput: '天気が',
        acceptedInput: '天気がいいです',
        mismatchInput: '時間がありません'
    }
];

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
        for (const spec of PAGES) {
            for (const width of [600, 1440]) {
                for (const theme of ['light', 'dark']) {
                    const { context, page } = await openPage(browser, port, spec.name, width, theme);
                    const ctx = `${spec.name} ${width}/${theme}`;
                    const expectedIncompleteColor = theme === 'dark' ? 'rgb(185, 162, 229)' : 'rgb(128, 100, 176)';
                    const expectedAcceptedColor = theme === 'dark' ? 'rgb(74, 222, 128)' : 'rgb(22, 163, 74)';
                    const expectedMismatchColor = theme === 'dark' ? 'rgb(228, 173, 105)' : 'rgb(180, 119, 50)';

                    // 1. Incomplete
                    await recordOnFirstDrill(page, spec.container, spec.incompleteInput);
                    const inc1 = await inspectRow(page, spec.container);
                    assert.ok(inc1.hasIncomplete, `${ctx}: Incomplete badge rendered`);
                    assert.equal(inc1.incompleteRole, 'img', `${ctx}: Incomplete role="img"`);
                    assert.equal(inc1.incompleteAriaLabel, 'Incomplete', `${ctx}: Incomplete aria-label`);
                    assert.deepEqual(inc1.incompleteSize, [25, 25], `${ctx}: Incomplete SVG is 25x25px`);
                    assert.equal(inc1.incompleteColor, expectedIncompleteColor, `${ctx}: Incomplete color matches ${theme}`);
                    assert.ok(!inc1.hasAccepted && !inc1.correctionVisible && !inc1.hasRetry && !inc1.hasRedDiff,
                        `${ctx}: Incomplete has no Accepted/Mismatch diff/Fire`);
                    assert.ok(inc1.scrollWidth <= width, `${ctx}: no overflow on Incomplete`);
                    checks++;

                    // 2. Incomplete -> Accepted
                    await recordOnFirstDrill(page, spec.container, spec.acceptedInput);
                    const acc = await inspectRow(page, spec.container);
                    assert.ok(acc.hasAccepted, `${ctx}: Accepted badge rendered`);
                    assert.deepEqual(acc.acceptedSize, [22, 22], `${ctx}: Accepted SVG is 22x22px`);
                    assert.equal(acc.acceptedColor, expectedAcceptedColor, `${ctx}: Accepted color matches ${theme}`);
                    assert.ok(!acc.hasIncomplete && !acc.correctionVisible && !acc.hasRetry && !acc.hasRedDiff,
                        `${ctx}: Accepted clears Incomplete/Mismatch`);
                    checks++;

                    // 3. Accepted -> Mismatch
                    await recordOnFirstDrill(page, spec.container, spec.mismatchInput);
                    const mis = await inspectRow(page, spec.container);
                    assert.ok(mis.correctionVisible && mis.hasRetry, `${ctx}: Mismatch Fire rendered`);
                    assert.deepEqual(mis.retrySize, [20, 20], `${ctx}: Mismatch Fire SVG is 20x20px`);
                    assert.equal(mis.retryColor, expectedMismatchColor, `${ctx}: Mismatch color matches ${theme}`);
                    assert.ok(!mis.hasAccepted && !mis.hasIncomplete, `${ctx}: Mismatch clears Accepted/Incomplete`);
                    checks++;

                    // 4. Mismatch -> Incomplete
                    await recordOnFirstDrill(page, spec.container, spec.incompleteInput);
                    const inc2 = await inspectRow(page, spec.container);
                    assert.ok(inc2.hasIncomplete && !inc2.correctionVisible && !inc2.hasRetry && !inc2.hasRedDiff && !inc2.hasAccepted,
                        `${ctx}: Mismatch -> Incomplete clears Fire/correctionBox/redDiff`);
                    checks++;

                    assert.deepEqual(page.errors, [], `${ctx}: no runtime page errors`);
                    await context.close();
                }
            }
        }
        console.log(`PASS p12-comp1-p2-three-state (${checks} state/layout checks across 3 pages x 600/1440px x Light/Dark)`);
    } finally {
        await browser.close();
        server.close();
    }
})();
