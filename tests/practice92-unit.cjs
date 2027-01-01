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
        DrillAudio: { startRecordingSession: () => {} },
        FluentIcons: { create: () => createElement('svg') },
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
assert.ok(htmlSource.includes('<title>Practice 9.2: Short Forms: Past Tense — Verbs</title>'));
assert.ok(htmlSource.includes('id="scriptModeControl"'));
assert.equal(htmlSource.includes('p92Drill3ModeControl'), false);
assert.equal(htmlSource.includes('p92-group-heading'), true);

// Structure: Drill 1 (6), Drill 2 (6), Drill 3 (41 = 1 Ex + 40 Dr)
assert.equal(p92.drillConfigs.length, 3);
const [d1, d2, d3] = p92.drillConfigs;

assert.equal(d1.cards.length, 6);
assert.deepEqual(Array.from(d1.cards, c => c.dict), ['けっこんする', '来る', '行く', '食べる', '書く', '読む']);
assert.equal(d2.cards.length, 6);
assert.deepEqual(Array.from(d2.cards, c => c.dict), ['けっこんする', '来る', '行く', '食べる', '書く', '読む']);

assert.equal(d3.groups.length, 10);
assert.deepEqual(Array.from(d3.groups, g => g.heading), [
    'Irregular Verbs',
    'Ichidan Verbs',
    'う-Ending Verbs',
    'く-Ending Verbs',
    'ぐ-Ending Verbs',
    'す-Ending Verbs',
    'つ-Ending Verbs',
    'む / ぬ-Ending Verbs',
    'ぶ-Ending Verbs',
    'る-Ending Verbs'
]);
assert.deepEqual(Array.from(d3.groups, g => g.example ? g.example.dict : null), [
    '来る', null, null, null, null, null, null, null, null, null
]);
assert.deepEqual(Array.from(d3.groups[0].cards, c => c.dict), ['せんたくする', 'さんぽする', 'もって来る', 'つれて来る']); // Irregular: Ex + 4 = 5
assert.deepEqual(Array.from(d3.groups[1].cards, c => c.dict), ['かりる', 'おりる', 'しめる', 'すてる']); // Ichidan: 4
const godanGroups = d3.groups.slice(2);
assert.equal(godanGroups.length, 8);
const godanCount = godanGroups.reduce((acc, g) => acc + g.cards.length, 0);
assert.equal(godanCount, 32);
const d3Total = d3.groups.reduce((acc, g) => acc + (g.example ? 1 : 0) + g.cards.length, 0);
assert.equal(d3Total, 41);

// Check exact Drill 3 continuous numbering 1..40 (Irregular 1..4, Ichidan 5..8, Godan 9..40)
assert.deepEqual(Array.from(d3.groups[0].cards, c => c.num), [1, 2, 3, 4]);
assert.deepEqual(Array.from(d3.groups[1].cards, c => c.num), [5, 6, 7, 8]);
const godanCards = godanGroups.flatMap(g => Array.from(g.cards));
assert.deepEqual(Array.from(godanCards, c => c.num), Array.from({ length: 32 }, (_, i) => i + 9));
assert.equal(godanCards[0].dict, '思う');
assert.equal(godanCards[7].dict, '行く');
assert.equal(godanCards[10].dict, 'つなぐ');
assert.equal(godanCards[12].dict, '話す');
assert.equal(godanCards[18].dict, 'うつ');
assert.equal(godanCards[27].dict, 'はこぶ');
assert.equal(godanCards[28].dict, '帰る');
assert.equal(godanCards[31].dict, 'ある');

// Check L10+ kanji are NOT in displayed items in With漢字 mode
const forbiddenL10Plus = /[掃除洗濯歩持教借降閉始捨買使働履繋泳急脱稼騒返消探貸打待立勝育住頼死喜遊飛選呼運撮乗踊終有]/;
for (const drill of p92.drillConfigs) {
    const allRows = drill.groups
        ? drill.groups.flatMap(g => (g.example ? [g.example, ...g.cards] : [...g.cards]))
        : [...drill.examples, ...drill.cards];
    for (const row of allRows) {
        const text = row.dict + row.first + row.second;
        assert.equal(forbiddenL10Plus.test(text), false, `Forbidden L10+ kanji in ${row.id}: ${text}`);
    }
}

// Script mode: Hiragana removes all kanji
p92.setScriptMode('hiragana');
assert.equal(p92.displayText('来る'), 'くる');
assert.equal(p92.displayText('もって来る'), 'もってくる');
assert.equal(p92.displayText('つれて来る'), 'つれてくる');
assert.equal(p92.displayText('つれて来た／つれて来なかった'), 'つれてきた／つれてこなかった');
assert.equal(p92.displayText('書いた／書かなかった'), 'かいた／かかなかった');
assert.equal(p92.displayText('話した／話さなかった'), 'はなした／はなさなかった');
for (const drill of p92.drillConfigs) {
    const allRows = drill.groups
        ? drill.groups.flatMap(g => (g.example ? [g.example, ...g.cards] : [...g.cards]))
        : [...drill.examples, ...drill.cards];
    for (const row of allRows) {
        const text = p92.displayText(row.dict + row.first + row.second);
        assert.equal(/\p{Script=Han}/u.test(text), false, `Kanji leaked in hiragana mode for ${row.id}: ${text}`);
    }
}
p92.setScriptMode('kanji');

