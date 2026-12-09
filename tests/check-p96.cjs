#!/usr/bin/env node
'use strict';

// Browser-layer pre-device check for Practice 9.6 (practice9.6.html).
// Single Playwright Chromium launch, ~10-20s target, zero environment variables required.
// Runs identically in GitHub Actions / Codespaces (./node_modules) and Antigravity (/tmp/pw/node_modules).

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2'
};

function resolvePlaywright() {
  try {
    return require('playwright');
  } catch (primaryErr) {
    const fallback = '/tmp/pw/node_modules/playwright';
    if (fs.existsSync(fallback)) return require(fallback);
    throw new Error('Unable to load playwright: ' + primaryErr.message);
  }
}

function resolveChromiumExecutable(playwright) {
  if (process.env.CHROMIUM_PATH && fs.existsSync(process.env.CHROMIUM_PATH)) {
    return process.env.CHROMIUM_PATH;
  }
  try {
    const bundled = playwright.chromium.executablePath();
    if (bundled && fs.existsSync(bundled)) return bundled;
  } catch (_) {}
  if (fs.existsSync('/usr/bin/chromium')) return '/usr/bin/chromium';
  const msRoot = '/opt/ms-playwright';
  if (fs.existsSync(msRoot)) {
    const dirs = fs.readdirSync(msRoot).filter(name => name.startsWith('chromium-')).sort().reverse();
    for (const dir of dirs) {
      for (const sub of ['chrome-linux64/chrome', 'chrome-linux/chrome']) {
        const candidate = path.join(msRoot, dir, sub);
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  throw new Error('Unable to locate Chromium executable.');
}

function startStaticServer() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const cleanPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const target = path.resolve(ROOT, '.' + (cleanPath === '/' ? '/index.html' : cleanPath));
      if (!target.startsWith(ROOT + path.sep) && target !== ROOT) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(target)] || 'application/octet-stream' });
      fs.createReadStream(target).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

function addBrowserMocks(page) {
  return page.addInitScript(() => {
    const mockVoices = [
      { name: 'Google 日本語', lang: 'ja-JP', localService: false, default: true, voiceURI: 'Google 日本語' },
      { name: 'Nanami Japanese', lang: 'ja-JP', localService: true, default: false, voiceURI: 'Nanami Japanese' }
    ];

    window.__mock = {
      speaks: [],
      cancels: 0,
      autoFinishSpeech: false,
      audioPlays: 0,
      cloneCount: 0,
      nextSttText: '',
      nextSttChunks: true,
      lastUtterance: null,
      utterances: []
    };

    const origClone = Node.prototype.cloneNode;
    Node.prototype.cloneNode = function (...args) {
      window.__mock.cloneCount += 1;
      return origClone.apply(this, args);
    };

    class MockUtterance {
      constructor(text = '') {
        this.text = String(text);
        this.lang = '';
        this.rate = 1;
        this.pitch = 1;
        this.voice = null;
        this._listeners = {};
      }
      addEventListener(type, fn) {
        (this._listeners[type] = this._listeners[type] || []).push(fn);
      }
      removeEventListener(type, fn) {
        if (!this._listeners[type]) return;
        this._listeners[type] = this._listeners[type].filter(f => f !== fn);
      }
      _emit(type) {
        const ev = { type, target: this };
        if (typeof this['on' + type] === 'function') this['on' + type](ev);
        (this._listeners[type] || []).slice().forEach(fn => fn(ev));
      }
    }
    window.SpeechSynthesisUtterance = MockUtterance;

    const synth = {
      speaking: false,
      pending: false,
      paused: false,
      onvoiceschanged: null,
      getVoices() { return mockVoices; },
      cancel() {
        window.__mock.cancels += 1;
        this.speaking = false;
        this.pending = false;
      },
      pause() { this.paused = true; },
      resume() { this.paused = false; },
      speak(u) {
        const at = performance.now();
        this.speaking = true;
        window.__mock.lastUtterance = u;
        window.__mock.utterances.push(u);
        window.__mock.speaks.push({ text: u.text, at, lang: u.lang, rate: u.rate });
        setTimeout(() => u._emit('start'), 5);
        if (window.__mock.autoFinishSpeech) {
          setTimeout(() => {
            this.speaking = false;
            u._emit('end');
          }, 30);
        }
      }
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });

    // Mock Audio playback for Auto-Compare relay detection
    const OrigAudio = window.Audio;
    window.Audio = function (src) {
      const a = OrigAudio ? new OrigAudio() : {};
      a.src = src || '';
      a.play = () => {
        window.__mock.audioPlays += 1;
        setTimeout(() => { if (typeof a.onended === 'function') a.onended(); }, 15);
        return Promise.resolve();
      };
      a.pause = () => {};
      return a;
    };

    // Mock getUserMedia + MediaRecorder + SpeechRecognition for representative recording tests
    if (!navigator.mediaDevices) navigator.mediaDevices = {};
    navigator.mediaDevices.getUserMedia = async () => ({
      getTracks: () => [{ stop() {} }],
      getAudioTracks: () => [{ stop() {} }]
    });

    // Avoid real AudioContext failures in headless environment
    window.AudioContext = class MockAudioContext {
      constructor() { this.state = 'running'; }
      createMediaStreamSource() { return { connect() {}, disconnect() {} }; }
      createAnalyser() {
        return {
          fftSize: 256,
          frequencyBinCount: 128,
          connect() {},
          disconnect() {},
          getByteTimeDomainData(arr) { arr.fill(140); } // simulated voice energy
        };
      }
      resume() { return Promise.resolve(); }
      close() { return Promise.resolve(); }
    };
    window.webkitAudioContext = window.AudioContext;

    window.MediaRecorder = class MockMediaRecorder {
      constructor(stream) {
        this.stream = stream;
        this.state = 'inactive';
        this.mimeType = 'audio/webm';
      }
      start() {
        this.state = 'recording';
        setTimeout(() => {
          if (typeof this.onstart === 'function') this.onstart();
          if (window.__mock.nextSttChunks && typeof this.ondataavailable === 'function') {
            this.ondataavailable({ data: new Blob(['mock-audio'], { type: 'audio/webm' }) });
          }
        }, 5);
      }
      stop() {
        if (this.state === 'inactive') return;
        this.state = 'inactive';
        setTimeout(() => {
          if (typeof this.onstop === 'function') this.onstop();
        }, 10);
      }
    };
    window.MediaRecorder.isTypeSupported = () => true;

    window.SpeechRecognition = class MockSpeechRecognition {
      constructor() {
        this.lang = 'ja-JP';
        this.continuous = false;
        this.interimResults = false;
      }
      start() {
        this._stopped = false;
        setTimeout(() => {
          if (typeof this.onstart === 'function') this.onstart();
          const text = window.__mock.nextSttText;
          if (text && typeof this.onresult === 'function') {
            const alt = { transcript: text, confidence: 0.99 };
            const item = Object.assign([alt], { isFinal: true });
            this.onresult({ resultIndex: 0, results: [item] });
          }
        }, 10);
      }
      stop() {
        if (this._stopped) return;
        this._stopped = true;
        setTimeout(() => { if (typeof this.onend === 'function') this.onend(); }, 10);
      }
      abort() { this.stop(); }
    };
    window.webkitSpeechRecognition = window.SpeechRecognition;
  });
}

