// ============================================================================
// Practice 7.3: ているform③ past tense
// ============================================================================

(() => {
"use strict";

const W = (kanji, hira, romaji, meaning) => (STTDisplay.register(kanji,hira,meaning), {
    kanji: DrillAnswer.kanjiNumbers(kanji), hira, romaji, meaning
});

const words = {
    yesterday: W("昨日", "きのう", "kinō", "yesterday"),
    mother: W("母", "はは", "haha", "my mother"),
    phone: W("電話する", "でんわする", "denwa suru", "to call"),
    afternoon: W(
        "昨日の午後", "きのうのごご",
        "kinō no gogo", "yesterday afternoon"
    ),
    morning10: W(
        "昨日の朝10時", "きのうのあさ10じ",
        "kinō no asa jū-ji", "yesterday at 10 a.m."
    ),
    afternoon2: W(
        "昨日の午後2時", "きのうのごご2じ",
        "kinō no gogo ni-ji", "yesterday at 2 p.m."
    ),
    night8: W(
        "昨日の夜8時", "きのうのよる8じ",
        "kinō no yoru hachi-ji", "yesterday at 8 p.m."
    ),
    morning: W(
        "昨日の午前中", "きのうのごぜんちゅう",
        "kinō no gozenchū", "yesterday morning"
    ),
    night9: W(
        "昨日の夜9時", "きのうのよる9じ",
        "kinō no yoru ku-ji", "yesterday at 9 p.m."
    ),
    letter: W("手紙", "てがみ", "tegami", "letter"),
    write: W("書く", "かく", "kaku", "to write"),
    pool: W("プール", "プール", "pūru", "pool"),
    swim: W("泳ぐ", "およぐ", "oyogu", "to swim"),
    karaoke: W("カラオケ", "カラオケ", "karaoke", "karaoke"),
    sing: W("歌う", "うたう", "utau", "to sing"),
    do: W("する", "する", "suru", "to do"),
    wait: W("待つ", "まつ", "matsu", "to wait"),
    help: W("手伝う", "てつだう", "tetsudau", "to help"),
    sister: W("妹", "いもうと", "imōto", "younger sister"),
    english: W("英語", "えいご", "eigo", "English"),
    teach: W("教える", "おしえる", "oshieru", "to teach"),
    kanji: W("漢字", "かんじ", "kanji", "kanji"),
    memorize: W("覚える", "おぼえる", "oboeru", "to memorize"),
    until: W("いつまで", "いつまで", "itsu made", "until when"),
    sleep: W("寝る", "ねる", "neru", "to sleep"),
    nine: W(
        "朝9時まで", "あさ9じまで",
        "asa ku-ji made", "until 9 a.m."
    ),
    company: W(
        "あの会社", "あのかいしゃ",
        "ano kaisha", "that company"
    ),
    work: W("働く", "はたらく", "hataraku", "to work"),
    lastyear: W(
        "去年まで", "きょねんまで",
        "kyonen made", "until last year"
    ),
    tokyo: W("東京", "とうきょう", "Tōkyō", "Tokyo"),
    live: W("住む", "すむ", "sumu", "to live"),
    three: W(
        "3年前まで", "3ねんまえまで",
        "san-nen mae made", "until three years ago"
    ),
    marry: W(
        "結婚する", "けっこんする",
        "kekkon suru", "to get married"
    ),
    bicycle: W("自転車", "じてんしゃ", "jitensha", "bicycle"),
    borrow: W("借りる", "かりる", "kariru", "to borrow"),
    untilYesterday: W(
        "昨日まで", "きのうまで",
        "kinō made", "until yesterday"
    ),
    homework: W(
        "宿題のこと", "しゅくだいのこと",
        "shukudai no koto", "the homework"
    ),
    forget: W("忘れる", "わすれる", "wasureru", "to forget"),
    earlier: W(
        "さっきまで", "さっきまで",
        "sakki made", "until a moment ago"
    )
};

const row = (
    label, cues, text, hira, marks = [], tag = ""
) => ({
    label, cues, text: DrillAnswer.kanjiNumbers(text), hira,
    marks: marks.map(DrillAnswer.kanjiNumbers), tag
});

const pair = (a, b) => [a, b];

const sections = [
    {
        title: "Drill 1: Compare Past & Past Continuous",
        instruction:
            "💡Compare a completed action with an ongoing action at a past time.",

        example: pair(
            row(
                "Past Tense:",
                ["yesterday", "mother", "phone"],
                "昨日、母に電話しました。",
                "きのう、ははにでんわしました。",
                ["ました"],
                "past"
            ),
            row(
                "Past Continuous:",
                ["afternoon", "mother", "phone"],
                "昨日の午後、母に電話していました。",
                "きのうのごご、ははにでんわしていました。",
                ["昨日の午後", "きのうのごご", "ていました"],
                "ongoing"
            )
        ),

        items: [
            pair(
                row(
                    "Past:",
                    ["yesterday", "letter", "write"],
                    "昨日、手紙を書きました。",
                    "きのう、てがみをかきました。",
                    [],
                    "past"
                ),
                row(
                    "Past Continuous:",
                    ["morning10", "letter", "write"],
                    "昨日の朝10時、手紙を書いていました。",
                    "きのうのあさ10じ、てがみをかいていました。",
                    [],
                    "ongoing"
                )
            ),
            pair(
                row(
                    "Past:",
                    ["yesterday", "pool", "swim"],
                    "昨日、プールで泳ぎました。",
                    "きのう、プールでおよぎました。",
                    [],
                    "past"
                ),
                row(
                    "Past Continuous:",
                    ["afternoon2", "pool", "swim"],
                    "昨日の午後2時、プールで泳いでいました。",
                    "きのうのごご2じ、プールでおよいでいました。",
                    [],
                    "ongoing"
                )
            ),
            pair(
                row(
                    "Past:",
                    ["yesterday", "karaoke", "sing"],
                    "昨日、カラオケで歌いました。",
                    "きのう、カラオケでうたいました。",
                    [],
                    "past"
                ),
                row(
                    "Past Continuous:",
                    ["night8", "karaoke", "sing"],
                    "昨日の夜8時、カラオケで歌っていました。",
                    "きのうのよる8じ、カラオケでうたっていました。",
                    [],
                    "ongoing"
                )
            )
        ]
    },

    {
        title: "Drill 2: What were you doing?",
        instruction:
            "💡Use the cues to ask and answer.",

        example: pair(
            row(
                "Q:",
                ["night8", "do"],
                "昨日の夜8時、何をしていましたか。",
                "きのうのよる8じ、なにをしていましたか。",
                [
                    "昨日の夜8時",
                    "きのうのよる8じ",
                    "ていましたか"
                ]
            ),
            row(
                "A:",
                ["night8", "wait"],
                "昨日の夜8時、友だちを待っていました。",
                "きのうのよる8じ、ともだちをまっていました。",
                [
                    "昨日の夜8時",
                    "きのうのよる8じ",
                    "ていました"
                ]
            )
        ),

        items: [
            pair(
                row(
                    "Q:",
                    ["morning", "do"],
                    "昨日の午前中、何をしていましたか。",
                    "きのうのごぜんちゅう、なにをしていましたか。"
                ),
                row(
                    "A:",
                    ["morning", "mother", "help"],
                    "昨日の午前中、母を手伝っていました。",
                    "きのうのごぜんちゅう、ははをてつだっていました。"
                )
            ),
            pair(
                row(
                    "Q:",
                    ["afternoon", "do"],
                    "昨日の午後、何をしていましたか。",
                    "きのうのごご、なにをしていましたか。"
                ),
                row(
                    "A:",
                    ["afternoon", "sister", "english", "teach"],
                    "昨日の午後、妹に英語を教えていました。",
                    "きのうのごご、いもうとにえいごをおしえていました。"
                )
            ),
            pair(
                row(
                    "Q:",
                    ["night9", "do"],
                    "昨日の夜9時、何をしていましたか。",
                    "きのうのよる9じ、なにをしていましたか。"
                ),
                row(
                    "A:",
                    ["night9", "kanji", "memorize"],
                    "昨日の夜9時、漢字を覚えていました。",
                    "きのうのよる9じ、かんじをおぼえていました。"
                )
            )
        ]
    },

    {
        title: "Drill 3: Until when?",
        instruction:
            "💡 Ask when an activity or state ended. " +
            "Answer using まで and ていました.",

        example: pair(
            row(
                "Q:",
                ["until", "sleep"],
                "いつまで寝ていましたか。",
                "いつまでねていましたか。",
                ["いつまで", "ていましたか"]
            ),
            row(
                "A:",
                ["nine", "sleep"],
                "朝9時まで寝ていました。",
                "あさ9じまでねていました。",
                ["まで", "ていました"]
            )
        ),

        items: [
            pair(
                row(
                    "Q:",
                    ["until", "company", "work"],
                    "いつまであの会社で働いていましたか。",
                    "いつまであのかいしゃではたらいていましたか。"
                ),
                row(
                    "A:",
                    ["lastyear", "company", "work"],
                    "去年まで、あの会社で働いていました。",
                    "きょねんまで、あのかいしゃではたらいていました。"
                )
            ),
            pair(
                row(
                    "Q:",
                    ["until", "tokyo", "live"],
                    "いつまで東京に住んでいましたか。",
                    "いつまでとうきょうにすんでいましたか。"
                ),
                row(
                    "A:",
                    ["three", "tokyo", "live"],
                    "3年前まで、東京に住んでいました。",
                    "3ねんまえまで、とうきょうにすんでいました。"
                )
            ),
            pair(
                row(
                    "Q:",
                    ["until", "marry"],
                    "いつまで結婚していましたか。",
                    "いつまでけっこんしていましたか。"
                ),
                row(
                    "A:",
                    ["lastyear", "marry"],
                    "去年まで結婚していました。",
                    "きょねんまでけっこんしていました。"
                )
            ),
            pair(
                row(
                    "Q:",
                    ["until", "bicycle", "borrow"],
                    "いつまで自転車を借りていましたか。",
                    "いつまでじてんしゃをかりていましたか。"
                ),
                row(
                    "A:",
                    ["untilYesterday", "bicycle", "borrow"],
                    "昨日まで自転車を借りていました。",
                    "きのうまでじてんしゃをかりていました。"
                )
            ),
            pair(
                row(
                    "Q:",
                    ["until", "homework", "forget"],
                    "いつまで宿題のことを忘れていましたか。",
                    "いつまでしゅくだいのことをわすれていましたか。"
                ),
                row(
                    "A:",
                    ["earlier", "homework", "forget"],
                    "さっきまで、宿題のことを忘れていました。",
                    "さっきまで、しゅくだいのことをわすれていました。"
                )
            )
        ]
    }
];

let scriptMode = 'kanji';
let hintMode = 'hover';
let speechStyle = 'formal';
let englishCues = false;
let manual = false;
let autoplay = true;
let session = null;
let preparing = false;
let playingAudio = null;
let utterance = null;
const playingButtons = new Map();

const views = new Map();

// 録音時のモデルと判定を、音声・抽出文と一緒に保持する。
class RecordingResults extends Map {
    set(key, value) {
        const model = views.get(key)?.r;

        return super.set(key, {
            ...value,
            modelText: value.modelText ?? model?.text,
            modelHira: value.modelHira ?? model?.hira
        });
    }
}

const saved = new RecordingResults();
const $ = id => document.getElementById(id);

const escape = s => String(s).replace(
    /[&<>"']/g,
    c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c])
);

// 確定済みの教材内容
words.car = W('車', 'くるま', 'kuruma', 'car');
words.hold = W('持つ', 'もつ', 'motsu', 'to have');
words.do = W(
    '何をする',
    'なにをする',
    'nani o suru',
    'what to do'
);

sections[2].title =
    'Drill 3: Until when did that state continue?';

sections[2].instruction =
    '💡Ask and answer with まで.';

sections[2].items[0] = pair(
    row(
        'Q:',
        ['until', 'car', 'hold'],
        'いつまで車を持っていましたか。',
        'いつまでくるまをもっていましたか。'
    ),
    row(
        'A:',
        ['lastyear', 'car', 'hold'],
        '去年まで、車を持っていました。',
        'きょねんまで、くるまをもっていました。'
    )
);

const dictionary = [
    ['午前中', 'ごぜんちゅう'],
    ['自転車', 'じてんしゃ'],
    ['友達', 'ともだち'],
    ['友だち', 'ともだち'],
    ['昨日', 'きのう'],
    ['午後', 'ごご'],
    ['手紙', 'てがみ'],
    ['電話', 'でんわ'],
    ['手伝', 'てつだ'],
    ['英語', 'えいご'],
    ['漢字', 'かんじ'],
    ['会社', 'かいしゃ'],
    ['東京', 'とうきょう'],
    ['結婚', 'けっこん'],
    ['宿題', 'しゅくだい'],
    ['去年', 'きょねん'],
    ['年前', 'ねんまえ'],
    ['覚', 'おぼ'],
    ['教', 'おし'],
    ['働', 'はたら'],
    ['住', 'す'],
    ['借', 'か'],
    ['忘', 'わす'],
    ['書', 'か'],
    ['泳', 'およ'],
    ['歌', 'うた'],
    ['待', 'ま'],
    ['寝', 'ね'],
    ['母', 'はは'],
    ['妹', 'いもうと'],
    ['何', 'なに'],
    ['朝', 'あさ'],
    ['夜', 'よる'],
    ['時', 'じ'],
    ['車', 'くるま'],
    ['持', 'も']
];

function hira(text) {
    let value = DrillAnswer.numbers(text);

    for (const [from, to] of dictionary) {
        value = value.split(from).join(to);
    }

    return value.replace(
        /[ァ-ヶ]/g,
        c => String.fromCharCode(c.charCodeAt(0) - 96)
    );
}

function normalize(text) {
    return hira(text)
        .replace(/三(?=ねんまえ)/g, '3')
        .replace(/十(?=じ)/g, '10')
        .replace(/二(?=じ)/g, '2')
        .replace(/八(?=じ)/g, '8')
        .replace(/九(?=じ)/g, '9')
        .replace(/くじ|きゅうじ/g, '9じ')
        .replace(/はちじ/g, '8じ')
        .replace(/じゅうじ/g, '10じ')
        .replace(/にじ/g, '2じ')
        .replace(/さんねんまえ/g, '3ねんまえ')
        .replace(/[\s、。．,.!！「」『』]/g, '');
}

function convert(text, question = false, keepParticles = false) {
    if (speechStyle === 'formal') return text;

    let value = String(text);

    const endings = [
        ['電話しました', '電話した'],
        ['でんわしました', 'でんわした'],
        ['書きました', '書いた'],
        ['かきました', 'かいた'],
        ['泳ぎました', '泳いだ'],
        ['およぎました', 'およいだ'],
        ['歌いました', '歌った'],
        ['うたいました', 'うたった']
    ];

    for (const [from, to] of endings) {
        value = value.replace(from, to);
    }

    value = value.replace(
        /ていました(か)?[。？?]?$/,
        (_, q) =>
            (speechStyle === 'casual' ? 'てた' : 'ていた') +
            (q ? '？' : '。')
    );

    value = value.replace(
        /でいました(か)?[。？?]?$/,
        (_, q) =>
            (speechStyle === 'casual' ? 'でた' : 'でいた') +
            (q ? '？' : '。')
    );

    if (speechStyle === 'casual') {
        if (!keepParticles) value = value.replace(/を/g, '');

        // 質問には「よ」を付けない。
        if (!question) {
            value = value.replace(/。$/, 'よ。');
        }
    }

    return value;
}

function model(r) {
    const question = r.label === 'Q:';

    return {
        ...r,
        question,
        text: convert(r.text, question),
        hira: convert(r.hira, question),
        replyHiras: r.replyHiras?.flatMap(text => [convert(text, false), convert(text, false, true)]),
        marks: r.marks.map(mark =>
            convert(mark, question)
                .replace(
                    /ました/g,
                    speechStyle === 'formal' ? 'ました' : 'た'
                )
                .replace(/[。？?]$/, '')
        )
    };
}

function word(key) {
    const w = words[key];

    if (englishCues) {
        return (
            `<span class="target-word">` +
            escape(w.meaning.replace(/^to\s+/, '')) +
            `</span>`
        );
    }

    const text = escape(
        scriptMode === 'kanji' ? w.kanji : w.hira
    );
    const hint = escape(w.romaji === w.meaning ? w.romaji : w.romaji + ', ' + w.meaning);

    if (hintMode === 'off') {
        return `<span class="target-word">${text}</span>`;
    }

    if (hintMode === 'paren') {
        return (
            `<span class="target-word">${text}</span>` +
            `<span class="vocab-inline">(${hint})</span>`
        );
    }

    return (
        `<span class="tooltip-wrap">` +
        `<span class="target-word">${text}</span>` +
        `<span class="tooltip-tip">${hint}</span>` +
        `</span>`
    );
}

// Display trial: keep each Japanese cue and its vocabulary hint together on a line.
function cueWords(keys) {
    if (englishCues) return keys.map(word).join(' / ');
    if (hintMode !== 'paren') return keys.map(word).join('/');
    return keys.map(key => `<span class="p73-display-cue-unit">${word(key)}</span>`).join('');
}

function sentence(r) {
    const text = scriptMode === 'kanji' ? r.text : r.hira;

    const marks = [...new Set(r.marks)]
        .filter(Boolean)
        .sort((a, b) => b.length - a.length);

    if (!marks.length) return escape(text);

    const pattern = new RegExp(
        marks.map(x =>
            x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        ).join('|'),
        'g'
    );

    let out = '';
    let offset = 0;

    for (const match of text.matchAll(pattern)) {
        out +=
            escape(text.slice(offset, match.index)) +
            SemanticDisplay.highlightHTML(match[0], 'p73-gold');

        offset = match.index + match[0].length;
    }

    return out + escape(text.slice(offset));
}

function badge(r, section) {
    const type = section === 2
        ? 'state'
        : r.tag === 'past'
            ? 'past'
            : 'ongoing';

    const label = {
        past: '⏪Past',
        ongoing: '◀️Past Ongoing',
        state: '⏳Past State'
    };

    return (
        `<span class="p73-tense p73-${type}">` +
        label[type] +
        `</span>`
    );
}

function button(text, fn, tip = '') {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'example-button';
    if (typeof text === 'string') {
        b.append(document.createTextNode(text));
    } else if (text instanceof Node) {
        b.append(text);
    }
    b.onclick = fn;

    if (tip) {
        b.classList.add('custom-tip-wrap');

        const t = document.createElement('span');
        t.className = 'custom-tip-box';
        t.textContent = tip;
        b.append(t);
    }

    return b;
}

function stopPlayback() {
    DrillAudio.invalidatePlayback();
    // Detach callbacks before cancel: browsers may deliver an error synchronously.
    if (utterance) {
        utterance.onend = null;
        utterance.onerror = null;
    }
    if (playingAudio) {
        playingAudio.onended = null;
        playingAudio.onerror = null;
    }
    try {
        window.speechSynthesis?.pause();
        window.speechSynthesis?.cancel();
    } catch (e) {}

    if (playingAudio) {
        try {
            playingAudio.pause();
            playingAudio.currentTime = 0;
            playingAudio.src = "";
        } catch (e) {}
        playingAudio = null;
    }

    for (const [button, {children, label}] of playingButtons) {
        button.replaceChildren(...children);
        button.classList.remove('is-playing');
        button.style.removeProperty('--p73-play-width');
        button.style.removeProperty('--p73-play-height');
        if (label === null) button.removeAttribute('aria-label');
        else button.setAttribute('aria-label', label);
    }
    playingButtons.clear();
    utterance = null;
}

function markPlaying(...buttons) {
    const targets = buttons.filter(Boolean);
    const dimensions = targets.map(button => button.getBoundingClientRect());
    targets.forEach((button, index) => {
        playingButtons.set(button, {children: [...button.childNodes], label: button.getAttribute('aria-label')});
        button.replaceChildren(FluentIcons.create('stop', 24, '', 'regular'));
        button.style.setProperty('--p73-play-width', dimensions[index].width + 'px');
        button.style.setProperty('--p73-play-height', dimensions[index].height + 'px');
        button.classList.add('is-playing');
        button.setAttribute('aria-label', 'Stop playback');
    });
}

document.addEventListener('click', event => {
    if (!playingButtons.has(event.target.closest('button'))) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    stopPlayback();
}, true);

function speechText(text) {
    let value = String(text)
        .replace(/夜(?:9|９|九)時/g, 'よるくじ')
        .replace(/よる(?:9|９|九)じ/g, 'よるくじ')
        .replace(
            /^いつまで[、,\s]*/,
            'いつまで、'
        );

    const verb = value.match(
        /(電話し|書き|書い|泳ぎ|泳い|歌い|歌っ|待っ|手伝っ|教え|覚え|寝|働い|住ん|結婚し|借り|忘れ|持っ|し)(?:ました|ていました|でいました|ていた|でいた|てた|でた|た|だ)/
    );

    if (verb && verb.index > 0) {
        value =
            value.slice(0, verb.index)
                .replace(/[、,\s]+$/, '') +
            '、' +
            value.slice(verb.index);
    }

    return value;
}

const VOICE_STORAGE_KEY73 = 'october2026.selectedVoiceName';
let preferredVoice73 = null;
let selectedVoiceName73 = null;

function voicePriorityRank73(v) {
    if (DrillAudio.isChromeJapanese3(v)) return -1;
    const name = (v && v.name) ? v.name : '';
    if (/chrome os/i.test(name)) return 0;
    if (/google/i.test(name)) return 1;
    if (/nanami/i.test(name)) return 2;
    if (/keita/i.test(name)) return 3;
    if (/haruka/i.test(name)) return 4;
    return 5;
}

function setupPreferredVoice73() {
    try {
        const synth = window.speechSynthesis;
        const voices = synth ? synth.getVoices() : [];

        const japanese = (voices || [])
            .filter(v => v && v.lang && /^ja(?:$|[-_])/i.test(v.lang))
            .sort((a, b) => voicePriorityRank73(a) - voicePriorityRank73(b));

        let savedName = null;
        try {
            savedName = localStorage.getItem(VOICE_STORAGE_KEY73);
        } catch (e) {}
        if (!savedName) {
            savedName = selectedVoiceName73;
        }

        let selected = savedName
            ? japanese.find(v => v.name === savedName)
            : null;

        if (!selected) {
            selected = japanese[0] || null;
        }

        preferredVoice73 = selected;

        const selectEl = document.getElementById('voiceSelect');
        if (selectEl) {
            selectEl.setAttribute('translate', 'no');
            selectEl.classList.add('notranslate', 'is-enhanced');

            const labelEl = document.querySelector('label[for="voiceSelect"]');
            if (labelEl) {
                labelEl.setAttribute('for', 'voiceDropdownBtn');
            }

            let dropdownEl = document.getElementById('voiceDropdown');
            if (!dropdownEl) {
                dropdownEl = document.createElement('div');
                dropdownEl.id = 'voiceDropdown';
                dropdownEl.className = 'voice-dropdown notranslate';
                dropdownEl.setAttribute('translate', 'no');

                const btn = document.createElement('button');
                btn.type = 'button';
                btn.id = 'voiceDropdownBtn';
                btn.className = 'voice-dropdown-btn notranslate';
                btn.setAttribute('translate', 'no');
                btn.setAttribute('aria-haspopup', 'listbox');
                btn.setAttribute('aria-expanded', 'false');

                const btnLabel = document.createElement('span');
                btnLabel.className = 'voice-dropdown-btn-label';

                const btnArrow = document.createElement('span');
                btnArrow.className = 'voice-dropdown-btn-arrow';
                btnArrow.setAttribute('aria-hidden', 'true');
                btnArrow.textContent = '▾';

                btn.append(btnLabel, btnArrow);

                const menu = document.createElement('ul');
                menu.id = 'voiceDropdownMenu';
                menu.className = 'voice-dropdown-menu notranslate';
                menu.setAttribute('translate', 'no');
                menu.setAttribute('role', 'listbox');
                menu.hidden = true;

                dropdownEl.append(btn, menu);
                selectEl.insertAdjacentElement('afterend', dropdownEl);

                btn.addEventListener('click', event => {
                    event.stopPropagation();
                    if (btn.disabled) return;
                    const willOpen = menu.hidden;
                    menu.hidden = !willOpen;
                    btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
                });

                document.addEventListener('click', event => {
                    if (!dropdownEl.contains(event.target)) {
                        menu.hidden = true;
                        btn.setAttribute('aria-expanded', 'false');
                    }
                });

                document.addEventListener('keydown', event => {
                    if (event.key === 'Escape' && !menu.hidden) {
                        menu.hidden = true;
                        btn.setAttribute('aria-expanded', 'false');
                    }
                });
            }

            const btn = document.getElementById('voiceDropdownBtn');
            const btnLabel = dropdownEl.querySelector('.voice-dropdown-btn-label');
            const menu = document.getElementById('voiceDropdownMenu');

            if (!selectEl.dataset.bound) {
                selectEl.dataset.bound = 'true';
                selectEl.addEventListener('change', () => {
                    selectedVoiceName73 = selectEl.value;
                    try {
                        localStorage.setItem(
                            VOICE_STORAGE_KEY73,
                            selectEl.value
                        );
                    } catch (e) {}
                    setupPreferredVoice73();
                });
            }

            const signature = japanese.map(v => v.name).join('||');
            if (selectEl.dataset.voicesSignature !== signature) {
                selectEl.dataset.voicesSignature = signature;
                selectEl.replaceChildren();
                if (menu) menu.replaceChildren();

                if (!japanese.length) {
                    const opt = document.createElement('option');
                    opt.value = '';
                    opt.textContent = 'No Japanese voice available';
                    selectEl.append(opt);
                    selectEl.disabled = true;
                    if (btn) btn.disabled = true;
                    if (btnLabel) btnLabel.textContent = 'No Japanese voice available';
                    if (menu) menu.hidden = true;
                } else {
                    selectEl.disabled = false;
                    if (btn) btn.disabled = false;
                    japanese.forEach(v => {
                        const opt = document.createElement('option');
                        opt.value = v.name;
                        opt.textContent = v.name;
                        opt.setAttribute('translate', 'no');
                        opt.className = 'notranslate';
                        selectEl.append(opt);

                        if (menu) {
                            const item = document.createElement('li');
                            item.className = 'voice-dropdown-item notranslate';
                            item.setAttribute('translate', 'no');
                            item.setAttribute('role', 'option');
                            item.dataset.voiceName = v.name;
                            item.textContent = v.name;
                            item.addEventListener('click', event => {
                                event.stopPropagation();
                                selectedVoiceName73 = v.name;
                                try {
                                    localStorage.setItem(VOICE_STORAGE_KEY73, v.name);
                                } catch (e) {}
                                menu.hidden = true;
                                if (btn) btn.setAttribute('aria-expanded', 'false');
                                setupPreferredVoice73();
                            });
                            menu.append(item);
                        }
                    });
                }
            }

            if (selected && selectEl.value !== selected.name) {
                selectEl.value = selected.name;
            }
            if (btnLabel && japanese.length) {
                btnLabel.textContent = selected ? selected.name : japanese[0].name;
            }
            if (menu) {
                Array.from(menu.children).forEach(item => {
                    const isSelected = Boolean(
                        selected && item.dataset.voiceName === selected.name
                    );
                    item.classList.toggle('is-selected', isSelected);
                    item.setAttribute('aria-selected', isSelected ? 'true' : 'false');
                });
            }
        }
    } catch (e) {
        console.warn('Voice setup error:', e);
    }
}

if (window.speechSynthesis) {
    setupPreferredVoice73();

    if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged =
            setupPreferredVoice73;
    }
}

