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

const DEFAULT_PROFILE = {
  recordingMode: 'drill-audio',
  playbackMode: 'toggle-stop',
  selectors: {
    ready: '.drill-record-btn',
    exListen: '.ex-audio-btn:not(:disabled)',
    drListen: '.drill-listen-btn:not(:disabled)',
    copyBtn: '.p82-copy-button:not(:disabled), .uebung-copy-button:not(:disabled)'
  },
  checks: {
    autostopTipLine: true,
    micSvgWidth20: true,
    emptySttPreservation: true
  },
  requiredTranslation: null
};

function lesson2Profile(exampleMin, drillCount, exListen, copyClass) {
  return {
    recordingMode: 'legacy-dom',
    playbackMode: 'legacy-playing',
    selectors: {
      ready: '[data-speaker-recording-key] .recording-actions button',
      exListen,
      drListen: '[data-speaker-recording-key] .recording-actions button:not(:disabled)',
      copyBtn: `.${copyClass}:not(:disabled)`,
      legacyRows: '[data-speaker-recording-key]'
    },
    checks: {
      autostopTipLine: false,
      micSvgWidth20: false,
      emptySttPreservation: false,
      lesson2: true,
      drillCount
    },
    requiredTranslation: { exampleMin, drillRequired: true }
  };
}

const PAGE_PROFILES = {
  'practice7.3.html': {
    ...lesson2Profile(0, 0, '.p73-example button', 'p73-copy-button'),
    recordingMode: 'drill-audio',
    playbackMode: 'toggle-playing',
    selectors: {
      ready: '[data-p73-recording-key] .recording-actions button',
      exListen: '.p73-example button',
      drListen: '[data-p73-recording-key] .recording-actions button:not(:disabled)',
      copyBtn: '.p73-copy-button:not(:disabled)',
      legacyRows: '[data-p73-recording-key]'
    },
    checks: {
      lesson2: true,
      autostopTipLine: false,
      micSvgWidth20: false,
      emptySttPreservation: true,
      playbackLocksUi: false
    },
    requiredTranslation: null
  },
  'practice7.2.html': {
    ...lesson2Profile(0, 0, '#exPastListen', 'p72-copy-button'),
    recordingMode: 'drill-audio',
    playbackMode: 'toggle-playing',
    selectors: {
      ready: '[data-p72-recording-key] .recording-actions button',
      exListen: '#exPastListen',
      drListen: '#drill1List [data-p72-recording-key] .recording-actions button:not(:disabled)',
      copyBtn: '.p72-copy-button:not(:disabled)',
      legacyRows: '[data-p72-recording-key]'
    },
    checks: {
      lesson2: true,
      autostopTipLine: false,
      micSvgWidth20: false,
      emptySttPreservation: true,
      playbackLocksUi: false
    },
    requiredTranslation: null
  },
  'practice7.1.html': {
    ...lesson2Profile(0, 0, '#practice71Example .example-line button', 'p71-copy-button'),
    recordingMode: 'drill-audio',
    playbackMode: 'toggle-playing',
    selectors: {
      ready: '[data-p71-recording-key] .recording-actions button',
      exListen: '#practice71Example .example-line button',
      drListen: '[data-p71-recording-key] .recording-actions button:not(:disabled)',
      copyBtn: '.p71-copy-button:not(:disabled)',
      legacyRows: '[data-p71-recording-key]'
    },
    checks: {
      lesson2: true,
      autostopTipLine: false,
      micSvgWidth20: false,
      emptySttPreservation: true,
      playbackLocksUi: false
    },
    requiredTranslation: null
  },
  'practice1.1.html': {
    ...lesson2Profile(0, 0, '.example-box button[id$="Listen"]', 'p11-copy-button'),
    recordingMode: 'drill-audio',
    playbackMode: 'toggle-playing',
    selectors: {
      ready: '[data-p11-recording-key] .recording-actions button',
      exListen: '#ex1Listen',
      drListen: '[data-p11-recording-key] .recording-actions button:not(:disabled)',
      copyBtn: '.p11-copy-button:not(:disabled)',
      legacyRows: '[data-p11-recording-key]'
    },
    checks: {
      lesson2: true,
      autostopTipLine: false,
      micSvgWidth20: false,
      emptySttPreservation: true,
      playbackLocksUi: false
    },
    requiredTranslation: null
  },
  'practice1.2.html': {
    ...lesson2Profile(0, 0, '.example-box button[data-audio-role="listen"]', 'p12-copy-button'),
    recordingMode: 'drill-audio',
    playbackMode: 'toggle-playing',
    checks: {
      lesson2: true,
      autostopTipLine: false,
      micSvgWidth20: false,
      emptySttPreservation: true,
      playbackLocksUi: false
    },
    requiredTranslation: null
  },
  'practice2.1.html': { ...lesson2Profile(9, 32, '.p21-which-model-line > button', 'p21-copy-button'), playbackMode: 'toggle-playing' },
  'practice2.2.html': { ...lesson2Profile(10, 54, '.p22-conversation-line > button', 'p22-copy-button'), playbackMode: 'toggle-playing' },
  'practice2.3.html': { ...lesson2Profile(8, 55, '.p23-example-audio > button', 'p23-copy-button'), playbackMode: 'toggle-playing' },
  'practice0.0.html': {
    requiredTranslation: { exampleMin: 1, drillRequired: true }
  },
  'practice5.1.html': {
    requiredTranslation: { exampleMin: 22, drillRequired: true }
  },
  'practice7.6.html': {
    requiredTranslation: { exampleMin: 9, drillRequired: true }
  },
  'uebung0.0.html': {
    requiredTranslation: { exampleMin: 1, drillRequired: true }
  },
  'practice9.6.html': {
    requiredTranslation: { exampleMin: 1, drillRequired: true }
  },
  'uebung1.1.html': {
    requiredTranslation: { exampleMin: 4, drillRequired: true }
  },
  'practice8.2.html': {
    requiredTranslation: { exampleMin: 1, drillRequired: true }
  },
  'practice8.1.html': {
    playbackMode: 'toggle-stop',
    selectors: {
      ready: '.p81-card .recording-actions button',
      exListen: '.ex-audio-btn:not(:disabled)',
      drListen: '.drill-listen-btn:not(:disabled)',
      copyBtn: '.p81-copy-button:not(:disabled)'
    },
    checks: {
      autostopTipLine: false,
      micSvgWidth20: false
    },
    requiredTranslation: { exampleMin: 15, drillRequired: true }
  },
  'practice8.3.html': {
    playbackMode: 'toggle-stop',
    selectors: {
      ready: '.p81-card .recording-actions button',
      exListen: '.p81-example-row > button:not(:disabled)',
      drListen: '.p81-card .recording-actions button:not(:disabled)',
      copyBtn: '.p83-copy-button:not(:disabled)'
    },
    checks: {
      autostopTipLine: false,
      micSvgWidth20: false
    },
    requiredTranslation: { exampleMin: 27, drillRequired: true }
  },
  'practice8.4.html': {
    checks: {
      lesson2: true,
      autoCompareRelay: false,
      translationLanguageToggle: false,
      translationDuringPreparation: false,
      emptySttPreservation: true
    },
    requiredTranslation: { exampleMin: 9, drillRequired: true }
  }
};

function getPageProfile(pageFile) {
  const override = PAGE_PROFILES[pageFile] || {};
  return {
    ...DEFAULT_PROFILE,
    ...override,
    selectors: { ...DEFAULT_PROFILE.selectors, ...(override.selectors || {}) },
    checks: { ...DEFAULT_PROFILE.checks, ...(override.checks || {}) },
    requiredTranslation: override.requiredTranslation !== undefined
      ? override.requiredTranslation
      : DEFAULT_PROFILE.requiredTranslation
  };
}

function addBrowserMocks(page) {
  return page.addInitScript(() => {
    window.__mock = {
      speaks: [],
      cancels: 0,
      audioPlays: 0,
      audioPauses: 0,
      cloneCount: 0,
      lastUtterance: null,
      utterances: [],
      autoFinishSpeech: false,
      lastCopiedText: null
    };
    window.__legacyRec = {
      loud: true,
      recorder: null,
      recognition: null
    };

    const origClone = Node.prototype.cloneNode;
    Node.prototype.cloneNode = function (...args) {
      window.__mock.cloneCount += 1;
      return origClone.apply(this, args);
    };

    window.__mock.checkTranslationMenuBlocked = control => {
      const trigger = control?.querySelector('.translation-trigger');
      const menu = control?.querySelector('.translation-language-menu');
      if (!trigger || !menu) return null;

      const initiallyClosed = menu.hidden === true;
      const results = {};
      for (const [name, key] of [['click', null], ['Enter', 'Enter'], ['Space', ' ']]) {
        // Each attempt starts with a closed menu, even if a previous attempt opened it.
        menu.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
        if (key === null) {
          trigger.click();
        } else {
          trigger.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
        }
        results[name] = menu.hidden === true;
      }
      return { initiallyClosed, ...results };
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
      pause() { this.paused = true; window.__mock.speechPauses = (window.__mock.speechPauses || 0) + 1; },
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
        window.__mock.lastAudio = a;
        if (!window.__mock.holdAudio) setTimeout(() => a.onended?.(), 15);
        return Promise.resolve();
      };
      a.pause = () => { window.__mock.audioPauses = (window.__mock.audioPauses || 0) + 1; };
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
          getByteTimeDomainData(arr) { arr.fill(140); },
          getFloatTimeDomainData(arr) { arr.fill(window.__legacyRec.loud ? 0.1 : 0); }
        };
      }
      resume() { return Promise.resolve(); }
      close() { return Promise.resolve(); }
    };
    window.webkitAudioContext = window.AudioContext;

    window.MediaRecorder = class MockMediaRecorder {
      constructor() {
        this.state = 'inactive';
        this.mimeType = 'audio/webm';
        this.ondataavailable = null;
        this.onstop = null;
        this.onerror = null;
        window.__legacyRec.recorder = this;
      }
      start() { this.state = 'recording'; }
      stop() {
        if (this.state === 'inactive') return;
        this.state = 'inactive';
        if (typeof this.ondataavailable === 'function') {
          this.ondataavailable({ data: new Blob(['mock-audio'], { type: 'audio/webm' }) });
        }
        queueMicrotask(() => { if (typeof this.onstop === 'function') this.onstop(); });
      }
    };
    window.MediaRecorder.isTypeSupported = () => true;

    window.SpeechRecognition = class MockSpeechRecognition {
      constructor() {
        this.lang = '';
        this.continuous = false;
        this.interimResults = false;
        this.onresult = null;
        this.onerror = null;
        this.onend = null;
        this._running = false;
        window.__legacyRec.recognition = this;
      }
      start() { this._running = true; }
      stop() {
        if (!this._running) return;
        this._running = false;
        queueMicrotask(() => { if (typeof this.onend === 'function') this.onend(); });
      }
      abort() { this._running = false; }
    };
    window.webkitSpeechRecognition = window.SpeechRecognition;
  });
}