// Drill 1 evaluation: て形／た形
const d1Go = d1.cards[2]; // 行く
assert.equal(p92.modelText(d1Go, d1), '行って／行った');
assert.equal(p92.evaluateAnswerState('行って／行った', d1Go, d1), 'accepted');
assert.equal(p92.evaluateAnswerState('いっていった', d1Go, d1), 'accepted');
assert.equal(p92.evaluateAnswerState('行って', d1Go, d1), 'incomplete');
assert.equal(p92.evaluateAnswerState('行った', d1Go, d1), 'incomplete');
assert.equal(p92.evaluateAnswerState('行った／行って', d1Go, d1), 'mismatch');

// Drill 2 evaluation: ない形／なかった形
const d2Come = d2.cards[1]; // 来る
assert.equal(p92.modelText(d2Come, d2), '来ない／来なかった');
assert.equal(p92.evaluateAnswerState('来ない／来なかった', d2Come, d2), 'accepted');
assert.equal(p92.evaluateAnswerState('こないこなかった', d2Come, d2), 'accepted');
assert.equal(p92.evaluateAnswerState('来ない', d2Come, d2), 'incomplete');
assert.equal(p92.evaluateAnswerState('来なかった／来ない', d2Come, d2), 'mismatch');

// Drill 3 pair-only evaluation & exceptions: 行く -> 行った／行かなかった, ある -> あった／なかった, つれて来る
const d3Tsurete = d3.groups[0].cards[3]; // #4 つれて来る
const d3Go = d3.groups[3].cards[3]; // #16 行く
const d3Aru = d3.groups[9].cards[3]; // #40 ある
assert.equal(d3Tsurete.num, 4);
assert.equal(d3Tsurete.dict, 'つれて来る');
assert.equal(d3Go.num, 16);
assert.equal(d3Go.dict, '行く');
assert.equal(d3Aru.num, 40);
assert.equal(d3Aru.dict, 'ある');

assert.equal(p92.getDrill3Mode, undefined);
assert.equal(p92.setDrill3Mode, undefined);
assert.equal(p92.modelText(d3Tsurete, d3), 'つれて来た／つれて来なかった');
assert.equal(p92.modelText(d3Go, d3), '行った／行かなかった');
assert.equal(p92.modelText(d3Aru, d3), 'あった／なかった');
assert.equal(p92.evaluateAnswerState('つれてきた／つれてこなかった', d3Tsurete, d3), 'accepted');
assert.equal(p92.evaluateAnswerState('連れて来た／連れて来なかった', d3Tsurete, d3), 'accepted');
assert.equal(p92.evaluateAnswerState('行った／行かなかった', d3Go, d3), 'accepted');
assert.equal(p92.evaluateAnswerState('あった／なかった', d3Aru, d3), 'accepted');
assert.equal(p92.evaluateAnswerState('行った', d3Go, d3), 'incomplete');
assert.equal(p92.evaluateAnswerState('行かなかった／行った', d3Go, d3), 'mismatch');

// Copy output
p92.saved.set('p92-d3-32', { raw: 'あった／なかった', state: 'accepted' });
const copyText = p92.buildCumulativeCopyText92(2, '2026-12-31');
assert.match(copyText, /Practice 9\.2 — Drill 3: Dictionary Form to Past Short Forms — 2026-12-31/);
assert.ok(copyText.includes('40. ✅ あった／なかった'));

// Tooltips: all 55 rows (Drill 1: Ex+6, Drill 2: Ex+6, Drill 3: Ex+40) have romaji + English
const allRows = p92.drillConfigs.flatMap(d => (d.groups ? d.groups.flatMap(g => (g.example ? [g.example, ...g.cards] : [...g.cards])) : [...d.examples, ...d.cards]));
assert.equal(allRows.length, 55);
for (const row of allRows) {
    const tip = p92.P92_VOCAB_TOOLTIPS[row.id];
    assert.ok(tip && /^[a-z]+,\s+[A-Za-z ]+$/.test(tip), `Invalid/missing tooltip for ${row.id}: ${tip}`);
}
assert.equal(p92.P92_VOCAB_TOOLTIPS['p92-d3-13'], 'hanasu, Speak');
assert.equal(p92.P92_VOCAB_TOOLTIPS['p92-d3-14'], 'kesu, Turn off');
assert.equal(p92.P92_VOCAB_TOOLTIPS['p92-d3-23'], 'tanomu, Request');
assert.equal(p92.P92_VOCAB_TOOLTIPS['p92-d3-29'], 'kaeru, Go home');

// Beyond L9 Words: exact 12 unlearned items
assert.ok(htmlSource.includes('Beyond L9 Words'));
assert.ok(htmlSource.includes('ことば(12語)'));
const beyondMatches = [...htmlSource.matchAll(/<li><code data-beyond-kanji="([^"]+)" data-beyond-hiragana="([^"]+)">[^<]+<\/code>\s*([^<]+)<\/li>/g)];
assert.deepEqual(
    beyondMatches.map(m => [m[1], m[3].trim()]),
    [
        ['ぬぐ', 'take off'],
        ['さがす', 'look for'],
        ['出す', 'take out'],
        ['かつ', 'win'],
        ['たのむ', 'Request'],
        ['とぶ', 'fly'],
        ['えらぶ', 'choose'],
        ['よぶ', 'call'],
        ['はこぶ', 'carry'],
        ['つなぐ', 'connect'],
        ['かせぐ', 'earn'],
        ['うつ', 'hit']
    ]
);

console.log('practice92-unit.cjs: ALL PASS (Drill1:6, Drill2:6, Drill3:41, tooltips:55, beyond:12, headings, pair-only, L9 kanji, set evaluation)');
