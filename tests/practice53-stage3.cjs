const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const jsSource = fs.readFileSync(path.join(root, 'practice5.3.js'), 'utf8');

// 1. Static verification of all 180 sentence states x 5 languages = 900 translations
const match = jsSource.match(/const P53_TRANSLATIONS=\(\(\)=>\{[\s\S]*?\}\)\(\);/);
assert.ok(match, 'P53_TRANSLATIONS block must exist in practice5.3.js');
const P53_TRANSLATIONS = eval(match[0].replace('const P53_TRANSLATIONS=', ''));

const expectedKeys = [];
// Ex: 8
expectedKeys.push(
  'p53-ex2-1', 'p53-ex2-2',
  'p53-ex3-q', 'p53-ex3-a1', 'p53-ex3-a2',
  'p53-ex4-q', 'p53-ex4-y', 'p53-ex4-n'
);
// Drill 1: 10 x 2 choices x 2 tenses = 40
const d1Opts = {
  'p53-d1-1': ['samui', 'suzushii'],
  'p53-d1-2': ['atsui', 'atatakai'],
  'p53-d1-3': ['atsui', 'atatakai'],
  'p53-d1-4': ['samui', 'suzushii'],
  'p53-d1-5': ['samui', 'tsumetai'],
  'p53-d1-6': ['samui', 'tsumetai'],
  'p53-d1-7': ['samui', 'tsumetai'],
  'p53-d1-8': ['suzushii', 'tsumetai'],
  'p53-d1-9': ['kakkoii', 'suzushii'],
  'p53-d1-10': ['sono_hito', 'sono_tokei'],
};
for (const [id, opts] of Object.entries(d1Opts)) {
  for (const opt of opts) {
    expectedKeys.push(`${id}:present:${opt}`, `${id}:past:${opt}`);
  }
}
// Drill 2: 6 x 6 x 2 = 72
const advs = ['sugoku', 'totemo', 'maamaa', 'chotto', 'amari', 'zenzen'];
for (let i = 1; i <= 6; i++) {
  for (const adv of advs) {
    expectedKeys.push(`p53-d2-${i}:present:${adv}`, `p53-d2-${i}:past:${adv}`);
  }
}
// Drill 3: 5 x (2 + 2 + 2) = 30
const d3Opts = [
  ['kurai', 'kuroi'],
  ['kuroi', 'karui'],
  ['kirei', 'kirai'],
  ['kurai', 'kirai'],
  ['kawaii', 'kowai'],
];
d3Opts.forEach(([a1, a2], i) => {
  const cid = `p53-d3-${i + 1}`;
  expectedKeys.push(`${cid}-q:present`, `${cid}-q:past`);
  expectedKeys.push(`${cid}-a1:${a1}:present`, `${cid}-a1:${a1}:past`);
  expectedKeys.push(`${cid}-a2:${a2}:present`, `${cid}-a2:${a2}:past`);
});
// Drill 4: 9 x (2 + 2 + 2) = 54
for (let i = 1; i <= 9; i++) {
  const cid = `p53-d4-${i}`;
  expectedKeys.push(
    `${cid}-q:present`, `${cid}-q:past`,
    `${cid}-a:present:yes`, `${cid}-a:past:yes`,
    `${cid}-a:present:no`, `${cid}-a:past:no`
  );
}

assert.equal(expectedKeys.length, 204, 'Expected 204 translation keys');
assert.equal(P53_TRANSLATIONS['p53-d1-5:present:tsumetai'].en, 'Today feels cold.', 'Drill 1 item 5 English translation stays natural and does not duplicate the Note gloss');
assert.equal(P53_TRANSLATIONS['p53-d1-5:past:tsumetai'].es, 'Hoy hacía frío.', 'Drill 1 item 5 Spanish past translation keeps the Today cue');
const langs = ['en', 'de', 'it', 'fr', 'es'];
for (const key of expectedKeys) {
  assert.ok(P53_TRANSLATIONS[key], `Missing translation key: ${key}`);
  for (const lang of langs) {
    const val = P53_TRANSLATIONS[key][lang];
    assert.equal(typeof val, 'string', `Missing ${lang} for ${key}`);
    assert.ok(val.trim().length > 0, `Empty ${lang} for ${key}`);
  }
}
console.log(`PASS: Verified ${expectedKeys.length} keys x ${langs.length} languages (${expectedKeys.length * langs.length} translations).`);
