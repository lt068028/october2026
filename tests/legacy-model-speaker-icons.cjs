'use strict';

// Verify that model-audio listen buttons across all 13 legacy pages render
// Fluent Speaker 2 24 Regular (speaker2, regular, 20x20px, aria-hidden="true")
// with preserved labels, Stop 24 Regular during playback, and full restoration
// after manual stop / natural completion / TTS error.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const SPEAKER2_REGULAR_PATH =
    'M15 4.25a1.25 1.25 0 0 0-2.08-.93L8.42 7.3a.8.8 0 0 1-.49.19H4.25C3.01 7.5 2 8.5 2 9.75v4.5c0 1.24 1 2.25 2.25 2.25h3.68q.28 0 .5.19l4.49 3.99c.8.72 2.08.14 2.08-.93zM9.42 8.43l4.08-3.62v14.38l-4.08-3.63A2.3 2.3 0 0 0 7.93 15H4.25a.75.75 0 0 1-.75-.75v-4.5c0-.42.34-.75.75-.75h3.68c.55 0 1.08-.2 1.5-.57M19 5.9a.75.75 0 0 1 1.05.15 10 10 0 0 1 0 11.9.75.75 0 1 1-1.2-.9 8.5 8.5 0 0 0 0-10.1.75.75 0 0 1 .15-1.05m-1.85 2.47a.75.75 0 0 1 1.02.3 7 7 0 0 1 0 6.66.75.75 0 0 1-1.32-.72 5.5 5.5 0 0 0 0-5.22.75.75 0 0 1 .3-1.02';
const STOP_REGULAR_PATH =
    'M19.25 4.5c.14 0 .25.11.25.25v14.5q-.02.23-.25.25H4.75a.25.25 0 0 1-.25-.25V4.75c0-.14.11-.25.25-.25zM4.75 3C3.78 3 3 3.78 3 4.75v14.5c0 .97.78 1.75 1.75 1.75h14.5c.97 0 1.75-.78 1.75-1.75V4.75C21 3.78 20.22 3 19.25 3z';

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
}

async function openLegacyPage(browser, name) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
    page.errors = [];
    page.on('pageerror', error => page.errors.push(error.message));
    await page.addInitScript(mockBrowserApis);
    await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.protocol !== 'http:' && url.protocol !== 'https:') {
            return route.continue();
        }
        if (url.hostname !== 'app.local') {
            return route.abort();
        }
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
        return route.fulfill({
            status: 200,
            contentType,
            body: fs.readFileSync(filePath)
        });
    });

    await page.goto(`http://app.local/${name}.html`);
    await page.waitForSelector('button[data-audio-role="listen"]');
    return page;
}

const WIDTHS = [600, 800, 1200, 1440];
const THEMES = ['light', 'dark'];

