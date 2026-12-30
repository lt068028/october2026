'use strict';

// Verify that record-start buttons across all 13 legacy pages render
// Fluent Mic 24 Regular (mic, regular, 20x20px, aria-hidden="true") with
// preserved accessible name, dimensions, and disabled/re-enabled transitions.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const MIC_REGULAR_PATH =
    'M18.25 11c.38 0 .7.28.74.65l.01.1v.5a6.75 6.75 0 0 1-6.25 6.73v2.27a.75.75 0 0 1-1.5.1v-2.37A6.75 6.75 0 0 1 5 12.48v-.73a.75.75 0 0 1 1.5-.1v.6a5.25 5.25 0 0 0 5.03 5.25h.72a5.25 5.25 0 0 0 5.25-5.03v-.72c0-.41.34-.75.75-.75M12 2a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4m0 1.5A2.5 2.5 0 0 0 9.5 6v6a2.5 2.5 0 0 0 5 0V6A2.5 2.5 0 0 0 12 3.5';

const LEGACY_PAGES = [
    'practice1.1',
    'practice1.2',
    'practice2.1',
    'practice2.2',
    'practice2.3',
    'practice7.1',
    'practice7.2',
    'practice7.3',
    'practice8.1',
    'practice8.3',
    'composition1',
    'pronunciation1',
    'pronunciation2'
];

function mockBrowserApis() {
    window.t = {
        spoken: [],
        audios: [],
        tracks: [],
        recorders: [],
        recognitions: [],
        speaking: false
    };
    Object.defineProperty(window, 'speechSynthesis', {
        value: {
            getVoices: () => [
                { name: 'Google A', voiceURI: 'a', lang: 'ja-JP' }
            ],
            addEventListener() {},
            onvoiceschanged: null,
            speak(u) {
                window.t.spoken.push(u);
                this.current = u;
            },
            cancel() {
                const u = this.current;
                this.current = null;
                u?.onerror?.({ error: 'canceled' });
            }
        }
    });
    window.SpeechSynthesisUtterance = class {
        constructor(text) {
            this.text = text;
        }
    };
    Object.defineProperty(navigator, 'mediaDevices', {
        value: {
            getUserMedia: () =>
                new Promise(resolve => {
                    const track = {
                        readyState: 'live',
                        stop() { this.readyState = 'ended'; },
                        addEventListener() {}
                    };
                    window.t.tracks.push(track);
                    resolve({ getTracks: () => [track] });
                })
        }
    });
    window.Worker = class {
        postMessage() {
            queueMicrotask(() => {
                if (!this.terminated) {
                    this.onmessage?.({ data: { frames: [{ time: 0, f0: 180 }, { time: 0.02, f0: 190 }] } });
                }
            });
        }
        terminate() { this.terminated = true; }
    };
    window.MediaRecorder = class {
        constructor(stream) {
            this.stream = stream;
            this.state = 'inactive';
            this.mimeType = 'audio/webm';
            window.t.recorders.push(this);
        }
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
        constructor(url) { this.url = url; this.src = url; window.t.audios.push(this); }
        play() { this.paused = false; return Promise.resolve(); }
        pause() { this.paused = true; }
    };
    window.AudioContext = class {
        constructor() { this.state = 'running'; this.sampleRate = 48000; }
        resume() { return Promise.resolve(); }
        close() { this.state = 'closed'; return Promise.resolve(); }
        createMediaStreamSource() { return { connect() {}, disconnect() {} }; }
        createAnalyser() {
            return {
                fftSize: 2048,
                getFloatTimeDomainData(arr) { arr.fill(window.t.speaking ? 0.08 : 0); },
                disconnect() {}
            };
        }
        decodeAudioData() {
            return Promise.resolve({
                sampleRate: 48000,
                numberOfChannels: 1,
                length: 48000,
                getChannelData: () => new Float32Array(48000)
            });
        }
    };
}

async function openLegacyPage(browser, name) {
    const page = await browser.newPage();
    page.errors = [];
    page.on('pageerror', err => page.errors.push(err.message));
    await page.addInitScript(mockBrowserApis);
    await page.route('http://drill.test/**', route => {
        const pathname = new URL(route.request().url()).pathname;
        const file = path.join(ROOT, pathname);
        if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
            return route.fulfill({ status: 404, body: '' });
        }
        const ext = path.extname(file);
        const contentType =
            ext === '.js' ? 'text/javascript' :
            ext === '.css' ? 'text/css' :
            ext === '.svg' ? 'image/svg+xml' :
            'text/html';
        return route.fulfill({ body: fs.readFileSync(file), contentType });
    });
    await page.goto(`http://drill.test/${name}.html`);
    await page.waitForTimeout(80);
    if (name.startsWith('pronunciation')) {
        await page.evaluate(() => {
            if (typeof estimateF0Frames === 'function') {
                estimateF0Frames = () => [{ time: 0, f0: 180 }, { time: 0.02, f0: 190 }];
            }
            if (typeof drawPitchCurve === 'function') {
                drawPitchCurve = (s, u, m) => { s.drawn = { u, m }; };
            }
            if (typeof drawPitchPlaceholder === 'function') {
                drawPitchPlaceholder = s => { s.drawn = { u: null, m: null }; };
            }
        });
    }
    return page;
}

