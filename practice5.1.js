// Practice 5.1: Adjectives — Present Tense (Phase 1: core learning page, P0.0 template).
(() => {
'use strict';
const $ = id => document.getElementById(id);
const escape = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let scriptMode = 'kanji', hintMode = 'hover', speechStyle = 'formal';
let englishCues = false;
let manual = false, autoplay = true, session = null, preparing = false;
let playingAudio = null, utterance = null, playButton = null;
const views = new Map(), saved = new Map(), choices = new Map();

// Phase 2 hook: unique translationKey assigned to every Ex/Dr row (including Y/N and 6x6 Dr6 drinks).
// Phase 1 renders zero translation buttons or placeholder triggers.
const TRANSLATIONS_ENABLED = false;
const P51_TRANSLATIONS = {};

const words = {};
function W(id, kanji, hira, romaji, meaning, cue, english) {
    words[id] = {
        kanji,
        hira,
        romaji,
        meaning,
        cue: cue || kanji,
        english: english || meaning
    };
    STTDisplay.register(kanji, hira, meaning);
    if (cue && cue !== kanji) STTDisplay.register(cue, hira, meaning);
}

// Vocabulary: cues & display models strictly obey Genki L3–L5 kanji (43 kanji; 0 unlearned kanji).
W('koko', 'ここ', 'ここ', 'koko', 'here');
W('machi', 'まち', 'まち', 'machi', 'town');
W('konomachi', 'このまち', 'このまち', 'kono machi', 'this town');
W('tanoshii', 'たのしい', 'たのしい', 'tanoshii', 'fun');
W('suteki', 'すてき', 'すてき', 'suteki', 'nice');
W('ookii', 'おおきい', 'おおきい', 'ōkii', 'big');
W('chiisai', 'ちいさい', 'ちいさい', 'chiisai', 'small');
W('atarashii', 'あたらしい', 'あたらしい', 'atarashii', 'new');
W('furui', 'ふるい', 'ふるい', 'furui', 'old');
W('kirei', 'きれい', 'きれい', 'kirei', 'beautiful');
W('shizuka', 'しずか', 'しずか', 'shizuka', 'quiet');
W('nigiyaka', 'にぎやか', 'にぎやか', 'nigiyaka', 'lively');
W('yuumei', 'ゆうめい', 'ゆうめい', 'yūmei', 'famous');
W('tenki', '天気', 'てんき', 'tenki', 'weather');
W('ii', 'いい', 'いい', 'ii', 'good');
W('sensei', 'せんせい', 'せんせい', 'sensei', 'teacher');
W('kakkoii', 'かっこいい', 'かっこいい', 'kakkoii', 'cool');
W('ofuro', 'おふろ', 'おふろ', 'ofuro', 'bath');
W('kimochiii', 'きもちいい', 'きもちいい', 'kimochiii', 'feel good');
W('sonoinu', 'そのいぬ', 'そのいぬ', 'sono inu', 'that dog');
W('atamagaii', 'あたまがいい', 'あたまがいい', 'atama ga ii', 'smart');
W('watashi', '私', 'わたし', 'watashi', 'I', 'わたし');
W('iie', 'いいえ', 'いいえ', 'iie', 'no');
W('uun', 'ううん', 'ううん', 'uun', 'no');
W('nasakenai', 'なさけない', 'なさけない', 'nasakenai', 'pathetic');
W('eiga', 'えいが', 'えいが', 'eiga', 'movie');
W('tsumaranai', 'つまらない', 'つまらない', 'tsumaranai', 'boring');
W('heya', 'へや', 'へや', 'heya', 'room');
W('kitanai', 'きたない', 'きたない', 'kitanai', 'dirty');
W('abunai', 'あぶない', 'あぶない', 'abunai', 'dangerous');
W('tomodachi', 'ともだち', 'ともだち', 'tomodachi', 'friend');
W('sukunai', 'すくない', 'すくない', 'sukunai', 'few');
W('konotokei', 'このとけい', 'このとけい', 'kono tokei', 'this watch');
W('takai', 'たかい', 'たかい', 'takai', 'expensive');
W('yasui', 'やすい', 'やすい', 'yasui', 'cheap');
W('konohon', 'この本', 'このほん', 'kono hon', 'this book');
W('omoshiroi', 'おもしろい', 'おもしろい', 'omoshiroi', 'interesting');
W('tesuto', 'テスト', 'テスト', 'tesuto', 'test');
W('muzukashii', 'むずかしい', 'むずかしい', 'muzukashii', 'difficult');
W('kantan', 'かんたん', 'かんたん', 'kantan', 'easy');
W('sonoresutoran', 'そのレストラン', 'そのレストラン', 'sono resutoran', 'that restaurant');
W('kyou', '今日', 'きょう', 'kyō', 'today', 'きょう');
W('isogashii', 'いそがしい', 'いそがしい', 'isogashii', 'busy');
W('hima', 'ひま', 'ひま', 'hima', 'free');
W('kibun', 'きぶん', 'きぶん', 'kibun', 'mood');
W('warui', 'わるい', 'わるい', 'warui', 'bad');
W('ocha', 'おちゃ', 'おちゃ', 'ocha', 'tea');
W('koohii', 'コーヒー', 'コーヒー', 'kōhī', 'coffee');
W('koora', 'コーラ', 'コーラ', 'kōra', 'cola');
W('wain', 'ワイン', 'ワイン', 'wain', 'wine');
W('biiru', 'ビール', 'ビール', 'bīru', 'beer');
W('omizu', 'お水', 'おみず', 'omizu', 'water');
W('suki', 'すき', 'すき', 'suki', 'like');
W('kirai', 'きらい', 'きらい', 'kirai', 'dislike');
W('sugoku', 'すごく', 'すごく', 'sugoku', 'really');
W('totemo', 'とても', 'とても', 'totemo', 'very');
W('maamaa', 'まぁまぁ', 'まぁまぁ', 'māmā', 'so-so');
W('chotto', 'ちょっと', 'ちょっと', 'chotto', 'a little');
W('amari', 'あまり', 'あまり', 'amari', 'not very');
W('zenzen', 'ぜんぜん', 'ぜんぜん', 'zenzen', 'not at all');

const DEGREE_ADVERBS = ['sugoku', 'totemo', 'maamaa', 'chotto', 'amari', 'zenzen'];
const DRINK_IDS = ['ocha', 'koohii', 'koora', 'wain', 'biiru', 'omizu'];

// Register STT kanji readings so Hiragana-mode STT display & comparison normalizer handle browser STT kanji.
const comparisonReadings = [
    ['気持ちいい', 'きもちいい'], ['気持ちよく', 'きもちよく'], ['気持ち良く', 'きもちよく'],
    ['頭がいい', 'あたまがいい'], ['頭が良い', 'あたまがいい'], ['頭がよく', 'あたまがよく'], ['頭が良く', 'あたまがよく'],
    ['情けない', 'なさけない'], ['情けなく', 'なさけなく'],
    ['面白い', 'おもしろい'], ['面白く', 'おもしろく'],
    ['難しい', 'むずかしい'], ['難しく', 'むずかしく'],
    ['忙しい', 'いそがしい'], ['忙しく', 'いそがしく'],
    ['新しい', 'あたらしい'], ['新しく', 'あたらしく'],
    ['楽しい', 'たのしい'], ['楽しく', 'たのしく'],
    ['大きい', 'おおきい'], ['大きく', 'おおきく'],
    ['小さい', 'ちいさい'], ['小さく', 'ちいさく'],
    ['汚い', 'きたない'], ['汚く', 'きたなく'],
    ['危ない', 'あぶない'], ['危なく', 'あぶなく'],
    ['少ない', 'すくない'], ['少なく', 'すくなく'],
    ['古い', 'ふるい'], ['古く', 'ふるく'],
    ['高い', 'たかい'], ['高く', 'たかく'],
    ['安い', 'やすい'], ['安く', 'やすく'],
    ['悪い', 'わるい'], ['悪く', 'わるく'],
    ['良い', 'いい'], ['良く', 'よく'],
    ['静か', 'しずか'], ['有名', 'ゆうめい'], ['綺麗', 'きれい'], ['素敵', 'すてき'], ['賑やか', 'にぎやか'],
    ['簡単', 'かんたん'], ['暇', 'ひま'], ['気分', 'きぶん'], ['好き', 'すき'], ['嫌い', 'きらい'],
    ['凄く', 'すごく'], ['全然', 'ぜんぜん'], ['余り', 'あまり'], ['まあまあ', 'まぁまぁ'],
    ['この町', 'このまち'], ['この街', 'このまち'], ['町', 'まち'], ['街', 'まち'],
    ['天気', 'てんき'], ['先生', 'せんせい'], ['お風呂', 'おふろ'], ['御風呂', 'おふろ'],
    ['その犬', 'そのいぬ'], ['犬', 'いぬ'], ['頭', 'あたま'],
    ['映画', 'えいが'], ['部屋', 'へや'], ['友達', 'ともだち'], ['友だち', 'ともだち'],
    ['時計', 'とけい'], ['この本', 'このほん'], ['本', 'ほん'],
    ['お茶', 'おちゃ'], ['御茶', 'おちゃ'], ['お水', 'おみず'], ['御水', 'おみず'], ['水', 'みず'],
    ['今日', 'きょう'], ['私', 'わたし']
].sort((a, b) => b[0].length - a[0].length);

for (const [k, h] of comparisonReadings) {
    STTDisplay.register(k, h);
}

// Display-only kanji -> hiragana conversion for Script Mode (preserves Katakana).
const displayDictionary = [
    ['天気', 'てんき'],
    ['この本', 'このほん'],
    ['この本', 'このほん'],
    ['お水', 'おみず'],
    ['今日', 'きょう'],
    ['私', 'わたし']
];
function displayKana(text) {
    let value = String(text ?? '');
    for (const [k, h] of displayDictionary) value = value.split(k).join(h);
    return value;
}

const JA_FILLER_PREFIX_RE = new RegExp(
    '^(?:(?:' + [...DrillAnswer.SPEECH_FILLERS.ja].sort((a, b) => b.length - a.length).join('|') + ')[、,。.?？!！\\s]*)+'
);
function leadingFillerLength(text) {
    const match = String(text ?? '').normalize('NFKC').match(JA_FILLER_PREFIX_RE);
    return match ? Array.from(match[0]).length : 0;
}
function comparisonKana(text) {
    let value = DrillAnswer.normalizeJapaneseReadings(text);
    for (const [k, h] of comparisonReadings) value = value.split(k).join(h);
    return value;
}
function hira(text) {
    return comparisonKana(String(text ?? '').normalize('NFKC'))
        .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));
}
function normalizeToken(text, style) {
    const normalized = DrillAnswer.stripSpeechFillers(
        hira(text).replace(/[\[\]]/g, '').replace(/(?![?？])[\p{P}\p{Z}\s]/gu, ''),
        'ja'
    );
    return style === 'informal' ? normalized : normalized.replace(/(?<!か)(?:よね|よ|ね)(?=[?？]?$)/u, '');
}

