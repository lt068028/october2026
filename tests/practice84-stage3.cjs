const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const jsSource = fs.readFileSync(path.join(root, 'practice8.4.js'), 'utf8');

const dataMatch = jsSource.match(/const drillConfigs = \[[\s\S]*?const kanjiMap = \[[\s\S]*?\];/);
assert.ok(dataMatch, 'drillConfigs must exist in practice8.4.js');
const { drillConfigs } = new Function(dataMatch[0] + '; return { drillConfigs };')();

const transMatch = jsSource.match(/const P84_TRANSLATIONS = \{[\s\S]*?\n    \};/);
assert.ok(transMatch, 'P84_TRANSLATIONS must exist in practice8.4.js');
const P84_TRANSLATIONS = new Function(transMatch[0].replace('const P84_TRANSLATIONS =', 'return') + ';')();

const expectedIds = [];
for (const drill of drillConfigs) {
    for (const ex of drill.examples) expectedIds.push(ex.id);
    for (const card of drill.cards) {
        for (const row of card) expectedIds.push(row.id);
    }
}

assert.equal(expectedIds.length, 81, 'Expected 81 sentence states (9 Ex + 72 Dr)');
assert.equal(new Set(expectedIds).size, 81, 'All 81 IDs must be unique');

const langs = ['en', 'de', 'it', 'fr', 'es'];
for (const id of expectedIds) {
    assert.ok(P84_TRANSLATIONS[id], `Missing P84_TRANSLATIONS entry for ${id}`);
    for (const lang of langs) {
        const val = P84_TRANSLATIONS[id][lang];
        assert.equal(typeof val, 'string', `Missing ${lang} for ${id}`);
        assert.ok(val.trim().length > 0, `Empty ${lang} for ${id}`);
    }
}

console.log(`PASS: Verified ${expectedIds.length} keys x ${langs.length} languages (${expectedIds.length * langs.length} translations).`);
