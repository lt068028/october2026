(() => {
    'use strict';

    const drillConfigs = [
        {
            id: 'drill1',
            exampleRootId: 'p84Example',
            containerId: 'drill1Container',
            examples: [
                { role: 'Q', long: '今日は、日曜日ですか。', casual: '今日、日曜日？' },
                { role: 'A', answer: 'yes', long: 'はい、日曜日です。', casual: 'うん、日曜日だよ。' },
                { role: 'A', answer: 'no', long: 'いいえ、日曜日じゃないです。', casual: 'ううん、日曜日じゃないよ。' }
            ],
            cards: [
                [
                    { id: 'p84-d1-1-q', role: 'Q', long: 'おとうとは、大学生ですか。', casual: 'おとうと、大学生？' },
                    { id: 'p84-d1-1-y', role: 'Y', long: 'はい、大学生です。', casual: 'うん、大学生だよ。' },
                    { id: 'p84-d1-1-n', role: 'N', long: 'いいえ、大学生じゃないです。', casual: 'ううん、大学生じゃないよ。' }
                ],
                [
                    { id: 'p84-d1-2-q', role: 'Q', long: 'あしたは、テストですか。', casual: 'あした、テスト？' },
                    { id: 'p84-d1-2-y', role: 'Y', long: 'はい、テストです。', casual: 'うん、テストだよ。' },
                    { id: 'p84-d1-2-n', role: 'N', long: 'いいえ、テストじゃないです。', casual: 'ううん、テストじゃないよ。' }
                ],
                [
                    { id: 'p84-d1-3-q', role: 'Q', long: 'ここは、としょかんですか。', casual: 'ここ、としょかん？' },
                    { id: 'p84-d1-3-y', role: 'Y', long: 'はい、としょかんです。', casual: 'うん、としょかんだよ。' },
                    { id: 'p84-d1-3-n', role: 'N', long: 'いいえ、としょかんじゃないです。', casual: 'ううん、としょかんじゃないよ。' }
                ],
                [
                    { id: 'p84-d1-4-q', role: 'Q', long: 'せんせいは、日本人ですか。', casual: 'せんせい、日本人？' },
                    { id: 'p84-d1-4-y', role: 'Y', long: 'はい、日本人です。', casual: 'うん、日本人だよ。' },
                    { id: 'p84-d1-4-n', role: 'N', long: 'いいえ、日本人じゃないです。', casual: 'ううん、日本人じゃないよ。' }
                ],
                [
                    { id: 'p84-d1-5-q', role: 'Q', long: 'それは、えんぴつですか。', casual: 'それ、えんぴつ？' },
                    { id: 'p84-d1-5-y', role: 'Y', long: 'はい、えんぴつです。', casual: 'うん、えんぴつだよ。' },
                    { id: 'p84-d1-5-n', role: 'N', long: 'いいえ、えんぴつじゃないです。', casual: 'ううん、えんぴつじゃないよ。' }
                ],
                [
                    { id: 'p84-d1-6-q', role: 'Q', long: 'らい月、ひっこしですか。', casual: 'らい月、ひっこし？' },
                    { id: 'p84-d1-6-y', role: 'Y', long: 'はい、ひっこしです。', casual: 'うん、ひっこしだよ。' },
                    { id: 'p84-d1-6-n', role: 'N', long: 'いいえ、ひっこしじゃないです。', casual: 'ううん、ひっこしじゃないよ。' }
                ],
                [
                    { id: 'p84-d1-7-q', role: 'Q', long: 'きのうは、休みでしたか。', casual: 'きのう、休みだった？' },
                    { id: 'p84-d1-7-y', role: 'Y', long: 'はい、休みでした。', casual: 'うん、休みだったよ。' },
                    { id: 'p84-d1-7-n', role: 'N', long: 'いいえ、休みじゃなかったです。', casual: 'ううん、休みじゃなかったよ。' }
                ],
                [
                    { id: 'p84-d1-8-q', role: 'Q', long: 'あの人は、かいしゃいんですか。', casual: 'あの人、かいしゃいん？' },
                    { id: 'p84-d1-8-y', role: 'Y', long: 'はい、かいしゃいんです。', casual: 'うん、かいしゃいんだよ。' },
                    { id: 'p84-d1-8-n', role: 'N', long: 'いいえ、かいしゃいんじゃないです。', casual: 'ううん、かいしゃいんじゃないよ。' }
                ]
            ]
        },
        {
            id: 'drill2',
            exampleRootId: 'p84Example2',
            containerId: 'drill2Container',
            examples: [
                { role: 'Q', long: 'あしたは、ひまですか。', casual: 'あした、ひま？' },
                { role: 'A', answer: 'yes', long: 'はい、ひまです。', casual: 'うん、ひまだよ。' },
                { role: 'A', answer: 'no', long: 'いいえ、ひまじゃないです。', casual: 'ううん、ひまじゃないよ。' }
            ],
            cards: [
                [
                    { id: 'p84-d2-1-q', role: 'Q', long: 'このへやは、しずかですか。', casual: 'このへや、しずか？' },
                    { id: 'p84-d2-1-y', role: 'Y', long: 'はい、しずかです。', casual: 'うん、しずかだよ。' },
                    { id: 'p84-d2-1-n', role: 'N', long: 'いいえ、しずかじゃないです。', casual: 'ううん、しずかじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-2-q', role: 'Q', long: 'おとうさんは、元気ですか。', casual: 'おとうさん、元気？' },
                    { id: 'p84-d2-2-y', role: 'Y', long: 'はい、元気です。', casual: 'うん、元気だよ。' },
                    { id: 'p84-d2-2-n', role: 'N', long: 'いいえ、元気じゃないです。', casual: 'ううん、元気じゃないよ。' }
                ],
                [
                    { id: 'p84-d2-3-q', role: 'Q', long: '日本語のしゅくだいは、かんたんですか。', casual: '日本語のしゅくだい、かんたん？' },
                    { id: 'p84-d2-3-y', role: 'Y', long: 'はい、かんたんです。', casual: 'うん、かんたんだよ。' },
                    { id: 'p84-d2-3-n', role: 'N', long: 'いいえ、かんたんじゃないです。', casual: 'ううん、かんたんじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-4-q', role: 'Q', long: 'この町は、ゆうめいですか。', casual: 'この町、ゆうめい？' },
                    { id: 'p84-d2-4-y', role: 'Y', long: 'はい、ゆうめいです。', casual: 'うん、ゆうめいだよ。' },
                    { id: 'p84-d2-4-n', role: 'N', long: 'いいえ、ゆうめいじゃないです。', casual: 'ううん、ゆうめいじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-5-q', role: 'Q', long: 'えきの近くは、べんりですか。', casual: 'えきの近く、べんり？' },
                    { id: 'p84-d2-5-y', role: 'Y', long: 'はい、べんりです。', casual: 'うん、べんりだよ。' },
                    { id: 'p84-d2-5-n', role: 'N', long: 'いいえ、べんりじゃないです。', casual: 'ううん、べんりじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-6-q', role: 'Q', long: 'りょうりは、すきですか。', casual: 'りょうり、すき？' },
                    { id: 'p84-d2-6-y', role: 'Y', long: 'はい、すきです。', casual: 'うん、すきだよ。' },
                    { id: 'p84-d2-6-n', role: 'N', long: 'いいえ、すきじゃないです。', casual: 'ううん、すきじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-7-q', role: 'Q', long: 'きのうのテストは、たいへんでしたか。', casual: 'きのうのテスト、たいへんだった？' },
                    { id: 'p84-d2-7-y', role: 'Y', long: 'はい、たいへんでした。', casual: 'うん、たいへんだったよ。' },
                    { id: 'p84-d2-7-n', role: 'N', long: 'いいえ、たいへんじゃなかったです。', casual: 'ううん、たいへんじゃなかったよ。' }
                ],
                [
                    { id: 'p84-d2-8-q', role: 'Q', long: 'そのいぬは、きれいですか。', casual: 'そのいぬ、きれい？' },
                    { id: 'p84-d2-8-y', role: 'Y', long: 'はい、きれいです。', casual: 'うん、きれいだよ。' },
                    { id: 'p84-d2-8-n', role: 'N', long: 'いいえ、きれいじゃないです。', casual: 'ううん、きれいじゃないよ。' }
                ]
            ]
        },
        {
            id: 'drill3',
            exampleRootId: 'p84Example3',
            containerId: 'drill3Container',
            examples: [
                { role: 'Q', long: 'このコーヒーは、おいしいですか。', casual: 'このコーヒー、おいしい？' },
                { role: 'A', answer: 'yes', long: 'はい、おいしいです。', casual: 'うん、おいしいよ。' },
                { role: 'A', answer: 'no', long: 'いいえ、おいしくないです。', casual: 'ううん、おいしくないよ。' }
            ],
            cards: [
                [
                    { id: 'p84-d3-1-q', role: 'Q', long: 'きょうは、寒いですか。', casual: 'きょう、寒い？' },
                    { id: 'p84-d3-1-y', role: 'Y', long: 'はい、寒いです。', casual: 'うん、寒いよ。' },
                    { id: 'p84-d3-1-n', role: 'N', long: 'いいえ、寒くないです。', casual: 'ううん、寒くないよ。' }
                ],
                [
                    { id: 'p84-d3-2-q', role: 'Q', long: 'その本は、おもしろいですか。', casual: 'その本、おもしろい？' },
                    { id: 'p84-d3-2-y', role: 'Y', long: 'はい、おもしろいです。', casual: 'うん、おもしろいよ。' },
                    { id: 'p84-d3-2-n', role: 'N', long: 'いいえ、おもしろくないです。', casual: 'ううん、おもしろくないよ。' }
                ],
                [
                    { id: 'p84-d3-3-q', role: 'Q', long: 'あたらしいスマホは、いいですか。', casual: 'あたらしいスマホ、いい？' },
                    { id: 'p84-d3-3-y', role: 'Y', long: 'はい、いいです。', casual: 'うん、いいよ。' },
                    { id: 'p84-d3-3-n', role: 'N', long: 'いいえ、よくないです。', casual: 'ううん、よくないよ。' }
                ],
                [
                    { id: 'p84-d3-4-q', role: 'Q', long: 'えいがは、たのしかったですか。', casual: 'えいが、たのしかった？' },
                    { id: 'p84-d3-4-y', role: 'Y', long: 'はい、たのしかったです。', casual: 'うん、たのしかったよ。' },
                    { id: 'p84-d3-4-n', role: 'N', long: 'いいえ、たのしくなかったです。', casual: 'ううん、たのしくなかったよ。' }
                ],
                [
                    { id: 'p84-d3-5-q', role: 'Q', long: 'このかばんは、重いですか。', casual: 'このかばん、重い？' },
                    { id: 'p84-d3-5-y', role: 'Y', long: 'はい、重いです。', casual: 'うん、重いよ。' },
                    { id: 'p84-d3-5-n', role: 'N', long: 'いいえ、重くないです。', casual: 'ううん、重くないよ。' }
                ],
                [
                    { id: 'p84-d3-6-q', role: 'Q', long: 'きょうは、いそがしいですか。', casual: 'きょう、いそがしい？' },
                    { id: 'p84-d3-6-y', role: 'Y', long: 'はい、いそがしいです。', casual: 'うん、いそがしいよ。' },
                    { id: 'p84-d3-6-n', role: 'N', long: 'いいえ、いそがしくないです。', casual: 'ううん、いそがしくないよ。' }
                ],
                [
                    { id: 'p84-d3-7-q', role: 'Q', long: 'そのカレーは、からいですか。', casual: 'そのカレー、からい？' },
                    { id: 'p84-d3-7-y', role: 'Y', long: 'はい、からいです。', casual: 'うん、からいよ。' },
                    { id: 'p84-d3-7-n', role: 'N', long: 'いいえ、からくないです。', casual: 'ううん、からくないよ。' }
                ],
                [
                    { id: 'p84-d3-8-q', role: 'Q', long: 'きのうは、あつかったですか。', casual: 'きのう、あつかった？' },
                    { id: 'p84-d3-8-y', role: 'Y', long: 'はい、あつかったです。', casual: 'うん、あつかったよ。' },
                    { id: 'p84-d3-8-n', role: 'N', long: 'いいえ、あつくなかったです。', casual: 'ううん、あつくなかったよ。' }
                ]
            ]
        }
    ];
    const kanjiMap = [
        ['きょう', '今日'], ['にちようび', '日曜日'], ['だいがくせい', '大学生'],
        ['にほんじん', '日本人'], ['がつ', '月'], ['やすみ', '休み'],
        ['ひと', '人'], ['げんき', '元気'], ['にほんご', '日本語'],
        ['まち', '町'], ['ちかく', '近く'], ['さむい', '寒い'],
        ['ほん', '本'], ['おもい', '重い'], ['おもく', '重く']
    ];
    const $ = (selector, root = document) => root.querySelector(selector);
    let scriptMode = 'kanji';
    let activeUtterance = null;
    let activeExButton = null;
    let recordingSession = null;
    let preparing = false;
    let playingAudio = null;
    const saved = new Map();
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
        if (playingAudio) { playingAudio.pause(); playingAudio = null; }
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

function createExampleArrowSvg(){
 const NS='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(NS,'svg');
 svg.setAttribute('width','28');
 svg.setAttribute('height','28');
 svg.setAttribute('viewBox','0 0 28 28');
 svg.setAttribute('fill','#F28C28');
 svg.setAttribute('stroke','#F28C28');
 svg.setAttribute('stroke-width','1');
 svg.setAttribute('stroke-linejoin','round');
 svg.setAttribute('aria-hidden','true');
 svg.style.display='inline-block';
 svg.style.verticalAlign='middle';
 const path=document.createElementNS(NS,'path');
 path.setAttribute('d','M15.7048 4.28868C15.312 3.9005 14.6788 3.90428 14.2906 4.29713C13.9025 4.68998 13.9062 5.32313 14.2991 5.71132L21.6753 13H4C3.44772 13 3 13.4477 3 14C3 14.5523 3.44772 15 4 15H21.673L14.2991 22.2864C13.9062 22.6746 13.9025 23.3078 14.2906 23.7006C14.6788 24.0935 15.312 24.0972 15.7048 23.7091L24.6318 14.888C25.127 14.3987 25.127 13.5991 24.6318 13.1097L15.7048 4.28868Z');
 path.setAttribute('fill','#F28C28');
 path.setAttribute('stroke','#F28C28');
 path.setAttribute('stroke-width','1');
 path.setAttribute('stroke-linejoin','round');
 svg.append(path);
 return svg;
}

function createLightbulbIcon(){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
 svg.setAttribute('width','20');
 svg.setAttribute('height','20');
 svg.setAttribute('viewBox','0 0 24 24');
 svg.setAttribute('fill','none');
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('class','p82-lightbulb-icon fluent-icon fluent-icon-lightbulb');
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');
 path.setAttribute('d','M12 2a7.25 7.25 0 0 1 4.48 12.94c-.28.22-.48.54-.55.89l-.45 2.17H8.52l-.45-2.17a1.75 1.75 0 0 0-.55-.89A7.25 7.25 0 0 1 12 2Zm0 1.5a5.75 5.75 0 0 0-3.55 10.27c.59.46 1 1.12 1.15 1.85l.15.73h4.5l.15-.73c.15-.73.56-1.39 1.15-1.85A5.75 5.75 0 0 0 12 3.5ZM8.76 19h6.48l-.24 1.15A2.25 2.25 0 0 1 12.8 22h-1.6a2.25 2.25 0 0 1-2.2-1.85L8.76 19Zm1.83 1.5c.14.3.44.5.81.5h1.2c.37 0 .67-.2.81-.5h-2.82Z');
 path.setAttribute('fill','currentColor');
 svg.append(path);
 return svg;
}

    function renderExample() {
        for (const drill of drillConfigs) {
            const root = document.getElementById(drill.exampleRootId);
            if (!root) continue;
            root.replaceChildren();
            for (const row of drill.examples) {
            const line = document.createElement('div');
            line.className = 'p81-example-row p84-has-kind';
            const role = document.createElement('span');
            role.className = 'example-label-title p81-kind p84-example-kind';
            role.textContent = row.role;
            const cue = document.createElement('span');
            cue.className = 'p81-example-cue';
            cue.textContent = displayText(row.long);
            const arrow = document.createElement('span');
            arrow.className = 'p81-arrow';
            arrow.append(createExampleArrowSvg());
            const contents = document.createDocumentFragment();
            contents.append(icon('speaker2'));
            const listen = button('ex-audio-btn', `Play Casual Example ${row.answer || 'question'}`, 'speaker2', () => speak(row.casual, listen));
            listen.replaceChildren(contents);
            listen.dataset.isExAudio = 'true';
            const model = document.createElement('span');
            model.className = 'p81-model p84-model';
            model.textContent = displayText(row.casual);
            line.append(role, cue, arrow, listen, model);
            root.append(line);
            }
        }
        window.ConversationDisplay?.format();
    }

    function normalizeAnswer(text) {
        let value = String(text || '').normalize('NFKC');
        if (window.DrillAnswer?.normalizeJapaneseReadings) value = window.DrillAnswer.normalizeJapaneseReadings(value);
        for (const [kana, kanji] of kanjiMap) value = value.replaceAll(kanji, kana);
        return value.replace(/弟/gu, 'おとうと').replace(/[\s\p{P}\p{Z}]/gu, '');
    }

    function acceptedAnswer(raw, row) {
        const actual = normalizeAnswer(raw);
        const expected = normalizeAnswer(row.casual);
        const set = new Set([expected]);
        if (row.role === 'Q') {
            const longQ = normalizeAnswer(row.long).replace(/(?:ですか|でしたか)$/u, m => (m === 'でしたか' ? 'だった' : ''));
            if (longQ) set.add(longQ);
        }
        if (row.role === 'Y' || row.role === 'N') {
            const bodies = new Set([expected]);
            if (row.role === 'Y' && expected.startsWith('うん')) bodies.add(expected.slice(2));
            if (row.role === 'N' && expected.startsWith('ううん')) {
                const content = expected.slice(3);
                bodies.add(content);
                bodies.add(`いや${content}`);
            }
            for (const b of [...bodies]) {
                set.add(b);
                if (b.endsWith('よ')) {
                    const bare = b.slice(0, -1);
                    set.add(bare);
                    set.add(`${bare}ね`);
                    set.add(`${bare}よね`);
                    if (bare.endsWith('だ')) set.add(bare.slice(0, -1));
                }
            }
        }
        return set.has(actual);
    }

    function showResult(view, text, state = '') {
        view.result.classList.toggle('not-recorded-yet', text === '… Not yet');
        view.result.textContent = text;
        view.result.dataset.state = state;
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
        document.querySelectorAll('#scriptModeControl button').forEach(control => { control.disabled = playbackLock; });
        for (const view of drillViews.values()) {
            view.replay.disabled = !view.audioUrl || (locked && activeExButton !== view.replay);
            const isCurrent = recordingSession?.key === view.row.id;
            view.record.replaceChildren(icon(isCurrent ? 'stop' : 'mic'));
            view.record.classList.toggle('stop-btn-active', isCurrent);
            view.record.setAttribute('aria-label', isCurrent ? 'Stop recording' : `Record Drill 1-1 ${view.row.role}`);
        }
    }

    function recordAnswer(view) {
        const row = view.row;
        if (recordingSession?.key === row.id) return recordingSession.stop();
        if (recordingSession || preparing || activeUtterance || playingAudio) return;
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
                    showResult(view, saved.get(row.id)?.raw || '… Not yet', saved.get(row.id)?.state || '');
                } else if (!result.hasValidStt || !String(result.raw || '').trim()) {
                    showResult(view, saved.get(row.id)?.raw || '… Not yet', saved.get(row.id)?.state || '');
                } else {
                    const raw = String(result.raw).trim();
                    if (view.audioUrl && view.audioUrl !== result.url) URL.revokeObjectURL(view.audioUrl);
                    view.audioUrl = result.url || null;
                    saved.set(row.id, {raw, url: view.audioUrl, state: acceptedAnswer(raw, row) ? 'accepted' : 'mismatch'});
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
        drillViews.clear();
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
                number.rowSpan = rows.length;
                number.textContent = `${cardIndex + 1}.`;
                tr.append(number);
            }
            const cue = document.createElement('td');
            cue.className = 'prompt-label drill-cue-cell';
            const role = document.createElement('span');
            role.className = 'example-label-title p81-kind p84-drill-kind';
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
            const listen = button('drill-listen-btn', `Play Casual model answer ${row.role}`, 'speaker2', () => speak(row.casual, listen));
            listen.replaceChildren(listenContents);
            listen.dataset.audioRole = 'listen';
            const record = button('drill-record-btn', `Record Drill 1-1 ${row.role}`, 'mic', () => recordAnswer(view));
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
            const replay = button('play-recording-btn', `Play recorded answer ${row.role}`, 'playCircle', () => playRecorded(view));
            replay.disabled = true;
            replay.hidden = true;
            const sttActions = document.createElement('span');
            sttActions.className = 'stt-result-actions';
            sttActions.append(replay);
            mainRow.append(sttActions, result);
            resultWrap.append(mainRow);
            controls.append(actions, resultWrap);
            controlsCell.append(controls);
            tr.append(cue, controlsCell);
            body.append(tr);
            const view = { row, listen, record, result, replay, audioUrl: null };
            const previous = saved.get(row.id);
            if (previous) {
                view.audioUrl = previous.url;
                replay.hidden = !previous.url;
                replay.disabled = !previous.url;
                showResult(view, previous.raw, previous.state);
            }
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

    document.querySelector('#drill1 .info-panel-desc').prepend(createLightbulbIcon());
    renderExample();
    document.querySelectorAll('.info-panel-desc').forEach(desc => {
        if (!desc.querySelector('.p82-lightbulb-icon')) desc.prepend(createLightbulbIcon());
    });
    renderDrill();
    initScriptMode();
    initVoices();
})();
