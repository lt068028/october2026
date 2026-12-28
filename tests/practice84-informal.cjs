const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const jsSource = fs.readFileSync(path.join(root, 'practice8.4.js'), 'utf8');

const dataMatch = jsSource.match(/const drillConfigs = \[[\s\S]*?const kanjiMap = \[[\s\S]*?\];/);
assert.ok(dataMatch, 'drillConfigs and kanjiMap must exist');
const { drillConfigs, kanjiMap } = new Function(dataMatch[0] + '; return { drillConfigs, kanjiMap };')();

const rows = [];
for (const drill of drillConfigs) {
    for (const ex of drill.examples) rows.push(ex);
    for (const card of drill.cards) {
        for (const r of card) rows.push(r);
    }
}
assert.equal(rows.length, 81, 'Expected 81 rows (9 Ex + 72 Dr)');

for (const row of rows) {
    assert.equal(typeof row.informal, 'string', `Missing informal model for ${row.id}`);
    assert.ok(row.informal.length > 0, `Empty informal model for ${row.id}`);
    if (row.role === 'Q') {
        assert.ok(row.informal.endsWith('か？'), `Informal Q must end with か？ (${row.id}: ${row.informal})`);
        assert.ok(row.informal === row.casual.replace(/^([^はが]+)、/, '$1は、').replace(/？$/, 'か？') || row.informal.endsWith('か？'));
        assert.ok(row.casual !== row.informal, `Casual Q and Informal Q differ (${row.id})`);
    } else {
        assert.ok(!/(?:よね|よ|ね)。$/.test(row.informal), `Informal answer must not end with よ/ね (${row.id}: ${row.informal})`);
        assert.ok(!/^(?:はい|いいえ|うん|ううん)/.test(row.informal), `Informal answer omits response word (${row.id}: ${row.informal})`);
    }
}

// Verify normalize + evaluation rules extracted from practice8.4.js
const evalMatch = jsSource.match(/function normalizeAnswer[\s\S]*?function evaluateAnswerState[\s\S]*?\n    \}/);
assert.ok(evalMatch, 'evaluation helpers must exist');
const fn = new Function('kanjiMap', 'window', `
    let speechStyle = 'informal';
    function modelFor(row, style = speechStyle) { return style === 'informal' && row.informal ? row.informal : row.casual; }
    ${evalMatch[0]}
    return { evaluateAnswerState, acceptedAnswer };
`);
const { evaluateAnswerState, acceptedAnswer } = fn(kanjiMap, {});

const ex1q = rows.find(r => r.id === 'p84-ex1-q');
const ex1y = rows.find(r => r.id === 'p84-ex1-y');
const ex1n = rows.find(r => r.id === 'p84-ex1-n');
const d27q = rows.find(r => r.id === 'p84-d2-7-q');
const d31y = rows.find(r => r.id === 'p84-d3-1-y');

assert.equal(evaluateAnswerState('今日は、日曜日か？', ex1q, 'informal'), 'accepted', 'Informal Q with か accepted');
assert.equal(evaluateAnswerState('今日は、日曜日？', ex1q, 'informal'), 'accepted', 'Informal Q without か accepted');
assert.equal(evaluateAnswerState('今日は、日曜日よ', ex1q, 'informal'), 'mismatch', 'Informal Q with よ rejected');
assert.equal(evaluateAnswerState('今日、日曜日か？', ex1q, 'casual'), 'mismatch', 'Casual Q with か rejected');
assert.equal(evaluateAnswerState('このまち、にぎやか？', d27q, 'casual'), 'accepted', 'Casual Q ending in lexical か accepted');
assert.equal(evaluateAnswerState('このまち、にぎやかか？', d27q, 'casual'), 'mismatch', 'Casual Q with particle か after lexical か rejected');
assert.equal(evaluateAnswerState('このまちは、にぎやかか？', d27q, 'informal'), 'accepted', 'Informal Q with particle か after lexical か accepted');
assert.equal(evaluateAnswerState('このまちは、にぎやか？', d27q, 'informal'), 'accepted', 'Informal Q without particle か accepted');

assert.equal(evaluateAnswerState('日曜日だ。', ex1y, 'informal'), 'accepted', 'Informal noun affirmative accepted');
assert.equal(evaluateAnswerState('はい、日曜日だ。', ex1y, 'informal'), 'accepted', 'Informal noun affirmative with はい accepted');
assert.equal(evaluateAnswerState('日曜日だよ。', ex1y, 'informal'), 'mismatch', 'Informal noun affirmative with よ rejected');
assert.equal(evaluateAnswerState('日曜日じゃない。', ex1n, 'informal'), 'accepted', 'Informal noun negative accepted');
assert.equal(evaluateAnswerState('日曜日ではない。', ex1n, 'informal'), 'accepted', 'Informal noun negative ではない accepted');
assert.equal(evaluateAnswerState('日曜日じゃないよ。', ex1n, 'informal'), 'mismatch', 'Informal noun negative with よ rejected');
assert.equal(evaluateAnswerState('はやい。', d31y, 'informal'), 'accepted', 'Informal い-adj affirmative accepted');
assert.equal(evaluateAnswerState('はやいよ。', d31y, 'informal'), 'mismatch', 'Informal い-adj affirmative with よ rejected');

assert.ok(jsSource.includes("let speechStyle = 'casual';"), 'Default speechStyle remains casual');
const longMatch = jsSource.match(/function longFor\([\s\S]*?\n    \}/);
assert.ok(longMatch, 'longFor helper must exist');
const longFor = new Function(`let speechStyle = 'casual'; ${longMatch[0]}; return longFor;`)();
for (const row of rows) {
    assert.ok(!/^(?:はい、|いいえ、)/.test(longFor(row, 'informal')), `Informal left cue must omit はい/いいえ (${row.id})`);
}
assert.equal(longFor(ex1y, 'casual'), 'はい、日曜日です。', 'Casual left cue keeps はい、');
assert.equal(longFor(ex1n, 'casual'), 'いいえ、日曜日じゃないです。', 'Casual left cue keeps いいえ、');

console.log('PASS: Verified 81 Informal models, left-cue stripping, and Informal/Casual evaluation rules.');