function speak(text, b, done, relay = false) {
    if (!relay) stopPlayback();

    if (!window.speechSynthesis) {
        if (done) done();
        return;
    }

    setupPreferredVoice73();

    const u = new SpeechSynthesisUtterance(
        speechText(text)
    );

    u.lang = 'ja-JP';
    u.rate = 0.8;

    if (preferredVoice73) {
        u.voice = preferredVoice73;
    }

    markPlaying(b);
    utterance = u;

    const finish = () => {
        if (utterance !== u) return;
        if (relay) utterance = null;
        else stopPlayback();
        if (done) done();
    };

    u.onend = finish;
    u.onerror = finish;

    DrillAudio.speak(u);
}
function playRecording(key, b) {
    const value = saved.get(key);

    if (!value?.url || session || preparing) return;

    stopPlayback();

    playingAudio = new Audio(value.url);
    playingAudio.playbackRate = 1;

    markPlaying(b);

    const audio = playingAudio;
    const finish = () => {
        if (playingAudio === audio) stopPlayback();
    };
    audio.onended = finish;
    audio.onerror = finish;
    DrillAudio.play(audio, finish);
}

function diffTokens(text, context) {
    const chars = Array.from(String(text).normalize('NFKC'));
    const units = dictionary.map(([word]) => word).sort((a, b) => b.length - a.length);
    const value = chars.join('');
    const spoken = DrillAnswer.stripSpeechFillers(value.trim(), 'ja');
    const start = Array.from(value.trimEnd()).length - Array.from(spoken).length;
    const suffix = context.style !== 'informal' && !context.question
        ? value.match(/(?:よね|よ|ね)[。\s]*$/u) : null;
    const limit = suffix ? Array.from(value.slice(0, suffix.index)).length : chars.length;
    const tokens = [];
    for (let i = start; i < limit;) {
        const rest = chars.slice(i, limit).join('');
        const unit = units.find(word => rest.startsWith(word)) || chars[i];
        const end = i + Array.from(unit).length;
        for (const c of normalize(unit)) tokens.push({c, start:i, end});
        i = end;
    }
    return {chars, tokens};
}

