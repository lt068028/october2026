#!/usr/bin/env node
'use strict';

// Minimum stable smoke test for confirmed templates: Practice 0.0 (Japanese) & Deutsche Übung 0.0 (German).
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
      fs.readFile(target, (error, contents) => {
        if (error) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(target)] || 'application/octet-stream' });
        res.end(contents);
      });
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

function addCommonMocks(page) {
  return page.addInitScript(() => {
    // Stable SpeechSynthesis + mock Japanese/German voices (prevents D0.0 1000ms delayed TTS notice shift).
    const mockVoices = [
      { name: 'Google 日本語', lang: 'ja-JP', localService: false, default: true, voiceURI: 'Google 日本語' },
      { name: 'Google Deutsch', lang: 'de-DE', localService: false, default: false, voiceURI: 'Google Deutsch' },
      { name: 'Microsoft Michael', lang: 'de-AT', localService: true, default: false, voiceURI: 'Microsoft Michael' },
      { name: 'Google Deutsch (CH)', lang: 'de-CH', localService: false, default: false, voiceURI: 'Google Deutsch (CH)' }
    ];
    class MockUtterance {
      constructor(text = '') {
        this.text = String(text);
        this.lang = '';
        this.rate = 1;
        this.voice = null;
        this._listeners = {};
      }
      addEventListener(type, fn) {
        (this._listeners[type] = this._listeners[type] || []).push(fn);
      }
      removeEventListener(type, fn) {
        if (!this._listeners[type]) return;
        this._listeners[type] = this._listeners[type].filter(cb => cb !== fn);
      }
    }
    window.SpeechSynthesisUtterance = MockUtterance;
    const synthMock = {
      getVoices: () => mockVoices,
      speak: () => {},
      cancel: () => {},
      pause: () => {},
      resume: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      speaking: false,
      pending: false,
      paused: false
    };
    try {
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: synthMock });
    } catch (_) {}

    window.SpeechRecognition = class MockSpeechRecognition {};
    window.MediaRecorder = class MockMediaRecorder {};
    const origRevoke = URL.revokeObjectURL.bind(URL);
    window.__revokedUrls = [];
    URL.revokeObjectURL = url => {
      window.__revokedUrls.push(url);
      return origRevoke(url);
    };
  });
}