(async () => {
  const startedAt = Date.now();
  const playwright = resolvePlaywright();
  const executablePath = resolveChromiumExecutable(playwright);
  const { server, port } = await startStaticServer();
  const browser = await playwright.chromium.launch({ executablePath, headless: true });

  const metrics = { toggles: {}, playback: {}, layout: {} };
  let checks = 0;
  const check = (cond, msg) => { checks += 1; assert.ok(cond, msg); };

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', err => pageErrors.push(err.message));
    await addBrowserMocks(page);

    await page.goto(`http://127.0.0.1:${port}/practice9.6.html`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#drill1Container .p81-section');
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

    // =========================================================================
    // 1. Global Settings full button sweep & response time ceilings
    // =========================================================================
    async function measureToggle(name, clickFn) {
      const t = await page.evaluate(async (fnSrc) => {
        const fn = eval('(' + fnSrc + ')');
        const t0 = performance.now();
        fn();
        const tSync = performance.now() - t0;
        const tRaf1 = await new Promise(r => requestAnimationFrame(() => r(performance.now() - t0)));
        const tRaf2 = await new Promise(r => requestAnimationFrame(() => r(performance.now() - t0)));
        return { tSync: +tSync.toFixed(1), firstPaintMs: +tRaf1.toFixed(1), layoutDoneMs: +tRaf2.toFixed(1) };
      }, clickFn.toString());
      metrics.toggles[name] = t;
      return t;
    }

    // Script (2), Style (3), Display (3) — firstPaint <= 300ms, layoutDone <= 600ms
    const toggleSpecs = [
      ['script:hiragana', () => document.querySelector('#scriptModeControl button[data-value="hiragana"]').click(), 300, 600],
      ['script:kanji', () => document.querySelector('#scriptModeControl button[data-value="kanji"]').click(), 300, 600],
      ['style:informal', () => document.querySelector('#speechStyleControl button[data-value="informal"]').click(), 300, 600],
      ['style:casual', () => document.querySelector('#speechStyleControl button[data-value="casual"]').click(), 300, 600],
      ['style:formal', () => document.querySelector('#speechStyleControl button[data-value="formal"]').click(), 300, 600],
      ['display:paren', () => document.querySelector('#hintModeControl button[data-value="paren"]').click(), 300, 600],
      ['display:off', () => document.querySelector('#hintModeControl button[data-value="off"]').click(), 300, 600],
      ['display:hover', () => document.querySelector('#hintModeControl button[data-value="hover"]').click(), 300, 600],
    ];
    for (const [name, fn, fpLimit, doneLimit] of toggleSpecs) {
      const m = await measureToggle(name, fn);
      check(m.firstPaintMs <= fpLimit, `${name} firstPaintMs=${m.firstPaintMs}ms exceeded ${fpLimit}ms`);
      check(m.layoutDoneMs <= doneLimit, `${name} layoutDoneMs=${m.layoutDoneMs}ms exceeded ${doneLimit}ms`);
    }

    // Autostop (2) & Auto-Compare (2) toggles
    for (const [label, sel, hostSel] of [
      ['autostop', 'label.switch:has(#toggleRecordMode)', '#labelAutoRecord'],
      ['autocompare', 'label.switch:has(#togglePlaybackMode)', '#labelAutoPlay'],
    ]) {
      await page.click(sel);
      check(await page.locator(hostSel).evaluate(el => el.classList.contains('inactive-mode')), `${label} OFF must add .inactive-mode`);
      await page.click(sel);
      check(await page.locator(hostSel).evaluate(el => el.classList.contains('active-mode') && !el.classList.contains('inactive-mode')), `${label} ON must restore .active-mode`);
    }

    // English Cues (ON -> OFF)
    await page.click('.drill-cue-button');
    check(await page.locator('.drill-cue-button').evaluate(el => el.getAttribute('aria-pressed') === 'true'), 'English Cues ON');
    await page.click('.drill-cue-button');
    check(await page.locator('.drill-cue-button').evaluate(el => el.getAttribute('aria-pressed') === 'false'), 'English Cues OFF');

    // Voice dropdown open / select / close
    await page.click('#voiceDropdownBtn');
    check(await page.locator('#voiceDropdownMenu').evaluate(el => !el.hidden), 'Voice dropdown opens');
    await page.locator('#voiceDropdownMenu .voice-dropdown-item').nth(1).click();
    check(await page.locator('#voiceDropdownMenu').evaluate(el => el.hidden), 'Voice dropdown closes on selection');

    // Autostop Tooltip .tip-line structure & 2s of silence., and mic SVG width 20
    const staticChecks = await page.evaluate(() => {
      const tipBox = document.querySelector('#labelAutoRecord > .custom-tip-box');
      const tipLines = tipBox ? [...tipBox.querySelectorAll('.tip-line')].length : 0;
      const tipInlineStyles = tipBox ? [...tipBox.querySelectorAll('[style]')].length : -1;
      const tipText = tipBox ? tipBox.textContent : '';
      const micWidths = [...document.querySelectorAll('.drill-record-btn svg')].map(s => s.getAttribute('width'));
      return { tipLines, tipInlineStyles, tipText, micWidths };
    });
    check(staticChecks.tipLines >= 2 && staticChecks.tipInlineStyles === 0 && staticChecks.tipText.includes('2s of silence.'),
      `Autostop tooltip check failed: ${JSON.stringify(staticChecks)}`);
    check(staticChecks.micWidths.length === 44 && staticChecks.micWidths.every(w => w === '20'),
      `All 44 mic SVGs must have width="20", got len=${staticChecks.micWidths.length} sample=${staticChecks.micWidths.slice(0, 5)}`);

    // =========================================================================
    // 2. Playback / Stop / Lock immediacy, cloneNode===0, bounce guard, stale callback
    // =========================================================================
    const playReport = await page.evaluate(async () => {
      const exBtn = document.querySelector('#drill1 .ex-audio-btn');
      const drBtn = document.querySelector('#drill1 .drill-listen-btn');
      const voiceBtn = document.getElementById('voiceDropdownBtn');
      const scriptBtn = document.querySelector('#scriptModeControl button[data-value="hiragana"]');

      // Example play
      window.__mock.speaks = [];
      window.__mock.cloneCount = 0;
      const t0 = performance.now();
      exBtn.click();
      const firstSpeak = window.__mock.speaks[0];
      const speakAtMs = firstSpeak ? +(firstSpeak.at - t0).toFixed(1) : -1;
      const exPlayingSync = exBtn.classList.contains('is-playing');
      const exVoiceLocked = voiceBtn.disabled;
      const exSettingsLocked = scriptBtn.disabled;
      const tPaint = await new Promise(r => requestAnimationFrame(() => r(performance.now() - t0)));
      const exPlayClones = window.__mock.cloneCount;
      const firstUtt = window.__mock.lastUtterance;

      // Example stop click: capture-phase stops playback and target-phase bounce guard must NOT re-play
      window.__mock.cloneCount = 0;
      const speaksBeforeStop = window.__mock.speaks.length;
      exBtn.click(); // stop
      const exStoppedSync = !exBtn.classList.contains('is-playing');
      const exUnlockedAfterStop = !voiceBtn.disabled && !scriptBtn.disabled;
      const speaksAfterStop = window.__mock.speaks.length;
      const exStopClones = window.__mock.cloneCount;

      // Start Drill playback, and fire stale onend from firstUtt (must NOT stop Drill!)
      window.__mock.speaks = [];
      window.__mock.cloneCount = 0;
      const td0 = performance.now();
      drBtn.click();
      const drSpeakAtMs = window.__mock.speaks[0] ? +(window.__mock.speaks[0].at - td0).toFixed(1) : -1;
      const drVoiceLocked = voiceBtn.disabled;
      const drSettingsLocked = scriptBtn.disabled;
      const drPaint = await new Promise(r => requestAnimationFrame(() => r(performance.now() - td0)));
      const drClones = window.__mock.cloneCount;

      // Fire stale callback from older Example utterance
      firstUtt._emit('end');
      const stillPlayingAfterStale = drBtn.classList.contains('is-playing') && voiceBtn.disabled;

      // Stop Drill playback (must also not re-play)
      const drSpeaksBeforeStop = window.__mock.speaks.length;
      drBtn.click();
      const drUnlockedAfterStop = !voiceBtn.disabled && !scriptBtn.disabled && window.__mock.speaks.length === drSpeaksBeforeStop;

      return {
        ex: { speakAtMs, firstPaintMs: +tPaint.toFixed(1), exPlayingSync, exVoiceLocked, exSettingsLocked, exPlayClones, exStoppedSync, exUnlockedAfterStop, replayedOnStop: speaksAfterStop !== speaksBeforeStop, exStopClones },
        dr: { speakAtMs: drSpeakAtMs, firstPaintMs: +drPaint.toFixed(1), drVoiceLocked, drSettingsLocked, drClones, stillPlayingAfterStale, drUnlockedAfterStop }
      };
    });
    metrics.playback = playReport;
    check(playReport.ex.speakAtMs >= 0 && playReport.ex.speakAtMs <= 50, `Ex speakAtMs=${playReport.ex.speakAtMs}ms`);
    check(playReport.ex.firstPaintMs <= 200, `Ex firstPaintMs=${playReport.ex.firstPaintMs}ms`);
    check(playReport.ex.exPlayingSync && playReport.ex.exVoiceLocked && playReport.ex.exSettingsLocked, 'Ex play must lock UI/voice immediately');
    check(playReport.ex.exPlayClones === 0 && playReport.ex.exStopClones === 0, `Ex play/stop cloneNode must be 0, got play=${playReport.ex.exPlayClones} stop=${playReport.ex.exStopClones}`);
    check(playReport.ex.exStoppedSync && playReport.ex.exUnlockedAfterStop && !playReport.ex.replayedOnStop,
      `Ex stop must unlock without re-playing: ${JSON.stringify(playReport.ex)}`);
    check(playReport.dr.speakAtMs >= 0 && playReport.dr.speakAtMs <= 50, `Dr speakAtMs=${playReport.dr.speakAtMs}ms`);
    check(playReport.dr.firstPaintMs <= 200, `Dr firstPaintMs=${playReport.dr.firstPaintMs}ms`);
    check(playReport.dr.drVoiceLocked && playReport.dr.drSettingsLocked && playReport.dr.drClones === 0,
      `Dr play must lock UI/voice with 0 cloneNode: ${JSON.stringify(playReport.dr)}`);
    check(playReport.dr.stillPlayingAfterStale && playReport.dr.drUnlockedAfterStop,
      `Stale callback must be harmless and Dr stop must unlock: ${JSON.stringify(playReport.dr)}`);

    // =========================================================================
    // 3. Representative recording flows: Valid STT -> Empty STT protection -> Mismatch DOM + Copy
    // =========================================================================
    const recResult = await page.evaluate(() => {
      let relayCalls = 0;
      let voiceLockedDuringRec = false;
      let nextScenario = null;
      const origStart = window.DrillAudio.startRecordingSession;
      const origRelay = window.DrillAudio.playRelay;

      window.DrillAudio.playRelay = () => { relayCalls += 1; };
      window.DrillAudio.startRecordingSession = opts => {
        const handle = { key: opts.key, manual: opts.manual, recordingStarted: true, stopping: false, stop() {}, abort() {} };
        opts.onStart(handle);
        if (document.getElementById('voiceDropdownBtn')?.disabled) voiceLockedDuringRec = true;
        const sc = nextScenario;
        sc._allowEmptyBlob = opts.shouldCreateBlob({ hasValidStt: false, speechStarted: true, audioOnly: false, raw: '', stopReason: 'silence' });
        opts.onComplete({
          key: opts.key,
          manual: opts.manual,
          audioOnly: false,
          recordingStarted: true,
          raw: sc.raw ?? '',
          hasValidStt: Boolean(sc.hasValidStt),
          speechStarted: true,
          protectedBy5sStt: false,
          blob: sc.hasAudio ? new Blob(['mock']) : null,
          url: sc.url ?? null,
          hasAudio: Boolean(sc.hasAudio),
          hasNonEmptyChunks: sc.hasNonEmptyChunks !== undefined ? sc.hasNonEmptyChunks : true,
          discard: Boolean(sc.discard),
          stopReason: sc.stopReason || 'silence',
          notice: sc.notice || ''
        });
      };

      try {
        const dr13q = document.querySelector('tr[data-row="dr1-3-q"]');
        const dr23a = document.querySelector('tr[data-row="dr2-3-a"]');
        const dr31q1 = document.querySelector('tr[data-row="dr3-1-q1"]');
        const dr31q2 = document.querySelector('tr[data-row="dr3-1-q2"]');
        const dr12q = document.querySelector('tr[data-row="dr1-2-q"]');

        // (A) Valid STT on Dr2-3 A (row-scoped 開始に -> screen displays かえしに in both Kanji & Hiragana, raw & Copy preserve 開始に)
        nextScenario = { hasValidStt: true, raw: 'いいえ まだです 今開始に行きます', hasAudio: true, url: 'blob:p96-valid-1' };
        dr23a.querySelector('.drill-record-btn').click();
        const listen23 = dr23a.querySelector('.drill-listen-btn');
        if (listen23?.classList.contains('is-playing')) listen23.click();

        const validTextKanji = dr23a.querySelector('.result-text')?.textContent || '';
        const copyDr2 = window.practice00State.buildCumulativeCopyText82(1);
        const savedRawDr23a = window.practice00State.saved.get('dr2-3-a:fixed')?.raw || '';
        // Switch Script Mode to Hiragana and confirm display still shows かえしに (not 開始に), then restore Kanji
        document.querySelector('#scriptModeControl button[data-value="hiragana"]').click();
        const validTextHira = document.querySelector('tr[data-row="dr2-3-a"] .result-text')?.textContent || '';
        document.querySelector('#scriptModeControl button[data-value="kanji"]').click();
        const dr23aAfter = document.querySelector('tr[data-row="dr2-3-a"]');

        // Also test mismatch on Dr2-3 A with 開始に (screen displays かえしに with no red on かえしに, Copy keeps 開始に with no ＿開始)
        nextScenario = { hasValidStt: true, raw: 'いい山田です 今開始に行きます', hasAudio: true, url: 'blob:p96-mis-kaishi' };
        dr23aAfter.querySelector('.drill-record-btn').click();
        const listen23Mis = dr23aAfter.querySelector('.drill-listen-btn');
        if (listen23Mis?.classList.contains('is-playing')) listen23Mis.click();
        const kaishiMisScreen = dr23aAfter.querySelector('.result-text')?.textContent || '';
        const kaishiMisReds = [...dr23aAfter.querySelectorAll('.p00-mismatch-error')].map(e => e.textContent);
        const kaishiMisCopy = window.practice00State.buildCumulativeCopyText82(1);

        // Restore accepted Dr2-3 A recording so empty-STT test (B) validates preservation of accepted state
        nextScenario = { hasValidStt: true, raw: 'いいえ まだです 今開始に行きます', hasAudio: true, url: 'blob:p96-valid-1b' };
        dr23aAfter.querySelector('.drill-record-btn').click();
        const listen23b = dr23aAfter.querySelector('.drill-listen-btn');
        if (listen23b?.classList.contains('is-playing')) listen23b.click();

        const validState = {
          voiceLockedDuringRec,
          allowEmptyBlob: nextScenario._allowEmptyBlob,
          textKanji: validTextKanji,
          textHira: validTextHira,
          savedRaw: savedRawDr23a,
          copyDr2,
          kaishiMisScreen,
          kaishiMisReds,
          kaishiMisCopy,
          isAccepted: Boolean(dr23aAfter.querySelector('.feedback-accepted-result')),
          hasPlayBtn: Boolean(dr23aAfter.querySelector('.play-recording-btn')),
          transVisible: !dr23aAfter.querySelector('.translation-control')?.hidden,
          relayCalls
        };

        // Open translation menu on recorded row to verify interaction
        const trTrigger = dr23aAfter.querySelector('.translation-trigger');
        trTrigger?.click();
        const transMenuOpened = !dr23aAfter.querySelector('.translation-language-menu')?.hidden;
        trTrigger?.click(); // close

        // (A2) Valid destination へ STT on Dr1-3 Q -> accepted
        const dr13qNow = document.querySelector('tr[data-row="dr1-3-q"]');
        nextScenario = { hasValidStt: true, raw: 'もう5時ですよ うちへ帰ってください', hasAudio: true, url: 'blob:p96-valid-2' };
        dr13qNow.querySelector('.drill-record-btn').click();
        const listen13 = dr13qNow.querySelector('.drill-listen-btn');
        if (listen13?.classList.contains('is-playing')) listen13.click();
        const dr13Accepted = Boolean(dr13qNow.querySelector('.feedback-accepted-result'));

        // (B) Empty STT re-recording on SAME Dr2-3 A -> preserves answer/play/translation & suppresses relay
        const relayBeforeEmpty = relayCalls;
        nextScenario = { hasValidStt: false, raw: '', hasAudio: false, url: null, hasNonEmptyChunks: true };
        dr23aAfter.querySelector('.drill-record-btn').click();
        const notice = dr23aAfter.querySelector('.result-sub-row .result-notice');
        const emptyState = {
          text: dr23aAfter.querySelector('.result-text')?.textContent || '',
          hasPlayBtn: Boolean(dr23aAfter.querySelector('.play-recording-btn')),
          transVisible: !dr23aAfter.querySelector('.translation-control')?.hidden,
          noticeText: notice?.textContent || '',
          noticeFontSize: notice ? getComputedStyle(notice).fontSize : '',
          noticeInlineFontSize: notice ? notice.style.fontSize : '',
          relayDelta: relayCalls - relayBeforeEmpty
        };

        // (C) Mismatch recordings on Dr3-1 q1 & q2 (real-device regression: no ＿昨日, preserve consecutive spaces & pre-wrap, Copy Q labels)
        const dr31q1Now = document.querySelector('tr[data-row="dr3-1-q1"]');
        const dr31q2Now = document.querySelector('tr[data-row="dr3-1-q2"]');
        const dr12qNow = document.querySelector('tr[data-row="dr1-2-q"]');

        nextScenario = { hasValidStt: true, raw: '昨日新聞は読みませんでしたね  ', hasAudio: true, url: 'blob:p96-mis-1' };
        dr31q1Now.querySelector('.drill-record-btn').click();
        const listen31q1 = dr31q1Now.querySelector('.drill-listen-btn');
        if (listen31q1?.classList.contains('is-playing')) listen31q1.click();

        nextScenario = { hasValidStt: true, raw: '今日もう読みましたか', hasAudio: true, url: 'blob:p96-mis-2' };
        dr31q2Now.querySelector('.drill-record-btn').click();
        const listen31q2 = dr31q2Now.querySelector('.drill-listen-btn');
        if (listen31q2?.classList.contains('is-playing')) listen31q2.click();

        // (D) Long STT on Dr1-2 Q to force multi-line wrap (2-3 lines) for Item 4 layout measurement
        nextScenario = { hasValidStt: true, raw: 'もう十二時ですよ。ひるごはんを、食べてください。  もう十二時ですよ。ひるごはんを、食べてください。もう十二時ですよ。ひるごはんを食べてください。', hasAudio: true, url: 'blob:p96-long-1' };
        dr12qNow.querySelector('.drill-record-btn').click();
        const listen12 = dr12qNow.querySelector('.drill-listen-btn');
        if (listen12?.classList.contains('is-playing')) listen12.click();

        const res31q1 = dr31q1Now.querySelector('.result-text');
        const res31q2 = dr31q2Now.querySelector('.result-text');
        const mismatchDom = {
          whiteSpace: getComputedStyle(res31q1).whiteSpace,
          renderedTextQ1: res31q1.textContent,
          renderedTextQ2: res31q2.textContent,
          redsQ1: [...dr31q1Now.querySelectorAll('.p00-mismatch-error')].map(e => e.textContent),
          copyText: window.practice00State.buildCumulativeCopyText82(2)
        };

        return { validState, dr13Accepted, transMenuOpened, emptyState, mismatchDom };
      } finally {
        window.DrillAudio.startRecordingSession = origStart;
        window.DrillAudio.playRelay = origRelay;
      }
    });

    check(recResult.validState.voiceLockedDuringRec, 'Voice button must be locked during recording');
    check(recResult.validState.allowEmptyBlob === false, 'shouldCreateBlob must return false for empty STT');
    check(recResult.validState.isAccepted && recResult.validState.textKanji.includes('かえしに行きます') && !recResult.validState.textKanji.includes('開始に') && recResult.validState.hasPlayBtn && recResult.validState.transVisible,
      `Dr2-3 A Kanji display must show かえしに (not 開始に): ${JSON.stringify(recResult.validState)}`);
    check(recResult.validState.textHira.includes('かえしに') && !recResult.validState.textHira.includes('開始に'),
      `Dr2-3 A Hiragana display must show かえしに (not 開始に): ${recResult.validState.textHira}`);
    check(recResult.validState.savedRaw === 'いいえ まだです 今開始に行きます' && recResult.validState.copyDr2.includes('今開始に行きます'),
      `Dr2-3 A raw STT & Copy must preserve 開始に: raw="${recResult.validState.savedRaw}" copy="${recResult.validState.copyDr2}"`);
    check(recResult.validState.kaishiMisScreen.includes('いい＿山田です 今かえしに行きます') && !recResult.validState.kaishiMisReds.includes('か') && recResult.validState.kaishiMisReds.includes('山'),
      `Dr2-3 A mismatch screen must display かえしに without red and detect 山田: screen="${recResult.validState.kaishiMisScreen}" reds=${JSON.stringify(recResult.validState.kaishiMisReds)}`);
    check(recResult.validState.kaishiMisCopy.includes('いい＿山田です 今開始に行きます'),
      `Dr2-3 A mismatch Copy must keep 開始に without ＿開始 and detect 山田: ${recResult.validState.kaishiMisCopy}`);
    check(recResult.validState.relayCalls >= 1, `Expected Auto-Compare relay call on valid STT, got ${recResult.validState.relayCalls}`);
    check(recResult.dr13Accepted, 'Dr1-3 Q destination へ must render as accepted');
    check(recResult.transMenuOpened, 'Translation menu on recorded drill row must open on click');

    check(recResult.emptyState.text.includes('かえしに行きます') && recResult.emptyState.hasPlayBtn && recResult.emptyState.transVisible,
      `Empty STT must preserve existing answer/buttons: ${JSON.stringify(recResult.emptyState)}`);
    check(recResult.emptyState.noticeText.includes('No transcription available.') && recResult.emptyState.noticeFontSize === '18.2px' && recResult.emptyState.noticeInlineFontSize === '',
      `Notice must be CSS 18.2px with no inline fontSize: ${JSON.stringify(recResult.emptyState)}`);
    check(recResult.emptyState.relayDelta === 0, `Empty STT must suppress Auto-Compare relay: ${JSON.stringify(recResult.emptyState)}`);

    check(recResult.mismatchDom.whiteSpace === 'pre-wrap', `Expected white-space: pre-wrap, got ${recResult.mismatchDom.whiteSpace}`);
    check(recResult.mismatchDom.renderedTextQ1.includes('  '), 'Consecutive spaces must be preserved in renderedTextQ1');
    check(!recResult.mismatchDom.redsQ1.includes('昨') && !recResult.mismatchDom.redsQ1.includes('日') && recResult.mismatchDom.redsQ1.includes('は'),
      `Mismatch reds wrong: ${JSON.stringify(recResult.mismatchDom.redsQ1)}`);
    check(!recResult.mismatchDom.renderedTextQ1.includes('＿昨日') && recResult.mismatchDom.renderedTextQ2.includes('今日＿もう'),
      `Mismatch renderedText wrong: q1=${recResult.mismatchDom.renderedTextQ1} q2=${recResult.mismatchDom.renderedTextQ2}`);
    check(recResult.mismatchDom.copyText.includes('Practice 9.6 — Drill 3:') && recResult.mismatchDom.copyText.includes('1. Q:') && recResult.mismatchDom.copyText.includes('2. Q:') && !recResult.mismatchDom.copyText.includes('Practice 0.0') && !recResult.mismatchDom.copyText.includes('undefined'),
      `Copy text header/rows wrong:\n${recResult.mismatchDom.copyText}`);

    // =========================================================================
    // 4. Layout checks across 600px / 800px / 1440px x Light / Dark
    // =========================================================================
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme });
      metrics.layout[scheme] = {};
      for (const width of [1440, 800, 600]) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
        await page.waitForTimeout(80);

        const meas = await page.evaluate(() => {
          const overflow = document.documentElement.scrollWidth - window.innerWidth;

          // Ex3-Q 2-sentence check + all .p96-ex3-model-line first-line alignment & right-edge fix
          const ex3Lines = [...document.querySelectorAll('#drill3 .p96-ex3-model-line')];
          const allExLines = [...document.querySelectorAll('.p96-ex3-model-line')].map(line => {
            const textEl = line.children[0];
            const badge = line.querySelector('.tense-badge');
            const trans = line.querySelector(':scope > .translation-control');
            const lr = line.getBoundingClientRect();
            const tr = textEl.getBoundingClientRect();
            const br = badge.getBoundingClientRect();
            const xr = trans.getBoundingClientRect();
            const lh = parseFloat(getComputedStyle(textEl).lineHeight) || 29.1;
            const line1Center = tr.top + Math.min(tr.height, lh) / 2;
            const badgeCenter = br.top + br.height / 2;
            const transCenter = xr.top + xr.height / 2;
            return {
              wrapped: tr.height > lh * 1.4,
              badgeRelTop: +(br.top - tr.top).toFixed(1),
              transRelTop: +(xr.top - tr.top).toFixed(1),
              diffLine1Badge: +Math.abs(badgeCenter - line1Center).toFixed(1),
              diffLine1Trans: +Math.abs(transCenter - line1Center).toFixed(1),
              transRightGap: +Math.abs(lr.right - xr.right).toFixed(1),
              badgeToTransGap: +(xr.left - br.right).toFixed(1),
              textOverlapBadge: tr.right > br.left + 0.5
            };
          });

          // Tense badge border unification across all 3 variants
          const badges = {};
          for (const v of ['past', 'present', 'present-state']) {
            const el = document.querySelector(`.tense-badge--${v}`);
            const cs = getComputedStyle(el);
            badges[v] = {
              borderWidth: cs.borderTopWidth,
              borderStyle: cs.borderTopStyle,
              borderColor: cs.borderTopColor,
              bg: cs.backgroundColor,
              height: Math.round(el.getBoundingClientRect().height)
            };
          }

          // .not-recorded-yet right alignment
          const ny = document.querySelector('.recording-result .not-recorded-yet');
          const nyWrap = ny?.closest('.recording-result');
          const nyRightGap = ny && nyWrap ? +Math.abs(nyWrap.getBoundingClientRect().right - ny.getBoundingClientRect().right).toFixed(1) : -1;

          // Item 3: Drill 3 3-row cards verification (4 cards x 3 rows, rowspan=3, invisible spacer, no ⊖ on row 2, aligned cue X, no row overlap)
          const dr3Cards = [...document.querySelectorAll('#drill3 .p81-card')].map(card => {
            const rows = [...card.querySelectorAll('tbody > tr')];
            const numCell = card.querySelector('.drill-number-cell');
            const r1 = rows[0], r2 = rows[1], r3 = rows[2];
            const spacer = r2?.querySelector('.p96-kind-spacer');
            const c1 = r1?.querySelector('.p81-cue-words')?.getBoundingClientRect();
            const c2 = r2?.querySelector('.p81-cue-words')?.getBoundingClientRect();
            const c3 = r3?.querySelector('.p81-cue-words')?.getBoundingClientRect();
            const ctrl1 = r1?.querySelector('.p81-controls')?.getBoundingClientRect();
            const ctrl2 = r2?.querySelector('.p81-controls')?.getBoundingClientRect();
            const ctrl3 = r3?.querySelector('.p81-controls')?.getBoundingClientRect();
            return {
              rowCount: rows.length,
              rowSpan: numCell ? numCell.rowSpan : 0,
              ids: rows.map(r => r.dataset.row),
              r1HasNeg: Boolean(r1?.querySelector('.p96-neg-symbol')),
              r2HasNeg: Boolean(r2?.querySelector('.p96-neg-symbol')),
              r3HasNeg: Boolean(r3?.querySelector('.p96-neg-symbol')),
              r2SpacerHidden: spacer ? getComputedStyle(spacer).visibility === 'hidden' : false,
              cueAlignDiff12: c1 && c2 ? +Math.abs(c1.left - c2.left).toFixed(1) : -1,
              cueAlignDiff13: c1 && c3 ? +Math.abs(c1.left - c3.left).toFixed(1) : -1,
              overlap12: c2 && ctrl1 ? Math.min(c2.top, ctrl2.top) < Math.max(c1.bottom, ctrl1.bottom) - 1.5 : true,
              overlap23: c3 && ctrl2 ? Math.min(c3.top, ctrl3.top) < Math.max(c2.bottom, ctrl2.bottom) - 1.5 : true
            };
          });

          // Item 4: STT result alignment — 1-line right-aligned & multi-line 1st-line left-edge aligned
          const shortRow = document.querySelector('tr[data-row="dr3-1-q2"]');
          const shortWrap = shortRow?.querySelector('.recording-result');
          const shortMain = shortRow?.querySelector('.result-main-row');
          const shortRightGap = shortWrap && shortMain
            ? +Math.abs(shortWrap.getBoundingClientRect().right - shortMain.getBoundingClientRect().right).toFixed(1)
            : -1;

          // Sub-row notice non-overlap check on Dr2-3 A
          const subRow = document.querySelector('tr[data-row="dr2-3-a"] .result-sub-row');
          const act23 = document.querySelector('tr[data-row="dr2-3-a"] .stt-result-actions');
          const subRowClearsActions = subRow && act23
            ? subRow.getBoundingClientRect().top >= act23.getBoundingClientRect().bottom - 1
            : false;

          // Long wrapped row (dr1-2-q): group character client rects into visual lines
          const longRow = document.querySelector('tr[data-row="dr1-2-q"]');
          const longWrap = longRow?.querySelector('.recording-result');
          const longMain = longRow?.querySelector('.result-main-row');
          const longText = longRow?.querySelector('.result-text');
          const longActions = longRow?.querySelector('.stt-result-actions');
          const lines = [];
          if (longText) {
            const walker = document.createTreeWalker(longText, NodeFilter.SHOW_TEXT);
            let tn;
            while ((tn = walker.nextNode())) {
              if (!tn.nodeValue || !tn.nodeValue.trim()) continue;
              if (tn.parentElement?.closest('.custom-tip-box, .tooltip-tip')) continue;
              const range = document.createRange();
              range.selectNodeContents(tn);
              for (const rect of range.getClientRects()) {
                if (rect.width < 1 || rect.height < 1) continue;
                const existing = lines.find(l => Math.abs(l.top - rect.top) <= 6);
                if (existing) {
                  existing.left = Math.min(existing.left, rect.left);
                  existing.right = Math.max(existing.right, rect.right);
                } else {
                  lines.push({ top: rect.top, left: rect.left, right: rect.right });
                }
              }
            }
            lines.sort((a, b) => a.top - b.top);
          }
          // Include leading icon in line 1 left edge if present
          const retryIcon = longText?.querySelector('.feedback-status-icon, svg');
          const line1StartLeft = retryIcon ? Math.min(lines[0]?.left ?? Infinity, retryIcon.getBoundingClientRect().left) : (lines[0]?.left ?? -1);
          const wrappedInfo = {
            lineCount: lines.length,
            line1Left: +line1StartLeft.toFixed(1),
            otherLeftDiffs: lines.slice(1).map(l => +Math.abs(l.left - line1StartLeft).toFixed(1)),
            mainLeft: longMain ? +longMain.getBoundingClientRect().left.toFixed(1) : -1,
            line2UsesUnderFloat: lines.length >= 2 && longActions ? lines[1].right > longActions.getBoundingClientRect().left : null,
            mainFullWidth: longWrap && longMain ? +Math.abs(longWrap.getBoundingClientRect().width - longMain.getBoundingClientRect().width).toFixed(1) : -1
          };

          return { overflow, ex3Count: ex3Lines.length, allExLines, badges, nyRightGap, dr3Cards, shortRightGap, subRowClearsActions, wrappedInfo };
        });

        check(meas.overflow <= 0, `${scheme}/${width}px overflow=${meas.overflow}`);
        check(meas.ex3Count === 3, `${scheme}/${width}px expected 3 .p96-ex3-model-line in #drill3 (2 Q + 1 A), got ${meas.ex3Count}`);
        check(meas.nyRightGap >= 0 && meas.nyRightGap <= 2, `${scheme}/${width}px .not-recorded-yet rightGap=${meas.nyRightGap}`);
        check(meas.shortRightGap >= 0 && meas.shortRightGap <= 2, `${scheme}/${width}px 1-line STT rightGap=${meas.shortRightGap}`);
        check(meas.subRowClearsActions, `${scheme}/${width}px empty STT sub-row overlapped .stt-result-actions`);

        check(meas.dr3Cards.length === 4, `${scheme}/${width}px expected 4 Dr3 cards`);
        for (const [ci, c] of meas.dr3Cards.entries()) {
          check(c.rowCount === 3 && c.rowSpan === 3, `${scheme}/${width}px Dr3 card[${ci}] rowCount/rowSpan mismatch: ${JSON.stringify(c)}`);
          check(c.r1HasNeg && !c.r2HasNeg && c.r3HasNeg && c.r2SpacerHidden,
            `${scheme}/${width}px Dr3 card[${ci}] neg/spacer mismatch: ${JSON.stringify(c)}`);
          check(c.cueAlignDiff12 >= 0 && c.cueAlignDiff12 <= 1.5 && c.cueAlignDiff13 >= 0 && c.cueAlignDiff13 <= 1.5,
            `${scheme}/${width}px Dr3 card[${ci}] cue vertical align mismatch: ${JSON.stringify(c)}`);
          check(!c.overlap12 && !c.overlap23, `${scheme}/${width}px Dr3 card[${ci}] row overlap detected: ${JSON.stringify(c)}`);
        }

        // Wrapped multi-line STT left-edge alignment check (dr1-2-q wraps to >= 2 lines at all 3 widths)
        check(meas.wrappedInfo.lineCount >= 2, `${scheme}/${width}px expected dr1-2-q long STT to wrap >=2 lines, got ${JSON.stringify(meas.wrappedInfo)}`);
        for (const [li, diff] of meas.wrappedInfo.otherLeftDiffs.entries()) {
          check(diff <= 2.5, `${scheme}/${width}px wrapped line[${li + 2}] left edge diff=${diff}px (info=${JSON.stringify(meas.wrappedInfo)})`);
        }
        check(meas.wrappedInfo.mainFullWidth <= 2, `${scheme}/${width}px wrapped .result-main-row must expand to full width: ${JSON.stringify(meas.wrappedInfo)}`);
        if (meas.wrappedInfo.line2UsesUnderFloat !== null) {
          check(meas.wrappedInfo.line2UsesUnderFloat === true, `${scheme}/${width}px line 2 must flow under .stt-result-actions: ${JSON.stringify(meas.wrappedInfo)}`);
        }

        for (const [idx, line] of meas.allExLines.entries()) {
          check(!line.textOverlapBadge, `${scheme}/${width}px line[${idx}] text overlapped badge`);
          check(line.transRightGap <= 1.5, `${scheme}/${width}px line[${idx}] transRightGap=${line.transRightGap}`);
          check(Math.abs(line.badgeToTransGap - 6) <= 1, `${scheme}/${width}px line[${idx}] badgeToTransGap=${line.badgeToTransGap}`);
          check(line.badgeRelTop >= -1 && line.badgeRelTop <= 2, `${scheme}/${width}px line[${idx}] badgeRelTop=${line.badgeRelTop}`);
          check(line.transRelTop >= -1 && line.transRelTop <= 2, `${scheme}/${width}px line[${idx}] transRelTop=${line.transRelTop}`);
          check(line.diffLine1Badge <= 2 && line.diffLine1Trans <= 2,
            `${scheme}/${width}px line[${idx}] 1st-line vertical align failed: badge=${line.diffLine1Badge} trans=${line.diffLine1Trans}`);
        }
        for (const [v, b] of Object.entries(meas.badges)) {
          check(b.borderWidth === '1px' && b.borderStyle === 'solid' && b.borderColor !== b.bg && b.height === 30,
            `${scheme}/${width}px tense-badge--${v} border/height mismatch: ${JSON.stringify(b)}`);
        }
        metrics.layout[scheme][width] = {
          overflow: meas.overflow,
          wrappedLines: meas.allExLines.filter(l => l.wrapped).length,
          nyRightGap: meas.nyRightGap,
          shortRightGap: meas.shortRightGap,
          sttWrap: meas.wrappedInfo
        };
      }
    }

    check(pageErrors.length === 0, `Page errors occurred: ${pageErrors.join('; ')}`);
    await context.close();
  } finally {
    await browser.close();
    server.close();
  }

  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(`PASS: check-p96 (${checks} checks, ${elapsedSec}s)`);
  console.log('Metrics:', JSON.stringify(metrics));
})().catch(err => {
  console.error('FAIL: check-p96:', err);
  process.exit(1);
});