// Adjective table: disp has 0 unlearned kanji; tts has natural kanji for TTS only.
const ADJ = {
    tanoshii:   { type: 'i',  disp: 'たのしい',     tts: '楽しい' },
    suteki:     { type: 'na', disp: 'すてき',       tts: 'すてき' },
    ookii:      { type: 'i',  disp: 'おおきい',     tts: '大きい' },
    chiisai:    { type: 'i',  disp: 'ちいさい',     tts: '小さい' },
    atarashii:  { type: 'i',  disp: 'あたらしい',   tts: '新しい' },
    furui:      { type: 'i',  disp: 'ふるい',       tts: '古い' },
    kirei:      { type: 'na', disp: 'きれい',       tts: 'きれい' },
    shizuka:    { type: 'na', disp: 'しずか',       tts: '静か' },
    nigiyaka:   { type: 'na', disp: 'にぎやか',     tts: 'にぎやか' },
    yuumei:     { type: 'na', disp: 'ゆうめい',     tts: '有名' },
    ii:         { type: 'ii', disp: 'いい',         tts: 'いい' },
    kakkoii:    { type: 'ii', disp: 'かっこいい',   tts: 'かっこいい' },
    kimochiii:  { type: 'ii', disp: 'きもちいい',   tts: '気持ちいい' },
    atamagaii:  { type: 'ii', disp: 'あたまがいい', tts: '頭がいい' },
    nasakenai:  { type: 'i',  disp: 'なさけない',   tts: '情けない' },
    tsumaranai: { type: 'i',  disp: 'つまらない',   tts: 'つまらない' },
    kitanai:    { type: 'i',  disp: 'きたない',     tts: '汚い' },
    abunai:     { type: 'i',  disp: 'あぶない',     tts: '危ない' },
    sukunai:    { type: 'i',  disp: 'すくない',     tts: '少ない' },
    takai:      { type: 'i',  disp: 'たかい',       tts: '高い' },
    yasui:      { type: 'i',  disp: 'やすい',       tts: '安い' },
    omoshiroi:  { type: 'i',  disp: 'おもしろい',   tts: '面白い' },
    muzukashii: { type: 'i',  disp: 'むずかしい',   tts: '難しい' },
    kantan:     { type: 'na', disp: 'かんたん',     tts: '簡単' },
    isogashii:  { type: 'i',  disp: 'いそがしい',   tts: '忙しい' },
    hima:       { type: 'na', disp: 'ひま',         tts: '暇' },
    warui:      { type: 'i',  disp: 'わるい',       tts: '悪い' },
    suki:       { type: 'na', disp: 'すき',         tts: '好き' },
    kirai:      { type: 'na', disp: 'きらい',       tts: '嫌い' }
};

const SUBJ = {
    koko:          { disp: 'ここ',           tts: 'ここ' },
    konomachi:     { disp: 'このまち',       tts: 'この町' },
    tenki:         { disp: '天気',           tts: '天気' },
    sensei:        { disp: 'せんせい',       tts: '先生' },
    ofuro:         { disp: 'おふろ',         tts: 'お風呂' },
    sonoinu:       { disp: 'そのいぬ',       tts: 'その犬' },
    watashi:       { disp: '私',             tts: '私' },
    eiga:          { disp: 'えいが',         tts: '映画' },
    heya:          { disp: 'へや',           tts: '部屋' },
    machi:         { disp: 'まち',           tts: '町' },
    tomodachi:     { disp: 'ともだち',       tts: '友達' },
    konotokei:     { disp: 'このとけい',     tts: 'この時計' },
    konohon:       { disp: 'この本',         tts: 'この本' },
    tesuto:        { disp: 'テスト',         tts: 'テスト' },
    sonoresutoran: { disp: 'そのレストラン', tts: 'そのレストラン' },
    kyou:          { disp: '今日',           tts: '今日' },
    kibun:         { disp: 'きぶん',         tts: '気分' },
    ocha:          { disp: 'おちゃ',         tts: 'お茶' },
    koohii:        { disp: 'コーヒー',       tts: 'コーヒー' },
    koora:         { disp: 'コーラ',         tts: 'コーラ' },
    wain:          { disp: 'ワイン',         tts: 'ワイン' },
    biiru:         { disp: 'ビール',         tts: 'ビール' },
    omizu:         { disp: 'お水',           tts: 'お水' }
};

function adjModify(adjId, forTts = false) {
    const a = ADJ[adjId];
    const base = forTts ? a.tts : a.disp;
    return a.type === 'na' ? base + 'な' : base;
}
function adjQuestionClause(adjId, style, forTts = false) {
    const a = ADJ[adjId];
    const base = forTts ? a.tts : a.disp;
    return style === 'formal' ? base + 'ですか。' : base + '？';
}
function adjPositiveClause(adjId, style, forTts = false) {
    const a = ADJ[adjId];
    const base = forTts ? a.tts : a.disp;
    if (style === 'formal') return base + 'です';
    if (a.type === 'na') return style === 'casual' ? base + 'だよ' : base + 'だ';
    return style === 'casual' ? base + 'よ' : base;
}
function adjNegativeClause(adjId, style, forTts = false) {
    const a = ADJ[adjId];
    const base = forTts ? a.tts : a.disp;
    let negCore;
    if (a.type === 'na') {
        negCore = base + 'じゃない';
    } else if (a.type === 'ii') {
        negCore = base.slice(0, -2) + 'よくない';
    } else {
        negCore = base.slice(0, -1) + 'くない';
    }
    if (style === 'formal') return negCore + 'です';
    return style === 'casual' ? negCore + 'よ' : negCore;
}
function adjPositiveCandidateCores(adjId, style) {
    const a = ADJ[adjId];
    const base = a.disp;
    if (style === 'formal') return [base + 'です'];
    if (a.type === 'na') return [base + 'だ'];
    return [base];
}
function adjNegativeCandidateCores(adjId, style) {
    const a = ADJ[adjId];
    const base = a.disp;
    if (a.type === 'na') {
        if (style === 'formal') return [base + 'じゃないです', base + 'じゃありません', base + 'ではありません', base + 'ではないです'];
        return [base + 'じゃない', base + 'ではない'];
    }
    const stem = a.type === 'ii' ? base.slice(0, -2) + 'よく' : base.slice(0, -1) + 'く';
    if (style === 'formal') return [stem + 'ないです', stem + 'ありません'];
    return [stem + 'ない'];
}

const POS_RESPONSE_BY_STYLE = {
    formal: ['', 'はい、'],
    informal: ['', 'はい、'],
    casual: ['', 'うん、', 'はい、']
};
const NEG_RESPONSE_BY_STYLE = {
    formal: ['', 'いいえ、', 'いいや、'],
    informal: ['', 'いいえ、', 'いや、'],
    casual: ['', 'ううん、', 'いや、']
};
function responseLeadModel(polarity, style) {
    if (style === 'informal') return '';
    if (polarity === 'yes') return style === 'casual' ? 'うん、' : 'はい、';
    return style === 'casual' ? 'ううん、' : 'いいえ、';
}

// Build display model (0 unlearned kanji), TTS model (natural kanji), and accepted candidates for any row spec.
function buildRowContent(spec, style = speechStyle) {
    const kind = spec.pattern;
    if (kind === 'modify') {
        const ending = style === 'formal' ? 'です。' : style === 'casual' ? 'だよ。' : 'だ。';
        const dispMod = adjModify(spec.adj, false);
        const ttsMod = adjModify(spec.adj, true);
        const text = `ここは、${dispMod}まち${ending}`;
        const ttsText = `ここは、${ttsMod}町${ending}`;
        const baseCore = `ここは、${dispMod}まち${style === 'formal' ? 'です' : 'だ'}`;
        const accepted = style === 'casual' ? [baseCore + '。', baseCore + 'よ。'] : [baseCore + '。'];
        return { text, ttsText, question: false, accepted };
    }
    if (kind === 'pred-q') {
        const s = SUBJ[spec.subj];
        const text = `${s.disp}は、${adjQuestionClause(spec.adj, style, false)}`;
        const ttsText = `${s.tts}は、${adjQuestionClause(spec.adj, style, true)}`;
        const base = `${s.disp}は、${ADJ[spec.adj].disp}`;
        const accepted = style === 'formal'
            ? [base + 'ですか', base + 'ですか？']
            : style === 'informal'
                ? [base, base + '？', base + 'か', base + 'か？']
                : [base, base + '？'];
        return { text, ttsText, question: true, accepted };
    }
    if (kind === 'pred-a') {
        const polarity = spec.polarity;
        const s = SUBJ[spec.subj];
        const lead = responseLeadModel(polarity, style);
        const dispPred = polarity === 'yes' ? adjPositiveClause(spec.adj, style, false) : adjNegativeClause(spec.adj, style, false);
        const ttsPred = polarity === 'yes' ? adjPositiveClause(spec.adj, style, true) : adjNegativeClause(spec.adj, style, true);
        const text = `${lead}${dispPred}。`;
        const ttsText = `${lead}${ttsPred}。`;
        const cores = polarity === 'yes' ? adjPositiveCandidateCores(spec.adj, style) : adjNegativeCandidateCores(spec.adj, style);
        const leads = polarity === 'yes' ? POS_RESPONSE_BY_STYLE[style] : NEG_RESPONSE_BY_STYLE[style];
        const subjs = ['', `${s.disp}は、`];
        const particles = style === 'casual' ? ['', 'よ'] : [''];
        const accepted = [];
        for (const l of leads) {
            for (const sb of subjs) {
                for (const core of cores) {
                    for (const pt of particles) {
                        accepted.push(`${l}${sb}${core}${pt}。`);
                    }
                }
            }
        }
        return { text, ttsText, question: false, accepted };
    }
    if (kind === 'opp-q') {
        const s = SUBJ[spec.subj];
        const text = `${s.disp}は、${adjQuestionClause(spec.adj1, style, false)}${adjQuestionClause(spec.adj2, style, false)}`;
        const ttsText = `${s.tts}は、${adjQuestionClause(spec.adj1, style, true)}${adjQuestionClause(spec.adj2, style, true)}`;
        const b1 = `${s.disp}は、${ADJ[spec.adj1].disp}`;
        const b2 = ADJ[spec.adj2].disp;
        const ends = style === 'formal'
            ? ['ですか', 'ですか？']
            : style === 'informal'
                ? ['', '？', 'か', 'か？']
                : ['', '？'];
        const accepted = [];
        for (const e1 of ends) {
            for (const e2 of ends) {
                accepted.push(`${b1}${e1}${b2}${e2}`);
            }
        }
        return { text, ttsText, question: true, accepted };
    }
    if (kind === 'opp-a') {
        const polarity = spec.polarity;
        const s = SUBJ[spec.subj];
        const lead = responseLeadModel(polarity, style);
        const c1Disp = polarity === 'yes' ? adjPositiveClause(spec.adj1, style, false) : adjNegativeClause(spec.adj1, style, false);
        const c2Disp = polarity === 'yes' ? adjNegativeClause(spec.adj2, style, false) : adjPositiveClause(spec.adj2, style, false);
        const c1Tts = polarity === 'yes' ? adjPositiveClause(spec.adj1, style, true) : adjNegativeClause(spec.adj1, style, true);
        const c2Tts = polarity === 'yes' ? adjNegativeClause(spec.adj2, style, true) : adjPositiveClause(spec.adj2, style, true);
        const text = `${lead}${c1Disp}。${c2Disp}。`;
        const ttsText = `${lead}${c1Tts}。${c2Tts}。`;
        const cores1 = polarity === 'yes' ? adjPositiveCandidateCores(spec.adj1, style) : adjNegativeCandidateCores(spec.adj1, style);
        const cores2 = polarity === 'yes' ? adjNegativeCandidateCores(spec.adj2, style) : adjPositiveCandidateCores(spec.adj2, style);
        const leads = polarity === 'yes' ? POS_RESPONSE_BY_STYLE[style] : NEG_RESPONSE_BY_STYLE[style];
        const subjs = ['', `${s.disp}は、`];
        const p1List = style === 'informal' ? [''] : ['', 'よ', 'ね', 'よね'];
        const p2List = style === 'casual' ? ['', 'よ'] : [''];
        const accepted = [];
        for (const l of leads) {
            for (const sb of subjs) {
                for (const k1 of cores1) {
                    for (const p1 of p1List) {
                        for (const k2 of cores2) {
                            for (const p2 of p2List) {
                                accepted.push(`${l}${sb}${k1}${p1}。${k2}${p2}。`);
                            }
                        }
                    }
                }
            }
        }
        return { text, ttsText, question: false, accepted };
    }
    if (kind === 'degree') {
        const s = SUBJ[spec.subj];
        const adv = spec.adverb ? words[spec.adverb].kanji : '';
        const isNeg = spec.adverb === 'amari' || spec.adverb === 'zenzen';
        const dispPred = isNeg ? adjNegativeClause(spec.adj, style, false) : adjPositiveClause(spec.adj, style, false);
        const ttsPred = isNeg ? adjNegativeClause(spec.adj, style, true) : adjPositiveClause(spec.adj, style, true);
        const text = `${s.disp}が、${adv}${dispPred}。`;
        const ttsText = `${s.tts}が、${adv}${ttsPred}。`;
        const cores = isNeg ? adjNegativeCandidateCores(spec.adj, style) : adjPositiveCandidateCores(spec.adj, style);
        const prefixes = spec.allowWatashi ? ['', '私は、'] : [''];
        const particles = style === 'casual' ? ['', 'よ'] : [''];
        const accepted = [];
        for (const pf of prefixes) {
            for (const core of cores) {
                for (const pt of particles) {
                    accepted.push(`${pf}${s.disp}が、${adv}${core}${pt}。`);
                }
            }
        }
        return { text, ttsText, question: false, accepted };
    }
    return { text: '', ttsText: '', question: false, accepted: [] };
}

