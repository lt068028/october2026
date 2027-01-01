'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const rulesSource = fs.readFileSync(path.join(ROOT, 'drill-answer-rules.js'), 'utf8');
const jsSource = fs.readFileSync(path.join(ROOT, 'practice8.6.js'), 'utf8');

function createElement(tag) {
    return {
        tagName: String(tag || 'div').toUpperCase(),
        className: '',
        textContent: '',
        innerHTML: '',
        hidden: false,
        disabled: false,
        dataset: {},
        style: {},
        children: [],
        attributes: {},
        classList: {
            add() {},
            remove() {},
            toggle() {},
            contains() { return false; }
        },
        setAttribute(k, v) { this.attributes[k] = String(v); },
        getAttribute(k) { return this.attributes[k] ?? null; },
        append(...nodes) { this.children.push(...nodes); },
        replaceChildren(...nodes) { this.children = [...nodes]; },
        addEventListener() {},
        querySelector() { return null; },
        querySelectorAll() { return []; },
        closest() { return null; }
    };
}

function loadP86() {
    const elements = new Map();
    const getEl = (id) => {
        if (!elements.has(id)) elements.set(id, createElement('div'));
        return elements.get(id);
    };

    const windowObj = {
        matchMedia: () => ({ matches: false, addEventListener() {} }),
        addEventListener() {},
        DrillAudio: {
            createSession: () => ({
                speak: () => {},
                stopSpeech: () => {},
                startRecordingSession: () => {},
                stopRecording: () => {},
                playRecording: () => {},
                isBusy: () => false
            }),
            attachAutoStopAudioCue: () => {}
        },
        FluentIcons: {
            svg: () => createElement('svg'),
            speaker: () => createElement('svg'),
            mic: () => createElement('svg'),
            playCircle: () => createElement('svg'),
            stop: () => createElement('svg')
        },
        speechSynthesis: { cancel() {}, getVoices: () => [] }
    };
    windowObj.window = windowObj;

    const documentObj = {
        body: createElement('body'),
        documentElement: { style: {} },
        createElement: (tag) => createElement(tag),
        createElementNS: (_ns, tag) => createElement(tag),
        createTextNode: (text) => ({ nodeType: 3, textContent: String(text ?? ''), children: [] }),
        createDocumentFragment: () => createElement('fragment'),
        getElementById: (id) => getEl(id),
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener() {}
    };

    const sandbox = {
        window: windowObj,
        document: documentObj,
        console,
        setTimeout,
        clearTimeout,
        URL: { createObjectURL: () => 'blob:mock', revokeObjectURL: () => {} },
        Audio: function () { return { play: () => Promise.resolve(), pause() {} }; }
    };
    vm.createContext(sandbox);
    vm.runInContext(rulesSource, sandbox, { filename: 'drill-answer-rules.js' });
    vm.runInContext(jsSource, sandbox, { filename: 'practice8.6.js' });
    return windowObj.__practice86Test;
}

const p86 = loadP86();
assert.ok(p86, 'Expected window.__practice86Test export');

