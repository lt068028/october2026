(() => {
    'use strict';

    const drillConfigs = [
        {
            id: 'drill1',
            exampleRootId: 'p92Example',
            containerId: 'drill1Container',
            examples: [
                { id: 'p92-ex1', dict: 'する', te: 'して', ta: 'した' }
            ],
            cards: [
                { id: 'p92-d1-1', dict: 'くる', te: 'きて', ta: 'きた' }
            ]
        }
    ];

    function drillCards(drill) {
        return drill.cards || [];
    }

    const answerReadingMap = [
        ['きて', '来て'],
        ['きた', '来た'],
        ['くる', '来る'],
        ['して', '為て'],
        ['した', '為た'],
        ['する', '為る']
    ];

    const $ = (selector, root = document) => root.querySelector(selector);
    let manual = false;
    let autoplay = true;
    let activeUtterance = null;
    let activeExButton = null;
    let recordingSession = null;
    let preparing = false;
    let playingAudio = null;
    const saved = new Map();
    const drillViews = new Map();

    function cueText(row) {
        return row.dict;
    }

    function modelText(row) {
        return `${row.te}／${row.ta}`;
    }

    function displayHiragana(text) {
        let value = String(text || '');
        for (const [kana, kanji] of answerReadingMap) value = value.replaceAll(kanji, kana);
        return value;
    }

    function icon(name) {
        if (window.FluentIcons?.create) return window.FluentIcons.create(name, 20);
        const span = document.createElement('span');
        span.textContent = name === 'mic' ? '🎙' : name === 'stop' ? '■' : '🔊';
        return span;
    }

    function button(className, label, iconName, onClick) {
        const element = document.createElement('button');
        element.type = 'button';
        element.className = `example-button ${className}`;
        element.setAttribute('aria-label', label);
        element.dataset.audioRole = className.includes('record') ? 'record' : 'listen';
        element.append(icon(iconName));
        element.addEventListener('click', onClick);
        return element;
    }

    function stopPlayback() {
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        activeUtterance = null;
        if (playingAudio) { playingAudio.pause(); playingAudio = null; }
        activeExButton?.classList.remove('is-playing');
        activeExButton = null;
        syncControls();
    }

    function speak(text, buttonElement, onDone = null) {
        if (!window.speechSynthesis || !window.SpeechSynthesisUtterance || recordingSession || preparing) return;
        if (buttonElement && activeExButton === buttonElement && !onDone) return stopPlayback();
        stopPlayback();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'ja-JP';
        utterance.rate = 0.9;
        const voice = $('#voiceSelect')?.selectedOptions[0]?._voice;
        if (voice) utterance.voice = voice;
        activeUtterance = utterance;
        activeExButton = buttonElement;
        buttonElement?.classList.add('is-playing');
        utterance.onend = utterance.onerror = () => {
            if (activeUtterance !== utterance) return;
            activeUtterance = null;
            buttonElement?.classList.remove('is-playing');
            if (activeExButton === buttonElement) activeExButton = null;
            syncControls();
            onDone?.();
        };
        syncControls();
        window.speechSynthesis.speak(utterance);
    }

    function createExampleArrowSvg() {
        const NS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('width', '28');
        svg.setAttribute('height', '28');
        svg.setAttribute('viewBox', '0 0 28 28');
        svg.setAttribute('fill', '#F28C28');
        svg.setAttribute('stroke', '#F28C28');
        svg.setAttribute('stroke-width', '1');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.setAttribute('aria-hidden', 'true');
        svg.style.display = 'inline-block';
        svg.style.verticalAlign = 'middle';
        const path = document.createElementNS(NS, 'path');
        path.setAttribute('d', 'M15.7048 4.28868C15.312 3.9005 14.6788 3.90428 14.2906 4.29713C13.9025 4.68998 13.9062 5.32313 14.2991 5.71132L21.6753 13H4C3.44772 13 3 13.4477 3 14C3 14.5523 3.44772 15 4 15H21.673L14.2991 22.2864C13.9062 22.6746 13.9025 23.3078 14.2906 23.7006C14.6788 24.0935 15.312 24.0972 15.7048 23.7091L24.6318 14.888C25.127 14.3987 25.127 13.5991 24.6318 13.1097L15.7048 4.28868Z');
        path.setAttribute('fill', '#F28C28');
        path.setAttribute('stroke', '#F28C28');
        path.setAttribute('stroke-width', '1');
        path.setAttribute('stroke-linejoin', 'round');
        svg.append(path);
        return svg;
    }

    function createLightbulbIcon() {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        svg.setAttribute('width', '20');
        svg.setAttribute('height', '20');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('class', 'p82-lightbulb-icon fluent-icon fluent-icon-lightbulb');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M12 2a7.25 7.25 0 0 1 4.48 12.94c-.28.22-.48.54-.55.89l-.45 2.17H8.52l-.45-2.17a1.75 1.75 0 0 0-.55-.89A7.25 7.25 0 0 1 12 2Zm0 1.5a5.75 5.75 0 0 0-3.55 10.27c.59.46 1 1.12 1.15 1.85l.15.73h4.5l.15-.73c.15-.73.56-1.39 1.15-1.85A5.75 5.75 0 0 0 12 3.5ZM8.76 19h6.48l-.24 1.15A2.25 2.25 0 0 1 12.8 22h-1.6a2.25 2.25 0 0 1-2.2-1.85L8.76 19Zm1.83 1.5c.14.3.44.5.81.5h1.2c.37 0 .67-.2.81-.5h-2.82Z');
        path.setAttribute('fill', 'currentColor');
        svg.append(path);
        return svg;
    }

    function node(tag, className = '', text = '') {
        const e = document.createElement(tag);
        e.className = className;
        e.textContent = text;
        return e;
    }

    function buildExampleRow(row) {
        const line = document.createElement('div');
        line.className = 'p81-example-row';
        const cue = document.createElement('span');
        cue.className = 'p81-example-cue';
        cue.textContent = cueText(row);
        const arrow = document.createElement('span');
        arrow.className = 'p81-arrow';
        arrow.append(createExampleArrowSvg());
        const exIcon = node('span', 'ex-audio-icon');
        exIcon.append(icon('speaker2'));
        const listen = button('ex-audio-btn', `Play Example ${row.id}`, 'speaker2', () => speak(modelText(row), listen));
        listen.replaceChildren(exIcon);
        listen.dataset.isExAudio = 'true';
        const model = document.createElement('span');
        model.className = 'p81-model p92-model';
        const modelTextEl = node('span', 'p00-model-text', modelText(row));
        model.append(modelTextEl);
        line.append(cue, arrow, listen, model);
        return line;
    }

    function renderExample() {
        for (const drill of drillConfigs) {
            const root = document.getElementById(drill.exampleRootId);
            if (!root) continue;
            root.replaceChildren();
            for (const row of drill.examples) {
                root.append(buildExampleRow(row));
            }
        }
    }

    function normalizeAnswer(text) {
        let value = String(text || '').normalize('NFKC');
        if (window.DrillAnswer?.normalizeJapaneseReadings) {
            value = window.DrillAnswer.normalizeJapaneseReadings(value);
        }
        for (const [kana, kanji] of answerReadingMap) value = value.replaceAll(kanji, kana);
        return value.replace(/[\s\p{P}\p{Z}／]/gu, '');
    }

    function candidatesForRow(row) {
        return [modelText(row), normalizeAnswer(modelText(row))];
    }

    function evaluateAnswerState(raw, row) {
        const actual = normalizeAnswer(raw);
        if (!actual) return 'mismatch';
        const teNorm = normalizeAnswer(row.te);
        const taNorm = normalizeAnswer(row.ta);
        const pairNorm = teNorm + taNorm;
        if (actual === pairNorm) return 'accepted';
        if (
            actual === teNorm ||
            actual === taNorm ||
            (actual.length > 0 && actual.length < pairNorm.length && pairNorm.startsWith(actual))
        ) {
            return 'incomplete';
        }
        return 'mismatch';
    }

    const INCOMPLETE_TIPS = ['Getting closer!', 'Almost there!', 'Keep it up!', 'Nice flow!', 'Great start!'];
    const FOOTPRINTS_PATHS = [
        'M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z',
        'M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z',
        'M16 17h4',
        'M4 13h4'
    ];
    function createFootprintsSvg() {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: '25', height: '25', 'aria-hidden': 'true', focusable: 'false', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) {
            svg.setAttribute(k, v);
        }
        svg.classList.add('p82-incomplete-svg');
        for (const d of FOOTPRINTS_PATHS) {
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', d);
            svg.append(path);
        }
        return svg;
    }

    function diffTokens(text) {
        const chars = Array.from(String(text || '').normalize('NFKC'));
        const tokens = [];
        for (let i = 0; i < chars.length; i++) {
            const norm = normalizeAnswer(chars[i]);
            for (const c of norm) tokens.push({ value: c, start: i, end: i + 1 });
        }
        return { chars, tokens };
    }

    function findDiff(actual, references) {
        if (!window.DrillAnswer?.computeMismatchDiff) return null;
        const a = diffTokens(actual);
        const candidateTokens = (Array.isArray(references) ? references : [])
            .filter(ref => typeof ref === 'string' && ref.trim())
            .map(ref => diffTokens(ref).tokens)
            .filter(tokens => tokens.length);
        const best = window.DrillAnswer.computeMismatchDiff(a.tokens, candidateTokens);
        if (!best) return null;
        const red = new Set(), gaps = new Set();
        for (const index of best.redTokenIndexes) {
            const token = a.tokens[index];
            if (token) for (let k = token.start; k < token.end; k++) red.add(k);
        }
        for (const index of best.missingTokenIndexes) {
            gaps.add(index < a.tokens.length ? a.tokens[index].start : a.tokens.length ? a.tokens[a.tokens.length - 1].end : 0);
        }
        return { chars: a.chars, red, gaps, cost: best.cost, candidateIndex: best.candidateIndex };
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
        updateCopyButtons92();
        if (text === '… Not yet') {
            view.result.classList.add('not-recorded-yet');
            view.result.textContent = text;
            return;
        }
        if (text === 'Recording...') {
            view.result.classList.add('recording-status');
            view.result.textContent = text;
            return;
        }
        if (!state) {
            view.result.textContent = text;
            return;
        }
        const displayed = displayHiragana(
            window.STTDisplay?.format
                ? window.STTDisplay.format(text, { mode: 'hiragana', anchor: view.result, context: modelText(view.row), page: '9.2' })
                : text
        );
        if (state === 'accepted' && window.FeedbackStatus?.appendAccepted) {
            window.FeedbackStatus.appendAccepted(view.result, displayed);
        } else if (state === 'incomplete') {
            const mark = node('span', 'p82-incomplete-mark custom-tip-wrap');
            mark.tabIndex = 0;
            mark.append(createFootprintsSvg());
            const tip = node('span', 'custom-tip-box', INCOMPLETE_TIPS[Math.floor(Math.random() * INCOMPLETE_TIPS.length)]);
            tip.setAttribute('role', 'tooltip');
            mark.append(tip);
            const reroll = () => {
                tip.textContent = INCOMPLETE_TIPS[Math.floor(Math.random() * INCOMPLETE_TIPS.length)];
                window.DrillTooltips?.position(mark, tip);
            };
            mark.addEventListener('mouseenter', reroll);
            mark.addEventListener('focus', reroll);
            const cleanText = displayed.trimEnd();
            const trailingEllipsis = /(?:…|\.\.\.)$/.test(cleanText) ? cleanText : cleanText + '…';
            view.result.append(mark, document.createTextNode(trailingEllipsis));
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
        if (!view.audioUrl) return;
        if (recordingSession || preparing) return;
        if (activeExButton === view.replay) return stopPlayback();
        stopPlayback();
        const audio = new Audio(view.audioUrl);
        playingAudio = audio;
        activeExButton = view.replay;
        view.replay.classList.add('is-playing');
        const finish = () => { if (playingAudio === audio) stopPlayback(); };
        audio.onended = audio.onerror = finish;
        syncControls();
        audio.play().catch(finish);
    }

    function syncControls() {
        const locked = Boolean(recordingSession || preparing || activeUtterance || playingAudio);
        document.querySelectorAll('.p81-controls button').forEach(control => {
            const isCurrentMic = control.classList.contains('drill-record-btn') && control.dataset.key === recordingSession?.key;
            control.disabled = locked && !isCurrentMic && control !== activeExButton;
        });
        document.querySelectorAll('.ex-audio-btn').forEach(control => { control.disabled = Boolean(recordingSession || preparing); });
        const playbackLock = Boolean(recordingSession || preparing || activeUtterance || playingAudio);
        const voiceSelect = $('#voiceSelect');
        if (voiceSelect) voiceSelect.disabled = playbackLock;
        ['#toggleRecordMode', '#togglePlaybackMode'].forEach(sel => { const el = $(sel); if (el) el.disabled = playbackLock; });
        for (const view of drillViews.values()) {
            view.replay.disabled = !view.audioUrl || (locked && activeExButton !== view.replay);
            const isCurrent = recordingSession?.key === view.row.id;
            view.record.replaceChildren(icon(isCurrent ? 'stop' : 'mic'));
            view.record.classList.toggle('stop-btn-active', isCurrent);
            const rowLabel = view.row.id.replace(/^p92-d(\d+)-(\d+)$/, 'Drill $1-$2');
            view.record.setAttribute('aria-label', isCurrent ? 'Stop recording' : `Record ${rowLabel}`);
        }
        updateCopyButtons92();
    }

    function recordAnswer(view) {
        const row = view.row;
        if (recordingSession?.key === row.id) return recordingSession.stop();
        if (recordingSession || preparing) return;
        stopPlayback();
        if (!(window.SpeechRecognition || window.webkitSpeechRecognition) || !window.MediaRecorder || !window.DrillAudio?.startRecordingSession) {
            showResult(view, 'Speech recognition or recording is not supported.');
            return;
        }
        preparing = true;
        showResult(view, 'Preparing microphone...');
        syncControls();
        const isValidStt = text => {
            const stripped = window.DrillAnswer?.stripLeadingJapaneseFillers
                ? window.DrillAnswer.stripLeadingJapaneseFillers(String(text || ''))
                : String(text || '');
            return Boolean(normalizeAnswer(stripped));
        };
        window.DrillAudio.startRecordingSession({
            key: row.id,
            manual,
            lang: 'ja-JP',
            protectValidStt5s: true,
            mediaConstraints: { audio: true },
            isValidStt,
            shouldCreateBlob: ({ hasValidStt }) => hasValidStt,
            restartErrorNotice: 'Could not restart recognition.',
            onStart(handle) {
                preparing = false;
                recordingSession = handle;
                showResult(view, 'Recording...');
                syncControls();
            },
            onComplete(result) {
                const wasPreparing = preparing;
                preparing = false;
                recordingSession = null;
                const previous = saved.get(row.id);
                if (result.stopReason === 'aborted') {
                    if (result.url && result.url !== previous?.url) URL.revokeObjectURL(result.url);
                    showResult(view, previous?.raw || '… Not yet', previous?.state || '');
                } else if (wasPreparing || !result.recordingStarted || result.discard) {
                    if (result.url && result.url !== previous?.url) URL.revokeObjectURL(result.url);
                    showResult(view, previous?.raw || '… Not yet', previous?.state || '', result.notice || '');
                } else if (!result.hasValidStt || !String(result.raw || '').trim()) {
                    if (result.url && result.url !== previous?.url) URL.revokeObjectURL(result.url);
                    const notice = result.notice || (result.hasNonEmptyChunks ? 'No transcription available.' : 'Recording error.');
                    showResult(view, previous?.raw || '… Not yet', previous?.state || '', notice);
                } else {
                    const raw = String(result.raw).trim();
                    if (view.audioUrl && view.audioUrl !== result.url) URL.revokeObjectURL(view.audioUrl);
                    view.audioUrl = result.url || null;
                    const state = evaluateAnswerState(raw, row);
                    saved.set(row.id, { raw, url: view.audioUrl, state });
                    view.replay.disabled = !view.audioUrl;
                    view.replay.hidden = !view.audioUrl;
                    showResult(view, raw, state, result.notice || '');
                    syncControls();
                    if (autoplay && view.audioUrl) {
                        speak(modelText(row), view.listen, () => {
                            if (!recordingSession && !preparing) playRecorded(view);
                        });
                    }
                    return;
                }
                syncControls();
            }
        });
    }

    function renderDrill() {
        drillViews.clear();
        for (const drill of drillConfigs) {
            const root = document.getElementById(drill.containerId);
            if (!root) continue;
            root.replaceChildren();
            const groupRoot = document.createElement('div');
            groupRoot.className = 'p85-drill-cue-group';
            groupRoot.dataset.contentLayoutGroup = `${drill.id}-0`;

            drillCards(drill).forEach((row, displayIndex) => {
                const card = document.createElement('div');
                card.className = 'drill-row p81-card';
                const table = document.createElement('table');
                table.className = 'recording-table p81-table';
                const body = document.createElement('tbody');
                table.append(body);

                const tr = document.createElement('tr');
                tr.dataset.row = row.id;
                const number = document.createElement('td');
                number.className = 'drill-number-cell';
                number.textContent = `${displayIndex + 1}.`;

                const cue = document.createElement('td');
                cue.className = 'prompt-label drill-cue-cell';
                const cueSpan = document.createElement('span');
                cueSpan.className = 'p81-cue-words';
                cueSpan.textContent = cueText(row);
                cue.append(cueSpan);

                const controlsCell = document.createElement('td');
                controlsCell.className = 'p81-controls';
                const controls = document.createElement('div');
                controls.className = 'recording-controls';
                const actions = document.createElement('div');
                actions.className = 'recording-actions';
                const recordLabel = row.id.replace(/^p92-d(\d+)-(\d+)$/, 'Drill $1-$2');
                const listen = button('drill-listen-btn', `Play model answer for ${recordLabel}`, 'speaker2', () => speak(modelText(row), listen));
                listen.dataset.audioRole = 'listen';
                const record = button('drill-record-btn', `Record ${recordLabel}`, 'mic', () => recordAnswer(view));
                record.dataset.audioRole = 'record';
                record.dataset.key = row.id;
                actions.append(listen, record);

                const resultWrap = document.createElement('span');
                resultWrap.className = 'recording-result';
                const mainRow = document.createElement('div');
                mainRow.className = 'result-main-row';
                const result = document.createElement('span');
                result.className = 'result-text not-recorded-yet';
                result.setAttribute('aria-live', 'polite');
                result.textContent = '… Not yet';
                const replay = button('play-recording-btn', `Play recorded answer for ${recordLabel}`, 'playCircle', () => playRecorded(view));
                replay.disabled = true;
                replay.hidden = true;
                const sttActions = document.createElement('span');
                sttActions.className = 'stt-result-actions';
                sttActions.append(replay);
                const subRow = document.createElement('div');
                subRow.className = 'result-sub-row';
                subRow.hidden = true;
                mainRow.append(sttActions, result);
                resultWrap.append(mainRow, subRow);
                controls.append(actions, resultWrap);
                controlsCell.append(controls);
                tr.append(number, cue, controlsCell);
                body.append(tr);

                const view = { row, listen, record, result, subRow, replay, audioUrl: null };
                const previous = saved.get(row.id);
                if (previous) {
                    view.audioUrl = previous.url;
                    replay.hidden = !previous.url;
                    replay.disabled = !previous.url;
                    showResult(view, previous.raw, previous.state);
                }
                drillViews.set(row.id, view);
                card.append(table);
                groupRoot.append(card);
            });
            root.append(groupRoot);
        }
        mountCopyAreas92();
    }

    const COPY92_HEADERS = [
        'Practice 9.2 — Drill 1: Irregular Verbs — Dictionary to て-form / た-form'
    ];

    function getCopy92Date() {
        const now = new Date();
        return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    }

    function copyRawWithMissingMarkers(raw, diff) {
        if (!diff || !diff.gaps || !diff.gaps.size) return raw;
        const rawChars = Array.from(String(raw));
        const normalizedLengths = rawChars.map(char => Array.from(char.normalize('NFKC')).length);
        const insertions = new Set();
        for (const gap of diff.gaps) {
            let normalizedIndex = 0;
            let rawIndex = 0;
            while (rawIndex < rawChars.length && normalizedIndex < gap) {
                normalizedIndex += normalizedLengths[rawIndex];
                rawIndex += 1;
            }
            insertions.add(rawIndex);
        }
        let output = '';
        for (let index = 0; index <= rawChars.length; index += 1) {
            if (insertions.has(index)) output += '＿';
            if (index < rawChars.length) output += rawChars[index];
        }
        return output;
    }

    function entriesFor92(si) {
        const entries = [];
        const drill = drillConfigs[si];
        if (!drill) return entries;
        drillCards(drill).forEach((row, index) => {
            const entry = saved.get(row.id);
            const raw = entry?.raw;
            if (typeof raw !== 'string' || !raw.trim()) return;
            const status = entry.state;
            const mark = status === 'accepted' ? '✅ ' : status === 'incomplete' ? '👣 ' : status === 'mismatch' ? '🔥 ' : '';
            const copyRaw = status === 'mismatch'
                ? copyRawWithMissingMarkers(raw, findDiff(raw, candidatesForRow(row)))
                : raw;
            entries.push((index + 1) + '. ' + mark + copyRaw);
        });
        return entries;
    }

    function buildCumulativeCopyText92(targetSi, dateOverride) {
        const dateStr = dateOverride || getCopy92Date();
        const blocks = [];
        for (let i = 0; i <= targetSi; i += 1) {
            const entries = entriesFor92(i);
            if (!entries.length) continue;
            blocks.push(COPY92_HEADERS[i] + ' — ' + dateStr + '\n' + entries.join('\n'));
        }
        return blocks.join('\n\n');
    }

    function updateCopyButtons92() {
        for (let si = 0; si < drillConfigs.length; si += 1) {
            const hasOwn = entriesFor92(si).length > 0;
            const area = document.querySelector('.p82-copy-area[data-drill-index="' + si + '"]');
            const btn = area?.querySelector('.p82-copy-button');
            if (!btn) continue;
            btn.disabled = Boolean(recordingSession || preparing) || !hasOwn;
            btn.style.setProperty('cursor', btn.disabled ? 'default' : 'pointer', 'important');
        }
    }

    function mountCopyAreas92() {
        for (let si = 0; si < drillConfigs.length; si += 1) {
            const group = document.getElementById(drillConfigs[si].containerId);
            if (!group) continue;
            const cards = group.querySelectorAll(':scope > .p85-drill-cue-group > .drill-row');
            const lastCard = [...cards].at(-1);
            if (!lastCard) continue;
            let area = group.querySelector(':scope > .p82-copy-area[data-drill-index="' + si + '"]');
            if (!area) {
                area = document.createElement('div');
                area.className = 'p82-copy-area';
                area.style.display = 'flex';
                area.style.flexDirection = 'column';
                area.style.alignItems = 'flex-end';
                area.style.textAlign = 'right';
                area.dataset.drillIndex = String(si);
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'example-button p82-copy-button';
                btn.dataset.keepPlayback = 'true';
                if (window.FluentIcons) {
                    btn.append(window.FluentIcons.create('clipboard', 20, 'p82-copy-icon'));
                }
                btn.append(node('span', '', 'Copy my sentences'));
                const help = document.createElement('span');
                help.className = 'p82-copy-help';
                help.textContent = 'Copy your drill results to review or share.';
                let timer = null;
                btn.addEventListener('click', async () => {
                    if (recordingSession || preparing) return;
                    const copyText = buildCumulativeCopyText92(si);
                    if (!copyText) return;
                    const labelSpan = btn.querySelector('span');
                    try {
                        await navigator.clipboard.writeText(copyText);
                        if (labelSpan) labelSpan.textContent = 'Copied';
                        clearTimeout(timer);
                        timer = setTimeout(() => {
                            if (labelSpan) labelSpan.textContent = 'Copy my sentences';
                        }, 2000);
                    } catch (_) {
                        // Do not change label on failure
                    }
                });
                area.append(btn, help);
            }
            group.querySelectorAll(':scope > .p82-copy-area[data-drill-index="' + si + '"]').forEach(other => {
                if (other !== area) other.remove();
            });
            if (lastCard.nextElementSibling !== area) lastCard.after(area);
        }
        updateCopyButtons92();
    }

    function initSettings() {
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

    window.__practice92Test = Object.freeze({
        drillConfigs,
        cueText,
        modelText,
        displayHiragana,
        normalizeAnswer,
        evaluateAnswerState,
        saved,
        buildCumulativeCopyText92
    });

    renderExample();
    document.querySelectorAll('.info-panel-desc').forEach(desc => {
        if (!desc.querySelector('.p82-lightbulb-icon')) desc.prepend(createLightbulbIcon());
    });
    renderDrill();
    initSettings();
    initVoices();
})();