async function runPageCheck(browser, port, pageFile) {
  const startedAt = Date.now();
  const profile = getPageProfile(pageFile);
  const metrics = { page: pageFile, profile: profile.recordingMode, toggles: {}, playback: {}, layout: {} };
  let checks = 0;
  const check = (cond, msg) => { checks += 1; assert.ok(cond, `[${pageFile}] ${msg}`); };

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));
  await addBrowserMocks(page);

  await page.goto(`http://127.0.0.1:${port}/${pageFile}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector(profile.selectors.ready, { timeout: 10000 });
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

  const pageMeta = await page.evaluate(() => ({
    lang: (document.documentElement.lang || '').toLowerCase(),
    dataPractice: document.body.dataset.practice || '',
    title: document.title || '',
    h1: document.querySelector('h1')?.textContent?.trim() || '',
    isGerman: document.body.classList.contains('uebung00-page') || document.body.classList.contains('uebung11-page') || (document.documentElement.lang || '').toLowerCase().startsWith('de')
  }));

  if (pageMeta.isGerman && ['uebung0.0.html', 'uebung1.1.html'].includes(pageFile)) {
    const voiceReport = await page.evaluate(isD00 => {
      const storageKey = 'october2026.german.selectedVoiceName.v2';
      const select = document.getElementById('voiceSelect');
      const notice = document.getElementById('voiceRegionNotice');
      const synth = window.speechSynthesis;
      const originalGetVoices = synth.getVoices;
      const originalStart = window.DrillAudio.startRecordingSession;
      const specialVoices = [
        { name: 'Microsoft Michael', lang: 'de-AT', localService: true },
        { name: 'Microsoft Swiss', lang: 'de-CH', localService: true },
        { name: 'Google Deutsch-local', lang: 'de-AT', localService: false },
        { name: 'Swiss Neural', lang: 'de-CH', localService: true },
        { name: 'Google Deutsch', lang: 'de-DE', localService: false },
        { name: 'Austrian Natural', lang: 'de-AT', localService: true },
        { name: 'Austrian Online Variant', lang: 'de-Latn-AT', localService: false }
      ];
      const refresh = voices => {
        synth.getVoices = () => voices;
        synth.onvoiceschanged();
      };
      const switchVariety = variety => document.querySelector(`#germanVarietyControl button[data-value="${variety}"]`).click();
      const restore = () => {
        synth.getVoices = originalGetVoices;
        synth.onvoiceschanged();
        switchVariety('DE');
      };
      const readPlayback = () => {
        const listen = document.querySelector('#drillsContainer .ex-audio-btn');
        const expectedText = listen.closest('tr').querySelector('.example-model-cell .model-text').textContent.trim();
        listen.click();
        const utterance = window.__mock.lastUtterance;
        const result = { voice: utterance.voice?.name ?? null, lang: utterance.lang, rate: utterance.rate,
          textMatches: utterance.text === expectedText, locked: select.disabled };
        utterance._emit('end');
        return { ...result, restored: !select.disabled && select.value === (result.voice ?? '') };
      };
      const regionalNotice = () => ({ hidden: notice.hidden, text: notice.textContent });
      const readStt = () => {
        let lang;
        window.DrillAudio.startRecordingSession = options => {
          lang = options.lang;
          options.onComplete({ recordingStarted: false, stopReason: 'aborted' });
        };
        document.querySelector('#drillsContainer .drill-record-btn').click();
        return { lang, enabled: !select.disabled };
      };

      try {
        switchVariety('AT');
        refresh(specialVoices);
        const ranking = [...select.options].map(option => option.value);
        const native = { name: select.value, notice: regionalNotice() };
        refresh(specialVoices.slice(0, 5));
        const fallback = { name: select.value, notice: regionalNotice(), playback: readPlayback(), stt: readStt() };
        document.querySelector(`#${isD00 ? 'drill2' : 'drill3'} .drill-listen-btn`).click();
        const regionalUtterance = window.__mock.lastUtterance;
        fallback.regionalDrill = {
          text: regionalUtterance.text, voice: regionalUtterance.voice?.name, lang: regionalUtterance.lang
        };
        regionalUtterance._emit('end');
        refresh(specialVoices.slice(0, 4));
        const otherQuality = select.value;
        refresh(specialVoices.slice(0, 3));
        const local = select.value;
        refresh([specialVoices[1]]);
        const otherLocal = select.value;
        refresh(specialVoices.slice(0, 5));
        switchVariety('CH');
        const swiss = { name: select.value, notice: regionalNotice(), playback: readPlayback(), stt: readStt() };
        select.value = 'Microsoft Michael';
        select.dispatchEvent(new Event('change', { bubbles: true }));
        const manual = { name: select.value, saved: localStorage.getItem(storageKey), notice: regionalNotice(), playback: readPlayback() };
        refresh(specialVoices.slice(1, 5));
        const missing = { name: select.value, saved: localStorage.getItem(storageKey) };
        refresh(specialVoices.slice(0, 5));
        const returned = select.value;
        switchVariety('AT');
        const matchingManual = { name: select.value, notice: regionalNotice() };

        refresh([{ name: 'English', lang: 'en-US', localService: true }]);
        const noVoice = { notice: regionalNotice(), playback: readPlayback(),
          warning: !document.getElementById('germanTtsNotice').hidden };
        return { ranking, native, fallback, otherQuality, local, otherLocal, swiss, manual, missing, returned, matchingManual, noVoice };
      } finally {
        window.DrillAudio.startRecordingSession = originalStart;
        // Restore the default profile, including the in-memory manual preference.
        select.value = '';
        select.dispatchEvent(new Event('change', { bubbles: true }));
        restore();
      }
    }, pageFile === 'uebung0.0.html');
    const { ranking, native, fallback, otherQuality, local, otherLocal, swiss, manual, missing, returned, matchingManual, noVoice } = voiceReport;
    check(ranking.join('|') === ['Austrian Natural', 'Austrian Online Variant', 'Google Deutsch', 'Swiss Neural',
      'Microsoft Michael', 'Google Deutsch-local', 'Microsoft Swiss'].join('|'), `German voice ranking: ${ranking}`);
    check(native.name === 'Austrian Natural' && native.notice.hidden, 'Exact Austrian Natural outranks regional variant and hides notice');
    check(fallback.name === 'Google Deutsch' && !fallback.notice.hidden && fallback.notice.text.includes('de-AT') &&
      fallback.notice.text.includes('Google Deutsch (de-DE)'), 'AT regional notice uses actual DE voice despite an available native local voice');
    const atText = pageFile === 'uebung0.0.html' ? 'Kaufst du heute Erdäpfel?' : 'Er fährt zum Spital.';
    check(fallback.regionalDrill.text === atText && fallback.regionalDrill.voice === 'Google Deutsch' &&
      fallback.regionalDrill.lang === 'de-DE', `AT Drill text stays regional: ${JSON.stringify(fallback.regionalDrill)}`);
    check(otherQuality === 'Swiss Neural' && local === 'Microsoft Michael' && otherLocal === 'Microsoft Swiss',
      'Automatic selection falls through other high quality, same-region local, then other German');
    for (const [scenario, playback, voice, lang] of [
      ['AT fallback', fallback.playback, 'Google Deutsch', 'de-DE'],
      ['CH native', swiss.playback, 'Swiss Neural', 'de-CH'],
      ['CH manual AT', manual.playback, 'Microsoft Michael', 'de-AT'],
      ['AT system fallback', noVoice.playback, null, 'de-AT']
    ]) {
      check(playback.voice === voice && playback.lang === lang && playback.rate === 0.85 &&
        playback.textMatches && playback.locked && playback.restored, `${scenario} playback: ${JSON.stringify(playback)}`);
    }
    check(fallback.stt.lang === 'de-AT' && fallback.stt.enabled && swiss.stt.lang === 'de-CH' && swiss.stt.enabled,
      'STT uses the course locale and restores Voice controls');
    check(swiss.name === 'Swiss Neural' && swiss.notice.hidden, 'CH native voice hides regional Info');
    check(manual.saved === 'Microsoft Michael' && !manual.notice.hidden && manual.notice.text.includes('de-CH') &&
      manual.notice.text.includes('Microsoft Michael (de-AT)'), 'Manual local choice overrides ranking, persists, and reports region difference');
    check(missing.name === 'Swiss Neural' && missing.saved === 'Microsoft Michael' && returned === 'Microsoft Michael' &&
      matchingManual.name === 'Microsoft Michael' && matchingManual.notice.hidden,
      'Missing saved voice falls back temporarily and returns on voiceschanged; manual voice persists across varieties');
    check(noVoice.notice.hidden && noVoice.warning, 'No German voices show startup Warning without regional Info');
    metrics.germanVoices = voiceReport;
  }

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
  const englishCuesSelector = pageFile === 'practice7.1.html' ? '#practice71Stage3Button' : '.drill-cue-button';
  if (await page.locator(englishCuesSelector).count() > 0) {
    await page.click(englishCuesSelector);
    check(await page.locator(englishCuesSelector).evaluate(el => el.getAttribute('aria-pressed') === 'true'), 'English Cues ON');
    await page.click(englishCuesSelector);
    check(await page.locator(englishCuesSelector).evaluate(el => el.getAttribute('aria-pressed') === 'false'), 'English Cues OFF');
  }

  // Voice dropdown open / select / close (when present with >= 2 options)
  let selectedVoiceValue = null;
  if (await page.locator('#voiceDropdownBtn').count() > 0) {
    const optCount = await page.locator('#voiceDropdownMenu .voice-dropdown-item').count();
    if (optCount >= 2) {
      await page.click('#voiceDropdownBtn');
      check(await page.locator('#voiceDropdownMenu').evaluate(el => !el.hidden), 'Voice dropdown opens');
      await page.locator('#voiceDropdownMenu .voice-dropdown-item').nth(1).click();
      check(await page.locator('#voiceDropdownMenu').evaluate(el => el.hidden), 'Voice dropdown closes on selection');
    }
    selectedVoiceValue = await page.evaluate(() => document.getElementById('voiceSelect')?.value ?? null);
  }

  // Common UI static checks: Autostop Tooltip .tip-line + 2s of silence., mic SVG width="20", and required Example translations
  const staticChecks = await page.evaluate(() => {
    const tipBox = document.querySelector('#labelAutoRecord > .custom-tip-box');
    const tipLines = tipBox ? [...tipBox.querySelectorAll('.tip-line')].length : 0;
    const tipInlineStyles = tipBox ? [...tipBox.querySelectorAll('[style]')].length : -1;
    const tipText = tipBox ? tipBox.textContent : '';
    const micWidths = [...document.querySelectorAll('.drill-record-btn svg')].map(s => s.getAttribute('width'));
    const exTransVisible = [...document.querySelectorAll('.example-box .translation-control')].filter(el => !el.hidden);
    const exTransIcons = exTransVisible.filter(el => el.querySelector('.translation-trigger[data-translation-icon="dictionary"] svg')).length;
    const exTransNonEmpty = exTransVisible.filter(el => (el.querySelector('.tooltip-tip')?.textContent || '').trim().length > 0).length;
    return {
      hasTipBox: Boolean(tipBox),
      tipLines,
      tipInlineStyles,
      tipText,
      micWidths,
      exTransCount: exTransVisible.length,
      exTransIcons,
      exTransNonEmpty
    };
  });
  if (profile.checks.autostopTipLine && staticChecks.hasTipBox) {
    check(staticChecks.tipLines >= 2 && staticChecks.tipInlineStyles === 0 && staticChecks.tipText.includes('2s of silence.'),
      `Autostop tooltip check failed: ${JSON.stringify(staticChecks)}`);
  }
  if (profile.checks.micSvgWidth20) {
    check(staticChecks.micWidths.length >= 1 && staticChecks.micWidths.every(w => w === '20'),
      `All ${staticChecks.micWidths.length} mic SVGs must have width="20", got sample=${staticChecks.micWidths.slice(0, 5)}`);
  }
  if (profile.requiredTranslation) {
    check(staticChecks.exTransCount >= profile.requiredTranslation.exampleMin,
      `Expected >= ${profile.requiredTranslation.exampleMin} visible Example translation buttons, got ${staticChecks.exTransCount}`);
    check(staticChecks.exTransIcons === staticChecks.exTransCount && staticChecks.exTransNonEmpty === staticChecks.exTransCount,
      `All ${staticChecks.exTransCount} Example translation buttons must have dictionary SVG and non-empty tooltip text (icons=${staticChecks.exTransIcons}, nonEmpty=${staticChecks.exTransNonEmpty})`);
  }

  if (profile.checks.translationLanguageToggle !== false && profile.checks.lesson2 && profile.requiredTranslation) {
    const translation = await page.evaluate(pageFile => {
      const controls = () => [...document.querySelectorAll('.example-box .translation-control')];
      const menu = () => controls()[0].querySelector('.translation-language-menu');
      const trigger = () => controls()[0].querySelector('.translation-trigger');
      const first = controls()[0];
      const languages = ['en', 'de', 'it', 'fr', 'es'];
      const timing = [];
      const languageErrors = [];
      for (const lang of [...languages, 'en']) {
        const before = performance.now();
        trigger().click();
        menu().querySelector(`[data-language="${lang}"]`).click();
        timing.push(performance.now() - before);
        if (!menu().hidden || controls().some(control =>
          control.querySelector('.tooltip-tip')?.lang !== lang ||
          !control.querySelector('.tooltip-tip')?.textContent.trim())) {
          languageErrors.push(lang);
        }
      }
      const keys = new Set();
      const missing = new Set();
      const invalidQuestions = new Set();
      const scan = () => {
        document.querySelectorAll('[data-speaker-recording-key]').forEach(row => {
          const key = row.dataset.speakerRecordingKey;
          keys.add(key);
          if (pageFile === 'practice2.1.html' && practice2State.views[key]?.question !== /_q_/.test(key)) {
            invalidQuestions.add(key);
          }
          if (!row.querySelector('.translation-control[hidden]')) missing.add(key);
        });
      };
      const groups = () => document.querySelectorAll('.p21-set-switcher');
      trigger().click();
      const firstOption = groups()[0].querySelector('button[aria-pressed="false"]');
      firstOption.click();
      const menuCleared = !first.isConnected && first.querySelector('.translation-language-menu').hidden && menu().hidden;
      scan();
      for (let group = 0; group < groups().length; group++) {
        const options = () => groups()[group].querySelectorAll('button');
        const initial = [...options()].findIndex(button => button.getAttribute('aria-pressed') === 'true');
        for (let option = 0; option < options().length; option++) {
          options()[option].click();
          scan();
        }
        options()[group === 0 ? 0 : initial].click();
      }
      return {
        exampleCount: controls().length,
        drillKeys: [...keys],
        missing: [...missing],
        invalidQuestions: [...invalidQuestions],
        languageErrors,
        maxToggleMs: Math.max(...timing),
        menuCleared,
        hotspots: document.querySelectorAll('.p21-photo-stage .translation-control, .p2x-stage .translation-control, .p23-city-stage .translation-control').length,
        lastAudio: [...document.querySelectorAll('.p22-conversation-line')].every(line => line.lastElementChild === line.querySelector(':scope > button'))
      };
    }, pageFile);
    check(translation.exampleCount === profile.requiredTranslation.exampleMin, `Example count mismatch: ${translation.exampleCount}`);
    check(translation.drillKeys.length === profile.checks.drillCount && translation.missing.length === 0,
      `Drill key coverage: ${JSON.stringify(translation)}`);
    if (pageFile === 'practice2.1.html') {
      check(!translation.invalidQuestions.length, `P2.1 question attributes match all scanned drill rows: ${translation.invalidQuestions}`);
    }
    check(translation.menuCleared && !translation.hotspots && translation.lastAudio, `Translation placement/cleanup: ${JSON.stringify(translation)}`);
    check(translation.languageErrors.length === 0 && translation.maxToggleMs <= 300, `Language toggle: ${JSON.stringify(translation)}`);
    metrics.translation = { exampleCount: translation.exampleCount, drillCount: translation.drillKeys.length, maxToggleMs: translation.maxToggleMs };
  }

  // =========================================================================
  // 2. Playback / Stop / Lock immediacy, cloneNode === 0, stale callback, Voice restoration
  // =========================================================================
  const playReport = await page.evaluate(async ({ playbackMode, exListenSel, drListenSel, lesson2 }) => {
    const exBtn = document.querySelector(exListenSel);
    const drBtn = playbackMode === 'legacy-playing'
      ? [...document.querySelectorAll(drListenSel)].find(b => b.textContent.includes('きく'))
      : document.querySelector(drListenSel);
    const voiceBtn = document.getElementById('voiceDropdownBtn') || document.getElementById('voiceSelect');
    const voiceSelect = document.getElementById('voiceSelect');
    const settingBtn = document.querySelector('.compact-settings .segmented-control button[data-value]');
    const voiceBefore = voiceSelect ? voiceSelect.value : null;

    let ex = null;
    let firstUtt = null;
    if (exBtn) {
      window.__mock.speaks = [];
      window.__mock.cloneCount = 0;
      const t0 = performance.now();
      exBtn.click();
      const firstSpeak = window.__mock.speaks[0];
      const speakAtMs = firstSpeak ? +(firstSpeak.at - t0).toFixed(1) : -1;
      const exPlayingSync = playbackMode === 'legacy-playing'
        ? (exBtn.disabled && exBtn.textContent.trim() === 'Playing...')
        : exBtn.classList.contains('is-playing');
      const exVoiceLocked = voiceBtn ? voiceBtn.disabled : true;
      const exSettingsLocked = settingBtn ? settingBtn.disabled : true;
      const tPaint = await new Promise(r => requestAnimationFrame(() => r(performance.now() - t0)));
      const exPlayClones = window.__mock.cloneCount;
      firstUtt = window.__mock.lastUtterance;

      // Verify translation menu remains browseable during playback
      let exTransOpenDuringPlay = null;
      const sampleExTrans = document.querySelector('.example-box .translation-control:not([hidden])');
      if (sampleExTrans) {
        const trig = sampleExTrans.querySelector('.translation-trigger');
        trig?.click();
        exTransOpenDuringPlay = !sampleExTrans.querySelector('.translation-language-menu')?.hidden;
        trig?.click();
      }

      window.__mock.cloneCount = 0;
      const speaksBeforeStop = window.__mock.speaks.length;
      if (playbackMode === 'legacy-playing') {
        if (firstUtt) firstUtt._emit('end');
      } else {
        exBtn.click();
      }
      const exStoppedSync = playbackMode === 'legacy-playing'
        ? (!exBtn.disabled && exBtn.textContent.trim() !== 'Playing...')
        : !exBtn.classList.contains('is-playing');
      const exUnlockedAfterStop = (!voiceBtn || !voiceBtn.disabled) && (!settingBtn || !settingBtn.disabled);
      const voiceAfterEx = voiceSelect ? voiceSelect.value : null;
      const speaksAfterStop = window.__mock.speaks.length;
      const exStopClones = window.__mock.cloneCount;

      ex = {
        speakAtMs,
        firstPaintMs: +tPaint.toFixed(1),
        exPlayingSync,
        exVoiceLocked,
        exSettingsLocked,
        exPlayClones,
        exTransOpenDuringPlay,
        exStoppedSync,
        exUnlockedAfterStop,
        voiceRestored: voiceAfterEx === voiceBefore,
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
      const drPlayingSync = playbackMode === 'legacy-playing'
        ? (drBtn.disabled && drBtn.textContent.trim() === 'Playing...')
        : drBtn.classList.contains('is-playing');
      const drVoiceLocked = voiceBtn ? voiceBtn.disabled : true;
      const drSettingsLocked = settingBtn ? settingBtn.disabled : true;
      const drPaint = await new Promise(r => requestAnimationFrame(() => r(performance.now() - td0)));
      const drClones = window.__mock.cloneCount;
      const drUtt = window.__mock.lastUtterance;

      if (firstUtt) firstUtt._emit('end');
      const stillPlayingAfterStale = (playbackMode === 'legacy-playing'
        ? (drBtn.disabled && drBtn.textContent.trim() === 'Playing...')
        : drBtn.classList.contains('is-playing')) && (lesson2 || !voiceBtn || voiceBtn.disabled);

      const drSpeaksBeforeStop = window.__mock.speaks.length;
      if (playbackMode === 'legacy-playing') {
        if (drUtt) drUtt._emit('end');
      } else {
        drBtn.click();
      }
      const drUnlockedAfterStop = (!voiceBtn || !voiceBtn.disabled) && (!settingBtn || !settingBtn.disabled) && window.__mock.speaks.length === drSpeaksBeforeStop;
      const voiceAfterDr = voiceSelect ? voiceSelect.value : null;

      dr = {
        speakAtMs: drSpeakAtMs,
        firstPaintMs: +drPaint.toFixed(1),
        drPlayingSync,
        drVoiceLocked,
        drSettingsLocked,
        drClones,
        stillPlayingAfterStale,
        drUnlockedAfterStop,
        voiceRestored: voiceAfterDr === voiceBefore
      };
    }

    return { ex, dr };
  }, {
    playbackMode: profile.playbackMode,
    lesson2: profile.checks.lesson2,
    exListenSel: profile.selectors.exListen,
    drListenSel: profile.selectors.drListen
  });
  metrics.playback = playReport;
  if (playReport.ex) {
    check(playReport.ex.speakAtMs >= 0 && playReport.ex.speakAtMs <= 50, `Ex speakAtMs=${playReport.ex.speakAtMs}ms`);
    check(playReport.ex.firstPaintMs <= 200, `Ex firstPaintMs=${playReport.ex.firstPaintMs}ms`);
    check(playReport.ex.exPlayingSync && (profile.checks.lesson2 || profile.checks.playbackLocksUi === false || (playReport.ex.exVoiceLocked && playReport.ex.exSettingsLocked)), `Ex play must lock UI/voice immediately: ${JSON.stringify(playReport.ex)}`);
    check(profile.checks.lesson2 || (playReport.ex.exPlayClones === 0 && playReport.ex.exStopClones === 0), `Ex play/stop cloneNode must be 0: play=${playReport.ex.exPlayClones} stop=${playReport.ex.exStopClones}`);
    check(playReport.ex.exStoppedSync && playReport.ex.exUnlockedAfterStop && !playReport.ex.replayedOnStop && playReport.ex.voiceRestored,
      `Ex stop must unlock and restore voice without re-playing: ${JSON.stringify(playReport.ex)}`);
    if (profile.requiredTranslation && playReport.ex.exTransOpenDuringPlay !== null) {
      check(playReport.ex.exTransOpenDuringPlay === true, 'Example translation menu must remain openable during playback');
    }
  }
  check(Boolean(playReport.dr), `Expected at least one enabled Drill listen button (${profile.selectors.drListen})`);
  check(playReport.dr.speakAtMs >= 0 && playReport.dr.speakAtMs <= 50, `Dr speakAtMs=${playReport.dr.speakAtMs}ms`);
  check(playReport.dr.firstPaintMs <= 200, `Dr firstPaintMs=${playReport.dr.firstPaintMs}ms`);
  check(playReport.dr.drPlayingSync && (profile.checks.lesson2 || profile.checks.playbackLocksUi === false || (playReport.dr.drVoiceLocked && playReport.dr.drSettingsLocked && playReport.dr.drClones === 0)),
    `Dr play must lock UI/voice with 0 cloneNode: ${JSON.stringify(playReport.dr)}`);
  check((profile.checks.playbackLocksUi === false || playReport.dr.stillPlayingAfterStale) && playReport.dr.drUnlockedAfterStop && playReport.dr.voiceRestored,
    `Stale callback harmless & Dr stop unlock/voice restore: ${JSON.stringify(playReport.dr)}`);

  const playbackTranslations = {
    'practice0.0.html': 'Questo è un test.',
    'practice7.6.html': 'Vado al grande magazzino.',
    'practice8.1.html': 'Mi piace viaggiare.',
    'practice8.2.html': 'Bevo qualcosa.',
    'practice9.6.html': 'Sono già le otto. Per favore, svegliati.',
    'uebung0.0.html': 'Questo è un test.',
    'uebung1.1.html': 'Vado a Salisburgo in auto.'
  };
  if (Object.hasOwn(playbackTranslations, pageFile)) {
    const expectedItalian = playbackTranslations[pageFile];
    const firstExample = page.locator('.example-box').first();
    const listen = page.locator('.drill-listen-btn').first();
    const control = firstExample.locator('.translation-control').first();
    const trigger = control.locator('.translation-trigger');
    const menu = control.locator('.translation-language-menu');
    const italian = menu.locator('button.translation-language-option[data-language="it"]');
    const tip = control.locator('.tooltip-tip');
    const originalLanguage = await tip.getAttribute('lang');
    const originalText = await tip.textContent();

    await listen.click();
    check(await listen.evaluate(button => button.classList.contains('is-playing')), 'model audio must be playing before choosing a translation');
    const playbackBeforeMenu = await page.evaluateHandle(() => ({
      utterance: window.__mock.lastUtterance,
      cancels: window.__mock.cancels
    }));
    const playbackUnchanged = () => page.evaluate(before => Boolean(before.utterance) &&
      window.__mock.lastUtterance === before.utterance && window.__mock.cancels === before.cancels, playbackBeforeMenu);
    await trigger.click();
    check(await playbackUnchanged(), 'Opening the translation menu must not replace or cancel the active utterance');
    check(await italian.isEnabled(), 'Italian language option must be enabled during playback');
    await italian.click();
    check(await tip.getAttribute('lang') === 'it' && await tip.textContent() === expectedItalian,
      'Example translation must update to Italian during playback');
    check(await listen.evaluate(button => button.classList.contains('is-playing')), 'Language selection must leave model playback running');
    check(await playbackUnchanged(), 'Language selection must not replace or cancel the active utterance');
    await playbackBeforeMenu.dispose();
    check(await menu.evaluate(element => element.hidden), 'language menu must close after selection');
    metrics.playback.translationSelectedDuringPlay = true;

    await listen.click();
    await trigger.click();
    await menu.locator(`button.translation-language-option[data-language="${originalLanguage}"]`).click();
    check(await tip.textContent() === originalText, 'Example translation must return to the original language');
  }

  if (pageFile === 'practice2.3.html') {
    const call = await page.evaluate(() => {
      const button = document.querySelector('.p23-dialogue-audio button');
      const single = document.querySelector('.p23-example-audio button');
      window.__mock.speaks = [];
      button.click();
      for (let i = 0; i < 8; i++) window.__mock.lastUtterance?._emit('end');
      const complete = window.__mock.speaks.length === 8 && !button.disabled;
      button.click();
      const interrupted = window.__mock.lastUtterance;
      button.click();
      single.click();
      const before = window.__mock.speaks.length;
      interrupted?._emit('end');
      const staleIgnored = before === window.__mock.speaks.length && !button.classList.contains('is-playing') && single.classList.contains('is-playing');
      window.__mock.lastUtterance?._emit('end');
      return { complete, staleIgnored };
    });
    check(call.complete && call.staleIgnored, `Full call playback/interruption: ${JSON.stringify(call)}`);
  }

  if (/^practice2\.[23]\.html$/u.test(pageFile)) {
    for (const width of [600, 700, 701, 1440]) {
      await page.setViewportSize({width, height: 1000});
      for (const colorScheme of ['light', 'dark']) {
        await page.emulateMedia({colorScheme});
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const issues = await page.locator('.example-box .lesson2-translated-model').evaluateAll(models => models.flatMap(model => {
          const translation = model.querySelector(':scope > .translation-control');
          const body = model.firstElementChild;
          if (!translation || !body) return ['missing model or translation'];
          const control = translation.getBoundingClientRect();
          const bounds = model.getBoundingClientRect();
          const text = body.getBoundingClientRect();
          const host = model.closest('.p22-conversation-line, .p23-model-answer, .p23-model-intro, .p21-model-line');
          const hostBounds = host?.getBoundingClientRect();
          if (Math.abs(bounds.right - control.right) > 1 || text.right > control.left + 1
              || control.right > innerWidth + 1 || (hostBounds && Math.abs(hostBounds.right - control.right) > 4.5)) {
            return [JSON.stringify({right:control.right, model:bounds.right, host:hostBounds?.right, text:text.right, left:control.left})];
          }
          return [];
        }));
        check(!issues.length, `Example translation at ${width}px/${colorScheme}: ${issues.join(', ')}`);
      }
    }
    await page.setViewportSize({width: 1440, height: 1000});
    await page.emulateMedia({colorScheme: 'light'});
  }

  // =========================================================================
  // 3. Representative recording flows: Valid short STT -> (Empty STT if supported) -> Long wrap STT -> Copy
  // =========================================================================
  let recResult;
  if (profile.recordingMode === 'drill-audio') {
    recResult = await page.evaluate(async ({ isGerman, copyBtnSel, voiceBefore }) => {
      const flush = () => new Promise(resolve => setTimeout(resolve, 0));
      let relayCalls = 0;
      let voiceLockedDuringRec = false;
      let transMenuBlockedDuringRec = null;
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
          if (transMenuBlockedDuringRec === null) {
            transMenuBlockedDuringRec = window.__mock.checkTranslationMenuBlocked(
              document.querySelector('.translation-control:not([hidden])')
            );
          }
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
        const getRecBtn = tr => tr.querySelector('.drill-record-btn') || tr.querySelector('.recording-actions button:nth-child(2)');
        const enabledRows = [...document.querySelectorAll('tr')].filter(tr => {
          const btn = getRecBtn(tr);
          return Boolean(btn && !btn.disabled);
        });
        if (enabledRows.length < 2) throw new Error('Expected at least 2 enabled drill rows, found ' + enabledRows.length);
        const row0 = enabledRows[0];
        const row1 = enabledRows[1];
        row0.dataset.checkPageRole = 'short-and-empty';
        row1.dataset.checkPageRole = 'long-wrap';

        const clearRelay = row => {
          const listen = row.querySelector('.drill-listen-btn') || row.querySelector('.recording-actions button:first-child');
          if (listen?.classList.contains('is-playing')) listen.click();
        };

        // (A) Short 1-line valid STT on row0
        const shortRaw = isGerman ? 'Hallo Welt' : 'テストをします';
        nextScenario = { hasValidStt: true, raw: shortRaw, hasAudio: true, url: 'blob:check-page-short' };
        getRecBtn(row0).click();
        await flush();
        clearRelay(row0);

        const trCtrl = row0.querySelector('.translation-control');
        let transMenuOpened = null;
        let transTipText = '';
        if (trCtrl && !trCtrl.hidden) {
          transTipText = (trCtrl.querySelector('.tooltip-tip')?.textContent || '').trim();
          const trigger = trCtrl.querySelector('.translation-trigger');
          trigger?.click();
          transMenuOpened = !trCtrl.querySelector('.translation-language-menu')?.hidden;
          trigger?.click();
        }
        const voiceAfterRec = document.getElementById('voiceSelect')?.value ?? null;
        const voiceBtnAfterRec = document.getElementById('voiceDropdownBtn') || document.getElementById('voiceSelect');

        const validState = {
          voiceLockedDuringRec,
          voiceRestoredAfterRec: (voiceBefore === null || voiceAfterRec === voiceBefore) && (!voiceBtnAfterRec || !voiceBtnAfterRec.disabled),
          allowEmptyBlob: nextScenario._allowEmptyBlob,
          text: row0.querySelector('.result-text')?.textContent || '',
          hasPlayBtn: Boolean(row0.querySelector('.play-recording-btn')),
          hasTransCtrl: Boolean(trCtrl),
          transVisible: trCtrl ? !trCtrl.hidden : null,
          transMenuOpened,
          transTipText,
          transMenuBlockedDuringRec,
          relayCalls
        };

        // (B) Empty STT re-recording on SAME row0 -> preserves text/play/translation & suppresses relay
        const relayBeforeEmpty = relayCalls;
        nextScenario = { hasValidStt: false, raw: '', hasAudio: false, url: null, hasNonEmptyChunks: true };
        getRecBtn(row0).click();
        await flush();
        const notice = row0.querySelector('.result-sub-row .result-notice') || row0.querySelector('.p81-notice') || row0.querySelector('.p73-notice') || row0.querySelector('.lesson2-recording-notice');
        const rawEmptyText = row0.querySelector('.result-text')?.textContent || '';
        const isP81Notice = Boolean(notice && (notice.classList.contains('p81-notice') || notice.classList.contains('p73-notice') || notice.classList.contains('lesson2-recording-notice')));
        const emptyState = {
          text: (isP81Notice && notice.textContent ? rawEmptyText.replace(notice.textContent, '') : rawEmptyText).trim(),
          hasPlayBtn: Boolean(row0.querySelector('.play-recording-btn')),
          transVisible: trCtrl ? !trCtrl.hidden : null,
          noticeText: notice?.textContent || '',
          noticeFontSize: notice ? getComputedStyle(notice).fontSize : '',
          noticeInlineFontSize: notice ? notice.style.fontSize : '',
          isP81Notice,
          relayDelta: relayCalls - relayBeforeEmpty
        };

        // (C) Long wrapping STT on row1 (includes double spaces for Japanese pre-wrap verification)
        const longRaw = isGerman
          ? 'Ich fahre heute Nachmittag vielleicht mit dem schnellen Zug nach Hamburg oder München zum Bahnhof und komme erst spät am Abend wieder zurück, weil ich noch Freunde treffen und etwas für morgen einkaufen möchte.'
          : 'これは長い音声認識結果の表示テストです。  もう一度同じ文を繰り返して複数行に折り返したときの先頭位置と全幅の回り込みを確認しています。さらに十分な長さを追加して二行目が右端のアクション下まで回り込むことも確認します。';
        nextScenario = { hasValidStt: true, raw: longRaw, hasAudio: true, url: 'blob:check-page-long' };
        getRecBtn(row1).click();
        await flush();
        clearRelay(row1);

        const res1 = row1.querySelector('.result-text');
        const longDom = {
          whiteSpace: res1 ? getComputedStyle(res1).whiteSpace : '',
          renderedText: res1 ? res1.textContent : ''
        };

        // (D) Copy button verification via mocked clipboard
        window.__mock.lastCopiedText = null;
        const copyBtn = document.querySelector(copyBtnSel);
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
    }, { isGerman: pageMeta.isGerman, copyBtnSel: profile.selectors.copyBtn, voiceBefore: selectedVoiceValue });
  } else {
    // legacy-dom recording driver (P8.1 / P8.3): real record button + MockMediaRecorder/MockSpeechRecognition + real stop button
    recResult = await page.evaluate(async ({ copyBtnSel, voiceBefore, legacyRows, isP81, protectsFillers, isP12, isP11, isP71, isP72, isP73 }) => {
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      let relayCalls = 0;
      const origRelay = window.DrillAudio.playRelay;
      window.DrillAudio.playRelay = () => { relayCalls += 1; };

      const autoToggle = document.getElementById('toggleRecordMode');
      const autoLabel = document.querySelector('label.switch:has(#toggleRecordMode)');
      const toggledAutostop = Boolean(autoToggle && autoToggle.checked && autoLabel);
      if (toggledAutostop) autoLabel.click();

      try {
        const getRowBtns = tr => {
          const btns = [...tr.querySelectorAll('.recording-actions button')];
          return {
            listen: btns.find(b => b.textContent.includes('きく')) || null,
            rec: btns.find(b => b.textContent.includes('とる')) || null,
            stop: btns.find(b => b.textContent.includes('⏹')) || null
          };
        };
        const enabledRows = [...document.querySelectorAll(legacyRows || '.p81-card tbody > tr')].filter(tr => {
          const b = getRowBtns(tr);
          return Boolean(b.rec && !b.rec.disabled && b.stop);
        });
        if (enabledRows.length < 2) throw new Error('Expected at least 2 enabled legacy drill rows, found ' + enabledRows.length);
        const row0 = enabledRows[0];
        const row1 = enabledRows[1];
        row0.dataset.checkPageRole = 'short-and-empty';
        row1.dataset.checkPageRole = 'long-wrap';

        let voiceLockedDuringRec = false;
        let transMenuBlockedDuringRec = null;
        let transMenuBlockedDuringPreparation = null;

        async function recordRow(row, transcript, checkLocks) {
          const btns = getRowBtns(row);
          window.__legacyRec.loud = true;
          btns.rec.click();
          if (checkLocks && (legacyRows || isP81)) {
            transMenuBlockedDuringPreparation = window.__mock.checkTranslationMenuBlocked(
              document.querySelector('.example-box .translation-control:not([hidden])')
            );
          }
          for (let i = 0; i < 40 && btns.stop.disabled; i++) await wait(20);
          await wait(360); // >= 3 analyser intervals so s.heard becomes true
          if (checkLocks) {
            const vb = document.getElementById('voiceDropdownBtn') || document.getElementById('voiceSelect');
            if (!vb || vb.disabled) voiceLockedDuringRec = true;
            transMenuBlockedDuringRec = window.__mock.checkTranslationMenuBlocked(
              document.querySelector('.example-box .translation-control:not([hidden])')
            );
          }
          const recObj = window.__legacyRec.recognition;
          if (recObj && typeof recObj.onresult === 'function') {
            recObj.onresult({
              resultIndex: 0,
              results: [{ isFinal: true, 0: { transcript } }]
            });
          }
          btns.stop.click();
          for (let i = 0; i < 50 && (btns.rec.disabled || row.querySelector('.result-text')?.textContent === 'Recording...'); i++) {
            await wait(20);
          }
        }

        // (A) Short 1-line valid STT on row0
        const state = isP73 ? null : isP72 ? practice7State : isP71 ? practice71State : isP11 ? practice1State : isP12 || protectsFillers ? practice2State : null;
        const key = row0.dataset.p73RecordingKey ?? row0.dataset.p72RecordingKey ?? row0.dataset.p71RecordingKey ?? row0.dataset.p11RecordingKey ?? row0.dataset.speakerRecordingKey;
        const savedAnswer = () => isP73 ? window.practice73State.saved.get(key) : state.savedResults[key];
        const savedUrl = () => isP73 ? savedAnswer()?.url : state.audioUrls[key];
        if (isP12 || isP11 || isP71 || isP72 || isP73) {
          await recordRow(row0, 'えーと、', false);
          if (savedAnswer() || savedUrl()) {
            throw new Error('First filler-only recording saved a judgment or audio URL');
          }
        }
        const raw = isP12 || isP11 || isP71 || isP72 || isP73 ? 'えーと、テストをします' : 'テストをします';
        await recordRow(row0, raw, true);
        if (protectsFillers) {
          const saved = savedAnswer();
          const url = savedUrl();
          if ((isP12 || isP11 || isP71 || isP72 || isP73) && saved?.rawTranscript !== raw) throw new Error('The saved transcript lost its leading filler');
          await recordRow(row0, 'えーと、', false);
          if (!saved || !url || savedAnswer() !== saved || savedUrl() !== url) {
            throw new Error('Filler-only re-recording changed the saved answer or recording URL');
          }
        }
        const trCtrl = row0.querySelector('.translation-control');
        let transMenuOpened = null;
        let transTipText = '';
        let playBeforeTrans = null;
        if (trCtrl && !trCtrl.hidden) {
          transTipText = (trCtrl.querySelector('.tooltip-tip')?.textContent || '').trim();
          const trigger = trCtrl.querySelector('.translation-trigger');
          trigger?.click();
          transMenuOpened = !trCtrl.querySelector('.translation-language-menu')?.hidden;
          trigger?.click();
          const actsChildren = [...(row0.querySelector('.stt-result-actions')?.children || [])];
          const playIdx = actsChildren.findIndex(el => el.classList.contains('play-recording-btn'));
          const transIdx = actsChildren.findIndex(el => el.classList.contains('translation-control'));
          playBeforeTrans = legacyRows
            ? Boolean(row0.querySelector('.play-recording-btn')?.compareDocumentPosition(trCtrl) & Node.DOCUMENT_POSITION_FOLLOWING)
            : playIdx >= 0 && transIdx > playIdx;
        }
        const voiceAfterRec = document.getElementById('voiceSelect')?.value ?? null;
        const voiceBtnAfterRec = document.getElementById('voiceDropdownBtn') || document.getElementById('voiceSelect');

        const validState = {
          voiceLockedDuringRec,
          voiceRestoredAfterRec: (voiceBefore === null || voiceAfterRec === voiceBefore) && (!voiceBtnAfterRec || !voiceBtnAfterRec.disabled),
          allowEmptyBlob: null,
          text: row0.querySelector('.result-text')?.textContent || '',
          hasPlayBtn: Boolean(row0.querySelector('.play-recording-btn')),
          hasTransCtrl: Boolean(trCtrl),
          transVisible: trCtrl ? !trCtrl.hidden : null,
          transMenuOpened,
          transTipText,
          playBeforeTrans,
          transMenuBlockedDuringPreparation,
          transMenuBlockedDuringRec,
          relayCalls
        };

        // (C) Long wrapping STT on row1
        const longRaw = 'これは長い音声認識結果の表示テストです。  もう一度同じ文を繰り返して複数行に折り返したときの先頭位置と全幅の回り込みを確認しています。さらに十分な長さを追加して二行目が右端のアクション下まで回り込むことも確認します。';
        await recordRow(row1, longRaw, false);

        const res1 = row1.querySelector('.result-text');
        const longDom = {
          whiteSpace: res1 ? getComputedStyle(res1).whiteSpace : '',
          renderedText: res1 ? res1.textContent : ''
        };

        let p73Playback;
        if (isP73) {
          const mock = window.__mock;
          const stopIcon = button => Boolean(button?.querySelector('svg.fluent-icon-stop[width="24"]:not(.fluent-icon-filled)'));
          const example = document.querySelector('.p73-example button');
          const listen = getRowBtns(row0).listen;
          const recorded = () => row0.querySelector('.play-recording-btn');
          const width = example.getBoundingClientRect().width;
          example.click();
          const examplePlaying = stopIcon(example) && Math.abs(example.getBoundingClientRect().width - width) < 1;
          example.click();
          const exampleStopped = !stopIcon(example);
          listen.click();
          const model = mock.lastUtterance;
          const cancels = mock.cancels;
          document.querySelector(copyBtnSel).click();
          const modelContinued = stopIcon(listen) && mock.lastUtterance === model && mock.cancels === cancels;
          model._emit('end');
          const modelEnded = !stopIcon(listen);
          mock.holdAudio = true;
          recorded().click();
          const recordingPlaying = stopIcon(recorded());
          mock.lastAudio.onerror?.();
          const recordingRecovered = !stopIcon(recorded());

          const autoplay = document.getElementById('togglePlaybackMode');
          const restoreAutoplay = !autoplay.checked;
          if (restoreAutoplay) autoplay.click();
          window.DrillAudio.playRelay = origRelay;
          await recordRow(row0, raw, false);
          const relayModel = stopIcon(listen) && stopIcon(recorded());
          const priorAudio = mock.lastAudio;
          mock.lastUtterance._emit('end');
          const relayAudio = stopIcon(recorded()) && mock.lastAudio !== priorAudio;
          mock.lastAudio.onended?.();
          const relayEnded = !stopIcon(listen) && !stopIcon(recorded());
          mock.holdAudio = false;
          if (restoreAutoplay) autoplay.click();
          p73Playback = {examplePlaying, exampleStopped, modelContinued, modelEnded,
            recordingPlaying, recordingRecovered, relayModel, relayAudio, relayEnded};
        }

        // (D) Copy button verification via mocked clipboard
        window.__mock.lastCopiedText = null;
        const copyBtn = document.querySelector(copyBtnSel);
        let copiedText = null;
        if (copyBtn) {
          copyBtn.click();
          await wait(20);
          copiedText = window.__mock.lastCopiedText;
        }

        return { validState, emptyState: null, longDom, hasCopyBtn: Boolean(copyBtn), copiedText, p73Playback };
      } finally {
        if (toggledAutostop && autoLabel && !autoToggle.checked) autoLabel.click();
        window.DrillAudio.playRelay = origRelay;
      }
    }, { copyBtnSel: profile.selectors.copyBtn, voiceBefore: selectedVoiceValue, legacyRows: profile.selectors.legacyRows, isP81: pageFile === 'practice8.1.html', protectsFillers: /^(?:practice7\.[123]|practice1\.[12]|practice2\.[23])\.html$/u.test(pageFile), isP12: pageFile === 'practice1.2.html', isP11: pageFile === 'practice1.1.html', isP71: pageFile === 'practice7.1.html', isP72: pageFile === 'practice7.2.html', isP73: pageFile === 'practice7.3.html' });
  }

  if (pageFile === 'practice7.3.html' && recResult.p73Playback) {
    for (const [name, passed] of Object.entries(recResult.p73Playback)) check(passed, `P7.3 playback ${name}`);
  }
  if (/^practice7\.[12]\.html$/u.test(pageFile) && profile.recordingMode === 'legacy-dom') {
    const playback = await page.evaluate(isP72 => {
      const row = document.querySelector('[data-check-page-role="short-and-empty"]');
      const key = isP72 ? row.dataset.p72RecordingKey : row.dataset.p71RecordingKey;
      const state = isP72 ? practice7State : practice71State;
      const view = state.views[key];
      const listen = row.querySelector('.recording-actions button') || view?.listenBtn;
      const recorded = () => row.querySelector('.play-recording-btn');
      const example = document.querySelector(isP72 ? '#exPastListen' : '#practice71Example .example-line button');
      const stopIcon = button => Boolean(button.querySelector('svg.fluent-icon-stop[width="24"]:not(.fluent-icon-filled)'));
      const model = () => example.closest("tr")?.lastElementChild.textContent;
      const exampleText = model();
      const size = example.getBoundingClientRect();
      const cueLabel = () => document.querySelector(isP72 ? '#practice7Drill2Panel .info-panel-desc' :
        '.p71-stage-panel .info-panel-desc')?.textContent;
      const englishCueLabel = cueLabel();
      example.click();
      const modelUtt = window.__mock.lastUtterance;
      const activeSize = example.getBoundingClientRect();
      const examplePlaying = stopIcon(example) && model() === exampleText && cueLabel() === englishCueLabel;
      const exampleSizeStable = Math.abs(activeSize.width - size.width) < 1 && Math.abs(activeSize.height - size.height) < 1;
      example.click();
      const exampleStopped = !stopIcon(example);
      listen.click();
      modelUtt._emit('end');
      const beforeCopy = [window.__mock.lastUtterance, window.__mock.cancels];
      const copyBtnEl = document.querySelector(isP72 ? '.p72-copy-button:not(:disabled)' : '.p71-copy-button:not(:disabled)');
      copyBtnEl?.click();
      const modelPlaying = stopIcon(listen) && window.__mock.lastUtterance === beforeCopy[0]
        && window.__mock.cancels === beforeCopy[1];
      window.__mock.lastUtterance._emit('end');
      const modelEnded = !stopIcon(listen);
      window.__mock.holdAudio = true;
      const recPlayBtn = recorded();
      let recordedPlaying = true;
      let recordedRecovered = true;
      if (recPlayBtn) {
        recPlayBtn.click();
        recordedPlaying = stopIcon(recPlayBtn);
        window.__mock.lastAudio.onerror?.();
        recordedRecovered = !stopIcon(recPlayBtn);
      }
      const saved = state.savedResults[key];
      const prior = isAutoPlay;
      isAutoPlay = true;
      processResult(saved.rawTranscript, saved.expectedText, () => saved.modelText,
        view.resultSpan, view.correctionBox, view.corrListenBtn, view.corrTextSpan,
        () => state.audioUrls[key], 0.75, key);
      const relayModel = stopIcon(listen) && stopIcon(recorded());
      window.__mock.lastUtterance._emit('end');
      const relayRecording = stopIcon(recorded()) && !!window.__mock.lastAudio;
      window.__mock.lastAudio.onended?.();
      const relayEnded = !stopIcon(listen) && !stopIcon(recorded());
      isAutoPlay = prior;
      window.__mock.holdAudio = false;
      return {examplePlaying, exampleSizeStable, exampleStopped, modelPlaying, modelEnded, recordedPlaying, recordedRecovered,
        relayModel, relayRecording, relayEnded};
    }, pageFile === 'practice7.2.html');
    for (const [name, passed] of Object.entries(playback)) check(passed, `Practice 7 playback ${name}`);
  }
  if (pageFile === 'practice1.2.html' && profile.recordingMode === 'legacy-dom') {
    const playback = await page.evaluate(() => {
      const row = document.querySelector('[data-check-page-role="short-and-empty"]');
      const key = row.dataset.speakerRecordingKey;
      const view = practice2State.views[key];
      const listen = view.listenBtn;
      const recorded = () => view.resultSpan.querySelector('.play-recording-btn');
      const example = document.querySelector('.example-box button[data-audio-role="listen"]');
      const stopIcon = button => Boolean(button.querySelector('svg.fluent-icon-stop[width="24"]:not(.fluent-icon-filled)'));
      const exampleText = example.parentElement.lastElementChild.textContent;
      const size = example.getBoundingClientRect();
      const englishCueLabel = document.querySelector("#drill3Container .drill-cue-description").textContent;
      example.click();
      const modelUtt = window.__mock.lastUtterance;
      const activeSize = example.getBoundingClientRect();
      const examplePlaying = stopIcon(example) && example.parentElement.lastElementChild.textContent === exampleText
        && document.querySelector("#drill3Container .drill-cue-description").textContent === englishCueLabel;
      const exampleSizeStable = Math.abs(activeSize.width - size.width) < 1 && Math.abs(activeSize.height - size.height) < 1;
      example.click();
      const exampleStopped = !stopIcon(example);
      listen.click();
      modelUtt._emit('end');
      const beforeCopy = [window.__mock.lastUtterance, window.__mock.cancels];
      document.querySelector('.p12-copy-button:not(:disabled)').click();
      const modelPlaying = stopIcon(listen) && window.__mock.lastUtterance === beforeCopy[0]
        && window.__mock.cancels === beforeCopy[1];
      window.__mock.lastUtterance._emit('end');
      const modelEnded = !stopIcon(listen);
      window.__mock.holdAudio = true;
      recorded().click();
      const recordedPlaying = stopIcon(recorded());
      window.__mock.lastAudio.onerror?.();
      const recordedRecovered = !stopIcon(recorded());
      const saved = practice2State.savedResults[key];
      const prior = isAutoPlay;
      isAutoPlay = true;
      processResult(saved.rawTranscript, saved.expectedText, () => saved.modelText,
        view.resultSpan, view.correctionBox, view.corrListenBtn, view.corrTextSpan,
        () => practice2State.audioUrls[key], 0.75, key);
      const relayModel = stopIcon(listen) && stopIcon(recorded());
      window.__mock.lastUtterance._emit('end');
      const relayRecording = stopIcon(recorded()) && !!window.__mock.lastAudio;
      window.__mock.lastAudio.onended?.();
      const relayEnded = !stopIcon(listen) && !stopIcon(recorded());
      isAutoPlay = prior;
      window.__mock.holdAudio = false;
      return {examplePlaying, exampleSizeStable, exampleStopped, modelPlaying, modelEnded, recordedPlaying, recordedRecovered,
        relayModel, relayRecording, relayEnded};
    });
    for (const [name, passed] of Object.entries(playback)) check(passed, `P1.2 ${name}`);
  }

  if (/^practice2\.[123]\.html$/u.test(pageFile)) {
    const playback = await page.evaluate(exListen => {
      const mock = window.__mock;
      const row = document.querySelector('[data-check-page-role="short-and-empty"]');
      const key = row.dataset.speakerRecordingKey;
      const view = practice2State.views[key];
      const listen = view.listenBtn;
      const recorded = () => view.resultSpan.querySelector('.play-recording-btn');
      const control = view.translation;
      const example = document.querySelector(exListen);
      const exampleControl = example.closest('.p21-which-model-line, .p22-conversation-line, .p21-model-line').querySelector('.translation-control');
      const speakers = () => [...document.querySelectorAll('.is-speaking')];
      const stopIcon = button => Boolean(button?.querySelector('svg.fluent-icon-stop[width="24"]:not(.fluent-icon-filled)'));
      const inspect = (button, translation) => {
        const {trigger,menu} = translation;
        const before = [mock.cancels,mock.speechPauses,mock.audioPauses,mock.lastUtterance,mock.lastAudio];
        const activeSpeakers = speakers();
        const unchanged = () => [mock.cancels,mock.speechPauses,mock.audioPauses,mock.lastUtterance,mock.lastAudio]
          .every((value,index)=>value===before[index]) &&
          speakers().every((value,index)=>value===activeSpeakers[index]) &&
          speakers().length === activeSpeakers.length;
        const prior = translation.querySelector('.tooltip-tip').textContent;
        trigger.click();
        const open = !menu.hidden && unchanged();
        menu.querySelector('[data-language="it"]').click();
        const selected = unchanged() && translation.querySelector('.tooltip-tip').lang==='it' &&
          translation.querySelector('.tooltip-tip').textContent!==prior;
        trigger.click();
        menu.querySelector('[data-language="en"]').click();
        return open && selected && unchanged() && stopIcon(button);
      };

      const dimensions = button => {
        const {width,height} = button.getBoundingClientRect();
        return [width,height];
      };
      const dimensionsMatch = (button,before) => dimensions(button).every((size,index)=>Math.abs(size-before[index])<1);
      mock.holdAudio = true;
      const exampleSize = dimensions(example);
      example.click();
      const originalUtterance = mock.lastUtterance;
      const exampleOK = inspect(example,exampleControl);
      const exampleSameSize = dimensionsMatch(example,exampleSize);
      const examplePlayingSize = dimensions(example);
      example.click();
      const exampleRestored = !stopIcon(example) && !speakers().length;
      const modelSize = dimensions(listen);
      listen.click();
      originalUtterance._emit('end');
      const modelOK = inspect(listen,control) && speakers().length > 0 && dimensionsMatch(listen,modelSize);
      mock.lastUtterance._emit('end');
      const modelRestored = !stopIcon(listen) && !speakers().length;
      const recordedSize = dimensions(recorded());
      recorded().click();
      const savedOK = inspect(recorded(),control) && dimensionsMatch(recorded(),recordedSize);
      const oldAudioEnd = mock.lastAudio.onended;
      recorded().click();
      const savedRestored = !stopIcon(recorded()) && !speakers().length;

      const priorAuto = isAutoPlay;
      const priorResult = practice2State.savedResults[key];
      isAutoPlay = true;
      processResult(priorResult.rawTranscript,priorResult.expectedText,()=>priorResult.modelText,
        view.resultSpan,view.correctionBox,view.corrListenBtn,view.corrTextSpan,
        ()=>practice2State.audioUrls[key],0.75,key);
      oldAudioEnd?.();
      const relayModelOK = inspect(listen,control);
      mock.lastUtterance._emit('end');
      const relayRecordingOK = inspect(recorded(),control);
      mock.lastAudio.onended?.();
      const relayRestored = !stopIcon(listen) && !stopIcon(recorded()) && !speakers().length;
      isAutoPlay = priorAuto;
      mock.holdAudio = false;
      return {exampleOK,exampleSameSize,exampleSize,examplePlayingSize,exampleRestored,modelOK,modelRestored,savedOK,savedRestored,relayModelOK,relayRecordingOK,relayRestored,remainingSpeakers:speakers().map(element=>element.className),remainingStops:[stopIcon(listen),stopIcon(recorded())]};
    }, profile.selectors.exListen);
    for (const [name, result] of Object.entries(playback)) {
      if (typeof result === 'boolean') check(result, `Lesson 2 translation and playback ${name}: ${JSON.stringify(playback)}`);
    }
    metrics.p21Playback = playback;
  }

  if (profile.checks.playbackLocksUi !== false) {
    check(recResult.validState.voiceLockedDuringRec, 'Voice button must be locked during recording');
  }
  check(recResult.validState.voiceRestoredAfterRec, 'Voice selection/enabled state must be restored after recording');
  const menuChecks = !profile.requiredTranslation ? [] : [['active recording', recResult.validState.transMenuBlockedDuringRec]];
  if (profile.checks.translationDuringPreparation !== false && profile.checks.lesson2 && profile.requiredTranslation) {
    menuChecks.push(['recording preparation', recResult.validState.transMenuBlockedDuringPreparation]);
  }
  for (const [state, results] of menuChecks) {
    check(results !== null && results !== undefined, `Translation trigger or menu missing during ${state}`);
    const failures = ['initiallyClosed', 'click', 'Enter', 'Space'].filter(input => results[input] !== true);
    check(failures.length === 0, `Translation menu must stay closed during ${state}. Failed: ${failures.join(', ')}. Results: ${JSON.stringify(results)}`);
  }
  if (profile.checks.emptySttPreservation) {
    check(recResult.validState.allowEmptyBlob !== true, 'shouldCreateBlob must return false for empty STT');
  }
  check(recResult.validState.text.trim().length > 0 && recResult.validState.hasPlayBtn,
    `Valid STT must render text and play button: ${JSON.stringify(recResult.validState)}`);
  if (profile.checks.autoCompareRelay !== false) check(recResult.validState.relayCalls >= 1, `Expected Auto-Compare relay call on valid STT, got ${recResult.validState.relayCalls}`);
  if (profile.requiredTranslation?.drillRequired) {
    check(recResult.validState.hasTransCtrl === true, 'Required Drill translation control missing on recorded row');
    check(recResult.validState.transVisible === true, 'Translation button must become visible after recording');
    check(recResult.validState.transMenuOpened === true, 'Translation menu must open on click');
    check(recResult.validState.transTipText.length > 0, 'Drill translation tooltip must be non-empty');
    if (recResult.validState.playBeforeTrans !== null && recResult.validState.playBeforeTrans !== undefined) {
      check(recResult.validState.playBeforeTrans === true, 'Play recording button must precede translation button in .stt-result-actions');
    }
  } else if (recResult.validState.hasTransCtrl) {
    check(recResult.validState.transVisible === true, 'Translation button must become visible after recording');
    check(recResult.validState.transMenuOpened === true, 'Translation menu must open on click');
  }

  if (profile.checks.emptySttPreservation && recResult.emptyState) {
    const savedVisibleText = String(recResult.validState.text || '').trim();
    check((recResult.emptyState.text === savedVisibleText || (profile.checks.lesson2 && recResult.emptyState.text.includes(savedVisibleText))) && recResult.emptyState.hasPlayBtn,
      `Empty STT must preserve existing answer/play button: ${JSON.stringify({ saved: savedVisibleText, afterEmpty: recResult.emptyState })}`);
    if (recResult.validState.hasTransCtrl) {
      check(recResult.emptyState.transVisible === true, 'Empty STT must preserve translation button visibility');
    }
    if (!profile.checks.lesson2) {
      check(recResult.emptyState.noticeText.includes('No transcription available.') && (recResult.emptyState.isP81Notice || recResult.emptyState.noticeFontSize === '18.2px') && recResult.emptyState.noticeInlineFontSize === '',
        `Notice must be CSS 18.2px with no inline fontSize: ${JSON.stringify(recResult.emptyState)}`);
    }
    check(recResult.emptyState.relayDelta === 0, `Empty STT must suppress Auto-Compare relay: ${JSON.stringify(recResult.emptyState)}`);
  }

  if (!pageMeta.isGerman && !profile.checks.lesson2) {
    check(recResult.longDom.whiteSpace === 'pre-wrap', `Japanese page must use white-space: pre-wrap, got ${recResult.longDom.whiteSpace}`);
    check(recResult.longDom.renderedText.includes('  '), 'Japanese page must preserve consecutive spaces');
  }
  if (profile.checks.lesson2 && profile.recordingMode === 'legacy-dom') check(recResult.hasCopyBtn, 'Expected enabled Copy after recording');
  if (recResult.hasCopyBtn) {
    check(typeof recResult.copiedText === 'string' && recResult.copiedText.trim().length > 0, 'Copy button must copy non-empty text');
    check(!recResult.copiedText.includes('undefined'), `Copy text must not contain undefined:\n${recResult.copiedText}`);
    if (recResult.validState.transTipText) {
      check(!recResult.copiedText.includes(recResult.validState.transTipText),
        `Copy text must not leak translation text "${recResult.validState.transTipText}":\n${recResult.copiedText}`);
    }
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

      const meas = await page.evaluate(lesson2 => {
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

        const longTranslation=longActs?.querySelector('.translation-control:not([hidden])');
        const translationRightGap=longTranslation&&longMain
          ? Math.abs(longTranslation.getBoundingClientRect().right-longMain.getBoundingClientRect().right) : null;
        const wrappedInfo = {
          lineCount: lines.length,
          translationRightGap,
          line1Left: +line1StartLeft.toFixed(1),
          mainLeft: longMain ? +longMain.getBoundingClientRect().left.toFixed(1) : -1,
          line1OffsetFromMain: longMain ? +(line1StartLeft - longMain.getBoundingClientRect().left).toFixed(1) : -1,
          otherLeftDiffs: lines.slice(1).map(l => +(l.left - line1StartLeft).toFixed(1)),
          overlapsActions,
          line2UsesUnderFloat: lines.length >= 2 && actsRect && actsRect.width > 0 ? lines[1].right > actsRect.left : null,
          mainFullWidthGap: longWrap && longMain ? +Math.abs(longWrap.getBoundingClientRect().width - longMain.getBoundingClientRect().width).toFixed(1) : -1
        };

        // Example model text vs .translation-control intersection check (Range.getClientRects)
        const exIntersections = [];
        const nonTextIntersections = [];
        const selector = lesson2
          ? '.example-box .translation-control, .recording-result > .translation-control'
          : '.example-box .translation-control';
        for (const trCtrl of document.querySelectorAll(selector)) {
          if (trCtrl.hidden) continue;
          const trRect = trCtrl.getBoundingClientRect();
          if (trRect.width < 1 || trRect.height < 1) continue;
          const modelHost = trCtrl.parentElement;
          if (!modelHost) continue;
          if (lesson2) {
            const modelLine = trCtrl.closest('.p21-model-line, .p21-which-model-line, .p22-conversation-line, .recording-result');
            for (const control of modelLine?.querySelectorAll('button, .translation-control') || []) {
              if (control === trCtrl || control.closest('.translation-language-menu')) continue;
              const rect = control.getBoundingClientRect();
              if (rect.width > 1 && rect.height > 1 && rect.top < trRect.bottom - 1 &&
                rect.bottom > trRect.top + 1 && rect.right > trRect.left + 1 && rect.left < trRect.right - 1) {
                nonTextIntersections.push(control.className);
              }
            }
          }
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

        return { overflow, nyRightGap, shortRightGap, subRowClearsActions, wrappedInfo, exIntersections, nonTextIntersections };
      }, Boolean(profile.checks.lesson2));

      check(meas.overflow <= 0, `${scheme}/${width}px overflow=${meas.overflow}`);
      check(meas.exIntersections.length === 0, `${scheme}/${width}px Example text intersected .translation-control: ${JSON.stringify(meas.exIntersections)}`);
      if(pageFile==='practice7.6.html'&&width<=800){
        check(meas.wrappedInfo.lineCount>=2&&meas.wrappedInfo.translationRightGap!==null&&meas.wrappedInfo.translationRightGap<1,
          `P7.6 ${scheme}/${width}px long STT translation aligns right: ${meas.wrappedInfo.translationRightGap}`);
      }
      if (profile.checks.lesson2) {
        check(meas.nonTextIntersections.length === 0, `${scheme}/${width}px Translation overlapped controls: ${JSON.stringify(meas.nonTextIntersections)}`);
        check(pageFile === 'practice1.1.html' || meas.wrappedInfo.lineCount >= 2, `${scheme}/${width}px long recording result must wrap`);
      } else {
        if (meas.nyRightGap !== null) {
          check(meas.nyRightGap >= 0 && meas.nyRightGap <= 2, `${scheme}/${width}px .not-recorded-yet rightGap=${meas.nyRightGap}`);
        }
        check(meas.shortRightGap >= 0 && meas.shortRightGap <= 2, `${scheme}/${width}px 1-line STT rightGap=${meas.shortRightGap}`);
        check(meas.subRowClearsActions, `${scheme}/${width}px empty STT sub-row overlapped .stt-result-actions`);

        check(meas.wrappedInfo.lineCount >= 2, `${scheme}/${width}px expected long STT to wrap >= 2 lines: ${JSON.stringify(meas.wrappedInfo)}`);
        check(!meas.wrappedInfo.overlapsActions, `${scheme}/${width}px wrapped STT overlapped .stt-result-actions`);
        check(meas.wrappedInfo.mainFullWidthGap <= 2, `${scheme}/${width}px wrapped .result-main-row width gap=${meas.wrappedInfo.mainFullWidthGap}px`);
        // P8.2's retry label has its own 8px inset; P0.0's mismatch lead chunk
        // creates the same measured start anchor through its page-specific markup.
        // These are explicit page expectations, not a blanket P8.2 baseline.
        const expectedLeadOffset = ['practice0.0.html', 'practice8.2.html'].includes(pageFile) ? 8 : 0;
        const expectedContinuationOffset = ['practice0.0.html', 'practice8.2.html'].includes(pageFile) ? -8 : 0;
        check(Math.abs(meas.wrappedInfo.line1OffsetFromMain - expectedLeadOffset) <= 2.5,
          `${scheme}/${width}px signed line 1 offset from mainRow.left=${meas.wrappedInfo.line1OffsetFromMain}px expected=${expectedLeadOffset}px (${JSON.stringify(meas.wrappedInfo)})`);
        for (const [li, diff] of meas.wrappedInfo.otherLeftDiffs.entries()) {
          check(Math.abs(diff - expectedContinuationOffset) <= 2.5,
            `${scheme}/${width}px signed wrapped line[${li + 2}] offset=${diff}px expected=${expectedContinuationOffset}px (${JSON.stringify(meas.wrappedInfo)})`);
        }
        if (meas.wrappedInfo.line2UsesUnderFloat !== null) {
          check(meas.wrappedInfo.line2UsesUnderFloat === true, `${scheme}/${width}px line 2 must flow under .stt-result-actions (${JSON.stringify(meas.wrappedInfo)})`);
        }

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

  if (pageFile === 'practice7.6.html') {
    const beyondWords = ['さんぽする','きっさてん','えいがかん','プール','スキー','カメラ',
      'はたらく','ほいくえん','むかえる','きんじょ','あやまる','ひっこし','おととい','くうこう','おちゃする',
      'どうりょう','さがす','じょうし','けさ','とる'];
    const checkBeyond = async script => {
      const words = await page.locator('.unlearned-vocab-group .unlearned-list li code').allTextContents();
      const kanji = await page.locator('.unlearned-kanji-group li').allTextContents();
      const kanjiMeta = await page.locator('.unlearned-kanji-group li').evaluateAll(items=>items.map(li=>{
        const phrase=li.querySelector('.unlearned-kanji-phrase');
        const codes=[...li.querySelectorAll('code')];
        return {hasPhrase:!!phrase, nowrap:phrase?getComputedStyle(phrase).whiteSpace==='nowrap':false,
          codeCount:codes.length, colored:codes.every(c=>getComputedStyle(c).color!==getComputedStyle(li).color&&getComputedStyle(c).fontWeight==='700')};
      }));
      check(words.join('|') === beyondWords.join('|'), `P7.6 ${script} Beyond Words list all 20 approved spellings`);
      const entries = await page.locator('.unlearned-vocab-group .unlearned-list li').allTextContents();
      for (const [word,tag] of [['おととい','L19'],['くうこう','L20'],['むかえる','Genki外'],['とる','L11']]) {
        check(entries.some(entry=>entry.startsWith(word+'【'+tag+'】')), `P7.6 ${script} Beyond ${word} uses ${tag}`);
      }
      check(kanji.join('|') === '【L8】何（なに）|【L9】来る（くる）', `P7.6 ${script} Beyond Kanji lists only 何 and 来`);
      check(kanjiMeta.every(m=>m.hasPhrase&&m.nowrap&&m.codeCount===2&&m.colored),
        `P7.6 ${script} Beyond Kanji uses unlearned-kanji-phrase and code styling: ${JSON.stringify(kanjiMeta)}`);
    };
    await checkBeyond('Kanji');
    const structure = await page.evaluate(() => {
      const start = document.querySelector('#drill1');
      const second = document.querySelector('#drill2');
      const rows = drill => [...drill.querySelectorAll('.drill-row')].map(card => [...card.querySelectorAll('tr[data-row]')].map(row => row.dataset.row.at(-1)).join(''));
      const highlight = id => document.querySelector(`[data-example="${id}"] .grammar-highlight`)?.textContent;
      return {
        rows: [rows(start),rows(second)],
        drillCounts: [3,4].map(n=>document.querySelectorAll(`#drill${n} .drill-row`).length),
        examples: document.querySelectorAll('[data-example]').length,
        highlights: ['d3-q','d3-ex','d4-ex'].map(highlight),
        numbers: [1,2,3,4].map(n=>[...document.querySelectorAll(`#drill${n} .drill-number-cell`)].map(cell=>cell.textContent)),
        qaPairs: [...document.querySelectorAll('#drill3 .drill-row')].map(card=>
          [...card.querySelectorAll('.p81-kind [role="img"]')].map(kind=>kind.getAttribute('aria-label')).join('/')),
        drill3Instruction: document.querySelector('#drill3 .info-panel-desc').textContent,
        drillLabels: document.querySelectorAll(':is(#drill1,#drill2) .drill-row .example-label-title').length,
        panels: [1,2,3,4].map(n=>{
          const panel=document.querySelector(`#drill${n} > .info-panel`);
          return Boolean(panel.querySelector('.info-panel-title')?.textContent.trim() &&
            panel.querySelector('.info-panel-desc .p82-lightbulb-icon') && !panel.querySelector('.translation-control'));
        }),
        deleted: document.querySelector('[data-example="d2-ex-3"] .p00-model-text del')?.textContent,
        lexicon: document.querySelector('.unlearned-vocab-group').textContent,
        copyButtons: document.querySelectorAll('.p82-copy-button').length
      };
    });
    check(JSON.stringify(structure.rows) === JSON.stringify([Array(5).fill('123'),Array(4).fill('123')]), 'P7.6 D1 and D2 card steps');
    check(structure.drillCounts.join() === '4,8' && structure.examples === 9, 'P7.6 D3 and D4 counts');
    check(structure.highlights.join() === 'しに,会いに,むかえに' && structure.deleted === 'ます', 'P7.6 Example highlight scope');
    check(structure.lexicon.includes('nursery school') && !structure.lexicon.includes('きのうの夜') && structure.copyButtons === 4, 'P7.6 vocabulary and Copy controls');
    check(structure.numbers.map(numbers=>numbers.join()).join('|') === '1.,2.,3.,4.,5.|1.,2.,3.,4.|1.,2.,3.,4.|1.,2.,3.,4.,5.,6.,7.,8.' &&
      structure.drillLabels===0,'P7.6 D1–4 cards have one number each and D1/2 omit step labels');
    check(structure.qaPairs.join() === Array(4).fill('Question/Answer').join(),'P7.6 D3 contains four ordered Q/A cards');
    check(structure.drill3Instruction === 'Practice asking and answering the purpose why someone came to Japan in the past tense using the cues.',
      'P7.6 D3 instruction describes asking and answering the purpose');
    for(const [id,word,old] of [
      ['d1-1-2','りょこう','りょ行'],['d1-1-3','りょこう','りょ行'],
      ['d4-4','せんしゅうまつ','先しゅうまつ'],['d4-5','せんしゅう','先しゅう']
    ]){
      const cues=await page.locator(`[data-row="${id}"] .target-word`).allTextContents();
      check(cues.includes(word)&&!cues.includes(old),`P7.6 ${id} kana cue: ${word}`);
    }
    const newDrill = page.locator('#drill4 .drill-row').nth(6);
    check(await newDrill.locator('tr[data-row]').getAttribute('data-row') === 'd4-8',
      'P7.6 displays the new airport exercise as number 7');
    check(await page.locator('#drill4 .drill-row').nth(7).locator('tr[data-row]').getAttribute('data-row') === 'd4-7',
      'P7.6 keeps the smartphone row and its saved key as number 8');
    check((await newDrill.locator('.drill-cue-cell .target-word').allTextContents()).join('/') === 'おととい/くうこう/あに/むかえる/行く',
      'P7.6 airport exercise Japanese cues');
    check((await page.locator('[data-row="d4-2"] .drill-cue-cell .target-word').allTextContents()).includes('あね'),
      'P7.6 D4-2 uses あね');
    const d15=await page.locator('[data-row^="d1-5-"] .p81-cue-words .target-word').allTextContents();
    check(d15.join('/')==='いもうと/まち/行く/いもうと/ごはん/行く/いもうと/まち/ごはん/行く',
      'P7.6 D1-5 cues include the younger sister in all three steps');
    const activityCues=await page.locator('[data-row^="d2-"][data-step="2"] .p81-cue-words').evaluateAll(cells=>
      cells.map(cell=>cell.querySelector('.target-word').textContent));
    check(activityCues.join()==='きっさてん,えいがかん,プール,としょかん','P7.6 D2 Step 2 cues start with the activity place');
    const exampleModels=await page.locator('[data-example] .p00-model-text').evaluateAll(es=>es.map(e=>{const c=e.cloneNode(true);c.querySelectorAll('.tooltip-tip').forEach(t=>t.remove());return c.textContent;}));
    check(exampleModels.join('|')==='デパートに行きます。|かいものに行きます。|デパートに、かいものに行きます。|ラーメンやに行きます。|ひるごはんを食べます。|ラーメンやに、ひるごはんを 食べますに 行きます。|何をしに、日本に来ましたか。|かぞくに、会いに来ました。|お父さんが、ほいくえんに、こどもをむかえに来ました。',
      'P7.6 Examples use approved kana in Kanji mode and omit the Ex 2 transformation lead-in');
    check(structure.panels.every(Boolean), 'P7.6 all four instruction panels have a title and lightbulb and omit translation controls');
    const previousViewport=page.viewportSize();
    for(const width of [600,800,1440]){
      await page.setViewportSize({width,height:previousViewport.height});
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      const geometry=await page.evaluate(()=>{
        const exampleGroups=[1,2].map(number=>[...document.querySelectorAll(`#drill${number} [data-example]`)]);
        const rect=(root,selector)=>root.querySelector(selector).getBoundingClientRect();
        const aligned=values=>Math.max(...values)-Math.min(...values)<1;
        const headings=exampleGroups.map(group=>group.map(row=>row.querySelector('.p76-example-heading')?.textContent??''));
        const arrows=exampleGroups.every(group=>aligned(group.map(row=>rect(row,'.p81-arrow').left))&&
          group.every(row=>rect(row,'.p81-example-cue').right<=rect(row,'.p81-arrow').left+1&&
            rect(row,'.p81-arrow').right<=rect(row,'.ex-audio-btn').left+1));
        const cueStarts=exampleGroups.every(group=>{
          const box=group[0].parentElement;
          const left=box.getBoundingClientRect().left+
            parseFloat(getComputedStyle(box).borderLeftWidth)+parseFloat(getComputedStyle(box).paddingLeft);
          return group.every(row=>Math.abs(rect(row,'.p81-example-cue .target-word').left-left)<1);
        });
        const cueFits=exampleGroups.flat().every(row=>{
          const cue=rect(row,'.p81-example-cue');
          return [...row.querySelectorAll('.p81-example-cue .target-word')].every(word=>{
            const box=word.getBoundingClientRect();
            return box.left>=cue.left-1&&box.right<=cue.right+1;
          });
        });
        const spacing=exampleGroups[0].map(row=>{
          const cue=row.querySelector('.p76-step-cue');
          const [leading,tail]=cue.children;
          const word=leading.querySelectorAll('.target-word');
          const wordRange=document.createRange();
          wordRange.selectNodeContents(word[word.length-1]);
          const slashRange=document.createRange();
          slashRange.setStart(tail.firstChild,0);
          slashRange.setEnd(tail.firstChild,1);
          const spaceRange=document.createRange();
          spaceRange.selectNodeContents(leading.nextSibling);
          const lastWord=[...wordRange.getClientRects()].at(-1);
          const slash=slashRange.getClientRects()[0];
          const space=spaceRange.getBoundingClientRect();
          return {separator:leading.nextSibling.textContent,space:space.width,gap:slash.left-lastWord.right,
            wrapped:slash.top>=lastWord.bottom-1,
            contained:[lastWord,slash].every(box=>box.left>=cue.getBoundingClientRect().left-1&&box.right<=cue.getBoundingClientRect().right+1)};
        });
        const headingColor=exampleGroups.flat().flatMap(row=>[...row.querySelectorAll('.p76-example-heading')])
          .filter(label=>label.textContent).every(label=>{const style=getComputedStyle(label);
            return style.fontWeight==='700'&&style.borderRadius==='8px'&&style.paddingTop==='6px'&&style.paddingLeft==='10px'&&
              style.borderTopWidth==='1px'&&style.backgroundColor!=='rgba(0, 0, 0, 0)'&&style.fontFamily.includes('Lato')&&
              !label.classList.contains('grammar-highlight');});
        const modelTop=[...document.querySelectorAll('[data-example] .p81-model')].every(model=>
          Math.abs(rect(model,'.translation-control').top-rect(model,'.p00-model-text').top)<1&&
          rect(model,'.p00-model-text').right<=rect(model,'.translation-control').left+1);
        const drills=[1,2,3,4].map(number=>{
          const tables=[...document.querySelectorAll(`#drill${number} table.recording-table`)];
          return tables.every(table=>{
            const outer=table.closest('.drill-row').getBoundingClientRect();
            let lastBottom=outer.top;
            return [...table.querySelectorAll('tr[data-row]')].every(row=>{
              const cue=rect(row,'.drill-cue-cell'), controls=rect(row,'.p81-controls');
              const actions=rect(row,'.recording-actions'), result=rect(row,'.recording-result');
              const top=Math.min(cue.top,controls.top), bottom=Math.max(cue.bottom,controls.bottom);
              const fits=[cue,controls,actions,result].every(box=>box.left>=outer.left-1&&box.right<=outer.right+1&&box.width>0);
              const ordered=top>=lastBottom-1;
              lastBottom=bottom;
              const separated=table.dataset.contentLayout==='stacked'?cue.bottom<=controls.top+1:
                cue.right<=controls.left+1&&Math.abs(cue.top-controls.top)<6;
              return fits&&ordered&&separated;
            });
          });
        });
        const labels=exampleGroups.flat().filter(row=>row.querySelector('.p76-example-heading')).map(row=>{
          const model=row.querySelector('.p81-model');
          const label=model.querySelector('.p76-example-heading');
          const control=model.querySelector('.translation-control');
          const labelBox=label.getBoundingClientRect(), controlBox=control.getBoundingClientRect();
          return { adjacent:label.nextElementSibling===control,
            gap:controlBox.left-labelBox.right,
            expectedGap:parseFloat(getComputedStyle(model).columnGap),
            edge:model.getBoundingClientRect().right-controlBox.right,
            bodyGap:labelBox.left-rect(model,'.p00-model-text').right };
        });
        const coordinates=exampleGroups.map(group=>group.map(row=>({
          cueX:rect(row,'.p81-example-cue .target-word').left,
          arrowX:rect(row,'.p81-arrow').left,
          modelBelow:row.hasAttribute('data-model-below')
        })));
        return {headings,arrows,cueStarts,cueFits,spacing,modelTop,drills,labels,headingColor,coordinates};
      });
      check(JSON.stringify(geometry.headings)===JSON.stringify([['に-Destination','に-Purpose',''],['に-Destination','Verb-stem','Verb-stem＋に']]),
        `P7.6 Ex 1/2 headings at ${width}px`);
      check(geometry.headingColor, `P7.6 Ex 1/2 whole headings use the grammar highlight at ${width}px`);
      check(geometry.arrows&&geometry.cueStarts&&geometry.cueFits,`P7.6 Ex 1/2 left-aligned cues and arrow columns at ${width}px: ${JSON.stringify(geometry)}`);
      check(geometry.spacing.every(({separator,space,gap,wrapped,contained})=>separator===' '&&contained&&
        (wrapped||(space>0&&Math.abs(gap-space)<1))), `P7.6 Ex 1 uses one space or a clean wrap at ${width}px: ${JSON.stringify(geometry.spacing)}`);
      check(geometry.modelTop,`P7.6 Ex translation controls align to the first model line at ${width}px`);
      check(geometry.drills.every(Boolean),`P7.6 Dr 1–4 row geometry at ${width}px: ${geometry.drills}`);
      check(geometry.labels.length===5&&geometry.labels.every(({adjacent,gap,expectedGap,edge,bodyGap})=>
        adjacent&&Math.abs(gap-expectedGap)<1&&Math.abs(edge)<1&&bodyGap>=-1),
        `P7.6 Ex labels sit immediately left of the right-aligned translation controls at ${width}px: ${JSON.stringify(geometry.labels)}`);
      metrics.layout[`p76Examples${width}`]=geometry.coordinates;
    }
    const stepFit = {};
    for (const script of ['kanji','hiragana']) for (const hint of ['hover','paren']) {
      await page.locator(`#scriptModeControl [data-value="${script}"]`).click();
      await page.locator(`#hintModeControl [data-value="${hint}"]`).click();
      for (const width of [600,800,1440]) {
        await page.setViewportSize({width,height:previousViewport.height});
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        const fit = await page.evaluate(() => {
          const box = element=>element.getBoundingClientRect();
          const aligned = xs=>Math.max(...xs)-Math.min(...xs)<1;
          const between = (inner,outer)=>inner.left>=outer.left-1&&inner.right<=outer.right+1;
          const cueTextBoxes = cue=>{
            const boxes=[];
            const walker=document.createTreeWalker(cue,NodeFilter.SHOW_TEXT);
            const range=document.createRange();
            while(walker.nextNode()){
              const text=walker.currentNode;
              if(!text.data.trim()||text.parentElement.closest('.tooltip-tip'))continue;
              range.selectNodeContents(text);
              boxes.push(...[...range.getClientRects()].filter(rect=>rect.width>0));
            }
            return boxes;
          };
          const groups=[...document.querySelectorAll('.p76-steps-example')].map(example=>{
            const below=example.hasAttribute('data-model-below');
            const belowFlags=[...example.querySelectorAll('.p81-example-row')].map(row=>row.hasAttribute('data-model-below'));
            const gap=parseFloat(getComputedStyle(example).columnGap);
            const tracks=getComputedStyle(example).gridTemplateColumns.split(' ').map(parseFloat);
            const rows=[...example.querySelectorAll('.p81-example-row')].map((row,rowIndex)=>{
              const rowBelow=belowFlags[rowIndex];
              const cue=row.querySelector('.p81-example-cue');
              const cueBounds=box(cue);
              const arrow=box(row.querySelector('.p81-arrow'));
              const audio=box(row.querySelector('.ex-audio-btn'));
              const model=row.querySelector('.p81-model');
              const modelBounds=box(model);
              const body=box(model.querySelector('.p00-model-text'));
              const translation=box(model.querySelector('.translation-control'));
              const label=model.querySelector('.p76-example-heading');
              const fixed=label?box(label):translation;
              const required=Math.max(...[...model.querySelector('.p76-model-probe').children].map(fragment=>box(fragment).width));
              const text=cueTextBoxes(cue);
              const last=text.at(-1);
              const lastRight=Math.max(...text.filter(rect=>rect.bottom>last.top&&rect.top<last.bottom).map(rect=>rect.right));
              return {
                arrowX:arrow.left,audioX:audio.left,lastGap:arrow.left-lastRight,
                occupiedSlack:arrow.left-Math.max(...text.map(rect=>rect.right))-gap,
                cueFits:text.every(rect=>between(rect,cueBounds)),
                rowBelow,physicallyBelow:modelBounds.top>=Math.max(cueBounds.bottom,arrow.bottom,audio.bottom)-1,
                stageFits:(rowBelow?modelBounds.top>=Math.max(cueBounds.bottom,arrow.bottom,audio.bottom)-1:modelBounds.top<cueBounds.bottom)&&
                  arrow.bottom>audio.top&&audio.bottom>arrow.top&&arrow.right<=audio.left+1,
                modelFits:between(body,modelBounds)&&body.right<=fixed.left+1&&body.width+1>=required&&
                  (!label||(fixed.right<=translation.left+1&&Math.abs(translation.right-modelBounds.right)<1))
              };
            });
            return {below,belowFlags,tracks,rows,aligned:aligned(rows.map(row=>row.arrowX))&&aligned(rows.map(row=>row.audioX)),
              slack:Math.min(...rows.map(row=>row.occupiedSlack))};
          });
          const form=document.querySelector('[data-example="d2-ex-3"] .p00-model-text .p76-purpose-form');
          const del=form.querySelector('del');
          const stem=form.querySelector('strong.grammar-highlight');
          const bounds=box(form);
          const d2Ex3Parts=[...document.querySelectorAll('[data-example="d2-ex-3"] .p76-cue-part')].map(part=>{
            const words=[...part.querySelectorAll('.target-word')];
            const text=cueTextBoxes(part);
            const baseline=text[0];
            return {words:words.map(word=>word.textContent),left:box(words[0]).left,box:box(part),
              oneLine:text.every(rect=>rect.bottom>baseline.top&&rect.top<baseline.bottom),
              fits:text.every(rect=>between(rect,box(part)))};
          });
          return {groups,d2Ex3Parts,form:{text:form.textContent,stem:stem.textContent,
            struck:getComputedStyle(del).textDecorationLine.includes('line-through'),
            plainEnding:del.nextElementSibling?.matches('strong.grammar-highlight')&&del.nextElementSibling.textContent==='に',
            singleUnit:form.getClientRects().length===1&&getComputedStyle(form).whiteSpace==='nowrap'&&
              between(box(stem),bounds)&&between(box(del),bounds)
          }};
        });
        const label=`${script}/${hint}/${width}px`;
        for(const [index,group] of fit.groups.entries()){
          check(group.aligned&&group.rows.every(row=>row.cueFits&&row.stageFits&&row.modelFits&&row.lastGap>=-1),
            `P7.6 Ex ${index+1} fits and aligns at ${label}: ${JSON.stringify(group)}`);
          if(group.below)check(group.tracks.length===4&&Math.abs(group.slack)<2,
            `P7.6 Ex ${index+1} reserves extra width after audio at ${label}: ${JSON.stringify(group)}`);
        }
        check(fit.form.text===`${script==='kanji'?'食べ':'たべ'}ますに`&&
          fit.form.stem===(script==='kanji'?'食べ':'たべ')&&fit.form.struck&&fit.form.plainEnding&&fit.form.singleUnit,
          `P7.6 Ex 2 purpose form stays intact at ${label}: ${JSON.stringify(fit.form)}`);
        if(script==='kanji'&&hint==='hover'&&width!==800){
          check(fit.groups.every(group=>group.rows.every(row=>row.rowBelow===row.physicallyBelow)), `P7.6 Ex 1/2 row-level stage flags match the real layout at ${label}`);
          if(width===600)check(fit.groups.every(group=>group.below),`P7.6 Ex 1/2 have at least one row below at ${label}`);
        }
        const [first,second]=fit.d2Ex3Parts;
        const expected=script==='kanji'
          ? [['ラーメンや','ひるごはん'],['食べる','行く']]
          : [['ラーメンや','ひるごはん'],['たべる','いく']];
        check(fit.d2Ex3Parts.length===2&&
          JSON.stringify(fit.d2Ex3Parts.map(part=>part.words))===JSON.stringify(expected)&&
          fit.d2Ex3Parts.every(part=>part.oneLine&&part.fits&&Math.abs(part.left-part.box.left)<1)&&
          second.box.top>=first.box.bottom-1&&Math.abs(first.left-second.left)<1,
          `P7.6 Ex 2 row 3 cue always occupies two left-aligned 2:2 lines at ${label}: ${JSON.stringify(fit.d2Ex3Parts)}`);
        stepFit[label]=fit.groups.map(group=>({below:group.belowFlags,gaps:group.rows.map(row=>+row.lastGap.toFixed(2)),
          arrowX:group.rows.map(row=>+row.arrowX.toFixed(2)),audioX:group.rows.map(row=>+row.audioX.toFixed(2))}));
      }
    }
    metrics.p76StepFit=stepFit;
    await page.locator('#scriptModeControl [data-value="kanji"]').click();
    await page.locator('#hintModeControl [data-value="hover"]').click();
    for(const [width,expected] of [[900,[2,2]],[1440,[1,1]]]){
      await page.setViewportSize({width,height:previousViewport.height});
      await page.waitForFunction(balanced=>document.querySelector('[data-example="d4-ex"]').hasAttribute('data-balanced')===balanced,expected[0]===2);
      const lines=await page.locator('[data-example="d4-ex"]').evaluate(row=>{
        function count(selector){
          const walker=document.createTreeWalker(row.querySelector(selector),NodeFilter.SHOW_TEXT);
          const lines=[];
          while(walker.nextNode()){
            const text=walker.currentNode;
            if(!text.data.trim()||text.parentElement.closest('.tooltip-tip'))continue;
            const range=document.createRange();
            range.selectNodeContents(text);
            for(const rect of range.getClientRects())if(rect.width>0&&!lines.some(top=>Math.abs(top-rect.top)<6))lines.push(rect.top);
          }
          return lines.length;
        }
        return [count('.p81-example-cue'),count('.p00-model-text')];
      });
      check(lines.join()===expected.join(),`P7.6 Ex 4 measured rows at ${width}px: ${lines}`);
    }
    // Narrow two cards to exercise the shared Stacked branch at a supported viewport.
    await page.setViewportSize({width:600,height:previousViewport.height});
    const stepTables=page.locator(':is(#drill1, #drill2) .p81-card:nth-child(1 of .p81-card) table.recording-table');
    const stackCards=()=>stepTables.evaluateAll(tables=>{
      for(const table of tables)table.closest('.p81-card').style.maxWidth='160px';
    });
    const verifyStacked=async()=>{
      await stackCards();
      await page.waitForFunction(()=>[...document.querySelectorAll(':is(#drill1, #drill2) .p81-card:nth-child(1 of .p81-card) table.recording-table')].every(table=>table.dataset.contentLayout==='stacked'));
      const ordered=await stepTables.evaluateAll(tables=>tables.length===2&&tables.every(table=>{
        const bounds=table.closest('.p81-card').getBoundingClientRect();
        let previousBottom=bounds.top;
        return [...table.querySelectorAll('tr[data-row]')].every(row=>{
          const cue=row.querySelector('.drill-cue-cell').getBoundingClientRect();
          const controls=row.querySelector('.p81-controls').getBoundingClientRect();
          const success=cue.top>=previousBottom-1&&controls.top>=cue.bottom-1&&[cue,controls].every(box=>
            box.left>=bounds.left-1&&box.right<=bounds.right+1&&box.width>0);
          previousBottom=controls.bottom;
          return success;
        });
      }));
      check(ordered,'P7.6 Stacked D1/2 places each cue before its own controls within the card');
    };
    await verifyStacked();
    await page.locator('#hintModeControl [data-value="off"]').click();
    await verifyStacked();
    await page.locator('#hintModeControl [data-value="hover"]').click();
    check(await page.locator('.drill-cue-title').textContent()==='Drill 5: Practice with English cues','P7.6 English Cues uses Drill 5');
    await page.setViewportSize(previousViewport);
    const drillCues = page.locator('#drill1Container .drill-cue-cell');
    const earlierCue = page.locator('[data-row="d4-1"] .drill-cue-cell');
    check((await earlierCue.locator('.tooltip-tip').allTextContents()).includes('sakki, earlier'),
      'P7.6 D4-1 Japanese cue tooltip uses earlier');
    for (const [mode, selector] of [['hover','.tooltip-tip'],['paren','.vocab-inline']]) {
      await page.locator(`#hintModeControl [data-value="${mode}"]`).click();
      const initialHints = await drillCues.locator(selector).count();
      check(initialHints > 0, `P7.6 Japanese cues show ${mode} hints`);
      await page.locator('.drill-cue-button').click();
      check(await drillCues.locator('.tooltip-tip, .vocab-inline').count() === 0,
        `P7.6 English cues omit both hint types in ${mode} mode`);
      check(await drillCues.locator('.target-word').allTextContents().then(words=>words.includes('Kyoto')),
        'P7.6 English cues display the approved English vocabulary');
      check((await earlierCue.locator('.target-word').allTextContents()).includes('earlier'),
        'P7.6 D4-1 English cue uses earlier');
      await page.locator('.drill-cue-button').click();
      check(await drillCues.locator(selector).count() === initialHints, `P7.6 Japanese cues restore ${mode} hints`);
    }
    await page.locator('#hintModeControl [data-value="hover"]').click();

    const highlightText = () => page.locator('[data-example^="d1-ex-"], [data-example^="d2-ex-"]').evaluateAll(rows=>
      rows.map(row=>[...row.querySelectorAll('.p00-model-text .grammar-highlight')].map(element=>element.textContent).join(',')));
    check((await highlightText()).join('|') === 'に|に|に,に|に|ます|に,食べ,に', 'P7.6 Kanji Ex 1/2 model highlights');
    await page.locator('#scriptModeControl [data-value="hiragana"]').click();
    await checkBeyond('Hiragana');
    check((await highlightText()).join('|') === 'に|に|に,に|に|ます|に,たべ,に', 'P7.6 Hiragana Ex 1/2 model highlights');
    check(await page.locator('[data-example="d2-ex-3"] .p00-model-text del').textContent() === 'ます',
      'P7.6 Hiragana Ex 2 preserves the crossed-out ending');
    check(await page.locator('[data-example="d2-ex-1"] .target-word').allTextContents().then(words=>words.includes('ラーメンや')),
      'P7.6 Example cue preserves ラーメン in Hiragana');
    check(await page.locator('[data-example="d2-ex-1"] .p00-model-text').textContent() === 'ラーメンやにいきます。',
      'P7.6 Example model preserves ラーメン in Hiragana');
    check(await page.locator('[data-row="d2-3-1"] .p81-cue-words .target-word').allTextContents().then(words=>words.includes('プール')),
      'P7.6 Drill cue preserves プール in Hiragana');
    await page.locator('#scriptModeControl [data-value="kanji"]').click();
    await page.locator('[data-example="d2-ex-3"] .ex-audio-btn').click();
    check(await page.evaluate(() => window.__mock.lastUtterance.text) === 'ラーメンやに、ひるごはんを食べに行きます。', 'P7.6 Ex 2 TTS uses the completed sentence');
    await page.locator('[data-example="d2-ex-3"] .ex-audio-btn').click();
    const drillQuestion=page.locator('[data-row="d3-4-q"] .drill-listen-btn');
    await drillQuestion.click();
    check(await page.evaluate(()=>window.__mock.lastUtterance.text)==='何をしに、日本に来ましたか。',
      'P7.6 D3 shared question is playable through the per-card row');
    await drillQuestion.click();
    const resultTranslationGaps=await page.evaluate(()=>{
      const state=window.practice76State;
      const firstRows=[0,1,2,3].map(section=>state.rowsFor(section)[0][0]);
      for(const row of firstRows){
        state.saved.set(state.keyFor(row),{raw:row.text,judgment:'accepted',style:row.style,refs:row.answerRule.accepted});
      }
      state.render();
      return firstRows.map(row=>{
        const result=document.querySelector(`[data-row="${row.id}"] .result-main-row`);
        const translation=result.querySelector('.translation-control:not([hidden])');
        return translation?Math.abs(result.getBoundingClientRect().right-translation.getBoundingClientRect().right):Infinity;
      });
    });
    check(await page.locator('[data-row="d4-1"] .translation-tooltip .tooltip-tip').textContent() ===
      'Earlier, a neighbor came to my house to apologize.', 'P7.6 D4-1 translation uses Earlier');
    check(resultTranslationGaps.every(gap=>gap<1),'P7.6 D1–4 STT translation controls align with the right result edge');
    const qaTables=page.locator('#drill3 table.recording-table');
    const measureQa=async(layout,withResults)=>{
      const measurement=await qaTables.evaluateAll(tables=>tables.map(table=>{
        const selectors=['.drill-cue-cell','.p81-controls','.recording-actions','.drill-record-btn'];
        return {layout:table.dataset.contentLayout,rows:[...table.querySelectorAll('tr[data-row]')].map(row=>{
          const elements=selectors.map(selector=>row.querySelector(selector));
          const result=row.querySelector('.result-main-row');
          const translation=result.querySelector('.translation-control:not([hidden])');
          const padding=elements.slice(0,2).map(element=>{
            const style=getComputedStyle(element);
            return [style.paddingTop,style.paddingBottom].join('/');
          });
          return {x:elements.map(element=>element.getBoundingClientRect().left),padding,
            display:getComputedStyle(elements[0]).display,
            resultGap:translation?result.getBoundingClientRect().right-translation.getBoundingClientRect().right:null};
        })};
      }));
      check(measurement.length===4&&measurement.every(card=>{
        const [question,answer]=card.rows;
        return card.layout===layout&&card.rows.length===2&&question.x.every((left,index)=>Math.abs(left-answer.x[index])<1)&&
          question.padding.join()===answer.padding.join()&&answer.display==='block'&&
          (!withResults||card.rows.every(row=>row.resultGap!==null&&Math.abs(row.resultGap)<1));
      }),`P7.6 D3 Q/A ${layout} alignment: ${JSON.stringify(measurement)}`);
      return measurement.map(card=>card.rows.map(row=>+row.x[3].toFixed(2)));
    };
    const nextLayout=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    await page.setViewportSize({width:1440,height:previousViewport.height});
    await nextLayout();
    const inline=await measureQa('inline',false);
    await page.locator('#hintModeControl [data-value="paren"]').click();
    await page.evaluate(()=>{
      const state=window.practice76State;
      for(const row of state.rowsFor(2).flat()){
        state.saved.set(state.keyFor(row),{raw:row.text,url:'blob:layout-test',judgment:'accepted',style:row.style});
      }
      state.render();
    });
    await nextLayout();
    const recorded=await measureQa('inline',true);
    await page.setViewportSize({width:600,height:previousViewport.height});
    await qaTables.evaluateAll(tables=>tables.forEach(table=>table.closest('.drill-row').style.maxWidth='220px'));
    await page.waitForFunction(()=>[...document.querySelectorAll('#drill3 table.recording-table')].every(table=>table.dataset.contentLayout==='stacked'));
    const stacked=await measureQa('stacked',true);
    metrics.drill3RecordButtonLeft={inline,recorded,stacked};


  }

  if (['practice7.6.html', 'practice8.1.html', 'practice8.2.html', 'practice9.6.html'].includes(pageFile)) {
    const isP81 = pageFile === 'practice8.1.html';
    const fixture = pageFile === 'practice7.6.html'
      ? { raw: '京都に行きます。', it: 'Vado a Kyoto.', fr: 'Je vais à Kyoto.', en: 'I will go to Kyoto.' }
      : isP81
      ? { raw: '本が好きです。', it: 'Mi piacciono i libri.', fr: "J'aime les livres.", en: 'I like books.' }
      : pageFile === 'practice8.2.html'
      ? { raw: 'クラスで、何か、話します。', it: 'Parlo di qualcosa a lezione.', fr: 'Je parle de quelque chose en cours.', en: 'I talk about something in class.' }
      : { raw: 'もう八時半です。出かけてください。', it: 'Sono già le otto e mezza. Per favore, esci.',
          fr: 'Il est déjà huit heures et demie. Sors, s’il te plaît.', en: 'It is already eight-thirty. Please go out.' };
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector(profile.selectors.ready);
    await page.evaluate(() => {
      window.DrillAudio.startRecordingSession = options => { window.__mock.translationRecording = options; };
      window.Audio = function (src) {
        return Object.assign(new EventTarget(), {
          src, duration: 30, playbackRate: 1, currentTime: 0,
          pause() { window.__mock.audioPauses++; },
          load() {},
          play() {
            window.__mock.translationAudio = this;
            window.__mock.audioPlays++;
            return Promise.resolve();
          }
        });
      };
    });

    const exampleTranslation = page.locator('.example-box .translation-control').first();
    const row = page.locator('tr:has(.drill-listen-btn)').first();
    const model = row.locator('.drill-listen-btn');
    const savedAudio = row.locator('.play-recording-btn');
    const translation = row.locator('.translation-control');
    await exampleTranslation.locator('.translation-trigger').click();
    if(isP81) await row.getByRole('button',{name:'🎙️とる',exact:true}).click();
    else await row.locator('.drill-record-btn').click();
    const checkBusy = async state => {
      const report = await exampleTranslation.evaluate(control => ({
        keys: window.__mock.checkTranslationMenuBlocked(control),
        disabled: [...control.querySelectorAll('button.translation-language-option')].every(button => button.disabled)
      }));
      check(report.disabled && report.keys && Object.values(report.keys).every(Boolean),
        `translation blocked during ${state}: ${JSON.stringify(report)}`);
    };
    await checkBusy('preparation');
    await page.evaluate(() => {
      const options = window.__mock.translationRecording;
      options.onStart({ key: options.key, manual: true, recordingStarted: true, stop() {}, abort() {} });
    });
    await checkBusy('recording');
    await page.evaluate(raw => {
      window.__mock.translationRecording.onComplete({
        recordingStarted: true, hasValidStt: true, raw,
        hasAudio: true, url: 'blob:check-page-translation-audio'
      });
    }, fixture.raw);

    const verifySelection = async (label, button, language, expected, control=translation) => {
      const playing = () => button.evaluate(element => element.classList.contains('is-playing'));
      const before = await page.evaluateHandle(() => ({
        utterance: window.__mock.lastUtterance, audio: window.__mock.translationAudio,
        cancels: window.__mock.cancels, plays: window.__mock.audioPlays, pauses: window.__mock.audioPauses
      }));
      const unchanged = () => page.evaluate(state => window.__mock.lastUtterance === state.utterance &&
        window.__mock.translationAudio === state.audio && window.__mock.cancels === state.cancels &&
        window.__mock.audioPlays === state.plays && window.__mock.audioPauses === state.pauses, before);
      try {
        check(await playing(), `${label} must be playing`);
        await control.locator('.translation-trigger').click();
        check(await unchanged(), `${label} continues when opening the menu`);
        await control.locator(`button.translation-language-option[data-language="${language}"]`).click();
        const tip = control.locator('.tooltip-tip');
        check(await tip.getAttribute('lang') === language && await tip.textContent() === expected,
          `${label} translation updates`);
        check(await playing() && await unchanged(), `${label} continues after selecting a language`);
      } finally {
        await before.dispose();
      }
    };

    await verifySelection('Auto-Compare model', model, 'it', fixture.it);
    await page.evaluate(() => window.__mock.lastUtterance._emit('end'));
    await page.waitForFunction(() => Boolean(window.__mock.translationAudio));
    await verifySelection('Auto-Compare recording', savedAudio, 'fr', fixture.fr);
    await page.evaluate(() => window.__mock.translationAudio.onended());
    // A newly completed relay has the same 150 ms stop-button debounce as manual playback.
    await page.waitForTimeout(160);
    await savedAudio.click();
    await verifySelection('saved recording', savedAudio, 'en', fixture.en);
    await page.evaluate(() => window.__mock.translationAudio.onended());
    check(!await savedAudio.evaluate(button => button.classList.contains('is-playing')), 'saved-audio controls restore on natural end');
    if(isP81){
      await model.click();
      await verifySelection('Drill model',model,'it',fixture.it);
      await model.click();
      const exampleAudio=page.locator('.ex-audio-btn').first();
      await exampleAudio.click();
      await verifySelection('Example model',exampleAudio,'en','I like travel.',exampleTranslation);
      await page.evaluate(()=>window.__mock.lastUtterance._emit('error'));
      check(!await exampleAudio.evaluate(button=>button.classList.contains('is-playing')), 'Example controls restore on speech error');
    }

  }

  if (pageFile === 'practice7.6.html') {
    await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'domcontentloaded' });
    const menu = await page.evaluate(() => {
      const card = document.querySelector('a[href="practice7.6.html"]').closest('li');
      const list = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent).mainEntity.itemListElement;
      return {
        previous: card.previousElementSibling.querySelector('a').getAttribute('href'),
        next: card.nextElementSibling.querySelector('a').getAttribute('href'),
        positions: list.every((item,index)=>item.position===index+1),
        p76: list.find(item => item.url?.endsWith('/practice7.6.html'))?.url
      };
    });
    check(menu.previous === 'practice7.3.html' && menu.next === 'practice8.1.html', 'P7.6 menu card is between P7.3 and P8.1');
    check(menu.positions && Boolean(menu.p76), 'P7.6 JSON-LD entry exists and positions are contiguous');
  }

  if (pageFile === 'practice5.1.html') {
    const originalViewport = page.viewportSize();
    for (const width of [600, 800, 1440]) {
      await page.setViewportSize({ width, height: originalViewport.height });
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const displays = await page.evaluate(() => {
        const exRows = [...document.querySelectorAll('#drill6 .p81-example-row')];
        const drinkRows = [...document.querySelectorAll('#drill6 .p51-drink-cue-cell')];
        const rect = element => element.getBoundingClientRect();
        const exCues = exRows.map(row => row.querySelector('.p81-example-cue'));
        const exModels = exRows.map(row => row.querySelector('.p81-model'));
        const drinkCueWords = drinkRows.map(row => row.querySelector('.p81-cue-words'));
        return {
          exRows: exRows.length,
          exCueText: exCues.map(cue => cue.textContent.trim()),
          exCueSingleLine: exCues.every(cue => getComputedStyle(cue).whiteSpace === 'nowrap' && cue.scrollHeight <= cue.clientHeight + 1),
          exModelText: exModels.map(model => model.textContent.trim()),
          dr3AnswerCues: [...document.querySelectorAll('#drill3 tr[data-row$="-a"] .p81-cue-words')].map(cue => cue.textContent.trim()),
          dr4AnswerCues: [...document.querySelectorAll('#drill4 tr[data-row$="-a"] .p81-cue-words')].map(cue => cue.textContent.trim()),
          drinkCueTexts: drinkCueWords.map(cue => cue.textContent.trim()),
          drinkCueWidths: drinkCueWords.map(cue => rect(cue).width),
          drinkCueLefts: drinkCueWords.map(cue => rect(cue).left),
          pageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
        };
      });
      check(displays.exRows === 7 && displays.exCueText.every(text => text.includes('きぶん') && !text.includes('〃')),
        `P5.1 Ex6 repeats きぶん in each cue at ${width}px`);
      check(displays.exCueSingleLine && displays.exModelText.every(text => text.includes('きぶん')),
        `P5.1 Ex6 cue lines stay single and each model states きぶん at ${width}px`);
      check(displays.dr3AnswerCues.length === 3 && displays.dr3AnswerCues.every(text => text.length > 0) &&
        displays.dr4AnswerCues.length === 4 && displays.dr4AnswerCues.every(text => text.length > 0),
        `P5.1 Dr3/Dr4 answer cues are present at ${width}px`);
      check(displays.drinkCueTexts.length === 6 && displays.drinkCueTexts.every(text => text.length > 0) &&
        Math.max(...displays.drinkCueWidths) - Math.min(...displays.drinkCueWidths) < 1 &&
        Math.max(...displays.drinkCueLefts) - Math.min(...displays.drinkCueLefts) < 1 && !displays.pageOverflow,
        `P5.1 Dr6 fixed cue column is aligned at ${width}px`);
    }
    const inspectDr6 = () => page.evaluate(() => {
      const rows = [...document.querySelectorAll('#drill6 .p81-card tr[data-row]')];
      const metrics = rows.map(tr => {
        const tbl = tr.closest('table');
        const cue = tr.querySelector('.p51-drink-cue-cell');
        const slot = cue.querySelector('.p51-drink-select-slot');
        const sel = cue.querySelector('select');
        const words = cue.querySelector('.p81-cue-words');
        const ctrl = tr.querySelector('.p81-controls');
        const slotR = slot.getBoundingClientRect(), selR = sel.getBoundingClientRect(), wordsR = words.getBoundingClientRect(), ctrlR = ctrl.getBoundingClientRect();
        const inline = slot.querySelector('.vocab-inline');
        const inlineR = inline ? inline.getBoundingClientRect() : null;
        const tblR = tbl.getBoundingClientRect();
        const targetWords = [...words.querySelectorAll('.target-word')];
        const targetSingleLine = targetWords.every(tw => tw.getBoundingClientRect().height <= 36);
        const vocabs = [...cue.querySelectorAll('.vocab-inline')];
        const containedInTable = wordsR.right <= tblR.right + 1 && vocabs.every(v => v.getBoundingClientRect().right <= tblR.right + 1);
        return {
          layout: tbl.dataset.p51Dr6Layout || 'inline',
          slotW: slotR.width, selW: selR.width, wordsL: wordsR.left, wordsW: wordsR.width, wordsH: wordsR.height,
          targetSingleLine,
          containedInTable,
          overlapWordsCtrl: ctrlR.top < wordsR.bottom - 1 && wordsR.right > ctrlR.left + 1,
          overlapSlotWords: inlineR ? inlineR.right > wordsR.left + 1 : selR.right > wordsR.left + 1,
          stackedOk: tbl.dataset.p51Dr6Layout !== 'stacked' || ctrlR.top >= wordsR.bottom - 1,
          inlineGap: ctrlR.top < wordsR.bottom - 1 ? ctrlR.left - wordsR.right : null
        };
      });
      return {
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        aligned: metrics.every(m => Math.abs(m.wordsL - metrics[0].wordsL) < 1 && Math.abs(m.slotW - metrics[0].slotW) < 1 && Math.abs(m.wordsW - metrics[0].wordsW) < 1),
        noOverlap: metrics.every(m => !m.overlapWordsCtrl && !m.overlapSlotWords && m.stackedOk),
        singleLine: metrics.every(m => m.targetSingleLine && m.containedInTable),
        layout: metrics[0].layout,
        slotW: metrics[0].slotW,
        wordsL: metrics[0].wordsL,
        wordsW: metrics[4].wordsW,
        inlineGap: metrics[4].inlineGap
      };
    });
    const waitFrames = () => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    for (const dark of [false, true]) {
      await page.evaluate(d => document.body.classList.toggle('dark-mode', d), dark);
      const theme = dark ? 'dark' : 'light';
      await page.setViewportSize({ width: 800, height: originalViewport.height });
      await waitFrames();
      const base = await inspectDr6();
      await page.locator('#drill6 select[data-choice="dr6-1"]').selectOption('koohii');
      await waitFrames();
      const selHover = await inspectDr6();
      const hoverTip = await page.locator('#drill6 tr[data-row="dr6-1"] .p51-drink-select-slot .tooltip-tip').textContent();
      check(hoverTip && hoverTip.includes('coffee'), `P5.1 Dr6 Hover tooltip reflects selected drink (${theme})`);
      check(Math.abs(selHover.slotW - base.slotW) < 1 && Math.abs(selHover.wordsL - base.wordsL) < 1,
        `P5.1 Dr6 column width and start position stay fixed after selection (${theme})`);
      check(selHover.inlineGap !== null && selHover.inlineGap >= 0 && selHover.inlineGap <= 20,
        `P5.1 Dr6 inline gap between fixed cue and controls is tight (${theme}, gap=${selHover.inlineGap})`);
      for (const w of [600, 640, 800, 1440]) {
        await page.setViewportSize({ width: w, height: originalViewport.height });
        await waitFrames();
        const m = await inspectDr6();
        check(!m.overflow && m.aligned && m.noOverlap && m.singleLine,
          `P5.1 Dr6 Hover layout valid at ${w}px (${theme}, layout=${m.layout})`);
      }
      await page.locator('#hintModeControl [data-value="paren"]').click();
      for (const w of [600, 800, 1000, 1440]) {
        await page.setViewportSize({ width: w, height: originalViewport.height });
        await waitFrames();
        const m = await inspectDr6();
        check(!m.overflow && m.aligned && m.noOverlap && m.singleLine,
          `P5.1 Dr6 Display layout valid at ${w}px (${theme}, layout=${m.layout})`);
      }
      await page.locator('#hintModeControl [data-value="off"]').click();
      await waitFrames();
      const offTips = await page.locator('#drill6 .p51-drink-select-slot .tooltip-tip, #drill6 .p51-drink-select-slot .vocab-inline').count();
      check(offTips === 0, `P5.1 Dr6 OFF hides drink hints (${theme})`);
      await page.locator('#hintModeControl [data-value="hover"]').click();
      await page.locator('#scriptModeControl [data-value="hiragana"]').click();
      await waitFrames();
      const hiraM = await inspectDr6();
      check(!hiraM.overflow && hiraM.aligned && hiraM.noOverlap && hiraM.singleLine, `P5.1 Dr6 Hiragana layout valid (${theme})`);
      await page.locator('#scriptModeControl [data-value="kanji"]').click();
      await page.locator('.drill-cue-button').click();
      await waitFrames();
      const enM = await inspectDr6();
      check(!enM.overflow && enM.aligned && enM.noOverlap && enM.singleLine, `P5.1 Dr6 English Cues layout valid (${theme})`);
      await page.locator('.drill-cue-button').click();
      await page.setViewportSize({ width: 800, height: originalViewport.height });
      await page.locator('#drill6 select[data-choice="dr6-1"]').selectOption('');
      await waitFrames();
      const cleared = await inspectDr6();
      check(Math.abs(cleared.slotW - base.slotW) < 1 && Math.abs(cleared.wordsL - base.wordsL) < 1,
        `P5.1 Dr6 column width and start position stay fixed after deselection (${theme})`);
    }
    await page.evaluate(() => document.body.classList.remove('dark-mode'));
    // Verify Dr6 saved result preservation across drink selection switches
    const dr6Restore = await page.evaluate(() => {
      const sel = document.querySelector('#drill6 select[data-choice="dr6-1"]');
      sel.value = 'ocha';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      const st = window.practice51State;
      st.saved.set('dr6-1:ocha', { raw: 'お茶がすごく好きです', status: 'accepted', judgment: 'accepted', style: 'formal' });
      const sel2 = document.querySelector('#drill6 select[data-choice="dr6-1"]');
      sel2.value = 'wain';
      sel2.dispatchEvent(new Event('change', { bubbles: true }));
      const wainText = document.querySelector('#drill6 tr[data-row="dr6-1"] .result-text')?.textContent || '';
      const sel3 = document.querySelector('#drill6 select[data-choice="dr6-1"]');
      sel3.value = 'ocha';
      sel3.dispatchEvent(new Event('change', { bubbles: true }));
      const ochaText = document.querySelector('#drill6 tr[data-row="dr6-1"] .result-text')?.textContent || '';
      st.saved.delete('dr6-1:ocha');
      const sel4 = document.querySelector('#drill6 select[data-choice="dr6-1"]');
      sel4.value = '';
      sel4.dispatchEvent(new Event('change', { bubbles: true }));
      return { wainText, ochaText };
    });
    check(dr6Restore.wainText.includes('Not yet') && dr6Restore.ochaText.includes('お茶'),
      `P5.1 Dr6 restores saved result when switching back to previous drink (${JSON.stringify(dr6Restore)})`);
    await page.setViewportSize(originalViewport);
    await waitFrames();
    const transCheck = await page.evaluate(() => {
      const t = window.practice51State?.P51_TRANSLATIONS || {};
      const langs = ['en', 'de', 'it', 'fr', 'es'];
      const keys = Object.keys(t);
      const allNonEmpty = keys.length === 116 && keys.every(k => langs.every(l => typeof t[k]?.[l] === 'string' && t[k][l].trim().length > 0));
      const dr2YnOk = Array.from({ length: 8 }, (_, i) => i + 1).every(n => ['yes', 'no'].every(ans => langs.every(l => t[`dr2-${n}-a:${ans}`]?.[l]?.trim())));
      const dr5YnOk = Array.from({ length: 4 }, (_, i) => i + 1).every(n => ['yes', 'no'].every(ans => langs.every(l => t[`dr5-${n}-a:${ans}`]?.[l]?.trim())));
      const drinks = ['ocha', 'koohii', 'koora', 'wain', 'biiru', 'omizu'];
      const dr6KeysOk = Array.from({ length: 6 }, (_, i) => i + 1).every(n => drinks.every(d => langs.every(l => t[`dr6-${n}:${d}`]?.[l]?.trim())));
      const ctrl = document.querySelector('#drill1 .example-box .translation-control');
      const trig = ctrl?.querySelector('.translation-trigger');
      const tip = ctrl?.querySelector('.tooltip-tip');
      const switched = {};
      for (const l of langs) {
        trig.click();
        ctrl.querySelector(`.translation-language-option[data-language="${l}"]`)?.click();
        switched[l] = tip?.textContent?.trim() || '';
      }
      trig.click();
      ctrl.querySelector('.translation-language-option[data-language="en"]')?.click();
      return {
        keyCount: keys.length,
        allNonEmpty,
        dr2YnOk,
        dr5YnOk,
        dr6KeysOk,
        switchedAllUnique: langs.every(l => switched[l].length > 0 && switched[l] === t['ex1-1'][l])
      };
    });
    check(transCheck.allNonEmpty, `P5.1 translations must have 116 keys x 5 non-empty languages (got ${transCheck.keyCount})`);
    check(transCheck.dr2YnOk && transCheck.dr5YnOk && transCheck.dr6KeysOk, 'P5.1 Dr2 Y/N, Dr5 Y/N, and Dr6 36 keys must all have 5-language translations');
    check(transCheck.switchedAllUnique, 'P5.1 translation menu switches across all 5 languages');
    const contentChecks = await page.evaluate(() => {
      const st = window.practice51State;
      const d15 = st.rowsFor(0)[4][0];
      const d25q = st.rowsFor(1)[4][0];
      st.choices.set('dr2-5-a', 'yes');
      const d25y = st.rowsFor(1)[4][1];
      st.choices.set('dr2-5-a', 'no');
      const d25n = st.rowsFor(1)[4][1];
      st.choices.delete('dr2-5-a');
      const ex1Tips = [...document.querySelectorAll('#drill1 .example-box .optional-particle .tooltip-tip')].map(e => e.textContent.trim());
      const ex2Tips = [...document.querySelectorAll('#drill2 .example-box .optional-particle .tooltip-tip')].map(e => e.textContent.trim());
      const dr6Select = document.querySelector('#drill6 select.p51-drink-select');
      const dr6Options = [...(dr6Select?.options || [])].filter(o => o.value);
      return {
        d15Ok: st.classifyAnswer('ここは、すてきなまちです。', d15)?.judgment === 'accepted',
        d15NoNa: st.classifyAnswer('ここは、すてきまちです。', d15)?.judgment !== 'accepted',
        d15OldRejected: st.classifyAnswer('ここは、きれいなまちです。', d15)?.judgment !== 'accepted',
        d25qOk: st.classifyAnswer('このまちは、すてきですか。', d25q)?.judgment === 'accepted',
        d25yOk: st.classifyAnswer('はい、すてきです。', d25y)?.judgment === 'accepted',
        d25yNaRejected: st.classifyAnswer('はい、すてきなです。', d25y)?.judgment !== 'accepted',
        d25nOk: st.classifyAnswer('いいえ、すてきじゃないです。', d25n)?.judgment === 'accepted',
        ex1TipCount: ex1Tips.length,
        ex2TipCount: ex2Tips.length,
        ex2Tips,
        ex5Text: document.querySelector('#drill5 .example-box .p00-model-text')?.textContent?.trim() || '',
        ex5YesText: document.querySelectorAll('#drill5 .example-box .p00-model-text')[1]?.textContent?.trim() || '',
        ex5NoText: document.querySelectorAll('#drill5 .example-box .p00-model-text')[2]?.textContent?.trim() || '',
        dr5QTexts: [...document.querySelectorAll('#drill5 tr[data-row$="-q"]')].map(tr => tr.textContent || ''),
        dr5Cues: [...document.querySelectorAll('#drill5 tr[data-row$="-q"] .p81-cue-words')].map(e => { const c = e.cloneNode(true); c.querySelectorAll('.tooltip-tip').forEach(t => t.remove()); return c.textContent.replace(/\s+/g, ''); }),
        ex3Tip: document.querySelector('#drill3 .example-box .optional-particle .tooltip-tip')?.textContent?.trim() || '',
        kakkoiiTip: [...document.querySelectorAll('#drill3 tr[data-row="dr3-1-q"] .p81-cue-words .tooltip-tip')].map(e => e.textContent?.trim() || '').join(' '),
        dr6HasBaseSelect: dr6Select?.classList.contains('p81-base-select') || false,
        dr6HasEnglishOptions: dr6Options.length === 6 && dr6Options.every(o => o.querySelector('.p81-option-english')?.textContent?.trim())
      };
    });
    check(contentChecks.d15Ok && contentChecks.d15NoNa && contentChecks.d15OldRejected, 'P5.1 Dr1-5 accepts すてきなまち and rejects missing な or old きれいなまち');
    check(contentChecks.d25qOk && contentChecks.d25yOk && contentChecks.d25yNaRejected && contentChecks.d25nOk, 'P5.1 Dr2-5 accepts すてき predicate forms and rejects すてきなです');
    check(contentChecks.ex1TipCount === 3 && contentChecks.ex2TipCount === 3, 'P5.1 Ex1 has 3 grammar tooltips and Ex2 has 3 grammar tooltips');
    check(contentChecks.ex3Tip === 'Although いい is more commonly used today, its formal base form is よい, which gives the negative form よくない.', 'P5.1 Ex3 よ has exact specified tooltip');
    check(contentChecks.kakkoiiTip.includes('handsome'), 'P5.1 かっこいい tooltip uses handsome');
    check(!contentChecks.ex5Text.includes('それとも') && contentChecks.ex5Text.includes('やすいですか') && contentChecks.ex5Text.includes('たかいですか'), 'P5.1 Ex5 uses やすいですか。たかいですか。 without それとも');
    check(contentChecks.dr5QTexts.every(t => !t.includes('それとも')), 'P5.1 Dr5-1..4 questions omit それとも');
    check(!contentChecks.ex5YesText.startsWith('はい') && !contentChecks.ex5NoText.startsWith('いいえ'), 'P5.1 Ex5 model answers omit response words');
    check(contentChecks.dr5Cues[1]?.includes('かんたん/むずかしい') && contentChecks.dr5Cues[2]?.includes('にぎやか/しずか') && contentChecks.dr5Cues[3]?.includes('ひま/いそがしい'), 'P5.1 Dr5-2..4 adjective pairs updated');
    check(contentChecks.dr6HasBaseSelect && contentChecks.dr6HasEnglishOptions, 'P5.1 Dr6 uses base-select with per-candidate English meanings');
    for (const dark of [false, true]) {
      await page.emulateMedia({ colorScheme: dark ? 'dark' : 'light' });
      await page.evaluate(d => {
        document.documentElement.dataset.theme = d ? 'dark' : 'light';
        document.body.classList.toggle('dark-mode', d);
      }, dark);
      const theme = dark ? 'dark' : 'light';
      const styleChecks = await page.evaluate((dark) => {
        const ex1Parts = [...document.querySelectorAll('#drill1 .example-box .optional-particle')];
        const ex1Afters = ex1Parts.map(el => getComputedStyle(el, '::after'));
        const ex2Parts = [...document.querySelectorAll('#drill2 .example-box .optional-particle')];
        const ex2Bgs = ex2Parts.map(el => getComputedStyle(el).backgroundColor);
        const ex2Afters = ex2Parts.map(el => getComputedStyle(el, '::after'));
        const ex3Bg = [...document.querySelectorAll('#drill3 .example-box .p51-na-highlight')].map(el => getComputedStyle(el).backgroundColor);
        const ex4NaBg = [...document.querySelectorAll('#drill4 .example-box .p51-na-highlight')].map(el => getComputedStyle(el).backgroundColor);
        const ex4NegBg = [...document.querySelectorAll('#drill4 .example-box .p51-neg-bg')];
        const tip = document.querySelector('#drill1 .example-box .optional-particle .tooltip-tip');
        const tipStyle = tip ? getComputedStyle(tip) : null;
        const svg = document.querySelector('#drill1 .example-box .translation-trigger svg');
        return {
          ex1UnderlineOk: ex1Afters.length === 3 && ex1Afters.every(s => parseFloat(s.height) >= 2 && s.backgroundColor !== 'rgba(0, 0, 0, 0)'),
          ex2TooltipOk: ex2Parts.length === 3 && ex2Bgs.every(c => c === 'rgba(0, 0, 0, 0)' || c === 'transparent') && ex2Afters.every(s => parseFloat(s.height) >= 2 && s.backgroundColor !== 'rgba(0, 0, 0, 0)'),
          ex3BgOk: ex3Bg.length === 1 && ex3Bg[0] !== 'rgba(0, 0, 0, 0)' && ex3Bg[0] !== 'transparent',
          ex4BgOk: ex4NaBg.length === 1 && ex4NaBg[0] !== 'rgba(0, 0, 0, 0)' && ex4NegBg.length === 0,
          tipColorsOk: Boolean(tipStyle &&
            tipStyle.backgroundColor !== 'rgb(51, 51, 51)' &&
            tipStyle.backgroundColor !== 'rgb(248, 250, 252)' &&
            (tipStyle.color === 'rgb(255, 255, 255)' || tipStyle.color === 'rgb(0, 0, 0)')),
          tipWrapOk: Boolean(tipStyle && tipStyle.textAlign === 'left' && tipStyle.whiteSpace === 'normal' && tipStyle.overflowWrap === 'anywhere'),
          svgOk: Boolean(svg && svg.classList.contains('translation-icon') && svg.classList.contains('translation-icon-dictionary') && svg.getAttribute('width') === '20' && svg.getAttribute('height') === '20' && svg.getAttribute('fill') === 'currentColor')
        };
      }, dark);
      check(styleChecks.ex1UnderlineOk, `P5.1 Ex1 optional-particle underlines render (${theme})`);
      check(styleChecks.ex2TooltipOk, `P5.1 Ex2 optional-particle tooltips have transparent bg and underline (${theme})`);
      check(styleChecks.ex3BgOk && styleChecks.ex4BgOk, `P5.1 Ex3 よ and Ex4 な have background, Ex4 くない has no background (${theme})`);
      check(styleChecks.tipColorsOk && styleChecks.tipWrapOk, `P5.1 tooltip uses common Light/Dark colors, left-align, and wrapping (${theme}): ${JSON.stringify(styleChecks)}`);
      check(styleChecks.svgOk, `P5.1 translation SVG uses common classes, 20x20, and currentColor (${theme})`);
    }
    await page.evaluate(() => document.body.classList.remove('dark-mode'));
    await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'domcontentloaded' });
    const menu = await page.evaluate(() => {
      const card = document.querySelector('a[href="practice5.1.html"]')?.closest('li');
      const list = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent).mainEntity.itemListElement;
      return {
        previous: card?.previousElementSibling?.querySelector('a')?.getAttribute('href'),
        next: card?.nextElementSibling?.querySelector('a')?.getAttribute('href'),
        positions: list.every((item, index) => item.position === index + 1),
        p51: list[5]?.url
      };
    });
    check(menu.previous === 'practice2.3.html' && menu.next === 'practice7.1.html', 'P5.1 menu card is between P2.3 and P7.1');
    check(menu.positions && menu.p51?.endsWith('/practice5.1.html'), 'P5.1 JSON-LD is position 6 and positions are contiguous');
  }

  if (pageFile === 'practice1.1.html') {
    const freeInput = await page.evaluate(async () => {
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      const key = 'task3_1';
      const get = () => practice1State.views[key];
      const result = () => practice1State.savedResults[key];
      const stopIcon = button => Boolean(button?.querySelector('svg.fluent-icon-stop[width="24"]:not(.fluent-icon-filled)'));
      const recorded = () => get().result.querySelector('.recorded-play-button');
      const setMode = value => document.querySelector(`#scriptModeControl [data-value="${value}"]`).click();
      const recorderToggle = document.querySelector('label.switch:has(#toggleRecordMode)');
      if (!isManualStop) recorderToggle.click();
      isAutoPlay = false;
      practice1State.customSelects[key] = {x:'私', y:'学生'};
      renderAll();
      const record = async raw => {
        window.__legacyRec.loud = true;
        get().record.click();
        for (let i = 0; i < 50 && !activeRecognitionSession; i++) await wait(20);
        if (!activeRecognitionSession) throw new Error('Free input speech did not start');
        await wait(250);
        if (raw && !activeRecognitionSession.audioOnly) {
          window.__legacyRec.recognition.onresult({resultIndex:0, results:[{isFinal:true, 0:{transcript:raw}}]});
        }
        get().stop.click();
        for (let i = 0; i < 50 && activeRecognitionSession; i++) await wait(20);
      };
      setMode('hiragana');
      await record();
      const audioOnly = result()?.audioOnly && !result().status && !!practice1State.audioUrls[key];
      setMode('kanji');
      const audioOnlyRestored = result()?.audioOnly && !!get().result.querySelector('.recorded-play-button');
      window.__mock.holdAudio = true;
      recorded().click();
      const savedPlaying = stopIcon(recorded());
      window.__mock.lastAudio.onerror?.();
      const savedRestored = !stopIcon(recorded());
      isAutoPlay = true;
      await record('山田さんは先生です。');
      const relayModel = stopIcon(get().listen) && stopIcon(recorded());
      window.__mock.lastUtterance._emit('end');
      const relayRecording = stopIcon(recorded()) && !!window.__mock.lastAudio;
      window.__mock.lastAudio.onended?.();
      const relayRestored = !stopIcon(get().listen) && !stopIcon(recorded());
      window.__mock.holdAudio = false;
      const saved = result();
      const accepted = saved?.status === 'accepted' && saved.scriptMode === 'kanji' && saved.rawTranscript === '山田さんは先生です。';
      setMode('hiragana');
      const unchanged = result() === saved && !!get().result.querySelector('.feedback-status-accepted');
      return {audioOnly, audioOnlyRestored, accepted, unchanged, savedPlaying, savedRestored, relayModel, relayRecording, relayRestored};
    });
    for (const [name, passed] of Object.entries(freeInput)) check(passed, `P1.1 Free input ${name}`);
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