const EXPECTED_DRILLS = [
    {
        id: 'drill1',
        header: 'Practice 8.6 — Drill 1: Quotations of thoughts',
        examples: [
            {
                id: 'p86-ex1',
                leftKanji: 'あしたは、天気がいいです。',
                leftHiragana: 'あしたは、てんきがいいです。',
                modelKanji: 'あしたは、天気がいい、と思います。',
                modelHiragana: 'あしたは、てんきがいい、とおもいます。',
                tts: 'あしたは、天気がいいと、思います。'
            }
        ],
        cards: [
            { id: 'p86-d1-1', leftKanji: 'あさっては、休みです。', leftHiragana: 'あさっては、やすみです。', modelKanji: 'あさっては、休みだと思います。', tts: 'あさっては、休みだと、思います。' },
            { id: 'p86-d1-2', leftKanji: 'あの人は、会社員じゃないです。', leftHiragana: 'あのひとは、かいしゃいんじゃないです。', modelKanji: 'あの人は、会社員じゃないと思います。', tts: 'あの人は、会社員じゃないと、思います。' },
            { id: 'p86-d1-3', leftKanji: 'たけしさんは、りょうりがじょうずです。', leftHiragana: 'たけしさんは、りょうりがじょうずです。', modelKanji: 'たけしさんは、料理が上手だと思います。', tts: 'たけしさんは、料理が上手だと、思います。' },
            { id: 'p86-d1-4', leftKanji: 'けんさんは、うたがへたじゃないです。', leftHiragana: 'けんさんは、うたがへたじゃないです。', modelKanji: 'けんさんは、歌が下手じゃないと思います。', tts: 'けんさんは、歌が下手じゃないと、思います。' },
            { id: 'p86-d1-5', leftKanji: 'このパンは、おいしいです。', leftHiragana: 'このパンは、おいしいです。', modelKanji: 'このパンは、おいしいと思います。', tts: 'このパンは、おいしいと、思います。' },
            { id: 'p86-d1-6', leftKanji: '仕事は、むずかしくないです。', leftHiragana: 'しごとは、むずかしくないです。', modelKanji: '仕事は、難しくないと思います。', tts: '仕事は、難しくないと、思います。' },
            { id: 'p86-d1-7', leftKanji: '今日、あめがふります。', leftHiragana: 'きょう、あめがふります。', modelKanji: '今日、雨が降ると思います。', tts: '今日、雨が降ると、思います。' },
            { id: 'p86-d1-8', leftKanji: '新聞がありません。', leftHiragana: 'しんぶんがありません。', modelKanji: '新聞がないと思います。', tts: '新聞がないと、思います。' }
        ]
    },
    {
        id: 'drill2',
        header: 'Practice 8.6 — Drill 2: Quotations of what is being said',
        examples: [
            {
                id: 'p86-ex2',
                leftKanji: 'メアリーさん、\n「来月、バーベキューをします。」',
                leftHiragana: 'メアリーさん、\n「らいげつ、バーベキューをします。」',
                modelKanji: 'メアリーさんが、来月、\nバーベキューをする、と言っていました。',
                modelHiragana: 'メアリーさんが、らいげつ、\nバーベキューをする、といっていました。',
                tts: 'メアリーさんが、来月、バーベキューをすると、言っていました。'
            }
        ],
        cards: [
            { id: 'p86-d2-1', leftKanji: 'トムさん「アルバイトは、月曜日です。」', leftHiragana: 'トムさん「アルバイトは、げつようびです。」', modelKanji: 'トムさんが、アルバイトは月曜日だと言っていました。', tts: 'トムさんが、アルバイトは月曜日だと、言っていました。' },
            { id: 'p86-d2-2', leftKanji: 'ジョンさん「お父さんは、いしゃじゃないです。」', leftHiragana: 'ジョンさん「おとうさんは、いしゃじゃないです。」', modelKanji: 'ジョンさんが、お父さんは医者じゃないと言っていました。', tts: 'ジョンさんが、お父さんは医者じゃないと、言っていました。' },
            { id: 'p86-d2-3', leftKanji: 'スーさん「今月は、ひまです。」', leftHiragana: 'スーさん「こんげつは、ひまです。」', modelKanji: 'スーさんが、今月は暇だと言っていました。', tts: 'スーさんが、今月は暇だと、言っていました。' },
            { id: 'p86-d2-4', leftKanji: 'なおみさん「おてらは、きれいじゃないです。」', leftHiragana: 'なおみさん「おてらは、きれいじゃないです。」', modelKanji: 'なおみさんが、お寺はきれいじゃないと言っていました。', tts: 'なおみさんが、お寺はきれいじゃないと、言っていました。' },
            { id: 'p86-d2-5', leftKanji: 'ロバートさん「なつは、あついです。」', leftHiragana: 'ロバートさん「なつは、あついです。」', modelKanji: 'ロバートさんが、夏は暑いと言っていました。', tts: 'ロバートさんが、夏は暑いと、言っていました。' },
            { id: 'p86-d2-6', leftKanji: 'ともこさん「クラスは、おもしろくないです。」', leftHiragana: 'ともこさん「クラスは、おもしろくないです。」', modelKanji: 'ともこさんが、クラスは面白くないと言っていました。', tts: 'ともこさんが、クラスは面白くないと、言っていました。' },
            { id: 'p86-d2-7', leftKanji: 'ゆいさん「毎あさ、あさごはんを作ります。」', leftHiragana: 'ゆいさん「まいあさ、あさごはんをつくります。」', modelKanji: 'ゆいさんが、毎朝、朝ご飯を作ると言っていました。', tts: 'ゆいさんが、毎朝、朝ご飯を作ると、言っていました。' },
            { id: 'p86-d2-8', leftKanji: 'みかさん「今、お母さんがいません。」', leftHiragana: 'みかさん「いま、おかあさんがいません。」', modelKanji: 'みかさんが、今、お母さんがいないと言っていました。', tts: 'みかさんが、今、お母さんがいないと、言っていました。' }
        ]
    },
    {
        id: 'drill3',
        header: 'Practice 8.6 — Drill 3: Negative Requests',
        examples: [
            {
                id: 'p86-ex3',
                leftKanji: 'まどをあけてもいいですか。',
                leftHiragana: 'まどをあけてもいいですか。',
                modelKanji: 'いいえ、あけないでください。',
                modelHiragana: 'いいえ、あけないでください。',
                tts: 'いいえ、あけないでください。'
            }
        ],
        cards: [
            { id: 'p86-d3-1', leftKanji: 'よる、せんたくしてもいいですか。', leftHiragana: 'よる、せんたくしてもいいですか。', modelKanji: 'いいえ、洗濯しないでください。', tts: 'いいえ、洗濯しないでください。' },
            { id: 'p86-d3-2', leftKanji: '日曜日にきてもいいですか。', leftHiragana: 'にちようびにきてもいいですか。', modelKanji: 'いいえ、来ないでください。', tts: 'いいえ、来ないでください。' },
            { id: 'p86-d3-3', leftKanji: 'へやでたばこをすってもいいですか。', leftHiragana: 'へやでたばこをすってもいいですか。', modelKanji: 'いいえ、吸わないでください。', tts: 'いいえ、吸わないでください。' },
            { id: 'p86-d3-4', leftKanji: 'ここでまってもいいですか。', leftHiragana: 'ここでまってもいいですか。', modelKanji: 'いいえ、待たないでください。', tts: 'いいえ、待たないでください。' },
            { id: 'p86-d3-5', leftKanji: 'こうえんであそんでもいいですか。', leftHiragana: 'こうえんであそんでもいいですか。', modelKanji: 'いいえ、遊ばないでください。', tts: 'いいえ、遊ばないでください。' },
            { id: 'p86-d3-6', leftKanji: 'ノートにかいてもいいですか。', leftHiragana: 'ノートにかいてもいいですか。', modelKanji: 'いいえ、書かないでください。', tts: 'いいえ、書かないでください。' },
            { id: 'p86-d3-7', leftKanji: '電気をけしてもいいですか。', leftHiragana: 'でんきをけしてもいいですか。', modelKanji: 'いいえ、消さないでください。', tts: 'いいえ、消さないでください。' },
            { id: 'p86-d3-8', leftKanji: 'しゃしんをとってもいいですか。', leftHiragana: 'しゃしんをとってもいいですか。', modelKanji: 'いいえ、撮らないでください。', tts: 'いいえ、撮らないでください。' }
        ]
    }
];