function qaPair(prefix, index, subj, adj, { yn = false } = {}) {
    const baseId = `${prefix}-${index}`;
    const qSpec = {
        id: `${baseId}-q`,
        kind: 'Q',
        qa: 'question',
        pattern: 'pred-q',
        subj,
        adj,
        cueIds: [subj, adj]
    };
    const aSpec = yn
        ? {
            id: `${baseId}-a`,
            kind: 'A',
            qa: 'response',
            yn: true,
            subj,
            adj,
            cueIds: []
        }
        : {
            id: `${baseId}-a`,
            kind: 'A',
            qa: 'answer',
            pattern: 'pred-a',
            polarity: 'no',
            subj,
            adj,
            cueIds: []
        };
    return [qSpec, aSpec];
}

function oppPair(prefix, index, subj, adj1, adj2) {
    const baseId = `${prefix}-${index}`;
    return [
        {
            id: `${baseId}-q`,
            kind: 'Q',
            qa: 'question',
            pattern: 'opp-q',
            subj,
            adj1,
            adj2,
            cueIds: [subj, adj1, adj2]
        },
        {
            id: `${baseId}-a`,
            kind: 'A',
            qa: 'response',
            yn: true,
            opp: true,
            subj,
            adj1,
            adj2,
            cueIds: []
        }
    ];
}

const EX6_LEVELS = [
    { id: 'ex6-1', subj: 'kibun', adverb: 'sugoku', adj: 'ii', cueIds: ['kibun', 'sugoku', 'ii'] },
    { id: 'ex6-2', subj: 'kibun', adverb: 'totemo', adj: 'ii', cueIds: ['kibun', 'totemo', 'ii'] },
    { id: 'ex6-3', subj: 'kibun', adverb: 'maamaa', adj: 'ii', cueIds: ['kibun', 'maamaa', 'ii'] },
    { id: 'ex6-4', subj: 'kibun', adverb: 'chotto', adj: 'ii', cueIds: ['kibun', 'chotto', 'ii'] },
    { id: 'ex6-5', subj: 'kibun', adverb: 'amari',  adj: 'ii', cueIds: ['kibun', 'amari', 'ii'] },
    { id: 'ex6-6', subj: 'kibun', adverb: 'zenzen', adj: 'ii', cueIds: ['kibun', 'zenzen', 'ii'] },
    { id: 'ex6-7', subj: 'kibun', adverb: null,     adj: 'warui', cueIds: ['kibun', 'warui'] }
];

const DR6_LEVELS = [
    { id: 'dr6-1', adverb: 'sugoku', adj: 'suki',  cueIds: ['sugoku', 'suki'] },
    { id: 'dr6-2', adverb: 'maamaa', adj: 'suki',  cueIds: ['maamaa', 'suki'] },
    { id: 'dr6-3', adverb: 'chotto', adj: 'suki',  cueIds: ['chotto', 'suki'] },
    { id: 'dr6-4', adverb: 'amari',  adj: 'suki',  cueIds: ['amari', 'suki'] },
    { id: 'dr6-5', adverb: 'zenzen', adj: 'suki',  cueIds: ['zenzen', 'suki'] },
    { id: 'dr6-6', adverb: null,     adj: 'kirai', cueIds: ['kirai'] }
];

const sections = [
    {
        title: 'Drill 1: Describe a Noun with Adjectives',
        instruction: 'Describe your town using い- and な-adjectives.',
        examples: [
            { id: 'ex1-1', pattern: 'modify', adj: 'tanoshii', cueIds: ['koko', 'tanoshii', 'machi'], highlightKind: 'ex1-i' },
            { id: 'ex1-2', pattern: 'modify', adj: 'suteki',   cueIds: ['koko', 'suteki', 'machi'],   highlightKind: 'ex1-na' }
        ],
        cards: ['ookii', 'chiisai', 'atarashii', 'furui', 'kirei', 'shizuka', 'nigiyaka', 'yuumei'].map((adj, i) => [
            { id: `dr1-${i + 1}`, pattern: 'modify', adj, cueIds: ['koko', adj, 'machi'] }
        ])
    },
    {
        title: 'Drill 2: Predicate; Subjectは Adjective',
        instruction: 'Use the Y/N buttons to practice both affirmative and negative answers about the town.',
        examples: [
            { id: 'ex2-1-q',   kind: 'Q', qa: 'question', pattern: 'pred-q', subj: 'konomachi', adj: 'tanoshii', cueIds: ['konomachi', 'tanoshii'] },
            { id: 'ex2-1-yes', kind: 'A', qa: 'response', pattern: 'pred-a', polarity: 'yes', answer: 'yes', subj: 'konomachi', adj: 'tanoshii', cueIds: [], replyRow: true },
            { id: 'ex2-1-no',  kind: '',  qa: 'response', pattern: 'pred-a', polarity: 'no',  answer: 'no',  subj: 'konomachi', adj: 'tanoshii', cueIds: [], replyRow: true, highlightKind: 'ex2-ku' },
            { id: 'ex2-2-q',   kind: 'Q', qa: 'question', pattern: 'pred-q', subj: 'konomachi', adj: 'suteki',   cueIds: ['konomachi', 'suteki'] },
            { id: 'ex2-2-yes', kind: 'A', qa: 'response', pattern: 'pred-a', polarity: 'yes', answer: 'yes', subj: 'konomachi', adj: 'suteki',   cueIds: [], replyRow: true },
            { id: 'ex2-2-no',  kind: '',  qa: 'response', pattern: 'pred-a', polarity: 'no',  answer: 'no',  subj: 'konomachi', adj: 'suteki',   cueIds: [], replyRow: true, highlightKind: 'ex2-ja' }
        ],
        cards: ['ookii', 'chiisai', 'atarashii', 'furui', 'kirei', 'shizuka', 'nigiyaka', 'yuumei'].map((adj, i) =>
            qaPair('dr2', i + 1, 'konomachi', adj, { yn: true })
        )
    },
    {
        title: 'Drill 3: Irregular "〜いい" Adjectives',
        instruction: 'Answer "No" to every question—change いい to よくない.',
        examples: [
            { id: 'ex3-q', kind: 'Q', qa: 'question', pattern: 'pred-q', subj: 'tenki', adj: 'ii', cueIds: ['tenki', 'ii'] },
            { id: 'ex3-a', kind: 'A', qa: 'answer',   pattern: 'pred-a', polarity: 'no', subj: 'tenki', adj: 'ii', cueIds: ['ii'], negCueAnswer: true, replyRow: true, highlightKind: 'ex3-yo' }
        ],
        cards: [
            ['sensei', 'kakkoii'],
            ['ofuro', 'kimochiii'],
            ['sonoinu', 'atamagaii']
        ].map(([subj, adj], i) => qaPair('dr3', i + 1, subj, adj, { yn: false }))
    },
    {
        title: 'Drill 4: Tricky "〜ない" い-Adjectives',
        instruction: 'Answer “No” to every question. These adjectives end in ない. Replace the final い with くない.',
        examples: [
            { id: 'ex4-q', kind: 'Q', qa: 'question', pattern: 'pred-q', subj: 'watashi', adj: 'nasakenai', cueIds: ['watashi', 'nasakenai'] },
            { id: 'ex4-a', kind: 'A', qa: 'answer',   pattern: 'pred-a', polarity: 'no', subj: 'watashi', adj: 'nasakenai', cueIds: ['nasakenai'], negCueAnswer: true, replyRow: true, highlightKind: 'ex4-nakunai' }
        ],
        cards: [
            ['eiga', 'tsumaranai'],
            ['heya', 'kitanai'],
            ['machi', 'abunai'],
            ['tomodachi', 'sukunai']
        ].map(([subj, adj], i) => qaPair('dr4', i + 1, subj, adj, { yn: false }))
    },
    {
        title: 'Drill 5: Opposite Adjective Pairs',
        instruction: 'Use the Y/N buttons to choose which one is true, then answer in two sentences.',
        examples: [
            { id: 'ex5-q',   kind: 'Q', qa: 'question', pattern: 'opp-q', subj: 'konotokei', adj1: 'takai', adj2: 'yasui', cueIds: ['konotokei', 'takai', 'yasui'] },
            { id: 'ex5-yes', kind: 'A', qa: 'response', pattern: 'opp-a', polarity: 'yes', answer: 'yes', subj: 'konotokei', adj1: 'takai', adj2: 'yasui', cueIds: [], replyRow: true },
            { id: 'ex5-no',  kind: '',  qa: 'response', pattern: 'opp-a', polarity: 'no',  answer: 'no',  subj: 'konotokei', adj1: 'takai', adj2: 'yasui', cueIds: [], replyRow: true }
        ],
        cards: [
            ['konohon', 'omoshiroi', 'tsumaranai'],
            ['tesuto', 'muzukashii', 'kantan'],
            ['sonoresutoran', 'shizuka', 'nigiyaka'],
            ['kyou', 'isogashii', 'hima']
        ].map(([subj, adj1, adj2], i) => oppPair('dr5', i + 1, subj, adj1, adj2))
    },
    {
        title: 'Drill 6: Degrees of Intensity',
        instruction: 'Select an item and express different levels of feeling or preference.',
        examples: EX6_LEVELS.map(level => ({
            ...level,
            pattern: 'degree',
            highlightKind: 'ex6-degree'
        })),
        cards: DR6_LEVELS.map(level => [
            { ...level, selectDrink: true }
        ])
    }
];

