'use strict';

// Regression test for Practice 8.1 and Practice 8.3 Incomplete feedback rendering (§9):
// - P8.1 Incomplete calls FeedbackStatus.appendIncomplete without throwing runtime errors
// - P8.3 Incomplete renders as Incomplete (not undetermined)
// - Both render 25x25px Footprints SVG with aria-label="Incomplete", Light/Dark theme colors,
//   no mismatch diff/Fire/Keep going!, and clean transitions to/from Accepted and Mismatch.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');

function mockBrowserApis() {
    window.t = { recognitions: [], recorders: [], tracks: [], spoken: [] };
    Object.defineProperty(window, 'speechSynthesis', {
        value: {
            getVoices: () => [{ name: 'Google A', voiceURI: 'a', lang: 'ja-JP' }],
            addEventListener() {},
            onvoiceschanged: null,
            speak(u) { window.t.spoken.push(u.text); setTimeout(() => u?.onend?.(), 0); },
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
                window.t.tracks.push(track);
                return { getTracks: () => [track] };
            }
        }
    });
    window.MediaRecorder = class {
        constructor(stream) { this.stream = stream; this.state = 'inactive'; this.mimeType = 'audio/webm'; window.t.recorders.push(this); }
        start() { this.state = 'recording'; }
        stop() {
            this.state = 'inactive';
            setTimeout(() => {
                this.ondataavailable?.({ data: new Blob(['recorded']) });
                this.onstop?.();
            }, 0);
        }
    };
    window.SpeechRecognition = class {
        constructor() { window.t.recognitions.push(this); }
        start() {}
        stop() { setTimeout(() => this.onend?.(), 0); }
        abort() { setTimeout(() => this.onend?.(), 0); }
    };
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
        createAnalyser() { return { fftSize: 2048, getFloatTimeDomainData(a) { a.fill(0); }, disconnect() {} }; }
        decodeAudioData() {
            return Promise.resolve({ sampleRate: 48000, numberOfChannels: 1, length: 48000, getChannelData: () => new Float32Array(48000) });
        }
    };
}

async function openPage(browser, name) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
    page.errors = [];
    page.on('pageerror', error => page.errors.push(error.message));
    await page.addInitScript(mockBrowserApis);
    await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.protocol !== 'http:' && url.protocol !== 'https:') return route.continue();
        if (url.hostname !== 'app.local') return route.abort();
        const filePath = path.join(ROOT, decodeURIComponent(url.pathname.slice(1)));
        if (!filePath.startsWith(ROOT + path.sep) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
            return route.fulfill({ status: 404 });
        }
        const ext = path.extname(filePath);
        const contentType = {
            '.html': 'text/html',
            '.js': 'text/javascript',
            '.css': 'text/css',
            '.svg': 'image/svg+xml',
            '.png': 'image/png',
            '.json': 'application/json'
        }[ext] || 'application/octet-stream';
        return route.fulfill({ status: 200, contentType, body: fs.readFileSync(filePath) });
    });
    await page.goto(`http://app.local/${name}.html`);
    await page.waitForSelector('button[data-audio-role="record"]');
    // Turn off Auto-Compare and Autostop for deterministic manual recording
    await page.evaluate(() => {
        const recToggle = document.querySelector('#toggleRecordMode');
        if (recToggle?.checked) recToggle.click();
        const playToggle = document.querySelector('#togglePlaybackMode');
        if (playToggle?.checked) playToggle.click();
    });
    return page;
}

async function recordOnFirstRow(page, transcript) {
    await page.evaluate(() => {
        const btn = document.querySelector('#drill1Container button[data-audio-role="record"]:not(:disabled)');
        if (!btn) throw new Error('Record button not found');
        btn.click();
    });
    await page.waitForSelector('.stop-btn-active:not(:disabled)');
    await page.evaluate(text => {
        const r = window.t.recognitions.at(-1);
        const res = [{ transcript: text }];
        res.isFinal = true;
        r?.onresult?.({ resultIndex: 0, results: [res] });
        r?.onspeechstart?.();
    }, transcript);
    await page.locator('.stop-btn-active:not(:disabled)').click();
    await page.waitForTimeout(120);
}

const TARGETS = [
    {
        name: 'practice8.1',
        incompleteTranscript: 'ほんが',
        acceptedTranscript: 'ほんがすきです',
        mismatchTranscript: 'あいうえお'
    },
    {
        name: 'practice8.3',
        incompleteTranscript: null,
        acceptedTranscript: null,
        mismatchTranscript: 'あいうえお'
    }
];