assert.equal(p86.drillConfigs.length, 3, 'Expected 3 drills');
let totalItems = 0;

for (let dIdx = 0; dIdx < EXPECTED_DRILLS.length; dIdx++) {
    const expDrill = EXPECTED_DRILLS[dIdx];
    const actDrill = p86.drillConfigs[dIdx];
    assert.equal(actDrill.id, expDrill.id);
    assert.equal(actDrill.copyHeader, expDrill.header);
    assert.equal(actDrill.examples.length, 1, `${expDrill.id} should have 1 Example`);
    assert.equal(actDrill.cards.length, 8, `${expDrill.id} should have 8 Drill cards`);

    totalItems += actDrill.examples.length + actDrill.cards.length;

    const allExp = [...expDrill.examples, ...expDrill.cards];
    const allAct = [...actDrill.examples, ...actDrill.cards];

    for (let i = 0; i < allExp.length; i++) {
        const e = allExp[i];
        const a = allAct[i];
        assert.equal(a.id, e.id);

        p86.setScriptMode('kanji');
        assert.equal(p86.leftDisplayText(a), e.leftKanji, `${e.id} kanji leftDisplayText`);
        assert.equal(p86.modelDisplayText(a), e.modelKanji, `${e.id} kanji modelDisplayText`);
        assert.equal(p86.ttsText(a), e.tts, `${e.id} ttsText`);
        assert.ok(!p86.modelDisplayText(a).includes('と、'), `${e.id} modelDisplayText must not include と、`);

        p86.setScriptMode('hiragana');
        assert.equal(p86.leftDisplayText(a), e.leftHiragana, `${e.id} hiragana leftDisplayText`);
        if (e.modelHiragana) {
            assert.equal(p86.modelDisplayText(a), e.modelHiragana, `${e.id} hiragana modelDisplayText`);
        }
        assert.ok(!p86.modelDisplayText(a).includes('と、'), `${e.id} hiragana modelDisplayText must not include と、`);
    }
}