function findSavedDiff(actual, saved) {
    const refs = saved.acceptedTexts?.length ? saved.acceptedTexts
        : [saved.modelText, saved.modelHira].filter(Boolean);
    const {chars, tokens} = diffTokens(actual, saved);
    const values = list => list.map(token => token.c);
    const best = DrillAnswer.computeMismatchDiff(values(tokens), refs.map(ref => values(diffTokens(ref, saved).tokens)));
    if (!best) return null;
    const red = new Set();
    for (const index of best.redTokenIndexes) {
        for (let offset = tokens[index].start; offset < tokens[index].end; offset++) red.add(offset);
    }
    const gaps = new Set([...best.missingTokenIndexes].map(index => tokens[index]?.start ?? tokens.at(-1)?.end ?? 0));
    return STTDisplay.projectDiff({chars, red, gaps}, actual);
}

function savedStatus(value) {
    if (!value || !normalize(value.rawTranscript ?? value.raw ?? '')) return null;
    return value.status ?? value.judgment ?? (typeof value.correct === 'boolean'
        ? value.correct ? 'accepted' : 'mismatch' : null);
}

function showResult(key, notice = '') {
    for(const section of sections)for(const rows of [section.example,...section.items])for(const r of rows)STTDisplay.register(r.text,r.hira);
    const v = views.get(key);
    if (!v) return;
    v.result.classList.remove('not-recorded-yet');

    const value = saved.get(key);

    v.result.replaceChildren();
    v.correction.replaceChildren();
    v.correction.hidden = true;

    if (session?.key === key) {
        v.result.textContent = 'Recording...';
        return;
    }

    const raw = value?.rawTranscript ?? value?.raw;
    if (raw) {
        const displayed = STTDisplay.format(raw, {mode:scriptMode, anchor:v.result, context:value.modelText || v.r.text});
        const status = savedStatus(value);
        if (status === 'accepted') {
            FeedbackStatus.appendAccepted(v.result, displayed);
        } else if (status === 'incomplete') {
            const badge = document.createElement('span');
            badge.className = 'p82-incomplete-mark';
            badge.setAttribute('role', 'img');
            badge.setAttribute('aria-label', 'Incomplete');
            const icon = document.querySelector('.p82-trio-incomplete').cloneNode(true);
            icon.classList.remove('p82-trio-icon', 'p82-trio-incomplete');
            icon.setAttribute('aria-hidden', 'true');
            badge.append(icon);
            v.result.append(badge, document.createTextNode(displayed));
        } else if (status === 'mismatch') {
            const best = findSavedDiff(displayed, value);
            const red = text => {
                const span = document.createElement('span');
                span.style.color = 'var(--error-text)';
                span.textContent = text;
                v.result.append(span);
            };

            if (!best) v.result.append(document.createTextNode(displayed));
            for (let i = 0; best && i <= best.chars.length; i++) {
                if (best.gaps.has(i)) red('＿');
                if (i === best.chars.length) break;

                if (best.red.has(i)) {
                    red(best.chars[i]);
                } else {
                    v.result.append(
                        document.createTextNode(best.chars[i])
                    );
                }
            }

            FeedbackStatus.setMismatch(v.correction);
            v.correction.hidden = false;
        } else {
            v.result.append(document.createTextNode(displayed));
        }
    } else {
        v.result.textContent = '… Not yet';
        v.result.classList.add('not-recorded-yet');
    }

    if (value?.url) {
        const play = button(
            '▶️',
            () => playRecording(key, play),
            'Play your recorded voice'
        );

        play.classList.add('play-recording-btn');
        v.result.append(play);
    }

    if (notice) {
        const n = document.createElement('span');
        n.className = 'p73-notice';
        n.textContent = notice;
        v.result.append(n);
    }
}