(async () => {
    const requested = process.env.PRACTICE_PAGES
        ? process.env.PRACTICE_PAGES.split(',').map(s => s.trim()).filter(Boolean)
        : LEGACY_PAGES;
    const pagesToRun = requested.filter(p => LEGACY_PAGES.includes(p));
    assert.ok(pagesToRun.length > 0, 'No valid pages selected');

    const browser = await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH || process.env.CHROME_BIN || '/usr/bin/chromium',
        headless: true,
        args: ['--no-sandbox']
    });

    try {
        for (const name of pagesToRun) {
            const page = await openLegacyPage(browser, name);
            try {
                for (const width of WIDTHS) {
                    for (const theme of THEMES) {
                        const ctx = `${name} [${width}px/${theme}]`;
                        await page.setViewportSize({ width, height: 900 });
                        await page.emulateMedia({ colorScheme: theme });
                        await page.waitForTimeout(20);

                        const init = await page.evaluate(() => {
                            const btns = [...document.querySelectorAll('button[data-audio-role="listen"]')];
                            return btns.map(btn => {
                                const svg = btn.querySelector('svg.fluent-icon-speaker2');
                                const rect = btn.getBoundingClientRect();
                                const svgRect = svg?.getBoundingClientRect();
                                const visible = Boolean(btn.offsetParent !== null && rect.width > 0 && rect.height > 0);
                                const clone = btn.cloneNode(true);
                                clone.querySelectorAll('.custom-tip-box,.tooltip-tip').forEach(el => el.remove());
                                return {
                                    text: clone.textContent.trim(),
                                    ariaLabel: btn.getAttribute('aria-label'),
                                    disabled: btn.disabled,
                                    visible,
                                    width: rect.width,
                                    height: rect.height,
                                    hasSvg: Boolean(svg),
                                    isFilled: svg ? svg.classList.contains('fluent-icon-filled') : null,
                                    ariaHidden: svg?.getAttribute('aria-hidden') || null,
                                    svgWidthAttr: svg?.getAttribute('width') || null,
                                    svgHeightAttr: svg?.getAttribute('height') || null,
                                    svgRectWidth: svgRect ? Math.round(svgRect.width) : 0,
                                    svgRectHeight: svgRect ? Math.round(svgRect.height) : 0,
                                    pathD: svg?.querySelector('path')?.getAttribute('d') || '',
                                    isYnExample: Boolean(btn.dataset.answer)
                                };
                            });
                        });

                        assert.ok(init.length > 0, `${ctx}: expected listen buttons with data-audio-role="listen"`);
                        for (const item of init) {
                            assert.ok(!item.text.includes('🔊'), `${ctx}: speaker emoji must not appear (${item.text})`);
                            if (!item.isYnExample) {
                                assert.ok(item.text.includes('きく'), `${ctx}: visible text きく must remain (${item.text})`);
                            }
                            assert.equal(item.hasSvg, true, `${ctx}: svg.fluent-icon-speaker2 missing`);
                            assert.equal(item.isFilled, false, `${ctx}: must be Regular variant, not Filled`);
                            assert.equal(item.ariaHidden, 'true', `${ctx}: SVG must have aria-hidden="true"`);
                            assert.equal(item.svgWidthAttr, '20', `${ctx}: svg width attr must be 20`);
                            assert.equal(item.svgHeightAttr, '20', `${ctx}: svg height attr must be 20`);
                            assert.equal(item.pathD, SPEAKER2_REGULAR_PATH, `${ctx}: SVG path must match Speaker 2 24 Regular`);
                            if (item.visible) {
                                assert.equal(item.svgRectWidth, 20, `${ctx}: rendered svg width must be 20px`);
                                assert.equal(item.svgRectHeight, 20, `${ctx}: rendered svg height must be 20px`);
                                assert.ok(item.width > 0 && item.height > 0, `${ctx}: button dimensions must be positive`);
                            }
                        }

                        // Trigger playback -> verify Stop 24 Regular -> end playback -> verify Speaker 2 restoration
                        const beforeBtn = await page.evaluate(() => {
                            document.querySelectorAll('button[data-under-test="true"]').forEach(b => delete b.dataset.underTest);
                            const btn = document.querySelector('button[data-audio-role="listen"]:not(:disabled):not([data-answer])')
                                || document.querySelector('button[data-audio-role="listen"]:not(:disabled)');
                            if (!btn) throw new Error('Enabled listen button not found');
                            btn.dataset.underTest = 'true';
                            const clone = btn.cloneNode(true);
                            clone.querySelectorAll('.custom-tip-box,.tooltip-tip').forEach(el => el.remove());
                            const rect = btn.getBoundingClientRect();
                            return {
                                text: clone.textContent.trim(),
                                ariaLabel: btn.getAttribute('aria-label'),
                                width: rect.width,
                                height: rect.height
                            };
                        });

                        await page.locator('button[data-under-test="true"]').click();
                        await page.waitForTimeout(30);

                        const duringPlay = await page.evaluate(() => {
                            const btn = document.querySelector('button[data-under-test="true"]');
                            const stopSvg = btn?.querySelector('svg.fluent-icon-stop');
                            return {
                                spokenCount: window.t.spoken.length,
                                isPlaying: Boolean(btn?.classList.contains('is-playing')),
                                ariaLabel: btn?.getAttribute('aria-label') || null,
                                hasStopSvg: Boolean(stopSvg),
                                stopFilled: stopSvg ? stopSvg.classList.contains('fluent-icon-filled') : null,
                                stopWidth: stopSvg?.getAttribute('width') || null,
                                stopHeight: stopSvg?.getAttribute('height') || null,
                                stopPathD: stopSvg?.querySelector('path')?.getAttribute('d') || ''
                            };
                        });

                        assert.ok(duringPlay.spokenCount > 0, `${ctx}: expected TTS utterance to start`);
                        if (!['composition1', 'pronunciation1', 'pronunciation2'].includes(name)) {
                            assert.equal(duringPlay.isPlaying, true, `${ctx}: listen button must get is-playing class`);
                        }
                        const expectedStopAriaLabel = name === 'practice8.1' ? '再生を停止' : 'Stop playback';
                        assert.equal(duringPlay.ariaLabel, expectedStopAriaLabel, `${ctx}: aria-label must become ${expectedStopAriaLabel}`);
                        assert.equal(duringPlay.hasStopSvg, true, `${ctx}: Stop SVG must render during playback`);
                        assert.equal(duringPlay.stopFilled, false, `${ctx}: Stop SVG must be Regular variant`);
                        assert.equal(duringPlay.stopWidth, '24', `${ctx}: Stop SVG width must be 24`);
                        assert.equal(duringPlay.stopHeight, '24', `${ctx}: Stop SVG height must be 24`);
                        assert.equal(duringPlay.stopPathD, STOP_REGULAR_PATH, `${ctx}: Stop SVG path must match Stop 24 Regular`);

                        // Natural completion restores Speaker 2 SVG and original label
                        for (let step = 0; step < 12; step++) {
                            const prevCount = await page.evaluate(() => {
                                const btn = document.querySelector('button[data-under-test="true"]');
                                if (!btn?.querySelector('svg.fluent-icon-stop')) return -1;
                                const before = window.t.spoken.length;
                                window.t.spoken.at(-1)?.onend?.();
                                return before;
                            });
                            if (prevCount === -1) break;
                            await page.waitForTimeout(30);
                        }

                        const afterEnd = await page.evaluate(() => {
                            const btn = document.querySelector('button[data-under-test="true"]');
                            const clone = btn.cloneNode(true);
                            clone.querySelectorAll('.custom-tip-box,.tooltip-tip').forEach(el => el.remove());
                            const rect = btn.getBoundingClientRect();
                            return {
                                isPlaying: Boolean(btn?.classList.contains('is-playing')),
                                hasSpeakerSvg: Boolean(btn?.querySelector('svg.fluent-icon-speaker2')),
                                text: clone.textContent.trim(),
                                ariaLabel: btn?.getAttribute('aria-label') || null,
                                width: rect.width,
                                height: rect.height
                            };
                        });
                        assert.equal(afterEnd.isPlaying, false, `${ctx}: is-playing must clear after playback ends`);
                        assert.equal(afterEnd.hasSpeakerSvg, true, `${ctx}: Speaker 2 SVG must restore after playback ends`);
                        assert.equal(afterEnd.text, beforeBtn.text, `${ctx}: label must restore after playback ends`);
                        assert.equal(afterEnd.ariaLabel, beforeBtn.ariaLabel, `${ctx}: aria-label must restore after playback ends`);
                        assert.ok(Math.abs(afterEnd.width - beforeBtn.width) <= 0.5, `${ctx}: button width must restore`);
                        assert.ok(Math.abs(afterEnd.height - beforeBtn.height) <= 0.5, `${ctx}: button height must restore`);

                        // Manual stop restores Speaker 2 SVG
                        await page.locator('button[data-under-test="true"]').click();
                        await page.waitForTimeout(20);
                        await page.locator('button[data-under-test="true"]').click();
                        await page.waitForTimeout(30);
                        const afterManualStop = await page.evaluate(() => {
                            const btn = document.querySelector('button[data-under-test="true"]');
                            return Boolean(btn && !btn.classList.contains('is-playing') && btn.querySelector('svg.fluent-icon-speaker2'));
                        });
                        assert.equal(afterManualStop, true, `${ctx}: manual stop must restore Speaker 2 SVG`);

                        console.log(`PASS ${ctx} (${init.length} listen buttons)`);
                    }
                }

                assert.deepEqual(page.errors, [], `${name}: unexpected page errors: ${page.errors.join('; ')}`);
            } finally {
                await page.close();
            }
        }
        console.log(`legacy-model-speaker-icons.cjs: ALL PASS (${pagesToRun.length}/13 pages x ${WIDTHS.length} widths x ${THEMES.length} themes = ${pagesToRun.length * WIDTHS.length * THEMES.length} checks)`);
    } finally {
        await browser.close();
    }
})();