assert.equal(totalItems, 27, 'Total items must be 27 (3 Ex + 24 Dr)');

// Ex2 leftDisplayText check
p86.setScriptMode('kanji');
assert.ok(
    p86.leftDisplayText(p86.drillConfigs[1].examples[0]).includes('メアリーさん、\n「来月、バーベキューをします。」'),
    'Drill 2 Ex leftDisplayText must match updated format'
);

// Evaluation tests: Drill 1, Drill 2, Drill 3
const d1_1 = p86.drillConfigs[0].cards[0];
const d1_2 = p86.drillConfigs[0].cards[1];
const d1_7 = p86.drillConfigs[0].cards[6];
const d2_7 = p86.drillConfigs[1].cards[6];
const d3_1 = p86.drillConfigs[2].cards[0];
const d3_2 = p86.drillConfigs[2].cards[1];

assert.equal(p86.evaluateAnswerState('あさっては休みだと思います', d1_1), 'accepted');
assert.equal(p86.evaluateAnswerState('明後日は休みだと思います', d1_1), 'accepted');
assert.equal(p86.evaluateAnswerState('あさっては', d1_1), 'incomplete');
assert.equal(p86.evaluateAnswerState('あさっては休みですと思います', d1_1), 'mismatch');
assert.equal(p86.evaluateAnswerState('', d1_1), 'mismatch');
assert.equal(p86.evaluateAnswerState('   ', d1_1), 'mismatch');

assert.equal(p86.evaluateAnswerState('あの人は会社員じゃないと思います', d1_2), 'accepted');
assert.equal(p86.evaluateAnswerState('あの人は会社員だと思う', d1_2), 'mismatch');

assert.equal(p86.evaluateAnswerState('今日雨が降ると思います', d1_7), 'accepted');
assert.equal(p86.evaluateAnswerState('きょうあめがふるとおもいます', d1_7), 'accepted');

assert.equal(p86.evaluateAnswerState('ゆいさんが毎朝朝ご飯を作ると言っていました', d2_7), 'accepted');
assert.equal(p86.evaluateAnswerState('ゆいさんが毎あさあさごはんをつくるといっていました', d2_7), 'accepted');
assert.equal(p86.evaluateAnswerState('ゆいさんが', d2_7), 'incomplete');
assert.equal(p86.evaluateAnswerState('ゆいさんが毎朝朝ご飯を作ると思います', d2_7), 'mismatch');

// Drill 3 accepts BOTH with いいえ、 and without いいえ、
assert.equal(p86.evaluateAnswerState('いいえ、洗濯しないでください', d3_1), 'accepted');
assert.equal(p86.evaluateAnswerState('洗濯しないでください', d3_1), 'accepted');
assert.equal(p86.evaluateAnswerState('いいえせんたくしないでください', d3_1), 'accepted');
assert.equal(p86.evaluateAnswerState('せんたくしないでください', d3_1), 'accepted');
assert.equal(p86.evaluateAnswerState('いいえ', d3_1), 'incomplete');
assert.equal(p86.evaluateAnswerState('洗濯しないで', d3_1), 'incomplete');
assert.equal(p86.evaluateAnswerState('洗濯してください', d3_1), 'mismatch');
assert.equal(p86.evaluateAnswerState('はい、洗濯してください', d3_1), 'mismatch');
assert.equal(p86.evaluateAnswerState('', d3_1), 'mismatch');

