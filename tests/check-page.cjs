#!/usr/bin/env node
'use strict';

// Universal pre-device browser acceptance check for common-spec pages (P0.0, P9.6, D0.0, D1.1, etc.).
// Runs without environment variables in both Antigravity (/tmp/pw/node_modules) and GitHub Actions / Codespaces.
//
// Usage:
//   node tests/check-page.cjs practice0.0.html
//   node tests/check-page.cjs practice9.6.html
//   node tests/check-page.cjs uebung0.0.html
//   node tests/check-page.cjs p0.0 p9.6 d0.0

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
  '.woff2': 'font/woff2'
};

function resolvePageTarget(arg) {
  const raw = String(arg || '').trim().replace(/^\/+/, '');
  if (!raw) return null;
  if (/^p(\d+\.\d+)$/i.test(raw)) return `practice${raw.slice(1)}.html`;
  if (/^d(\d+\.\d+)$/i.test(raw)) return `uebung${raw.slice(1)}.html`;
  return raw.endsWith('.html') ? raw : `${raw}.html`;
}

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
    const dirs = fs.readdirSync(msRoot).filter(n => n.startsWith('chromium-')).sort().reverse();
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
    window.__mock = {
      speaks: [],
      cancels: 0,
      audioPlays: 0,
      cloneCount: 0,
      lastUtterance: null,
      utterances: [],
      autoFinishSpeech: false,
      lastCopiedText: null
    };

    const origClone = Node.prototype.cloneNode;
    Node.prototype.cloneNode = function (...args) {
      window.__mock.cloneCount += 1;
      return origClone.apply(this, args);
    };

    // Mock clipboard writeText for universal Copy verification across all pages
    const clipboardMock = {
      writeText: async text => {
        window.__mock.lastCopiedText = String(text ?? '');
      }
    };
    try {
      Object.defineProperty(navigator, 'clipboard', { value: clipboardMock, configurable: true });
    } catch (_) {
      try {
        navigator.clipboard.writeText = clipboardMock.writeText;
      } catch (__) {}
    }

    const mockVoices = [
      { name: 'Google 日本語', lang: 'ja-JP', localService: false, default: true, voiceURI: 'Google 日本語' },
      { name: 'Microsoft Nanami', lang: 'ja-JP', localService: false, default: false, voiceURI: 'Microsoft Nanami' },
      { name: 'Google Deutsch', lang: 'de-DE', localService: false, default: false, voiceURI: 'Google Deutsch' },
      { name: 'Google Deutsch (AT)', lang: 'de-AT', localService: false, default: false, voiceURI: 'Google Deutsch (AT)' },
      { name: 'Google Deutsch (CH)', lang: 'de-CH', localService: false, default: false, voiceURI: 'Google Deutsch (CH)' }
    ];

    class MockUtterance {
      constructor(text = '') {
        this.text = String(text);
        this.lang = '';
        this.rate = 1;
        this.voice = null;
        this.onstart = null;
        this.onend = null;
        this.onerror = null;
        this._listeners = {};
      }
      addEventListener(type, fn) {
        (this._listeners[type] = this._listeners[type] || []).push(fn);
      }
      removeEventListener(type, fn) {
        if (!this._listeners[type]) return;
        this._listeners[type] = this._listeners[type].filter(cb => cb !== fn);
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
      addEventListener() {},
      removeEventListener() {},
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

    if (!navigator.mediaDevices) navigator.mediaDevices = {};
    navigator.mediaDevices.getUserMedia = async () => ({
      getTracks: () => [{ stop() {} }],
      getAudioTracks: () => [{ stop() {} }]
    });

    window.AudioContext = class MockAudioContext {
      constructor() { this.state = 'running'; }
      createMediaStreamSource() { return { connect() {}, disconnect() {} }; }
      createAnalyser() {
        return {
          fftSize: 256,
          frequencyBinCount: 128,
          connect() {},
          disconnect() {},
          getByteTimeDomainData(arr) { arr.fill(140); }
        };
      }
      resume() { return Promise.resolve(); }
      close() { return Promise.resolve(); }
    };
    window.webkitAudioContext = window.AudioContext;
    window.MediaRecorder = class MockMediaRecorder {};
    window.MediaRecorder.isTypeSupported = () => true;
    window.SpeechRecognition = class MockSpeechRecognition {};
    window.webkitSpeechRecognition = window.SpeechRecognition;
  });
}

