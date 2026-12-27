(() => {
    'use strict';

    const drillConfigs = [
        {
            id: 'drill1',
            exampleRootId: 'p84Example',
            containerId: 'drill1Container',
            examples: [
                { role: 'Q', tips: [['今日', 'today'], ['日曜日', 'Sunday']], long: '今日は、日曜日ですか。', casual: '今日、日曜日？' },
                { role: 'A', answer: 'yes', long: 'はい、日曜日です。', casual: 'うん、日曜日だよ。' },
                { role: 'A', answer: 'no', long: 'いいえ、日曜日じゃないです。', casual: 'ううん、日曜日じゃないよ。' }
            ],
            cards: [
                [
                    { id: 'p84-d1-1-q', role: 'Q', tips: [['おとうと', 'younger brother'], ['大学生', 'college student']], long: 'おとうとは、大学生ですか。', casual: 'おとうと、大学生？' },
                    { id: 'p84-d1-1-y', role: 'Y', long: 'はい、大学生です。', casual: 'うん、大学生だよ。' },
                    { id: 'p84-d1-1-n', role: 'N', long: 'いいえ、大学生じゃないです。', casual: 'ううん、大学生じゃないよ。' }
                ],
                [
                    { id: 'p84-d1-2-q', role: 'Q', tips: [['いもうと', 'younger sister'], ['会社員', 'office worker']], long: 'いもうとは、会社員ですか。', casual: 'いもうと、会社員？' },
                    { id: 'p84-d1-2-y', role: 'Y', long: 'はい、会社員です。', casual: 'うん、会社員だよ。' },
                    { id: 'p84-d1-2-n', role: 'N', long: 'いいえ、会社員じゃないです。', casual: 'ううん、会社員じゃないよ。' }
                ],
                [
                    { id: 'p84-d1-3-q', role: 'Q', tips: [['あそこ', 'over there'], ['びょういん', 'hospital']], long: 'あそこは、びょういんですか。', casual: 'あそこ、びょういん？' },
                    { id: 'p84-d1-3-y', role: 'Y', long: 'はい、びょういんです。', casual: 'うん、びょういんだよ。' },
                    { id: 'p84-d1-3-n', role: 'N', long: 'いいえ、びょういんじゃないです。', casual: 'ううん、びょういんじゃないよ。' }
                ],
                [
                    { id: 'p84-d1-4-q', role: 'Q', tips: [['ここ', 'here'], ['本や', 'bookstore']], long: 'ここは、本やですか。', casual: 'ここ、本や？' },
                    { id: 'p84-d1-4-y', role: 'Y', long: 'はい、本やです。', casual: 'うん、本やだよ。' },
                    { id: 'p84-d1-4-n', role: 'N', long: 'いいえ、本やじゃないです。', casual: 'ううん、本やじゃないよ。' }
                ],
                [
                    { id: 'p84-d1-5-q', role: 'Q', tips: [['あした', 'tomorrow'], ['木曜日', 'Thursday']], long: 'あしたは、木曜日ですか。', casual: 'あした、木曜日？' },
                    { id: 'p84-d1-5-y', role: 'Y', long: 'はい、木曜日です。', casual: 'うん、木曜日だよ。' },
                    { id: 'p84-d1-5-n', role: 'N', long: 'いいえ、木曜日じゃないです。', casual: 'ううん、木曜日じゃないよ。' }
                ],
                [
                    { id: 'p84-d1-6-q', role: 'Q', tips: [['らい月', 'next month'], ['四月', 'April']], long: 'らい月は、四月ですか。', casual: 'らい月、四月？' },
                    { id: 'p84-d1-6-y', role: 'Y', long: 'はい、四月です。', casual: 'うん、四月だよ。' },
                    { id: 'p84-d1-6-n', role: 'N', long: 'いいえ、四月じゃないです。', casual: 'ううん、四月じゃないよ。' }
                ],
                [
                    { id: 'p84-d1-7-q', role: 'Q', tips: [['これ', 'this one'], ['きょうかしょ', 'textbook']], long: 'これは、きょうかしょですか。', casual: 'これ、きょうかしょ？' },
                    { id: 'p84-d1-7-y', role: 'Y', long: 'はい、きょうかしょです。', casual: 'うん、きょうかしょだよ。' },
                    { id: 'p84-d1-7-n', role: 'N', long: 'いいえ、きょうかしょじゃないです。', casual: 'ううん、きょうかしょじゃないよ。' }
                ],
                [
                    { id: 'p84-d1-8-q', role: 'Q', tips: [['それ', 'that one'], ['日本語', 'Japanese']], long: 'それは、日本語ですか。', casual: 'それ、日本語？' },
                    { id: 'p84-d1-8-y', role: 'Y', long: 'はい、日本語です。', casual: 'うん、日本語だよ。' },
                    { id: 'p84-d1-8-n', role: 'N', long: 'いいえ、日本語じゃないです。', casual: 'ううん、日本語じゃないよ。' }
                ]
            ]
        },
        {
            id: 'drill2',
            exampleRootId: 'p84Example2',
            containerId: 'drill2Container',
            examples: [
                { role: 'Q', tips: [['今日', 'today'], ['ひま', 'free']], long: '今日は、ひまですか。', casual: '今日、ひま？' },
                { role: 'A', answer: 'yes', long: 'はい、ひまです。', casual: 'うん、ひまだよ。' },
                { role: 'A', answer: 'no', long: 'いいえ、ひまじゃないです。', casual: 'ううん、ひまじゃないよ。' }
            ],
            cards: [
                [
                    { id: 'p84-d2-1-q', role: 'Q', tips: [['さかな', 'fish'], ['すき', 'like']], long: 'さかなが、すきですか。', casual: 'さかな、すき？' },
                    { id: 'p84-d2-1-y', role: 'Y', long: 'はい、すきです。', casual: 'うん、すきだよ。' },
                    { id: 'p84-d2-1-n', role: 'N', long: 'いいえ、すきじゃないです。', casual: 'ううん、すきじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-2-q', role: 'Q', tips: [['にく', 'meat'], ['きらい', 'dislike']], long: 'にくが、きらいですか。', casual: 'にく、きらい？' },
                    { id: 'p84-d2-2-y', role: 'Y', long: 'はい、きらいです。', casual: 'うん、きらいだよ。' },
                    { id: 'p84-d2-2-n', role: 'N', long: 'いいえ、きらいじゃないです。', casual: 'ううん、きらいじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-3-q', role: 'Q', tips: [['しゅくだい', 'homework'], ['たいへん', 'tough']], long: 'しゅくだいは、たいへんですか。', casual: 'しゅくだい、たいへん？' },
                    { id: 'p84-d2-3-y', role: 'Y', long: 'はい、たいへんです。', casual: 'うん、たいへんだよ。' },
                    { id: 'p84-d2-3-n', role: 'N', long: 'いいえ、たいへんじゃないです。', casual: 'ううん、たいへんじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-4-q', role: 'Q', tips: [['先生', 'teacher'], ['しんせつ', 'kind']], long: '先生は、しんせつですか。', casual: '先生、しんせつ？' },
                    { id: 'p84-d2-4-y', role: 'Y', long: 'はい、しんせつです。', casual: 'うん、しんせつだよ。' },
                    { id: 'p84-d2-4-n', role: 'N', long: 'いいえ、しんせつじゃないです。', casual: 'ううん、しんせつじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-5-q', role: 'Q', tips: [['スマホ', 'smartphone'], ['べんり', 'convenient']], long: 'スマホは、べんりですか。', casual: 'スマホ、べんり？' },
                    { id: 'p84-d2-5-y', role: 'Y', long: 'はい、べんりです。', casual: 'うん、べんりだよ。' },
                    { id: 'p84-d2-5-n', role: 'N', long: 'いいえ、べんりじゃないです。', casual: 'ううん、べんりじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-6-q', role: 'Q', tips: [['スポーツ', 'sport'], ['ゆうめい', 'famous']], long: 'そのスポーツは、ゆうめいですか。', casual: 'そのスポーツ、ゆうめい？' },
                    { id: 'p84-d2-6-y', role: 'Y', long: 'はい、ゆうめいです。', casual: 'うん、ゆうめいだよ。' },
                    { id: 'p84-d2-6-n', role: 'N', long: 'いいえ、ゆうめいじゃないです。', casual: 'ううん、ゆうめいじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-7-q', role: 'Q', tips: [['まち', 'town'], ['にぎやか', 'lively']], long: 'このまちは、にぎやかですか。', casual: 'このまち、にぎやか？' },
                    { id: 'p84-d2-7-y', role: 'Y', long: 'はい、にぎやかです。', casual: 'うん、にぎやかだよ。' },
                    { id: 'p84-d2-7-n', role: 'N', long: 'いいえ、にぎやかじゃないです。', casual: 'ううん、にぎやかじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-8-q', role: 'Q', tips: [['こうえん', 'park'], ['しずか', 'quiet']], long: 'このこうえんは、しずかですか。', casual: 'このこうえん、しずか？' },
                    { id: 'p84-d2-8-y', role: 'Y', long: 'はい、しずかです。', casual: 'うん、しずかだよ。' },
                    { id: 'p84-d2-8-n', role: 'N', long: 'いいえ、しずかじゃないです。', casual: 'ううん、しずかじゃないよ。' }
                ]
            ]
        },
        {
            id: 'drill3',
            exampleRootId: 'p84Example3',
            containerId: 'drill3Container',
            examples: [
                { role: 'Q', tips: [['天気', 'weather'], ['いい', 'good']], long: '天気は、いいですか。', casual: '天気、いい？' },
                { role: 'A', answer: 'yes', long: 'はい、いいです。', casual: 'うん、いいよ。' },
                { role: 'A', answer: 'no', long: 'いいえ、よくないです。', casual: 'ううん、よくないよ。' }
            ],
            cards: [
                [
                    { id: 'p84-d3-1-q', role: 'Q', tips: [['車', 'car'], ['はやい', 'fast']], long: '車は、はやいですか。', casual: '車、はやい？' },
                    { id: 'p84-d3-1-y', role: 'Y', long: 'はい、はやいです。', casual: 'うん、はやいよ。' },
                    { id: 'p84-d3-1-n', role: 'N', long: 'いいえ、はやくないです。', casual: 'ううん、はやくないよ。' }
                ],
                [
                    { id: 'p84-d3-2-q', role: 'Q', tips: [['バス', 'bus'], ['やすい', 'inexpensive']], long: 'バスは、やすいですか。', casual: 'バス、やすい？' },
                    { id: 'p84-d3-2-y', role: 'Y', long: 'はい、やすいです。', casual: 'うん、やすいよ。' },
                    { id: 'p84-d3-2-n', role: 'N', long: 'いいえ、やすくないです。', casual: 'ううん、やすくないよ。' }
                ],
                [
                    { id: 'p84-d3-3-q', role: 'Q', tips: [['テスト', 'test'], ['ながい', 'long']], long: 'テストは、ながいですか。', casual: 'テスト、ながい？' },
                    { id: 'p84-d3-3-y', role: 'Y', long: 'はい、ながいです。', casual: 'うん、ながいよ。' },
                    { id: 'p84-d3-3-n', role: 'N', long: 'いいえ、ながくないです。', casual: 'ううん、ながくないよ。' }
                ],
                [
                    { id: 'p84-d3-4-q', role: 'Q', tips: [['パーティー', 'party'], ['みじかい', 'short']], long: 'パーティーは、みじかいですか。', casual: 'パーティー、みじかい？' },
                    { id: 'p84-d3-4-y', role: 'Y', long: 'はい、みじかいです。', casual: 'うん、みじかいよ。' },
                    { id: 'p84-d3-4-n', role: 'N', long: 'いいえ、みじかくないです。', casual: 'ううん、みじかくないよ。' }
                ],
                [
                    { id: 'p84-d3-5-q', role: 'Q', tips: [['ねこ', 'cat'], ['かわいい', 'cute']], long: 'ねこは、かわいいですか。', casual: 'ねこ、かわいい？' },
                    { id: 'p84-d3-5-y', role: 'Y', long: 'はい、かわいいです。', casual: 'うん、かわいいよ。' },
                    { id: 'p84-d3-5-n', role: 'N', long: 'いいえ、かわいくないです。', casual: 'ううん、かわいくないよ。' }
                ],
                [
                    { id: 'p84-d3-6-q', role: 'Q', tips: [['本', 'book'], ['こわい', 'scary']], long: 'その本は、こわいですか。', casual: 'その本、こわい？' },
                    { id: 'p84-d3-6-y', role: 'Y', long: 'はい、こわいです。', casual: 'うん、こわいよ。' },
                    { id: 'p84-d3-6-n', role: 'N', long: 'いいえ、こわくないです。', casual: 'ううん、こわくないよ。' }
                ],
                [
                    { id: 'p84-d3-7-q', role: 'Q', tips: [['りょこう', 'trip'], ['つまらない', 'boring']], long: 'りょこうは、つまらないですか。', casual: 'りょこう、つまらない？' },
                    { id: 'p84-d3-7-y', role: 'Y', long: 'はい、つまらないです。', casual: 'うん、つまらないよ。' },
                    { id: 'p84-d3-7-n', role: 'N', long: 'いいえ、つまらなくないです。', casual: 'ううん、つまらなくないよ。' }
                ],
                [
                    { id: 'p84-d3-8-q', role: 'Q', tips: [['しゅうまつ', 'weekend'], ['いそがしい', 'busy']], long: 'しゅうまつは、いそがしいですか。', casual: 'しゅうまつ、いそがしい？' },
                    { id: 'p84-d3-8-y', role: 'Y', long: 'はい、いそがしいです。', casual: 'うん、いそがしいよ。' },
                    { id: 'p84-d3-8-n', role: 'N', long: 'いいえ、いそがしくないです。', casual: 'ううん、いそがしくないよ。' }
                ]
            ]
        }
    ];
    const kanjiMap = [
        ['きょう', '今日'], ['にちようび', '日曜日'], ['だいがくせい', '大学生'],
        ['かいしゃいん', '会社員'], ['ほん', '本'], ['もくようび', '木曜日'],
        ['がつ', '月'], ['しがつ', '四月'], ['にほんご', '日本語'],
        ['せんせい', '先生'], ['てんき', '天気'], ['くるま', '車']
    ];
    const $ = (selector, root = document) => root.querySelector(selector);
    let scriptMode = 'kanji';
    let hintMode = 'hover';
    let manual = false;
    let autoplay = true;
    let activeUtterance = null;
    let activeExButton = null;
    let recordingSession = null;
    let preparing = false;
    let playingAudio = null;
    const saved = new Map();
    const drillViews = new Map();

    function displayText(text) {
        let value = text;
        if (scriptMode === 'hiragana') {
            for (const [kana, kanji] of kanjiMap) value = value.replaceAll(kanji, kana);
            return value;
        }
        value = value.replaceAll('きょうかしょ', '__P84_KYOUKASHO__');
        for (const [kana, kanji] of kanjiMap) value = value.replaceAll(kana, kanji);
        return value.replaceAll('__P84_KYOUKASHO__', 'きょうかしょ');
    }

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    }

    function renderCueWithTips(el, text, tips) {
        const shown = displayText(text);
        if (!tips || !tips.length) {
            el.textContent = shown;
            return;
        }
        let html = escapeHtml(shown);
        for (const [word, gloss] of tips) {
            const target = escapeHtml(displayText(word));
            const at = html.indexOf(target);
            if (at >= 0) {
                let replacement;
                if (hintMode === 'off') {
                    replacement = '<span class="target-word">' + target + '</span>';
                } else if (hintMode === 'paren') {
                    replacement = '<span class="display-cue-unit"><span class="target-word">' + target + '</span><span class="vocab-inline">(' + escapeHtml(gloss) + ')</span></span>';
                } else {
                    replacement = '<span class="tooltip-wrap" tabindex="0"><span class="target-word">' + target + '</span><span class="tooltip-tip" role="tooltip">' + escapeHtml(gloss) + '</span></span>';
                }
                html = html.slice(0, at) + replacement + html.slice(at + target.length);
            }
        }
        el.innerHTML = html;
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
        utterance.onend = utterance.onerror = event => {
            if (activeUtterance !== utterance) return;
            activeUtterance = null;
            activeExButton?.classList.remove('is-playing');
            activeExButton = null;
            syncControls();
            if (onDone && event?.type !== 'error') onDone();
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
            renderCueWithTips(cue, row.long, row.tips);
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

    function candidatesForRow(row) {
        const expected = normalizeAnswer(row.casual);
        const set = new Set([row.casual, expected]);
        if (row.role === 'Q') {
            const longQ = normalizeAnswer(row.long).replace(/(?:ですか|でしたか)$/u, m => (m === 'でしたか' ? 'だった' : ''));
            if (longQ) set.add(longQ);
            if (row.id === 'p84-d2-1-q') set.add('さかながすき');
            if (row.id === 'p84-d2-2-q') set.add('にくがきらい');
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
        return [...set].filter(Boolean);
    }

    function acceptedAnswer(raw, row) {
        const actual = normalizeAnswer(raw);
        return candidatesForRow(row).some(c => normalizeAnswer(c) === actual);
    }

    function evaluateAnswerState(raw, row) {
        const actual = normalizeAnswer(raw);
        if (!actual) return 'mismatch';
        const candidates = candidatesForRow(row).map(normalizeAnswer).filter(Boolean);
        if (candidates.includes(actual)) return 'accepted';
        if ((row.role === 'Y' && (actual === 'うん' || actual === 'はい')) || (row.role === 'N' && (actual === 'ううん' || actual === 'いいえ' || actual === 'いや'))) {
            return 'incomplete';
        }
        if (candidates.some(c => c.startsWith(actual) && actual.length > 0 && actual.length < c.length)) {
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

    function node(tag, className = '', text = '') {
        const e = document.createElement(tag);
        e.className = className;
        e.textContent = text;
        return e;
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
        const displayed = window.STTDisplay?.format
            ? window.STTDisplay.format(text, { mode: scriptMode, anchor: view.result, context: view.row.casual, page: '8.4' })
            : displayText(text);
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
        document.querySelectorAll('#scriptModeControl button, #hintModeControl button').forEach(control => { control.disabled = playbackLock; });
        ['#toggleRecordMode', '#togglePlaybackMode'].forEach(sel => { const el = $(sel); if (el) el.disabled = playbackLock; });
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
                        speak(row.casual, view.listen, () => {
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
            drill.cards.forEach((rows, cardIndex) => {
                const card = document.createElement('div');
                card.className = 'drill-row p81-card';
                const table = document.createElement('table');
                table.className = 'recording-table p81-table';
                const body = document.createElement('tbody');
                table.append(body);
                rows.forEach((row, index) => {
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
            renderCueWithTips(longCue, row.long, row.tips);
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
            const subRow = document.createElement('div');
            subRow.className = 'result-sub-row';
            subRow.hidden = true;
            mainRow.append(sttActions, result);
            resultWrap.append(mainRow, subRow);
            controls.append(actions, resultWrap);
            controlsCell.append(controls);
            tr.append(cue, controlsCell);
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
            });
            card.append(table);
            root.append(card);
        });
        }
        window.ConversationDisplay?.format();
    }

    function initScriptMode() {
        [
            ['#scriptModeControl', () => scriptMode, v => { scriptMode = v; }],
            ['#hintModeControl', () => hintMode, v => { hintMode = v; }]
        ].forEach(([selector, get, set]) => {
            const control = $(selector);
            if (!control) return;
            control.addEventListener('click', event => {
                const buttonElement = event.target.closest('button[data-value]');
                if (!buttonElement || recordingSession || preparing || buttonElement.dataset.value === get()) return;
                stopPlayback();
                set(buttonElement.dataset.value);
                control.querySelectorAll('button[data-value]').forEach(btn => {
                    const selected = btn === buttonElement;
                    btn.classList.toggle('is-selected', selected);
                    btn.setAttribute('aria-pressed', String(selected));
                });
                renderExample();
                renderDrill();
            });
        });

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

        const acc = $('#unlearnedAccordion');
        if (acc) {
            try { if (sessionStorage.getItem('p84-unlearned-open') === 'true') acc.open = true; } catch (_) {}
            acc.addEventListener('toggle', () => {
                try { sessionStorage.setItem('p84-unlearned-open', String(acc.open)); } catch (_) {}
            });
        }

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

    document.querySelector('#drill1 .info-panel-desc').prepend(createLightbulbIcon());
    renderExample();
    document.querySelectorAll('.info-panel-desc').forEach(desc => {
        if (!desc.querySelector('.p82-lightbulb-icon')) desc.prepend(createLightbulbIcon());
    });
    renderDrill();
    initScriptMode();
    initVoices();
})();
