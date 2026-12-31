'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const htmlSource = fs.readFileSync(path.join(ROOT, 'practice9.2.html'), 'utf8');
const rulesSource = fs.readFileSync(path.join(ROOT, 'drill-answer-rules.js'), 'utf8');
const jsSource = fs.readFileSync(path.join(ROOT, 'practice9.2.js'), 'utf8');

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
        prepend(...nodes) { this.children.unshift(...nodes); },
        replaceChildren(...nodes) { this.children = [...nodes]; },
        addEventListener() {},
        querySelector() { return null; },
        querySelectorAll() { return []; },
        closest() { return null; }
    };
}

function loadP92() {
    const elements = new Map();
    const getEl = id => {
        if (!elements.has(id)) elements.set(id, createElement('div'));
        return elements.get(id);
    };

    const windowObj = {
        matchMedia: () => ({ matches: false, addEventListener() {} }),
        addEventListener() {},
        DrillAudio: {
            startRecordingSession: () => {}
        },
        FluentIcons: {
            create: () => createElement('svg')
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
    vm.runInContext(jsSource, sandbox, { filename: 'practice9.2.js' });
    return windowObj.__practice92Test;
}

const p92 = loadP92();
assert.ok(p92, 'Expected window.__practice92Test export');

// Structure: Drill 1 only, Ex1 + Dr1 = 2 items
assert.equal(p92.drillConfigs.length, 1);
const d1 = p92.drillConfigs[0];
assert.equal(d1.id, 'drill1');
assert.equal(d1.examples.length, 1);
assert.equal(d1.cards.length, 1);

const ex1 = d1.examples[0];
const dr1 = d1.cards[0];
assert.equal(p92.cueText(ex1), 'する');
assert.equal(p92.modelText(ex1), 'して／した');
assert.equal(p92.cueText(dr1), 'くる');
assert.equal(p92.modelText(dr1), 'きて／きた');

// No kanji in HTML visible text or JS display text
const visibleHtml = htmlSource
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ');
assert.equal(/\p{Script=Han}/u.test(visibleHtml), false, 'HTML must not contain kanji');
assert.equal(/\p{Script=Han}/u.test(p92.cueText(ex1) + p92.modelText(ex1)), false, 'Ex1 must not contain kanji');
assert.equal(/\p{Script=Han}/u.test(p92.cueText(dr1) + p92.modelText(dr1)), false, 'Dr1 must not contain kanji');
assert.equal(p92.displayHiragana('来て／来た'), 'きて／きた');
assert.equal(htmlSource.includes('scriptModeControl'), false, 'Script Mode switcher must not be present');
assert.equal(htmlSource.includes('speechStyleControl'), false, 'Speech Style switcher must not be present');

// Ex1 evaluation: する -> して／した
assert.equal(p92.evaluateAnswerState('して／した', ex1), 'accepted');
assert.equal(p92.evaluateAnswerState('してした', ex1), 'accepted');
assert.equal(p92.evaluateAnswerState('して', ex1), 'incomplete');
assert.equal(p92.evaluateAnswerState('した', ex1), 'incomplete');
assert.equal(p92.evaluateAnswerState('した／して', ex1), 'mismatch');
assert.equal(p92.evaluateAnswerState('する', ex1), 'mismatch');
assert.equal(p92.evaluateAnswerState('しない', ex1), 'mismatch');
assert.equal(p92.evaluateAnswerState('', ex1), 'mismatch');
assert.equal(p92.evaluateAnswerState('   ', ex1), 'mismatch');

// Dr1 evaluation: くる -> きて／きた
assert.equal(p92.evaluateAnswerState('きて／きた', dr1), 'accepted');
assert.equal(p92.evaluateAnswerState('きてきた', dr1), 'accepted');
assert.equal(p92.evaluateAnswerState('来て／来た', dr1), 'accepted');
assert.equal(p92.evaluateAnswerState('きて', dr1), 'incomplete');
assert.equal(p92.evaluateAnswerState('きた', dr1), 'incomplete');
assert.equal(p92.evaluateAnswerState('きた／きて', dr1), 'mismatch');
assert.equal(p92.evaluateAnswerState('くる', dr1), 'mismatch');
assert.equal(p92.evaluateAnswerState('こない', dr1), 'mismatch');
assert.equal(p92.evaluateAnswerState('して／した', dr1), 'mismatch');

// Copy output
p92.saved.set('p92-d1-1', { raw: 'きて／きた', state: 'accepted' });
const copyText = p92.buildCumulativeCopyText92(0, '2026-12-31');
assert.match(copyText, /^Practice 9\.2 — Drill 1: Irregular Verbs — Dictionary to て-form \/ た-form — 2026-12-31/);
assert.ok(copyText.includes('1. ✅ きて／きた'));
assert.ok(!copyText.includes('して／した'));

console.log('practice92-unit.cjs: ALL PASS (Ex1 する→して／した, Dr1 くる→きて／きた, set evaluation, hiragana-only)');