async function measureLayoutGeometry(page, rowSelector, exampleModelSelector) {
  return page.evaluate(({ rowSelector, exampleModelSelector }) => {
    const docOverflow = document.documentElement.scrollWidth - window.innerWidth;
    const firstRow = document.querySelector(rowSelector);
    const resultWrap = firstRow.querySelector('.recording-result');
    const mainRow = firstRow.querySelector('.result-main-row');
    const resultText = firstRow.querySelector('.result-text');
    const wrapRect = resultWrap.getBoundingClientRect();
    const mainRect = mainRow ? mainRow.getBoundingClientRect() : wrapRect;
    const textRect = resultText.getBoundingClientRect();

    // Measure text rects inside resultText excluding hidden tooltip boxes & SVGs
    const walker = document.createTreeWalker(resultText, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.textContent || !node.textContent.trim()) return NodeFilter.FILTER_REJECT;
        if (node.parentElement?.closest('.custom-tip-box, .tooltip-tip, svg')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const lineRects = [];
    let current;
    while ((current = walker.nextNode())) {
      const range = document.createRange();
      range.selectNodeContents(current);
      for (const rect of range.getClientRects()) {
        if (rect.width > 0.5 && rect.height > 0.5) {
          lineRects.push({ left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, width: rect.width });
        }
      }
    }
    const leadIcon = resultText.querySelector('.feedback-retry-label, .feedback-status, .p82-incomplete-mark, .uebung-incomplete-mark, svg');
    const leadIconLeft = leadIcon ? leadIcon.getBoundingClientRect().left : null;
    const leadIconClass = leadIcon ? String(leadIcon.className?.baseVal || leadIcon.className || '') : '';
    const actionsEl = firstRow.querySelector('.stt-result-actions');
    const actionsRect = actionsEl ? actionsEl.getBoundingClientRect() : null;
    const exModel = document.querySelector(exampleModelSelector);
    const exFlexDir = exModel ? getComputedStyle(exModel).flexDirection : null;

    const autoTip = document.querySelector('#labelAutoRecord > .custom-tip-box');
    const tipLines = autoTip ? [...autoTip.querySelectorAll('.tip-line')] : [];
    const tipDisplay = tipLines[0] ? getComputedStyle(tipLines[0]).display : null;
    const tipHasInlineStyle = tipLines.some(el => Boolean(el.getAttribute('style')));
    const tipText = autoTip ? autoTip.textContent.replace(/\s+/g, ' ').trim() : '';

    return {
      docOverflow,
      wrapRect: { left: wrapRect.left, right: wrapRect.right, width: wrapRect.width },
      mainRect: { left: mainRect.left, right: mainRect.right, width: mainRect.width },
      textRect: { left: textRect.left, right: textRect.right, top: textRect.top, bottom: textRect.bottom },
      leadIconLeft,
      leadIconClass,
      actionsRect: actionsRect ? { left: actionsRect.left, right: actionsRect.right, top: actionsRect.top, bottom: actionsRect.bottom, width: actionsRect.width } : null,
      lineRects,
      exFlexDir,
      tipDisplay,
      tipHasInlineStyle,
      tipText
    };
  }, { rowSelector, exampleModelSelector });
}

async function setViewportAndSettle(page, width) {
  await page.setViewportSize({ width, height: 900 });
  await page.waitForFunction(w => window.innerWidth === w, width, { timeout: 5000 });
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}

function assertWrappingGeometry(geom, label, {
  leadOffset = 0,
  continuationOffset = 0
} = {}) {
  assert(geom.docOverflow <= 0, `${label}: horizontal overflow ${geom.docOverflow}`);
  assert(geom.lineRects.length >= 2, `${label}: expected wrapped STT lines >= 2, got ${geom.lineRects.length}`);

  // Group client rects by visual line (tolerance 6px on top)
  const lines = [];
  for (const r of geom.lineRects) {
    let line = lines.find(l => Math.abs(l.top - r.top) < 6);
    if (!line) {
      line = { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
      lines.push(line);
    } else {
      line.left = Math.min(line.left, r.left);
      line.right = Math.max(line.right, r.right);
      line.bottom = Math.max(line.bottom, r.bottom);
    }
  }
  lines.sort((a, b) => a.top - b.top);
  assert(lines.length >= 2, `${label}: expected >= 2 visual lines, got ${lines.length}`);

  // Zero overlap between STT text and floated .stt-result-actions
  if (geom.actionsRect && geom.actionsRect.width > 0) {
    for (const line of lines) {
      const verticalOverlap = line.top < geom.actionsRect.bottom - 1 && line.bottom > geom.actionsRect.top + 1;
      const horizontalOverlap = line.right > geom.actionsRect.left + 1 && line.left < geom.actionsRect.right - 1;
      assert(!(verticalOverlap && horizontalOverlap), `${label}: STT line overlaps .stt-result-actions`);
    }
  }

  // Wrapped .result-main-row expands to full .recording-result width. The lead marker and
  // continuation lines have separate page-specific anchors; do not infer one from the other.
  const mainWidthGap = Math.abs(geom.wrapRect.width - geom.mainRect.width);
  assert(mainWidthGap <= 2, `${label}: wrapped .result-main-row width gap ${mainWidthGap.toFixed(1)}px > 2px`);
  const line1StartLeft = geom.leadIconLeft !== null ? Math.min(lines[0].left, geom.leadIconLeft) : lines[0].left;
  const actualLeadOffset = line1StartLeft - geom.mainRect.left;
  assert(Math.abs(actualLeadOffset - leadOffset) <= 2.5,
    `${label}: signed line 1 start offset (${actualLeadOffset.toFixed(1)}px) does not match page expectation (${leadOffset}px)`);
  for (let i = 1; i < lines.length; i++) {
    const leftDiff = lines[i].left - line1StartLeft;
    assert(Math.abs(leftDiff - continuationOffset) <= 2.5,
      `${label}: signed wrapped line ${i + 1} left edge offset ${leftDiff.toFixed(1)}px does not match page expectation (${continuationOffset}px)`);
  }
}

async function runP00Smoke(browser, port) {
  let checks = 0;
  const ok = (cond, msg) => { assert(cond, `[P0.0] ${msg}`); checks++; };

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));
  await addCommonMocks(page);

  await page.goto(`http://127.0.0.1:${port}/practice0.0.html`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelectorAll('#drill1Container .drill-row').length > 0, null, { timeout: 5000 });

  // 1. Initial render, defaults, common SVGs, Beyond count
  const initInfo = await page.evaluate(() => {
    const bulb = document.querySelector('.info-panel-desc .p82-lightbulb-icon');
    const bulbColor = bulb ? getComputedStyle(bulb).color : null;
    const descColor = bulb ? getComputedStyle(bulb.parentElement).color : null;
    const micSvg = document.querySelector('#drill1Container .drill-record-btn svg');
    const recTip = document.querySelector('#drill1Container .p82-autostop-tip-host > .custom-tip-box');
    return {
      hasKanaSvg: Boolean(document.querySelector('.p00-script-kana-icon')),
      hasKanjiSvg: Boolean(document.querySelector('.p00-script-kanji-icon')),
      hasDisplaySvg: Boolean(document.querySelector('.display-short-text-icon')),
      hasDictSvg: Boolean(document.querySelector('.translation-icon-dictionary')),
      bulbRegularClass: Boolean(bulb && bulb.classList.contains('fluent-icon-lightbulb')),
      bulbMatchesTextColor: bulbColor === descColor,
      micWidth: micSvg?.getAttribute('width'),
      recTipText: recTip?.textContent?.trim(),
      beyondText: document.getElementById('unlearnedCounts')?.textContent?.trim(),
      hiraganaBtnLabel: [...document.querySelectorAll('#scriptModeControl button')].find(b => b.dataset.value === 'hiragana')?.textContent?.trim()
    };
  });
  ok(initInfo.hasKanaSvg && initInfo.hasKanjiSvg, 'Script Mode custom SVGs rendered');
  ok(initInfo.hasDisplaySvg && initInfo.hasDictSvg, 'Display Short Text & Dictionary SVGs rendered');
  ok(initInfo.bulbRegularClass && initInfo.bulbMatchesTextColor, 'Lightbulb 24 Regular uses currentColor');
  ok(initInfo.micWidth === '20', `Mic SVG width is 20 (got ${initInfo.micWidth})`);
  ok(initInfo.recTipText === 'Autostop: ON', `Record button tooltip is "Autostop: ON" (got "${initInfo.recTipText}")`);
  ok(initInfo.beyondText === 'ことば(10語)', `Beyond L0 count is ことば(10語) (got "${initInfo.beyondText}")`);
  ok(initInfo.hiraganaBtnLabel && initInfo.hiraganaBtnLabel.includes('Hiragana'), 'Script Mode label uses Hiragana');

  // 2. Layout baseline (Not yet right-aligned + Autostop tooltip + Example row) at 1440px & 600px, Light & Dark
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const width of [1440, 600]) {
      await setViewportAndSettle(page, width);
      const geom = await measureLayoutGeometry(
        page,
        '#drill1Container .drill-row',
        '.p81-example-row .p81-model:has(> .translation-control)'
      );
      ok(geom.docOverflow <= 0, `Not-yet ${scheme} ${width}px overflow=${geom.docOverflow}`);
      ok(geom.lineRects.length === 1, `Not-yet ${scheme} ${width}px single line`);
      const notYetGap = Math.abs(geom.wrapRect.right - geom.lineRects[0].right);
      ok(notYetGap <= 2, `Not-yet ${scheme} ${width}px right-aligned (gap=${notYetGap.toFixed(1)}px)`);
      ok(geom.exFlexDir === 'row', `Example model flex-direction is row (${geom.exFlexDir})`);
      ok(geom.tipDisplay === 'inline-grid' && !geom.tipHasInlineStyle && geom.tipText.includes('2s of silence.'), `Autostop tooltip CSS grid & 2s of silence.`);
    }
  }
  await page.emulateMedia({ colorScheme: 'light' });
  await page.setViewportSize({ width: 1440, height: 900 });

  // 3. Mode switching (Script Mode, Speech Style, English Cues)
  const modeResult = await page.evaluate(() => {
    const exBefore = document.querySelector('.p81-example-row .p81-model')?.textContent || '';
    const cueBefore = document.querySelector('#drill1Container .drill-row .drill-cue-cell')?.textContent || '';
    document.querySelector('#scriptModeControl button[data-value="hiragana"]').click();
    const hiraSelected = document.querySelector('#scriptModeControl button[data-value="hiragana"]').getAttribute('aria-pressed');
    document.querySelector('#scriptModeControl button[data-value="kanji"]').click();

    const cueToggle = document.querySelector('.drill-cue-button');
    cueToggle.click();
    const cueEnglish = document.querySelector('#drill1Container .drill-row .drill-cue-cell')?.textContent || '';
    const exAfterEnglish = document.querySelector('.p81-example-row .p81-model')?.textContent || '';
    document.querySelector('.drill-cue-button').click();

    return { hiraSelected, cueChanged: cueBefore !== cueEnglish, exUnchanged: exBefore === exAfterEnglish };
  });
  ok(modeResult.hiraSelected === 'true', 'Script Mode switches to Hiragana');
  ok(modeResult.cueChanged && modeResult.exUnchanged, 'English Cues switches Drill cues while leaving Example unchanged');

  // 4. Core judgment, dr2-1-a selectionHelp, Copy Mismatch snapshot, Empty STT protection, wrapping layout
  const logic = await page.evaluate(() => {
    const st = window.practice00State;
    const d1Rows = st.rowsFor(0).flat();
    const r0 = d1Rows[0];
    const acceptedRaw = r0.answerRule?.accepted?.[0] || r0.text;

    // Ensure Auto-Compare ON
    const autoPlay = document.getElementById('autoPlayToggle');
    if (autoPlay && !autoPlay.checked) autoPlay.click();

    let relayCalls = 0;
    let nextScenario = null;
    let lastKey = null;
    window.DrillAudio.playRelay = () => { relayCalls++; };
    window.DrillAudio.startRecordingSession = opts => {
      lastKey = opts.key;
      const handle = { key: opts.key, manual: opts.manual, recordingStarted: true, stopping: false, stop() {}, abort() {} };
      opts.onStart(handle);
      const sc = nextScenario;
      sc._allowEmpty = opts.shouldCreateBlob({ hasValidStt: false, speechStarted: true, audioOnly: false, raw: '', stopReason: 'silence' });
      opts.onComplete({
        key: opts.key,
        manual: opts.manual,
        audioOnly: false,
        recordingStarted: true,
        raw: sc.raw ?? '',
        hasValidStt: Boolean(sc.hasValidStt),
        speechStarted: Boolean(sc.speechStarted),
        protectedBy5sStt: false,
        blob: sc.hasAudio ? new Blob(['x']) : null,
        url: sc.url ?? null,
        hasAudio: Boolean(sc.hasAudio),
        hasNonEmptyChunks: sc.hasNonEmptyChunks !== undefined ? sc.hasNonEmptyChunks : true,
        discard: Boolean(sc.discard),
        stopReason: sc.stopReason || 'silence',
        notice: sc.notice || ''
      });
    };

    const rowEl = i => document.querySelectorAll('#drill1Container .drill-row')[i];
    const recBtn = i => rowEl(i).querySelector('.drill-record-btn');
    const copyBtn0 = () => document.querySelector('#drill1Container .p82-copy-area[data-drill-index="0"] button');

    // (a) Unrecorded empty STT -> not saved, 18.2px notice, no relay
    nextScenario = { speechStarted: true, hasValidStt: false, raw: '', hasAudio: false, url: null, hasNonEmptyChunks: true, discard: false };
    recBtn(0).click();
    const k0 = lastKey;
    const unrecNotice = rowEl(0).querySelector('.result-text .result-notice');
    const emptyUnrec = {
      allowEmpty: nextScenario._allowEmpty,
      saved: st.saved.has(k0),
      copyDisabled: copyBtn0().disabled,
      relayCalls,
      noticeText: unrecNotice?.textContent,
      noticeFs: unrecNotice ? getComputedStyle(unrecNotice).fontSize : null,
      noticeInlineFs: unrecNotice ? unrecNotice.style.fontSize : null,
      hasPlay: Boolean(rowEl(0).querySelector('.play-recording-btn'))
    };

    // (b) Valid STT -> saved + relay + play + translation
    nextScenario = { speechStarted: true, hasValidStt: true, raw: acceptedRaw, hasAudio: true, url: 'blob:p00-smoke-0', hasNonEmptyChunks: true, discard: false };
    recBtn(0).click();
    const listen0 = rowEl(0).querySelector('.drill-listen-btn');
    if (listen0?.classList.contains('is-playing')) listen0.click();
    const validAfter = {
      saved: st.saved.get(k0)?.raw === acceptedRaw && st.saved.get(k0)?.judgment === 'accepted',
      copyEnabled: !copyBtn0().disabled,
      relayCalls
    };

    // (c) Recorded empty STT -> existing answer/play/translation/URL preserved, sub-row 18.2px notice, no relay
    const revokedBefore = window.__revokedUrls.length;
    nextScenario = { speechStarted: true, hasValidStt: false, raw: '', hasAudio: false, url: null, hasNonEmptyChunks: true, discard: false };
    recBtn(0).click();
    const subNotice = rowEl(0).querySelector('.result-sub-row .result-notice');
    const trCtrl0 = rowEl(0).querySelector('.stt-result-actions .translation-control');
    const emptyRec = {
      revokedDelta: window.__revokedUrls.length - revokedBefore,
      savedIntact: st.saved.get(k0)?.raw === acceptedRaw && st.saved.get(k0)?.url === 'blob:p00-smoke-0',
      hasPlay: Boolean(rowEl(0).querySelector('.play-recording-btn')),
      trVisible: Boolean(trCtrl0 && !trCtrl0.hidden),
      subText: subNotice?.textContent,
      subFs: subNotice ? getComputedStyle(subNotice).fontSize : null,
      subInlineFs: subNotice ? subNotice.style.fontSize : null,
      relayCalls
    };

    // (d) Copy Mismatch snapshot (Formal 'します' -> '🔥 ＿します' stays unchanged after switching to Casual)
    nextScenario = { speechStarted: true, hasValidStt: true, raw: 'します', hasAudio: true, url: 'blob:p00-smoke-mm', hasNonEmptyChunks: true, discard: false };
    recBtn(0).click();
    if (listen0?.classList.contains('is-playing')) listen0.click();
    const copyFormal = st.buildCumulativeCopyText82(0);

    // Informal questions use か in the model/TTS; both か and no-か answers are accepted.
    const informalBtn = [...document.querySelectorAll('.compact-settings button')].find(b => b.textContent.includes('Informal'));
    informalBtn.click();
    const informalQuestions = Array.from({length: 16}, (_, i) => st.rowsFor(i).flat()).flat()
      .filter(r => r.question && !r.confirmation && r.text);
    const informalQuestionAudit = informalQuestions.map(r => {
      const noKa = r.text.replace(/か(?=？)/gu, '');
      return {
        id: r.id,
        modelHasKa: /か？(?:.*か？)*$/u.test(r.text),
        ttsHasKa: /か？(?:.*か？)*$/u.test(r.ttsText || r.text),
        withKa: st.classifyAnswer(r.text, r)?.judgment,
        withoutKa: st.classifyAnswer(noKa, r)?.judgment
      };
    });

    // Switch to Casual
    const casualBtn = [...document.querySelectorAll('.compact-settings button')].find(b => b.textContent.includes('Casual'));
    casualBtn.click();
    const copyAfterCasual = st.buildCumulativeCopyText82(0);

    // (e) Casual non-contracted progressive accepted & Casual か mismatch
    const allCasualRows = [0, 1].flatMap(i => st.rowsFor(i).flat());
    const qRow = allCasualRows.find(r => r.question && r.answerRule?.accepted?.some(a => a.includes('住んでる')));
    const casualNonContracted = st.classifyAnswer('いつからウィーンに住んでいる？', qRow)?.judgment;
    const casualWithKa = st.classifyAnswer('いつからウィーンに住んでいるか？', qRow)?.judgment;

    // (f) dr2-1-a selectionHelp cleared on Yes select & unrecorded No switch hides translation
    const ynYes = document.querySelector('#drill1Container .answer-choice[data-answer="yes"]');
    const ynRow = ynYes.closest('tr');
    const helpBefore = ynRow.querySelectorAll('[data-selection-help]').length;
    ynYes.click();
    const helpAfter = ynRow.querySelectorAll('[data-selection-help]').length;
    const ynRecBtn = ynRow.querySelector('.drill-record-btn');
    nextScenario = { speechStarted: true, hasValidStt: true, raw: 'うん、もう飲んだよ', hasAudio: true, url: 'blob:p00-yn-yes', hasNonEmptyChunks: true, discard: false };
    ynRecBtn.click();
    const ynListen = ynRow.querySelector('.drill-listen-btn');
    if (ynListen?.classList.contains('is-playing')) ynListen.click();
    const trAfterYes = !ynRow.querySelector('.stt-result-actions .translation-control').hidden;
    ynRow.querySelector('.answer-choice[data-answer="no"]').click();
    const trAfterUnrecNo = !ynRow.querySelector('.stt-result-actions .translation-control').hidden;

    // (g) Inject long wrapping STT into row 0 for wrap geometry verification
    nextScenario = {
      speechStarted: true,
      hasValidStt: true,
      raw: '今日は朝からずっと図書館で日本語のテストの勉強をしていましたが、まだ全部終わっていません。',
      hasAudio: true,
      url: 'blob:p00-wrap',
      hasNonEmptyChunks: true,
      discard: false
    };
    recBtn(0).click();
    if (listen0?.classList.contains('is-playing')) listen0.click();

    return {
      emptyUnrec, validAfter, emptyRec,
      copyFormal, copyAfterCasual,
      casualNonContracted, casualWithKa,
      informalQuestionCount: informalQuestionAudit.length,
      informalQuestionsAllHaveKa: informalQuestionAudit.length > 0 && informalQuestionAudit.every(a => a.modelHasKa && a.ttsHasKa),
      informalQuestionsAcceptBoth: informalQuestionAudit.length > 0 && informalQuestionAudit.every(a => a.withKa === 'accepted' && a.withoutKa === 'accepted'),
      helpBefore, helpAfter, trAfterYes, trAfterUnrecNo
    };
  });

  ok(logic.emptyUnrec.allowEmpty === false && !logic.emptyUnrec.saved && logic.emptyUnrec.copyDisabled && logic.emptyUnrec.relayCalls === 0 && !logic.emptyUnrec.hasPlay, 'Empty STT (unrecorded): not saved, no play, no relay');
  ok(logic.emptyUnrec.noticeText === 'No transcription available.' && logic.emptyUnrec.noticeFs === '18.2px' && logic.emptyUnrec.noticeInlineFs === '', 'Empty STT (unrecorded): 18.2px CSS notice');
  ok(logic.validAfter.saved && logic.validAfter.copyEnabled && logic.validAfter.relayCalls === 1, 'Valid STT flow saves, enables Copy, triggers relay');
  ok(logic.emptyRec.revokedDelta === 0 && logic.emptyRec.savedIntact && logic.emptyRec.hasPlay && logic.emptyRec.trVisible && logic.emptyRec.relayCalls === 1, 'Empty STT (recorded): preserves saved/URL/play/translation & suppresses relay');
  ok(logic.emptyRec.subText === 'No transcription available.' && logic.emptyRec.subFs === '18.2px' && logic.emptyRec.subInlineFs === '', 'Empty STT (recorded): sub-row 18.2px CSS notice');
  ok(logic.copyFormal.includes('🔥 ＿します') && logic.copyFormal === logic.copyAfterCasual, 'Copy Mismatch uses saved-time candidates across style switch');
  ok(logic.casualNonContracted === 'accepted' && logic.casualWithKa === 'mismatch', `Casual progressive (${logic.casualNonContracted}) / Casual か (${logic.casualWithKa})`);
  ok(logic.informalQuestionCount > 0 && logic.informalQuestionsAllHaveKa, `Informal questions include か in model and TTS (${logic.informalQuestionCount} rows)`);
  ok(logic.informalQuestionsAcceptBoth, `Informal questions accept answers with and without か (${logic.informalQuestionCount} rows)`);
  ok(logic.helpBefore === 2 && logic.helpAfter === 0, `dr2-1-a selectionHelp cleared (${logic.helpBefore} -> ${logic.helpAfter})`);
  ok(logic.trAfterYes === true && logic.trAfterUnrecNo === false, 'dr2-1-a switching to unrecorded No hides translation button');

  // Wrapping STT geometry at 1440px and 600px
  for (const width of [1440, 600]) {
    await setViewportAndSettle(page, width);
    const wrapGeom = await measureLayoutGeometry(
      page,
      '#drill1Container .drill-row',
      '.p81-example-row .p81-model:has(> .translation-control)'
    );
    // P0.0 keeps its mismatch lead chunk as one inline block: the lead starts 8px
    // after mainRow.left, while following wrapped lines start 8px before that lead.
    assertWrappingGeometry(wrapGeom, `[P0.0] wrapped STT ${width}px`, {
      leadOffset: 8,
      continuationOffset: -8
    });
    checks++;
  }

  ok(pageErrors.length === 0, `pageerror count is 0 (got ${pageErrors.length}: ${pageErrors.join('; ')})`);
  await context.close();
  return checks;
}