function makeRow(id, spec, extra = {}) {
    const r = { id, ...spec, ...extra };
    r.style = speechStyle;
    if (r.unselected) {
        r.question = false;
        r.text = '';
        r.hira = '';
        r.ttsText = '';
        r.translationKey = '';
        r.answerRule = null;
        r.refs = [];
        return r;
    }
    const built = buildRowContent(r, r.style);
    r.question = built.question;
    r.text = built.text;
    r.hira = displayKana(r.text);
    r.ttsText = built.ttsText;
    r.translationKey = r.selectDrink
        ? `${r.id}:${r.drinkId}`
        : r.yn
            ? `${r.id}:${r.answer}`
            : (r.answer ? `${r.id}:${r.answer}` : r.id);
    r.answerRule = { type: 'exact', accepted: built.accepted };
    r.refs = r.text ? [r.text, r.hira, ...built.accepted] : [];
    if (r.text) STTDisplay.register(r.text, r.hira);
    return r;
}

function rowsFor(si) {
    return (sections[si]?.cards || []).map(card => card.map(spec => {
        if (spec.yn) {
            const answer = choices.get(spec.id);
            if (!answer) {
                return makeRow(spec.id, spec, { unselected: true });
            }
            const pattern = spec.opp ? 'opp-a' : 'pred-a';
            return makeRow(spec.id, { ...spec, pattern, polarity: answer, answer, responsePolarity: answer }, { unselected: false });
        }
        if (spec.selectDrink) {
            const drinkId = choices.get(spec.id) || '';
            if (!drinkId) {
                return makeRow(spec.id, spec, { drinkId: '', unselected: true });
            }
            return makeRow(spec.id, { ...spec, pattern: 'degree', subj: drinkId, drinkId, allowWatashi: true }, { unselected: false });
        }
        return makeRow(spec.id, spec);
    }));
}

function styledModelText(spec, style = speechStyle) {
    return buildRowContent(spec, style).text;
}
function styledTtsText(spec, style = speechStyle) {
    return buildRowContent(spec, style).ttsText;
}
function styleAnswerCandidates(spec, style = speechStyle) {
    return buildRowContent(spec, style).accepted;
}

function classifyAnswer(raw, r) {
    if (!r || r.unselected || !r.answerRule) return null;
    const rawAccepted = r.answerRule.accepted || [];
    const candidates = r.question
        ? [...new Set(rawAccepted.flatMap(c => {
            const base = String(c).replace(/[?？。]+$/u, '');
            return [c, base, base + '？'];
        }))]
        : rawAccepted;
    const normalizeForAnswer = text => normalizeToken(text, r.style);
    return DrillAnswer.classifyThreeStage(
        raw,
        candidates,
        normalizeForAnswer,
        undefined,
        { japanese: { style: r.style, question: r.question } }
    );
}
function evaluateAnswer(raw, r) { return classifyAnswer(raw, r)?.judgment || null; }
function matchesAnswer(raw, r) { return evaluateAnswer(raw, r) === 'accepted'; }

function keyFor(r) {
    if (r.yn) return `${r.id}:${r.unselected ? 'unselected' : r.answer}`;
    if (r.selectDrink) return `${r.id}:${r.unselected ? 'unselected' : r.drinkId}`;
    return `${r.id}:fixed`;
}

function word(id, shown, markup) {
    const w = words[id];
    const baseText = shown ?? w[scriptMode === 'kanji' ? 'cue' : 'hira'];
    const isAdv = DEGREE_ADVERBS.includes(id);
    const tone = (id === 'amari' || id === 'zenzen') ? 'negative' : 'positive';
    const inner = markup ?? (isAdv
        ? `<strong class="degree-adverb degree-${tone}">${escape(baseText)}</strong>`
        : escape(baseText));
    const tip = escape(w.romaji + ', ' + w.meaning);
    if (hintMode === 'off') return '<span class="target-word">' + inner + '</span>';
    if (hintMode === 'paren') return '<span class="target-word">' + inner + '</span><span class="vocab-inline">(' + tip + ')</span>';
    return '<span class="tooltip-wrap"><span class="target-word">' + inner + '</span><span class="tooltip-tip">' + tip + '</span></span>';
}

function cues(r, isDrill = false) {
    let ids = [...(r.cueIds || [])];
    if (!ids.length) return '';
    if (r.negCueAnswer) {
        if (speechStyle === 'formal') ids = ['iie', r.adj];
        else if (speechStyle === 'casual') ids = ['uun', r.adj];
        else ids = [r.adj];
    }
    const negSuffix = (r.negCueAnswer && speechStyle === 'informal') ? '<span class="p51-neg-mark">⊖</span>' : '';
    if (isDrill && englishCues) {
        return ids.map(id => {
            const eng = escape(words[id]?.english || id);
            if (DEGREE_ADVERBS.includes(id)) {
                const tone = (id === 'amari' || id === 'zenzen') ? 'negative' : 'positive';
                return `<span class="target-word"><strong class="degree-adverb degree-${tone}">${eng}</strong></span>`;
            }
            return '<span class="target-word">' + eng + '</span>';
        }).join(' / ') + negSuffix;
    }
    return ids.map(id => {
        const w = word(id);
        return hintMode === 'paren' ? '<span class="display-cue-unit">' + w + '</span>' : w;
    }).join(hintMode === 'paren' ? '' : '/') + negSuffix;
}

