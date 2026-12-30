'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const jsSource = fs.readFileSync(path.join(ROOT, 'practice8.5.js'), 'utf8');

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

function loadP85() {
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
        DrillAnswerRules: {
            normalizeHiraganaForDisplay: (s) => s,
            normalizeJapaneseAnswer: (s) => String(s || '')
                .replace(/[\s\u3000、。,.!?！？「」『』()（）・／/]+/g, '')
                .trim()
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

    const anchor = '\n    renderExample();';
    assert.ok(jsSource.includes(anchor), 'Expected renderExample(); anchor in practice8.5.js');
    const instrumented = jsSource.replace(
        anchor,
        `\n    window.__P85_EXPORTS__ = { drillConfigs, drillCards, longText, modelText, displayText, buildExampleRow, appendDrillCueWithVocabTooltip, evaluateAnswerState, buildCumulativeCopyText85, setScriptMode: (m) => { scriptMode = m; }, saved };\n    renderExample();`
    );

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
    vm.runInContext(instrumented, sandbox, { filename: 'practice8.5.js' });
    return windowObj.__P85_EXPORTS__;
}

const p85 = loadP85();

const EXPECTED_ITEMS = [
    // Drill 1: Irregular Verbs (Ex 1 + Dr 6)
    {
        id: 'p85-ex1', drill: 0, kind: 'ex',
        longPos: 'します', longNeg: 'しません', modelPos: 'する', modelNeg: 'しない',
        kanjiLong: 'します／しません', hiraganaLong: 'します／しません',
        kanjiModel: 'する／しない', hiraganaModel: 'する／しない',
        variants: ['する しない']
    },
    {
        id: 'p85-d1-1', drill: 0, kind: 'dr',
        longPos: 'べんきょうします', longNeg: 'べんきょうしません', modelPos: 'べんきょうする', modelNeg: 'べんきょうしない',
        kanjiLong: 'べんきょうします／べんきょうしません', hiraganaLong: 'べんきょうします／べんきょうしません',
        kanjiModel: 'べんきょうする／べんきょうしない', hiraganaModel: 'べんきょうする／べんきょうしない',
        variants: ['勉強する 勉強しない']
    },
    {
        id: 'p85-d1-2', drill: 0, kind: 'dr',
        longPos: 'でんわします', longNeg: 'でんわしません', modelPos: 'でんわする', modelNeg: 'でんわしない',
        kanjiLong: 'でんわします／でんわしません', hiraganaLong: 'でんわします／でんわしません',
        kanjiModel: 'でんわする／でんわしない', hiraganaModel: 'でんわする／でんわしない',
        variants: ['電話する 電話しない']
    },
    {
        id: 'p85-d1-3', drill: 0, kind: 'dr',
        longPos: 'きます', longNeg: 'きません', modelPos: 'くる', modelNeg: 'こない',
        kanjiLong: 'きます／きません', hiraganaLong: 'きます／きません',
        kanjiModel: 'くる／こない', hiraganaModel: 'くる／こない',
        variants: ['来る 来ない']
    },
    {
        id: 'p85-d1-4', drill: 0, kind: 'dr',
        longPos: 'もってきます', longNeg: 'もってきません', modelPos: 'もってくる', modelNeg: 'もってこない',
        kanjiLong: 'もってきます／もってきません', hiraganaLong: 'もってきます／もってきません',
        kanjiModel: 'もってくる／もってこない', hiraganaModel: 'もってくる／もってこない',
        variants: ['持ってくる 持ってこない', '持って来る 持って来ない']
    },
    {
        id: 'p85-d1-5', drill: 0, kind: 'dr',
        longPos: 'つれてきます', longNeg: 'つれてきません', modelPos: 'つれてくる', modelNeg: 'つれてこない',
        kanjiLong: 'つれてきます／つれてきません', hiraganaLong: 'つれてきます／つれてきません',
        kanjiModel: 'つれてくる／つれてこない', hiraganaModel: 'つれてくる／つれてこない',
        variants: ['連れてくる 連れてこない', '連れて来る 連れて来ない']
    },

    // Drill 2: Ichidan-Verbs (Ex 1 + Dr 5)
    {
        id: 'p85-ex2', drill: 1, kind: 'ex',
        longPos: '食べます', longNeg: '食べません', modelPos: '食べる', modelNeg: '食べない',
        kanjiLong: '食べます／食べません', hiraganaLong: 'たべます／たべません',
        kanjiModel: '食べる／食べない', hiraganaModel: 'たべる／たべない',
        variants: ['たべる たべない']
    },
    {
        id: 'p85-d2-1', drill: 1, kind: 'dr',
        longPos: '見ます', longNeg: '見ません', modelPos: '見る', modelNeg: '見ない',
        kanjiLong: '見ます／見ません', hiraganaLong: 'みます／みません',
        kanjiModel: '見る／見ない', hiraganaModel: 'みる／みない',
        variants: ['みる みない']
    },
    {
        id: 'p85-d2-2', drill: 1, kind: 'dr',
        longPos: 'ねます', longNeg: 'ねません', modelPos: 'ねる', modelNeg: 'ねない',
        kanjiLong: 'ねます／ねません', hiraganaLong: 'ねます／ねません',
        kanjiModel: 'ねる／ねない', hiraganaModel: 'ねる／ねない',
        variants: ['寝る 寝ない']
    },
    {
        id: 'p85-d2-3', drill: 1, kind: 'dr',
        longPos: 'おきます', longNeg: 'おきません', modelPos: 'おきる', modelNeg: 'おきない',
        kanjiLong: 'おきます／おきません', hiraganaLong: 'おきます／おきません',
        kanjiModel: 'おきる／おきない', hiraganaModel: 'おきる／おきない',
        variants: ['起きる 起きない']
    },
    {
        id: 'p85-d2-4', drill: 1, kind: 'dr',
        longPos: 'あけます', longNeg: 'あけません', modelPos: 'あける', modelNeg: 'あけない',
        kanjiLong: 'あけます／あけません', hiraganaLong: 'あけます／あけません',
        kanjiModel: 'あける／あけない', hiraganaModel: 'あける／あけない',
        variants: ['開ける 開けない']
    },
    {
        id: 'p85-d2-5', drill: 1, kind: 'dr',
        longPos: 'わすれます', longNeg: 'わすれません', modelPos: 'わすれる', modelNeg: 'わすれない',
        kanjiLong: 'わすれます／わすれません', hiraganaLong: 'わすれます／わすれません',
        kanjiModel: 'わすれる／わすれない', hiraganaModel: 'わすれる／わすれない',
        variants: ['忘れる 忘れない']
    },

    // Drill 3: Godan-Verbs (8 groups: Ex 8 + Dr 42 = 50)
    // 1. く
    {
        id: 'p85-ex3-ku', drill: 2, kind: 'ex', group: 'く',
        longPos: '行きます', longNeg: '行きません', modelPos: '行く', modelNeg: '行かない',
        kanjiLong: '行きます／行きません', hiraganaLong: 'いきます／いきません',
        kanjiModel: '行く／行かない', hiraganaModel: 'いく／いかない',
        variants: ['いく いかない']
    },
    {
        id: 'p85-d3-1', drill: 2, kind: 'dr', group: 'く',
        longPos: '聞きます', longNeg: '聞きません', modelPos: '聞く', modelNeg: '聞かない',
        kanjiLong: '聞きます／聞きません', hiraganaLong: 'ききます／ききません',
        kanjiModel: '聞く／聞かない', hiraganaModel: 'きく／きかない',
        variants: ['きく きかない']
    },
    {
        id: 'p85-d3-2', drill: 2, kind: 'dr', group: 'く',
        longPos: 'かきます', longNeg: 'かきません', modelPos: 'かく', modelNeg: 'かかない',
        kanjiLong: 'かきます／かきません', hiraganaLong: 'かきます／かきません',
        kanjiModel: 'かく／かかない', hiraganaModel: 'かく／かかない',
        variants: ['書く 書かない']
    },
    {
        id: 'p85-d3-3', drill: 2, kind: 'dr', group: 'く',
        longPos: 'はたらきます', longNeg: 'はたらきません', modelPos: 'はたらく', modelNeg: 'はたらかない',
        kanjiLong: 'はたらきます／はたらきません', hiraganaLong: 'はたらきます／はたらきません',
        kanjiModel: 'はたらく／はたらかない', hiraganaModel: 'はたらく／はたらかない',
        variants: ['働く 働かない']
    },
    {
        id: 'p85-d3-4', drill: 2, kind: 'dr', group: 'く',
        longPos: 'はきます', longNeg: 'はきません', modelPos: 'はく', modelNeg: 'はかない',
        kanjiLong: 'はきます／はきません', hiraganaLong: 'はきます／はきません',
        kanjiModel: 'はく／はかない', hiraganaModel: 'はく／はかない',
        variants: ['履く 履かない', '吐く 吐かない']
    },
    {
        id: 'p85-d3-5', drill: 2, kind: 'dr', group: 'く',
        longPos: 'ひきます', longNeg: 'ひきません', modelPos: 'ひく', modelNeg: 'ひかない',
        kanjiLong: 'ひきます／ひきません', hiraganaLong: 'ひきます／ひきません',
        kanjiModel: 'ひく／ひかない', hiraganaModel: 'ひく／ひかない',
        variants: ['弾く 弾かない', '引く 引かない']
    },
    // 2. ぐ
    {
        id: 'p85-ex3-gu', drill: 2, kind: 'ex', group: 'ぐ',
        longPos: 'つなぎます', longNeg: 'つなぎません', modelPos: 'つなぐ', modelNeg: 'つながない',
        kanjiLong: 'つなぎます／つなぎません', hiraganaLong: 'つなぎます／つなぎません',
        kanjiModel: 'つなぐ／つながない', hiraganaModel: 'つなぐ／つながない',
        variants: ['繋ぐ 繋がない']
    },
    {
        id: 'p85-d3-6', drill: 2, kind: 'dr', group: 'ぐ',
        longPos: 'およぎます', longNeg: 'およぎません', modelPos: 'およぐ', modelNeg: 'およがない',
        kanjiLong: 'およぎます／およぎません', hiraganaLong: 'およぎます／およぎません',
        kanjiModel: 'およぐ／およがない', hiraganaModel: 'およぐ／およがない',
        variants: ['泳ぐ 泳がない']
    },
    {
        id: 'p85-d3-7', drill: 2, kind: 'dr', group: 'ぐ',
        longPos: 'いそぎます', longNeg: 'いそぎません', modelPos: 'いそぐ', modelNeg: 'いそがない',
        kanjiLong: 'いそぎます／いそぎません', hiraganaLong: 'いそぎます／いそぎません',
        kanjiModel: 'いそぐ／いそがない', hiraganaModel: 'いそぐ／いそがない',
        variants: ['急ぐ 急がない']
    },
    {
        id: 'p85-d3-8', drill: 2, kind: 'dr', group: 'ぐ',
        longPos: 'ぬぎます', longNeg: 'ぬぎません', modelPos: 'ぬぐ', modelNeg: 'ぬがない',
        kanjiLong: 'ぬぎます／ぬぎません', hiraganaLong: 'ぬぎます／ぬぎません',
        kanjiModel: 'ぬぐ／ぬがない', hiraganaModel: 'ぬぐ／ぬがない',
        variants: ['脱ぐ 脱がない']
    },
    {
        id: 'p85-d3-9', drill: 2, kind: 'dr', group: 'ぐ',
        longPos: 'かせぎます', longNeg: 'かせぎません', modelPos: 'かせぐ', modelNeg: 'かせがない',
        kanjiLong: 'かせぎます／かせぎません', hiraganaLong: 'かせぎます／かせぎません',
        kanjiModel: 'かせぐ／かせがない', hiraganaModel: 'かせぐ／かせがない',
        variants: ['稼ぐ 稼がない']
    },
    {
        id: 'p85-d3-10', drill: 2, kind: 'dr', group: 'ぐ',
        longPos: 'さわぎます', longNeg: 'さわぎません', modelPos: 'さわぐ', modelNeg: 'さわがない',
        kanjiLong: 'さわぎます／さわぎません', hiraganaLong: 'さわぎます／さわぎません',
        kanjiModel: 'さわぐ／さわがない', hiraganaModel: 'さわぐ／さわがない',
        variants: ['騒ぐ 騒がない']
    },
    // 3. す
    {
        id: 'p85-ex3-su', drill: 2, kind: 'ex', group: 'す',
        longPos: 'はなします', longNeg: 'はなしません', modelPos: 'はなす', modelNeg: 'はなさない',
        kanjiLong: 'はなします／はなしません', hiraganaLong: 'はなします／はなしません',
        kanjiModel: 'はなす／はなさない', hiraganaModel: 'はなす／はなさない',
        variants: ['話す 話さない']
    },
    {
        id: 'p85-d3-11', drill: 2, kind: 'dr', group: 'す',
        longPos: 'かえします', longNeg: 'かえしません', modelPos: 'かえす', modelNeg: 'かえさない',
        kanjiLong: 'かえします／かえしません', hiraganaLong: 'かえします／かえしません',
        kanjiModel: 'かえす／かえさない', hiraganaModel: 'かえす／かえさない',
        variants: ['返す 返さない']
    },
    {
        id: 'p85-d3-12', drill: 2, kind: 'dr', group: 'す',
        longPos: 'けします', longNeg: 'けしません', modelPos: 'けす', modelNeg: 'けさない',
        kanjiLong: 'けします／けしません', hiraganaLong: 'けします／けしません',
        kanjiModel: 'けす／けさない', hiraganaModel: 'けす／けさない',
        variants: ['消す 消さない']
    },
    {
        id: 'p85-d3-13', drill: 2, kind: 'dr', group: 'す',
        longPos: 'さがします', longNeg: 'さがしません', modelPos: 'さがす', modelNeg: 'さがさない',
        kanjiLong: 'さがします／さがしません', hiraganaLong: 'さがします／さがしません',
        kanjiModel: 'さがす／さがさない', hiraganaModel: 'さがす／さがさない',
        variants: ['探す 探さない']
    },
    {
        id: 'p85-d3-14', drill: 2, kind: 'dr', group: 'す',
        longPos: '出します', longNeg: '出しません', modelPos: '出す', modelNeg: '出さない',
        kanjiLong: '出します／出しません', hiraganaLong: 'だします／だしません',
        kanjiModel: '出す／出さない', hiraganaModel: 'だす／ださない',
        variants: ['だす ださない']
    },
    {
        id: 'p85-d3-15', drill: 2, kind: 'dr', group: 'す',
        longPos: 'かします', longNeg: 'かしません', modelPos: 'かす', modelNeg: 'かさない',
        kanjiLong: 'かします／かしません', hiraganaLong: 'かします／かしません',
        kanjiModel: 'かす／かさない', hiraganaModel: 'かす／かさない',
        variants: ['貸す 貸さない']
    },
    // 4. つ
    {
        id: 'p85-ex3-tsu', drill: 2, kind: 'ex', group: 'つ',
        longPos: 'うちます', longNeg: 'うちません', modelPos: 'うつ', modelNeg: 'うたない',
        kanjiLong: 'うちます／うちません', hiraganaLong: 'うちます／うちません',
        kanjiModel: 'うつ／うたない', hiraganaModel: 'うつ／うたない',
        variants: ['打つ 打たない']
    },
    {
        id: 'p85-d3-16', drill: 2, kind: 'dr', group: 'つ',
        longPos: 'まちます', longNeg: 'まちません', modelPos: 'まつ', modelNeg: 'またない',
        kanjiLong: 'まちます／まちません', hiraganaLong: 'まちます／まちません',
        kanjiModel: 'まつ／またない', hiraganaModel: 'まつ／またない',
        variants: ['待つ 待たない']
    },
    {
        id: 'p85-d3-17', drill: 2, kind: 'dr', group: 'つ',
        longPos: 'たちます', longNeg: 'たちません', modelPos: 'たつ', modelNeg: 'たたない',
        kanjiLong: 'たちます／たちません', hiraganaLong: 'たちます／たちません',
        kanjiModel: 'たつ／たたない', hiraganaModel: 'たつ／たたない',
        variants: ['立つ 立たない']
    },
    {
        id: 'p85-d3-18', drill: 2, kind: 'dr', group: 'つ',
        longPos: 'もちます', longNeg: 'もちません', modelPos: 'もつ', modelNeg: 'もたない',
        kanjiLong: 'もちます／もちません', hiraganaLong: 'もちます／もちません',
        kanjiModel: 'もつ／もたない', hiraganaModel: 'もつ／もたない',
        variants: ['持つ 持たない']
    },
    {
        id: 'p85-d3-19', drill: 2, kind: 'dr', group: 'つ',
        longPos: 'かちます', longNeg: 'かちません', modelPos: 'かつ', modelNeg: 'かたない',
        kanjiLong: 'かちます／かちません', hiraganaLong: 'かちます／かちません',
        kanjiModel: 'かつ／かたない', hiraganaModel: 'かつ／かたない',
        variants: ['勝つ 勝たない']
    },
    {
        id: 'p85-d3-20', drill: 2, kind: 'dr', group: 'つ',
        longPos: 'そだちます', longNeg: 'そだちません', modelPos: 'そだつ', modelNeg: 'そだたない',
        kanjiLong: 'そだちます／そだちません', hiraganaLong: 'そだちます／そだちません',
        kanjiModel: 'そだつ／そだたない', hiraganaModel: 'そだつ／そだたない',
        variants: ['育つ 育たない']
    },
    // 5. ぬ／む
    {
        id: 'p85-ex3-numu', drill: 2, kind: 'ex', group: 'ぬ／む',
        longPos: 'すみます', longNeg: 'すみません', modelPos: 'すむ', modelNeg: 'すまない',
        kanjiLong: 'すみます／すみません', hiraganaLong: 'すみます／すみません',
        kanjiModel: 'すむ／すまない', hiraganaModel: 'すむ／すまない',
        variants: ['住む 住まない']
    },
    {
        id: 'p85-d3-21', drill: 2, kind: 'dr', group: 'ぬ／む',
        longPos: '読みます', longNeg: '読みません', modelPos: '読む', modelNeg: '読まない',
        kanjiLong: '読みます／読みません', hiraganaLong: 'よみます／よみません',
        kanjiModel: '読む／読まない', hiraganaModel: 'よむ／よまない',
        variants: ['よむ よまない']
    },
    {
        id: 'p85-d3-22', drill: 2, kind: 'dr', group: 'ぬ／む',
        longPos: '飲みます', longNeg: '飲みません', modelPos: '飲む', modelNeg: '飲まない',
        kanjiLong: '飲みます／飲みません', hiraganaLong: 'のみます／のみません',
        kanjiModel: '飲む／飲まない', hiraganaModel: 'のむ／のまない',
        variants: ['のむ のまない']
    },
    {
        id: 'p85-d3-23', drill: 2, kind: 'dr', group: 'ぬ／む',
        longPos: '休みます', longNeg: '休みません', modelPos: '休む', modelNeg: '休まない',
        kanjiLong: '休みます／休みません', hiraganaLong: 'やすみます／やすみません',
        kanjiModel: '休む／休まない', hiraganaModel: 'やすむ／やすまない',
        variants: ['やすむ やすまない']
    },
    {
        id: 'p85-d3-24', drill: 2, kind: 'dr', group: 'ぬ／む',
        longPos: 'たのみます', longNeg: 'たのみません', modelPos: 'たのむ', modelNeg: 'たのまない',
        kanjiLong: 'たのみます／たのみません', hiraganaLong: 'たのみます／たのみません',
        kanjiModel: 'たのむ／たのまない', hiraganaModel: 'たのむ／たのまない',
        variants: ['頼む 頼まない']
    },
    {
        id: 'p85-d3-25', drill: 2, kind: 'dr', group: 'ぬ／む',
        longPos: 'しにます', longNeg: 'しにません', modelPos: 'しぬ', modelNeg: 'しなない',
        kanjiLong: 'しにます／しにません', hiraganaLong: 'しにます／しにません',
        kanjiModel: 'しぬ／しなない', hiraganaModel: 'しぬ／しなない',
        variants: ['死ぬ 死なない']
    },
    // 6. ぶ
    {
        id: 'p85-ex3-bu', drill: 2, kind: 'ex', group: 'ぶ',
        longPos: 'よろこびます', longNeg: 'よろこびません', modelPos: 'よろこぶ', modelNeg: 'よろこばない',
        kanjiLong: 'よろこびます／よろこびません', hiraganaLong: 'よろこびます／よろこびません',
        kanjiModel: 'よろこぶ／よろこばない', hiraganaModel: 'よろこぶ／よろこばない',
        variants: ['喜ぶ 喜ばない']
    },
    {
        id: 'p85-d3-26', drill: 2, kind: 'dr', group: 'ぶ',
        longPos: 'あそびます', longNeg: 'あそびません', modelPos: 'あそぶ', modelNeg: 'あそばない',
        kanjiLong: 'あそびます／あそびません', hiraganaLong: 'あそびます／あそびません',
        kanjiModel: 'あそぶ／あそばない', hiraganaModel: 'あそぶ／あそばない',
        variants: ['遊ぶ 遊ばない']
    },
    {
        id: 'p85-d3-27', drill: 2, kind: 'dr', group: 'ぶ',
        longPos: 'とびます', longNeg: 'とびません', modelPos: 'とぶ', modelNeg: 'とばない',
        kanjiLong: 'とびます／とびません', hiraganaLong: 'とびます／とびません',
        kanjiModel: 'とぶ／とばない', hiraganaModel: 'とぶ／とばない',
        variants: ['飛ぶ 飛ばない']
    },
    {
        id: 'p85-d3-28', drill: 2, kind: 'dr', group: 'ぶ',
        longPos: 'えらびます', longNeg: 'えらびません', modelPos: 'えらぶ', modelNeg: 'えらばない',
        kanjiLong: 'えらびます／えらびません', hiraganaLong: 'えらびます／えらびません',
        kanjiModel: 'えらぶ／えらばない', hiraganaModel: 'えらぶ／えらばない',
        variants: ['選ぶ 選ばない']
    },
    {
        id: 'p85-d3-29', drill: 2, kind: 'dr', group: 'ぶ',
        longPos: 'よびます', longNeg: 'よびません', modelPos: 'よぶ', modelNeg: 'よばない',
        kanjiLong: 'よびます／よびません', hiraganaLong: 'よびます／よびません',
        kanjiModel: 'よぶ／よばない', hiraganaModel: 'よぶ／よばない',
        variants: ['呼ぶ 呼ばない']
    },
    {
        id: 'p85-d3-30', drill: 2, kind: 'dr', group: 'ぶ',
        longPos: 'はこびます', longNeg: 'はこびません', modelPos: 'はこぶ', modelNeg: 'はこばない',
        kanjiLong: 'はこびます／はこびません', hiraganaLong: 'はこびます／はこびません',
        kanjiModel: 'はこぶ／はこばない', hiraganaModel: 'はこぶ／はこばない',
        variants: ['運ぶ 運ばない']
    },
    // 7. る
    {
        id: 'p85-ex3-ru', drill: 2, kind: 'ex', group: 'る',
        longPos: '帰ります', longNeg: '帰りません', modelPos: '帰る', modelNeg: '帰らない',
        kanjiLong: '帰ります／帰りません', hiraganaLong: 'かえります／かえりません',
        kanjiModel: '帰る／帰らない', hiraganaModel: 'かえる／かえらない',
        variants: ['かえる かえらない']
    },
    {
        id: 'p85-d3-31', drill: 2, kind: 'dr', group: 'る',
        longPos: 'とります', longNeg: 'とりません', modelPos: 'とる', modelNeg: 'とらない',
        kanjiLong: 'とります／とりません', hiraganaLong: 'とります／とりません',
        kanjiModel: 'とる／とらない', hiraganaModel: 'とる／とらない',
        variants: ['撮る 撮らない', '取る 取らない']
    },
    {
        id: 'p85-d3-32', drill: 2, kind: 'dr', group: 'る',
        longPos: 'わかります', longNeg: 'わかりません', modelPos: 'わかる', modelNeg: 'わからない',
        kanjiLong: 'わかります／わかりません', hiraganaLong: 'わかります／わかりません',
        kanjiModel: 'わかる／わからない', hiraganaModel: 'わかる／わからない',
        variants: ['分かる 分からない']
    },
    {
        id: 'p85-d3-33', drill: 2, kind: 'dr', group: 'る',
        longPos: 'のります', longNeg: 'のりません', modelPos: 'のる', modelNeg: 'のらない',
        kanjiLong: 'のります／のりません', hiraganaLong: 'のります／のりません',
        kanjiModel: 'のる／のらない', hiraganaModel: 'のる／のらない',
        variants: ['乗る 乗らない']
    },
    {
        id: 'p85-d3-34', drill: 2, kind: 'dr', group: 'る',
        longPos: 'しります', longNeg: 'しりません', modelPos: 'しる', modelNeg: 'しらない',
        kanjiLong: 'しります／しりません', hiraganaLong: 'しります／しりません',
        kanjiModel: 'しる／しらない', hiraganaModel: 'しる／しらない',
        variants: ['知る 知らない']
    },
    {
        id: 'p85-d3-35', drill: 2, kind: 'dr', group: 'る',
        longPos: 'すわります', longNeg: 'すわりません', modelPos: 'すわる', modelNeg: 'すわらない',
        kanjiLong: 'すわります／すわりません', hiraganaLong: 'すわります／すわりません',
        kanjiModel: 'すわる／すわらない', hiraganaModel: 'すわる／すわらない',
        variants: ['座る 座らない']
    },
    {
        id: 'p85-d3-36', drill: 2, kind: 'dr', group: 'る',
        longPos: 'あります', longNeg: 'ありません', modelPos: 'ある', modelNeg: 'ない',
        kanjiLong: 'あります／ありません', hiraganaLong: 'あります／ありません',
        kanjiModel: 'ある／ない', hiraganaModel: 'ある／ない',
        variants: ['有る 無い']
    },
    // 8. う
    {
        id: 'p85-ex3-u', drill: 2, kind: 'ex', group: 'う',
        longPos: 'あらいます', longNeg: 'あらいません', modelPos: 'あらう', modelNeg: 'あらわない',
        kanjiLong: 'あらいます／あらいません', hiraganaLong: 'あらいます／あらいません',
        kanjiModel: 'あらう／あらわない', hiraganaModel: 'あらう／あらわない',
        variants: ['洗う 洗わない']
    },
    {
        id: 'p85-d3-37', drill: 2, kind: 'dr', group: 'う',
        longPos: 'かいます', longNeg: 'かいません', modelPos: 'かう', modelNeg: 'かわない',
        kanjiLong: 'かいます／かいません', hiraganaLong: 'かいます／かいません',
        kanjiModel: 'かう／かわない', hiraganaModel: 'かう／かわない',
        variants: ['買う 買わない']
    },
    {
        id: 'p85-d3-38', drill: 2, kind: 'dr', group: 'う',
        longPos: '会います', longNeg: '会いません', modelPos: '会う', modelNeg: '会わない',
        kanjiLong: '会います／会いません', hiraganaLong: 'あいます／あいません',
        kanjiModel: '会う／会わない', hiraganaModel: 'あう／あわない',
        variants: ['あう あわない']
    },
    {
        id: 'p85-d3-39', drill: 2, kind: 'dr', group: 'う',
        longPos: '(たばこを)すいます', longNeg: 'すいません', modelPos: 'すう', modelNeg: 'すわない',
        kanjiLong: '(たばこを)すいます／すいません', hiraganaLong: '(たばこを)すいます／すいません',
        kanjiModel: 'すう／すわない', hiraganaModel: 'すう／すわない',
        variants: []
    },
    {
        id: 'p85-d3-40', drill: 2, kind: 'dr', group: 'う',
        longPos: 'つかいます', longNeg: 'つかいません', modelPos: 'つかう', modelNeg: 'つかわない',
        kanjiLong: 'つかいます／つかいません', hiraganaLong: 'つかいます／つかいません',
        kanjiModel: 'つかう／つかわない', hiraganaModel: 'つかう／つかわない',
        variants: ['使う 使わない']
    },
    {
        id: 'p85-d3-41', drill: 2, kind: 'dr', group: 'う',
        longPos: 'てつだいます', longNeg: 'てつだいません', modelPos: 'てつだう', modelNeg: 'てつだわない',
        kanjiLong: 'てつだいます／てつだいません', hiraganaLong: 'てつだいます／てつだいません',
        kanjiModel: 'てつだう／てつだわない', hiraganaModel: 'てつだう／てつだわない',
        variants: ['手伝う 手伝わない']
    }
];

assert.equal(EXPECTED_ITEMS.length, 61, 'Hardcoded expected table must contain all 61 items (10 Ex + 51 Dr)');
assert.equal(p85.drillConfigs.length, 3, 'Expected 3 drills');
assert.equal(p85.drillConfigs[0].examples.length, 1, 'Drill 1 should have 1 Example');
assert.equal(p85.drillConfigs[0].cards.length, 5, 'Drill 1 should have 5 Drill items');
assert.equal(p85.drillConfigs[1].examples.length, 1, 'Drill 2 should have 1 Example');
assert.equal(p85.drillConfigs[1].cards.length, 5, 'Drill 2 should have 5 Drill items');
assert.deepEqual(
    Array.from(p85.drillConfigs[2].groups, (g) => g.group),
    ['く', 'ぐ', 'す', 'つ', 'ぬ／む', 'ぶ', 'る', 'う'],
    'Drill 3 groups must follow く,ぐ,す,つ,ぬ／む,ぶ,る,う order'
);
assert.equal(p85.drillConfigs[2].groups.filter((g) => g.example).length, 8, 'Drill 3 must have 8 Examples');
assert.equal(p85.drillCards(p85.drillConfigs[2]).length, 41, 'Drill 3 should have 41 Drill items');

const actualRows = p85.drillConfigs.flatMap((d) =>
    d.groups ? d.groups.flatMap((g) => (g.example ? [g.example, ...g.cards] : [...g.cards])) : [...d.examples, ...d.cards]
);
assert.equal(actualRows.length, EXPECTED_ITEMS.length, 'Total items in drillConfigs must be 61');

const actualById = new Map(actualRows.map((r) => [r.id, r]));
assert.equal(actualById.size, EXPECTED_ITEMS.length, 'All item IDs must be unique');
assert.ok(!actualRows.some((r) => r.aff === 'もっていく'), 'もっていく must be removed from Drill 3');

for (const exp of EXPECTED_ITEMS) {
    const row = actualById.get(exp.id);
    assert.ok(row, `Missing row ${exp.id}`);
    assert.equal(p85.longText(row), `${exp.longPos}／${exp.longNeg}`, `longText mismatch for ${exp.id}`);
    assert.equal(p85.modelText(row), `${exp.modelPos}／${exp.modelNeg}`, `modelText mismatch for ${exp.id}`);

    p85.setScriptMode('with-kanji');
    assert.equal(p85.displayText(p85.longText(row)), exp.kanjiLong, `with-kanji long mismatch for ${exp.id}`);
    assert.equal(p85.displayText(p85.modelText(row)), exp.kanjiModel, `with-kanji model mismatch for ${exp.id}`);

    p85.setScriptMode('hiragana');
    assert.equal(p85.displayText(p85.longText(row)), exp.hiraganaLong, `hiragana long mismatch for ${exp.id}`);
    assert.equal(p85.displayText(p85.modelText(row)), exp.hiraganaModel, `hiragana model mismatch for ${exp.id}`);

    // Accepted: exact pair & space-separated pair
    assert.equal(p85.evaluateAnswerState(`${exp.modelPos}／${exp.modelNeg}`, row), 'accepted', `Exact pair should be accepted for ${exp.id}`);
    assert.equal(p85.evaluateAnswerState(`${exp.modelPos} ${exp.modelNeg}`, row), 'accepted', `Spaced pair should be accepted for ${exp.id}`);
    for (const v of exp.variants) {
        assert.equal(p85.evaluateAnswerState(v, row), 'accepted', `Variant "${v}" should be accepted for ${exp.id}`);
    }

    // Incomplete: single-half / prefix
    assert.equal(p85.evaluateAnswerState(exp.modelPos, row), 'incomplete', `Single positive half should be incomplete for ${exp.id}`);

    // Empty / whitespace: must NOT be incomplete
    assert.notEqual(p85.evaluateAnswerState('', row), 'incomplete', `Empty STT must not be incomplete for ${exp.id}`);
    assert.notEqual(p85.evaluateAnswerState('   ', row), 'incomplete', `Whitespace STT must not be incomplete for ${exp.id}`);

    // Mismatch: reversed order, long form, repeated positive, trailing particle, response word
    assert.equal(p85.evaluateAnswerState(`${exp.modelNeg} ${exp.modelPos}`, row), 'mismatch', `Reversed order should be mismatch for ${exp.id}`);
    assert.equal(p85.evaluateAnswerState(`${exp.longPos} ${exp.longNeg}`, row), 'mismatch', `Long form should be mismatch for ${exp.id}`);
    assert.equal(p85.evaluateAnswerState(`${exp.modelPos} ${exp.modelPos}`, row), 'mismatch', `Repeated positive should be mismatch for ${exp.id}`);
    assert.equal(p85.evaluateAnswerState(`${exp.modelPos} ${exp.modelNeg}よ`, row), 'mismatch', `Trailing particle should be mismatch for ${exp.id}`);
    assert.equal(p85.evaluateAnswerState(`うん ${exp.modelPos} ${exp.modelNeg}`, row), 'mismatch', `Leading response word should be mismatch for ${exp.id}`);
}

// Ex2 & Ex3 ending highlight unit checks
function collectByClass(node, targetClass) {
    const hits = [];
    if (!node) return hits;
    if (typeof node.className === 'string' && node.className.split(/\s+/).includes(targetClass)) {
        hits.push(node.textContent);
    }
    if (Array.isArray(node.children)) {
        for (const child of node.children) hits.push(...collectByClass(child, targetClass));
    }
    return hits;
}
function collectText(node) {
    if (!node) return '';
    if (typeof node.className === 'string' && node.className.split(/\s+/).includes('tooltip-tip')) return '';
    if (Array.isArray(node.children) && node.children.length > 0) {
        return node.children.map(collectText).join('');
    }
    return String(node.textContent || '');
}
for (const mode of ['with-kanji', 'hiragana']) {
    p85.setScriptMode(mode);
    const ex2Row = p85.buildExampleRow(actualById.get('p85-ex2'));
    assert.deepEqual(collectByClass(ex2Row, 'p51-na-highlight'), ['ます', 'ません', 'る', 'ない'], `Ex2 highlights mismatch in ${mode}`);
    assert.deepEqual(collectByClass(ex2Row, 'p85-ending-highlight'), [], `Ex2 must not use p85-ending-highlight in ${mode}`);
    const expectedEx2 = mode === 'with-kanji' ? '食べます／食べません🔊食べる／食べない' : 'たべます／たべません🔊たべる／たべない';
    assert.equal(collectText(ex2Row), expectedEx2, `Ex2 combined text mismatch in ${mode}`);

    const ex3Row = p85.buildExampleRow(actualById.get('p85-ex3-ku'));
    assert.deepEqual(collectByClass(ex3Row, 'p51-na-highlight'), ['きki', 'くku', 'かka'], `Ex3 highlights mismatch in ${mode}`);
    assert.deepEqual(collectByClass(ex3Row, 'p85-ending-highlight'), [], `Ex3 must not use p85-ending-highlight in ${mode}`);
    const expectedEx3 = mode === 'with-kanji' ? '行きkiます／行きません🔊行くku／行かkaない' : 'いきkiます／いきません🔊いくku／いかkaない';
    assert.equal(collectText(ex3Row), expectedEx3, `Ex3 combined text mismatch in ${mode}`);

    const ex1Row = p85.buildExampleRow(actualById.get('p85-ex1'));
    assert.deepEqual(collectByClass(ex1Row, 'p51-na-highlight'), [], `Ex1 must have no p51-na-highlight in ${mode}`);

    const expectedGodanExamples = [
        ['p85-ex3-gu', ['ぎgi', 'ぐgu', 'がga'], [], 'つなぎgiます／つなぎません🔊つなぐgu／つながgaない', 'つなぎgiます／つなぎません🔊つなぐgu／つながgaない'],
        ['p85-ex3-su', ['しshi', 'すsu', 'さsa'], [], 'はなしshiます／はなしません🔊はなすsu／はなさsaない', 'はなしshiます／はなしません🔊はなすsu／はなさsaない'],
        ['p85-ex3-tsu', ['ちchi', 'つtsu', 'たta'], [], 'うちchiます／うちません🔊うつtsu／うたtaない', 'うちchiます／うちません🔊うつtsu／うたtaない'],
        ['p85-ex3-numu', ['みmi', 'むmu', 'まma'], [], 'すみmiます／すみません🔊すむmu／すまmaない', 'すみmiます／すみません🔊すむmu／すまmaない'],
        ['p85-ex3-bu', ['びbi', 'ぶbu', 'ばba'], [], 'よろこびbiます／よろこびません🔊よろこぶbu／よろこばbaない', 'よろこびbiます／よろこびません🔊よろこぶbu／よろこばbaない'],
        ['p85-ex3-ru', ['りri', 'るru', 'らra'], [], '帰りriます／帰りません🔊帰るru／帰らraない', 'かえりriます／かえりません🔊かえるru／かえらraない'],
        ['p85-ex3-u', ['いi', 'うu'], ['わwa'], 'あらいiます／あらいません🔊あらうu／あらわwaない', 'あらいiます／あらいません🔊あらうu／あらわwaない']
    ];
    for (const [id, expectedHighlights, expectedNegHighlights, kanjiText, hiraText] of expectedGodanExamples) {
        const row = p85.buildExampleRow(actualById.get(id));
        assert.deepEqual(collectByClass(row, 'p51-na-highlight'), expectedHighlights, `${id} highlights mismatch in ${mode}`);
        assert.deepEqual(collectByClass(row, 'p85-negative-highlight'), expectedNegHighlights, `${id} negative highlights mismatch in ${mode}`);
        assert.deepEqual(collectByClass(row, 'p85-ending-highlight'), [], `${id} must not use p85-ending-highlight in ${mode}`);
        assert.equal(collectText(row), mode === 'with-kanji' ? kanjiText : hiraText, `${id} combined text mismatch in ${mode}`);
    }
}

// Requested Vocab Tooltip checks: only the first polite-form cue is annotated.
function findByClass(node, targetClass) {
    if (!node) return null;
    if (typeof node.className === 'string' && node.className.split(/\s+/).includes(targetClass)) return node;
    if (Array.isArray(node.children)) {
        for (const child of node.children) {
            const hit = findByClass(child, targetClass);
            if (hit) return hit;
        }
    }
    return null;
}
const expectedTooltips = [
    ['p85-d2-1', '見ます', 'mimasu, see／watch'],
    ['p85-d3-1', '聞きます', 'kikimasu, listen／ask'],
    ['p85-d3-5', 'ひきます', 'hikimasu, pull'],
    ['p85-d3-10', 'さわぎます', 'sawagimasu, make noise'],
    ['p85-d3-11', 'かえします', 'kaeshimasu, return something'],
    ['p85-d3-14', '出します', 'dashimasu, take out'],
    ['p85-d3-16', 'まちます', 'machimasu, wait'],
    ['p85-d3-21', '読みます', 'yomimasu, read'],
    ['p85-d3-36', 'あります', 'arimasu, exist'],
    ['p85-d3-39', '(たばこを)すいます', '(tabako o) suimasu, smoke']
];
for (const mode of ['with-kanji', 'hiragana']) {
    p85.setScriptMode(mode);
    for (const [id, targetText, gloss] of expectedTooltips) {
        const cue = createElement('span');
        p85.appendDrillCueWithVocabTooltip(cue, actualById.get(id));
        const host = findByClass(cue, 'tooltip-wrap');
        assert.ok(host, `${id} must have a Vocab Tooltip in ${mode}`);
        const target = findByClass(host, 'target-word');
        const tip = findByClass(host, 'tooltip-tip');
        assert.equal(target.textContent, p85.displayText(actualById.get(id).longAff), `${id} tooltip target mismatch in ${mode}`);
        assert.equal(tip.textContent, gloss, `${id} tooltip gloss mismatch in ${mode}`);
        assert.equal(host.attributes['aria-describedby'], tip.id, `${id} tooltip ARIA linkage mismatch in ${mode}`);
        assert.equal(cue.children.filter(child => child.className === 'tooltip-wrap').length, 1, `${id} must annotate only one cue part in ${mode}`);
    }
    for (const row of actualById.values()) {
        const isEx = row.id.startsWith('p85-ex');
        if (isEx) {
            const exRow = p85.buildExampleRow(row);
            const cueEl = findByClass(exRow, 'p81-example-cue');
            const modelEl = findByClass(exRow, 'p00-model-text');
            const host = findByClass(cueEl, 'tooltip-wrap');
            assert.ok(host, `${row.id} example cue must have a Vocab Tooltip in ${mode}`);
            const tip = findByClass(host, 'tooltip-tip');
            assert.ok(tip && /^.+,\s+.+$/.test(tip.textContent), `${row.id} tooltip must include romaji and meaning in ${mode}`);
            assert.equal(cueEl.children.filter(child => child.className === 'tooltip-wrap').length, 1, `${row.id} must annotate only longAff in ${mode}`);
            assert.equal(findByClass(modelEl, 'tooltip-wrap'), null, `${row.id} model must not have tooltip in ${mode}`);
        } else {
            const cue = createElement('span');
            p85.appendDrillCueWithVocabTooltip(cue, row);
            const host = findByClass(cue, 'tooltip-wrap');
            assert.ok(host, `${row.id} drill cue must have a Vocab Tooltip in ${mode}`);
            const tip = findByClass(host, 'tooltip-tip');
            assert.ok(tip && /^.+,\s+.+$/.test(tip.textContent), `${row.id} tooltip must include romaji and meaning in ${mode}`);
            assert.equal(cue.children.filter(child => child.className === 'tooltip-wrap').length, 1, `${row.id} must annotate only longAff in ${mode}`);
        }
    }
}

// Cumulative Copy check (excludes all Examples, includes Drill 1, Drill 2 Ichidan-Verbs, Drill 3 Godan-Verbs)
p85.saved.clear();
p85.saved.set('p85-ex1', { raw: 'する しない', state: 'accepted' });
p85.saved.set('p85-d1-1', { raw: 'べんきょうする べんきょうしない', state: 'accepted' });
p85.saved.set('p85-d2-1', { raw: '見る', state: 'incomplete' });
p85.saved.set('p85-d3-1', { raw: '聞く 聞かない', state: 'accepted' });
p85.saved.set('p85-ex3-gu', { raw: 'つなぐ つながない', state: 'accepted' });
p85.saved.set('p85-ex3-u', { raw: 'あらう あらわない', state: 'accepted' });
p85.saved.set('p85-d3-41', { raw: 'てつだう てつだわない', state: 'accepted' });

const copyText = p85.buildCumulativeCopyText85(2);
assert.ok(copyText.includes('Drill 1: Irregular Verbs — Polite to Informal'), 'Copy must include Drill 1 header');
assert.ok(copyText.includes('Drill 2: Ichidan-Verbs — Polite to Informal'), 'Copy must include Drill 2 Ichidan-Verbs header');
assert.ok(copyText.includes('Drill 3: Godan-Verbs — Polite to Informal'), 'Copy must include Drill 3 Godan-Verbs header');
assert.ok(copyText.includes('1. ✅ べんきょうする べんきょうしない'), 'Copy must include Drill 1-1');
assert.ok(copyText.includes('1. 👣 見る'), 'Copy must include Drill 2-1 incomplete');
assert.ok(copyText.includes('1. ✅ 聞く 聞かない'), 'Copy must include Drill 3-1');
assert.ok(copyText.includes('41. ✅ てつだう てつだわない'), 'Copy must include Drill 3-41 numbered 41.');
assert.ok(!copyText.includes('する しない'), 'Copy must exclude Drill 1 Example');
assert.ok(!copyText.includes('つなぐ つながない'), 'Copy must exclude Drill 3 ぐ Example');
assert.ok(!copyText.includes('あらう あらわない'), 'Copy must exclude Drill 3 う Example');

console.log(`PASS: practice85-stage1-unit verified all ${EXPECTED_ITEMS.length} items (10 Ex + 51 Dr), Ex2 highlights, Drill 3 order, L8 kanji/hiragana, evaluation states, and Copy output.`);
