(() => {
    'use strict';

    const example = [
        { role: 'Q', long: '今日は、日曜日ですか。', casual: '今日、日曜日？', question: true },
        { role: 'Y', long: 'はい、日曜日です。', casual: 'うん、日曜日よ。', question: false },
        { role: 'N', long: 'いいえ、日曜日じゃないです。', casual: 'ううん、日曜日じゃないよ。', question: false }
    ];
    const drill = [
        { id: 'p84-d1-1-q', role: 'Q', long: 'おとうとは、大学生ですか。', casual: 'おとうと、大学生？', question: true },
        { id: 'p84-d1-1-y', role: 'Y', long: 'はい、大学生です。', casual: 'うん、大学生よ。', question: false },
        { id: 'p84-d1-1-n', role: 'N', long: 'いいえ、大学生じゃないです。', casual: 'ううん、大学生じゃないよ。', question: false }
    ];

    const $ = (selector, root = document) => root.querySelector(selector);
    let activeUtterance = null;
    let activeButton = null;
    let session = null;
    let preparing = false;
    const saved = new Map();
    const drillViews = new Map();

    function icon(name) {
        if (window.FluentIcons?.create) return window.FluentIcons.create(name, 20);
        const fallback = document.createElement('span');
        fallback.textContent = name === 'mic' ? '🎙️' : name === 'stop' ? '⏹' : '🔊';
        return fallback;
    }

    function makeButton(iconName, label, className, handler) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `example-button ${className}`;
        button.setAttribute('aria-label', label);
        button.append(icon(iconName));
        button.addEventListener('click', handler);
        return button;
    }

    function speak(text, button) {
        if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
        if (activeButton === button) {
            window.speechSynthesis.cancel();
            activeUtterance = null;
            activeButton?.classList.remove('is-playing');
            activeButton = null;
            syncButtons();
            return;
        }
        window.speechSynthesis.cancel();
        activeButton?.classList.remove('is-playing');
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'ja-JP';
        utterance.rate = 0.9;
        const selected = $('#voiceSelect')?.selectedOptions[0]?._voice;
        if (selected) utterance.voice = selected;
        activeUtterance = utterance;
        activeButton = button;
        button.classList.add('is-playing');
        utterance.onend = utterance.onerror = () => {
            if (activeUtterance !== utterance) return;
            activeUtterance = null;
            activeButton?.classList.remove('is-playing');
            activeButton = null;
            syncButtons();
        };
        window.speechSynthesis.speak(utterance);
        syncButtons();
    }

    function normalizeAnswer(text) {
        let value = String(text || '').normalize('NFKC');
        if (window.DrillAnswer?.normalizeJapaneseReadings) {
            value = window.DrillAnswer.normalizeJapaneseReadings(value);
        }
        // The prompt intentionally keeps 弟 in kana; ASR may return the kanji.
        value = value.replace(/弟/gu, 'おとうと').replace(/日曜日/gu, 'にちようび').replace(/大学生/gu, 'だいがくせい');
        return value
            .replace(/[\s\p{P}\p{Z}]/gu, '')
            .replace(/(?:よね|よ|ね)$/u, '');
    }

    function acceptedAnswer(raw, row) {
        const normalized = normalizeAnswer(raw);
        const model = normalizeAnswer(row.casual);
        const candidates = [model];
        if (!row.question && row.role === 'Y' && model.startsWith('うん')) {
            candidates.push(model.slice('うん'.length));
        }
        if (!row.question && row.role === 'N' && model.startsWith('ううん')) {
            const content = model.slice('ううん'.length);
            candidates.push(content, `いや${content}`);
        }
        return candidates.includes(normalized);
    }

    function showResult(key, message = '') {
        const view = drillViews.get(key);
        if (!view) return;
        const savedAnswer = saved.get(key);
        view.result.textContent = message || (savedAnswer ? savedAnswer.raw : '… Not yet');
        view.result.dataset.state = savedAnswer?.accepted ? 'accepted' : savedAnswer ? 'mismatch' : '';
        view.result.title = savedAnswer ? (savedAnswer.accepted ? 'Recorded answer' : 'Recorded answer; model comparison needs review.') : '';
    }

    function syncButtons() {
        const busy = Boolean(session || preparing || activeUtterance);
        document.querySelectorAll('#p84-drill1-rows button').forEach(button => {
            const isCurrentMic = button.classList.contains('drill-record-btn') && button.dataset.key === session?.key;
            button.disabled = busy && !isCurrentMic;
        });
        document.querySelectorAll('#p84-example-1 button').forEach(button => {
            button.disabled = Boolean(session || preparing);
        });
        for (const [key, view] of drillViews) {
            const isCurrent = session?.key === key;
            view.record.replaceChildren(icon(isCurrent ? 'stop' : 'mic'));
            view.record.classList.toggle('stop-btn-active', isCurrent);
            view.record.setAttribute('aria-label', isCurrent ? 'Stop recording' : 'Record answer');
        }
    }

    function renderExample() {
        const root = $('#p84-example-1');
        const pair = document.createElement('div');
        pair.className = 'p84-pair p84-example';
        for (const [side, field, title] of [['long', 'long', 'Long Form'], ['casual', 'casual', 'Casual']]) {
            const column = document.createElement('div');
            column.className = 'p84-side';
            const heading = document.createElement('strong');
            heading.className = 'p84-side-title';
            heading.textContent = title;
            column.append(heading);
            for (const row of example) {
                const line = document.createElement('div');
                line.className = 'p84-line';
                const role = document.createElement('span');
                role.className = 'p84-role';
                role.textContent = row.role;
                const sentence = document.createElement('span');
                sentence.className = 'p84-sentence';
                sentence.textContent = row[field];
                line.append(role, sentence);
                if (side === 'casual') {
                    const listen = makeButton('speaker', `Play Example ${row.role}`, 'ex-audio-btn', () => speak(row.casual, listen));
                    line.append(listen);
                } else {
                    line.append(document.createElement('span'));
                }
                column.append(line);
            }
            pair.append(column);
        }
        root.append(pair);
    }

    function renderDrill() {
        const root = $('#p84-drill1-rows');
        const pair = document.createElement('div');
        pair.className = 'p84-pair';
        for (const [field, title] of [['long', 'Long Form'], ['casual', 'Casual']]) {
            const column = document.createElement('div');
            column.className = 'p84-side';
            const heading = document.createElement('strong');
            heading.className = 'p84-side-title';
            heading.textContent = title;
            column.append(heading);
            for (const row of drill) {
                const line = document.createElement('div');
                line.className = 'p84-line';
                line.dataset.row = row.id;
                const role = document.createElement('span');
                role.className = 'p84-role';
                role.textContent = row.role;
                const sentence = document.createElement('span');
                sentence.className = 'p84-sentence';
                sentence.textContent = row[field];
                line.append(role, sentence);
                if (field === 'casual') {
                    const actions = document.createElement('span');
                    actions.className = 'p84-actions';
                    const listen = makeButton('speaker', `Play Drill 1-1 ${row.role}`, 'drill-listen-btn', () => speak(row.casual, listen));
                    const record = makeButton('mic', `Record Drill 1-1 ${row.role}`, 'drill-record-btn', () => recordAnswer(row, record));
                    record.dataset.key = row.id;
                    actions.append(listen, record);
                    const result = document.createElement('span');
                    result.className = 'p84-result';
                    result.setAttribute('aria-live', 'polite');
                    line.append(actions, result);
                    drillViews.set(row.id, { listen, record, result, row });
                    showResult(row.id);
                } else {
                    line.append(document.createElement('span'));
                }
                column.append(line);
            }
            pair.append(column);
        }
        root.append(pair);
    }

    function recordAnswer(row, button) {
        if (session?.key === row.id) {
            session.stop();
            return;
        }
        if (session || preparing || activeUtterance) return;
        const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!Recognition || !window.MediaRecorder || !window.DrillAudio?.startRecordingSession) {
            showResult(row.id, 'Speech recognition or recording is not supported.');
            return;
        }
        preparing = true;
        showResult(row.id, 'Preparing microphone…');
        syncButtons();
        window.DrillAudio.startRecordingSession({
            key: row.id,
            manual: true,
            lang: 'ja-JP',
            mediaConstraints: { audio: true, skipSpeechWait: true },
            isValidStt: text => Boolean(String(text || '').trim()),
            shouldCreateBlob: ({ hasValidStt }) => hasValidStt,
            onStart(handle) {
                preparing = false;
                session = handle;
                syncButtons();
            },
            onComplete(result) {
                preparing = false;
                session = null;
                if (result.stopReason === 'aborted' || !result.recordingStarted || result.discard) {
                    showResult(row.id, result.notice || 'Recording was not saved.');
                    syncButtons();
                    return;
                }
                const raw = String(result.raw || '').trim();
                if (!result.hasValidStt || !raw) {
                    showResult(row.id, result.notice || 'No transcription available.');
                    syncButtons();
                    return;
                }
                const accepted = acceptedAnswer(raw, row);
                saved.set(row.id, { raw, accepted });
                showResult(row.id);
                syncButtons();
            }
        });
    }

    function initVoices() {
        const select = $('#voiceSelect');
        if (!select || !window.speechSynthesis) return;
        const fill = () => {
            const voices = window.speechSynthesis.getVoices().filter(voice => /^ja(?:-|$)/i.test(voice.lang));
            const current = select.value;
            select.replaceChildren();
            for (const voice of voices) {
                const option = document.createElement('option');
                option.value = voice.voiceURI;
                option.textContent = `${voice.name} (${voice.lang})`;
                option._voice = voice;
                select.append(option);
            }
            if (voices.some(voice => voice.voiceURI === current)) select.value = current;
        };
        fill();
        window.speechSynthesis.addEventListener?.('voiceschanged', fill);
        window.speechSynthesis.onvoiceschanged = fill;
    }

    renderExample();
    renderDrill();
    initVoices();
})();