function render() {
    const root = $('drill1Container');
    root.replaceChildren();
    views.clear();

    sections.forEach((section, si) => {
        const example = document.createElement('div');
        example.className = 'example-box p73-example';

        if (si) example.classList.add('p73-new-section');

        const et = document.createElement('table');
        et.className = 'p73-example-table';

        const eb = document.createElement('tbody');
        et.append(eb);

        const questionResponse = section.example.some(source => source.label === 'Q:');
        if (questionResponse) {
            const heading = document.createElement('div');
            heading.className = 'example-category-heading';
            heading.innerHTML = badge(model(section.example[0]), si);
            example.append(heading);
        }
        section.example.forEach(source => {
            const r = model(source);
            const tr = document.createElement('tr');

            const kind = document.createElement('td');
            kind.className = 'p73-example-kind';
            if (!questionResponse) kind.innerHTML = badge(r, si);
            if (/^(Q|A):$/.test(r.label)) {
                const role = document.createElement('strong');
                role.className = 'example-label-title';
                role.textContent = r.label;
                kind.append(role);
            }

            const cue = document.createElement('td');
            cue.className = 'p73-example-cues';
            cue.innerHTML = cueWords(r.cues);

            const arrow = document.createElement('td');
            arrow.textContent = '👉';

            const lc = document.createElement('td');
            const listen = button('🔊きく', () => {
                if (!session && !preparing) {
                    speak(r.text, listen);
                }
            });
            lc.append(listen);

            const text = document.createElement('td');
            text.className = 'p73-example-model';
            text.innerHTML = SemanticDisplay.exampleNegativeHTML(sentence(r));

            tr.append(kind, cue, arrow, lc, text);
            eb.append(tr);
        });

        example.append(et);
        root.append(example);

        const panel = document.createElement('div');
        panel.className = 'info-panel info-panel-task1';
        panel.innerHTML =
            `<span class="info-panel-title">` +
            escape(section.title.replace(
                'Past Continuous',
                'Past Ongoing'
            )) +
            `</span>` +
            `<span class="info-panel-desc">` +
            escape(section.instruction) +
            `</span>`;

        root.append(panel);

        const cards = [];

        section.items.forEach((sources, index) => {
            const card = document.createElement('div');
            card.className = 'drill-row p73-question-card';
            card.dataset.section = String(si);

            const table = document.createElement('table');
            table.className =
                'p73-question-table recording-table';

            const cols = document.createElement('colgroup');

            for (let k = 0; k < 3; k++) {
                cols.append(document.createElement('col'));
            }

            cols.children[0].style.width = '34px';
            table.append(cols);

            const body = document.createElement('tbody');
            table.append(body);

            sources.forEach((source, ri) => {
                const r = model(source);
                const key = `${si}-${index}-${ri}`;
                const tr = document.createElement('tr');
                tr.dataset.p73RecordingKey = key;

                if (!ri) {
                    const num = document.createElement('td');
                    num.rowSpan = sources.length;
                    num.className = 'p73-number';
                    num.textContent = (index + 1) + '.';
                    tr.append(num);
                }

                const cue = document.createElement('td');
                cue.className = 'prompt-label';
                cue.innerHTML = cueWords(r.cues);
                if (/^[QA]:$/.test(r.label)) cue.prepend(ConversationDisplay.roleLabel(r.label[0]), document.createTextNode(' '));

                const cell = document.createElement('td');
                cell.className = 'p73-controls';

                const line = document.createElement('div');
                line.className = 'recording-controls';

                const actions = document.createElement('div');
                actions.className = 'recording-actions';

                const listen = button('🔊きく', () => {
                    if (!session && !preparing) {
                        speak(r.text, listen);
                    }
                });

                const type = si === 0
                    ? document.createElement('span')
                    : null;
                if (type) type.innerHTML = badge(r, si);

                const rec = button(
                    '🎙️とる',
                    () => record(key, r)
                );

                const stop = button('⏹️', () => {
                    if (session?.key === key) session.stop();
                });
                stop.disabled = true;

                actions.append(listen);
                if (type) actions.append(type);
                actions.append(rec, stop);

                if (window.QuestionIndicator && typeof window.QuestionIndicator.attach === 'function') {
                    window.QuestionIndicator.attach(stop, Boolean(r.question));
                }

                const wrap = document.createElement('span');
                wrap.className = 'recording-result';

                const result = document.createElement('span');
                result.className = 'result-text';
                wrap.append(result);

                line.append(actions, wrap);

                const correction = document.createElement('div');
                correction.className = 'correction-box';
                correction.hidden = true;

                cell.append(line, correction);
                tr.append(cue, cell);
                body.append(tr);

                views.set(key, {
                    r, rec, stop, result, correction
                });

                showResult(key);
            });

            card.append(table);
            root.append(card);
            cards.push(table);
        });

        let width = 0;

        cards.forEach(table => {
            table.querySelectorAll('.prompt-label')
                .forEach(cell => {
                    const measure =
                        document.createElement('span');

                    measure.innerHTML = cell.innerHTML;

                    Object.assign(measure.style, {
                        position: 'absolute',
                        visibility: 'hidden',
                        display: 'inline-block',
                        width: 'max-content',
                        whiteSpace: 'nowrap',
                        font: 'inherit'
                    });

                    measure.querySelectorAll(
                        '.tooltip-tip,.custom-tip-box'
                    ).forEach(t => t.remove());

                    cell.append(measure);

                    width = Math.max(
                        width,
                        Math.ceil(
                            measure.getBoundingClientRect().width
                        )
                    );

                    measure.remove();
                });
        });

        cards.forEach(table => {
            table.style.setProperty('--practice73-cue-width', (width + 8) + 'px');
            table.querySelector('colgroup')
                .children[1].style.width = (width + 8) + 'px';
        });
    });

    const panel = document.createElement('section');
    panel.id = 'practice73Drill4Panel';
    panel.className =
        'info-panel info-panel-task1 drill-cue-panel';

    const copy = document.createElement('div');
    copy.className = 'drill-cue-copy';
    copy.innerHTML =
        '<span class="info-panel-title drill-cue-title">' +
        'Drill 4: Practice with English cues</span>' +
        '<span class="info-panel-desc drill-cue-description">' +
        '💡Use English cues for Drills 1–3.</span>';

    const toggle = button(
        englishCues
            ? 'Display Japanese Cues'
            : 'Display English Cues',
        () => {
            if (session || preparing) return;

            stopPlayback();
            englishCues = !englishCues;
            render();

            // Return to the first Drill heading with one line of context above it.
            requestAnimationFrame(() => {
                const example = document.querySelector(
                    '#drill1Container .info-panel:not(.drill-cue-panel)'
                );
                if (!example) return;
                const computed = getComputedStyle(example);
                const fontSize = parseFloat(computed.fontSize) || 16;
                const lineHeight =
                    parseFloat(computed.lineHeight) || fontSize * 1.5;
                const top = window.scrollY +
                    example.getBoundingClientRect().top - lineHeight;
                window.scrollTo({
                    top: Math.max(0, top),
                    behavior: 'smooth'
                });
            });
        }
    );

    toggle.className = 'drill-cue-button';
    toggle.classList.toggle('is-english', englishCues);
    toggle.setAttribute('aria-pressed', String(englishCues));

    panel.append(copy, toggle);
    root.append(panel);

    sync();
}