async function runD00Smoke(browser, port) {
  let checks = 0;
  const ok = (cond, msg) => { assert(cond, `[D0.0] ${msg}`); checks++; };

  const d00Mod = require(path.join(ROOT, 'uebung0.0.js'));
  const d1Item0 = d00Mod.drillsData[0].items[0];
  const deModel = d00Mod.getModel(d1Item0, 'DE');
  // Find a Pattern A/B item with distinct AT/DE regional models for cross-region .uebung-regional-note check
  let regionalRowIndex = -1;
  let regionalAtModel = null;
  let flatIdx = 0;
  for (const drill of d00Mod.drillsData) {
    for (const item of drill.items) {
      const mDe = d00Mod.getModel(item, 'DE');
      const mAt = d00Mod.getModel(item, 'AT');
      if (regionalRowIndex === -1 && mDe && mAt && mDe !== mAt) {
        regionalRowIndex = flatIdx;
        regionalAtModel = mAt;
      }
      flatIdx++;
    }
  }
  ok(regionalRowIndex >= 0 && Boolean(regionalAtModel), `Located cross-region item at index ${regionalRowIndex}`);

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));
  await addCommonMocks(page);

  await page.goto(`http://127.0.0.1:${port}/uebung0.0.html`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelectorAll('#drillsContainer .drill-row').length > 0, null, { timeout: 5000 });

  // 1. Initial render, mock voices suppressing #germanTtsNotice, common SVGs
  const initInfo = await page.evaluate(() => {
    const bulb = document.querySelector('.info-panel-desc .p82-lightbulb-icon');
    const bulbColor = bulb ? getComputedStyle(bulb).color : null;
    const descColor = bulb ? getComputedStyle(bulb.parentElement).color : null;
    const micSvg = document.querySelector('#drillsContainer .drill-record-btn svg');
    const notice = document.getElementById('germanTtsNotice');
    return {
      noticeHidden: Boolean(notice && notice.hidden),
      hasDisplaySvg: Boolean(document.querySelector('.display-short-text-icon')),
      hasDictSvg: Boolean(document.querySelector('.translation-icon-dictionary')),
      bulbRegularClass: Boolean(bulb && bulb.classList.contains('fluent-icon-lightbulb')),
      bulbMatchesTextColor: bulbColor === descColor,
      micWidth: micSvg?.getAttribute('width'),
      germanAltLines: document.querySelectorAll('#drillsContainer .uebung-cue-alt-line').length
    };
  });
  ok(initInfo.noticeHidden, 'Mock German voices suppress #germanTtsNotice banner');
  ok(initInfo.hasDisplaySvg && initInfo.hasDictSvg, 'Display Short Text & Dictionary SVGs rendered');
  ok(initInfo.bulbRegularClass && initInfo.bulbMatchesTextColor, 'Lightbulb 24 Regular uses currentColor');
  ok(initInfo.micWidth === '20', `Mic SVG width is 20 (got ${initInfo.micWidth})`);
  ok(initInfo.germanAltLines >= 2, `German Cues display Pattern A .uebung-cue-alt-line (${initInfo.germanAltLines})`);

  // 2. Layout baseline (Not yet right-aligned + Autostop tooltip + Example row) at 1440px & 600px, Light & Dark
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const width of [1440, 600]) {
      await setViewportAndSettle(page, width);
      const geom = await measureLayoutGeometry(
        page,
        '#drillsContainer .drill-row',
        '.example-box .drill-example-table .example-model-cell:has(> .translation-control)'
      );
      ok(geom.docOverflow <= 0, `Not-yet ${scheme} ${width}px overflow=${geom.docOverflow}`);
      ok(geom.lineRects.length === 1, `Not-yet ${scheme} ${width}px single line`);
      const notYetGap = Math.abs(geom.wrapRect.right - geom.lineRects[0].right);
      ok(notYetGap <= 2, `Not-yet ${scheme} ${width}px right-aligned (gap=${notYetGap.toFixed(1)}px)`);
      ok(geom.exFlexDir === 'row', `Example model flex-direction is row (${geom.exFlexDir})`);
      ok(geom.tipDisplay === 'inline-grid' && !geom.tipHasInlineStyle && geom.tipText.includes('2s of silence.'), `Autostop tooltip CSS grid & 2s of silence.`);
    }
  }
  await page.emulateMedia({ colorScheme: 'light' });
  await page.setViewportSize({ width: 1440, height: 900 });

  // 3. Mode switching: DE/AT/CH, English Cues hiding .uebung-cue-alt-line, Autostop/Auto-Compare .inactive-mode
  const modeInfo = await page.evaluate(() => {
    const deModel = document.querySelector('#drillsContainer .example-model-cell .model-text')?.textContent || '';
    document.querySelector('#germanVarietyControl button[data-value="AT"]').click();
    const atVoice = document.getElementById('voiceSelect').value;
    const atNotice = document.getElementById('voiceRegionNotice');
    const atVoiceNotice = !atNotice.hidden && atNotice.textContent.includes('Google Deutsch (de-DE)');
    const atActive = document.querySelector('#germanVarietyControl button[data-value="AT"]').getAttribute('aria-pressed');
    document.querySelector('#germanVarietyControl button[data-value="CH"]').click();
    const chActive = document.querySelector('#germanVarietyControl button[data-value="CH"]').getAttribute('aria-pressed');
    document.querySelector('#germanVarietyControl button[data-value="DE"]').click();

    // English Cues hides .uebung-cue-alt-line on Drill rows (Example remains German per spec)
    document.querySelector('#drill5Container .drill-cue-button').click();
    const engAltLines = document.querySelectorAll('#drillsContainer .drill-row .uebung-cue-alt-line').length;
    document.querySelector('#drill5Container .drill-cue-button').click();
    const deAltLinesRestored = document.querySelectorAll('#drillsContainer .drill-row .uebung-cue-alt-line').length;

    // Autostop & Auto-Compare OFF toggle .inactive-mode
    const autoRec = document.getElementById('toggleRecordMode');
    const autoPlay = document.getElementById('togglePlaybackMode');
    autoRec.click();
    autoPlay.click();
    const recInactive = document.getElementById('labelAutoRecord').classList.contains('inactive-mode');
    const playInactive = document.getElementById('labelAutoPlay').classList.contains('inactive-mode');
    autoRec.click();
    autoPlay.click();

    return { deModel, atActive, atVoice, atVoiceNotice, chActive, engAltLines, deAltLinesRestored, recInactive, playInactive };
  });
  ok(modeInfo.atActive === 'true' && modeInfo.chActive === 'true', 'Variety switches across DE / AT / CH');
  ok(modeInfo.atVoice === 'Google Deutsch' && modeInfo.atVoiceNotice,
    'AT prefers high-quality de-DE over local de-AT and explains the selected voice');
  ok(modeInfo.engAltLines === 0 && modeInfo.deAltLinesRestored >= 2, `English Cues hides .uebung-cue-alt-line (${modeInfo.engAltLines}) and German restores (${modeInfo.deAltLinesRestored})`);
  ok(modeInfo.recInactive && modeInfo.playInactive, 'Autostop / Auto-Compare OFF toggle .inactive-mode');

  // 4. 3-stage rendering (Accepted + cross-region .uebung-regional-note, Incomplete ellipsis dedup, Mismatch) & Empty STT protection
  const recLogic = await page.evaluate(async ({ expectedDeModel, regionalRowIndex, regionalAtModel }) => {
    // The mock queues completion as a microtask before the click returns.
    const flush = () => Promise.resolve();
    let relayCalls = 0;
    let nextScenario = null;
    window.DrillAudio.playRelay = () => { relayCalls++; };
    window.DrillAudio.startRecordingSession = opts => {
      const handle = { key: opts.key, manual: opts.manual, recordingStarted: true, stopping: false, stop() {}, abort() {} };
      const sc = nextScenario;
      sc._allowEmpty = opts.shouldCreateBlob({ hasValidStt: false, speechStarted: true, audioOnly: false, raw: '', stopReason: 'silence' });
      queueMicrotask(() => {
        opts.onStart(handle);
        opts.onComplete({
          key: opts.key,
          manual: opts.manual,
          audioOnly: false,
          recordingStarted: true,
          raw: sc.raw ?? '',
          hasValidStt: Boolean(sc.hasValidStt),
          speechStarted: Boolean(sc.speechStarted),
          protectedBy5sStt: false,
          blob: sc.hasAudio ? new Blob(['x']) : null,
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

    const rowEl = i => document.querySelectorAll('#drillsContainer .drill-row')[i];
    const recBtn = i => rowEl(i).querySelector('.drill-record-btn');
    const clearRelay = i => {
      const listen = rowEl(i).querySelector('.drill-listen-btn');
      if (listen?.classList.contains('is-playing')) listen.click();
    };
    const copyBtn0 = () => document.querySelector('.uebung-copy-area[data-drill="1"] button');

    // (a) Unrecorded empty STT -> not saved, 18.2px notice, no relay
    nextScenario = { speechStarted: true, hasValidStt: false, raw: '', hasAudio: false, url: null, hasNonEmptyChunks: true, discard: false };
    recBtn(0).click();
    await flush();
    const unrecNotice = rowEl(0).querySelector('.result-text .result-notice');
    const emptyUnrec = {
      allowEmpty: nextScenario._allowEmpty,
      copyDisabled: copyBtn0().disabled,
      relayCalls,
      noticeText: unrecNotice?.textContent,
      noticeFs: unrecNotice ? getComputedStyle(unrecNotice).fontSize : null,
      noticeInlineFs: unrecNotice ? unrecNotice.style.fontSize : null,
      hasPlay: Boolean(rowEl(0).querySelector('.play-recording-btn'))
    };

    // (b) Accepted exact DE model on row 0
    nextScenario = { speechStarted: true, hasValidStt: true, raw: expectedDeModel, hasAudio: true, url: 'blob:d00-acc', hasNonEmptyChunks: true, discard: false };
    recBtn(0).click();
    await flush();
    clearRelay(0);
    const acceptedCheckmark = Boolean(rowEl(0).querySelector('.result-text .fluent-icon-checkmarkFilled, .result-text .feedback-status-accepted, .result-text svg'));
    const acceptedCopyEnabled = !copyBtn0().disabled;

    // (c) Cross-region AT answer under DE mode -> Accepted + .uebung-regional-note
    nextScenario = { speechStarted: true, hasValidStt: true, raw: regionalAtModel, hasAudio: true, url: 'blob:d00-reg', hasNonEmptyChunks: true, discard: false };
    recBtn(regionalRowIndex).click();
    await flush();
    clearRelay(regionalRowIndex);
    const hasRegionalNote = Boolean(rowEl(regionalRowIndex).querySelector('.result-sub-row .uebung-regional-note'));

    // (d) Incomplete with trailing ellipsis -> deduped (must NOT end with "……")
    const prefixWithEllipsis = expectedDeModel.slice(0, 7) + '…';
    nextScenario = { speechStarted: true, hasValidStt: true, raw: prefixWithEllipsis, hasAudio: true, url: 'blob:d00-inc', hasNonEmptyChunks: true, discard: false };
    recBtn(0).click();
    await flush();
    clearRelay(0);
    const incText = [...rowEl(0).querySelector('.result-text').childNodes]
      .filter(n => n.nodeType === Node.TEXT_NODE)
      .map(n => n.textContent)
      .join('');
    const hasFootprints = Boolean(rowEl(0).querySelector('.uebung-incomplete-svg'));

    // (e) Recorded empty STT -> preserves existing answer, play, translation, URL; sub-row 18.2px notice; no relay
    const revokedBefore = window.__revokedUrls.length;
    const relayBeforeEmpty = relayCalls;
    nextScenario = { speechStarted: true, hasValidStt: false, raw: '', hasAudio: false, url: null, hasNonEmptyChunks: true, discard: false };
    recBtn(0).click();
    await flush();
    const subNotice = rowEl(0).querySelector('.result-sub-row .result-notice');
    const trCtrl0 = rowEl(0).querySelector('.stt-result-actions .translation-control');
    const emptyRec = {
      revokedDelta: window.__revokedUrls.length - revokedBefore,
      relayDelta: relayCalls - relayBeforeEmpty,
      stillHasFootprints: Boolean(rowEl(0).querySelector('.uebung-incomplete-svg')),
      hasPlay: Boolean(rowEl(0).querySelector('.play-recording-btn')),
      trVisible: Boolean(trCtrl0 && !trCtrl0.hidden),
      subText: subNotice?.textContent,
      subFs: subNotice ? getComputedStyle(subNotice).fontSize : null,
      subInlineFs: subNotice ? subNotice.style.fontSize : null
    };

    // (f) Long wrapping Mismatch STT for wrap geometry verification + Fire/diff check
    nextScenario = {
      speechStarted: true,
      hasValidStt: true,
      raw: 'Ich fahre heute Nachmittag vielleicht mit dem schnellen Zug nach Hamburg oder München zum Bahnhof.',
      hasAudio: true,
      url: 'blob:d00-wrap',
      hasNonEmptyChunks: true,
      discard: false
    };
    recBtn(0).click();
    await flush();
    clearRelay(0);
    const hasMismatchDiff = Boolean(rowEl(0).querySelector('.result-incorrect, .result-missing'));

    return { emptyUnrec, acceptedCheckmark, acceptedCopyEnabled, hasRegionalNote, incText, hasFootprints, emptyRec, hasMismatchDiff };
  }, { expectedDeModel: deModel, regionalRowIndex, regionalAtModel });

  ok(recLogic.emptyUnrec.allowEmpty === false && recLogic.emptyUnrec.copyDisabled && recLogic.emptyUnrec.relayCalls === 0 && !recLogic.emptyUnrec.hasPlay, 'Empty STT (unrecorded): not saved, no play, no relay');
  ok(recLogic.emptyUnrec.noticeText === 'No transcription available.' && recLogic.emptyUnrec.noticeFs === '18.2px' && recLogic.emptyUnrec.noticeInlineFs === '', 'Empty STT (unrecorded): 18.2px CSS notice');
  ok(recLogic.acceptedCheckmark && recLogic.acceptedCopyEnabled, 'Accepted DE model renders checkmark & enables Copy');
  ok(recLogic.hasRegionalNote, 'Cross-region AT answer under DE mode renders .uebung-regional-note');
  ok(recLogic.hasFootprints && recLogic.incText.endsWith('…') && !recLogic.incText.endsWith('……'), `Incomplete trailing ellipsis deduped ("${recLogic.incText}")`);
  ok(recLogic.emptyRec.revokedDelta === 0 && recLogic.emptyRec.relayDelta === 0 && recLogic.emptyRec.stillHasFootprints && recLogic.emptyRec.hasPlay && recLogic.emptyRec.trVisible, 'Empty STT (recorded): preserves saved/play/translation & suppresses relay');
  ok(recLogic.emptyRec.subText === 'No transcription available.' && recLogic.emptyRec.subFs === '18.2px' && recLogic.emptyRec.subInlineFs === '', 'Empty STT (recorded): sub-row 18.2px CSS notice');
  ok(recLogic.hasMismatchDiff, 'Mismatch renders diff highlights');

  // Wrapping STT geometry at 1440px and 600px
  for (const width of [1440, 600]) {
    await setViewportAndSettle(page, width);
    const wrapGeom = await measureLayoutGeometry(
      page,
      '#drillsContainer .drill-row',
      '.example-box .drill-example-table .example-model-cell:has(> .translation-control)'
    );
    assertWrappingGeometry(wrapGeom, `[D0.0] wrapped STT ${width}px`);
    checks++;
  }

  ok(pageErrors.length === 0, `pageerror count is 0 (got ${pageErrors.length}: ${pageErrors.join('; ')})`);
  await context.close();
  return checks;
}

(async () => {
  const started = Date.now();
  const playwright = resolvePlaywright();
  const executablePath = resolveChromiumExecutable(playwright);
  const { server, port } = await startStaticServer();
  let browser;
  try {
    browser = await playwright.chromium.launch({
      executablePath,
      headless: true,
      args: ['--no-sandbox']
    });
    const [p00Checks, d00Checks] = await Promise.all([
      runP00Smoke(browser, port),
      runD00Smoke(browser, port)
    ]);
    const elapsed = ((Date.now() - started) / 1000).toFixed(1);
    console.log(`PASS: smoke-p00-d00 (P0.0=${p00Checks} checks, D0.0=${d00Checks} checks, ${elapsed}s)`);
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(err => {
  console.error('FAIL: smoke-p00-d00:', err && err.stack ? err.stack : err);
  process.exit(1);
});