function exampleModelHTML(r, { repeatSubject = false } = {}) {
    let text = scriptMode === 'kanji' ? r.text : r.hira;
    const kind = r.highlightKind;
    if (kind === 'ex1-i') {
        return escape(text).replace('たのしい', '<strong class="grammar-highlight">たのしい</strong>');
    }
    if (kind === 'ex1-na') {
        return escape(text).replace('すてきな', '<strong class="grammar-highlight">すてき<span class="p51-na-highlight">な</span></strong>');
    }
    if (kind === 'ex2-ku') {
        return escape(text).replace('たのしくない', 'たのし<strong class="grammar-highlight">く</strong>ない');
    }
    if (kind === 'ex2-ja') {
        return escape(text).replace('すてきじゃない', 'すてき<strong class="grammar-highlight">じゃ</strong>ない');
    }
    if (kind === 'ex3-yo') {
        return escape(text).replace('よくない', '<strong class="grammar-highlight">よ</strong>くない');
    }
    if (kind === 'ex4-nakunai') {
        return escape(text).replace('なさけなくない', 'なさけ<strong class="grammar-highlight">なくない</strong>');
    }
    if (kind === 'ex6-degree') {
        let prefixHtml = '';
        if (repeatSubject && text.startsWith('きぶん')) {
            prefixHtml = '<span class="p81-ditto" role="img" aria-label="きぶん">〃</span>';
            text = text.slice(3);
        }
        let html = escape(text);
        if (r.adverb) {
            const advText = escape(words[r.adverb].kanji);
            const tone = (r.adverb === 'amari' || r.adverb === 'zenzen') ? 'negative' : 'positive';
            html = html.replace(advText, `<strong class="degree-adverb degree-${tone}">${advText}</strong>`);
            if (tone === 'negative') {
                html = html.replace('よくない', 'よく<strong class="degree-negative">ない</strong>');
            }
        }
        return prefixHtml + html;
    }
    return escape(text);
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

let activeExButton = null;
let stoppedExButton = null;
let stoppedExTime = 0;
let playbackGen = 0;
let relayKey = null;
const stoppedDrillButtons = new Set();
let stoppedDrillTime = 0;

function restoreDrillButton(b) {
    if (!b) return;
    b.classList.remove('is-playing', 'p82-autoplay-stop');
    if (b._hadCustomTipWrap === false) {
        b.classList.remove('custom-tip-wrap');
    }
    delete b._hadCustomTipWrap;
    if (b._contents) {
        b.replaceChildren(...b._contents);
        delete b._contents;
    }
    if (b._originalAriaLabel !== undefined) {
        if (b._originalAriaLabel === null) b.removeAttribute('aria-label');
        else b.setAttribute('aria-label', b._originalAriaLabel);
        delete b._originalAriaLabel;
    }
}

function stopPlayback(isNaturalFinish = false, skipSync = false) {
    const hadActive = Boolean(utterance || playingAudio || activeExButton || relayKey || playButton);
    playbackGen++;
    if (hadActive) DrillAudio.invalidatePlayback();
    if (utterance) {
        utterance.onend = null;
        utterance.onerror = null;
    }
    if (playingAudio) {
        playingAudio.onended = null;
        playingAudio.onerror = null;
    }
    if (hadActive) {
        try {
            window.speechSynthesis?.pause();
            window.speechSynthesis?.cancel();
        } catch (e) {}
    }

    if (playingAudio) {
        try {
            playingAudio.pause();
            playingAudio.currentTime = 0;
            playingAudio.src = '';
        } catch (e) {}
        playingAudio = null;
    }

    if (activeExButton) {
        if (!isNaturalFinish) {
            stoppedExButton = activeExButton;
            stoppedExTime = performance.now();
        }
        activeExButton.classList.remove('is-playing');
        const iconWrap = activeExButton.querySelector('.ex-audio-icon');
        if (iconWrap && window.FluentIcons) {
            iconWrap.replaceChildren(window.FluentIcons.create('speaker2', 20));
        }
        if (activeExButton._originalAriaLabel !== undefined) {
            if (activeExButton._originalAriaLabel === null) activeExButton.removeAttribute('aria-label');
            else activeExButton.setAttribute('aria-label', activeExButton._originalAriaLabel);
            delete activeExButton._originalAriaLabel;
        }
        activeExButton = null;
    }

    if (relayKey) {
        const v = views.get(relayKey);
        const recPlay = v?.mainRow?.querySelector('.play-recording-btn');
        if (!isNaturalFinish) {
            stoppedDrillButtons.clear();
            if (v?.listen) stoppedDrillButtons.add(v.listen);
            if (recPlay) stoppedDrillButtons.add(recPlay);
            stoppedDrillTime = performance.now();
        }
        restoreDrillButton(v?.listen);
        restoreDrillButton(recPlay);
        relayKey = null;
    }

    if (playButton) {
        if (!isNaturalFinish) {
            stoppedDrillButtons.clear();
            stoppedDrillButtons.add(playButton);
            stoppedDrillTime = performance.now();
        }
        restoreDrillButton(playButton);
        playButton = null;
    }

    utterance = null;
    if (!skipSync && hadActive) sync();
}

function markExPlaying(b) {
    if (!b) return;
    activeExButton = b;
    b.classList.add('is-playing');
    const iconWrap = b.querySelector('.ex-audio-icon');
    if (iconWrap && window.FluentIcons) {
        iconWrap.replaceChildren(window.FluentIcons.create('stop', 20, '', 'regular'));
    }
    b._originalAriaLabel = b.getAttribute('aria-label');
    if (b.dataset.answer === 'yes') {
        b.setAttribute('aria-label', '再生を停止（肯定の例）');
    } else if (b.dataset.answer === 'no') {
        b.setAttribute('aria-label', '再生を停止（否定の例）');
    } else {
        b.setAttribute('aria-label', '再生を停止');
    }
    b.disabled = false;
    sync();
}

function setDrillStopIcon(b) {
    if (!b || b.classList.contains('is-playing')) return;
    b._contents = Array.from(b.childNodes);
    b.classList.add('is-playing');
    b.disabled = false;
    b._originalAriaLabel = b.getAttribute('aria-label');
    b.setAttribute('aria-label', '再生を停止');
    if (window.FluentIcons) {
        b.replaceChildren(window.FluentIcons.create('stop', 20, '', 'regular'));
    }
}

function markRelayPlaying(key) {
    relayKey = key;
    const v = views.get(key);
    const recPlay = v?.mainRow?.querySelector('.play-recording-btn');
    setDrillStopIcon(v?.listen);
    setDrillStopIcon(recPlay);
    for (const b of [v?.listen, recPlay]) {
        if (!b) continue;
        if (b._hadCustomTipWrap === undefined) {
            b._hadCustomTipWrap = b.classList.contains('custom-tip-wrap');
        }
        b.classList.add('custom-tip-wrap', 'p82-autoplay-stop');
        b.append(node('span', 'custom-tip-box', 'Auto-Compare: ON'));
    }
    sync();
}

function markPlaying(b) {
    if (!b) return;
    if (b.dataset?.isExAudio === 'true') {
        markExPlaying(b);
        return;
    }
    playButton = b;
    setDrillStopIcon(b);
    sync();
}

function speechText(text) { return String(text || '').replace(/^ううん、/, 'ううんん、'); }

const VOICE_STORAGE_KEY = 'october2026.selectedVoiceName';
let preferredVoice = null;
let selectedVoiceName = null;

function voicePriorityRank(v) {
    if (DrillAudio.isChromeJapanese3(v)) return -1;
    const name = (v && v.name) ? v.name : '';
    if (/chrome os/i.test(name)) return 0;
    if (/google/i.test(name)) return 1;
    if (/nanami/i.test(name)) return 2;
    if (/keita/i.test(name)) return 3;
    if (/haruka/i.test(name)) return 4;
    return 5;
}

function setupPreferredVoice() {
    try {
        const synth = window.speechSynthesis;
        const voices = synth ? synth.getVoices() : [];
        const japanese = (voices || [])
            .filter(v => v && v.lang && /^ja(?:$|[-_])/i.test(v.lang))
            .sort((a, b) => voicePriorityRank(a) - voicePriorityRank(b));

        let savedName = null;
        try {
            savedName = localStorage.getItem(VOICE_STORAGE_KEY);
        } catch (e) {}
        if (!savedName) savedName = selectedVoiceName;

        let selected = savedName ? japanese.find(v => v.name === savedName) : null;
        if (!selected) selected = japanese[0] || null;
        preferredVoice = selected;

        const selectEl = document.getElementById('voiceSelect');
        if (selectEl) {
            selectEl.setAttribute('translate', 'no');
            selectEl.classList.add('notranslate', 'is-enhanced');

            const labelEl = document.querySelector('label[for="voiceSelect"]');
            if (labelEl) labelEl.setAttribute('for', 'voiceDropdownBtn');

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
                    selectedVoiceName = selectEl.value;
                    try {
                        localStorage.setItem(VOICE_STORAGE_KEY, selectEl.value);
                    } catch (e) {}
                    setupPreferredVoice();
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
                    const locked = Boolean(session || preparing || activeExButton || playButton || relayKey);
                    selectEl.disabled = locked;
                    if (btn) btn.disabled = locked;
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
                                selectedVoiceName = v.name;
                                try {
                                    localStorage.setItem(VOICE_STORAGE_KEY, v.name);
                                } catch (e) {}
                                menu.hidden = true;
                                if (btn) btn.setAttribute('aria-expanded', 'false');
                                setupPreferredVoice();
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
                    const isSelected = Boolean(selected && item.dataset.voiceName === selected.name);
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
    setupPreferredVoice();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = setupPreferredVoice;
    }
}

function speak(text, b, done, relay = false) {
    if (!relay) {
        if (b && stoppedExButton === b && (performance.now() - stoppedExTime) < 150) {
            stoppedExButton = null;
            return;
        }
        if (b && stoppedDrillButtons.has(b) && (performance.now() - stoppedDrillTime) < 150) {
            stoppedDrillButtons.clear();
            return;
        }
        if (playButton === b && b) {
            stopPlayback();
            return;
        }
        stopPlayback(false, true);
    }

    if (!window.speechSynthesis) {
        if (done) done();
        return;
    }

    setupPreferredVoice();

    const u = new SpeechSynthesisUtterance(speechText(text));
    u.lang = 'ja-JP';
    u.rate = 0.9;
    if (preferredVoice) u.voice = preferredVoice;

    const gen = playbackGen;
    if (!relay) markPlaying(b);
    try {
        utterance = u;
        let started = false;
        let startTimeoutTimer = setTimeout(() => {
            if (gen !== playbackGen || utterance !== u || started) return;
            DrillAudio.invalidatePlayback();
            stopPlayback(true);
        }, 5000);

        const finish = () => {
            if (startTimeoutTimer) {
                clearTimeout(startTimeoutTimer);
                startTimeoutTimer = null;
            }
            if (gen !== playbackGen || utterance !== u) return;
            if (relay) utterance = null;
            else stopPlayback(true);
            if (done) done();
        };

        if (typeof u.addEventListener === 'function') {
            u.addEventListener('start', () => {
                started = true;
                if (startTimeoutTimer) {
                    clearTimeout(startTimeoutTimer);
                    startTimeoutTimer = null;
                }
            });
        }
        u.onend = finish;
        u.onerror = finish;

        DrillAudio.speak(u);
    } catch (err) {
        stopPlayback(true);
        throw err;
    }
}

function playRecording(key, b) {
    const value = saved.get(key);
    if (!value?.url || session || preparing) return;

    if (b && stoppedDrillButtons.has(b) && (performance.now() - stoppedDrillTime) < 150) {
        stoppedDrillButtons.clear();
        return;
    }
    if (playButton === b) {
        stopPlayback();
        return;
    }

    stopPlayback(false, true);

    const gen = playbackGen;
    playingAudio = new Audio(value.url);
    playingAudio.playbackRate = 1;

    markPlaying(b);

    const onDone = () => {
        if (gen !== playbackGen) return;
        stopPlayback(true);
    };
    playingAudio.onended = onDone;
    playingAudio.onerror = onDone;
    DrillAudio.play(playingAudio, () => {
        if (gen === playbackGen) stopPlayback();
    });
}

const DIFF_TOKEN_UNITS = [...new Set([
    ...displayDictionary.map(x => x[0]),
    ...comparisonReadings.map(x => x[0]),
    ...(DrillAnswer.JAPANESE_READINGS || []).map(x => x[0])
])].filter(Boolean).sort((a, b) => b.length - a.length);

function normalizeDiffChunk(unit) {
    return hira(unit).replace(/[\p{P}\p{Z}\s]/gu, '');
}
function diffTokens(text, style = speechStyle) {
    const chars = Array.from(String(text ?? '').normalize('NFKC'));
    const tokens = [];
    const skip = leadingFillerLength(chars.join(''));
    for (let i = skip; i < chars.length;) {
        const rest = chars.slice(i).join('');
        const unit = DIFF_TOKEN_UNITS.find(w => rest.startsWith(w)) || chars[i];
        const end = i + Array.from(unit).length;
        for (const c of normalizeDiffChunk(unit)) tokens.push({ value: c, start: i, end });
        i = end;
    }
    if (style !== 'informal') {
        const tail = tokens.length;
        if (tail >= 2 && tokens[tail - 2].value === 'よ' && tokens[tail - 1].value === 'ね' && (tail < 3 || tokens[tail - 3].value !== 'か')) {
            tokens.splice(tail - 2, 2);
        } else if (tail >= 1 && (tokens[tail - 1].value === 'よ' || tokens[tail - 1].value === 'ね') && (tail < 2 || tokens[tail - 2].value !== 'か')) {
            tokens.splice(tail - 1, 1);
        }
    }
    return { chars, tokens };
}
function findDiff(actual, references, style = speechStyle) {
    const a = diffTokens(actual, style);
    const candidateTokens = (Array.isArray(references) ? references : [])
        .filter(ref => typeof ref === 'string' && ref.trim())
        .map(ref => diffTokens(ref, style).tokens)
        .filter(tokens => tokens.length);
    const best = DrillAnswer.computeMismatchDiff(a.tokens, candidateTokens);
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

const INCOMPLETE_TIPS = ['Getting closer!', 'Almost there!', 'Keep it up!', 'Nice flow!', 'Great start!'];
const FOOTPRINTS_PATHS = [
    'M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z',
    'M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z',
    'M16 17h4',
    'M4 13h4'
];
function createFootprintsSvg() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const [key, value] of Object.entries({ viewBox: '0 0 24 24', width: '25', height: '25', 'aria-hidden': 'true', focusable: 'false', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) {
        svg.setAttribute(key, value);
    }
    svg.classList.add('p82-incomplete-svg');
    for (const d of FOOTPRINTS_PATHS) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', d);
        svg.append(path);
    }
    return svg;
}

function showResult(key, notice = '') {
    const v = views.get(key);
    if (!v) return;
    const value = saved.get(key);
    v.result.classList.remove('not-recorded-yet', 'recording-status');
    v.result.replaceChildren();
    v.sttActions.querySelectorAll('.play-recording-btn').forEach(btn => btn.remove());
    v.mainRow.replaceChildren(v.sttActions, v.result);
    v.subRow.replaceChildren();
    v.subRow.hidden = true;
    v.correction.replaceChildren();
    v.correction.hidden = true;
    v.feedback.replaceChildren();
    v.feedback.hidden = true;
    if (session?.key === key) {
        v.result.classList.add('recording-status');
        v.result.textContent = 'Recording...';
        return;
    }
    let noticeHandledInMain = false;
    if (value?.raw?.trim()) {
        const displayed = STTDisplay.format(value.raw, {
            mode: scriptMode,
            anchor: v.result,
            context: value.modelText || v.r.text,
            page: '5.1'
        });
        const judgment = value.judgment ?? evaluateAnswer(value.raw, {
            ...v.r,
            style: value.style || v.r.style,
            question: value.question ?? v.r.question,
            answerRule: { ...v.r.answerRule, accepted: value.answerCandidates || v.r.answerRule?.accepted || [] }
        });
        if (!value.style) {
            value.judgment = judgment;
            value.status = judgment;
        }
        if (judgment === 'accepted') {
            FeedbackStatus.appendAccepted(v.result, displayed);
        } else if (judgment === 'incomplete') {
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
            v.result.append(mark, document.createTextNode(trailingEllipsis));
        } else if (judgment === 'mismatch') {
            const retry = FeedbackStatus.createRetry();
            const content = node('span', 'p00-mismatch-content');
            const start = node('span', 'p00-mismatch-start');
            const startText = node('span', 'p00-mismatch-start-text');
            start.append(retry, startText);
            const rest = node('span', 'p00-mismatch-rest');
            const candidates = (value.answerCandidates || v.r.answerRule?.accepted || []).filter(Boolean);
            let best = findDiff(displayed, candidates, value.style || v.r.style);
            if (best) best = STTDisplay.projectDiff(best, displayed);
            const chars = best?.chars || Array.from(displayed);
            let leadingCount = 0;
            for (let i = 0; i <= chars.length; i++) {
                if (best?.gaps?.has(i)) {
                    const gap = node('span', 'p00-mismatch-missing', '＿');
                    (leadingCount < 2 ? startText : rest).append(gap);
                }
                if (i === chars.length) break;
                const piece = best?.red?.has(i) ? node('span', 'p00-mismatch-error', chars[i]) : document.createTextNode(chars[i]);
                if (leadingCount < 2) {
                    startText.append(piece);
                    leadingCount++;
                } else {
                    rest.append(piece);
                }
            }
            content.append(start);
            if (rest.childNodes.length) content.append(rest);
            v.result.append(content);
        } else {
            v.result.textContent = displayed;
        }
    } else if (value?.url || notice === 'No transcription available.') {
        v.result.append(node('span', 'result-notice p81-notice', 'No transcription available.'));
        if (notice === 'No transcription available.') noticeHandledInMain = true;
    } else {
        v.result.textContent = '… Not yet';
        v.result.classList.add('not-recorded-yet');
    }
    if (value?.url) {
        const icon = window.FluentIcons ? window.FluentIcons.create('playCircle', 20, '', 'regular') : document.createTextNode('▶️');
        const play = button(icon, () => playRecording(key, play), v.isFirstRow ? 'Play your recorded voice.' : '');
        play.classList.add('play-recording-btn');
        play.dataset.audioRole = 'play';
        v.sttActions.prepend(play);
    }
    if (notice && !noticeHandledInMain) {
        v.subRow.append(node('span', 'result-notice p81-notice', notice));
        v.subRow.hidden = false;
    }
}

function node(tag, className = '', text = '') {
    const e = document.createElement(tag);
    e.className = className;
    e.textContent = text;
    return e;
}

window.__enableDrillTooltipEscapeDismiss = true;
window.DrillTooltips?.enableEscapeDismiss();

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

function addExample(root, si) {
    const exSpecs = sections[si]?.examples;
    if (!Array.isArray(exSpecs) || !exSpecs.length) return;
    const ex = node('div', 'example-box example-text-layout p81-example');
    if (si === 5) ex.classList.add('p81-degree-example');
    const hasKinds = exSpecs.some(spec => spec.kind || spec.qa);
    exSpecs.forEach((spec, ei) => {
        const r = makeRow(spec.id, spec);
        const row = node('div', 'p81-example-row' + (hasKinds ? ' p51-has-kind' : ' p81-no-kind'));
        if (hasKinds) {
            const kindText = r.kind ? (r.kind + (r.qa ? ':' : '')) : '';
            const kindEl = node('span', 'example-label-title p81-kind', kindText);
            row.append(kindEl);
        }
        const cue = node('span', 'p81-example-cue');
        if (si === 5) {
            const repeatPrefix = ei > 0;
            const prefix = node('span', 'p81-degree-cue-prefix' + (repeatPrefix ? ' p81-degree-cue-repeat' : ''));
            if (repeatPrefix) {
                const mark = node('span', 'p81-repeat-mark', '〃');
                mark.setAttribute('role', 'img');
                mark.setAttribute('aria-label', 'きぶん');
                prefix.append(mark);
            } else {
                prefix.innerHTML = word('kibun') + (hintMode === 'paren' ? '' : '/');
            }
            const tail = node('span', 'p81-degree-cue-tail');
            if (r.adverb) {
                tail.innerHTML = [r.adverb, r.adj].map(id => hintMode === 'paren' ? '<span class="display-cue-unit">' + word(id) + '</span>' : word(id)).join(hintMode === 'paren' ? '' : '/');
            } else {
                const adjHtml = hintMode === 'paren' ? '<span class="display-cue-unit">' + word(r.adj) + '</span>' : word(r.adj);
                tail.innerHTML = '<span class="p51-adverb-spacer" aria-hidden="true"></span>' + adjHtml;
            }
            cue.append(prefix, tail);
        } else {
            cue.innerHTML = cues(r, false);
        }

        const arrow = node('span', 'p81-arrow');
        if (!r.replyRow) {
            arrow.append(createExampleArrowSvg());
        }

        const iconSpan = node('span', 'ex-audio-icon');
        if (window.FluentIcons) iconSpan.append(window.FluentIcons.create('speaker2', 20));
        const btnContent = document.createDocumentFragment();
        btnContent.append(iconSpan);
        if (r.answer && window.AnswerIcons) {
            btnContent.append(window.AnswerIcons.create(r.answer, true));
        }
        const exTip = (si === 0 && ei === 0)
            ? 'Listen to the example.'
            : (r.answer ? (r.answer === 'yes' ? 'Listen to the affirmative model.' : 'Listen to the negative model.') : '');
        const listen = button(btnContent, () => {
            if (session || preparing) return;
            if (stoppedExButton === listen && (performance.now() - stoppedExTime) < 150) {
                stoppedExButton = null;
                return;
            }
            if (activeExButton === listen) {
                stopPlayback();
                return;
            }
            speak(r.ttsText, listen);
        }, exTip);
        listen.classList.add('ex-audio-btn');
        listen.dataset.isExAudio = 'true';
        listen.dataset.audioRole = 'listen';
        if (r.answer) {
            listen.dataset.answer = r.answer;
            listen.setAttribute('aria-label', r.answer === 'yes' ? 'Listen to affirmative model.' : 'Listen to negative model.');
        } else {
            listen.setAttribute('aria-label', 'Listen to the model sentence.');
        }

        const model = node('span', 'p81-model');
        const modelText = node('span', 'p00-model-text');
        modelText.innerHTML = exampleModelHTML(r, { repeatSubject: si === 5 && ei > 0 });
        model.append(modelText);

        row.append(cue, arrow, listen, model);
        ex.append(row);
    });
    root.append(ex);
}

function addDegreeScale(root) {
    const scale = node('div', 'p81-degree-scale');
    scale.setAttribute('aria-label', 'Degree guide: strong affirmative to negative forms');
    const groups = [
        ['sugoku', '＋＋＋', 'positive'],
        ['maamaa', '＋＋',   'positive'],
        ['chotto', '＋',     'positive'],
        ['amari',  '−',      'negative'],
        ['zenzen', '−−−',    'negative']
    ];
    groups.forEach(([id, marks, sign]) => {
        const point = node('div', 'p81-degree-point degree-' + sign);
        const mark = node('span', 'p81-degree-marks', marks);
        mark.setAttribute('aria-hidden', 'true');
        const label = node('span', 'p81-degree-label');
        if (id === 'sugoku') {
            label.innerHTML = word('sugoku') + '<span class="semantic-punctuation">・</span>' + word('totemo');
        } else if (id === 'amari' || id === 'zenzen') {
            label.innerHTML = word(id) + '<strong class="degree-negative">〜ない</strong>';
        } else {
            label.innerHTML = word(id);
        }
        point.append(mark, label);
        scale.append(point);
    });
    root.append(scale);
}

function addDrinkSelect(cueCell, r) {
    const currentDrink = choices.get(r.id) || '';
    const usedDrinks = new Set(DR6_LEVELS.map(l => choices.get(l.id)).filter(Boolean));
    const availableDrinks = DRINK_IDS.filter(id => !usedDrinks.has(id) || id === currentDrink);

    const select = node('select', 'custom-select p81-select p81-activity-select p51-drink-select');
    select.setAttribute('aria-label', 'Select');
    select.dataset.choice = r.id;

    const emptyOpt = node('option', '', 'Select');
    emptyOpt.value = '';
    select.append(emptyOpt);

    for (const id of availableDrinks) {
        const w = words[id];
        const labelText = englishCues ? w.english : (scriptMode === 'kanji' ? w.cue : w.hira);
        const opt = node('option', '', labelText);
        opt.value = id;
        select.append(opt);
    }
    select.value = currentDrink;

    if (!englishCues && currentDrink && hintMode !== 'off') {
        const w = words[currentDrink];
        const tipText = w.romaji + ', ' + w.meaning;
        if (hintMode === 'hover') {
            const host = node('span', 'tooltip-wrap');
            const tip = node('span', 'tooltip-tip', tipText);
            host.append(select, tip);
            cueCell.append(host);
        } else {
            const unit = node('span', 'display-cue-unit');
            unit.append(select, node('span', 'vocab-inline', '(' + tipText + ')'));
            cueCell.append(unit);
        }
    } else {
        cueCell.append(select);
    }

    select.addEventListener('change', () => {
        if (session || preparing) return;
        stopPlayback();
        if (select.value) choices.set(r.id, select.value);
        else choices.delete(r.id);
        render();
        document.querySelector(`select[data-choice="${r.id}"]`)?.focus({ preventScroll: true });
    });
}

function updateUnlearnedLexicon() {
    const counts = $('unlearnedCounts'), isKanji = scriptMode === 'kanji';
    document.querySelectorAll('.unlearned-vocab-group code[data-beyond-kanji]').forEach(el => {
        el.textContent = isKanji ? el.dataset.beyondKanji : el.dataset.beyondHiragana;
    });
    const wordCount = document.querySelectorAll('.unlearned-vocab-group li').length;
    if (counts) counts.textContent = 'ことば(' + wordCount + '語)';
}

function setupUnlearnedAccordion() {
    const acc = $('unlearnedAccordion');
    if (!acc) return;
    try { if (sessionStorage.getItem('p51-unlearned-open') === 'true') acc.open = true; } catch (_) {}
    acc.addEventListener('toggle', () => {
        try { sessionStorage.setItem('p51-unlearned-open', String(acc.open)); } catch (_) {}
    });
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

function updateYnChoice(rowId, value) {
    const entry = [...views.entries()].find(([, v]) => v.r.id === rowId);
    if (!entry) return;
    const [oldKey, v] = entry;
    const spec = sections.flatMap(section => section.cards || []).flat().find(item => item.id === rowId);
    if (!spec) return;
    choices.set(rowId, value);
    const pattern = spec.opp ? 'opp-a' : 'pred-a';
    const nextRow = makeRow(rowId, { ...spec, pattern, polarity: value, answer: value, responsePolarity: value }, { unselected: false });
    const newKey = keyFor(nextRow);
    v.r = nextRow;
    if (oldKey !== newKey) {
        views.delete(oldKey);
        views.set(newKey, v);
    }
    v.cue?.querySelectorAll('.answer-choice').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.answer === value)));
    showResult(newKey);
    sync();
}

