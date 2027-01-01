'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const rulesSource = fs.readFileSync(path.join(ROOT, 'drill-answer-rules.js'), 'utf8');
const jsSource = fs.readFileSync(path.join(ROOT, 'practice9.1.js'), 'utf8');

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

function loadP91() {
    const elements = new Map();
    const getEl = id => {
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
        createElement: tag => createElement(tag),
        createElementNS: (_ns, tag) => createElement(tag),
        createTextNode: text => ({ nodeType: 3, textContent: String(text ?? ''), children: [] }),
        createDocumentFragment: () => createElement('fragment'),
        getElementById: id => getEl(id),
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
    vm.runInContext(jsSource, sandbox, { filename: 'practice9.1.js' });
    return windowObj.__practice91Test;
}

const p91 = loadP91();
assert.ok(p91, 'Expected window.__practice91Test export');

// Default modes
assert.equal(p91.getSpeechStyle(), 'casual');
assert.equal(p91.getScriptMode(), 'kanji');

// Structure: 3 drills, each Ex (3 rows) + 7 cards (3 rows each) = 24 items, 72 rows
assert.equal(p91.drillConfigs.length, 3);
let itemCount = 0;
let rowCount = 0;
for (const drill of p91.drillConfigs) {
    assert.equal(drill.examples.length, 3, `${drill.id} must have 3 example rows (Q/Y/N)`);
    assert.equal(drill.cards.length, 7, `${drill.id} must have 7 drill cards`);
    itemCount += 1 + drill.cards.length;
    rowCount += drill.examples.length;
    for (const card of drill.cards) {
        assert.equal(card.length, 3, `${drill.id} card must have 3 rows (Q/Y/N)`);
        assert.equal(card[0].role, 'Q');
        assert.equal(card[1].role, 'Y');
        assert.equal(card[2].role, 'N');
        rowCount += card.length;
    }
}
assert.equal(itemCount, 24, 'Total items must be 24');
assert.equal(rowCount, 72, 'Total rows must be 72');

// No internal spaces in そのかばん / その人 and L9 kanji control
const d1_1 = p91.drillConfigs[0].cards[0];
const d3_1 = p91.drillConfigs[2].cards[0]; // 天気 / いい
const d3_3 = p91.drillConfigs[2].cards[2]; // そのかばん / くろい
const d3_6 = p91.drillConfigs[2].cards[5]; // 一人 / さびしい
const d3_7 = p91.drillConfigs[2].cards[6]; // その人 / かっこいい

assert.equal(p91.displayText(d1_1[0].casual), '先しゅう、くもりだった？');
assert.equal(p91.displayText(d3_3[0].casual), 'そのかばん、くろかった？');
assert.ok(!p91.displayText(d3_3[0].long).includes('その かばん'), 'Must not contain internal space in そのかばん');
assert.equal(p91.displayText(d3_6[0].casual), '一人、さびしかった？');
assert.equal(p91.displayText(d3_7[0].casual), 'その人、かっこよかった？');
assert.ok(!p91.displayText(d3_7[0].long).includes('その 人'), 'Must not contain internal space in その人');

p91.setScriptMode('hiragana');
assert.equal(p91.displayText(d1_1[0].casual), 'せんしゅう、くもりだった？');
assert.equal(p91.displayText(d3_6[0].casual), 'ひとり、さびしかった？');
assert.equal(p91.displayText(d3_7[0].casual), 'そのひと、かっこよかった？');
p91.setScriptMode('kanji');

// Irregular past adjectives (いい -> よかった/よくなかった, かっこいい -> かっこよかった/かっこよくなかった)
assert.equal(d3_1[1].casual, 'うん、よかったよ。');
assert.equal(d3_1[2].casual, 'ううん、よくなかったよ。');
assert.equal(d3_1[1].informal, 'よかった。');
assert.equal(d3_1[2].informal, 'よくなかった。');

assert.equal(d3_7[1].casual, 'うん、かっこよかったよ。');
assert.equal(d3_7[2].casual, 'ううん、かっこよくなかったよ。');
assert.equal(d3_7[1].informal, 'かっこよかった。');
assert.equal(d3_7[2].informal, 'かっこよくなかった。');

// All 24 items (Examples + Drill cards): Casual Q has no か/よ and ends with ？; Casual Y/N end with よ。 without duplicate よ; modelFor matches
for (const drill of p91.drillConfigs) {
    for (const row of [...drill.examples, ...drill.cards.flat()]) {
        if (row.role === 'Q') {
            assert.ok(row.casual.endsWith('？'), `${row.id} Casual Q must end with ？`);
            assert.ok(!/(?:か|よ)？$/u.test(row.casual), `${row.id} Casual Q must not end with か？ or よ？`);
        } else {
            assert.ok(row.casual.endsWith('よ。'), `${row.id} Casual reply must end with よ。`);
            assert.ok(!row.casual.endsWith('よよ。'), `${row.id} Casual reply must not duplicate よ`);
            assert.ok(!row.informal.endsWith('よ。'), `${row.id} Informal reply must not add よ`);
        }
        assert.equal(p91.modelFor(row, 'casual'), row.casual);
    }
}

// Casual evaluation: no か in Q, keep だった in Y/N, accept none / よ / ね / よね
const ex1Q = p91.drillConfigs[0].examples[0];
const ex1Y = p91.drillConfigs[0].examples[1];
const ex1N = p91.drillConfigs[0].examples[2];

assert.equal(p91.evaluateAnswerState('きのう、ゆきだった', ex1Q, 'casual'), 'accepted');
assert.equal(p91.evaluateAnswerState('きのうはゆきだった', ex1Q, 'casual'), 'accepted');
assert.equal(p91.evaluateAnswerState('きのう、ゆきだったか', ex1Q, 'casual'), 'mismatch');

assert.equal(p91.evaluateAnswerState('うん、ゆきだった', ex1Y, 'casual'), 'accepted');
assert.equal(p91.evaluateAnswerState('うん、ゆきだったよ', ex1Y, 'casual'), 'accepted');
assert.equal(p91.evaluateAnswerState('うん、ゆきだったね', ex1Y, 'casual'), 'accepted');
assert.equal(p91.evaluateAnswerState('うん、ゆきだったよね', ex1Y, 'casual'), 'accepted');
assert.equal(p91.evaluateAnswerState('ゆきだったよ', ex1Y, 'casual'), 'accepted');
assert.equal(p91.evaluateAnswerState('うん、ゆき', ex1Y, 'casual'), 'incomplete');
assert.equal(p91.evaluateAnswerState('うん、ゆきよ', ex1Y, 'casual'), 'mismatch'); // だった must NOT be omitted
assert.equal(p91.evaluateAnswerState('うん', ex1Y, 'casual'), 'incomplete');

assert.equal(p91.evaluateAnswerState('ううん、ゆきじゃなかった', ex1N, 'casual'), 'accepted');
assert.equal(p91.evaluateAnswerState('ううん、ゆきじゃなかったよ', ex1N, 'casual'), 'accepted');
assert.equal(p91.evaluateAnswerState('ううん、ゆきじゃなかったね', ex1N, 'casual'), 'accepted');
assert.equal(p91.evaluateAnswerState('ううん、ゆきじゃなかったよね', ex1N, 'casual'), 'accepted');
assert.equal(p91.evaluateAnswerState('ううん', ex1N, 'casual'), 'incomplete');
assert.equal(p91.evaluateAnswerState('', ex1N, 'casual'), 'mismatch');
assert.equal(p91.evaluateAnswerState('   ', ex1N, 'casual'), 'mismatch');

// Casual irregular evaluation
assert.equal(p91.evaluateAnswerState('うん、よかった', d3_1[1], 'casual'), 'accepted');
assert.equal(p91.evaluateAnswerState('うん、よかったよ', d3_1[1], 'casual'), 'accepted');
assert.equal(p91.evaluateAnswerState('ううん、よくなかった', d3_1[2], 'casual'), 'accepted');
assert.equal(p91.evaluateAnswerState('ううん、よくなかったよ', d3_1[2], 'casual'), 'accepted');
assert.equal(p91.evaluateAnswerState('うん、かっこよかった', d3_7[1], 'casual'), 'accepted');
assert.equal(p91.evaluateAnswerState('ううん、かっこよくなかった', d3_7[2], 'casual'), 'accepted');

// Informal evaluation: longFor strips はい/いいえ, Q accepts with/without か, Y/N rejects よ/ね/よね, じゃなかった/ではなかった accepted
assert.equal(p91.longFor(ex1Y, 'informal'), 'ゆきでした。');
assert.equal(p91.longFor(ex1N, 'informal'), 'ゆきじゃなかったです。');
assert.equal(p91.evaluateAnswerState('きのうはゆきだったか', ex1Q, 'informal'), 'accepted');
assert.equal(p91.evaluateAnswerState('きのうはゆきだった', ex1Q, 'informal'), 'accepted');
assert.equal(p91.evaluateAnswerState('ゆきだった', ex1Y, 'informal'), 'accepted');
assert.equal(p91.evaluateAnswerState('ゆきだったよ', ex1Y, 'informal'), 'mismatch');
assert.equal(p91.evaluateAnswerState('ゆきじゃなかった', ex1N, 'informal'), 'accepted');
assert.equal(p91.evaluateAnswerState('ゆきではなかった', ex1N, 'informal'), 'accepted');

// Copy output excludes Examples and formats Practice 9.1
p91.saved.set('p91-d1-1-y', { raw: 'うん、くもりだった', state: 'accepted', style: 'casual' });
const copyCasual = p91.buildCumulativeCopyText91(0);
assert.match(copyCasual, /^Practice 9\.1 — Drill 1: Nouns — Polite to Casual — \d{4}-\d{2}-\d{2}/);
assert.ok(copyCasual.includes('2. A: ✅ うん、くもりだった'));
assert.ok(!copyCasual.includes('きのう、ゆきだった'));

p91.setSpeechStyle('informal');
const copyInf = p91.buildCumulativeCopyText91(0);
assert.match(copyInf, /^Practice 9\.1 — Drill 1: Nouns — Polite to Informal — \d{4}-\d{2}-\d{2}/);
p91.setSpeechStyle('casual');

// Drill 2 order and particle verification (3 が items at Dr2-5..Dr2-7; Ex2 is 先月/ひま)
const d2 = p91.drillConfigs[1];
assert.equal(d2.examples[0].id, 'p91-ex2-q');
assert.equal(d2.examples[0].long, '先月は、ひまでしたか。');
assert.equal(d2.examples[0].informal, '先月は、ひまだったか？');
assert.equal(d2.examples[0].casual, '先月、ひまだった？');
assert.equal(d2.examples[1].casual, 'うん、ひまだったよ。');
assert.equal(d2.examples[2].casual, 'ううん、ひまじゃなかったよ。');
assert.deepEqual(Array.from(d2.cards, c => c[0].id), [
    'p91-d2-1-q', 'p91-d2-2-q', 'p91-d2-3-q', 'p91-d2-4-q', 'p91-d2-5-q', 'p91-d2-6-q', 'p91-d2-7-q'
]);
assert.equal(d2.cards[0][0].long, 'お父さんは、げんきでしたか。');
assert.equal(d2.cards[1][0].long, 'へやは、きれいでしたか。');
assert.equal(d2.cards[2][0].long, 'アルバイトは、たいへんでしたか。');
assert.equal(d2.cards[3][0].long, 'おにいちゃんは、いじわるでしたか。');
assert.equal(d2.cards[4][0].long, 'うたが、じょうずでしたか。');
assert.equal(d2.cards[4][0].informal, 'うたが、じょうずだったか？');
assert.equal(d2.cards[4][0].casual, 'うた、じょうずだった？');
assert.equal(d2.cards[4][1].casual, 'うん、じょうずだったよ。');
assert.equal(d2.cards[4][2].casual, 'ううん、じょうずじゃなかったよ。');
assert.equal(d2.cards[5][0].long, 'かんじが、へたでしたか。');
assert.equal(d2.cards[5][0].informal, 'かんじが、へただったか？');
assert.equal(d2.cards[5][0].casual, 'かんじ、へただった？');
assert.equal(d2.cards[6][0].long, 'アイスクリームが、だいすきでしたか。');
assert.equal(d2.cards[6][0].informal, 'アイスクリームが、だいすきだったか？');
assert.equal(d2.cards[6][0].casual, 'アイスクリーム、だいすきだった？');

console.log('practice91-unit.cjs: ALL PASS (24 items / 72 rows, Casual+Informal, irregular past, L9 kanji, Copy)');
