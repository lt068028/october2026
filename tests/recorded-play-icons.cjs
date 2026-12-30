'use strict';

// Verify that recorded-audio replay buttons across all 13 legacy pages render
// Fluent Play Circle 24 Regular (UI_LAYOUT_SPEC.md §13.3), never ▶️ fallback,
// and restore Play Circle Regular after playback completes.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const PLAY_CIRCLE_REGULAR_PATH =
    'M10.86 8.15A1.25 1.25 0 0 0 9 9.25v5.5c0 .95 1.02 1.56 1.86 1.1l5.75-3.2a.75.75 0 0 0 0-1.3zM12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M3.5 12a8.5 8.5 0 1 1 17 0 8.5 8.5 0 0 1-17 0';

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
        requests: [],
        speaking: false
    };
    Object.defineProperty(window, 'speechSynthesis', {
        value: {
            getVoices: () => [
                { name: 'Google A', voiceURI: 'a', lang: 'ja-JP' },
                { name: 'Google B', voiceURI: 'b', lang: 'ja-JP' }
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
                        stop() {
                            this.readyState = 'ended';
                        },
                        addEventListener() {}
                    };
                    window.t.tracks.push(track);
                    resolve({ getTracks: () => [track] });
                })
        }
    });
    window.Worker = class {
        constructor() {}
        postMessage() {
            queueMicrotask(() => {
                if (!this.terminated) {
                    this.onmessage?.({ data: { frames: [{ time: 0, f0: 180 }, { time: 0.02, f0: 190 }] } });
                }
            });
        }
        terminate() {
            this.terminated = true;
        }
    };
    window.MediaRecorder = class {
        constructor(stream) {
            this.stream = stream;
            this.state = 'inactive';
            this.mimeType = 'audio/webm';
            window.t.recorders.push(this);
        }
        start() {
            this.state = 'recording';
        }
        stop() {
            this.state = 'inactive';
            setTimeout(() => {
                this.ondataavailable?.({ data: new Blob(['recorded']) });
                this.onstop?.();
            }, 0);
        }
    };
    window.SpeechRecognition = class {
        constructor() {
            window.t.recognitions.push(this);
        }
        start() {}
        stop() {
            setTimeout(() => this.onend?.(), 0);
        }
        abort() {
            setTimeout(() => this.onend?.(), 0);
        }
    };
    window.Audio = class {
        constructor(url) {
            this.url = url;
            this.src = url;
            window.t.audios.push(this);
        }
        play() {
            this.paused = false;
            return Promise.resolve();
        }
        pause() {
            this.paused = true;
        }
    };
    window.AudioContext = class {
        constructor() {
            this.state = 'running';
            this.sampleRate = 48000;
        }
        resume() {
            return Promise.resolve();
        }
        close() {
            this.state = 'closed';
            return Promise.resolve();
        }
        createMediaStreamSource() {
            return { connect() {}, disconnect() {} };
        }
        createAnalyser() {
            return {
                fftSize: 2048,
                getFloatTimeDomainData(arr) {
                    arr.fill(window.t.speaking ? 0.08 : 0);
                },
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

async function recordValidSample(page) {
    await page.evaluate(() => {
        window.t.speaking = true;
        const autoStop = document.querySelector('#toggleRecordMode');
        if (autoStop && autoStop.checked) autoStop.click();
        const autoCompare = document.querySelector('#togglePlaybackMode');
        if (autoCompare && autoCompare.checked) autoCompare.click();
        const rec = [...document.querySelectorAll('button')].find(b => /^(?:🎙️|⏺️)?とる/.test(b.textContent));
        if (!rec || rec.disabled) throw new Error('Record button unavailable');
        rec.click();
    });
    await page.waitForTimeout(350);
    await page.evaluate(() => {
        const rec = window.t.recognitions.at(-1);
        const result = [{ transcript: '私は学生です' }];
        result.isFinal = true;
        rec?.onresult?.({ resultIndex: 0, results: [result] });
        rec?.onspeechstart?.();
    });
    await page.locator('.stop-btn-active:not(:disabled)').click();
    await page.waitForTimeout(120);
}

async function inspectReplayButton(page, pageName, stageLabel) {
    const info = await page.evaluate(() => {
        const btn = document.querySelector('.recording-result .play-recording-btn, .recording-result .recorded-play-button');
        if (!btn) return { found: false };
        const svg = btn.querySelector('svg.fluent-icon-playCircle');
        const pathEl = svg?.querySelector('path');
        const rect = svg?.getBoundingClientRect();
        return {
            found: true,
            inRecordingResult: Boolean(btn.closest('.recording-result')),
            disabled: btn.disabled,
            isPlaying: btn.classList.contains('is-playing'),
            text: btn.textContent || '',
            hasSvg: Boolean(svg),
            isFilledClass: svg ? svg.classList.contains('fluent-icon-filled') : null,
            widthAttr: svg?.getAttribute('width') || null,
            heightAttr: svg?.getAttribute('height') || null,
            viewBox: svg?.getAttribute('viewBox') || null,
            rectWidth: rect ? Math.round(rect.width) : 0,
            rectHeight: rect ? Math.round(rect.height) : 0,
            pathD: pathEl?.getAttribute('d') || ''
        };
    });

    assert.equal(info.found, true, `${pageName} (${stageLabel}): replay button not found in .recording-result`);
    assert.equal(info.inRecordingResult, true, `${pageName} (${stageLabel}): replay button must be inside .recording-result`);
    assert.equal(info.disabled, false, `${pageName} (${stageLabel}): replay button should be enabled`);
    assert.equal(info.isPlaying, false, `${pageName} (${stageLabel}): replay button should not be playing`);
    assert.ok(!info.text.includes('▶️'), `${pageName} (${stageLabel}): fallback ▶️ must not appear`);
    assert.equal(info.hasSvg, true, `${pageName} (${stageLabel}): svg.fluent-icon-playCircle missing`);
    assert.equal(info.isFilledClass, false, `${pageName} (${stageLabel}): must be Regular variant, not Filled`);
    assert.equal(info.widthAttr, '24', `${pageName} (${stageLabel}): svg width must be 24`);
    assert.equal(info.heightAttr, '24', `${pageName} (${stageLabel}): svg height must be 24`);
    assert.equal(info.viewBox, '0 0 24 24', `${pageName} (${stageLabel}): svg viewBox must be 0 0 24 24`);
    assert.equal(info.rectWidth, 24, `${pageName} (${stageLabel}): rendered svg width must be 24px`);
    assert.equal(info.rectHeight, 24, `${pageName} (${stageLabel}): rendered svg height must be 24px`);
    assert.equal(info.pathD, PLAY_CIRCLE_REGULAR_PATH, `${pageName} (${stageLabel}): SVG path must match Play Circle 24 Regular`);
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
                await recordValidSample(page);
                await inspectReplayButton(page, name, 'idle');

                const audioCountBefore = await page.evaluate(() => window.t.audios.length);
                await page.locator('.recording-result .play-recording-btn, .recording-result .recorded-play-button').first().click();
                await page.waitForTimeout(50);

                const audioCountAfter = await page.evaluate(() => window.t.audios.length);
                assert.equal(audioCountAfter, audioCountBefore + 1, `${name}: clicking replay should create Audio playback`);

                await page.evaluate(() => window.t.audios.at(-1).onended?.());
                await page.waitForTimeout(50);

                await inspectReplayButton(page, name, 'after-playback');
                assert.deepEqual(page.errors, [], `${name}: unexpected page errors: ${page.errors.join('; ')}`);
                console.log(`PASS ${name}`);
            } finally {
                await page.close();
            }
        }
        console.log(`recorded-play-icons.cjs: ALL PASS (${pagesToRun.length}/13 pages)`);
    } finally {
        await browser.close();
    }
})();