assert.equal(p86.evaluateAnswerState('いいえ、来ないでください', d3_2), 'accepted');
assert.equal(p86.evaluateAnswerState('こないでください', d3_2), 'accepted');

// Copy output verification (excludes Examples, uses Practice 8.6 — Drill N: ... — Formal — YYYY-MM-DD)
p86.saved.set('p86-d1-1', {
    raw: 'あさっては休みだと思います',
    state: 'accepted'
});
p86.saved.set('p86-d3-1', {
    raw: '洗濯しないでください',
    state: 'accepted'
});
const copyD1 = p86.buildCumulativeCopyText86(0);
assert.match(copyD1, /^Practice 8\.6 — Drill 1: Quotations of thoughts — Formal — \d{4}-\d{2}-\d{2}/);
assert.ok(copyD1.includes('1. ✅ あさっては休みだと思います'), 'Copy D1 must include Drill 1 item');
assert.ok(!copyD1.includes('あしたは、天気がいいです。'), 'Copy D1 must exclude Example');

const copyD3 = p86.buildCumulativeCopyText86(2);
assert.ok(copyD3.includes('Practice 8.6 — Drill 3: Negative Requests — Formal — '), 'Copy D3 must include Drill 3 header');
assert.ok(copyD3.includes('1. ✅ 洗濯しないでください'), 'Copy D3 must include Drill 3 item');
assert.ok(!copyD3.includes('まどをあけてもいいですか。'), 'Copy D3 must exclude Example');

// Default Speech Style is formal
assert.equal(p86.getSpeechStyle(), 'formal');

// Informal mode checks across all 27 items
p86.setSpeechStyle('informal');
p86.setScriptMode('kanji');
assert.equal(p86.modelDisplayText(p86.drillConfigs[0].examples[0]), 'あしたは、天気がいい、と思う。');
assert.equal(p86.ttsText(p86.drillConfigs[0].examples[0]), 'あしたは、天気がいいと、思う。');
assert.equal(p86.modelDisplayText(p86.drillConfigs[1].examples[0]), 'メアリーさんが、来月、\nバーベキューをする、と言っていた。');
assert.equal(p86.ttsText(p86.drillConfigs[1].examples[0]), 'メアリーさんが、来月、バーベキューをすると、言っていた。');
assert.equal(p86.leftDisplayText(p86.drillConfigs[2].examples[0]), 'まどをあけてもいいか。');
assert.equal(p86.modelDisplayText(p86.drillConfigs[2].examples[0]), 'いや、あけないで。');
assert.equal(p86.ttsText(p86.drillConfigs[2].examples[0]), 'いや、あけないで。');

p86.setScriptMode('hiragana');
assert.equal(p86.modelDisplayText(p86.drillConfigs[0].examples[0]), 'あしたは、てんきがいい、とおもう。');
assert.equal(p86.modelDisplayText(p86.drillConfigs[1].examples[0]), 'メアリーさんが、らいげつ、\nバーベキューをする、といっていた。');
assert.equal(p86.leftDisplayText(p86.drillConfigs[2].cards[1]), 'にちようびにきてもいいか。');

p86.setScriptMode('kanji');
for (const row of p86.drillConfigs[0].cards) {
    assert.ok(p86.ttsText(row).endsWith('と、思う。'), `${row.id} informal ttsText`);
    assert.ok(p86.modelText(row).endsWith('と思う。'), `${row.id} informal modelText`);
}
for (const row of p86.drillConfigs[1].cards) {
    assert.ok(p86.ttsText(row).endsWith('と、言っていた。'), `${row.id} informal ttsText`);
    assert.ok(p86.modelText(row).endsWith('と言っていた。'), `${row.id} informal modelText`);
}
for (const row of p86.drillConfigs[2].cards) {
    const left = p86.leftDisplayText(row);
    const model = p86.modelText(row);
    assert.ok(left.endsWith('いいか。'), `${row.id} informal left ends with いいか。`);
    assert.ok(model.startsWith('いや、') && model.endsWith('ないで。'), `${row.id} informal model starts with いや、 and ends with ないで。`);
    assert.ok(!model.includes('いいえ') && !model.includes('ください'), `${row.id} informal must not mix Formal forms`);
}