function render() {
    updateUnlearnedLexicon();
    const root = $('drill1Container');
    views.clear();
    const frag = document.createDocumentFragment();
    sections.forEach((section, si) => {
        const group = node('section', 'p81-section');
        group.id = 'drill' + (si + 1);
        addExample(group, si);

        const panel = node('div', 'info-panel info-panel-task1');
        const heading = node('span', 'info-panel-title', section.title);
        const desc = node('span', 'info-panel-desc');
        desc.append(createLightbulbIcon(), document.createTextNode(section.instruction));
        panel.append(heading, desc);
        group.append(panel);

        if (si === 5) addDegreeScale(group);

        rowsFor(si).forEach((rows, index) => {
            const card = node('div', 'drill-row p81-card');
            const table = node('table', 'recording-table p81-table');
            const body = node('tbody');
            table.append(body);

            rows.forEach((r, ri) => {
                const key = keyFor(r);
                const tr = node('tr');
                tr.dataset.row = r.id;
                if (!ri) {
                    const n = node('td', 'drill-number-cell', (index + 1) + '.');
                    n.rowSpan = rows.length;
                    tr.append(n);
                }

                const cue = node('td', 'prompt-label drill-cue-cell' + (r.selectDrink ? ' p51-drink-cue-cell' : ''));
                if (r.kind) cue.append(node('span', 'example-label-title p81-kind', r.kind));

                if (r.selectDrink) {
                    addDrinkSelect(cue, r);
                }
                const content = node('span', 'p81-cue-words');
                content.innerHTML = cues(r, true);
                cue.append(content);

                if (r.yn) {
                    for (const value of ['yes', 'no']) {
                        const ynLabel = value === 'yes' ? 'Affirmative response' : 'Negative response';
                        const choose = button(window.AnswerIcons.create(value), () => {
                            if (session || preparing) return;
                            stopPlayback(false, true);
                            updateYnChoice(r.id, value);
                        }, ynLabel);
                        choose.classList.add('answer-choice');
                        choose.dataset.answer = value;
                        choose.dataset.response = r.id;
                        choose.setAttribute('aria-label', ynLabel);
                        choose.setAttribute('aria-pressed', String(!r.unselected && r.answer === value));
                        cue.append(choose);
                    }
                }

                const cell = node('td', 'p81-controls');
                const line = node('div', 'recording-controls');
                const actions = node('div', 'recording-actions');
                const isFirstRow = (si === 0 && index === 0 && ri === 0);
                const listenIcon = window.FluentIcons ? window.FluentIcons.create('speaker2', 20) : document.createTextNode('🔊');
                const recIcon = window.FluentIcons ? window.FluentIcons.create('mic', 20) : document.createTextNode('🎙️');
                const viewRef = { r, si, isFirstRow, cue };

                const listen = button(listenIcon, () => {
                    if (session || preparing || viewRef.r.unselected) return;
                    if (playButton === listen) { stopPlayback(); return; }
                    speak(viewRef.r.ttsText, listen);
                }, isFirstRow ? 'Listen to the model answer.' : '');
                listen.classList.add('drill-listen-btn');
                listen.dataset.audioRole = 'listen';
                listen.setAttribute('aria-label', 'モデル音声を聞く');

                const rec = button(recIcon, () => {
                    const curKey = keyFor(viewRef.r);
                    if (session?.key === curKey) { session.stop(); return; }
                    record(curKey, viewRef.r);
                }, isFirstRow ? 'Record your answer.' : '');
                if (isFirstRow) rec.dataset.introTip = 'Record your answer.';
                rec.dataset.recVisualState = isFirstRow ? 'mic-tip' : 'mic';
                rec.classList.add('drill-record-btn');
                rec.dataset.audioRole = 'record';
                rec.setAttribute('aria-label', '音声を録音する');

                actions.append(listen, rec);
                const autostopHost = node('span', 'p82-autostop-tip-host');
                const stopUnit = rec.closest('.stop-indicator-wrap') || rec;
                stopUnit.replaceWith(autostopHost);
                autostopHost.append(stopUnit);
                const autostopTip = node('span', 'custom-tip-box', 'Autostop: ON');
                autostopTip.setAttribute('role', 'tooltip');
                autostopHost.append(autostopTip);

                const wrap = node('span', 'recording-result');
                const mainRow = node('div', 'result-main-row');
                const result = node('span', 'result-text');
                const sttActions = node('span', 'stt-result-actions');
                const subRow = node('div', 'result-sub-row');
                const correction = node('div', 'correction-box');
                const feeling = node('div', 'p81-feedback');
                subRow.hidden = true;
                correction.hidden = true;
                feeling.hidden = true;
                mainRow.append(sttActions, result);
                wrap.append(mainRow, subRow, correction);
                line.append(actions, wrap);
                cell.append(line, feeling);
                tr.append(cue, cell);
                body.append(tr);

                Object.assign(viewRef, { rec, listen, sttActions, mainRow, result, subRow, correction, feedback: feeling, autostopHost, autostopTip });
                views.set(key, viewRef);
                showResult(key);
            });
            card.append(table);
            group.append(card);
        });
        frag.append(group);
    });
    root.replaceChildren(frag);
    ConversationDisplay.format();
    renderEnglishCuePanel();
    sync();
}

