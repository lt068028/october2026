const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const rulesSrc = fs.readFileSync(path.join(root, 'drill-answer-rules.js'), 'utf8');
const p85Src = fs.readFileSync(path.join(root, 'practice8.5.js'), 'utf8');

const sandbox = {
  window: {},
  document: {
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => []
  },
  navigator: {},
  URL,
  Set,
  Map,
  Array,
  String,
  Object,
  Boolean,
  Math,
  Date,
  RegExp,
  Error,
  console
};
sandbox.window = sandbox;

vm.runInNewContext(rulesSrc, sandbox, { filename: 'drill-answer-rules.js' });

// Evaluate practice8.5.js pure logic definitions in the same sandbox
const exposedSrc = p85Src.replace(
  '\n    renderExample();',
  '\n    window.__P85_EXPORTS__ = { drillConfigs, kanjiMap, answerReadingMap, longText, modelText, displayText, normalizeAnswer, evaluateAnswerState, entriesFor85, buildCumulativeCopyText85, saved, setScriptMode: v => { scriptMode = v; } };\n    renderExample();'
);
vm.runInNewContext(exposedSrc, sandbox, { filename: 'practice8.5.js' });

const p85 = sandbox.__P85_EXPORTS__;
assert.ok(p85, 'practice8.5.js exports must load');
assert.equal(p85.drillConfigs.length, 3, 'Stage 1 has 3 drills');

const expectedPairs = [
  { id: 'p85-ex1', long: 'します／しません', model: 'する／しない', hiraModel: 'する／しない', badForm: 'すらない' },
  { id: 'p85-d1-1', long: 'べんきょうします／べんきょうしません', model: 'べんきょうする／べんきょうしない', hiraModel: 'べんきょうする／べんきょうしない', badForm: 'べんきょうすらない' },
  { id: 'p85-ex2', long: '食べます／食べません', model: '食べる／食べない', hiraModel: 'たべる／たべない', badForm: '食べない／食べる' },
  { id: 'p85-d2-1', long: '見ます／見ません', model: '見る／見ない', hiraModel: 'みる／みない', badForm: '見らる／見らない' },
  { id: 'p85-ex3', long: 'かいます／かいません', model: 'かう／かわない', hiraModel: 'かう／かわない', badForm: 'かわる／かわない' },
  { id: 'p85-d3-1', long: '会います／会いません', model: '会う／会わない', hiraModel: 'あう／あわない', badForm: 'あいます／あいません' }
];

const allRows = p85.drillConfigs.flatMap(d => [...d.examples, ...d.cards]);
assert.equal(allRows.length, 6, 'Stage 1 has 3 Ex + 3 Dr representative rows');

let checks = 0;
for (const exp of expectedPairs) {
  const row = allRows.find(r => r.id === exp.id);
  assert.ok(row, `Missing row ${exp.id}`);
  assert.equal(p85.longText(row), exp.long, `${exp.id} longText`);
  assert.equal(p85.modelText(row), exp.model, `${exp.id} modelText`);

  p85.setScriptMode('kanji');
  assert.equal(p85.displayText(p85.modelText(row)), exp.model, `${exp.id} kanji display`);
  p85.setScriptMode('hiragana');
  assert.equal(p85.displayText(p85.modelText(row)), exp.hiraModel, `${exp.id} hiragana display`);
  p85.setScriptMode('kanji');

  // Accepted forms (with slash, with space, without separator, hiragana)
  assert.equal(p85.evaluateAnswerState(exp.model, row), 'accepted', `${exp.id} accepts model with slash`);
  assert.equal(p85.evaluateAnswerState(`${row.aff} ${row.neg}`, row), 'accepted', `${exp.id} accepts space-separated pair`);
  assert.equal(p85.evaluateAnswerState(`${row.aff}${row.neg}`, row), 'accepted', `${exp.id} accepts joined pair`);
  assert.equal(p85.evaluateAnswerState(exp.hiraModel, row), 'accepted', `${exp.id} accepts hiragana pair`);

  // Empty / whitespace-only STT must NOT become incomplete
  assert.equal(p85.evaluateAnswerState('', row), 'mismatch', `${exp.id} empty string is not incomplete`);
  assert.equal(p85.evaluateAnswerState('   　 ', row), 'mismatch', `${exp.id} whitespace-only is not incomplete`);

  // Single-half answers (autostop pause between pairs) -> incomplete
  assert.equal(p85.evaluateAnswerState(row.aff, row), 'incomplete', `${exp.id} affirmative-only is incomplete`);
  assert.equal(p85.evaluateAnswerState(row.neg, row), 'incomplete', `${exp.id} negative-only is incomplete`);

  // Wrong order, wrong conjugation, final particles, response words -> mismatch
  assert.equal(p85.evaluateAnswerState(`${row.neg}／${row.aff}`, row), 'mismatch', `${exp.id} reversed order is mismatch`);
  assert.equal(p85.evaluateAnswerState(exp.badForm, row), 'mismatch', `${exp.id} wrong form is mismatch`);
  assert.equal(p85.evaluateAnswerState(`${row.aff}／${row.neg}よ`, row), 'mismatch', `${exp.id} trailing よ is mismatch`);
  assert.equal(p85.evaluateAnswerState(`うん、${row.aff}／${row.neg}`, row), 'mismatch', `${exp.id} response word うん is mismatch`);
  checks += 16;
}

// Verify STT kanji normalization for 勉強 (Stage 1 vocab) without adding single-kanji rules
const d1Row = allRows.find(r => r.id === 'p85-d1-1');
assert.equal(p85.evaluateAnswerState('勉強する／勉強しない', d1Row), 'accepted', 'Stage 1 word-level 勉強 normalization accepted');
checks++;

// Verify Copy format uses P8.5 Polite to Informal headers and no Q/A labels
p85.saved.clear();
p85.saved.set('p85-d1-1', { raw: 'べんきょうする／べんきょうしない', state: 'accepted' });
p85.saved.set('p85-d2-1', { raw: '見る', state: 'incomplete' });
const copyText = p85.buildCumulativeCopyText85(1, '2026-12-29');
assert.equal(
  copyText,
  'Practice 8.5 — Drill 1: Irregular Verbs — Polite to Informal — 2026-12-29\n1. ✅ べんきょうする／べんきょうしない\n\nPractice 8.5 — Drill 2: Ichidan-Verbs — Polite to Informal — 2026-12-29\n1. 👣 見る',
  'Cumulative copy outputs P8.5 Polite to Informal headers and pair rows without Q/A labels'
);
checks++;

process.stdout.write(`PASS: P8.5 Stage 1 unit logic (${checks} checks: pairs, empty-STT guard, incomplete single-half, mismatch, Copy).\n`);