// Informal evaluation
assert.equal(p86.evaluateAnswerState('あさっては休みだと思う', d1_1), 'accepted');
assert.equal(p86.evaluateAnswerState('あさっては休みだと思います', d1_1), 'mismatch');
assert.equal(p86.evaluateAnswerState('ゆいさんが毎朝朝ご飯を作ると言っていた', d2_7), 'accepted');
assert.equal(p86.evaluateAnswerState('ゆいさんが毎朝朝ご飯を作ると言っていました', d2_7), 'mismatch');
assert.equal(p86.evaluateAnswerState('いや、洗濯しないで', d3_1), 'accepted');
assert.equal(p86.evaluateAnswerState('洗濯しないで', d3_1), 'accepted');
assert.equal(p86.evaluateAnswerState('いや', d3_1), 'incomplete');
assert.equal(p86.evaluateAnswerState('洗濯しないでください', d3_1), 'mismatch');
assert.equal(p86.evaluateAnswerState('いいえ、洗濯しないでください', d3_1), 'mismatch');
assert.equal(p86.evaluateAnswerState('いや、来ないで', d3_2), 'accepted');
assert.equal(p86.evaluateAnswerState('こないで', d3_2), 'accepted');

// Copy header in Informal
assert.match(p86.buildCumulativeCopyText86(0), /^Practice 8\.6 — Drill 1: Quotations of thoughts — Informal — \d{4}-\d{2}-\d{2}/);

// Casual mode: Drill 1 (と思うよ), Drill 2 (って言ってたよ), Drill 3 (ううん、〜ないでね。)
p86.setSpeechStyle('casual');
assert.equal(p86.modelDisplayText(p86.drillConfigs[0].examples[0]), 'あしたは、天気がいい、と思うよ。');
assert.equal(p86.ttsText(p86.drillConfigs[0].examples[0]), 'あしたは、天気がいいと思うよ。');
assert.equal(p86.modelDisplayText(p86.drillConfigs[1].examples[0]), 'メアリーさんが、来月、\nバーベキューをするって言ってたよ。');
assert.equal(p86.ttsText(p86.drillConfigs[1].examples[0]), 'メアリーさんが、来月、バーベキューをするって言ってたよ。');
assert.equal(p86.modelDisplayText(p86.drillConfigs[2].examples[0]), 'ううん、あけないでね。');
for (const row of [p86.drillConfigs[0].examples[0], ...p86.drillConfigs[0].cards]) {
    assert.ok(p86.modelText(row).endsWith('と思うよ。'), `${row.id} casual modelText: ${p86.modelText(row)}`);
    const casualPre = p86.modelDisplayText(row).replace(/、?と思うよ。$/, '');
    const casualTtsPre = p86.ttsText(row).replace(/と思うよ。$/, '');
    p86.setSpeechStyle('formal');
    const formalPre = p86.modelDisplayText(row).replace(/、?と思います。$/, '');
    p86.setSpeechStyle('informal');
    const informalPre = p86.modelDisplayText(row).replace(/、?と思う。$/, '');
    p86.setSpeechStyle('casual');
    assert.equal(casualPre, formalPre, `${row.id} Casual pre-quote must match Formal`);
    assert.equal(casualPre, informalPre, `${row.id} Casual pre-quote must match Informal`);
    assert.equal(casualTtsPre.replace(/\n/g, ''), casualPre.replace(/\n/g, ''), `${row.id} Casual TTS pre-quote must match display`);
}
for (const row of [p86.drillConfigs[1].examples[0], ...p86.drillConfigs[1].cards]) {
    assert.ok(p86.modelText(row).endsWith('って言ってたよ。'), `${row.id} casual modelText: ${p86.modelText(row)}`);
    const casualPre = p86.modelDisplayText(row).replace(/って言ってたよ。$/, '');
    const casualTtsPre = p86.ttsText(row).replace(/って言ってたよ。$/, '');
    p86.setSpeechStyle('formal');
    const formalPre = p86.modelDisplayText(row).replace(/、?と言っていました。$/, '');
    p86.setSpeechStyle('informal');
    const informalPre = p86.modelDisplayText(row).replace(/、?と言っていた。$/, '');
    p86.setSpeechStyle('casual');
    assert.equal(casualPre, formalPre, `${row.id} Casual pre-quote must match Formal`);
    assert.equal(casualPre, informalPre, `${row.id} Casual pre-quote must match Informal`);
    assert.equal(casualTtsPre.replace(/\n/g, ''), casualPre.replace(/\n/g, ''), `${row.id} Casual TTS pre-quote must match display`);
}
for (const row of [p86.drillConfigs[2].examples[0], ...p86.drillConfigs[2].cards]) {
    assert.ok(p86.leftDisplayText(row).endsWith('いい？'), `${row.id} casual left ends with いい？`);
    assert.ok(p86.modelText(row).startsWith('ううん、') && p86.modelText(row).endsWith('ないでね。'), `${row.id} casual modelText: ${p86.modelText(row)}`);
}
assert.equal(p86.evaluateAnswerState('あさっては休みだと思うよ', d1_1), 'accepted');
assert.equal(p86.evaluateAnswerState('あさっては休みだと思います', d1_1), 'mismatch');
assert.equal(p86.evaluateAnswerState('ゆいさんが毎朝朝ご飯を作るって言ってたよ', d2_7), 'accepted');
assert.equal(p86.evaluateAnswerState('ううん、洗濯しないでね', d3_1), 'accepted');
assert.equal(p86.evaluateAnswerState('洗濯しないでね', d3_1), 'accepted');
assert.equal(p86.evaluateAnswerState('ううん', d3_1), 'incomplete');
assert.equal(p86.evaluateAnswerState('いや、洗濯しないで', d3_1), 'mismatch');
assert.match(p86.buildCumulativeCopyText86(0), /^Practice 8\.6 — Drill 1: Quotations of thoughts — Casual — \d{4}-\d{2}-\d{2}/);