function renderEnglishCuePanel() {
    const container = $('drill5Container');
    if (!container) return;
    container.replaceChildren();
    const panel = node('section', 'info-panel info-panel-task1 drill-cue-panel');
    const copy = node('div', 'drill-cue-copy');
    const cueDesc = node('span', 'info-panel-desc drill-cue-description');
    cueDesc.append(createLightbulbIcon(), document.createTextNode('Use English cues for Drills 1–6.'));
    copy.append(node('span', 'info-panel-title drill-cue-title', 'Drill 7: Practice with English cues'), cueDesc);
    const toggle = node('button', 'drill-cue-button', englishCues ? 'Display Japanese Cues' : 'Display English Cues');
    toggle.type = 'button';
    toggle.classList.toggle('is-english', Boolean(englishCues));
    toggle.setAttribute('aria-pressed', String(Boolean(englishCues)));
    toggle.disabled = Boolean(session || preparing);
    toggle.onclick = () => {
        if (session || preparing) return;
        stopPlayback();
        englishCues = !englishCues;
        render();
        requestAnimationFrame(() => {
            const firstPanel = document.querySelector('#drill1Container .info-panel:not(.drill-cue-panel)');
            if (!firstPanel) return;
            const style = getComputedStyle(firstPanel);
            const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5;
            window.scrollTo({ top: Math.max(0, window.scrollY + firstPanel.getBoundingClientRect().top - line), behavior: 'smooth' });
        });
    };
    panel.append(copy, toggle);
    container.append(panel);
}

function sync() {
    const recBusy = Boolean(session || preparing);
    const exPlaying = Boolean(activeExButton);
    const drPlaying = Boolean(playButton || relayKey);
    const settingsLocked = recBusy || exPlaying || drPlaying;
    document.querySelectorAll('.compact-settings button,.compact-settings input').forEach(e => { e.disabled = settingsLocked; });
    const voiceLocked = settingsLocked || !preferredVoice;
    document.querySelectorAll('#voiceSelect,#voiceDropdownBtn').forEach(e => { e.disabled = voiceLocked; });
    if (settingsLocked) {
        const voiceMenu = $('voiceDropdownMenu');
        if (voiceMenu && !voiceMenu.hidden) voiceMenu.hidden = true;
        const voiceBtn = $('voiceDropdownBtn');
        if (voiceBtn) voiceBtn.setAttribute('aria-expanded', 'false');
    }
    document.querySelectorAll('#drill1Container select,.drill-cue-button,#drill1Container .answer-choice').forEach(e => {
        e.disabled = recBusy;
    });
    document.querySelectorAll('.ex-audio-btn').forEach(b => {
        if (recBusy || drPlaying) {
            b.disabled = true;
        } else if (exPlaying) {
            b.disabled = (b !== activeExButton);
        } else {
            b.disabled = false;
        }
    });
    views.forEach((v, key) => {
        if (v.r.unselected) {
            const helpMsg = v.r.yn ? 'Choose Yes/No first.' : 'Choose an item first.';
            for (const b of [v.listen, v.rec]) {
                b.disabled = true;
                b.dataset.selectionHelp = helpMsg;
            }
        } else {
            for (const b of [v.listen, v.rec]) {
                delete b.dataset.selectionHelp;
            }
        }
        const isCurrentRecording = session?.key === key;
        const canStop = isCurrentRecording && session.manual && !session.stopping;
        const nextRecVisual = canStop ? 'stop' : (v.rec.dataset.introTip && !isCurrentRecording ? 'mic-tip' : 'mic');
        if (canStop) {
            v.rec.disabled = false;
            v.rec.classList.add('stop-btn-active');
            v.rec.removeAttribute('title');
            v.rec.setAttribute('aria-label', '録音を停止');
            if (v.rec.dataset.recVisualState !== nextRecVisual) {
                v.rec.dataset.recVisualState = nextRecVisual;
                v.rec.classList.remove('custom-tip-wrap');
                if (window.FluentIcons) v.rec.replaceChildren(window.FluentIcons.create('stop', 20, '', 'regular'));
            }
        } else {
            v.rec.classList.remove('stop-btn-active');
            v.rec.removeAttribute('title');
            v.rec.setAttribute('aria-label', '音声を録音する');
            if (v.rec.dataset.recVisualState !== nextRecVisual) {
                v.rec.dataset.recVisualState = nextRecVisual;
                if (window.FluentIcons) v.rec.replaceChildren(window.FluentIcons.create('mic', 20));
                if (nextRecVisual === 'mic-tip') {
                    v.rec.classList.add('custom-tip-wrap');
                    v.rec.append(node('span', 'custom-tip-box', v.rec.dataset.introTip));
                } else {
                    v.rec.classList.remove('custom-tip-wrap');
                }
            }
            v.rec.disabled = Boolean(recBusy || exPlaying || drPlaying || v.r.unselected);
        }

        const showAutostop = isCurrentRecording && Boolean(session?.recordingStarted && !session.manual && !session.stopping);
        const wasAutostopOpen = v.autostopHost.classList.contains('p82-autostop-open');
        if (showAutostop) {
            if (!wasAutostopOpen) {
                v.autostopHost.classList.add('custom-tip-wrap', 'p82-autostop-open');
                window.DrillTooltips?.position(v.autostopHost, v.autostopTip);
            }
        } else {
            v.autostopHost.classList.remove('custom-tip-wrap', 'p82-autostop-open');
        }

        if (!v.r.unselected) {
            if (recBusy || exPlaying) {
                v.listen.disabled = true;
            } else if (drPlaying) {
                v.listen.disabled = !(relayKey === key || playButton === v.listen);
            } else {
                v.listen.disabled = false;
            }
        }

        const recPlay = v.mainRow?.querySelector('.play-recording-btn');
        if (recPlay) {
            if (recBusy || exPlaying) {
                recPlay.disabled = true;
            } else if (drPlaying) {
                recPlay.disabled = !(relayKey === key || playButton === recPlay);
            } else {
                recPlay.disabled = false;
            }
        }
    });
}

