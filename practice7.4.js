(() => {
    'use strict';

    const drillConfigs = [
        {
            id: 'drill1',
            titleId: 'p74-drill1-title',
            title: 'Drill 1: Structural Shift',
            instructionParts: ['Convert each sentence from N₁のN₂はAdjです to N₁はN₂がAdjです.'],
            exampleRootId: 'p74Example',
            exampleAriaLabel: 'Example 1',
            containerId: 'drill1Container',
            copyHeader: 'Practice 7.4 — Drill 1: Structural Shift',
            examples: [
                {
                    id: 'p74-ex1',
                    left: 'ぞうのはなは、ながいです。',
                    model: 'ぞうは、はながながいです。',
                    tts: '象は、鼻が長いです。'
                }
            ],
            cards: [
                {
                    id: 'p74-d1-1',
                    num: 1,
                    left: 'ぞうのみみは、大きいです。',
                    model: 'ぞうは、みみが大きいです。',
                    tts: '象は、耳が大きいです。'
                }
            ]
        },
        {
            id: 'drill2',
            titleId: 'p74-drill2-title',
            title: 'Drill 2: Common Collocations',
            instructionParts: [
                'Make a sentence using N₁はN₂がAdjです from each cue.',
                'Notice how N₂＋が specifies the exact meaning of the adjective.'
            ],
            exampleRootId: 'p74Example2',
            exampleAriaLabel: 'Example 2',
            containerId: 'drill2Container',
            copyHeader: 'Practice 7.4 — Drill 2: Common Collocations',
            examples: [
                {
                    id: 'p74-ex2',
                    left: 'たけしさん／せ／高い',
                    model: 'たけしさんは、せが高いです。',
                    tts: 'たけしさんは、背が高いです。'
                }
            ],
            cards: [
                {
                    id: 'p74-d2-1',
                    num: 1,
                    left: 'ともこさん／かみ／ながい',
                    model: 'ともこさんは、かみがながいです。',
                    tts: 'ともこさんは、髪が長いです。'
                }
            ]
        },
        {
            id: 'drill3',
            titleId: 'p74-drill3-title',
            title: 'Drill 3: Target-Taking Adjectives',
            instructionParts: [
                'Make a sentence using N₁はN₂がAdjです from each cue. Adjectives like すき take が to mark the target that is an object in English.'
            ],
            exampleRootId: 'p74Example3',
            exampleAriaLabel: 'Example 3',
            containerId: 'drill3Container',
            copyHeader: 'Practice 7.4 — Drill 3: Target-Taking Adjectives',
            examples: [
                {
                    id: 'p74-ex3',
                    left: 'メアリーさん／日本語／すき',
                    model: 'メアリーさんは、日本語がすきです。',
                    tts: 'メアリーさんは、日本語が好きです。'
                }
            ],
            cards: [
                {
                    id: 'p74-d3-1',
                    num: 1,
                    left: 'たけしさん／コーヒー／すき',
                    model: 'たけしさんは、コーヒーがすきです。',
                    tts: 'たけしさんは、コーヒーが好きです。'
                }
            ]
        }
    ];

    const kanjiMap = [
        ['おおきい', '大きい'],
        ['たかい', '高い'],
        ['にほんご', '日本語']
    ];

    const readingNormalizations = [
        ['日本語', 'にほんご'],
        ['大きい', 'おおきい'],
        ['高い', 'たかい'],
        ['長い', 'ながい'],
        ['好き', 'すき'],
        ['象', 'ぞう'],
        ['鼻', 'はな'],
        ['耳', 'みみ'],
        ['背', 'せ'],
        ['髪', 'かみ']
    ].sort((a, b) => b[0].length - a[0].length);

    const $ = selector => document.querySelector(selector);
    const node = (tag, className, text) => {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (text !== undefined) el.textContent = text;
        return el;
    };

    let scriptMode = 'kanji';
    let manual = false;
    let autoplay = true;
    let activeExButton = null;
    let playingAudio = null;
    let recordingSession = null;
    let preparing = false;
    const saved = new Map();
    const drillViews = new Map();
    const copyButtons = [];

    function displayText(text) {
        let value = String(text ?? '');
        if (scriptMode === 'hiragana') {
            for (const [kana, kanji] of kanjiMap) value = value.replaceAll(kanji, kana);
            return value;
        }
        for (const [kana, kanji] of kanjiMap) value = value.replaceAll(kana, kanji);
        return value;
    }

    function leftText(row) {
        return displayText(row.left);
    }

    function modelText(row) {
        return displayText(row.model);
    }

    function ttsText(row) {
        return row.tts;
    }

    function toHiragana(text) {
        return String(text ?? '').replace(/[ァ-ヶ]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 96));
    }

    function normalizeAnswer(text) {
        const withoutFillers = window.DrillAnswer?.stripSpeechFillers
            ? window.DrillAnswer.stripSpeechFillers(String(text ?? '').trimStart(), 'ja')
            : String(text ?? '').trimStart();
        let value = withoutFillers.normalize('NFKC');
        for (const [kanji, reading] of readingNormalizations) {
            value = value.split(kanji).join(reading);
        }
        if (window.DrillAnswer?.normalizeJapaneseReadings) {
            value = window.DrillAnswer.normalizeJapaneseReadings(value);
        }
        value = toHiragana(value)
            .toLowerCase()
            .replace(/[\s、。,.!！?？「」『』・／/]/gu, '')
            .replace(/(?:よね|よ|ね)$/u, '');
        return value;
    }

    function candidatesForRow(row) {
        return [row.model, row.tts];
    }

    function evaluateAnswerState(raw, row) {
        const normalized = normalizeAnswer(raw);
        if (!normalized) return 'mismatch';
        if (window.DrillAnswer?.classifyThreeStage) {
            const res = window.DrillAnswer.classifyThreeStage(
                raw,
                candidatesForRow(row),
                normalizeAnswer,
                undefined,
                { japanese: { style: 'formal', question: false } }
            );
            return res?.judgment || 'mismatch';
        }
        const cands = candidatesForRow(row).map(normalizeAnswer).filter(Boolean);
        if (cands.includes(normalized)) return 'accepted';
        if (cands.some(c => c.startsWith(normalized))) return 'incomplete';
        return 'mismatch';
    }

    function createExampleArrowSvg() {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', '20');
        svg.setAttribute('height', '20');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        svg.classList.add('p81-arrow-svg');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M13.2 5.3a1 1 0 0 1 1.4 0l6 6a1 1 0 0 1 0 1.4l-6 6a1 1 0 0 1-1.4-1.4l4.3-4.3H4a1 1 0 1 1 0-2h13.5l-4.3-4.3a1 1 0 0 1 0-1.4Z');
        path.setAttribute('fill', 'currentColor');
        svg.append(path);
        return svg;
    }

    function createLightbulbIcon() {
        if (window.FluentIcons?.create) return window.FluentIcons.create('lightbulb', 20, 'p82-lightbulb-icon', 'regular');
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', '20');
        svg.setAttribute('height', '20');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('aria-hidden', 'true');
        svg.classList.add('p82-lightbulb-icon', 'fluent-icon', 'fluent-icon-lightbulb');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M12.000008,2.00139734 C16.0040628,2.00139734 19.249992,5.24733208 19.249992,9.25139734 C19.249992,11.3474567 18.3493333,13.2711054 16.5869535,14.9933011 C16.5100051,15.0685004 16.450441,15.1590617 16.4118457,15.2586031 L16.380373,15.3609016 L15.2492957,20.256497 C15.0265913,21.2204195 14.2034707,21.9187611 13.2302558,21.9933796 L13.0570456,22 L10.9432689,22 C9.95374997,22 9.08791486,21.3549492 8.79629808,20.4232534 L8.75088874,20.2559339 L7.62132399,15.3611533 C7.58904306,15.2212595 7.51728321,15.0935695 7.41456824,14.9932517 C5.73516207,13.3530399 4.83779011,11.5301519 4.75613429,9.54965138 L4.750008,9.25139734 L4.75388322,9.01208292 C4.88014853,5.11879041 8.07602134,2.00139734 12.000008,2.00139734 Z M14.115008,18.4993973 L9.884008,18.4993973 L10.2124755,19.9186446 C10.2831529,20.2249131 10.5356676,20.4507961 10.8400612,20.4929101 L10.9432689,20.5 L13.0570456,20.5 C13.3712985,20.5 13.6481364,20.3048226 13.757662,20.0177756 L13.7877956,19.9188323 L14.115008,18.4993973 Z M12.000008,3.50139734 C8.89821922,3.50139734 6.37007083,5.95741111 6.25416008,9.03084139 L6.250008,9.25139734 L6.25672343,9.52840679 C6.33286952,11.0917695 7.05722352,12.5475342 8.46263227,13.9201432 C8.72676013,14.1781068 8.92266257,14.4964075 9.03423135,14.8463815 L9.08291336,15.0238752 L9.538008,16.9993973 L14.461008,16.9993973 L14.9188729,15.023237 C15.0019013,14.6638695 15.1717664,14.3313678 15.4124215,14.0542893 L15.5385739,13.9205009 C16.9432805,12.547902 17.6671738,11.0920338 17.7432801,9.5284475 L17.749992,9.25139734 L17.7458399,9.03084154 C17.6299291,5.9574112 15.1017833,3.50139734 12.000008,3.50139734 Z');
        path.setAttribute('fill', 'currentColor');
        svg.append(path);
        return svg;
    }

    function icon(name) {
        if (window.FluentIcons?.create) return window.FluentIcons.create(name, 20);
        return node('span', '', name === 'mic' ? '🎙' : name === 'stop' ? '■' : '🔊');
    }

    function button(className, label, iconName, onClick) {
        const el = node('button', className);
        el.type = 'button';
        el.setAttribute('aria-label', label);
        el.append(icon(iconName));
        el.addEventListener('click', onClick);
        return el;
    }

    function stopPlayback() {
        window.speechSynthesis?.cancel();
        if (playingAudio) {
            playingAudio.pause();
            playingAudio.currentTime = 0;
            playingAudio = null;
        }
        if (activeExButton) {
            activeExButton.classList.remove('is-playing');
            const role = activeExButton.dataset.audioRole;
            const restoreIcon = role === 'play-recorded' ? 'playCircle' : 'speaker2';
            activeExButton.replaceChildren(icon(restoreIcon));
            activeExButton = null;
        }
    }

    function speak(text, triggerButton, onDone = null) {
        if (recordingSession || preparing) return;
        if (activeExButton === triggerButton) {
            stopPlayback();
            return;
        }
        stopPlayback();
        if (!window.speechSynthesis) {
            if (onDone) onDone();
            return;
        }
        activeExButton = triggerButton;
        triggerButton.classList.add('is-playing');
        triggerButton.replaceChildren(icon('stop'));
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'ja-JP';
        const voiceSelect = $('#voiceSelect');
        const selectedOption = voiceSelect?.selectedOptions?.[0];
        if (selectedOption?._voice) utter.voice = selectedOption._voice;
        const finish = () => {
            if (activeExButton === triggerButton) stopPlayback();
            if (onDone) onDone();
        };
        utter.onend = utter.onerror = finish;
        window.speechSynthesis.speak(utter);
    }

    function buildExampleRow(row) {
        const line = node('div', 'p81-example-row p81-no-kind');
        const cue = node('span', 'p81-example-cue', leftText(row));
        const arrow = node('span', 'p81-arrow');
        arrow.append(createExampleArrowSvg());
        const listen = button('ex-audio-btn', `Play Example ${row.id}`, 'speaker2', () => speak(ttsText(row), listen));
        listen.dataset.audioRole = 'listen';
        listen.dataset.isExAudio = 'true';
        const model = node('span', 'p81-model p74-model');
        const text = node('span', 'p00-model-text', modelText(row));
        model.append(text);
        line.append(cue, arrow, listen, model);
        return line;
    }

    function appendExample1Notes(exBox) {
        const leftNote = node('span', 'p74-ex1-left-note');
        leftNote.setAttribute('lang', 'en');
        leftNote.innerHTML = 'Left (<code>N₁のN₂はAdj</code>) treats “N₁’s N₂” as one unit; right (<code>N₁はN₂がAdj</code>) keeps N₁ as the topic with は and spotlights N₂ with が.';

        const rightNote = node('div', 'p00-p53-note');
        rightNote.id = 'p74Ex1Note';
        rightNote.setAttribute('lang', 'en');
        rightNote.innerHTML = '<span class="p00-p53-note-label">NOTE</span><span>Like “The elephant’s trunk is long” vs. “As for the elephant, its trunk is long,” you can keep the same topic and continue describing other features without repeating “N₁’s…”.</span>';

        exBox.append(leftNote, rightNote);
    }

    function diffTokens(text) {
        const chars = Array.from(String(text ?? '').normalize('NFKC'));
        const tokens = [];
        for (let i = 0; i < chars.length; i++) {
            const ch = chars[i];
            if (/[\s、。,.!！?？「」『』・]/u.test(ch)) continue;
            tokens.push({ value: normalizeAnswer(ch) || ch, start: i, end: i + 1 });
        }
        return { chars, tokens };
    }

    function findDiff(displayed, references) {
        if (!window.DrillAnswer?.computeMismatchDiff) return null;
        const a = diffTokens(displayed);
        const candidateTokens = (Array.isArray(references) ? references : [])
            .filter(ref => typeof ref === 'string' && ref.trim())
            .map(ref => diffTokens(ref).tokens)
            .filter(tokens => tokens.length);
        const best = window.DrillAnswer.computeMismatchDiff(a.tokens, candidateTokens);
        if (!best) return null;
        const red = new Set();
        const gaps = new Set();
        for (const index of best.redTokenIndexes) {
            const token = a.tokens[index];
            if (token) for (let k = token.start; k < token.end; k++) red.add(k);
        }
        for (const index of best.missingTokenIndexes) {
            gaps.add(index < a.tokens.length ? a.tokens[index].start : a.tokens.length ? a.tokens[a.tokens.length - 1].end : 0);
        }
        return { chars: a.chars, red, gaps, cost: best.cost };
    }

    function showResult(view, text, state = '', notice = '') {
        view.result.classList.remove('not-recorded-yet', 'recording-status');
        view.result.replaceChildren();
        view.result.dataset.state = state;
        if (view.subRow) {
            view.subRow.replaceChildren();
            if (notice) {
                view.subRow.append(node('span', 'result-notice p81-notice', notice));
                view.subRow.hidden = false;
            } else {
                view.subRow.hidden = true;
            }
        }
        updateCopyButtons74();
        if (text === '… Not yet' || text === 'Recording...') {
            view.result.classList.add(text === '… Not yet' ? 'not-recorded-yet' : 'recording-status');
            view.result.textContent = text;
            return;
        }
        if (!state) {
            view.result.textContent = text;
            return;
        }
        const context = modelText(view.row);
        const displayed = window.STTDisplay?.format
            ? window.STTDisplay.format(text, { mode: scriptMode, anchor: view.result, context, page: '7.4' })
            : displayText(text);
        if (state === 'accepted' && window.FeedbackStatus?.appendAccepted) {
            window.FeedbackStatus.appendAccepted(view.result, displayed);
        } else if (state === 'incomplete' && window.FeedbackStatus?.appendIncomplete) {
            window.FeedbackStatus.appendIncomplete(view.result, displayed);
        } else if (state === 'mismatch' && window.FeedbackStatus?.createRetry) {
            const retry = window.FeedbackStatus.createRetry();
            const content = node('span', 'p00-mismatch-content');
            const start = node('span', 'p00-mismatch-start');
            const startText = node('span', 'p00-mismatch-start-text');
            start.append(retry, startText);
            const rest = node('span', 'p00-mismatch-rest');
            let best = findDiff(displayed, candidatesForRow(view.row));
            if (best && window.STTDisplay?.projectDiff) best = window.STTDisplay.projectDiff(best, displayed);
            const chars = best?.chars || Array.from(displayed);
            let leadingCount = 0;
            for (let i = 0; i <= chars.length; i++) {
                if (best?.gaps?.has(i)) {
                    const gap = node('span', 'p00-mismatch-missing', '＿');
                    (leadingCount < 2 ? startText : rest).append(gap);
                }
                if (i === chars.length) break;
                const piece = best?.red?.has(i) ? node('span', 'p00-mismatch-error', chars[i]) : document.createTextNode(chars[i]);
                if (leadingCount < 2) { startText.append(piece); leadingCount++; }
                else rest.append(piece);
            }
            content.append(start);
            if (rest.childNodes.length) content.append(rest);
            view.result.append(content);
        } else {
            view.result.textContent = displayed;
        }
    }

    function playRecorded(view) {
        if (!view.audioUrl || recordingSession || preparing) return;
        if (activeExButton === view.replay) return stopPlayback();
        stopPlayback();
        const audio = new Audio(view.audioUrl);
        playingAudio = audio;
        activeExButton = view.replay;
        view.replay.classList.add('is-playing');
        view.replay.replaceChildren(icon('stop'));
        const finish = () => { if (playingAudio === audio) stopPlayback(); };
        audio.onended = audio.onerror = finish;
        syncControls();
        audio.play().catch(finish);
    }

    function syncControls() {
        const busy = Boolean(recordingSession || preparing);
        for (const view of drillViews.values()) {
            const active = recordingSession?.view === view;
            view.record.disabled = busy && !active;
            view.listen.disabled = busy;
            view.replay.disabled = busy || !view.audioUrl;
            view.replay.hidden = !view.audioUrl;
        }
    }

    function recordAnswer(view) {
        if (recordingSession) {
            if (recordingSession.view === view) recordingSession.stop();
            return;
        }
        if (preparing || !window.DrillAudio?.startRecordingSession) return;
        stopPlayback();
        preparing = true;
        view.result.textContent = 'Preparing microphone...';
        syncControls();

        window.DrillAudio.startRecordingSession({
            lang: 'ja-JP',
            manual,
            onReady: session => {
                preparing = false;
                recordingSession = { view, stop: () => session.stop() };
                view.record.classList.add('stop-btn-active');
                view.record.replaceChildren(icon('stop'));
                showResult(view, 'Recording...');
                syncControls();
            },
            onResult: result => {
                preparing = false;
                recordingSession = null;
                view.record.classList.remove('stop-btn-active');
                view.record.replaceChildren(icon('mic'));
                if (result.audioUrl) {
                    if (view.audioUrl) URL.revokeObjectURL(view.audioUrl);
                    view.audioUrl = result.audioUrl;
                }
                const raw = String(result.transcript || '').trim();
                if (raw) {
                    const state = evaluateAnswerState(raw, view.row);
                    saved.set(view.row.id, { raw, state });
                    showResult(view, raw, state, result.notice || '');
                    syncControls();
                    if (autoplay && view.audioUrl) {
                        speak(ttsText(view.row), view.listen, () => {
                            if (!recordingSession && !preparing) playRecorded(view);
                        });
                    }
                    return;
                }
                showResult(view, '… Not yet', '', result.notice || '');
                syncControls();
            },
            onError: message => {
                preparing = false;
                recordingSession = null;
                view.record.classList.remove('stop-btn-active');
                view.record.replaceChildren(icon('mic'));
                showResult(view, '… Not yet', '', message || 'Recording failed.');
                syncControls();
            }
        });
    }

    function formatLocalDate(date = new Date()) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    function buildCumulativeCopyText74(drillIndex) {
        const target = drillConfigs[drillIndex];
        if (!target) return '';
        const lines = [`${target.copyHeader} — Formal — ${formatLocalDate()}`, ''];
        for (let i = 0; i <= drillIndex; i++) {
            const drill = drillConfigs[i];
            const drillLines = [];
            for (const row of drill.cards) {
                const entry = saved.get(row.id);
                if (!entry?.raw) continue;
                const mark = entry.state === 'accepted' ? '✅' : entry.state === 'incomplete' ? '👣' : '🔥';
                drillLines.push(`${row.num}. ${leftText(row)} → ${mark} ${displayText(entry.raw)}`);
            }
            if (drillLines.length) {
                if (drillIndex > 0) lines.push(drill.copyHeader.replace(/^Practice 7\.4 — /, ''));
                lines.push(...drillLines, '');
            }
        }
        return lines.join('\n').trim();
    }

    function updateCopyButtons74() {
        for (const item of copyButtons) {
            const hasAny = drillConfigs.slice(0, item.index + 1)
                .some(d => d.cards.some(row => Boolean(saved.get(row.id)?.raw)));
            item.button.disabled = !hasAny;
        }
    }

    function render() {
        const container = document.getElementById('drill1Container');
        if (!container) return;
        container.replaceChildren();
        drillViews.clear();
        copyButtons.length = 0;

        drillConfigs.forEach((drill, drillIndex) => {
            const section = node('section', 'practice-section p81-section');
            section.id = drill.id;
            section.setAttribute('aria-labelledby', drill.titleId);

            const exBox = node('div', 'example-box example-text-layout p81-example');
            exBox.id = drill.exampleRootId;
            exBox.setAttribute('aria-label', drill.exampleAriaLabel);
            for (const row of drill.examples) {
                exBox.append(buildExampleRow(row));
            }
            if (drillIndex === 0) appendExample1Notes(exBox);
            section.append(exBox);

            const panel = node('div', 'info-panel info-panel-task1');
            const title = node('span', 'info-panel-title', drill.title);
            title.id = drill.titleId;
            const desc = node('span', 'info-panel-desc');
            desc.append(createLightbulbIcon());
            drill.instructionParts.forEach((part, idx) => {
                if (idx > 0) desc.append(document.createElement('br'));
                desc.append(document.createTextNode(part));
            });
            panel.append(title, desc);
            section.append(panel);

            const drillWrap = node('div', 'p74-drill-list');
            drill.cards.forEach(row => {
                const card = node('div', 'drill-row p81-card');
                const table = node('table', 'recording-table content-record-grid p81-table');
                const body = document.createElement('tbody');
                table.append(body);

                const tr = document.createElement('tr');
                tr.dataset.row = row.id;
                const number = node('td', 'drill-number-cell', `${row.num}.`);
                const cue = node('td', 'prompt-label drill-cue-cell');
                cue.append(node('span', 'p81-cue-words', leftText(row)));

                const controlsCell = node('td', 'p81-controls');
                const controls = node('div', 'recording-controls');
                const actions = node('div', 'recording-actions');
                const listen = button('drill-listen-btn', `Play model answer for ${row.id}`, 'speaker2', () => speak(ttsText(row), listen));
                listen.dataset.audioRole = 'listen';
                const record = button('drill-record-btn', `Record ${row.id}`, 'mic', () => recordAnswer(view));
                record.dataset.audioRole = 'record';
                record.dataset.key = row.id;
                actions.append(listen, record);

                const resultWrap = node('span', 'recording-result');
                const mainRow = node('div', 'result-main-row');
                const result = node('span', 'result-text not-recorded-yet', '… Not yet');
                result.setAttribute('aria-live', 'polite');
                const replay = button('play-recording-btn', `Play recorded answer for ${row.id}`, 'playCircle', () => playRecorded(view));
                replay.dataset.audioRole = 'play-recorded';
                replay.disabled = true;
                replay.hidden = true;
                const sttActions = node('span', 'stt-result-actions');
                sttActions.append(replay);
                const subRow = node('div', 'result-sub-row');
                subRow.hidden = true;
                mainRow.append(sttActions, result);
                resultWrap.append(mainRow, subRow);
                controls.append(actions, resultWrap);
                controlsCell.append(controls);

                const view = { row, listen, record, replay, result, subRow, audioUrl: null };
                drillViews.set(row.id, view);

                const prev = saved.get(row.id);
                if (prev?.raw) showResult(view, prev.raw, prev.state);

                tr.append(number, cue, controlsCell);
                body.append(tr);
                card.append(table);
                drillWrap.append(card);
            });

            const copyWrap = node('div', 'p82-copy-wrap');
            const copyBtn = node('button', 'p82-copy-button');
            copyBtn.type = 'button';
            copyBtn.disabled = true;
            if (window.FluentIcons?.create) copyBtn.append(window.FluentIcons.create('clipboard', 20));
            copyBtn.append(node('span', 'p82-copy-label', 'Copy my sentences'));
            const copyStatus = node('span', 'p82-copy-status');
            copyStatus.setAttribute('role', 'status');
            copyStatus.setAttribute('aria-live', 'polite');
            copyBtn.addEventListener('click', async () => {
                const text = buildCumulativeCopyText74(drillIndex);
                if (!text) return;
                try {
                    await navigator.clipboard?.writeText(text);
                    copyStatus.textContent = 'Copied!';
                    setTimeout(() => { copyStatus.textContent = ''; }, 2000);
                } catch (_) {
                    copyStatus.textContent = 'Copy failed';
                }
            });
            const copyNote = node('div', 'p82-copy-note', 'Copy your drill results to review or share.');
            copyWrap.append(copyBtn, copyStatus, copyNote);
            drillWrap.append(copyWrap);
            copyButtons.push({ index: drillIndex, button: copyBtn });

            section.append(drillWrap);
            container.append(section);
        });
        updateCopyButtons74();
    }

    function setScriptMode(mode) {
        if (mode !== 'kanji' && mode !== 'hiragana') return;
        scriptMode = mode;
        const scriptCtrl = $('#scriptModeControl');
        scriptCtrl?.querySelectorAll('button[data-value]').forEach(btn => {
            const selected = btn.dataset.value === mode;
            btn.classList.toggle('is-selected', selected);
            btn.setAttribute('aria-pressed', String(selected));
        });
        render();
    }

    function initSettings() {
        const scriptCtrl = $('#scriptModeControl');
        if (scriptCtrl) {
            scriptCtrl.addEventListener('click', event => {
                const btn = event.target.closest('button[data-value]');
                if (!btn || recordingSession || preparing || btn.dataset.value === scriptMode) return;
                stopPlayback();
                setScriptMode(btn.dataset.value);
            });
        }

        [
            ['#toggleRecordMode', '#labelAutoRecord', on => { manual = !on; }],
            ['#togglePlaybackMode', '#labelAutoPlay', on => { autoplay = on; }]
        ].forEach(([inputSel, labelSel, onChange]) => {
            const input = $(inputSel);
            if (!input) return;
            input.checked = true;
            onChange(true);
            input.addEventListener('change', () => {
                onChange(input.checked);
                $(labelSel)?.classList.toggle('active-mode', input.checked);
                $(labelSel)?.classList.toggle('inactive-mode', !input.checked);
            });
        });

        window.DrillTooltips?.initGuideTooltips({
            selector: '.practice82-page .p82-guide-tip-wrap',
            ignoreSelector: '#p82SttGuideBtn, #p82SttGuideClose'
        });
    }

    function initVoices() {
        const select = $('#voiceSelect');
        if (!select || !window.speechSynthesis) return;
        const fill = () => {
            const current = select.value;
            select.replaceChildren();
            for (const voice of window.speechSynthesis.getVoices().filter(item => /^ja(?:-|$)/i.test(item.lang))) {
                const option = document.createElement('option');
                option.value = voice.voiceURI;
                option.textContent = `${voice.name} (${voice.lang})`;
                option._voice = voice;
                select.append(option);
            }
            if ([...select.options].some(option => option.value === current)) select.value = current;
        };
        fill();
        window.speechSynthesis.addEventListener?.('voiceschanged', fill);
        window.speechSynthesis.onvoiceschanged = fill;
    }

    window.__practice74Test = Object.freeze({
        drillConfigs,
        leftText,
        modelText,
        ttsText,
        displayText,
        normalizeAnswer,
        evaluateAnswerState,
        getScriptMode: () => scriptMode,
        setScriptMode,
        saved,
        buildCumulativeCopyText74
    });

    render();
    initSettings();
    initVoices();
})();