(async () => {
    const browser = await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH || process.env.CHROME_BIN || '/usr/bin/chromium',
        headless: true,
        args: ['--no-sandbox']
    });

    try {
        for (const target of TARGETS) {
            const page = await openPage(browser, target.name);
            try {
                let acceptedText = target.acceptedTranscript;
                if (!acceptedText) {
                    // Capture the first recordable row's model sentence dynamically
                    await page.evaluate(() => {
                        const rec = document.querySelector('#drill1Container button[data-audio-role="record"]:not(:disabled)');
                        const row = rec?.closest('tr, .drill-row');
                        row?.querySelector('button[data-audio-role="listen"]:not(:disabled)')?.click();
                    });
                    await page.waitForTimeout(40);
                    acceptedText = await page.evaluate(() => window.t.spoken.at(-1));
                    assert.ok(acceptedText && acceptedText.length >= 4, `${target.name}: expected model text`);
                }
                const incompleteText = target.incompleteTranscript || acceptedText.slice(0, Math.max(4, Math.floor(acceptedText.length / 2)));

                for (const theme of ['light', 'dark']) {
                    await page.emulateMedia({ colorScheme: theme });
                    const expectedColor = theme === 'light' ? 'rgb(128, 100, 176)' : 'rgb(185, 162, 229)';

                    // 1. Mismatch first
                    await recordOnFirstRow(page, target.mismatchTranscript);
                    const mismatchState = await page.evaluate(() => {
                        const row = document.querySelector('#drill1Container .drill-row, #drill1Container tr[data-row]') || document.querySelector('#drill1Container .recording-result')?.closest('tr, .drill-row');
                        return {
                            hasFire: Boolean(row.querySelector('.feedback-retry-fire')),
                            corrHidden: row.querySelector('.correction-box')?.hidden
                        };
                    });
                    assert.equal(mismatchState.hasFire, true, `${target.name} [${theme}]: mismatch should show Fire`);
                    assert.equal(mismatchState.corrHidden, false, `${target.name} [${theme}]: correction-box should be visible on mismatch`);

                    // 2. Incomplete (overwriting Mismatch)
                    await recordOnFirstRow(page, incompleteText);
                    const incState = await page.evaluate(() => {
                        const result = document.querySelector('#drill1Container .result-text');
                        const row = result.closest('tr, .drill-row');
                        const badge = result.querySelector('.feedback-status-incomplete');
                        const svg = badge?.querySelector('svg');
                        const svgRect = svg?.getBoundingClientRect();
                        const corr = row.querySelector('.correction-box');
                        return {
                            text: result.textContent,
                            hasBadge: Boolean(badge),
                            dataStatus: badge?.dataset.feedbackStatus || null,
                            role: badge?.getAttribute('role') || null,
                            ariaLabel: badge?.getAttribute('aria-label') || null,
                            hasUndetermined: Boolean(result.querySelector('.feedback-status-undetermined, .feedback-status-tooltip')),
                            color: badge ? getComputedStyle(badge).color : null,
                            svgWidthAttr: svg?.getAttribute('width') || null,
                            svgHeightAttr: svg?.getAttribute('height') || null,
                            svgRectWidth: svgRect ? Math.round(svgRect.width) : 0,
                            svgRectHeight: svgRect ? Math.round(svgRect.height) : 0,
                            hasErrorSpan: Boolean(result.querySelector('span[style*="error-text"]')),
                            hasFire: Boolean(row.querySelector('.feedback-retry-fire')),
                            corrHidden: corr?.hidden,
                            corrChildren: corr?.children.length ?? 0
                        };
                    });

                    assert.equal(incState.hasBadge, true, `${target.name} [${theme}]: must render .feedback-status-incomplete (${JSON.stringify({ acceptedText, incompleteText, text: incState.text, hasErrorSpan: incState.hasErrorSpan, hasFire: incState.hasFire })})`);
                    assert.equal(incState.dataStatus, 'incomplete', `${target.name} [${theme}]: data-feedback-status must be incomplete`);
                    assert.equal(incState.role, 'img', `${target.name} [${theme}]: role must be img`);
                    assert.equal(incState.ariaLabel, 'Incomplete', `${target.name} [${theme}]: aria-label must be Incomplete`);
                    assert.equal(incState.hasUndetermined, false, `${target.name} [${theme}]: must not render undetermined badge/tooltip`);
                    assert.equal(incState.color, expectedColor, `${target.name} [${theme}]: color must match §9 (${expectedColor})`);
                    assert.equal(incState.svgWidthAttr, '25', `${target.name} [${theme}]: svg width attr must be 25`);
                    assert.equal(incState.svgHeightAttr, '25', `${target.name} [${theme}]: svg height attr must be 25`);
                    assert.equal(incState.svgRectWidth, 25, `${target.name} [${theme}]: rendered svg width must be 25px`);
                    assert.equal(incState.svgRectHeight, 25, `${target.name} [${theme}]: rendered svg height must be 25px`);
                    assert.equal(incState.hasErrorSpan, false, `${target.name} [${theme}]: incomplete must not show mismatch red diff`);
                    assert.equal(incState.hasFire, false, `${target.name} [${theme}]: incomplete must not show Fire`);
                    assert.equal(incState.corrHidden, true, `${target.name} [${theme}]: correction-box must be hidden on incomplete`);
                    assert.equal(incState.corrChildren, 0, `${target.name} [${theme}]: correction-box must be cleared on incomplete`);
                    assert.ok(incState.text && !incState.text.includes('Not yet'), `${target.name} [${theme}]: recorded text preserved (${incState.text})`);

                    // 3. Accepted (clears Incomplete)
                    await recordOnFirstRow(page, acceptedText);
                    const accState = await page.evaluate(() => {
                        const result = document.querySelector('#drill1Container .result-text');
                        const row = result.closest('tr, .drill-row');
                        return {
                            hasAccepted: Boolean(result.querySelector('.feedback-status-accepted')),
                            hasIncomplete: Boolean(result.querySelector('.feedback-status-incomplete')),
                            hasFire: Boolean(row.querySelector('.feedback-retry-fire'))
                        };
                    });
                    assert.equal(accState.hasAccepted, true, `${target.name} [${theme}]: Accepted badge must appear`);
                    assert.equal(accState.hasIncomplete, false, `${target.name} [${theme}]: stale Incomplete must be cleared`);
                    assert.equal(accState.hasFire, false, `${target.name} [${theme}]: stale Fire must be cleared`);
                }

                assert.deepEqual(page.errors, [], `${target.name}: unexpected page errors: ${page.errors.join('; ')}`);
                console.log(`PASS ${target.name}: Incomplete 25x25px Footprints (Light/Dark) + transitions`);
            } finally {
                await page.close();
            }
        }
        console.log('p81-p83-incomplete.cjs: ALL PASS');
    } finally {
        await browser.close();
    }
})();