async function runPageCheck(browser, port, pageFile) {
  const startedAt = Date.now();
  const metrics = { page: pageFile, toggles: {}, playback: {}, layout: {} };
  let checks = 0;
  const check = (cond, msg) => { checks += 1; assert.ok(cond, `[${pageFile}] ${msg}`); };

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));
  await addBrowserMocks(page);

  await page.goto(`http://127.0.0.1:${port}/${pageFile}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.drill-record-btn', { timeout: 10000 });
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

  const pageMeta = await page.evaluate(() => ({
    lang: (document.documentElement.lang || '').toLowerCase(),
    dataPractice: document.body.dataset.practice || '',
    title: document.title || '',
    h1: document.querySelector('h1')?.textContent?.trim() || '',
    isGerman: document.body.classList.contains('uebung00-page') || document.body.classList.contains('uebung11-page') || (document.documentElement.lang || '').toLowerCase().startsWith('de')
  }));

  // =========================================================================
  // 1. Global Settings full button sweep & static UI contract
  // =========================================================================
  const segmentedGroups = await page.evaluate(() => {
    return [...document.querySelectorAll('.compact-settings .segmented-control')].map(ctrl => {
      const id = ctrl.id;
      const buttons = [...ctrl.querySelectorAll('button[data-value]')];
      const initial = buttons.find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.value || buttons[0]?.dataset.value;
      return { id, values: buttons.map(b => b.dataset.value), initial };
    }).filter(g => g.id && g.values.length >= 2);
  });

  async function measureToggle(name, ctrlId, val) {
    const t = await page.evaluate(async ({ ctrlId, val }) => {
      const btn = document.querySelector(`#${ctrlId} button[data-value="${val}"]`);
      const t0 = performance.now();
      btn.click();
      const tSync = performance.now() - t0;
      const tRaf1 = await new Promise(r => requestAnimationFrame(() => r(performance.now() - t0)));
      const tRaf2 = await new Promise(r => requestAnimationFrame(() => r(performance.now() - t0)));
      return { tSync: +tSync.toFixed(1), firstPaintMs: +tRaf1.toFixed(1), layoutDoneMs: +tRaf2.toFixed(1), pressed: btn.getAttribute('aria-pressed') };
    }, { ctrlId, val });
    metrics.toggles[name] = t;
    return t;
  }

  for (const g of segmentedGroups) {
    const cycle = [...g.values.filter(v => v !== g.initial), g.initial];
    for (const val of cycle) {
      const label = `${g.id}:${val}`;
      const m = await measureToggle(label, g.id, val);
      check(m.pressed === 'true', `${label} aria-pressed must become true`);
      check(m.firstPaintMs <= 300, `${label} firstPaintMs=${m.firstPaintMs}ms exceeded 300ms`);
      check(m.layoutDoneMs <= 600, `${label} layoutDoneMs=${m.layoutDoneMs}ms exceeded 600ms`);
    }
  }

  // Autostop & Auto-Compare switches (when present)
  for (const [label, inputId, hostId] of [
    ['autostop', 'toggleRecordMode', 'labelAutoRecord'],
    ['autocompare', 'togglePlaybackMode', 'labelAutoPlay'],
  ]) {
    const exists = await page.locator(`#${inputId}`).count();
    if (exists > 0) {
      await page.click(`label.switch:has(#${inputId})`);
      check(await page.locator(`#${hostId}`).evaluate(el => el.classList.contains('inactive-mode')), `${label} OFF must add .inactive-mode`);
      await page.click(`label.switch:has(#${inputId})`);
      check(await page.locator(`#${hostId}`).evaluate(el => el.classList.contains('active-mode') && !el.classList.contains('inactive-mode')), `${label} ON must restore .active-mode`);
    }
  }

  // English Cues toggle (when present)
  if (await page.locator('.drill-cue-button').count() > 0) {
    await page.click('.drill-cue-button');
    check(await page.locator('.drill-cue-button').evaluate(el => el.getAttribute('aria-pressed') === 'true'), 'English Cues ON');
    await page.click('.drill-cue-button');
    check(await page.locator('.drill-cue-button').evaluate(el => el.getAttribute('aria-pressed') === 'false'), 'English Cues OFF');
  }

  // Voice dropdown open / select / close (when present with >= 2 options)
  if (await page.locator('#voiceDropdownBtn').count() > 0) {
    const optCount = await page.locator('#voiceDropdownMenu .voice-dropdown-item').count();
    if (optCount >= 2) {
      await page.click('#voiceDropdownBtn');
      check(await page.locator('#voiceDropdownMenu').evaluate(el => !el.hidden), 'Voice dropdown opens');
      await page.locator('#voiceDropdownMenu .voice-dropdown-item').nth(1).click();
      check(await page.locator('#voiceDropdownMenu').evaluate(el => el.hidden), 'Voice dropdown closes on selection');
    }
  }

  // Common UI static checks: Autostop Tooltip .tip-line + 2s of silence., and all mic SVGs width="20"
  const staticChecks = await page.evaluate(() => {
    const tipBox = document.querySelector('#labelAutoRecord > .custom-tip-box');
    const tipLines = tipBox ? [...tipBox.querySelectorAll('.tip-line')].length : 0;
    const tipInlineStyles = tipBox ? [...tipBox.querySelectorAll('[style]')].length : -1;
    const tipText = tipBox ? tipBox.textContent : '';
    const micWidths = [...document.querySelectorAll('.drill-record-btn svg')].map(s => s.getAttribute('width'));
    return { hasTipBox: Boolean(tipBox), tipLines, tipInlineStyles, tipText, micWidths };
  });
  if (staticChecks.hasTipBox) {
    check(staticChecks.tipLines >= 2 && staticChecks.tipInlineStyles === 0 && staticChecks.tipText.includes('2s of silence.'),
      `Autostop tooltip check failed: ${JSON.stringify(staticChecks)}`);
  }
  check(staticChecks.micWidths.length >= 1 && staticChecks.micWidths.every(w => w === '20'),
    `All ${staticChecks.micWidths.length} mic SVGs must have width="20", got sample=${staticChecks.micWidths.slice(0, 5)}`);

  // =========================================================================
  // 2. Playback / Stop / Lock immediacy, cloneNode === 0, bounce guard, stale callback
  // =========================================================================
  const playReport = await page.evaluate(async () => {
    const exBtn = document.querySelector('.ex-audio-btn:not(:disabled)');
    const drBtn = document.querySelector('.drill-listen-btn:not(:disabled)');
    const voiceBtn = document.getElementById('voiceDropdownBtn') || document.getElementById('voiceSelect');
    const settingBtn = document.querySelector('.compact-settings .segmented-control button[data-value]');

    let ex = null;
    let firstUtt = null;
    if (exBtn) {
      window.__mock.speaks = [];
      window.__mock.cloneCount = 0;
      const t0 = performance.now();
      exBtn.click();
      const firstSpeak = window.__mock.speaks[0];
      const speakAtMs = firstSpeak ? +(firstSpeak.at - t0).toFixed(1) : -1;
      const exPlayingSync = exBtn.classList.contains('is-playing');
      const exVoiceLocked = voiceBtn ? voiceBtn.disabled : true;
      const exSettingsLocked = settingBtn ? settingBtn.disabled : true;
      const tPaint = await new Promise(r => requestAnimationFrame(() => r(performance.now() - t0)));
      const exPlayClones = window.__mock.cloneCount;
      firstUtt = window.__mock.lastUtterance;

      window.__mock.cloneCount = 0;
      const speaksBeforeStop = window.__mock.speaks.length;
      exBtn.click();
      const exStoppedSync = !exBtn.classList.contains('is-playing');
      const exUnlockedAfterStop = (!voiceBtn || !voiceBtn.disabled) && (!settingBtn || !settingBtn.disabled);
      const speaksAfterStop = window.__mock.speaks.length;
      const exStopClones = window.__mock.cloneCount;

      ex = {
        speakAtMs,
        firstPaintMs: +tPaint.toFixed(1),
        exPlayingSync,
        exVoiceLocked,
        exSettingsLocked,
        exPlayClones,
        exStoppedSync,
        exUnlockedAfterStop,
        replayedOnStop: speaksAfterStop !== speaksBeforeStop,
        exStopClones
      };
    }

    let dr = null;
    if (drBtn) {
      window.__mock.speaks = [];
      window.__mock.cloneCount = 0;
      const td0 = performance.now();
      drBtn.click();
      const drSpeakAtMs = window.__mock.speaks[0] ? +(window.__mock.speaks[0].at - td0).toFixed(1) : -1;
      const drVoiceLocked = voiceBtn ? voiceBtn.disabled : true;
      const drSettingsLocked = settingBtn ? settingBtn.disabled : true;
      const drPaint = await new Promise(r => requestAnimationFrame(() => r(performance.now() - td0)));
      const drClones = window.__mock.cloneCount;

      if (firstUtt) firstUtt._emit('end');
      const stillPlayingAfterStale = drBtn.classList.contains('is-playing') && (!voiceBtn || voiceBtn.disabled);

      const drSpeaksBeforeStop = window.__mock.speaks.length;
      drBtn.click();
      const drUnlockedAfterStop = (!voiceBtn || !voiceBtn.disabled) && (!settingBtn || !settingBtn.disabled) && window.__mock.speaks.length === drSpeaksBeforeStop;

      dr = {
        speakAtMs: drSpeakAtMs,
        firstPaintMs: +drPaint.toFixed(1),
        drVoiceLocked,
        drSettingsLocked,
        drClones,
        stillPlayingAfterStale,
        drUnlockedAfterStop
      };
    }

    return { ex, dr };
  });
  metrics.playback = playReport;
  if (playReport.ex) {
    check(playReport.ex.speakAtMs >= 0 && playReport.ex.speakAtMs <= 50, `Ex speakAtMs=${playReport.ex.speakAtMs}ms`);
    check(playReport.ex.firstPaintMs <= 200, `Ex firstPaintMs=${playReport.ex.firstPaintMs}ms`);
    check(playReport.ex.exPlayingSync && playReport.ex.exVoiceLocked && playReport.ex.exSettingsLocked, `Ex play must lock UI/voice immediately: ${JSON.stringify(playReport.ex)}`);
    check(playReport.ex.exPlayClones === 0 && playReport.ex.exStopClones === 0, `Ex play/stop cloneNode must be 0: play=${playReport.ex.exPlayClones} stop=${playReport.ex.exStopClones}`);
    check(playReport.ex.exStoppedSync && playReport.ex.exUnlockedAfterStop && !playReport.ex.replayedOnStop, `Ex stop must unlock without re-playing: ${JSON.stringify(playReport.ex)}`);
  }
  check(Boolean(playReport.dr), 'Expected at least one enabled .drill-listen-btn');
  check(playReport.dr.speakAtMs >= 0 && playReport.dr.speakAtMs <= 50, `Dr speakAtMs=${playReport.dr.speakAtMs}ms`);
  check(playReport.dr.firstPaintMs <= 200, `Dr firstPaintMs=${playReport.dr.firstPaintMs}ms`);
  check(playReport.dr.drVoiceLocked && playReport.dr.drSettingsLocked && playReport.dr.drClones === 0, `Dr play must lock UI/voice with 0 cloneNode: ${JSON.stringify(playReport.dr)}`);
  check(playReport.dr.stillPlayingAfterStale && playReport.dr.drUnlockedAfterStop, `Stale callback harmless & Dr stop unlock: ${JSON.stringify(playReport.dr)}`);

  // =========================================================================
  // 3. Representative recording flows: Valid short STT -> Empty STT protection -> Long wrap STT -> Copy
  // =========================================================================
  const recResult = await page.evaluate(async ({ isGerman }) => {
    const flush = () => new Promise(resolve => setTimeout(resolve, 0));
    let relayCalls = 0;
    let voiceLockedDuringRec = false;
    let nextScenario = null;
    const origStart = window.DrillAudio.startRecordingSession;
    const origRelay = window.DrillAudio.playRelay;

    window.DrillAudio.playRelay = () => { relayCalls += 1; };
    window.DrillAudio.startRecordingSession = opts => {
      const handle = { key: opts.key, manual: opts.manual, recordingStarted: true, stopping: false, stop() {}, abort() {} };
      const sc = nextScenario;
      sc._allowEmptyBlob = opts.shouldCreateBlob({ hasValidStt: false, speechStarted: true, audioOnly: false, raw: '', stopReason: 'silence' });
      queueMicrotask(() => {
        opts.onStart(handle);
        const vb = document.getElementById('voiceDropdownBtn') || document.getElementById('voiceSelect');
        if (!vb || vb.disabled) voiceLockedDuringRec = true;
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
      });
      return handle;
    };

    try {
      // Find first two enabled drill rows (works for both P0.0/P9.6 table tr and D0.0/D1.1 .drill-row tr)
      const enabledRows = [...document.querySelectorAll('tr')].filter(tr => Boolean(tr.querySelector('.drill-record-btn:not(:disabled)')));
      if (enabledRows.length < 2) throw new Error('Expected at least 2 enabled drill rows, found ' + enabledRows.length);
      const row0 = enabledRows[0];
      const row1 = enabledRows[1];
      row0.dataset.checkPageRole = 'short-and-empty';
      row1.dataset.checkPageRole = 'long-wrap';

      const clearRelay = row => {
        const listen = row.querySelector('.drill-listen-btn');
        if (listen?.classList.contains('is-playing')) listen.click();
      };

      // (A) Short 1-line valid STT on row0
      const shortRaw = isGerman ? 'Hallo Welt' : 'テストをします';
      nextScenario = { hasValidStt: true, raw: shortRaw, hasAudio: true, url: 'blob:check-page-short' };
      row0.querySelector('.drill-record-btn').click();
      await flush();
      clearRelay(row0);

      const trCtrl = row0.querySelector('.translation-control');
      let transMenuOpened = null;
      if (trCtrl && !trCtrl.hidden) {
        const trigger = trCtrl.querySelector('.translation-trigger');
        trigger?.click();
        transMenuOpened = !trCtrl.querySelector('.translation-language-menu')?.hidden;
        trigger?.click();
      }

      const validState = {
        voiceLockedDuringRec,
        allowEmptyBlob: nextScenario._allowEmptyBlob,
        text: row0.querySelector('.result-text')?.textContent || '',
        hasPlayBtn: Boolean(row0.querySelector('.play-recording-btn')),
        hasTransCtrl: Boolean(trCtrl),
        transVisible: trCtrl ? !trCtrl.hidden : null,
        transMenuOpened,
        relayCalls
      };

      // (B) Empty STT re-recording on SAME row0 -> preserves text/play/translation & suppresses relay
      const relayBeforeEmpty = relayCalls;
      nextScenario = { hasValidStt: false, raw: '', hasAudio: false, url: null, hasNonEmptyChunks: true };
      row0.querySelector('.drill-record-btn').click();
      await flush();
      const notice = row0.querySelector('.result-sub-row .result-notice');
      const emptyState = {
        text: row0.querySelector('.result-text')?.textContent || '',
        hasPlayBtn: Boolean(row0.querySelector('.play-recording-btn')),
        transVisible: trCtrl ? !trCtrl.hidden : null,
        noticeText: notice?.textContent || '',
        noticeFontSize: notice ? getComputedStyle(notice).fontSize : '',
        noticeInlineFontSize: notice ? notice.style.fontSize : '',
        relayDelta: relayCalls - relayBeforeEmpty
      };

      // (C) Long wrapping STT on row1 (includes double spaces for Japanese pre-wrap verification)
      const longRaw = isGerman
        ? 'Ich fahre heute Nachmittag vielleicht mit dem schnellen Zug nach Hamburg oder München zum Bahnhof und komme erst spät am Abend wieder zurück, weil ich noch Freunde treffen und etwas für morgen einkaufen möchte.'
        : 'これは長い音声認識結果の表示テストです。  もう一度同じ文を繰り返して複数行に折り返したときの先頭位置と全幅の回り込みを確認しています。さらに十分な長さを追加して二行目が右端のアクション下まで回り込むことも確認します。';
      nextScenario = { hasValidStt: true, raw: longRaw, hasAudio: true, url: 'blob:check-page-long' };
      row1.querySelector('.drill-record-btn').click();
      await flush();
      clearRelay(row1);

      const res1 = row1.querySelector('.result-text');
      const longDom = {
        whiteSpace: res1 ? getComputedStyle(res1).whiteSpace : '',
        renderedText: res1 ? res1.textContent : ''
      };

      // (D) Copy button verification via mocked clipboard
      window.__mock.lastCopiedText = null;
      const copyBtn = document.querySelector('.p82-copy-button:not(:disabled), .uebung-copy-button:not(:disabled)');
      let copiedText = null;
      if (copyBtn) {
        copyBtn.click();
        await flush();
        copiedText = window.__mock.lastCopiedText;
      }

      return { validState, emptyState, longDom, hasCopyBtn: Boolean(copyBtn), copiedText };
    } finally {
      window.DrillAudio.startRecordingSession = origStart;
      window.DrillAudio.playRelay = origRelay;
    }
  }, { isGerman: pageMeta.isGerman });

  check(recResult.validState.voiceLockedDuringRec, 'Voice button must be locked during recording');
  check(recResult.validState.allowEmptyBlob === false, 'shouldCreateBlob must return false for empty STT');
  check(recResult.validState.text.trim().length > 0 && recResult.validState.hasPlayBtn,
    `Valid STT must render text and play button: ${JSON.stringify(recResult.validState)}`);
  check(recResult.validState.relayCalls >= 1, `Expected Auto-Compare relay call on valid STT, got ${recResult.validState.relayCalls}`);
  if (recResult.validState.hasTransCtrl) {
    check(recResult.validState.transVisible === true, 'Translation button must become visible after recording');
    check(recResult.validState.transMenuOpened === true, 'Translation menu must open on click');
  }

  check(recResult.emptyState.text === recResult.validState.text && recResult.emptyState.hasPlayBtn,
    `Empty STT must preserve existing answer/play button: ${JSON.stringify(recResult.emptyState)}`);
  if (recResult.validState.hasTransCtrl) {
    check(recResult.emptyState.transVisible === true, 'Empty STT must preserve translation button visibility');
  }
  check(recResult.emptyState.noticeText.includes('No transcription available.') && recResult.emptyState.noticeFontSize === '18.2px' && recResult.emptyState.noticeInlineFontSize === '',
    `Notice must be CSS 18.2px with no inline fontSize: ${JSON.stringify(recResult.emptyState)}`);
  check(recResult.emptyState.relayDelta === 0, `Empty STT must suppress Auto-Compare relay: ${JSON.stringify(recResult.emptyState)}`);

  if (!pageMeta.isGerman) {
    check(recResult.longDom.whiteSpace === 'pre-wrap', `Japanese page must use white-space: pre-wrap, got ${recResult.longDom.whiteSpace}`);
    check(recResult.longDom.renderedText.includes('  '), 'Japanese page must preserve consecutive spaces');
  }
  if (recResult.hasCopyBtn) {
    check(typeof recResult.copiedText === 'string' && recResult.copiedText.trim().length > 0, 'Copy button must copy non-empty text');
    check(!recResult.copiedText.includes('undefined'), `Copy text must not contain undefined:\n${recResult.copiedText}`);
    if (pageMeta.dataPractice) {
      check(recResult.copiedText.includes(`Practice ${pageMeta.dataPractice}`),
        `Copy header must include "Practice ${pageMeta.dataPractice}":\n${recResult.copiedText}`);
      if (pageMeta.dataPractice !== '0.0') {
        check(!recResult.copiedText.includes('Practice 0.0'), `Non-P0.0 Copy header must not contain "Practice 0.0":\n${recResult.copiedText}`);
      }
    }
  }

  // =========================================================================
  // 4. Layout & wrap geometry across 1440px / 800px / 600px x Light / Dark
  // =========================================================================
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme });
    metrics.layout[scheme] = {};
    for (const width of [1440, 800, 600]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      await page.waitForTimeout(60);

      const meas = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth - window.innerWidth;

        // .not-recorded-yet right alignment (if an unrecorded row remains)
        const ny = document.querySelector('.recording-result .not-recorded-yet');
        const nyWrap = ny?.closest('.recording-result');
        const nyRightGap = ny && nyWrap ? +Math.abs(nyWrap.getBoundingClientRect().right - ny.getBoundingClientRect().right).toFixed(1) : null;

        // Short 1-line STT right alignment & sub-row clearance
        const shortRow = document.querySelector('tr[data-check-page-role="short-and-empty"]');
        const shortWrap = shortRow?.querySelector('.recording-result');
        const shortMain = shortRow?.querySelector('.result-main-row');
        const shortRightGap = shortWrap && shortMain
          ? +Math.abs(shortWrap.getBoundingClientRect().right - shortMain.getBoundingClientRect().right).toFixed(1)
          : -1;
        const subRow = shortRow?.querySelector('.result-sub-row');
        const shortActs = shortRow?.querySelector('.stt-result-actions');
        const subRowClearsActions = subRow && shortActs
          ? subRow.getBoundingClientRect().top >= shortActs.getBoundingClientRect().bottom - 1
          : true;

        // Long wrapped STT row: 1st-line left-edge alignment, full-width mainRow, line 2 under actions, zero overlap
        const longRow = document.querySelector('tr[data-check-page-role="long-wrap"]');
        const longWrap = longRow?.querySelector('.recording-result');
        const longMain = longRow?.querySelector('.result-main-row');
        const longText = longRow?.querySelector('.result-text');
        const longActs = longRow?.querySelector('.stt-result-actions');
        const lines = [];
        if (longText) {
          const walker = document.createTreeWalker(longText, NodeFilter.SHOW_TEXT);
          let tn;
          while ((tn = walker.nextNode())) {
            if (!tn.nodeValue || !tn.nodeValue.trim()) continue;
            if (tn.parentElement?.closest('.custom-tip-box, .tooltip-tip, svg')) continue;
            const range = document.createRange();
            range.selectNodeContents(tn);
            for (const rect of range.getClientRects()) {
              if (rect.width < 1 || rect.height < 1) continue;
              const existing = lines.find(l => Math.abs(l.top - rect.top) <= 6);
              if (existing) {
                existing.left = Math.min(existing.left, rect.left);
                existing.right = Math.max(existing.right, rect.right);
                existing.bottom = Math.max(existing.bottom, rect.bottom);
              } else {
                lines.push({ top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right });
              }
            }
          }
          lines.sort((a, b) => a.top - b.top);
        }

        const leadIcon = longText?.querySelector('.feedback-retry-label, .feedback-status, .p82-incomplete-mark, .uebung-incomplete-mark, svg');
        const line1StartLeft = leadIcon
          ? Math.min(lines[0]?.left ?? Infinity, leadIcon.getBoundingClientRect().left)
          : (lines[0]?.left ?? -1);

        let overlapsActions = false;
        const actsRect = longActs ? longActs.getBoundingClientRect() : null;
        if (actsRect && actsRect.width > 0) {
          for (const l of lines) {
            const vOv = l.top < actsRect.bottom - 1 && l.bottom > actsRect.top + 1;
            const hOv = l.right > actsRect.left + 1 && l.left < actsRect.right - 1;
            if (vOv && hOv) overlapsActions = true;
          }
        }

        const wrappedInfo = {
          lineCount: lines.length,
          line1Left: +line1StartLeft.toFixed(1),
          mainLeft: longMain ? +longMain.getBoundingClientRect().left.toFixed(1) : -1,
          line1OffsetFromMain: longMain ? +Math.abs(line1StartLeft - longMain.getBoundingClientRect().left).toFixed(1) : -1,
          otherLeftDiffs: lines.slice(1).map(l => +Math.abs(l.left - line1StartLeft).toFixed(1)),
          overlapsActions,
          line2UsesUnderFloat: lines.length >= 2 && actsRect && actsRect.width > 0 ? lines[1].right > actsRect.left : null,
          mainFullWidthGap: longWrap && longMain ? +Math.abs(longWrap.getBoundingClientRect().width - longMain.getBoundingClientRect().width).toFixed(1) : -1
        };

        // Example model text vs .translation-control intersection check (Range.getClientRects)
        const exIntersections = [];
        for (const trCtrl of document.querySelectorAll('.example-box .translation-control')) {
          if (trCtrl.hidden) continue;
          const trRect = trCtrl.getBoundingClientRect();
          if (trRect.width < 1 || trRect.height < 1) continue;
          const modelHost = trCtrl.parentElement;
          if (!modelHost) continue;
          const walker = document.createTreeWalker(modelHost, NodeFilter.SHOW_TEXT);
          let tn;
          while ((tn = walker.nextNode())) {
            if (!tn.nodeValue || !tn.nodeValue.trim()) continue;
            if (tn.parentElement?.closest('.translation-control, .custom-tip-box, .tooltip-tip, .translation-language-menu, svg')) continue;
            const range = document.createRange();
            range.selectNodeContents(tn);
            for (const rect of range.getClientRects()) {
              if (rect.width < 0.5 || rect.height < 0.5) continue;
              const vOv = rect.top < trRect.bottom - 1 && rect.bottom > trRect.top + 1;
              const hOv = rect.right > trRect.left + 1 && rect.left < trRect.right - 1;
              if (vOv && hOv) {
                exIntersections.push({
                  text: tn.nodeValue.trim().slice(0, 40),
                  textRight: +rect.right.toFixed(1),
                  trLeft: +trRect.left.toFixed(1)
                });
              }
            }
          }
        }

        return { overflow, nyRightGap, shortRightGap, subRowClearsActions, wrappedInfo, exIntersections };
      });

      check(meas.overflow <= 0, `${scheme}/${width}px overflow=${meas.overflow}`);
      check(meas.exIntersections.length === 0, `${scheme}/${width}px Example text intersected .translation-control: ${JSON.stringify(meas.exIntersections)}`);
      if (meas.nyRightGap !== null) {
        check(meas.nyRightGap >= 0 && meas.nyRightGap <= 2, `${scheme}/${width}px .not-recorded-yet rightGap=${meas.nyRightGap}`);
      }
      check(meas.shortRightGap >= 0 && meas.shortRightGap <= 2, `${scheme}/${width}px 1-line STT rightGap=${meas.shortRightGap}`);
      check(meas.subRowClearsActions, `${scheme}/${width}px empty STT sub-row overlapped .stt-result-actions`);

      check(meas.wrappedInfo.lineCount >= 2, `${scheme}/${width}px expected long STT to wrap >= 2 lines: ${JSON.stringify(meas.wrappedInfo)}`);
      check(!meas.wrappedInfo.overlapsActions, `${scheme}/${width}px wrapped STT overlapped .stt-result-actions`);
      check(meas.wrappedInfo.mainFullWidthGap <= 2, `${scheme}/${width}px wrapped .result-main-row width gap=${meas.wrappedInfo.mainFullWidthGap}px`);
      check(meas.wrappedInfo.line1OffsetFromMain <= 2.5, `${scheme}/${width}px line 1 offset from mainRow.left=${meas.wrappedInfo.line1OffsetFromMain}px (${JSON.stringify(meas.wrappedInfo)})`);
      for (const [li, diff] of meas.wrappedInfo.otherLeftDiffs.entries()) {
        check(diff <= 2.5, `${scheme}/${width}px wrapped line[${li + 2}] left edge diff=${diff}px (${JSON.stringify(meas.wrappedInfo)})`);
      }
      if (meas.wrappedInfo.line2UsesUnderFloat !== null) {
        check(meas.wrappedInfo.line2UsesUnderFloat === true, `${scheme}/${width}px line 2 must flow under .stt-result-actions (${JSON.stringify(meas.wrappedInfo)})`);
      }

      metrics.layout[scheme][width] = {
        overflow: meas.overflow,
        exIntersections: meas.exIntersections.length,
        nyRightGap: meas.nyRightGap,
        shortRightGap: meas.shortRightGap,
        sttWrap: meas.wrappedInfo
      };
    }
  }

  check(pageErrors.length === 0, `Page errors occurred: ${pageErrors.join('; ')}`);
  await context.close();

  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(`PASS: check-page ${pageFile} (${checks} checks, ${elapsedSec}s)`);
  console.log(`Metrics [${pageFile}]:`, JSON.stringify(metrics));
  return { pageFile, checks, elapsedSec };
}

(async () => {
  const rawArgs = process.argv.slice(2).filter(a => a !== '--');
  if (!rawArgs.length) {
    console.error('Usage: node tests/check-page.cjs <page.html|p0.0|p9.6|d0.0> [...]');
    process.exit(1);
  }
  const targets = rawArgs.map(resolvePageTarget).filter(Boolean);
  for (const file of targets) {
    const abs = path.join(ROOT, file);
    if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
      console.error(`Target page not found: ${file}`);
      process.exit(1);
    }
  }

  const playwright = resolvePlaywright();
  const executablePath = resolveChromiumExecutable(playwright);
  const { server, port } = await startStaticServer();
  const browser = await playwright.chromium.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox']
  });

  try {
    for (const file of targets) {
      await runPageCheck(browser, port, file);
    }
  } finally {
    await browser.close();
    server.close();
  }
})().catch(err => {
  console.error('FAIL: check-page:', err && err.stack ? err.stack : err);
  process.exit(1);
});