// Restore Formal
p86.setSpeechStyle('formal');
assert.equal(p86.modelDisplayText(p86.drillConfigs[0].examples[0]), 'あしたは、天気がいい、と思います。');
assert.equal(p86.modelDisplayText(p86.drillConfigs[2].examples[0]), 'いいえ、あけないでください。');

// Stage 1 Tooltips: all 27 rows have tips, reading + single English, no slashes
const allRows86 = p86.drillConfigs.flatMap(d => [...d.examples, ...d.cards]);
assert.equal(allRows86.length, 27);
let tipCount = 0;
for (const row of allRows86) {
    assert.ok(Array.isArray(row.tips) && row.tips.length > 0, `${row.id}: missing tips`);
    for (const [word, gloss] of row.tips) {
        assert.ok(row.left.includes(word), `${row.id}: tip target ${word} not in left`);
        assert.equal(gloss.includes('/'), false, `${row.id}: slash not allowed in ${gloss}`);
        assert.ok(/^[^,]+,\s+[A-Za-z -]+$/.test(gloss), `${row.id}: invalid gloss ${gloss}`);
        tipCount += 1;
    }
}
assert.equal(tipCount, 59);

// Stage 2 Beyond L8 Words: exact 12 unlearned items
const html86 = fs.readFileSync(path.join(ROOT, 'practice8.6.html'), 'utf8');
assert.ok(html86.includes('Beyond L8 Words'));
assert.ok(html86.includes('ことば(12語)'));
const beyond86 = [...html86.matchAll(/<li><code data-beyond-kanji="([^"]+)" data-beyond-hiragana="([^"]+)">[^<]+<\/code>\s*([^<]+)<\/li>/g)];
assert.deepEqual(
    beyond86.map(m => m[1]),
    ['ぬぐ', 'さがす', '出す', 'かつ', 'たのむ', 'とぶ', 'えらぶ', 'よぶ', 'はこぶ', 'つなぐ', 'かせぐ', 'うつ']
);

console.log('practice86-unit.cjs: ALL PASS (27 items Formal+Informal+Casual, 59 tooltips, Beyond 12, L8 kanji/TTS separation, Dr1-3 eval, Copy)');