function record(key, r) {
    if (session || preparing || r.unselected) return;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition || !window.MediaRecorder) {
        showResult(key, 'Speech recognition or recording is not supported.');
        return;
    }
    stopPlayback();
    preparing = true;
    sync();
    const targetResult = views.get(key)?.result;
    if (targetResult) {
        targetResult.classList.remove('not-recorded-yet');
        targetResult.classList.add('recording-status');
        targetResult.textContent = 'Preparing microphone...';
    }
    const hasValidSttText = text => {
        const raw = String(text || '').trim();
        return Boolean(raw && normalizeToken(raw).replace(/[\p{S}]/gu, ''));
    };
    DrillAudio.startRecordingSession({
        key,
        manual,
        lang: 'ja-JP',
        mediaConstraints: { audio: true },
        isValidStt: hasValidSttText,
        shouldCreateBlob: ({ hasValidStt }) => hasValidStt,
        restartErrorNotice: 'Could not restart recognition.',
        onStart(handle) { preparing = false; session = handle; showResult(key); sync(); },
        onStopRequested() { sync(); },
        onComplete(res) {
            const wasPreparing = preparing;
            preparing = false;
            session = null;
            const previous = saved.get(key) || {};
            const releaseTemporaryUrl = () => {
                if (res.url && res.url !== previous.url) {
                    try { URL.revokeObjectURL(res.url); } catch (_) {}
                }
            };
            if (res.stopReason === 'aborted') { releaseTemporaryUrl(); showResult(key); sync(); return; }
            if (wasPreparing || !res.recordingStarted || res.discard) { releaseTemporaryUrl(); showResult(key, res.notice); sync(); return; }
            if (res.hasValidStt) {
                const nextUrl = res.url || null;
                if (previous.url && previous.url !== nextUrl) {
                    try { URL.revokeObjectURL(previous.url); } catch (_) {}
                }
                const raw = String(res.raw ?? '');
                const classification = raw.trim() ? classifyAnswer(raw, r) : null;
                const judgment = classification?.judgment || null;
                saved.set(key, {
                    url: nextUrl,
                    raw,
                    modelText: r.text,
                    modelHira: r.hira,
                    style: r.style,
                    question: r.question,
                    answerCandidates: [...(r.answerRule?.accepted || [])],
                    judgment,
                    reason: classification?.reason || null,
                    status: judgment
                });
                showResult(key, res.notice);
                sync();
                if (autoplay && res.hasAudio) {
                    const view = views.get(key);
                    DrillAudio.playRelay({
                        recordButton: view.rec,
                        result: view.mainRow,
                        speak: done => speak(r.ttsText, null, () => { if (relayKey === key) done(); }, true),
                        url: () => saved.get(key)?.url,
                        keepButtons: true
                    });
                    markRelayPlaying(key);
                }
                return;
            }
            releaseTemporaryUrl();
            showResult(key, res.notice || (res.hasNonEmptyChunks ? 'No transcription available.' : 'Recording error.'));
            sync();
        }
    });
}

function init() {
    const anchor = $('scriptModeControl')?.closest('.control-item');
    if (anchor) {
        const item = document.createElement('div');
        item.className = 'control-item';

        const control = document.createElement('div');
        control.id = 'speechStyleControl';
        control.className = 'segmented-control';
        control.setAttribute('role', 'group');
        control.setAttribute('aria-label', 'Speech style');

        [
            ['formal',   'buildingFilled',            'filled', 24, 'Formal',   'Polite speech for work or unfamiliar people.'],
            ['informal', 'editLineHorizontal3Filled', 'filled', 24, 'Informal', 'Plain forms used in writing.'],
            ['casual',   'homeFilled',                'filled', 24, 'Casual',   'Relaxed speech with family and friends.']
        ].forEach(([value, iconKind, iconVariant, iconSize, label, tip]) => {
            const frag = document.createDocumentFragment();
            if (window.FluentIcons) {
                frag.append(window.FluentIcons.create(iconKind, iconSize, 'p82-setting-icon', iconVariant));
            }
            frag.append(document.createTextNode(label));
            const b = button(frag, () => {}, tip);
            b.classList.add('segmented-option');
            b.dataset.value = value;
            control.append(b);
        });

        item.append(control);
        anchor.after(item);
    }

    [
        ['scriptModeControl',  () => scriptMode,  v => { scriptMode = v; }],
        ['speechStyleControl', () => speechStyle, v => { speechStyle = v; }],
        ['hintModeControl',    () => hintMode,    v => { hintMode = v; }]
    ].forEach(([id, get, set]) => {
        const control = $(id);
        if (!control) return;
        const update = () => {
            control.querySelectorAll('button[data-value]').forEach(b => {
                const selected = b.dataset.value === get();
                b.classList.toggle('is-selected', selected);
                b.setAttribute('aria-pressed', String(selected));
            });
        };
        update();
        control.addEventListener('click', e => {
            const b = e.target.closest('button[data-value]');
            if (session || preparing || !b || !control.contains(b) || b.dataset.value === get()) return;
            stopPlayback();
            set(b.dataset.value);
            update();
            render();
        });
    });

    [
        ['toggleRecordMode',   'labelAutoRecord', on => { manual = !on; }],
        ['togglePlaybackMode', 'labelAutoPlay',   on => { autoplay = on; }]
    ].forEach(([id, label, change]) => {
        const input = $(id);
        if (!input) return;
        input.checked = true;
        input.addEventListener('change', () => {
            change(input.checked);
            $(label)?.classList.toggle('active-mode', input.checked);
            $(label)?.classList.toggle('inactive-mode', !input.checked);
        });
    });

    setupPreferredVoice();
    setupUnlearnedAccordion();
    render();
}

/* Practice 5.1: Copy my sentences */
const COPY51_HEADERS = sections.map(section => 'Practice 5.1 — ' + section.title);
function getCopyDate() {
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
function entriesFor51(si) {
    if (!saved.size) return [];
    const entries = [];
    let rowNum = 0;
    rowsFor(si).forEach(rows => {
        rows.forEach(r => {
            rowNum += 1;
            if (r.unselected) return;
            const entry = saved.get(keyFor(r));
            const raw = entry?.raw;
            if (typeof raw !== 'string' || !raw.trim()) return;
            const status = entry.judgment || entry.status;
            const mark = status === 'accepted' ? '✅ ' : status === 'incomplete' ? '👣 ' : status === 'mismatch' ? '🔥 ' : '';
            const candidates = Array.isArray(entry.answerCandidates) ? entry.answerCandidates : (r.answerRule?.accepted || []);
            const copyRaw = status === 'mismatch'
                ? copyRawWithMissingMarkers(raw, findDiff(raw, candidates, entry.style || r.style))
                : raw;
            entries.push(rowNum + '. ' + (r.kind ? r.kind + ': ' : '') + mark + copyRaw);
        });
    });
    return entries;
}
function buildCumulativeCopyText51(targetSi) {
    const dateStr = getCopyDate();
    const blocks = [];
    for (let i = 0; i <= targetSi; i += 1) {
        const entries = entriesFor51(i);
        if (!entries.length) continue;
        blocks.push(COPY51_HEADERS[i] + ' — ' + dateStr + '\n' + entries.join('\n'));
    }
    return blocks.join('\n\n');
}
let inRender51 = false;
function updateCopyButtons51() {
    if (inRender51) return;
    for (let si = 0; si < sections.length; si += 1) {
        const hasOwn = entriesFor51(si).length > 0;
        const area = document.querySelector('.p82-copy-area[data-drill-index="' + si + '"]');
        const btn = area?.querySelector('.p82-copy-button');
        if (!btn) continue;
        btn.disabled = Boolean(session || preparing) || !hasOwn;
        btn.style.setProperty('cursor', btn.disabled ? 'default' : 'pointer', 'important');
    }
}
function mountCopyAreas51() {
    for (let si = 0; si < sections.length; si += 1) {
        const group = document.getElementById('drill' + (si + 1));
        if (!group) continue;
        const cards = group.querySelectorAll(':scope > .drill-row');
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
                if (session || preparing) return;
                const text = buildCumulativeCopyText51(si);
                if (!text) return;
                const labelSpan = btn.querySelector('span');
                try {
                    await navigator.clipboard.writeText(text);
                    if (labelSpan) labelSpan.textContent = 'Copied';
                    clearTimeout(timer);
                    timer = setTimeout(() => {
                        if (labelSpan) labelSpan.textContent = 'Copy my sentences';
                    }, 2000);
                } catch (_) {}
            });
            area.append(btn, help);
        }
        group.querySelectorAll(':scope > .p82-copy-area[data-drill-index="' + si + '"]').forEach(other => {
            if (other !== area) other.remove();
        });
        if (lastCard.nextElementSibling !== area) lastCard.after(area);
    }
    updateCopyButtons51();
}

const baseRender = render;
render = function (...args) {
    inRender51 = true;
    try {
        return baseRender.apply(this, args);
    } finally {
        inRender51 = false;
        mountCopyAreas51();
    }
};
const baseSync = sync;
sync = function (...args) {
    const result = baseSync.apply(this, args);
    updateCopyButtons51();
    return result;
};
const baseShowResult = showResult;
showResult = function (...args) {
    const result = baseShowResult.apply(this, args);
    updateCopyButtons51();
    return result;
};

window.practice51State = {
    saved,
    choices,
    sections,
    words,
    DRINK_IDS,
    TRANSLATIONS_ENABLED,
    P51_TRANSLATIONS,
    rowsFor,
    keyFor,
    entriesFor51,
    buildCumulativeCopyText51,
    matchesAnswer,
    evaluateAnswer,
    classifyAnswer,
    updateYnChoice,
    copyRawWithMissingMarkers,
    findDiff,
    showResult,
    sync,
    render,
    record,
    styledModelText,
    styledTtsText,
    styleAnswerCandidates,
    getStyle: () => speechStyle,
    getScriptMode: () => scriptMode,
    getEnglishCues: () => englishCues
};

function initSttGuide51() {
    window.DrillTooltips?.initGuideTooltips({
        selector: '.practice82-page .p82-guide-tip-wrap',
        ignoreSelector: '#p82SttGuideBtn, #p82SttGuideClose'
    });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSttGuide51);
else initSttGuide51();

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();

DrillAudio.configure({
    busy: () => Boolean(session || preparing),
    sync,
    stop: stopPlayback,
    cancel: () => {
        preparing = false;
        const s = session || DrillAudio.getActiveRecordingSession?.();
        session = null;
        if (s) s.abort();
    }
});
})();