function sync() {
    const blocked = Boolean(session || preparing);

    $('drill1Container')?.querySelectorAll('button')
        .forEach(b => b.disabled = blocked);

    document.querySelectorAll(
        '.compact-settings .segmented-option, ' +
        '.compact-settings input'
    ).forEach(control => {
        control.disabled = blocked;
    });
    views.forEach((v, key) => {
        const canStop =
            session?.key === key &&
            session.manual &&
            !session.stopping;

        v.stop.disabled = !canStop;
        v.stop.classList.toggle(
            'stop-btn-active',
            Boolean(canStop)
        );
    });
}
async function record(key, r) {
    if (session || preparing) return;

    const Recognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!Recognition || !window.MediaRecorder) {
        showResult(
            key,
            "Speech recognition or recording is not supported."
        );
        return;
    }

    const answer = answerContext73(r, speechStyle);
    stopPlayback();
    preparing = true;
    sync();

    views.get(key).result.textContent =
        "Preparing microphone...";

    let stream;

    try {
        stream = await DrillAudio.getUserMedia({
            audio: true
        });
    } catch (e) {
        preparing = false;
        sync();
        if (e.name === "AbortError") return;
        showResult(key, DrillAudio.microphoneError(e));
        sync();
        return;
    }

    preparing = false;

    const s = {
        key,
        manual,
        stopping: false,
        finished: false,
        heard: false,
        raw: "",
        interim: "",
        chunks: [],
        timers: [],
        recognitionDone: false,
        recorderDone: false,
        discard: false,
        notice: "",
        context: null
    };

    session = s;

    const clear = () => {
        s.timers.forEach(id => {
            clearTimeout(id);
            clearInterval(id);
        });

        s.timers = [];

        if (s.context) {
            s.context.close().catch(() => {});
            s.context = null;
        }
    };

    const finish = () => {
        if (
            s.finished ||
            !s.recognitionDone ||
            !s.recorderDone
        ) {
            return;
        }

        s.finished = true;
        clear();

        stream.getTracks().forEach(t => t.stop());

        if (s.recognition) {
            s.recognition.onend = null;
            s.recognition.onresult = null;
            s.recognition.onerror = null;

            try {
                s.recognition.abort();
            } catch (e) {
            s.stop("Recording error.", true);
            return;
        }
        }

        session = null;

        if (s.interim?.trim()) {
            s.raw += s.interim;
        }

        const previous = saved.get(key);
        const classification = classifyAnswer73(s.raw, answer);
        const hasRaw = Boolean(s.raw.trim());
        const valid = !s.discard && s.heard && s.chunks.length;
        if (valid && (!hasRaw || classification)) {
            const url = URL.createObjectURL(new Blob(s.chunks, {
                type: s.recorder.mimeType || "audio/webm"
            }));
            saved.set(key, {
                ...answer, ...classification, url,
                raw: s.raw, rawTranscript: s.raw,
                status: classification?.judgment,
                correct: classification ? classification.judgment === 'accepted' : undefined
            });
            if (previous?.url) URL.revokeObjectURL(previous.url);
        }

        s.chunks = [];
        showResult(key, s.notice || (!classification ? "No speech recognized." : ""));
        sync();

        if (autoplay && valid && classification) {
            const view = views.get(key);
            DrillAudio.playRelay({
                recordButton: view.rec,
                result: view.result,
                keepButtons: true,
                speak: done => {
                    markPlaying(view.rec.closest('.recording-actions')?.querySelector('button'),
                        view.result.querySelector('.play-recording-btn'));
                    speak(answer.modelText, null, done, true);
                },
                url: () => saved.get(key)?.url
            });
        }
    };

    s.stop = (notice = "", discard = false) => {
        if (s.stopping || s.finished) return;

        s.stopping = true;
        s.notice = notice;
        s.discard = discard || !s.heard;

        clear();
        sync();

        try {
            s.recognition.stop();
        } catch (e) {
            s.recognitionDone = true;
        }

        if (
            !s.recorder ||
            s.recorder.state === "inactive"
        ) {
            s.recorderDone = true;
        } else {
            try {
                s.recorder.stop();
            } catch (e) {
                s.recorderDone = true;
                s.discard = true;
            }
        }

        s.timers.push(
            setTimeout(() => {
                s.recognitionDone = true;

                if (!s.recorderDone) {
                    s.recorderDone = true;
                    s.discard = true;
                }

                finish();
            }, 2500)
        );

        finish();
    };

    try {
        const recognition = new Recognition();
        s.recognition = recognition;

        recognition.lang = "ja-JP";
        recognition.continuous = true;
        recognition.interimResults = true;

        let interim = "";
        let lastSound = Date.now();

        const heard = () => {
            s.heard = true;
            lastSound = Date.now();
        };

        recognition.onresult = e => {
            if (s.finished || s.discard) return;

            interim = "";

            for (
                let i = e.resultIndex;
                i < e.results.length;
                i++
            ) {
                const text = e.results[i][0].transcript;

                if (e.results[i].isFinal) {
                    s.raw += text;
                } else {
                    interim += text;
                }
            }

            s.interim = interim;
        };

        recognition.onerror = e => {
            if (
                s.stopping ||
                e.error === "no-speech"
            ) {
                return;
            }

            s.recognitionDone = true;
            s.stop("Recognition error.", true);
        };

        recognition.onend = () => {
            s.recognitionDone = true;

            if (s.stopping) {
                finish();
                return;
            }

            try {
                recognition.start();
                s.recognitionDone = false;
            } catch (e) {
                s.stop(
                    "Could not restart recognition.",
                    true
                );
            }
        };

        const recorder = new MediaRecorder(stream);
        s.recorder = recorder;

        recorder.ondataavailable = e => {
            if (!s.finished && e.data.size) {
                s.chunks.push(e.data);
            }
        };

        recorder.onstop = () => {
            s.recorderDone = true;

            if (!s.stopping) {
                s.stop("Recording stopped.");
            }

            finish();
        };

        recorder.onerror = () => {
            s.stop("Recording error.", true);
        };

        showResult(key);
        sync();

        recorder.start();
        recognition.start();

        try {
            const Context =
                window.AudioContext ||
                window.webkitAudioContext;

            const context = new Context();
            s.context = context;

            context.resume().catch(() => {
                if (!s.finished && !s.stopping) s.stop("Recording error.", true);
            });

            const analyser = context.createAnalyser();
            analyser.fftSize = 1024;

            context
                .createMediaStreamSource(stream)
                .connect(analyser);

            const samples = new Float32Array(
                analyser.fftSize
            );

            let frames = 0;

            s.timers.push(
                setInterval(() => {
                    if (s.stopping) return;

                    analyser.getFloatTimeDomainData(samples);

                    let sum = 0;

                    for (const n of samples) {
                        sum += n * n;
                    }

                    const sound =
                        Math.sqrt(sum / samples.length) > 0.015;

                    frames = sound ? frames + 1 : 0;

                    if (sound && s.heard) {
                        lastSound = Date.now();
                    }

                    if (frames >= 3) heard();
                }, 100)
            );
        } catch (e) {
            s.stop("Recording error.", true);
            return;
        }

        // Autostop：発話後の無音2秒
        s.timers.push(
            setInterval(() => {
                if (
                    !s.manual &&
                    s.heard &&
                    Date.now() - lastSound >= 2000
                ) {
                    s.stop();
                }
            }, 100)
        );

        // 発話開始前の無音5秒：新しい録音を保存しない
        s.timers.push(
            setTimeout(() => {
                if (!s.heard) {
                    s.stop(
                        "No speech detected within 5 seconds.",
                        true
                    );
                }
            }, 5000)
        );

        // Autostop・手動停止の共通上限
        s.timers.push(
            setTimeout(() => {
                s.stop("Auto-stopped after 20 seconds.");
            }, 20000)
        );
    } catch (e) {
        s.recognitionDone = true;
        s.stop("Could not start recording.", true);
    }
}

