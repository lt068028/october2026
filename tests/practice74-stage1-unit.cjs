'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const rulesSource = fs.readFileSync(path.join(ROOT, 'drill-answer-rules.js'), 'utf8');
const jsSource = fs.readFileSync(path.join(ROOT, 'practice7.4.js'), 'utf8');

function createElement(tag) {
    const el = {
        tagName: String(tag || 'div').toUpperCase(),
        className: '',
        textContent: '',
        innerHTML: '',
        hidden: false,
        disabled: false,
        dataset: {},
        style: { setProperty() {} },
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
        removeAttribute(k) { delete this.attributes[k]; },
        append(...nodes) { this.children.push(...nodes); },
        prepend(...nodes) { this.children.unshift(...nodes); },
        replaceChildren(...nodes) { this.children = [...nodes]; },
        addEventListener() {},
        querySelector() { return null; },
        querySelectorAll() { return []; },
        closest() { return null; }
    };
    return el;
}

function loadP74() {
    const elements = new Map();
    const getEl = id => {
        if (!elements.has(id)) elements.set(id, createElement('div'));
        return elements.get(id);
    };

    const windowObj = {
        matchMedia: () => ({ matches: false, addEventListener() {} }),
        addEventListener() {},
        FluentIcons: {
            create: () => createElement('svg')
        },
        speechSynthesis: { cancel() {}, pause() {}, getVoices: () => [] }
    };
    windowObj.window = windowObj;

    const documentObj = {
        readyState: 'complete',
        body: createElement('body'),
        documentElement: { style: {}, dataset: {} },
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
        Node: Object,
        console,
        setTimeout,
        clearTimeout,
        URL: { createObjectURL: () => 'blob:mock', revokeObjectURL: () => {} },
        Audio: function () { return { play: () => Promise.resolve(), pause() {} }; }
    };
    vm.createContext(sandbox);
    vm.runInContext(rulesSource, sandbox, { filename: 'drill-answer-rules.js' });
    sandbox.DrillAnswer = windowObj.DrillAnswer;
    vm.runInContext(jsSource, sandbox, { filename: 'practice7.4.js' });
    return windowObj.__practice74Test;
}

const p74 = loadP74();
assert.ok(p74, 'Expected window.__practice74Test export');

// Structure: 3 drills, each Ex 1 + Dr1 1 = 6 items
assert.equal(p74.sections.length, 3);
const allRows = [];
p74.sections.forEach((section, si) => {
    assert.equal(section.examples.length, 1, `${section.id} must have 1 example`);
    const cards = p74.rowsFor(si).flat();
    assert.equal(cards.length, 1, `${section.id} must have 1 card in Stage 1`);
    allRows.push(...section.examples, ...cards);
});
assert.equal(allRows.length, 6, 'Stage 1 must have exactly 6 items');
assert.equal(p74.sections[0].instruction, 'Convert each sentence from N₁のN₂はAdjです to N₁はN₂がAdjです.');
assert.equal(p74.sections[1].instruction, 'Make a sentence using N₁はN₂がAdjです from each cue.\nNotice how N₂＋が specifies the exact meaning of the adjective.');
assert.ok(p74.sections[2].instruction.startsWith('Make a sentence using N₁はN₂がAdjです from each cue.'));

// Verify exact 6 items (left, model, tts, no internal spaces)
const expected = [
    ['p74-ex1', 'ぞうのはなは、ながいです。', 'ぞうは、はながながいです。', '象は、鼻が長いです。'],
    ['p74-d1-1', 'ぞうのみみは、大きいです。', 'ぞうは、みみが大きいです。', '象は、耳が大きいです。'],
    ['p74-ex2', 'たけしさん / せ / 高い', 'たけしさんは、せが高いです。', 'たけしさんは、背が高いです。'],
    ['p74-d2-1', 'ともこさん / かみ / ながい', 'ともこさんは、かみがながいです。', 'ともこさんは、髪が長いです。'],
    ['p74-ex3', 'メアリーさん / 日本語 / すき', 'メアリーさんは、日本語がすきです。', 'メアリーさんは、日本語が好きです。'],
    ['p74-d3-1', 'たけしさん / コーヒー / すき', 'たけしさんは、コーヒーがすきです。', 'たけしさんは、コーヒーが好きです。']
];

expected.forEach(([id, left, model, tts], idx) => {
    const row = allRows[idx];
    assert.equal(row.id, id);
    assert.equal(p74.leftText(row), left);
    assert.equal(p74.modelText(row), model);
    assert.equal(p74.ttsText(row), tts);
    assert.ok(left.split(' / ').every(part => !part.includes(' ')), `${id} left segments must not contain ASCII space`);
    assert.ok(!model.includes(' '), `${id} model must not contain ASCII space`);
});

// L7 Kanji control & Script Mode toggle (TTS stays untouched)
assert.equal(p74.getScriptMode(), 'kanji');
p74.setScriptMode('hiragana');
assert.equal(p74.leftText(allRows[1]), 'ぞうのみみは、おおきいです。');
assert.equal(p74.modelText(allRows[1]), 'ぞうは、みみがおおきいです。');
assert.equal(p74.ttsText(allRows[1]), '象は、耳が大きいです。');
assert.equal(p74.leftText(allRows[2]), 'たけしさん / せ / たかい');
assert.equal(p74.modelText(allRows[4]), 'メアリーさんは、にほんごがすきです。');
p74.setScriptMode('kanji');

// Three-stage evaluation (Accepted / Incomplete / Mismatch)
assert.equal(p74.evaluateAnswerState('ぞうはみみが大きいです', allRows[1]), 'accepted');
assert.equal(p74.evaluateAnswerState('象は耳が大きいです', allRows[1]), 'accepted');
assert.equal(p74.evaluateAnswerState('ぞうはみみが', allRows[1]), 'incomplete');
assert.equal(p74.evaluateAnswerState('ぞうはみみが小さいです', allRows[1]), 'mismatch');

assert.equal(p74.evaluateAnswerState('ともこさんは髪が長いです', allRows[3]), 'accepted');
assert.equal(p74.evaluateAnswerState('ともこさんはかみが', allRows[3]), 'incomplete');

assert.equal(p74.evaluateAnswerState('たけしさんはコーヒーが好きです', allRows[5]), 'accepted');
assert.equal(p74.evaluateAnswerState('たけしさんはコーヒーが', allRows[5]), 'incomplete');
assert.equal(p74.evaluateAnswerState('たけしさんはお茶が好きです', allRows[5]), 'mismatch');

// Copy excludes Examples and includes Dr1
p74.saved.set('p74-d1-1', { raw: 'ぞうはみみが大きいです', judgment: 'accepted' });
const copyText = p74.buildCumulativeCopyText74(0);
assert.match(copyText, /^Practice 7\.4 — Drill 1: Structural Shift — Formal — \d{4}-\d{2}-\d{2}/);
assert.ok(copyText.includes('1. ぞうのみみは、大きいです。 → ✅ ぞうはみみが大きいです'));
assert.ok(!copyText.includes('ぞうのはなは、ながいです。'));

console.log('practice74-stage1-unit.cjs: ALL PASS (6 items, L7 kanji/TTS separation, 3-state eval, Copy)');
