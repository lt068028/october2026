(() => {
    'use strict';

    // Stage 1 intentionally contains only Example 1 and Drill 1-1.
    // Each Drill cue is the complete Long Form prompt; its Casual answer is never rendered.
    const exampleRows = [
        { role: 'Q', long: '今日は、日曜日ですか。', casual: '今日、日曜日？' },
        { role: 'A', answer: 'yes', long: 'はい、日曜日です。', casual: 'うん、日曜日よ。' },
        { role: 'A', answer: 'no', long: 'いいえ、日曜日じゃないです。', casual: 'ううん、日曜日じゃないよ。' }
    ];
    const drillRows = [
        { id: 'p84-d1-1-q', role: 'Q', long: 'おとうとは、大学生ですか。', casual: 'おとうと、大学生？' },
        { id: 'p84-d1-1-y', role: 'Y', long: 'はい、大学生です。', casual: 'うん、大学生よ。' },
        { id: 'p84-d1-1-n', role: 'N', long: 'いいえ、大学生じゃないです。', casual: 'ううん、大学生じゃないよ。' }
    ];
    const kanjiMap = [
        ['きょう', '今日'], ['にちようび', '日曜日'], ['だいがくせい', '大学生']
    ];
    const $ = (selector, root = document) => root.querySelector(selector);
    let scriptMode = 'kanji';
    let activeUtterance = null;
    let activeExButton = null;
    let recordingSession = null;
    let preparing = false;
    const drillViews = new Map();

    function displayText(text) {
        let value = text;
        for (const [kana, kanji] of kanjiMap) {
            value = scriptMode === 'hiragana'
                ? value.replaceAll(kanji, kana)
                : value.replaceAll(kana, kanji);
        }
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
        activeExButton?.classList.remove('is-playing');
        activeExButton = null;
        syncControls();
    }

    function speak(text, buttonElement) {
        if (!window.speechSynthesis || !window.SpeechSynthesisUtterance || recordingSession || preparing) return;
        if (activeExButton === buttonElement) return stopPlayback();
        stopPlayback();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'ja-JP';
        utterance.rate = 0.9;
        const voice = $('#voiceSelect')?.selectedOptions[0]?._voice;
        if (voice) utterance.voice = voice;
        activeUtterance = utterance;
        activeExButton = buttonElement;
        buttonElement.classList.add('is-playing');
        utterance.onend = utterance.onerror = () => {
            if (activeUtterance !== utterance) return;
            activeUtterance = null;
            activeExButton?.classList.remove('is-playing');
            activeExButton = null;
            syncControls();
        };
        window.speechSynthesis.speak(utterance);
        syncControls();
    }

    function renderExample() {
        const root = $('#p84Example');
        root.replaceChildren();
        for (const row of exampleRows) {
            const line = document.createElement('div');
            line.className = 'p81-example-row p84-has-kind';
            const role = document.createElement('span');
            role.className = 'example-label-title p81-kind p84-example-kind';
            if (row.answer) role.dataset.keepAnswerRole = 'true';
            role.textContent = row.role;
            const cue = document.createElement('span');
            cue.className = 'p81-example-cue';
            cue.textContent = displayText(row.long);
            const arrow = document.createElement('span');
            arrow.className = 'p81-arrow';
            arrow.textContent = '→';
            const contents = document.createDocumentFragment();
            contents.append(icon('speaker2'));
            if (row.answer && window.AnswerIcons?.create) contents.append(window.AnswerIcons.create(row.answer, true));
            const listen = button('ex-audio-btn', `Play Casual Example ${row.answer || 'question'}`, 'speaker2', () => speak(row.casual, listen));
            listen.replaceChildren(contents);
            listen.dataset.isExAudio = 'true';
            if (row.answer) listen.dataset.answer = row.answer;
            const model = document.createElement('span');
            model.className = 'p81-model p84-model';
            model.textContent = displayText(row.casual);
            line.append(role, cue, arrow, listen, model);
            root.append(line);
        }
        window.ConversationDisplay?.format();
    }

    function normalizeAnswer(text) {
        let value = String(text || '').normalize('NFKC');
        if (window.DrillAnswer?.normalizeJapaneseReadings) value = window.DrillAnswer.normalizeJapaneseReadings(value);
        return value.replace(/弟/gu, 'おとうと').replace(/日曜日/gu, 'にちようび').replace(/大学生/gu, 'だいがくせい')
            .replace(/[\s\p{P}\p{Z}]/gu, '');
    }

    function acceptedAnswer(raw, row) {
        const actual = normalizeAnswer(raw);
        const expected = normalizeAnswer(row.casual);
        const candidates = [expected];
        if (row.role === 'Y' && expected.startsWith('うん')) candidates.push(expected.slice(2));
        if (row.role === 'N' && expected.startsWith('ううん')) {
            const content = expected.slice(3);
            candidates.push(content, `いや${content}`);
        }
        return candidates.includes(actual);
    }

    function showResult(view, text, state = '') {
        view.result.textContent = text;
        view.result.dataset.state = state;
    }

    function playRecorded(view) {
        if (!view.audioUrl) return;
        const audio = new Audio(view.audioUrl);
        audio.play().catch(() => {});
    }

    function syncControls() {
        const locked = Boolean(recordingSession || preparing || activeUtterance);
        document.querySelectorAll('#drill1Container .p81-controls button').forEach(control => {
            const isCurrentMic = control.classList.contains('drill-record-btn') && control.dataset.key === recordingSession?.key;
            control.disabled = locked && !isCurrentMic && control !== activeExButton;
        });
        document.querySelectorAll('#p84Example .ex-audio-btn').forEach(control => { control.disabled = Boolean(recordingSession || preparing); });
        const playbackLock = Boolean(recordingSession || preparing || activeUtterance);
        const voiceSelect = $('#voiceSelect');
        if (voiceSelect) voiceSelect.disabled = playbackLock;
        document.querySelectorAll('#scriptModeControl button').forEach(control => { control.disabled = playbackLock; });
        for (const view of drillViews.values()) {
            const isCurrent = recordingSession?.key === view.row.id;
            view.record.replaceChildren(icon(isCurrent ? 'stop' : 'mic'));
            view.record.classList.toggle('stop-btn-active', isCurrent);
            view.record.setAttribute('aria-label', isCurrent ? 'Stop recording' : `Record Drill 1-1 ${view.row.role}`);
        }
    }

    function recordAnswer(view) {
        const row = view.row;
        if (recordingSession?.key === row.id) return recordingSession.stop();
        if (recordingSession || preparing || activeUtterance) return;
        if (!(window.SpeechRecognition || window.webkitSpeechRecognition) || !window.MediaRecorder || !window.DrillAudio?.startRecordingSession) {
            showResult(view, 'Speech recognition or recording is not supported.');
            return;
        }
        preparing = true;
        showResult(view, 'Preparing microphone…');
        syncControls();
        window.DrillAudio.startRecordingSession({
            key: row.id, manual: true, lang: 'ja-JP',
            mediaConstraints: { audio: true, skipSpeechWait: true },
            isValidStt: text => Boolean(String(text || '').trim()),
            shouldCreateBlob: ({ hasValidStt }) => hasValidStt,
            onStart(handle) { preparing = false; recordingSession = handle; syncControls(); },
            onComplete(result) {
                preparing = false;
                recordingSession = null;
                if (result.stopReason === 'aborted' || !result.recordingStarted || result.discard) {
                    showResult(view, result.notice || 'Recording was not saved.');
                } else if (!result.hasValidStt || !String(result.raw || '').trim()) {
                    showResult(view, result.notice || 'No transcription available.');
                } else {
                    const raw = String(result.raw).trim();
                    view.audioUrl = result.url || null;
                    view.replay.disabled = !view.audioUrl;
                    view.replay.hidden = !view.audioUrl;
                    showResult(view, raw, acceptedAnswer(raw, row) ? 'accepted' : 'mismatch');
                }
                syncControls();
            }
        });
    }

    function renderDrill() {
        const root = $('#drill1Container');
        root.replaceChildren();
        const card = document.createElement('div');
        card.className = 'drill-row p81-card';
        const table = document.createElement('table');
        table.className = 'recording-table p81-table';
        const body = document.createElement('tbody');
        table.append(body);
        drillRows.forEach((row, index) => {
            const tr = document.createElement('tr');
            tr.dataset.row = row.id;
            if (index === 0) {
                const number = document.createElement('td');
                number.className = 'drill-number-cell';
                number.rowSpan = drillRows.length;
                number.textContent = '1.';
                tr.append(number);
            }
            const cue = document.createElement('td');
            cue.className = 'prompt-label drill-cue-cell';
            const role = document.createElement('span');
            role.className = 'example-label-title p81-kind p84-drill-kind';
            if (row.role !== 'Q') role.dataset.keepAnswerRole = 'true';
            role.textContent = row.role === 'Q' ? 'Q' : 'A';
            const longCue = document.createElement('span');
            longCue.className = 'p81-cue-words';
            longCue.textContent = displayText(row.long);
            cue.append(role, longCue);

            const controlsCell = document.createElement('td');
            controlsCell.className = 'p81-controls';
            const controls = document.createElement('div');
            controls.className = 'recording-controls';
            const actions = document.createElement('div');
            actions.className = 'recording-actions';
            const listenContents = document.createDocumentFragment();
            listenContents.append(icon('speaker2'));
            if (row.role !== 'Q' && window.AnswerIcons?.create) listenContents.append(window.AnswerIcons.create(row.role === 'Y' ? 'yes' : 'no', true));
            const listen = button('drill-listen-btn', `Play Casual model answer ${row.role}`, 'speaker2', () => speak(row.casual, listen));
            listen.replaceChildren(listenContents);
            listen.dataset.audioRole = 'listen';
            if (row.role !== 'Q') listen.dataset.answer = row.role === 'Y' ? 'yes' : 'no';
            const record = button('drill-record-btn', `Record Drill 1-1 ${row.role}`, 'mic', () => recordAnswer(view));
            record.dataset.audioRole = 'record';
            record.dataset.key = row.id;
            actions.append(listen, record);
            const resultWrap = document.createElement('span');
            resultWrap.className = 'recording-result';
            const mainRow = document.createElement('div');
            mainRow.className = 'result-main-row';
            const result = document.createElement('span');
            result.className = 'result-text';
            result.setAttribute('aria-live', 'polite');
            result.textContent = '… Not yet';
            const replay = button('play-recording-btn', `Play recorded answer ${row.role}`, 'speaker2', () => playRecorded(view));
            replay.disabled = true;
            replay.hidden = true;
            mainRow.append(replay, result);
            resultWrap.append(mainRow);
            controls.append(actions, resultWrap);
            controlsCell.append(controls);
            tr.append(cue, controlsCell);
            body.append(tr);
            const view = { row, listen, record, result, replay, audioUrl: null };
            drillViews.set(row.id, view);
        });
        card.append(table);
        root.append(card);
        window.ConversationDisplay?.format();
    }

    function initScriptMode() {
        const control = $('#scriptModeControl');
        control?.addEventListener('click', event => {
            const buttonElement = event.target.closest('button[data-value]');
            if (!buttonElement) return;
            scriptMode = buttonElement.dataset.value;
            control.querySelectorAll('button[data-value]').forEach(button => {
                const selected = button === buttonElement;
                button.classList.toggle('is-selected', selected);
                button.setAttribute('aria-pressed', String(selected));
            });
            renderExample();
            renderDrill();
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

    renderExample();
    renderDrill();
    initScriptMode();
    initVoices();
})();