// Settings and footer
function init() {
    const anchor = $('scriptModeControl')
        ?.closest('.control-item');

    if (anchor) {
        const item = document.createElement('div');
        item.className = 'control-item';

        const control = document.createElement('div');
        control.id = 'speechStyleControl';
        control.className = 'segmented-control';
        control.setAttribute('role', 'group');
        control.setAttribute('aria-label', 'Speech style');

        [
            [
                'formal',
                '👔Formal',
                'Polite speech for work or unfamiliar people.'
            ],
            [
                'informal',
                '✏️Informal',
                'Plain forms used in writing'
            ],
            [
                'casual',
                '💬Casual',
                'Relaxed speech with family and friends.'
            ]
        ].forEach(([value, label, tip]) => {
            const b = button(label, () => {}, tip);
            b.classList.add('segmented-option');
            b.dataset.value = value;
            control.append(b);
        });

        item.append(control);
        anchor.after(item);
    }

    [
        [
            'scriptModeControl',
            () => scriptMode,
            v => scriptMode = v
        ],
        [
            'speechStyleControl',
            () => speechStyle,
            v => speechStyle = v
        ],
        [
            'hintModeControl',
            () => hintMode,
            v => hintMode = v
        ]
    ].forEach(([id, get, set]) => {
        const control = $(id);
        if (!control) return;

        const update = () => {
            control.querySelectorAll('button[data-value]')
                .forEach(b => {
                    const selected = b.dataset.value === get();

                    b.classList.toggle('is-selected', selected);
                    b.setAttribute(
                        'aria-pressed',
                        String(selected)
                    );
                });
        };

        update();

        control.addEventListener('click', e => {
            const b = e.target.closest('button[data-value]');

            if (
                session ||
                preparing ||
                !b ||
                !control.contains(b) ||
                b.dataset.value === get()
            ) return;

            stopPlayback();
            set(b.dataset.value);
            update();
            render();
        });
    });

    [
        [
            'toggleRecordMode',
            'labelAutoRecord',
            on => manual = !on
        ],
        [
            'togglePlaybackMode',
            'labelAutoPlay',
            on => autoplay = on
        ]
    ].forEach(([id, label, change]) => {
        const input = $(id);
        if (!input) return;

        input.checked = true;

        input.addEventListener('change', () => {
            change(input.checked);

            $(label)?.classList.toggle(
                'active-mode',
                input.checked
            );
            $(label)?.classList.toggle(
                'inactive-mode',
                !input.checked
            );
        });
    });

    setupPreferredVoice73();

    render();
    if (document.querySelector('.stt-guide-standalone .p82-guide-tip-wrap')) {
        window.DrillTooltips?.initGuideTooltips({ selector: '.stt-guide-standalone .p82-guide-tip-wrap' });
    }
}

// Example 2・Drill 2：過去進行の肯定／否定
const qa73 = {
    example: ['qaEarlier', 'qaStudy'],
    items: [
        ['qaMorning', 'qaFriend', 'qaMeet'],
        ['qaAfternoon', 'qaBus', 'qaRide'],
        ['qaNight', 'qaOut'],
        ['qaNoon', 'qaBath'],
        ['qaEarlier', 'qaFamily', 'qaCall']
    ],
    states: Array.from({ length: 5 }, () => ({
        answer: null,
        text: {}
    }))
};

Object.assign(words, {
    qaEarlier: W(
        'さっき', 'さっき',
        'sakki', 'a little while ago'
    ),
    qaMorning: W(
        '今日の午前中', 'きょうのごぜんちゅう',
        'kyō no gozenchū', 'this morning'
    ),
    qaAfternoon: W(
        '今日の午後', 'きょうのごご',
        'kyō no gogo', 'this afternoon'
    ),
    qaNight: W(
        '昨日の夜', 'きのうのよる',
        'kinō no yoru', 'last night'
    ),
    qaNoon: W(
        '昨日の昼', 'きのうのひる',
        'kinō no hiru', 'yesterday at midday'
    ),
    qaFriend: W(
        '友達', 'ともだち',
        'tomodachi', 'friend'
    ),
    qaBus: W(
        'バス', 'ばす',
        'basu', 'bus'
    ),
    qaFamily: W(
        '家族', 'かぞく',
        'kazoku', 'family'
    ),
    qaStudy: W(
        '勉強する', 'べんきょうする',
        'benkyō suru', 'to study'
    ),
    qaMeet: W(
        '会う', 'あう',
        'au', 'to meet'
    ),
    qaRide: W(
        '乗る', 'のる',
        'noru', 'to ride'
    ),
    qaOut: W(
        '出かける', 'でかける',
        'dekakeru', 'to go out'
    ),
    qaBath: W(
        'お風呂に入る', 'おふろにはいる',
        'ofuro ni hairu', 'to take a bath'
    ),
    qaCall: W(
        '電話をかける', 'でんわをかける',
        'denwa o kakeru', 'to make a phone call'
    )
});

dictionary.unshift(
    ['今日', 'きょう'],
    ['午前中', 'ごぜんちゅう'],
    ['家族', 'かぞく'],
    ['勉強', 'べんきょう'],
    ['お風呂', 'おふろ'],
    ['風呂', 'ふろ'],
    ['出掛け', 'でかけ'],
    ['出かけ', 'でかけ'],
    ['会っ', 'あっ'],
    ['乗っ', 'のっ'],
    ['入っ', 'はいっ'],
    ['掛け', 'かけ'],
    ['昼', 'ひる']
);

const qa73Verbs = {
    qaStudy: [
        '勉強して', '', []
    ],
    qaMeet: [
        '会って', '友達に',
        ['ともだち(?:に)?']
    ],
    qaRide: [
        '乗って', 'バスに',
        ['ばす(?:に)?']
    ],
    qaOut: [
        '出かけて', '', []
    ],
    qaBath: [
        '入って', 'お風呂に',
        ['お?ふろ(?:に)?']
    ],
    qaCall: [
        'かけて', '家族に電話を',
        ['かぞく(?:に)?', 'でんわ(?:を)?']
    ]
};

function qa73Model(cues, kind) {
    const data = qa73Verbs[cues[cues.length - 1]];
    const negative = kind === 'no';
    const question = kind === 'q';

    const ending = speechStyle === 'formal'
        ? (negative ? 'いませんでした' : 'いました')
        : speechStyle === 'informal'
            ? (negative ? 'いなかった' : 'いた')
            : (negative ? 'なかった' : 'た');

    const prefix = question || speechStyle === 'informal'
        ? ''
        : speechStyle === 'casual'
            ? (negative ? 'ううん、' : 'うん、')
            : (negative ? 'いいえ、' : 'はい、');

    let body = question
        ? words[cues[0]].kanji + '、' + data[1]
        : '';

    // 意味を明確にするため、モデルには語句を残す。
    if (!question && cues.includes('qaBath')) {
        body = 'お風呂に';
    }

    if (!question && cues.includes('qaCall')) {
        body = '電話を';
    }

    if (speechStyle === 'casual') {
        body = body.replace(/を/g, '');
    }

    const text = prefix + body + data[0] + ending +
        (question
            ? (speechStyle === 'formal' ? 'か。' : '？')
            : (speechStyle === 'casual' ? 'よ。' : '。'));

    return Object.assign(row(
        question ? 'Q:' : 'A:',
        cues,
        text,
        hira(text),
        [
            words[cues[0]].kanji,
            words[cues[0]].hira,
            'て' + ending +
                (question && speechStyle === 'formal' ? 'か' : '')
        ]
    ), { answerTime: words[cues[0]].hira, answerKind: kind });
}

// 動詞部分を必須とし、対応する時間・名詞・応答語の省略を許容。
const qa73BaseNormalize = normalize;

// Answer matching only: equivalent time expressions must not rewrite STT display.
function qa73NormalizeTime(text) {
    const collapsed = text;
    const morningExpanded = DrillAnswer.expandYnAlternatives(collapsed, ['morning']);
    const canonicalMorning = morningExpanded.find(v => v.includes('今日の午前中') || v.includes('きょうのごぜんちゅう')) || collapsed;
    return qa73BaseNormalize(String(canonicalMorning ?? '')
        .replace(/昨夜/g, 'さくや')
        .replace(/昨晩/g, 'さくばん').replace(/昨日の晩/g, 'きのうのばん')
        .replace(/先ほど/g, 'さきほど').replace(/午前(?!中)/g, 'ごぜん'))
        .replace(/きょうのあさ(?![0-9])/g, 'きょうのごぜんちゅう')
        .replace(/きのうのあさ(?![0-9])/g, 'きのうのごぜんちゅう')
        .replace(/さくや|さくばん|きのうのばん/g, 'きのうのよる')
        .replace(/さきほど/g, 'さっき')
        .replace(/きのうのおひる/g, 'きのうのひる')
        .replace(/きのうのごぜん(?=10じ)/g, 'きのうのあさ')
        .replace(/きのうのごご(?=(?:8|9)じ)/g, 'きのうのよる');
}