(async () => {
    const pagesToRun = process.env.PRACTICE_PAGES
        ? LEGACY_PAGES.filter(name => process.env.PRACTICE_PAGES.split(',').includes(name))
        : LEGACY_PAGES;

    const browser = await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH || process.env.CHROME_BIN || '/usr/bin/chromium',
        headless: true,
        args: ['--no-sandbox']
    });

    try {
        for (const name of pagesToRun) {
            const page = await openLegacyPage(browser, name);
            try {
                const init = await page.evaluate(() => {
                    const btns = [...document.querySelectorAll('button[data-audio-role="record"]')];
                    return btns.map(btn => {
                        const svg = btn.querySelector('svg.fluent-icon-mic');
                        const rect = btn.getBoundingClientRect();
                        const svgRect = svg?.getBoundingClientRect();
                        return {
                            text: btn.textContent.trim(),
                            ariaLabel: btn.getAttribute('aria-label'),
                            disabled: btn.disabled,
                            width: rect.width,
                            height: rect.height,
                            hasSvg: Boolean(svg),
                            isFilled: svg ? svg.classList.contains('fluent-icon-filled') : null,
                            ariaHidden: svg?.getAttribute('aria-hidden') || null,
                            svgWidthAttr: svg?.getAttribute('width') || null,
                            svgHeightAttr: svg?.getAttribute('height') || null,
                            svgRectWidth: svgRect ? Math.round(svgRect.width) : 0,
                            svgRectHeight: svgRect ? Math.round(svgRect.height) : 0,
                            pathD: svg?.querySelector('path')?.getAttribute('d') || ''
                        };
                    });
                });

                assert.ok(init.length > 0, `${name}: expected record buttons with data-audio-role="record"`);
                for (const item of init) {
                    assert.ok(!/[🎙️⏺️]/.test(item.text), `${name}: mic emoji must not appear (${item.text})`);
                    assert.ok(item.text.includes('とる'), `${name}: visible text とる must remain`);
                    assert.equal(item.hasSvg, true, `${name}: svg.fluent-icon-mic missing`);
                    assert.equal(item.isFilled, false, `${name}: must be Regular variant, not Filled`);
                    assert.equal(item.ariaHidden, 'true', `${name}: SVG must have aria-hidden="true"`);
                    assert.equal(item.svgWidthAttr, '20', `${name}: svg width attr must be 20`);
                    assert.equal(item.svgHeightAttr, '20', `${name}: svg height attr must be 20`);
                    assert.equal(item.svgRectWidth, 20, `${name}: rendered svg width must be 20px`);
                    assert.equal(item.svgRectHeight, 20, `${name}: rendered svg height must be 20px`);
                    assert.equal(item.pathD, MIC_REGULAR_PATH, `${name}: SVG path must match Mic 24 Regular`);
                    assert.ok(item.width > 0 && item.height > 0, `${name}: button dimensions must be positive`);
                }

                // Start recording -> verify record button disabled during recording -> stop -> verify re-enabled
                await page.evaluate(() => {
                    window.t.speaking = true;
                    const autoStop = document.querySelector('#toggleRecordMode');
                    if (autoStop && autoStop.checked) autoStop.click();
                    const autoCompare = document.querySelector('#togglePlaybackMode');
                    if (autoCompare && autoCompare.checked) autoCompare.click();
                    const btn = document.querySelector('button[data-audio-role="record"]:not(:disabled)');
                    if (!btn) throw new Error('Enabled record button not found');
                    btn.dataset.underTest = 'true';
                    btn.click();
                });
                await page.waitForTimeout(300);

                const duringRecDisabled = await page.evaluate(() => {
                    const btn = document.querySelector('button[data-under-test="true"]');
                    return Boolean(btn && btn.disabled);
                });
                assert.equal(duringRecDisabled, true, `${name}: record button should be disabled during recording`);

                await page.evaluate(() => {
                    const rec = window.t.recognitions.at(-1);
                    const result = [{ transcript: '私は学生です' }];
                    result.isFinal = true;
                    rec?.onresult?.({ resultIndex: 0, results: [result] });
                    rec?.onspeechstart?.();
                });
                await page.locator('.stop-btn-active:not(:disabled)').click();
                await page.waitForTimeout(120);

                const afterStop = await page.evaluate(() => {
                    const btn = document.querySelector('button[data-under-test="true"]');
                    return {
                        disabled: btn ? btn.disabled : null,
                        hasSvg: Boolean(btn?.querySelector('svg.fluent-icon-mic')),
                        hasEmoji: /[🎙️⏺️]/.test(btn?.textContent || '')
                    };
                });
                assert.equal(afterStop.disabled, false, `${name}: record button should re-enable after stop`);
                assert.equal(afterStop.hasSvg, true, `${name}: Mic SVG should remain after stop`);
                assert.equal(afterStop.hasEmoji, false, `${name}: no mic emoji after stop`);
                assert.deepEqual(page.errors, [], `${name}: unexpected page errors: ${page.errors.join('; ')}`);
                console.log(`PASS ${name} (${init.length} record buttons)`);
            } finally {
                await page.close();
            }
        }
        console.log(`legacy-mic-icons.cjs: ALL PASS (${pagesToRun.length}/13 pages)`);
    } finally {
        await browser.close();
    }
})();
