// Practice 9.6 — Drill 3. Page-owned content and grading; shared audio lifecycle.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const node = (tag, cls = '', text = '') => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== '') el.textContent = text;
    return el;
};
const escapeHTML = value => String(value).replace(/[&<>"']/g, ch => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[ch]);
let scriptMode = 'kanji';
let speechStyle = 'formal';
let hintMode = 'hover';
let manual = false;
let autoCompare = true;
let preparing = false;
let session = null;
let utterance = null;
let activeAudio = null;
let activeButton = null;
let relayButtons = [];
let playbackGeneration = 0;
const saved = new Map();
const views = new Map();
let preferredVoice = null;

const vocabulary = {
    yesterday: {kanji:'きのう', hira:'きのう', en:'yesterday'},
    coffee: {kanji:'コーヒー', hira:'コーヒー', en:'coffee'},
    drink: {kanji:'飲む', hira:'のむ', en:'drink'},
    today: {kanji:'今日', hira:'きょう', en:'today'},
    already: {kanji:'もう', hira:'もう', en:'already'},
    no: {kanji:'いいえ', hira:'いいえ', en:'no'},
    notyet: {kanji:'まだ', hira:'まだ', en:'not yet'},
    newspaper: {kanji:'新聞', hira:'しんぶん', en:'newspaper'},
    read: {kanji:'読む', hira:'よむ', en:'read'},
    dogwalk: {kanji:'いぬのさんぽ', hira:'いぬのさんぽ', en:'dog walk'},
    do: {kanji:'する', hira:'する', en:'do'},
    takewalk: {kanji:'さんぽする', hira:'さんぽする', en:'take a walk'},
    gym: {kanji:'ジム', hira:'ジム', en:'gym'},
    exercise: {kanji:'うんどう', hira:'うんどう', en:'exercise'},
    doexercise: {kanji:'うんどうする', hira:'うんどうする', en:'do exercise'},
    family: {kanji:'かぞく', hira:'かぞく', en:'family'},
    talk: {kanji:'話す', hira:'はなす', en:'talk'}
};
const readingPairs = [
    ['昨日','きのう'], ['今日','きょう'], ['新聞','しんぶん'], ['犬','いぬ'],
    ['散歩','さんぽ'], ['ジム','ジム'], ['運動','うんどう'], ['家族','かぞく'],
    ['飲む','のむ'], ['飲みませんでした','のみませんでした'], ['飲まなかった','のまなかった'],
    ['飲みました','のみました'], ['飲んだ','のんだ'], ['飲んでいません','のんでいません'],
    ['飲んでいない','のんでいない'], ['飲んでない','のんでない'],
    ['読む','よむ'], ['読みませんでした','よみませんでした'], ['読まなかった','よまなかった'],
    ['読みました','よみました'], ['読んだ','よんだ'], ['読んでいません','よんでいません'],
    ['読んでいない','よんでいない'], ['読んでない','よんでない'],
    ['しませんでした','しませんでした'], ['しなかった','しなかった'], ['しました','しました'],
    ['した','した'], ['していません','していません'], ['していない','していない'],
    ['してない','してない'], ['話す','はなす'], ['話しませんでした','はなしませんでした'],
    ['話さなかった','はなさなかった'], ['話しました','はなしました'], ['話した','はなした'],
    ['話していません','はなしていません'], ['話していない','はなしていない'],
    ['話してない','はなしてない'], ['家族と','かぞくと']
];
readingPairs.forEach(([kanji, hira]) => STTDisplay.register(kanji, hira));
const readingMap = new Map(readingPairs);
function toHiragana(text) {
    let value = String(text);
    for (const [kanji, hira] of [...readingMap].sort((a,b) => b[0].length-a[0].length)) {
        value = value.split(kanji).join(hira);
    }
    return value;
}
function toKana(text) {
    return scriptMode === 'kanji' ? String(text) : toHiragana(text);
}
const verbs = {
    drink: {
        cue:'飲む', pastNegative:{formal:'飲みませんでした',plain:'飲まなかった'},
        past:{formal:'飲みました',plain:'飲んだ'},
        progressive:{formal:'飲んでいません',plain:'飲んでいない',casual:'飲んでない'},
        progressiveNegative:{formal:'でいません',plain:'でいない',casual:'でない'}
    },
    read: {
        cue:'読む', pastNegative:{formal:'読みませんでした',plain:'読まなかった'},
        past:{formal:'読みました',plain:'読んだ'},
        progressive:{formal:'読んでいません',plain:'読んでいない',casual:'読んでない'},
        progressiveNegative:{formal:'でいません',plain:'でいない',casual:'でない'}
    },
    do: {
        cue:'する', pastNegative:{formal:'しませんでした',plain:'しなかった'},
        past:{formal:'しました',plain:'した'},
        progressive:{formal:'していません',plain:'していない',casual:'してない'},
        progressiveNegative:{formal:'ていません',plain:'ていない',casual:'てない'}
    },
    talk: {
        cue:'話す', pastNegative:{formal:'話しませんでした',plain:'話さなかった'},
        past:{formal:'話しました',plain:'話した'},
        progressive:{formal:'話していません',plain:'話していない',casual:'話してない'},
        progressiveNegative:{formal:'ていません',plain:'ていない',casual:'てない'}
    }
};
const drills = [
    {
        id:'d1', qCue:['yesterday','newspaper','read','today','already','read'],
        aCue:['no','notyet','read'], verb:'read', qBefore:'新聞を、'
    },
    {
        id:'d2', qCue:['yesterday','dogwalk','do','today','already','do'],
        aCue:['no','notyet','takewalk'], verb:'do', qBefore:'いぬのさんぽを、', answerPrefix:'さんぽ'
    },
    {
        id:'d3', qCue:['yesterday','gym','exercise','do','today','already','do'],
        aCue:['no','notyet','doexercise'], verb:'do', qBefore:'ジムで、うんどうを、', answerPrefix:'うんどう'
    },
    {
        id:'d4', qCue:['yesterday','family','talk','today','already','talk'],
        aCue:['no','notyet','talk'], verb:'talk', qBefore:'かぞくと、'
    }
];
const example = {
    id:'ex', qCue:['yesterday','coffee','drink','today','already','drink'],
    aCue:['no','notyet','drink'], verb:'drink', qBefore:'コーヒーを、'
};
function negativeWord() {
    return speechStyle === 'formal' ? 'いいえ' : 'ううん';
}
function questionText(item) {
    const verb = verbs[item.verb];
    const pastNegative = speechStyle === 'formal' ? verb.pastNegative.formal : verb.pastNegative.plain;
    const past = speechStyle === 'formal' ? verb.past.formal : verb.past.plain;
    const end = speechStyle === 'formal' ? 'か。' : '？';
    return 'きのう、' + item.qBefore + pastNegative + 'ね。今日は、もう、' + past + end;
}
function answerText(item) {
    const verb = verbs[item.verb];
    const form = speechStyle === 'formal' ? verb.progressive.formal
        : speechStyle === 'casual' ? verb.progressive.casual : verb.progressive.plain;
    return negativeWord() + '、まだ、' + (item.answerPrefix || '') + form + (speechStyle === 'casual' ? 'よ。' : '。');
}
function modelFor(item) {
    return {q:questionText(item), a:answerText(item)};
}
function normalized(raw) {
    let value = String(raw ?? '').normalize('NFKC');
    value = DrillAnswer.collapseAdjacentRepeats(value);
    value = DrillAnswer.stripSpeechFillers(value, 'ja');
    value = toHiragana(value);
    value = value.replace(/[ァ-ヶ]/g, ch => String.fromCharCode(ch.charCodeAt(0)-0x60));
    value = value.replace(/[\p{P}\p{Z}\s]/gu, '');
    value = value.replace(/(?:よね|よ|ね)$/u, '');
    if (speechStyle === 'casual') value = DrillAnswer.canonicalizeCasualProgressive(value);
    return value;
}
function allowedAnswers(item) {
    const verb = verbs[item.verb];
    const progressive = speechStyle === 'formal' ? verb.progressive.formal
        : speechStyle === 'casual' ? verb.progressive.casual : verb.progressive.plain;
    const prefix = negativeWord();
    const target = (item.answerPrefix || '') + progressive;
    const forms = new Set(['まだです', prefix + 'まだです', 'まだ' + target, prefix + 'まだ' + target]);
    if (speechStyle === 'casual') {
        forms.add('まだ' + (item.answerPrefix || '') + verb.progressive.plain);
        forms.add(prefix + 'まだ' + (item.answerPrefix || '') + verb.progressive.plain);
    }
    return [...forms].map(normalized);
}
function partialAnswers(item) {
    const verb = verbs[item.verb];
    const forms = speechStyle === 'formal'
        ? [verb.progressive.formal]
        : speechStyle === 'casual'
            ? [verb.progressive.casual, verb.progressive.plain]
            : [verb.progressive.plain];
    return forms.map(form => normalized((item.answerPrefix || '') + form));
}
function evaluateAnswer(raw, item, role = 'a') {
    const value = normalized(raw);
    if (!value) return 'mismatch';
    if (role === 'q') {
        const expected = normalized(modelFor(item).q);
        if (value === expected) return 'accepted';
        if (expected.startsWith(value)) return 'incomplete';
        return 'mismatch';
    }
    if (allowedAnswers(item).includes(value)) return 'accepted';
    const prefix = normalized(negativeWord());
    if (value === prefix || value === 'まだ' || value === prefix + 'まだ' ||
        partialAnswers(item).some(form => form.startsWith(value.replace(/^.*?まだ/u, '')) && value.includes('まだ'))) {
        return 'incomplete';
    }
    if (value.startsWith('まだ') && partialAnswers(item).some(form => form.startsWith(value.slice(2)))) {
        return 'incomplete';
    }
    if (partialAnswers(item).some(form => form.startsWith(value))) return 'incomplete';
    if (value.startsWith(prefix) && ('まだ' + partialAnswers(item)[0]).startsWith(value.slice(prefix.length))) return 'incomplete';
    return 'mismatch';
}
function cueWord(id) {
    const word = vocabulary[id];
    const label = toKana(word.kanji);
    if (hintMode === 'off') return '<span class="target-word">' + escapeHTML(label) + '</span>';
    if (hintMode === 'display') {
        return '<span class="target-word">' + escapeHTML(label) + '</span><span class="vocab-inline"><span>' +
            escapeHTML(word.kanji) + '</span><span>' + escapeHTML(word.en) + '</span></span>';
    }
    return '<span class="tooltip-wrap" tabindex="0" data-tip-escape="true" aria-label="' +
        escapeHTML(word.kanji + ', ' + word.en) + '"><span class="target-word">' + escapeHTML(label) +
        '</span><span class="tooltip-tip"><span class="p96-tip-ja">' + escapeHTML(word.kanji) +
        '</span><span class="p96-tip-en">' + escapeHTML(word.en) + '</span></span></span>';
}
function minusIcon() {
    return '<svg class="p96-negative-marker" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="0.78em" height="0.78em" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="6.1" fill="none" stroke="var(--semantic-negative-color)" stroke-width="1.5"/><path d="M4.5 8h7" fill="none" stroke="var(--semantic-negative-color)" stroke-width="1.5" stroke-linecap="round"/></svg>';
}
function renderCue(ids, isAnswer) {
    let markedVerb = false;
    const html = ids.map((id, index) => {
        const word = cueWord(id);
        const isVerb = isAnswer ? index === ids.length - 1 : (
            !markedVerb && ['drink','read','do','talk'].includes(id)
        );
        if (isVerb) markedVerb = true;
        return word + (isVerb ? minusIcon() : '');
    });
    return html.join('<span class="p96-cue-separator"> / </span>');
}
function modelMarkup(text, kind, item) {
    const display = toKana(text);
    const verb = verbs[item.verb];
    let negative = '';
    if (kind === 'q') {
        negative = toKana(speechStyle === 'formal' ? verb.pastNegative.formal.slice(verb.pastNegative.formal.indexOf('ません')) : 'なかった');
    } else {
        negative = toKana(verb.progressiveNegative[speechStyle === 'formal' ? 'formal' : speechStyle === 'casual' ? 'casual' : 'plain']);
    }
    const start = display.indexOf(negative);
    let output = '';
    let cursor = 0;
    if (kind === 'a') {
        const still = display.indexOf('まだ');
        if (still >= 0) {
            output += escapeHTML(display.slice(0, still)) +
                SemanticDisplay.highlightHTML('まだ', 'grammar-highlight');
            cursor = still + 2;
        }
    }
    if (start >= cursor) {
        output += escapeHTML(display.slice(cursor, start)) +
            SemanticDisplay.highlightHTML(negative, 'semantic-negative') +
            escapeHTML(display.slice(start + negative.length));
        return output;
    }
    return escapeHTML(display);
}
function createButton(iconName, label, action, tip = '') {
    const button = node('button', 'example-button');
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.dataset.audioRole = iconName === 'mic' ? 'record' : 'listen';
    if (window.FluentIcons) button.append(window.FluentIcons.create(iconName, iconName === 'mic' ? 23 : 20));
    else button.textContent = iconName === 'mic' ? '🎙' : '🔊';
    button.addEventListener('click', action);
    if (tip) {
        button.classList.add('custom-tip-wrap');
        button.dataset.tipEscape = 'true';
        const help = node('span', 'custom-tip-box', tip);
        help.setAttribute('role', 'tooltip');
        button.append(help);
    }
    return button;
}
function restoreButton(button) {
    if (!button) return;
    button.classList.remove('is-playing', 'p96-relay-stop');
    if (button._p96OriginalNodes) {
        button.replaceChildren(...button._p96OriginalNodes);
        delete button._p96OriginalNodes;
    }
    if (button._p96OriginalLabel !== undefined) {
        button.setAttribute('aria-label', button._p96OriginalLabel);
        delete button._p96OriginalLabel;
    }
    button.disabled = false;
}
function stopPlayback(natural = false) {
    playbackGeneration += 1;
    DrillAudio.invalidatePlayback();
    if (utterance) {
        utterance.onend = null;
        utterance.onerror = null;
        try { window.speechSynthesis?.cancel(); } catch (_) {}
    }
    utterance = null;
    if (activeAudio) {
        activeAudio.onended = null;
        activeAudio.onerror = null;
        try { activeAudio.pause(); activeAudio.currentTime = 0; activeAudio.src = ''; } catch (_) {}
    }
    activeAudio = null;
    if (activeButton) restoreButton(activeButton);
    activeButton = null;
    relayButtons.forEach(restoreButton);
    relayButtons = [];
    sync();
}
function markPlaying(button) {
    if (!button) return;
    activeButton = button;
    button._p96OriginalNodes = [...button.childNodes];
    button._p96OriginalLabel = button.getAttribute('aria-label');
    button.classList.add('is-playing');
    button.replaceChildren(window.FluentIcons ? window.FluentIcons.create('stop', 20, '', 'regular') : document.createTextNode('■'));
    button.setAttribute('aria-label', '再生を停止');
    button.disabled = false;
    sync();
}
function markRelayPlaying(view) {
    relayButtons = [view.listen, view.record].filter(Boolean);
    relayButtons.forEach(button => {
        button._p96OriginalNodes = [...button.childNodes];
        button._p96OriginalLabel = button.getAttribute('aria-label');
        button.classList.add('is-playing', 'p96-relay-stop');
        button.replaceChildren(window.FluentIcons ? window.FluentIcons.create('stop', 20, '', 'regular') : document.createTextNode('■'));
        button.setAttribute('aria-label', '比較再生を停止');
        button.disabled = false;
    });
}
function speak(text, button, done, relay = false) {
    if (!relay) {
        if (activeButton === button && button) {
            stopPlayback();
            return;
        }
        stopPlayback();
    }
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
        if (done) done();
        return;
    }
    const currentGeneration = playbackGeneration;
    const utteranceNow = new SpeechSynthesisUtterance(text);
    utteranceNow.lang = 'ja-JP';
    utteranceNow.rate = 0.9;
    if (preferredVoice) utteranceNow.voice = preferredVoice;
    utterance = utteranceNow;
    if (!relay) markPlaying(button);
    let finished = false;
    const finish = () => {
        if (finished || currentGeneration !== playbackGeneration || utterance !== utteranceNow) return;
        finished = true;
        utteranceNow.onend = null;
        utteranceNow.onerror = null;
        if (relay) utterance = null;
        else stopPlayback(true);
        done?.();
    };
    utteranceNow.onend = finish;
    utteranceNow.onerror = finish;
    DrillAudio.speak(utteranceNow);
}
function playRecording(key, button) {
    const entry = saved.get(key);
    if (!entry?.url || session || preparing) return;
    if (activeButton === button) {
        stopPlayback();
        return;
    }
    stopPlayback();
    const generation = playbackGeneration;
    const audio = new Audio(entry.url);
    activeAudio = audio;
    markPlaying(button);
    sync();
    const done = () => {
        if (generation === playbackGeneration) stopPlayback(true);
    };
    audio.onended = done;
    audio.onerror = done;
    DrillAudio.play(audio, done);
}
function makeIncompleteIcon() {
    const host = node('span', 'p96-incomplete custom-tip-wrap');
    host.tabIndex = 0;
    host.dataset.tipEscape = 'true';
    host.setAttribute('aria-label', 'Incomplete');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const [key, value] of Object.entries({
        viewBox:'0 0 24 24', width:'24', height:'24', fill:'none', stroke:'currentColor',
        'stroke-width':'2', 'stroke-linecap':'round', 'stroke-linejoin':'round', 'aria-hidden':'true'
    })) svg.setAttribute(key, value);
    for (const d of [
        'M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z',
        'M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z',
        'M16 17h4', 'M4 13h4'
    ]) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', d);
        svg.append(path);
    }
    host.append(svg);
    const tip = node('span', 'custom-tip-box', 'A required part of the answer is missing.');
    tip.setAttribute('role', 'tooltip');
    host.append(tip);
    return host;
}
function showResult(key, notice = '') {
    const view = views.get(key);
    if (!view) return;
    const entry = saved.get(key);
    view.result.replaceChildren();
    view.correction.replaceChildren();
    view.correction.hidden = true;
    if (session?.key === key) {
        view.result.classList.add('recording-status');
        view.result.textContent = 'Recording...';
        return;
    }
    view.result.classList.remove('recording-status', 'not-recorded-yet');
    if (entry?.raw) {
        const display = STTDisplay.format(entry.raw, {
            mode:scriptMode, anchor:view.result, context:entry.modelText || view.modelText, page:'9.6'
        });
        if (entry.status === 'accepted') {
            FeedbackStatus.appendAccepted(view.result, display);
        } else if (entry.status === 'incomplete') {
            view.result.append(makeIncompleteIcon(), document.createTextNode(display));
        } else {
            view.result.textContent = display;
            FeedbackStatus.setMismatch(view.correction);
            view.correction.hidden = false;
        }
    } else if (notice) {
        view.result.textContent = notice;
    } else {
        view.result.textContent = '… Not yet';
        view.result.classList.add('not-recorded-yet');
    }
    if (entry?.url) {
        const play = createButton('playCircle', '録音を再生', () => playRecording(key, play));
        play.classList.add('play-recording-btn');
        play.dataset.audioRole = 'play';
        view.mainRow.append(play);
    }
    if (notice && entry?.raw) {
        view.notice.textContent = notice;
        view.notice.hidden = false;
    } else {
        view.notice.hidden = true;
        view.notice.textContent = '';
    }
}
function buildCopyText() {
    const entries = [];
    let index = 0;
    for (const item of drills) {
        for (const role of ['q', 'a']) {
            const key = item.id + '-' + role;
            const entry = saved.get(key);
            if (!entry || typeof entry.raw !== 'string' || !entry.raw.trim()) continue;
            index += 1;
            const marker = FeedbackStatus.clipboardMarker({
                judgment: entry.status === 'incomplete' ? 'undetermined' : entry.status
            });
            entries.push(index + '. ' + marker + ' ' + role.toUpperCase() + ': ' + entry.raw);
        }
    }
    const now = new Date();
    const date = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0') + '-' + String(now.getDate()).padStart(2,'0');
    return entries.length
        ? 'Practice 9.6 — Drill 3 — ' + date + '\n' + entries.join('\n')
        : '';
}
function updateCopyButton() {
    const button = $('copy96Button');
    if (!button) return;
    const hasOwn = drills.some(item => ['q','a'].some(role => {
        const entry = saved.get(item.id + '-' + role);
        return typeof entry?.raw === 'string' && Boolean(entry.raw.trim());
    }));
    button.disabled = Boolean(session || preparing) || !hasOwn;
    button.style.setProperty('cursor', button.disabled ? 'default' : 'pointer', 'important');
}
function sync() {
    const busy = Boolean(session || preparing);
    const playing = Boolean(activeButton || relayButtons.length);
    document.querySelectorAll('.compact-settings button,.compact-settings input,.compact-settings select').forEach(el => {
        el.disabled = busy || playing;
    });
    document.querySelectorAll('.drill-listen-btn,.drill-record-btn,.play-recording-btn').forEach(el => {
        if (busy) el.disabled = true;
        else if (playing) el.disabled = !(el === activeButton || relayButtons.includes(el));
        else el.disabled = false;
    });
    for (const [key, view] of views) {
        if (view.record && session?.key === key && session.manual && !session.stopping) {
            view.record.classList.add('stop-btn-active');
            view.record.disabled = false;
            view.record.setAttribute('aria-label', '録音を停止');
            view.record.replaceChildren(window.FluentIcons ? window.FluentIcons.create('stop',20,'','regular') : document.createTextNode('■'));
        } else if (view.record) {
            view.record.classList.remove('stop-btn-active');
            view.record.setAttribute('aria-label', '音声を録音する');
            if (session?.key !== key) {
                view.record.replaceChildren(window.FluentIcons ? window.FluentIcons.create('mic',23) : document.createTextNode('🎙'));
                view.record.disabled = busy || playing;
            }
        }
        view.listen.disabled = busy || (playing && !relayButtons.includes(view.listen) && activeButton !== view.listen);
        const playback = view.mainRow.querySelector('.play-recording-btn');
        if (playback) playback.disabled = busy || (playing && !relayButtons.includes(playback) && activeButton !== playback);
    }
    updateCopyButton();
}
function record(key, item, role) {
    if (session || preparing) return;
    stopPlayback();
    preparing = true;
    sync();
    const view = views.get(key);
    view.result.classList.remove('not-recorded-yet');
    view.result.classList.add('recording-status');
    view.result.textContent = 'Preparing microphone...';
    const validStt = text => {
        const raw = String(text || '').trim();
        return Boolean(raw && normalized(raw).replace(/[\p{S}]/gu, ''));
    };
    DrillAudio.startRecordingSession({
        key, manual, lang:'ja-JP',
        mediaConstraints:{audio:true, skipSpeechWait:true},
        isValidStt:validStt,
        restartErrorNotice:'Could not restart recognition.',
        onStart(handle) {
            preparing = false;
            session = handle;
            showResult(key);
            sync();
        },
        onStopRequested() { sync(); },
        onComplete(result) {
            const wasPreparing = preparing;
            preparing = false;
            session = null;
            if (result.stopReason === 'aborted') {
                sync();
                return;
            }
            if (wasPreparing || !result.recordingStarted) {
                showResult(key, result.notice);
                sync();
                return;
            }
            if (!result.discard && result.recordingStarted) {
                const previous = saved.get(key);
                if (previous?.url) {
                    try { URL.revokeObjectURL(previous.url); } catch (_) {}
                }
                const model = modelFor(item);
                const modelText = model[role];
                const raw = result.hasValidStt ? result.raw : '';
                saved.set(key, {
                    raw,
                    url:result.url || null,
                    status:result.hasValidStt ? evaluateAnswer(raw, item, role) : null,
                    modelText,
                    speechStyle
                });
            }
            const notice = result.notice ||
                (!result.discard && result.speechStarted && !result.hasValidStt ? 'No transcription available.' : '');
            showResult(key, notice);
            sync();
            if (autoCompare && !result.discard && result.url) {
                const current = views.get(key);
                DrillAudio.playRelay({
                    recordButton:current.record,
                    result:current.mainRow,
                    speak:done => speak(current.modelText, null, done, true),
                    url:() => saved.get(key)?.url,
                    keepButtons:true
                });
                markRelayPlaying(current);
                sync();
            }
        }
    });
}
function renderModelLine(item, role, text) {
    const model = node('span', 'p96-model-text');
    model.innerHTML = modelMarkup(text, role, item);
    return model;
}
function renderRow(item, role, ids, isExample = false) {
    const key = item.id + '-' + role;
    const model = modelFor(item);
    const modelText = model[role];
    const tr = node('tr');
    tr.dataset.row = key;
    const cueCell = node('td', 'prompt-label drill-cue-cell');
    const roleLabel = node('strong', 'example-label-title', role === 'q' ? 'Q:' : 'A:');
    cueCell.append(roleLabel);
    const cue = node('span', 'p96-cue-words');
    cue.innerHTML = renderCue(ids, role === 'a');
    const modelLine = renderModelLine(item, role, modelText);
    cueCell.append(cue, modelLine);
    const controlCell = node('td', 'p96-controls');
    const controls = node('div', 'recording-controls');
    const actions = node('div', 'recording-actions');
    const listen = createButton('speaker2', 'モデル音声を聞く', () => {
        if (session || preparing) return;
        if (activeButton === listen) stopPlayback();
        else speak(modelText, listen);
    });
    listen.classList.add('drill-listen-btn');
    const recordButton = isExample ? null : createButton('mic', '音声を録音する', () => {
        if (session?.key === key) session.stop();
        else record(key, item, role);
    }, key === 'd1-q' ? 'Record your answer.' : '');
    recordButton?.classList.add('drill-record-btn');
    const mainRow = node('div', 'result-main-row');
    const result = node('span', 'result-text');
    mainRow.append(result);
    const notice = node('span', 'p96-notice');
    notice.hidden = true;
    const correction = node('div', 'correction-box');
    correction.hidden = true;
    const resultWrap = node('span', 'recording-result');
    resultWrap.append(mainRow, notice, correction);
    actions.append(listen);
    if (recordButton) actions.append(recordButton);
    controls.append(actions, resultWrap);
    controlCell.append(controls);
    tr.append(cueCell, controlCell);
    const view = {item, role, key, modelText, listen, record:recordButton, mainRow, result, notice, correction};
    views.set(key, view);
    showResult(key);
    return tr;
}
function renderCard(item, number, isExample = false) {
    const card = node('div', 'drill-row p96-card');
    const table = node('table', 'recording-table p96-table');
    const body = node('tbody');
    table.append(body);
    const q = renderRow(item, 'q', item.qCue, isExample);
    const a = renderRow(item, 'a', item.aCue, isExample);
    const numberCell = node('td', 'drill-number-cell', isExample ? 'Ex' : 'Dr ' + number);
    numberCell.rowSpan = 2;
    q.insertBefore(numberCell, q.firstChild);
    body.append(q, a);
    card.append(table);
    return card;
}
function render() {
    const root = $('drill96Container');
    root.replaceChildren();
    views.clear();
    const examplePanel = node('section', 'example-section p96-example-section');
    const exampleTitle = node('h3', 'example-category-heading', 'Example');
    examplePanel.append(exampleTitle, renderCard(example, 0, true));
    root.append(examplePanel);
    const section = node('section', 'practice-section p96-drill-section');
    section.id = 'drill3';
    const panel = node('div', 'info-panel info-panel-task1');
    panel.append(
        node('span', 'info-panel-title', 'Drill 3'),
        node('span', 'info-panel-desc', 'Use Vませんでした for yesterday and まだVていません for something not done today.')
    );
    section.append(panel);
    drills.forEach((item, index) => section.append(renderCard(item, index + 1)));
    const copyArea = node('div', 'p96-copy-area');
    const copyButton = node('button', 'example-button p96-copy-button', 'Copy my sentences');
    copyButton.id = 'copy96Button';
    copyButton.type = 'button';
    copyButton.dataset.keepPlayback = 'true';
    const copyIcon = window.FluentIcons ? window.FluentIcons.create('clipboard',20,'p96-copy-icon') : null;
    if (copyIcon) copyButton.prepend(copyIcon);
    copyButton.addEventListener('click', async () => {
        if (session || preparing) return;
        const text = buildCopyText();
        if (!text) return;
        try {
            await navigator.clipboard.writeText(text);
            copyButton.lastChild.textContent = 'Copied';
            clearTimeout(copyButton._p96CopyTimer);
            copyButton._p96CopyTimer = setTimeout(() => {
                if (copyButton.lastChild) copyButton.lastChild.textContent = 'Copy my sentences';
            }, 2000);
        } catch (_) {}
    });
    copyArea.append(copyButton, node('span', 'p96-copy-help', 'Copy your drill results to review or share.'));
    section.append(copyArea);
    root.append(section);
    if (window.ConversationDisplay) window.ConversationDisplay.format();
    sync();
}
function updateSetting(id, value) {
    const control = $(id);
    control.querySelectorAll('button[data-value]').forEach(button => {
        const selected = button.dataset.value === value;
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-pressed', String(selected));
    });
}
function voicePriorityRank(voice) {
    if (DrillAudio.isChromeJapanese3?.(voice)) return -1;
    const name = voice?.name || '';
    if (/chrome os/i.test(name)) return 0;
    if (/google/i.test(name)) return 1;
    if (/nanami/i.test(name)) return 2;
    if (/keita/i.test(name)) return 3;
    if (/haruka/i.test(name)) return 4;
    return 5;
}
function setupVoice() {
    const select = $('voiceSelect');
    if (!window.speechSynthesis || !select) return;
    select.setAttribute('translate', 'no');
    select.classList.add('notranslate');
    const storageKey = 'october2026.selectedVoiceName';
    const update = () => {
        const voices = window.speechSynthesis.getVoices()
            .filter(v => /^ja(?:$|[-_])/i.test(v.lang || ''))
            .sort((a,b) => voicePriorityRank(a) - voicePriorityRank(b));
        let savedName = null;
        try { savedName = localStorage.getItem(storageKey); } catch (_) {}
        select.replaceChildren();
        voices.forEach(voice => {
            const option = node('option', 'notranslate', voice.name);
            option.value = voice.name;
            option.setAttribute('translate', 'no');
            select.append(option);
        });
        if (!voices.length) {
            const option = node('option', '', 'No Japanese voice available');
            option.value = '';
            select.append(option);
            select.disabled = true;
            preferredVoice = null;
            return;
        }
        select.disabled = false;
        preferredVoice = voices.find(v => v.name === savedName) || voices[0];
        select.value = preferredVoice.name;
    };
    select.addEventListener('change', () => {
        preferredVoice = window.speechSynthesis.getVoices().find(v => v.name === select.value) || null;
        try {
            if (preferredVoice) localStorage.setItem(storageKey, preferredVoice.name);
        } catch (_) {}
    });
    update();
    window.speechSynthesis.addEventListener?.('voiceschanged', update);
}
function initSettings() {
    for (const [id, get, set] of [
        ['scriptModeControl', () => scriptMode, value => { scriptMode = value; }],
        ['speechStyleControl', () => speechStyle, value => { speechStyle = value; }],
        ['hintModeControl', () => hintMode, value => { hintMode = value; }]
    ]) {
        const control = $(id);
        control.addEventListener('click', event => {
            const button = event.target.closest('button[data-value]');
            if (!button || !control.contains(button) || session || preparing || button.dataset.value === get()) return;
            stopPlayback();
            set(button.dataset.value);
            updateSetting(id, get());
            render();
        });
        updateSetting(id, get());
    }
    $('toggleRecordMode').addEventListener('change', event => {
        manual = !event.target.checked;
        $('labelAutoRecord').classList.toggle('active-mode', !manual);
        $('labelAutoRecord').classList.toggle('inactive-mode', manual);
    });
    $('togglePlaybackMode').addEventListener('change', event => {
        autoCompare = event.target.checked;
        $('labelAutoPlay').classList.toggle('active-mode', autoCompare);
        $('labelAutoPlay').classList.toggle('inactive-mode', !autoCompare);
    });
    setupVoice();
}
function init() {
    initSettings();
    document.querySelectorAll('.custom-tip-wrap').forEach(host => { host.dataset.tipEscape = 'true'; });
    window.DrillTooltips?.enableEscapeDismiss();
    render();
}
window.practice96State = {
    modelsFor:modelFor, evaluateAnswer, allowedAnswers, saved, drills, example,
    get scriptMode(){return scriptMode;}, get speechStyle(){return speechStyle;}
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
DrillAudio.configure({
    busy:() => Boolean(session || preparing),
    sync,
    stop:stopPlayback,
    cancel:() => {
        preparing = false;
        if (session) {
            const current = session;
            session = null;
            current.abort();
        }
    }
});
window.addEventListener('pagehide', () => {
    stopPlayback();
    for (const entry of saved.values()) if (entry.url) {
        try { URL.revokeObjectURL(entry.url); } catch (_) {}
    }
});
})();