function normalizeAnswer73(text, context) {
    const speech = DrillAnswer.stripSpeechFillers(String(text ?? '').trimStart(), 'ja');
    let value = qa73NormalizeTime(speech.normalize('NFKC').replace(/私/g, 'わたし'));
    if (!value.replace(/\?/g, '')) return '';
    if (context.style !== 'informal' && !context.question) value = value.replace(/(?:よね|よ|ね)$/u, '');
    if (context.style === 'casual') {
        value = value.split('?').map(DrillAnswer.canonicalizeCasualProgressive).join('?');
    }
    if (/あって(?:いました|いませんでした|いた|いなかった|た|なかった|ました|ませんでした)/u.test(value)) {
        value = value.replace(/ともだちと/gu, 'ともだちに');
    }
    return value;
}

function orders73(parts) {
    if (!parts.length) return [[]];
    return parts.flatMap((part, index) =>
        orders73(parts.filter((_, position) => position !== index)).map(rest => [part, ...rest]));
}

function qa73Replies(target, style) {
    const verb = target.cues.at(-1);
    const [stem] = qa73Verbs[verb];
    const negative = target.answerKind === 'no';
    const endings = negative
        ? {formal:['いませんでした','ませんでした'], informal:['いなかった'], casual:['なかった','いなかった']}[style]
        : {formal:['いました','ました'], informal:['いた'], casual:['た','いた']}[style];
    const prefixes = negative
        ? {formal:['','いいえ','いいや'], informal:['','いいえ','いや'], casual:['','ううん','いや']}[style]
        : style === 'casual' ? ['', 'うん', 'はい'] : ['', 'はい', 'はいはい'];
    const objects = {
        qaMeet: [['友達', '友達に', '友達と', '友達に友達に']],
        qaRide: [['バス', 'バスに']],
        qaBath: [['お風呂', 'お風呂に', '風呂', '風呂に']],
        qaCall: [['家族', '家族に'], ['電話', '電話を']]
    }[verb] ?? [];
    const time = target.answerTime;
    const groups = [['私は','私が','私'], [time, time + 'は', time + time], ...objects];
    const combinations = groups.reduce((sets, alternatives) =>
        sets.flatMap(set => [set, ...alternatives.map(word => [...set, word])]), [[]]);
    const answers = [];
    for (const parts of combinations) {
        for (const ordered of orders73(parts)) {
            for (const prefix of prefixes) {
                for (const ending of endings) {
                    answers.push([prefix, ...ordered, stem + ending + '。'].filter(Boolean).join('、'));
                }
            }
        }
    }
    return answers;
}

function answerContext73(target, style) {
    const question = target.question ?? target.answerKind === 'q';
    const context = {style, question, modelText:target.text, modelHira:target.hira};
    let candidates = [target.text, target.hira, ...(target.replyHiras ?? [])];
    if (question) {
        const stems = candidates.map(text => text.replace(/[。？?]$/u, ''));
        if (style === 'informal') stems.push(...stems.map(text => text + 'か'));
        candidates.push(...stems.flatMap(text => [text, text + '？']));
    } else if (target.answerKind) {
        candidates.push(...qa73Replies(target, style));
    } else if (target.replyHiras) {
        candidates.push(...candidates.flatMap(text => ['私は、' + text, '私が、' + text]));
    }
    const seen = new Set();
    context.acceptedTexts = candidates.filter(text => {
        const key = normalizeAnswer73(text, context);
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
    });
    return context;
}

function classifyAnswer73(raw, context) {
    return DrillAnswer.classifyThreeStage(raw, context.acceptedTexts,
        text => normalizeAnswer73(text, context), undefined, {japanese:context});
}

const qa73BaseSpeechText = speechText;

speechText = text => {
    const value =
        /勉強|会って|乗って|出かけて|お風呂|電話を?かけて/.test(text)
            ? String(text)
            : qa73BaseSpeechText(text);

    return value.replace(/^(?:ううんん?|うんん)ー?[、,\s]*/, 'ううんん、');
};

// 既存問題の録音キーは変えず、表示番号を変更する。
sections[1].title = 'Drill 3: What were you doing?';

sections[2].title =
    'Drill 4: Until when did that state continue?';

function qa73Align(tables) {
    let width = 0;

    tables.forEach(table => {
        table.querySelectorAll('.prompt-label').forEach(cell => {
            const probe = document.createElement('span');
            probe.innerHTML = cell.innerHTML;

            probe.querySelectorAll(
                '.tooltip-tip,.custom-tip-box'
            ).forEach(t => t.remove());

            Object.assign(probe.style, {
                position: 'absolute',
                visibility: 'hidden',
                width: 'max-content',
                display: 'inline-block',
                whiteSpace: 'nowrap',
                font: 'inherit'
            });

            cell.append(probe);

            width = Math.max(
                width,
                Math.ceil(probe.getBoundingClientRect().width)
            );

            probe.remove();
        });
    });

    tables.forEach(table => {
        table.style.setProperty('--practice73-cue-width', (width + 8) + 'px');
        table.querySelector('colgroup')
            .children[1].style.width = (width + 8) + 'px';
    });
}

const qa73BaseRender = render;

render = function () {
    qa73BaseRender();

    const root = $('drill1Container');
    const anchor = root.querySelectorAll('.example-box')[1];

    const section = document.createElement('section');
    section.className = 'practice-qa-section';
    section.id = 'practice73QuestionSection';

    const example = document.createElement('div');
    example.className =
        'example-box p73-example p73-new-section';

    const et = document.createElement('table');
    et.className = 'p73-example-table';

    const eb = document.createElement('tbody');
    et.append(eb);

    const q = qa73Model(qa73.example, 'q');
    const tr = document.createElement('tr');

    ['Q:', null, '👉', null, null]
        .forEach((content, index) => {
            const td = document.createElement('td');

            if (index === 0) {
                td.className = 'p73-example-kind';
                td.innerHTML = '<strong class="example-label-title">Q:</strong>';
            }

            if (index === 1) {
                td.className = 'p73-example-cues';
                td.innerHTML = cueWords(q.cues);
            } else if (index === 3) {
                const listen = button(
                    '🔊きく',
                    () => speak(q.text, listen)
                );
                td.append(listen);
            } else if (index === 4) {
                td.className = 'p73-example-model';
                td.innerHTML = SemanticDisplay.exampleNegativeHTML(sentence(q));
            } else if (content && index !== 0) {
                td.textContent = content;
            }

            tr.append(td);
        });

    eb.append(tr);

    ['yes', 'no'].forEach((kind, index) => {
        const row = document.createElement('tr');
        row.className = 'example-response-row';
        const cells = Array.from({length: 5}, () => document.createElement('td'));
        if (!index) cells[0].innerHTML = '<strong class="example-label-title">A:</strong>';
        cells[1].className = cells[2].className = 'example-empty-cell';
        cells[3].className = 'example-audio-cell';
        cells[4].className = 'p73-example-model';
        const r = qa73Model(qa73.example, kind);
        const listen = button(window.AnswerIcons.createExampleLabel(kind), () => speak(r.text, listen));
        listen.dataset.answer = kind;
        listen.setAttribute(
            'aria-label',
            kind === 'yes' ? 'Listen to affirmative model.' : 'Listen to negative model.'
        );
        cells[3].append(listen);
        cells[4].innerHTML = SemanticDisplay.exampleNegativeHTML(sentence(r));
        row.append(...cells);
        eb.append(row);
    });
    const heading = document.createElement('div');
    heading.className = 'example-category-heading';
    heading.innerHTML = badge(q, 0);
    example.append(heading, et);
    section.append(example);

    const panel = document.createElement('div');
    panel.className = 'info-panel info-panel-task1';

    const panelTitle = document.createElement('span');
    panelTitle.className = 'info-panel-title';
    panelTitle.textContent = 'Drill 2: Yes / No — Past Ongoing';

    const panelDesc = document.createElement('span');
    panelDesc.className = 'info-panel-desc instruction-steps';
    panelDesc.append(
        document.createTextNode('💡Ask a Yes/No question.\nChoose '),
        window.AnswerIcons.create('yes', true),
        document.createTextNode(' or '),
        window.AnswerIcons.create('no', true),
        document.createTextNode(' and record your answer.')
    );

    panel.append(panelTitle, panelDesc);

    section.append(panel);

    const tables = [];

    qa73.items.forEach((cues, index) => {
        const state = qa73.states[index];

        const card = document.createElement('div');
        card.className = 'drill-row p73-question-card';

        const table = document.createElement('table');
        table.className =
            'p73-question-table recording-table';

        const cols = document.createElement('colgroup');

        for (let i = 0; i < 3; i++) {
            cols.append(document.createElement('col'));
        }

        cols.children[0].style.width = '34px';

        const body = document.createElement('tbody');
        table.append(cols, body);

        ['q', state.answer || 'none'].forEach((kind, ri) => {
            const enabled = kind !== 'none';

            const r = qa73Model(
                cues,
                enabled ? kind : 'yes'
            );

            const key = `p73-qa-${index}-${kind}`;
            const tr = document.createElement('tr');
            if (enabled) tr.dataset.p73RecordingKey = key;

            if (!ri) {
                const num = document.createElement('td');
                num.className = 'p73-number';
                num.rowSpan = 2;
                num.textContent = (index + 1) + '.';
                tr.append(num);
            }

            const cue = document.createElement('td');
            cue.className = 'prompt-label';

            if (!ri) {
                cue.innerHTML = cueWords(cues);
                cue.prepend(ConversationDisplay.roleLabel('Q'), document.createTextNode(' '));
            } else {
                ['yes', 'no'].forEach(answer => {
                    const choice = button(
                        window.AnswerIcons.create(answer),
                        () => {
                            if (
                                session ||
                                preparing ||
                                state.answer === answer
                            ) return;

                            stopPlayback();
                            state.answer = answer;
                            render();
                        },
                        answer === 'yes' ? 'Affirmative response' : 'Negative response'
                    );

                    choice.classList.add('answer-choice');
                    choice.dataset.answer = answer;

                    choice.setAttribute(
                        'aria-pressed',
                        String(state.answer === answer)
                    );

                    choice.setAttribute(
                        'aria-label',
                        answer === 'yes' ? 'Affirmative response' : 'Negative response'
                    );

                    cue.append(choice);
                });
            }

            const cell = document.createElement('td');
            cell.className = 'p73-controls';

            const line = document.createElement('div');
            line.className = 'recording-controls';

            const actions = document.createElement('div');
            actions.className = 'recording-actions';

            const listen = button('🔊きく', () => {
                if (enabled && !session && !preparing) {
                    speak(r.text, listen);
                }
            });

            if (!enabled) listen.dataset.selectionHelp = 'Choose Yes/No first.';

            const rec = button('🎙️とる', () => {
                if (enabled && !session && !preparing) {
                    record(key, r);
                }
            });

            if (!enabled) rec.dataset.selectionHelp = 'Choose Yes/No first.';

            const stop = button('⏹️', () => {
                if (session?.key === key) {
                    session.stop();
                }
            });

            actions.append(listen, rec, stop);

            if (window.QuestionIndicator && typeof window.QuestionIndicator.attach === 'function') {
                window.QuestionIndicator.attach(stop, kind === 'q');
            }

            const wrap = document.createElement('span');
            wrap.className = 'recording-result';

            const result = document.createElement('span');
            result.className = 'result-text';

            wrap.append(result);
            line.append(actions, wrap);

            const correction = document.createElement('div');
            correction.className = 'correction-box';
            correction.hidden = true;

            cell.append(line, correction);
            tr.append(cue, cell);
            body.append(tr);

            views.set(key, {
                r,
                rec,
                stop,
                result,
                correction,
                qaDisabled: !enabled,
                qaButtons: [listen, rec]
            });

            showResult(key);
        });

        card.append(table);
        section.append(card);
        tables.push(table);
    });

    root.insertBefore(section, anchor);
    qa73Align(tables);

    const copy = root.querySelector('.drill-cue-copy');

    copy.querySelector('.info-panel-title').textContent =
        'Drill 5: Practice with English cues';

    copy.querySelector('.info-panel-desc').textContent =
        '💡Use English cues for Drills 1–4.';

    sync();
};

const qa73BaseSync = sync;

sync = function () {
    qa73BaseSync();

    views.forEach(v => {
        if (v.qaDisabled) {
            v.qaButtons.forEach(b => {
                b.disabled = true;
            });
        }
    });
};

// 会話で既知の時間・対象を省略し、明示した正しい回答も行ごとに保持する。
for (const [index, section] of sections.entries()) {
    if (index === 0) continue; // 比較の単独文は必須要素を維持。
    for (const [q, r] of [section.example, ...section.items]) {
        const full = r.hira;
        if (index === 1 && q.cues[0] === r.cues[0]) {
            const time = words[r.cues[0]];
            r.text = r.text.replace(time.kanji, '').replace(/^、/, '');
            r.hira = r.hira.replace(time.hira, '').replace(/^、/, '');
        }
        if (index === 2) {
            const phrases = [['car','車を','くるまを'],['tokyo','東京に','とうきょうに'],['bicycle','自転車を','じてんしゃを'],['homework','宿題のことを','しゅくだいのことを']];
            for (const [cue, kanji, kana] of phrases) {
                if (!r.cues.includes(cue)) continue; // Omit this row's whole phrase, never a substring of another cue.
                r.text = r.text.replace(new RegExp('、?' + kanji), '、');
                r.hira = r.hira.replace(new RegExp('、?' + kana), '、');
            }
        }
        r.replyHiras = [full, r.hira];
    }
}

// Practice 7.3 Copy: page-owned recording keys and results.
const headers73 = [
    'Practice 7.3 — Drill 1: Compare Past & Past Ongoing — ～ました／～ていました',
    'Practice 7.3 — Drill 2: Yes / No — Past Ongoing',
    'Practice 7.3 — Drill 3: What were you doing? — ～ていましたか',
    'Practice 7.3 — Drill 4: Until when did that state continue? — ～まで～ていました'
];

function entriesFor73(drill, markers = true) {
    const entries = [];
    const append = (key, number, role) => {
        const entry = saved.get(key);
        const raw = entry?.rawTranscript ?? entry?.raw;
        if (typeof raw !== 'string' || !normalizeAnswer73(raw, entry)) return;
        const status = savedStatus(entry);
        const mark = {accepted:'✅ ', incomplete:'👣 ', mismatch:'🔥 '}[status] || '';
        const diff = markers && status === 'mismatch' ? findSavedDiff(raw, entry) : null;
        const text = diff ? [...Array.from(raw), ''].map((char, index) =>
            (diff.gaps.has(index) ? '＿' : '') + char).join('') : raw;
        entries.push(`${number}. ${role ? role + ': ' : ''}${mark}${text}`);
    };
    if (drill === 1) {
        qa73.states.forEach(({answer}, index) => {
            append(`p73-qa-${index}-q`, index + 1, 'Q');
            if (answer) append(`p73-qa-${index}-${answer}`, index + 1, 'A');
        });
    } else {
        const sectionIndex = drill === 0 ? 0 : drill - 1;
        sections[sectionIndex].items.forEach((sources, index) => {
            sources.forEach((source, row) =>
                append(`${sectionIndex}-${index}-${row}`, index + 1, source.label?.replace(/:$/u, '')));
        });
    }
    return entries;
}

function updateCopyButtons73() {
    document.querySelectorAll('.p73-copy-area').forEach(area => {
        const button = area.querySelector('.p73-copy-button');
        if (!button) return;
        const si = Number(area.dataset.drillIndex);
        const count = entriesFor73(si, false).length;
        const busy = Boolean(session || preparing);
        button.disabled = busy || count === 0;
        button.style.setProperty('cursor', button.disabled ? 'default' : 'pointer', 'important');
    });
}

function mountCopyAreas73() {
    const root = $('drill1Container');
    if (!root) return;

    [0, 1, 2, 3].forEach(si => {
        const sectionIndex = si === 0 ? 0 : si - 1;
        const cards = root.querySelectorAll(si === 1
            ? '#practice73QuestionSection > .drill-row'
            : `:scope > .drill-row.p73-question-card[data-section="${sectionIndex}"]`);
        const lastCard = [...cards].at(-1);
        if (!lastCard) return;

        let area = root.querySelector(`.p73-copy-area[data-drill-index="${si}"]`);
        if (!area) {
            area = document.createElement('div');
            area.className = 'p73-copy-area';
            area.dataset.drillIndex = String(si);

            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'example-button p73-copy-button';
            button.dataset.keepPlayback = 'true';
            button.innerHTML = window.FluentIcons.markup('clipboard', 20, 'p73-copy-icon') + '<span>Copy my sentences</span>';

            const help = document.createElement('span');
            help.className = 'p73-copy-help';
            help.textContent = 'Copy your drill results to review or share.';

            let timer = null;
            button.addEventListener('click', async () => {
                if (session || preparing) return;
                const entries = entriesFor73(si);
                if (!entries.length) return;
                const now = new Date();
                const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                const labelSpan = button.querySelector('span');
                try {
                    const text = headers73.slice(0, si + 1).map((header, drill) => {
                        const rows = drill === si ? entries : entriesFor73(drill);
                        return rows.length ? header + ' — ' + date + '\n' + rows.join('\n') : '';
                    }).filter(Boolean).join('\n\n');
                    await navigator.clipboard.writeText(text);
                    if (labelSpan) labelSpan.textContent = 'Copied';
                    clearTimeout(timer);
                    timer = setTimeout(() => {
                        if (labelSpan) labelSpan.textContent = 'Copy my sentences';
                    }, 2000);
                } catch (error) {
                    // Do not change label on failure
                }
            });

            area.append(button, help);
        }

        root.querySelectorAll(`.p73-copy-area[data-drill-index="${si}"]`).forEach(other => {
            if (other !== area) other.remove();
        });

        if (lastCard.nextElementSibling !== area) {
            lastCard.after(area);
        }
    });

    updateCopyButtons73();
}

const p73BaseRender = render;
render = function(...args) {
    const result = p73BaseRender.apply(this, args);
    mountCopyAreas73();
    return result;
};

const p73BaseSync = sync;
sync = function(...args) {
    const result = p73BaseSync.apply(this, args);
    updateCopyButtons73();
    return result;
};

window.practice73State = { saved, sections, sync, render };

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
// Keep lifecycle and Voice locks aligned with this page's existing recorder.
DrillAudio.configure({
    busy: () => Boolean(session || preparing),
    sync: () => sync(),
    stop: () => stopPlayback(),
    cancel: () => {
        preparing = false;
        const capture = session;
        if (capture) {
            capture.discard = true;
            capture.stop?.("", true);
        }
    }
});

})();
