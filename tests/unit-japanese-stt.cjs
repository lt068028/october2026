#!/usr/bin/env node
'use strict';

// Browserless Node unit test for Japanese STT normalization, diffTokens/findDiff,
// model/TTS/translation/Copy invariants on Practice 9.6 and Practice 0.0.
// Loads production JS files directly in a vm sandbox (no duplicated normalization logic).
// Runs in < 1-2s with zero environment variables required.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const startedAt = Date.now();
let checks = 0;

function check(cond, msg) {
  checks += 1;
  assert.ok(cond, msg);
}

function loadPageInVm(pageJsFile, extraExposeExpr, stateHook = 'window.practice00State = {', stateProp = 'practice00State') {
  const noop = () => {};
  const makeEl = (tag = 'div') => ({
    tagName: String(tag).toUpperCase(),
    className: '',
    dataset: {},
    style: { setProperty: noop, removeProperty: noop, getPropertyValue: () => '' },
    children: [],
    childNodes: [],
    hidden: false,
    disabled: false,
    textContent: '',
    innerHTML: '',
    classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
    setAttribute: noop,
    removeAttribute: noop,
    getAttribute: () => null,
    append: noop,
    replaceChildren: noop,
    insertBefore: noop,
    insertAdjacentHTML: noop,
    replaceWith: noop,
    remove: noop,
    after: noop,
    closest: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: noop,
  });

  const windowObj = {
    addEventListener: noop,
    localStorage: { getItem: () => null, setItem: noop },
    sessionStorage: { getItem: () => null, setItem: noop },
    speechSynthesis: { getVoices: () => [], cancel: noop, pause: noop, speak: noop, addEventListener: noop },
    FluentIcons: { create: () => makeEl('svg'), markup: () => '<svg></svg>' },
    AnswerIcons: { create: () => makeEl('svg') },
    FeedbackStatus: { appendAccepted: noop, createRetry: () => makeEl('span'), resolve: () => 'mismatch' },
    ConversationDisplay: { format: noop },
    DrillAudio: { configure: noop, play: noop, playRelay: noop, startRecordingSession: noop, isChromeJapanese3: () => false, invalidatePlayback: noop, speak: noop },
    STTDisplay: { register: noop, format: s => s, projectDiff: d => d },
    DrillTooltips: { enableEscapeDismiss: noop, position: noop, initGuideTooltips: noop },
  };
  const documentObj = {
    readyState: 'loading',
    documentElement: makeEl('html'),
    body: makeEl('body'),
    fonts: { ready: Promise.resolve() },
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: tag => makeEl(tag),
    createElementNS: (_, tag) => makeEl(tag),
    createTextNode: t => ({ nodeType: 3, textContent: String(t) }),
    createDocumentFragment: () => makeEl('#fragment'),
    addEventListener: noop,
  };

  const ctx = {
    window: windowObj,
    document: documentObj,
    localStorage: windowObj.localStorage,
    sessionStorage: windowObj.sessionStorage,
    speechSynthesis: windowObj.speechSynthesis,
    navigator: { clipboard: { writeText: async () => {} } },
    console,
    setTimeout,
    clearTimeout,
    URL,
    CSS: { supports: () => false },
    ...windowObj,
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);

  const rulesSrc = fs.readFileSync(path.join(ROOT, 'drill-answer-rules.js'), 'utf8');
  vm.runInContext(rulesSrc, ctx, { filename: 'drill-answer-rules.js' });
  ctx.DrillAnswer = ctx.window.DrillAnswer;

  const pageSrc = fs.readFileSync(path.join(ROOT, pageJsFile), 'utf8');
  const injected = pageSrc.replace(
    stateHook,
    `window.__unitInternals = ${extraExposeExpr}; ${stateHook}`
  );
  assert.notEqual(injected, pageSrc, `Failed to locate state hook in ${pageJsFile}`);
  vm.runInContext(injected, ctx, { filename: pageJsFile });

  return {
    DrillAnswer: ctx.DrillAnswer,
    state: ctx.window[stateProp],
    internals: ctx.window.__unitInternals,
  };
}

// ============================================================================
// 1. DrillAnswer.JAPANESE_READINGS standalone conjugation & okurigana tests
// ============================================================================
const p96Env = loadPageInVm(
  'practice9.6.js',
  '{ sections, words, P96_TRANSLATIONS, COPY82_HEADERS, speechText, displayKana, comparisonKana, hira, normalizeToken, normalizeAnswerToken, diffTokens, findDiff, classifyAnswer, copyRawWithMissingMarkers, makeRow, rowsFor, setStyle: s => { speechStyle = s; }, setScript: s => { scriptMode = s; }, getStyle: () => speechStyle }'
);
const { DrillAnswer } = p96Env;

check(Array.isArray(DrillAnswer.JAPANESE_READINGS) && Object.isFrozen(DrillAnswer.JAPANESE_READINGS),
  'DrillAnswer.JAPANESE_READINGS must be exported and frozen');

const readingCases = [
  // 持ってくる — verify longest-match fixes 持って来る -> もってきる bug
  ['持って来る', 'もってくる'],
  ['持って来ない', 'もってこない'],
  ['持って来い', 'もってこい'],
  ['持って来ました', 'もってきました'],
  ['持って来ています', 'もってきています'],
  ['持ってきました', 'もってきました'],
  ['持ってく', 'もってく'],
  ['持ってこない', 'もってこない'],
  // 飲む / 住む (all 5 forms)
  ['飲む', 'のむ'], ['飲み', 'のみ'], ['飲ん', 'のん'], ['飲ま', 'のま'], ['飲め', 'のめ'],
  ['住む', 'すむ'], ['住み', 'すみ'], ['住ん', 'すん'], ['住ま', 'すま'], ['住め', 'すめ'],
  // 返す / 帰る / 遊ぶ / 切る / 買う / 閉める / 締める / 借りる / 起きる / 寝る
  ['返す', 'かえす'], ['返し', 'かえし'], ['返さ', 'かえさ'], ['返せ', 'かえせ'], ['帰しました', 'かえしました'],
  ['帰る', 'かえる'], ['帰り', 'かえり'], ['帰っ', 'かえっ'], ['帰ら', 'かえら'], ['帰れ', 'かえれ'],
  ['遊ぶ', 'あそぶ'], ['遊び', 'あそび'], ['遊ん', 'あそん'], ['遊ば', 'あそば'], ['遊べ', 'あそべ'],
  ['切る', 'きる'], ['切り', 'きり'], ['切っ', 'きっ'], ['切ら', 'きら'], ['切れ', 'きれ'],
  ['買う', 'かう'], ['買い', 'かい'], ['買っ', 'かっ'], ['買わ', 'かわ'], ['買え', 'かえ'],
  ['閉める', 'しめる'], ['閉めました', 'しめました'], ['締める', 'しめる'], ['締めました', 'しめました'],
  ['借りる', 'かりる'], ['借りました', 'かりました'], ['借りに', 'かりに'],
  ['起きる', 'おきる'], ['起きて', 'おきて'], ['寝る', 'ねる'], ['寝ます', 'ねます'],
  ['覚える', 'おぼえる'], ['始め', 'はじめ'], ['初め', 'はじめ'], ['忘れる', 'わすれる'], ['出掛ける', 'でかける'],
  // Additional godan forms
  ['作らない', 'つくらない'], ['作れば', 'つくれば'], ['読める', 'よめる'], ['話せる', 'はなせる'],
  ['書ける', 'かける'], ['入らない', 'はいらない'], ['行かない', 'いかない'], ['行ける', 'いける'],
  // Common STT kanji
  ['下さい', 'ください'], ['居ます', 'います'], ['居ません', 'いません'], ['居ない', 'いない'], ['居る', 'いる'],
  ['お風呂', 'おふろ'], ['御風呂', 'おふろ'], ['風呂', 'ふろ'],
  ['昨日', 'きのう'], ['友達', 'ともだち'], ['図書館', 'としょかん'],
  ['朝ご飯', 'あさごはん'], ['朝ごはん', 'あさごはん'], ['朝御飯', 'あさごはん'],
  ['昼ご飯', 'ひるごはん'], ['昼ごはん', 'ひるごはん'], ['昼御飯', 'ひるごはん'],
];
for (const [src, expected] of readingCases) {
  const got = DrillAnswer.normalizeJapaneseReadings(src);
  check(got === expected, `JAPANESE_READINGS(${src}) => "${got}", expected "${expected}"`);
}
check(DrillAnswer.normalizeJapaneseReadings('4月は、暖かかったですか。') === 'しがつは、暖かかったですか。', 'numeric month orthography normalizes inside a complete answer sentence');
check(DrillAnswer.normalizeJapaneseReadings('４月は、暖かかったですか。') === 'しがつは、暖かかったですか。', 'full-width numeric month orthography normalizes inside a complete answer sentence');
// Homonym guards: ambiguous words must NOT be rewritten by JAPANESE_READINGS
check(DrillAnswer.normalizeJapaneseReadings('入れる') === '入れる', '入れる must not be rewritten to はいれる');
check(DrillAnswer.normalizeJapaneseReadings('案内になる') === '案内になる', '案内になる must not be rewritten');

// ============================================================================
// 2. Practice 9.6 — All 40 rows x 3 styles, variants, diffTokens/findDiff, negatives, Copy/TTS/Translations
// ============================================================================
const p96 = p96Env.internals;
const p96State = p96Env.state;

function getP96Row(id, style) {
  p96.setStyle(style);
  for (let si = 0; si < p96.sections.length; si++) {
    for (const card of p96.rowsFor(si)) {
      for (const r of card) {
        if (r.id === id) return { si, r };
      }
    }
  }
  throw new Error(`P9.6 row not found: ${id}`);
}

const P96_VARIANTS = [
  ['出かけて', ['出掛けて']],
  ['家にいます', ['いえにいます', 'うちにいます']],
  ['家にいる', ['いえにいる', 'うちにいる']],
  ['ひるごはん', ['昼ご飯', '昼ごはん', '昼御飯']],
  ['あさごはん', ['朝ご飯', '朝ごはん', '朝御飯']],
  ['あそびます', ['遊びます']],
  ['あそぶ', ['遊ぶ']],
  ['おふろ', ['お風呂', '御風呂']],
  ['ください', ['下さい']],
  ['友だち', ['友達', 'ともだち']],
  ['まど', ['窓']],
  ['しめました', ['閉めました', '締めました']],
  ['しめます', ['閉めます', '締めます']],
  ['しめた', ['閉めた', '締めた']],
  ['しめる', ['閉める', '締める']],
  ['としょかんの本', ['図書館の本']],
  ['かえしました', ['返しました', '帰しました']],
  ['かえした', ['返した']],
  ['かえしに', ['返しに']],
  ['クラスメートのノート', ['クラスメイトのノート']],
  ['かりました', ['借りました']],
  ['かりた', ['借りた']],
  ['かりに', ['借りに']],
  ['きのう', ['昨日']],
  ['さんぽ', ['散歩']],
  ['いぬのさんぽ', ['犬の散歩']],
  ['うんどう', ['運動']],
  ['かぞく', ['家族']],
  ['へや', ['部屋']],
  ['そうじ', ['掃除']],
  ['Ｔシャツ', ['Tシャツ', 'ティーシャツ']],
  ['せんたく', ['洗濯']],
  ['カタカナ', ['片仮名']],
  ['おぼえました', ['覚えました']],
  ['おぼえた', ['覚えた']],
  ['おぼえていません', ['覚えていません']],
  ['おぼえていない', ['覚えていない']],
  ['おぼえてない', ['覚えてない']],
  ['しゅくだい', ['宿題']],
  ['はじめました', ['始めました', '初めました']],
  ['はじめた', ['始めた']],
  ['はじめていません', ['始めていません']],
  ['はじめていない', ['始めていない']],
  ['はじめてない', ['始めてない']],
  ['かみ', ['髪', '紙']],
  ['きりました', ['切りました']],
  ['きった', ['切った']],
  ['きっていません', ['切っていません']],
  ['きっていない', ['切っていない']],
  ['きってない', ['切ってない']],
  ['わすれました', ['忘れました']],
  ['わすれた', ['忘れた']],
  ['わすれていません', ['忘れていません']],
  ['わすれていない', ['忘れていない']],
  ['わすれてない', ['忘れてない']],
  ['かいました', ['買いました']],
  ['かった', ['買った']],
  ['かっていません', ['買っていません']],
  ['かっていない', ['買っていない']],
  ['かってない', ['買ってない']],
  ['きょうかしょ', ['教科書']],
  ['もってきました', ['持ってきました', '持って来ました']],
  ['もってきた', ['持ってきた', '持って来た']],
  ['もってきていません', ['持ってきていません', '持って来ていません']],
  ['もってきていない', ['持ってきていない', '持って来ていない']],
  ['もってきてない', ['持ってきてない', '持って来てない']],
  ['いません', ['居ません']],
  ['います', ['居ます']],
  ['八時半', ['8時半', '８時半']],
  ['十二時', ['12時', '１２時']],
  ['五時', ['5時', '17時', '５時']],
  ['九時', ['9時', '21時', '９時']],
];

let p96RowCount = 0;
for (const style of ['formal', 'informal', 'casual']) {
  p96.setStyle(style);
  let styleRows = 0;
  for (let si = 0; si < p96.sections.length; si++) {
    for (const card of p96.rowsFor(si)) {
      for (const r of card) {
        styleRows += 1;
        const cands = r.answerRule.accepted;
        const cleanKanji = r.text.replace(/[\[\]⊖]/g, '');
        const cleanHira = r.hira.replace(/[\[\]⊖]/g, '');

        // Both Kanji & Hiragana model sentences must be accepted AND diff-clean
        for (const [kind, sample] of [['kanjiModel', cleanKanji], ['hiraModel', cleanHira]]) {
          const cls = p96.classifyAnswer(sample, r);
          check(cls?.judgment === 'accepted', `P9.6 ${r.id}/${style} ${kind} should be accepted, got ${cls?.judgment}: ${sample}`);
          const d = p96.findDiff(sample, cands, style);
          check(d && d.cost === 0 && d.red.size === 0 && d.gaps.size === 0,
            `P9.6 ${r.id}/${style} ${kind} findDiff false positive: cost=${d?.cost} red=${[...(d?.red || [])]} gaps=${[...(d?.gaps || [])]} input=${sample}`);
        }

        // Apply every matching Kanji / Okurigana / Numeral variant
        for (const [src, dsts] of P96_VARIANTS) {
          if (!cleanKanji.includes(src)) continue;
          for (const dst of dsts) {
            // Avoid accidentally matching 'かった' inside '読まなかった' etc.
            if (src === 'かった' && /なかった/.test(cleanKanji)) continue;
            const variant = cleanKanji.split(src).join(dst);
            const cls = p96.classifyAnswer(variant, r);
            check(cls?.judgment === 'accepted', `P9.6 ${r.id}/${style} variant (${src}->${dst}) should be accepted, got ${cls?.judgment}: ${variant}`);
            const d = p96.findDiff(variant, cands, style);
            check(d && d.cost === 0 && d.red.size === 0 && d.gaps.size === 0,
              `P9.6 ${r.id}/${style} variant (${src}->${dst}) findDiff false positive: cost=${d?.cost} input=${variant}`);
          }
        }

        // Casual progressive non-contracted <-> contracted both ways
        if (style === 'casual' && /([てで])(ない|る|た|なかった)(?=[よ。？]?$)/u.test(cleanKanji)) {
          const expanded = cleanKanji.replace(/([てで])(なかった|ない|る|た)(?=[よ。？]?$)/u, '$1い$2');
          const cls = p96.classifyAnswer(expanded, r);
          check(cls?.judgment === 'accepted', `P9.6 ${r.id}/casual expanded progressive should be accepted: ${expanded}`);
          const d = p96.findDiff(expanded, cands, 'casual');
          check(d && d.cost === 0 && d.red.size === 0 && d.gaps.size === 0,
            `P9.6 ${r.id}/casual expanded progressive findDiff false positive: cost=${d?.cost} input=${expanded}`);
        }
      }
    }
  }
  check(styleRows === 44, `Expected 44 P9.6 drill rows in ${style}, got ${styleRows}`);
  p96RowCount += styleRows;
}
check(p96RowCount === 132, `Expected 132 P9.6 drill rows across 3 styles, got ${p96RowCount}`);

// All 4 Casual progressive contraction pairs (bidirectional check on canonicalizeCasualProgressive)
for (const [contracted, full] of [
  ['食べてる', '食べている'], ['食べてた', '食べていた'], ['食べてない', '食べていない'], ['食べてなかった', '食べていなかった'],
  ['飲んでる', '飲んでいる'], ['飲んでた', '飲んでいた'], ['飲んでない', '飲んでいない'], ['飲んでなかった', '飲んでいなかった'],
]) {
  check(DrillAnswer.canonicalizeCasualProgressive(contracted) === full, `canonicalize(${contracted}) === ${full}`);
  check(DrillAnswer.canonicalizeCasualProgressive(full) === full, `canonicalize(${full}) === ${full}`);
}

// Destination particle helper unit checks (DrillAnswer.expandDestinationParticles)
{
  const exp1 = DrillAnswer.expandDestinationParticles(['もう、五時ですよ。うちに、帰ってください。'], ['うちに']);
  check(exp1.includes('もう、五時ですよ。うちに、帰ってください。') && exp1.includes('もう、五時ですよ。うちへ、帰ってください。'),
    `expandDestinationParticles(うちに) failed: ${JSON.stringify(exp1)}`);
  const exp2 = DrillAnswer.expandDestinationParticles(['今日、学校へ、もってきましたか。'], ['学校へ']);
  check(exp2.includes('今日、学校に、もってきましたか。') && exp2.includes('今日、学校へ、もってきましたか。'),
    `expandDestinationParticles(学校へ) reverse failed: ${JSON.stringify(exp2)}`);
  const expNone = DrillAnswer.expandDestinationParticles(['家にいます。'], []);
  check(expNone.length === 1 && expNone[0] === '家にいます。', 'expandDestinationParticles with empty targets must be a no-op');
}

// Item 1: Destination/direction に⇄へ on dr1-3-q & dr5-4-q (all 3 styles) + negative guards
{
  const dr13Cases = [
    ['formal', 'もう5時ですよ うちへ帰ってください'],
    ['formal', 'もう五時です。家へ帰ってください。'],
    ['informal', 'もう5時だ うちへ帰って'],
    ['informal', 'もう五時だ。家へ帰って。'],
    ['casual', 'もう5時だよ うちへ帰って'],
    ['casual', 'もう五時だよ。家へ帰って。'],
  ];
  for (const [style, inp] of dr13Cases) {
    const { r } = getP96Row('dr1-3-q', style);
    check(p96.classifyAnswer(inp, r)?.judgment === 'accepted', `dr1-3-q/${style} "${inp}" should be accepted`);
    const d = p96.findDiff(inp, r.answerRule.accepted, style);
    check(d && d.cost === 0 && d.red.size === 0 && d.gaps.size === 0, `dr1-3-q/${style} "${inp}" findDiff should be 0`);
  }

  const dr54Cases = [
    ['formal', '今日、学校へ、きょうかしょを、もってきましたか。'],
    ['formal', '今日学校へ教科書を持ってきましたか'],
    ['informal', '今日学校へ教科書を持ってきた？'],
    ['casual', '今日学校へ教科書持ってきた？'],
  ];
  for (const [style, inp] of dr54Cases) {
    const { r } = getP96Row('dr5-4-q', style);
    check(p96.classifyAnswer(inp, r)?.judgment === 'accepted', `dr5-4-q/${style} "${inp}" should be accepted`);
    const d = p96.findDiff(inp, r.answerRule.accepted, style);
    check(d && d.cost === 0 && d.red.size === 0 && d.gaps.size === 0, `dr5-4-q/${style} "${inp}" findDiff should be 0`);
  }

  // Negative guards: static location / enter / recipient / purpose must NOT accept へ
  for (const [rowId, badInput] of [
    ['dr1-1-a', 'まだ、八時半です。もうちょっと、家へいます。'],
    ['dr1-4-q', 'もう、九時ですよ。おふろへ、入ってください。'],
    ['dr2-1-q', 'もう、友だちへ、電話しましたか。'],
    ['dr2-3-a', 'いいえ、まだです。今、かえしへ行きます。'],
    ['dr2-4-a', 'いいえ、まだです。今、かりへ行きます。'],
  ]) {
    const { r } = getP96Row(rowId, 'formal');
    check(p96.classifyAnswer(badInput, r)?.judgment !== 'accepted', `${rowId} must NOT accept non-destination へ: ${badInput}`);
  }
}

// Punctuation-less ですよ in Dr1 Formal
{
  const { r } = getP96Row('dr1-2-q', 'formal');
  const inp = 'もう12時ですよ昼ご飯を食べてください';
  check(p96.classifyAnswer(inp, r)?.judgment === 'accepted', 'dr1-2-q punctuation-less ですよ should be accepted');
  const d = p96.findDiff(inp, r.answerRule.accepted, 'formal');
  check(d && d.cost === 0 && d.red.size === 0 && d.gaps.size === 0, 'dr1-2-q punctuation-less ですよ findDiff should be 0');
}

// Dr2 short response -> Incomplete (prefix of full answer)
{
  const { r } = getP96Row('dr2-3-a', 'formal');
  check(p96.classifyAnswer('いいえ、まだです。', r)?.judgment === 'incomplete', 'dr2-3-a short answer いいえ、まだです。 should be incomplete');
}

// Mid-sentence よ / ね must NOT be dropped by diffTokens()
{
  const yomi = p96.diffTokens('よみましたか', 'formal').tokens.map(t => t.value).join('');
  check(yomi === 'よみましたか', `diffTokens('よみましたか') => "${yomi}" (must preserve よ)`);
  const nemasu = p96.diffTokens('ねます', 'formal').tokens.map(t => t.value).join('');
  check(nemasu === 'ねます', `diffTokens('ねます') => "${nemasu}" (must preserve ね)`);
}

// Item 2 & Real-device Copy log regressions (Dr2-3 A 返しに/帰しに/開始に row-scoped & Dr3-1 q1/q2)
{
  for (const [style, inp] of [
    ['formal', 'いいえ まだです 今返しに行きます'],
    ['formal', 'いいえ まだです 今帰しに行きます'],
    ['formal', 'いいえ まだです 今開始に行きます'],
    ['formal', 'いいえ まだです 今開始に 行きます'],
    ['informal', 'まだだ 今開始に行く'],
    ['casual', 'ううん まだだよ 今開始に行くね'],
  ]) {
    const { r: dr23a } = getP96Row('dr2-3-a', style);
    check(p96.classifyAnswer(inp, dr23a)?.judgment === 'accepted', `Dr2-3 A/${style} "${inp}" should be accepted`);
    const d = p96.findDiff(inp, dr23a.answerRule.accepted, style, dr23a.id);
    check(d && d.cost === 0 && d.red.size === 0 && d.gaps.size === 0, `Dr2-3 A/${style} "${inp}" findDiff should be 0`);
  }

  const { r: dr23a } = getP96Row('dr2-3-a', 'formal');
  for (const [mis23, expectedCopy, forbiddenChar] of [
    ['いい山田です 今返しに行きます', 'いい＿山田です 今返しに行きます', '返'],
    ['いい山田です 今開始に行きます', 'いい＿山田です 今開始に行きます', '開'],
  ]) {
    check(p96.classifyAnswer(mis23, dr23a)?.judgment === 'mismatch', `Dr2-3 A "${mis23}" should be mismatch`);
    const d23 = p96.findDiff(mis23, dr23a.answerRule.accepted, 'formal', dr23a.id);
    const m23 = p96.copyRawWithMissingMarkers(mis23, d23);
    check(!m23.includes('＿' + forbiddenChar) && ![...d23.red].map(i => d23.chars[i]).includes(forbiddenChar),
      `Dr2-3 A must NOT flag ${forbiddenChar} as red/missing, got: ${m23}`);
    check(m23 === expectedCopy, `Dr2-3 A marked copy expected "${expectedCopy}", got "${m23}"`);
  }

  // Negative guards for row-scoped 開始に: non-行く verb on dr2-3-a & any other row must NOT rewrite 開始に
  check(p96.classifyAnswer('いいえ まだです 今開始にします', dr23a)?.judgment !== 'accepted',
    'Dr2-3 A must NOT accept 開始にします (wrong verb)');
  const { r: dr44q } = getP96Row('dr4-4-q', 'formal');

  // Dr4-2 Q/A 選択 -> せんたく row-scoped regression
  for (const [rowId, inp] of [
    ['dr4-2-q', 'もうTシャツを選択しましたか'],
    ['dr4-2-a', 'いいえ、まだ選択していません'],
  ]) {
    const { r: dr42 } = getP96Row(rowId, 'formal');
    check(p96.classifyAnswer(inp, dr42)?.judgment === 'accepted', `${rowId} "${inp}" should be accepted`);
    const d42 = p96.findDiff(inp, dr42.answerRule.accepted, 'formal', dr42.id);
    check(d42 && d42.cost === 0 && d42.red.size === 0 && d42.gaps.size === 0, `${rowId} "${inp}" findDiff should be 0`);
  }
  // Negative guard: 選択 on non-dr4-2 row must NOT be rewritten to せんたく
  check(p96.classifyAnswer('もう選択しましたか', dr44q)?.judgment !== 'accepted',
    'dr4-4-q must NOT rewrite 選択 to せんたく');

  // Mismatch missing markers on corrected display text (Dr2-3 A & Dr4-2 Q/A)
  const { r: dr42qRow } = getP96Row('dr4-2-q', 'formal');
  const { r: dr42aRow } = getP96Row('dr4-2-a', 'formal');
  const d42qMis = p96.findDiff('もうTシャツをせんたくしたか', dr42qRow.answerRule.accepted, 'formal', dr42qRow.id);
  const got42q = p96.copyRawWithMissingMarkers('もうTシャツをせんたくしたか', d42qMis);
  check(got42q === 'もうTシャツをせんたく＿したか', `Dr4-2 Q mismatch marker must align with せんたく, got: ${got42q}`);
  const d42aMis = p96.findDiff('いいえ、せんたくしていません', dr42aRow.answerRule.accepted, 'formal', dr42aRow.id);
  const got42a = p96.copyRawWithMissingMarkers('いいえ、せんたくしていません', d42aMis);
  check(got42a === 'いいえ、＿せんたくしていません', `Dr4-2 A mismatch marker must align with せんたく, got: ${got42a}`);
  check(p96.classifyAnswer('もう、しゅくだいを、開始しましたか。', dr44q)?.judgment !== 'accepted',
    'Dr4-4 Q must NOT accept 開始しましたか');
  const { r: dr24a } = getP96Row('dr2-4-a', 'formal');
  check(p96.classifyAnswer('いいえ まだです 今開始に行きます', dr24a)?.judgment !== 'accepted',
    'Dr2-4 A must NOT accept 開始に行きます');
  const dNon23 = p96.findDiff('今開始に行きます', ['今かえしに行きます'], 'formal', 'dr2-4-a');
  check(dNon23 && dNon23.cost > 0 && dNon23.red.size > 0,
    'findDiff must NOT treat 開始に as かえしに outside dr2-3-a');

  // Dr2–5: style-specific negative responses and permitted first clauses
  for (const [rowId, style, sample] of [
    ['dr2-1-a', 'formal', 'まだです 今電話します'],
    ['dr2-1-a', 'casual', 'まだだよ 今電話するね'],
    ['dr2-1-a', 'casual', 'まだだ 今電話するね'],
    ['dr2-1-a', 'casual', 'まだだ 今電話する'],
    ['dr2-1-a', 'informal', 'まだ 今電話する'],
    ['dr2-2-a', 'casual', 'まだ 今閉める'],
    ['dr2-2-a', 'casual', 'ううん まだ 今閉める'],
    ['dr2-2-a', 'casual', 'いや まだだ 今閉めるね'],
    ['dr2-3-a', 'casual', 'まだだよ 今開始に行くね'],
    ['dr2-3-a', 'casual', 'まだ 今返しに行く'],
    ['dr3-4-a', 'formal', 'まだ話していません'],
    ['dr4-4-a', 'formal', 'まだ始めていません'],
    ['dr5-4-a', 'formal', '持ってきていません'],
    ['dr5-4-a', 'informal', 'いいえ 持ってきていない'],
  ]) {
    const { r } = getP96Row(rowId, style);
    check(p96.classifyAnswer(sample, r)?.judgment === 'accepted',
      `Response-word / Dr2 flexibility ${rowId}/${style} "${sample}" should be accepted, got ${p96.classifyAnswer(sample, r)?.judgment}`);
    const d = p96.findDiff(sample, r.answerRule.accepted, style, r.id);
    check(d && d.cost === 0 && d.red.size === 0 && d.gaps.size === 0,
      `Response-word / Dr2 flexibility ${rowId}/${style} "${sample}" findDiff should be 0`);
  }

  // Responses with forbidden particles, word choice, or polarity must be Mismatch
  for (const [rowId, style, badSample] of [
    ['dr2-1-a', 'informal', 'まだだよ 今電話するね'],
    ['dr2-4-a', 'casual', 'いえ まだだよ 今借りに行くね'],
    ['dr5-4-a', 'casual', 'いいえ 持ってきてない'],
    ['dr2-4-a', 'casual', 'はい まだだよ 今借りに行くね'],
    ['dr2-4-a', 'casual', 'うん まだだよ 今借りに行くね'],
    ['dr2-2-a', 'casual', 'うん まだだよ 今閉めるね'],
    ['dr2-2-a', 'casual', 'うんまだ 今閉める'],
    ['dr2-1-a', 'formal', 'はい まだです 今電話します'],
    ['dr3-4-a', 'formal', 'はい まだ話していません'],
    ['dr5-4-a', 'casual', 'はい 持ってきてない'],
    ['dr5-4-a', 'casual', 'うん 持ってきてない'],
    ['dr5-4-a', 'formal', 'はい'],
    ['dr5-4-a', 'casual', 'うん'],
    ['dr2-2-a', 'casual', 'いえ'],
  ]) {
    const { r } = getP96Row(rowId, style);
    check(p96.classifyAnswer(badSample, r)?.judgment === 'mismatch',
      `Polarity contradiction ${rowId}/${style} "${badSample}" must be mismatch, got ${p96.classifyAnswer(badSample, r)?.judgment}`);
  }

  // Standalone negative response words remain Incomplete
  for (const [rowId, style, solo] of [
    ['dr2-1-a', 'casual', 'ううん'],
    ['dr2-1-a', 'formal', 'いいえ'],
    ['dr2-2-a', 'casual', 'いいや'],
    ['dr3-4-a', 'formal', 'いいえ'],
    ['dr4-4-a', 'casual', 'ううん'],
    ['dr5-4-a', 'informal', 'いや'],
  ]) {
    const { r } = getP96Row(rowId, style);
    check(p96.classifyAnswer(solo, r)?.judgment === 'incomplete',
      `Standalone negative response word ${rowId}/${style} "${solo}" must be incomplete, got ${p96.classifyAnswer(solo, r)?.judgment}`);
  }

  // Affirmative polarity branch guard (accepts はい/うん/omitted, rejects いいえ/いえ/ううん/いや)
  {
    const posCands = p96State.styleAnswerCandidates(
      { id: 'synthetic-pos-a', qa: 'answer', cueIds: ['hai'], answerRule: { type: 'exact', accepted: ['はい、もう、食べました。'] } },
      'formal'
    );
    check(posCands.includes('もう、食べました。') && posCands.includes('はい、もう、食べました。') && posCands.includes('うん、もう、食べました。'),
      `Affirmative polarity must include omitted/はい/うん: ${JSON.stringify(posCands)}`);
    check(!posCands.some(c => /^(?:いいえ|いいや|いえ|ううん|いや)/.test(c)),
      `Affirmative polarity must NOT include negative response words: ${JSON.stringify(posCands)}`);
  }

  // Dr3-3 Q1 / A: 運動する / 運動をする both accepted across all 3 styles & Q1 model unified without を
  {
    const { r: q1F } = getP96Row('dr3-3-q1', 'formal');
    check(q1F.text === 'きのう、ジムで、うんどうしませんでしたね。', `dr3-3-q1 formal model expected without を, got "${q1F.text}"`);
    for (const [rowId, style, sample] of [
      ['dr3-3-q1', 'formal', 'きのうジムで運動しませんでしたね'],
      ['dr3-3-q1', 'formal', 'きのうジムで運動をしませんでしたね'],
      ['dr3-3-q1', 'informal', 'きのうジムで運動しなかった'],
      ['dr3-3-q1', 'informal', 'きのうジムで運動をしなかった'],
      ['dr3-3-q1', 'casual', 'きのうジムで運動しなかったね'],
      ['dr3-3-q1', 'casual', 'きのうジムで運動をしなかったね'],
      ['dr3-3-a', 'formal', 'いいえ まだ運動していません'],
      ['dr3-3-a', 'formal', 'いいえ まだ運動をしていません'],
      ['dr3-3-a', 'informal', 'まだ運動していない'],
      ['dr3-3-a', 'informal', 'まだ運動をしていない'],
      ['dr3-3-a', 'casual', 'ううん まだ運動してないよ'],
      ['dr3-3-a', 'casual', 'ううん まだ運動をしてないよ'],
    ]) {
      const { r } = getP96Row(rowId, style);
      check(p96.classifyAnswer(sample, r)?.judgment === 'accepted',
        `Dr3-3 運動(を)する ${rowId}/${style} "${sample}" should be accepted`);
      const d = p96.findDiff(sample, r.answerRule.accepted, style, r.id);
      check(d && d.cost === 0 && d.red.size === 0 && d.gaps.size === 0,
        `Dr3-3 運動(を)する ${rowId}/${style} "${sample}" findDiff should be 0`);
    }
  }

  // Dr1 1st-sentence final particles (だ/だよ/だね/だよね) across all Dr1 items (Informal/Casual) + 食べた mismatch guard
  for (const [rowId, style, sample] of [
    ['dr1-2-q', 'casual', 'もう12時だね 昼ご飯 食べて'],
    ['dr1-2-q', 'casual', 'もう12時だよね 昼ご飯 食べて'],
    ['dr1-2-q', 'casual', 'もう12時だ 昼ご飯 食べて'],
    ['dr1-2-q', 'casual', 'もう12時だよ 昼ご飯 食べて'],
    ['dr1-2-q', 'informal', 'もう12時だ 昼ご飯を食べて'],
    ['dr1-1-q', 'casual', 'もう8時半だね 出かけて'],
    ['dr1-3-q', 'casual', 'もう5時だね うちへ帰って'],
    ['dr1-4-q', 'casual', 'もう9時だよね お風呂に入って'],
    ['dr1-1-a', 'casual', 'まだ8時半だね もうちょっと家にいるよ'],
    ['dr1-2-a', 'informal', 'まだ12時だ もうちょっと仕事する'],
  ]) {
    const { r } = getP96Row(rowId, style);
    check(p96.classifyAnswer(sample, r)?.judgment === 'accepted',
      `Dr1 1st-sentence particle ${rowId}/${style} "${sample}" should be accepted, got ${p96.classifyAnswer(sample, r)?.judgment}`);
    const d = p96.findDiff(sample, r.answerRule.accepted, style, r.id);
    check(d && d.cost === 0 && d.red.size === 0 && d.gaps.size === 0,
      `Dr1 1st-sentence particle ${rowId}/${style} "${sample}" findDiff should be 0`);
  }
  {
    const { r: dr12qC } = getP96Row('dr1-2-q', 'casual');
    check(p96.classifyAnswer('もう12時だね 昼ご飯 食べた', dr12qC)?.judgment === 'mismatch',
      'Dr1-2 Q casual 食べた must be mismatch (2nd sentence imperative required)');
    const { r: dr12qI } = getP96Row('dr1-2-q', 'informal');
    check(p96.classifyAnswer('もう12時だ 昼ご飯を食べた', dr12qI)?.judgment === 'mismatch',
      'Dr1-2 Q informal 食べた must be mismatch');
  }

  for (const [id, formalFirst, formalSecond, informalFirst, informalSecond] of [
    ['dr1-2-q', 'もう、十二時です', 'ひるごはんを、食べてください。', 'もう、十二時だ', 'ひるごはんを、食べて。'],
    ['dr2-1-a', 'まだです', '今、電話します。', 'まだだ', '今、電話する。']
  ]) {
    const { r: formal } = getP96Row(id, 'formal');
    const { r: informal } = getP96Row(id, 'informal');
    for (const particle of ['', 'よ', 'ね', 'よね']) {
      const formalText = `${formalFirst}${particle}。${formalSecond}`;
      const informalText = `${informalFirst}${particle}。${informalSecond}`;
      check(p96.classifyAnswer(formalText, formal)?.judgment === 'accepted',
        `${id} accepts Formal first clause: ${formalText}`);
      const diff = p96.findDiff(formalText, formal.answerRule.accepted, formal.style, formal.id);
      check(diff?.cost === 0, `${id} shows no diff for accepted Formal first clause: ${formalText}`);
      check(p96.classifyAnswer(informalText, informal)?.judgment === (particle ? 'mismatch' : 'accepted'),
        `${id} allows only the particle-free Informal first clause: ${informalText}`);
    }
  }

  // Informal clause boundaries, response vocabulary and partial answers.
{
  for (const [id, sample] of [
    ['dr1-2-q', 'もう12時だね 昼ご飯を食べて'],
    ['dr1-2-a', 'まだ12時だね。もうちょっと仕事する'],
    ['dr2-1-a', 'まだだよ。今電話する']
  ]) {
    const { r } = getP96Row(id, 'informal');
    check(p96.classifyAnswer(sample, r)?.judgment === 'mismatch', `Informal particle must mismatch: ${sample}`);
    const diff = p96.findDiff(sample, r.answerRule.accepted, r.style, r.id);
    check([...diff.red].some(index => /[よね]/.test(diff.chars[index])), `Informal particle must appear in diff: ${sample}`);
  }
  const { r } = getP96Row('dr2-1-a', 'informal');
  for (const sample of ['まだ', 'まだだ']) {
    check(p96.classifyAnswer(sample, r)?.judgment === 'incomplete', `D2 first clause is incomplete: ${sample}`);
    check(p96.classifyAnswer(sample + '。今電話する', r)?.judgment === 'accepted', `D2 complete reply: ${sample}`);
  }
  for (const sample of ['まだだ。今電話した', 'まだ。今閉める']) {
    check(p96.classifyAnswer(sample, r)?.judgment === 'mismatch', `D2 wrong action or tense: ${sample}`);
  }
  for (const [style, accepted, rejected] of [
    ['formal', ['いいえ', 'いいや'], ['ううん', 'いや']],
    ['informal', ['いいえ', 'いや'], ['ううん', 'いいや']],
    ['casual', ['ううん', 'いや'], ['いいえ', 'いいや']]
  ]) {
    const { r } = getP96Row('dr2-1-a', style);
    const body = style === 'formal' ? 'まだです。今電話します' : 'まだだ。今電話する';
    for (const word of accepted) check(p96.classifyAnswer(word + '、' + body, r)?.judgment === 'accepted',
      `P9.6 accepted ${style} response: ${word}`);
    for (const word of rejected) check(p96.classifyAnswer(word + '、' + body, r)?.judgment === 'mismatch',
      `P9.6 rejected ${style} response: ${word}`);
    for (const word of [...accepted, ...rejected]) check(p96.classifyAnswer(word + '。', r)?.reason === 'response_word_only',
      `P9.6 standalone ${word} must be incomplete in ${style}`);
  }
}

// Dr3-1 q1 & q2 split regression checks
  const { r: dr31q1 } = getP96Row('dr3-1-q1', 'formal');
  check(p96.classifyAnswer('きのう、新聞を、読みませんでしたね。', dr31q1)?.judgment === 'accepted', 'Dr3-1 q1 exact accepted');
  check(p96.classifyAnswer('きのう、新聞を、読みませんでしたね？', dr31q1)?.judgment === 'accepted', 'Dr3-1 q1 with ？ accepted');
  const mis31q1 = '昨日新聞は読みませんでしたね';
  check(p96.classifyAnswer(mis31q1, dr31q1)?.judgment === 'mismatch', 'Dr3-1 q1 particle mismatch');
  const d31q1 = p96.findDiff(mis31q1, dr31q1.answerRule.accepted, 'formal');
  const m31q1 = p96.copyRawWithMissingMarkers(mis31q1, d31q1);
  const red31q1 = [...d31q1.red].map(i => d31q1.chars[i]);
  check(!m31q1.startsWith('＿昨日') && !red31q1.includes('昨') && !red31q1.includes('日') && red31q1.includes('は'),
    `Dr3-1 q1 diff wrong: marked="${m31q1}" red=${red31q1}`);

  const { r: dr31q2 } = getP96Row('dr3-1-q2', 'formal');
  check(p96.classifyAnswer('今日は、もう、読みましたか。', dr31q2)?.judgment === 'accepted', 'Dr3-1 q2 exact accepted');
  const mis31q2 = '今日もう読みましたか';
  check(p96.classifyAnswer(mis31q2, dr31q2)?.judgment === 'mismatch', 'Dr3-1 q2 missing は mismatch');
  const d31q2 = p96.findDiff(mis31q2, dr31q2.answerRule.accepted, 'formal');
  const m31q2 = p96.copyRawWithMissingMarkers(mis31q2, d31q2);
  check(m31q2 === '今日＿もう読みましたか', `Dr3-1 q2 marked copy expected "今日＿もう読みましたか", got "${m31q2}"`);
}

// Classify all four D3 pairs and the mixed Example with explicit speech-act metadata.
{
  for (let number = 1; number <= 4; number++) {
    const q1Id = `dr3-${number}-q1`;
    const q2Id = `dr3-${number}-q2`;
    const { r: confirmation } = getP96Row(q1Id, 'formal');
    const { r: question } = getP96Row(q2Id, 'formal');
    const withQuestionMark = text => text.replace(/。$/, '？');
    check(p96.classifyAnswer(confirmation.text, confirmation)?.judgment === 'accepted' &&
      p96.classifyAnswer(withQuestionMark(confirmation.text), confirmation)?.judgment === 'accepted',
    `D3 confirmation accepts both endings: ${q1Id}`);
    check(p96.classifyAnswer(question.text.replace(/か。$/, '？'), question)?.judgment === 'mismatch',
      `D3 normal Formal question requires か: ${q2Id}`);
    const { r: informal } = getP96Row(q2Id, 'informal');
    const { r: casual } = getP96Row(q2Id, 'casual');
    check(p96.classifyAnswer(informal.text, informal)?.judgment === 'accepted' &&
      p96.classifyAnswer(informal.text.replace(/か？$/, '？'), informal)?.judgment === 'accepted',
    `D3 Informal question accepts both with and without か: ${q2Id}`);
    check(p96.classifyAnswer(casual.text.replace(/？$/, 'か？'), casual)?.judgment === 'mismatch',
      `D3 Casual question rejects か: ${q2Id}`);
  }
  p96.setStyle('formal');
  const spec = p96.sections[2].example[0];
  const example = p96.makeRow(spec.id, spec);
  const body = example.text.replace(/[\[\]]/g, '');
  check(p96.classifyAnswer(body, example)?.judgment === 'accepted' &&
    p96.classifyAnswer(body.replace('ね。', 'ね？'), example)?.judgment === 'accepted',
  'D3 mixed Example accepts its first confirmation with either punctuation');
  check(p96.classifyAnswer(body.replace(/か。$/, '？'), example)?.judgment === 'mismatch',
    'D3 mixed Example still requires か in the final clause');
}

// Item 3: Drill 3 3-row structure invariant checks (4 cards x 3 rows, 今日は、もう〜, ⊖ placement)
{
  const dr3Cards = p96.sections[2].cards;
  check(dr3Cards.length === 4, `Expected 4 Drill 3 cards, got ${dr3Cards.length}`);
  dr3Cards.forEach((card, idx) => {
    const n = idx + 1;
    check(card.length === 3, `Drill 3 card ${n} must have 3 rows, got ${card.length}`);
    check(card[0].id === `dr3-${n}-q1` && card[1].id === `dr3-${n}-q2` && card[2].id === `dr3-${n}-a`,
      `Drill 3 card ${n} IDs mismatch: ${card.map(x => x.id)}`);
    check(card[1].model.startsWith('今日は、もう、'), `dr3-${n}-q2 model must start with 今日は、もう、: ${card[1].model}`);
    check(card[1].kind === '' && card[1].kindSpacer === 'Q' && card[1].copyKind === 'Q',
      `dr3-${n}-q2 spacer/copyKind metadata mismatch`);
  });
}

// Negative / false-acceptance guards
{
  const { r: dr11q } = getP96Row('dr1-1-q', 'formal');
  check(p96.classifyAnswer('もう、8時30分ですよ。出かけてください。', dr11q)?.judgment !== 'accepted', '8時30分 must NOT be accepted for 八時半');
  check(p96.classifyAnswer('まだ、八時半ですよ。出かけてください。', dr11q)?.judgment !== 'accepted', 'まだ must NOT be accepted for もう');
  const { r: dr31a } = getP96Row('dr3-1-a', 'formal');
  check(p96.classifyAnswer('はい、もう、読みました。', dr31a)?.judgment !== 'accepted', 'Affirmative/past must NOT be accepted for negative present-state');
  check(p96.classifyAnswer('いいえ、まだ、読んでない。', dr31a)?.judgment !== 'accepted', 'Contracted てない must NOT be accepted in Formal');
  const { r: dr31aInf } = getP96Row('dr3-1-a', 'informal');
  check(p96.classifyAnswer('まだ、読んでない。', dr31aInf)?.judgment !== 'accepted', 'Contracted てない must NOT be accepted in Informal');
  const { r: dr22q } = getP96Row('dr2-2-q', 'formal');
  check(p96.classifyAnswer('もう、まどを、あけましたか。', dr22q)?.judgment !== 'accepted', 'Wrong verb あけましたか must NOT be accepted');
}

// Model style expectations (Ex1/2, Dr1/2, Dr3-4-q1/q2)
{
  check(p96.makeRow('dr3-4-q1', p96.sections[2].cards[3][0]).text.includes('話しませんでしたね'), 'dr3-4-q1 formal');
  check(p96.makeRow('dr3-4-q2', p96.sections[2].cards[3][1]).text === '今日は、もう、話しましたか。', 'dr3-4-q2 formal');
  p96.setStyle('informal');
  check(p96.makeRow('dr3-4-q1', p96.sections[2].cards[3][0]).text.includes('話さなかった。'), 'dr3-4-q1 informal must be 話さなかった (not 話しなかった)');
  check(p96.makeRow('dr3-4-q2', p96.sections[2].cards[3][1]).text === '今日は、もう、話したか？', 'dr3-4-q2 informal');
  check(p96.makeRow('dr1-1-q', p96.sections[0].cards[0][0]).text === 'もう、八時半だ。出かけて。', 'dr1-1-q informal');
  check(p96.makeRow('dr2-ex-a', p96.sections[1].example[1]).text === '[まだだ]。今、作る。', 'dr2-ex-a informal');
  p96.setStyle('casual');
  check(p96.makeRow('dr3-4-q1', p96.sections[2].cards[3][0]).text.includes('話さなかったね。'), 'dr3-4-q1 casual');
  check(p96.makeRow('dr3-4-q2', p96.sections[2].cards[3][1]).text === '今日は、もう、話した？', 'dr3-4-q2 casual');
  check(p96.makeRow('dr1-ex-q', p96.sections[0].example[0]).text === '[もう]、八時だよ。おきて。', 'dr1-ex-q casual');
  check(p96.makeRow('dr2-3-a', p96.sections[1].cards[2][1]).text === 'ううん、まだだよ。今、かえしに行くね。', 'dr2-3-a casual');
  p96.setStyle('formal');
}

// TTS speechText() checks (bracket/⊖ stripping, kanji conversion, ううん pause, scriptMode invariance)
{
  const ttsFormal = p96.speechText('[もう]、八時ですよ。おきてください。');
  check(!/[\[\]⊖]/.test(ttsFormal) && ttsFormal.includes('起きてください'), `TTS formal: ${ttsFormal}`);
  const ttsCasual = p96.speechText('ううん、まだ、飲ん[でいません]。');
  check(ttsCasual.startsWith('ううんん、') && !/[\[\]⊖]/.test(ttsCasual), `TTS casual ううんん: ${ttsCasual}`);
  const exSpec = p96.sections[2].example[0];
  p96.setScript('kanji');
  const ttsK = p96.speechText(p96.makeRow(exSpec.id, exSpec).text);
  p96.setScript('hiragana');
  const ttsH = p96.speechText(p96.makeRow(exSpec.id, exSpec).text);
  check(ttsK === ttsH && !/[\[\]⊖]/.test(ttsK), 'TTS text must be invariant across scriptMode');
  p96.setScript('kanji');
}

// Translations: Ex3-Q 2 sentences + all 44 drill rows x 5 languages
{
  const langs = ['en', 'de', 'it', 'fr', 'es'];
  for (const key of ['dr3-ex-q-1', 'dr3-ex-q-2']) {
    for (const lang of langs) {
      check(Boolean(p96.P96_TRANSLATIONS[key]?.[lang]?.trim()), `Missing P96 translation ${key}.${lang}`);
    }
  }
  for (const sec of p96.sections) {
    for (const card of sec.cards) {
      for (const item of card) {
        for (const lang of langs) {
          check(Boolean(p96.P96_TRANSLATIONS[item.id]?.[lang]?.trim()), `Missing P96 translation ${item.id}.${lang}`);
        }
      }
    }
  }
}

// Copy headers, saved-style ＿ stability across style switch, empty STT exclusion, Dr3 3-row Copy labels
{
  for (let i = 0; i < p96.COPY82_HEADERS.length; i++) {
    const h = p96.COPY82_HEADERS[i];
    check(h.startsWith('Practice 9.6 — '), `COPY82_HEADERS[${i}] must start with "Practice 9.6 — ", got "${h}"`);
    check(!h.includes('Practice 0.0') && !h.includes('undefined'), `COPY82_HEADERS[${i}] must not contain Practice 0.0 or undefined: "${h}"`);
  }
  p96State.saved.clear();
  const { si, r: r1 } = getP96Row('dr3-1-q1', 'formal');
  p96State.saved.set(p96State.keyFor(r1), {
    raw: '昨日新聞は読みませんでしたね',
    judgment: 'mismatch',
    status: 'mismatch',
    style: 'formal',
    answerCandidates: [...r1.answerRule.accepted],
  });
  const { r: r2 } = getP96Row('dr3-1-q2', 'formal');
  p96State.saved.set(p96State.keyFor(r2), {
    raw: '今日もう読みましたか',
    judgment: 'mismatch',
    status: 'mismatch',
    style: 'formal',
    answerCandidates: [...r2.answerRule.accepted],
  });
  // Add an empty STT entry that must be excluded
  const { r: rEmpty } = getP96Row('dr3-1-a', 'formal');
  p96State.saved.set(p96State.keyFor(rEmpty), { raw: '   ', judgment: null, status: null });

  const copyFormal = p96State.buildCumulativeCopyText82(si);
  p96.setStyle('casual');
  const copyAfterSwitch = p96State.buildCumulativeCopyText82(si);
  check(copyFormal === copyAfterSwitch, 'Copy output must stay invariant after speech style switch');
  check(copyFormal.includes('Practice 9.6 — Drill 3:'), 'Copy header must say Practice 9.6');
  check(copyFormal.includes('1. Q: 🔥 昨日新聞は読みませんでしたね'), `Unexpected Copy line 1:\n${copyFormal}`);
  check(copyFormal.includes('2. Q: 🔥 今日＿もう読みましたか'), `Unexpected Copy line 2:\n${copyFormal}`);
  check(!copyFormal.includes('3. A:'), 'Empty STT entry must be excluded from Copy');
  p96.setStyle('formal');
}

// ============================================================================
// 3. Practice 0.0 — All rows x 3 styles + Casual non-contracted + diffTokens/findDiff
// ============================================================================
const p00Env = loadPageInVm(
  'practice0.0.js',
  '{ sections, displayKana, comparisonKana, hira, normalizeToken, diffTokens, findDiff, classifyAnswer, copyRawWithMissingMarkers, makeRow, rowsFor, setStyle: s => { speechStyle = s; } }'
);
const p00 = p00Env.internals;
const p00State = p00Env.state;

const P00_VARIANTS = [
  ['はじめます', ['始めます']],
  ['はじめる', ['始める']],
  ['飲みました', ['のみました']],
  ['飲んでいません', ['のんでいません', '飲んで居ません']],
  ['飲んでいない', ['のんでいない', '飲んで居ない']],
  ['飲んでない', ['のんでない', '飲んでいない', 'のんでいない']],
  ['住んでいます', ['すんでいます', '住んで居ます']],
  ['住んでいる', ['すんでいる', '住んで居る']],
  ['住んでる', ['すんでる', '住んでいる', 'すんでいる']],
];

for (const style of ['formal', 'informal', 'casual']) {
  p00.setStyle(style);
  for (const ynChoice of ['yes', 'no']) {
    p00State.choices.set('dr2-1-a', ynChoice);
    for (let si = 0; si < p00.sections.length; si++) {
      for (const card of p00.rowsFor(si)) {
        for (const r of card) {
          // Dynamic rows can intentionally be locked until a learner selects
          // an answer. They have no answerRule and are covered by selection tests.
          if (!r.answerRule) continue;
          const cands = r.answerRule.accepted;
          const cleanKanji = r.text;
          const cleanHira = r.hira;
          for (const [kind, sample] of [['kanjiModel', cleanKanji], ['hiraModel', cleanHira]]) {
            const cls = p00.classifyAnswer(sample, r);
            check(cls?.judgment === 'accepted', `P0.0 ${r.id}(${ynChoice})/${style} ${kind} should be accepted, got ${cls?.judgment}: ${sample}`);
            const d = p00.findDiff(sample, cands, style);
            check(d && d.cost === 0 && d.red.size === 0 && d.gaps.size === 0,
              `P0.0 ${r.id}(${ynChoice})/${style} ${kind} findDiff false positive: cost=${d?.cost} input=${sample}`);
          }
          for (const [src, dsts] of P00_VARIANTS) {
            if (!cleanKanji.includes(src)) continue;
            for (const dst of dsts) {
              const variant = cleanKanji.split(src).join(dst);
              const cls = p00.classifyAnswer(variant, r);
              check(cls?.judgment === 'accepted', `P0.0 ${r.id}(${ynChoice})/${style} variant (${src}->${dst}) should be accepted: ${variant}`);
              const d = p00.findDiff(variant, cands, style);
              check(d && d.cost === 0 && d.red.size === 0 && d.gaps.size === 0,
                `P0.0 ${r.id}(${ynChoice})/${style} variant (${src}->${dst}) findDiff false positive: cost=${d?.cost} input=${variant}`);
            }
          }
        }
      }
    }
  }
}

// Verify P0.0 diffTokens does not flag valid 始めます / 住んでいる on partial mismatch
{
  p00.setStyle('formal');
  const d = p00.findDiff('テストを、始めました', ['テストをはじめます'], 'formal');
  const redChars = [...d.red].map(i => d.chars[i]);
  check(!redChars.includes('始'), `P0.0 diffTokens must not flag valid 始 in 始めました: red=${redChars}`);
}

// Verify P0.0 dr2-1-a response-word polarity & omission across all 3 styles
{
  const getP00Dr21a = (style, ynChoice) => {
    p00.setStyle(style);
    p00State.choices.set('dr2-1-a', ynChoice);
    return p00.rowsFor(1).flat().find(r => r.id === 'dr2-1-a');
  };
  for (const [style, ynChoice, sample, expected] of [
    // Affirmative (yes): omitted, はい, うん accepted; いいえ/ううん/いや mismatch
    ['formal', 'yes', 'もう飲みました', 'accepted'],
    ['formal', 'yes', 'はい もう飲みました', 'accepted'],
    ['formal', 'yes', 'うん もう飲みました', 'accepted'],
    ['casual', 'yes', 'はい もう飲んだよ', 'accepted'],
    ['casual', 'yes', 'うん もう飲んだよ', 'accepted'],
    ['casual', 'yes', 'もう飲んだよ', 'accepted'],
    ['formal', 'yes', 'はい', 'incomplete'],
    ['casual', 'yes', 'うん', 'incomplete'],
    ['formal', 'yes', 'いいえ もう飲みました', 'mismatch'],
    ['casual', 'yes', 'ううん もう飲んだよ', 'mismatch'],
    ['casual', 'yes', 'いや もう飲んだよ', 'mismatch'],
    ['formal', 'yes', 'いいや もう飲みました', 'mismatch'],
    // Negative (no): only response words appropriate for the selected style
    ['formal', 'no', 'まだ飲んでいません', 'accepted'],
    ['formal', 'no', 'いいえ まだ飲んでいません', 'accepted'],
    ['formal', 'no', 'いいや まだ飲んでいません', 'accepted'],
    ['formal', 'no', 'ううん まだ飲んでいません', 'mismatch'],
    ['formal', 'no', 'いや まだ飲んでいません', 'mismatch'],
    ['formal', 'no', 'いえ まだ飲んでいません', 'mismatch'],
    ['informal', 'no', 'まだ飲んでいない', 'accepted'],
    ['informal', 'no', 'いいえ まだ飲んでいない', 'accepted'],
    ['informal', 'no', 'いや まだ飲んでいない', 'accepted'],
    ['informal', 'no', 'いいや まだ飲んでいない', 'mismatch'],
    ['informal', 'no', 'ううん まだ飲んでいない', 'mismatch'],
    ['casual', 'no', 'いいえ まだ飲んでないよ', 'mismatch'],
    ['casual', 'no', 'いいや まだ飲んでないよ', 'mismatch'],
    ['casual', 'no', 'ううん まだ飲んでないよ', 'accepted'],
    ['casual', 'no', 'いや まだ飲んでないよ', 'accepted'],
    ['casual', 'no', 'まだ飲んでないよ', 'accepted'],
    ['formal', 'no', 'いいえ', 'incomplete'],
    ['casual', 'no', 'ううん', 'incomplete'],
    ['casual', 'no', 'いや', 'incomplete'],
    ['formal', 'no', 'はい まだ飲んでいません', 'mismatch'],
    ['casual', 'no', 'うん まだ飲んでないよ', 'mismatch'],
    ['casual', 'no', 'はい まだ飲んでないよ', 'mismatch'],
    ['casual', 'no', 'うん', 'mismatch'],
  ]) {
    const r = getP00Dr21a(style, ynChoice);
    const got = p00.classifyAnswer(sample, r)?.judgment;
    check(got === expected, `P0.0 dr2-1-a(${ynChoice})/${style} "${sample}" expected ${expected}, got ${got}`);
  }
  for (const style of ['formal', 'informal', 'casual']) {
    for (const choice of ['yes', 'no']) {
      const r = getP00Dr21a(style, choice);
      for (const word of ['いいえ', 'いいや', 'いや', 'ううん']) {
        const result = p00.classifyAnswer(`えーと、${word}。`, r);
        check(result?.judgment === 'incomplete' && result.reason === 'response_word_only',
          `P0.0 ${style}/${choice} single negative response ${word} must be incomplete`);
      }
    }
  }

}

// Verify P0.0 drill-1-1 (テストをする / テストする) across all 3 styles + negative guards
{
  const getP00Dr1 = (style, id) => {
    p00.setStyle(style);
    return p00.rowsFor(0).flat().find(r => r.id === id);
  };
  for (const [style, sample] of [
    ['formal', 'テストをします'],
    ['formal', 'テストします'],
    ['informal', 'テストをする'],
    ['informal', 'テストする'],
    ['casual', 'テストをするよ'],
    ['casual', 'テストするよ'],
  ]) {
    const r = getP00Dr1(style, 'drill-1-1');
    const cls = p00.classifyAnswer(sample, r);
    check(cls?.judgment === 'accepted', `P0.0 drill-1-1/${style} "${sample}" expected accepted, got ${cls?.judgment}`);
    const d = p00.findDiff(sample, r.answerRule.accepted, style);
    check(d && d.cost === 0 && d.red.size === 0 && d.gaps.size === 0,
      `P0.0 drill-1-1/${style} "${sample}" findDiff expected 0, got cost=${d?.cost}`);
  }
  for (const [style, id, bad] of [
    ['formal', 'drill-1-1', 'テストをしません'],
    ['formal', 'drill-1-1', 'テストしました'],
    ['formal', 'drill-1-1', 'テストをはじめます'],
    ['formal', 'drill-1-2', 'テストはじめます'],
  ]) {
    const r = getP00Dr1(style, id);
    const cls = p00.classifyAnswer(bad, r);
    check(cls?.judgment === 'mismatch', `P0.0 ${id}/${style} "${bad}" expected mismatch, got ${cls?.judgment}`);
  }
}

// P0.0 style constraints and compatibility of the shared classifier.
{
  const { DrillAnswer } = p00Env;
  const classify = (raw, candidates, options, normalize = text => text.trim()) =>
    DrillAnswer.classifyThreeStage(raw, candidates, normalize, undefined, options);
  const comparison = text => p00.normalizeToken(text, 'informal');
  const informal = { japanese: { style: 'informal', question: false } };
  const candidates = ['コーヒーを飲む。次にテストをする。'];
  for (const sample of [
    'コーヒーを飲むね。次にテストをする。',
    'コーヒーを飲むよね次にテストをする',
    'コーヒーを飲むよ',
    'コーヒーを飲む次にテストをするね',
  ]) {
    const result = classify(sample, candidates, informal, comparison);
    check(result?.judgment === 'mismatch' && result.reason === 'format_constraint',
      `Informal particle must be rejected before candidate matching: ${sample}`);
  }
  check(classify('コーヒーを飲む次にテストをする', candidates, informal, comparison)?.judgment === 'accepted',
    'Unpunctuated Informal answer without particles remains accepted');
  check(classify('いつもよく飲む', ['いつも、よく飲む。'], informal, comparison)?.judgment === 'accepted',
    'A lexical よ following a candidate comma must be accepted');
  check(classify('いつもよ', ['いつも、よく飲む。'], informal, comparison)?.judgment === 'incomplete',
    'A lexical よ at the end of a candidate prefix must stay incomplete');

  const ambiguousPrefixes = [
    ['テストをするよ。', 'テストをする。よく復習する。'],
    ['テストをするよ、', 'テストをする。よく復習する。'],
    ['テストをするよ', 'テストをする。よく復習する。'],
    ['テストをするね。', 'テストをする。ねこを見る。'],
    ['テストをするよね、', 'テストをする。よねを読む。']
  ];
  for (const [sample, candidate] of ambiguousPrefixes) {
    const result = classify(sample, [candidate], informal, comparison);
    check(result?.judgment === 'mismatch' && result.reason === 'format_constraint',
      `Explicit or sentence-final particle must take priority over a candidate prefix: ${sample}`);
  }
  for (const boundary of ['．', '.', '，', ',', '、', '。', '！', '？', '!', '?', '…', '；']) {
    const sample = 'いつもよ' + boundary;
    const result = classify(sample, ['いつも、よく飲む。'], informal, comparison);
    check(result?.judgment === 'mismatch' && result.reason === 'format_constraint',
      `Informal particle must be rejected before a punctuation boundary: ${sample}`);
  }
  check(classify('いつも、よく食べる。', ['いつも、よく飲む。'], informal, comparison)?.reason === 'no_candidate_prefix',
    'Lexical よ in a different predicate must not be reported as a format constraint');
  for (const sample of ['テストをする。よ', 'テストをする。よく']) {
    check(classify(sample, ['テストをする。よく復習する。'], informal, comparison)?.judgment === 'incomplete',
      `A lexical よ after an explicit sentence boundary must stay incomplete: ${sample}`);
  }

  for (const particle of ['よ', 'ね', 'よね']) {
    p00.setStyle('informal');
    const row = p00.rowsFor(0)[0][0];
    const sample = 'テストをする' + particle;
    check(p00.classifyAnswer(sample, row)?.judgment === 'mismatch', `P0.0 Informal must reject ${sample}`);
    const diff = p00.findDiff(sample, row.answerRule.accepted, 'informal');
    check(diff?.cost === particle.length && diff.red.size === particle.length,
      `P0.0 Informal mismatch diff must show ${particle}`);
    for (const [style, body] of [['formal', 'テストをします'], ['casual', 'テストをする']]) {
      p00.setStyle(style);
      check(p00.classifyAnswer(body + particle, p00.rowsFor(0)[0][0])?.judgment === 'accepted',
        `P0.0 ${style} must still accept ${particle}`);
    }
  }
  p00.setStyle('informal');
  const question = p00.rowsFor(1)[0][0];
  check(question.text === 'もう、コーヒーを、飲んだか？', 'P0.0 Informal model must end with か？');
  for (const ending of ['？', 'か', 'か？']) {
    check(p00.classifyAnswer('もうコーヒーを飲んだ' + ending, question)?.judgment === 'accepted',
      `P0.0 Informal matching question must accept ${ending}`);
  }
  check(p00.classifyAnswer('もう紅茶を飲んだか？', question)?.judgment === 'mismatch',
    'An Informal か question with unrelated content must still be rejected');
  p00.setStyle('casual');
  check(p00.classifyAnswer('もうコーヒーを飲んだか？', p00.rowsFor(1)[0][0])?.reason === 'format_constraint',
    'P0.0 Casual question must reject か through the shared classifier');
  p00.setStyle('formal');
  check(p00.classifyAnswer('イヤ？', p00.rowsFor(1)[0][0])?.reason === 'response_word_only',
    'P0.0 standalone negative response with STT punctuation remains incomplete');

  check(!DrillAnswer.isResponseWordOnly('いや') && !DrillAnswer.isResponseWordOnly('いいや'),
    'Default response-word vocabulary remains unchanged');
  check(DrillAnswer.formAllowed('テストするよ', 'informal'), 'Default Informal formAllowed remains unchanged');
  check(classify('いいや', ['いいやです'])?.reason === 'string_prefix', 'Opt-out Japanese prefix remains in use');
  check(classify('いいや', ['いいや'])?.judgment === 'accepted', 'Opt-out exact match remains in use');
  check(classify('いいや', ['いいえ'])?.judgment === 'mismatch', 'Opt-out mismatch remains in use');
  check(classify('ich fahre nach gra', ['ich fahre nach graz'])?.reason === 'string_prefix',
    'German mid-word prefix stays incomplete');
  check(DrillAnswer.classifyThreeStage('ich', ['ich'], text => text, () => false)?.reason === 'format_constraint',
    'Legacy fourth-argument callback still rejects before matching');
  check(classify('いいや', ['いいや'], informal, comparison)?.reason === 'response_word_only',
    'Opt-in standalone negative response takes priority over exact matching');
}

// Practice 8.2 — question metadata, response words and saved-style diffs
{
  const { DrillAnswer, internals: p82, state } = loadPageInVm(
    'practice8.2.js',
    '{ rowsFor, classifyAnswer, normalizeToken, findDiff, speechText, setStyle: s => { speechStyle = s; } }',
    'window.practice82State = {',
    'practice82State'
  );
  for (const style of ['formal', 'informal', 'casual']) {
    p82.setStyle(style);
    for (let section = 0; section < 4; section++) {
      for (const row of p82.rowsFor(section).flat().filter(row => !row.unselected)) {
        check(p82.classifyAnswer(row.text, row)?.judgment === 'accepted', `P8.2 model matches itself: ${style}/${row.id}`);
      }
    }
    for (const [section, count] of [[1, 8], [2, 5], [3, 3]]) {
      check(p82.rowsFor(section).flat().filter(row => row.question === true).length === count,
        `P8.2 explicit question metadata: ${style}/D${section + 1}`);
    }
    const row = p82.rowsFor(1)[0][0];
    const ending = style === 'formal' ? '読みますか？' : '読む？';
    check(p82.classifyAnswer('何か', row)?.judgment === 'incomplete', `P8.2 lexical か is a prefix: ${style}`);
    for (const word of ['何か', '何かを']) {
      check(p82.classifyAnswer(word + ending, row)?.judgment === 'accepted', `P8.2 optional を: ${style}/${word}`);
    }
    if (style === 'informal') {
      check(row.text.endsWith('読むか？'), `P8.2 informal model uses か？: ${style}`);
      check(p82.classifyAnswer('何か読むか？', row)?.judgment === 'accepted' &&
        p82.classifyAnswer('何か読む？', row)?.judgment === 'accepted',
      `P8.2 informal accepts both with and without か: ${style}`);
    } else if (style === 'casual') {
      check(row.text.endsWith('読む？'), `P8.2 casual model omits question particle: ${style}`);
      check(p82.classifyAnswer('何か読むか？', row)?.judgment === 'mismatch',
        `P8.2 final question particle: ${style}`);
    }
    for (const answer of ['yes', 'no']) {
      state.choices.set('yn-0-a', answer);
      const reply = p82.rowsFor(2)[0][1];
      for (const word of ['いいえ', 'いいや', 'いや', 'ううん']) {
        check(p82.classifyAnswer('えーと、' + word + '。', reply)?.reason === 'response_word_only',
          `P8.2 ${style}/${answer}: single negative word ${word}`);
      }
      check(p82.classifyAnswer('いえ', reply)?.judgment === 'mismatch', `P8.2 rejects legacy いえ: ${style}/${answer}`);
    }
    const no = p82.rowsFor(2)[0][1];
    const body = style === 'formal' ? '何もしません' : '何もしない';
    const permitted = { formal: ['いいえ', 'いいや'], informal: ['いいえ', 'いや'], casual: ['ううん', 'いや'] }[style];
    for (const word of ['', ...permitted]) {
      check(p82.classifyAnswer(word + body, no)?.judgment === 'accepted', `P8.2 negative response: ${style}/${word}`);
    }
    for (const word of ['はい', 'うん', 'いえ', 'ううんん', 'うんん', ...['いいえ', 'いいや', 'いや', 'ううん'].filter(word => !permitted.includes(word))]) {
      check(p82.classifyAnswer(word + body, no)?.judgment === 'mismatch', `P8.2 forbidden response: ${style}/${word}`);
    }
    if (style === 'informal') check(no.text.startsWith('何も'), 'P8.2 Informal No model omits response word');
  }
  check(p82.normalizeToken('家で') === 'いえで' && p82.normalizeToken('ううんん') === 'ううんん',
    'P8.2 comparison preserves lexical いえ and does not rewrite response words');
  check(p82.speechText('ううん、何もしないよ。') === 'ううんん、何もしないよ。', 'P8.2 TTS response reading is retained');

  p82.setStyle('casual');
  const casualQuestion = p82.rowsFor(1)[0][0];
  for (const [raw, expected] of [['何か読む？', 'accepted'], ['何か読むか？', 'mismatch']]) {
    check(p82.classifyAnswer(raw, casualQuestion)?.judgment === expected, `P8.2 Casual question: ${raw}`);
  }
  const casualStatement = p82.rowsFor(0)[0][0];
  const casualReply = p82.rowsFor(2)[0][1];
  for (const particle of ['よ', 'ね', 'よね']) {
    for (const punctuation of ['？', '']) {
      const raw = '何か読む' + particle + punctuation;
      check(p82.classifyAnswer(raw, casualQuestion)?.judgment === 'mismatch', `P8.2 rejects Casual question: ${raw}`);
      const diff = p82.findDiff(raw, casualQuestion.refs, casualQuestion.style, casualQuestion.question);
      const red = [...diff.red].sort((a, b) => a - b).map(index => diff.chars[index]).join('');
      check(red === particle, `P8.2 Casual question highlights ${particle}: ${red}`);
    }
    for (const row of [casualStatement, casualReply]) {
      const raw = row.text.replace(/(?:よ)?。$/, particle + '。');
      check(p82.classifyAnswer(raw, row)?.judgment === 'accepted', `P8.2 accepts Casual statement or reply: ${raw}`);
      const diff = p82.findDiff(raw, row.refs, row.style, row.question);
      check(diff?.cost === 0, `P8.2 shows no diff for permitted Casual particle: ${raw}`);
    }
  }

  p82.setStyle('informal');
  const statement = p82.rowsFor(0)[0][0];
  for (const particle of ['よ', 'ね', 'よね']) {
    const raw = statement.text.replace(/。$/, particle);
    check(p82.classifyAnswer(raw, statement)?.judgment === 'mismatch', `P8.2 Informal final particle: ${particle}`);
    const diff = p82.findDiff(raw, statement.refs, statement.style);
    const red = [...diff.red].sort((a, b) => a - b).map(index => diff.chars[index]).join('');
    check(red === particle, `P8.2 Informal difference preserves the exact particle: ${red}`);
  }
  const savedRaw = 'えーと、何か話すよ';
  state.saved.set(state.keyFor(statement), { raw: savedRaw, refs: statement.refs, status: 'mismatch', style: 'informal' });
  const savedCopy = state.entriesFor82(0)[0];
  p82.setStyle('formal');
  check(savedCopy === '1. 🔥 ＿' + savedRaw &&
    state.entriesFor82(0)[0] === savedCopy, 'P8.2 Copy marks the missing opening clause before the raw STT using recorded style');
  check(DrillAnswer.classifyThreeStage('なにか', ['なにかよむ'], text => text, undefined,
    { japanese: { style: 'casual', question: true } })?.judgment === 'mismatch',
    'P8.2 lexical-prefix exception cannot change other opt-in callers');
}

// ============================================================================
// 4. Practice 8.3 — d1-3-a question-leak guard & d1-1-q1/q2 料理(を)する
// ============================================================================
{
  const p83Env = loadPageInVm(
    'practice8.3.js',
    '{ rowsFor, matchesAnswer, classifyAnswer, setStyle: s => { speechStyle = s; }, setD1Set: n => { currentD1Set = n; } }',
    'window.practice83State = {',
    'practice83State'
  );
  const p83 = p83Env.internals;
  const getP83Row = (d1Set, style, id) => {
    p83.setD1Set(d1Set);
    p83.setStyle(style);
    return p83.rowsFor(0).flat().find(r => r.id === id);
  };

  // d1-3-a (コイ): accept answer forms, reject leaked question sentences across all 3 styles
  for (const [style, sample, expected] of [
    ['formal', 'コイが泳いでいます', true],
    ['formal', 'こいがおよいでいます', true],
    ['formal', '恋が泳いでいます', true],
    ['informal', 'コイが泳いでいる', true],
    ['casual', 'コイが泳いでるよ', true],
    ['formal', '何がこの池で泳いでいますか', false],
    ['formal', 'なにがこのいけでおよいでいますか', false],
    ['formal', '何がこの池に泳いでいますか', false],
    ['informal', '何がこの池で泳いでいる', false],
    ['casual', '何がこの池で泳いでる', false],
  ]) {
    const r = getP83Row(1, style, 'd1-3-a');
    const got = p83.matchesAnswer(sample, r);
    check(got === expected, `P8.3 d1-3-a/${style} "${sample}" expected ${expected}, got ${got}`);
  }

  // d1-1-q1 / d1-1-q2 (料理する / 料理をする): accept both forms across all 3 styles + negative guards
  for (const [style, id, sample, expected] of [
    ['formal', 'd1-1-q1', 'だれがりょうりしますか', true],
    ['formal', 'd1-1-q1', 'だれがりょうりをしますか', true],
    ['formal', 'd1-1-q1', 'だれが料理しますか', true],
    ['formal', 'd1-1-q1', 'だれが料理をしますか', true],
    ['formal', 'd1-1-q2', 'どの学生が料理しますか', true],
    ['formal', 'd1-1-q2', 'どの学生が料理をしますか', true],
    ['informal', 'd1-1-q1', 'だれが料理する', true],
    ['informal', 'd1-1-q1', 'だれが料理をする', true],
    ['informal', 'd1-1-q2', 'どの学生が料理する', true],
    ['informal', 'd1-1-q2', 'どの学生が料理をする', true],
    ['informal', 'd1-1-q1', 'だれが料理するか', true],
    ['informal', 'd1-1-q2', 'どの学生が料理をするか', true],
    ['casual', 'd1-1-q1', 'だれが料理する', true],
    ['casual', 'd1-1-q1', 'だれが料理をする', true],
    ['casual', 'd1-1-q2', 'どの学生が料理する', true],
    ['casual', 'd1-1-q2', 'どの学生が料理をする', true],
    ['casual', 'd1-1-q1', 'だれが料理するか', false],
    ['casual', 'd1-1-q1', 'だれが料理をするか', false],
    ['casual', 'd1-1-q2', 'どの学生が料理をするか', false],
    ['casual', 'd1-1-q1', 'だれが料理しますか', false],
    ['formal', 'd1-1-q1', 'だれがてつだいますか', false],
    ['formal', 'd1-1-q1', '何が料理しますか', false],
    ['formal', 'd1-1-q2', 'どの学生がてつだいますか', false],
  ]) {
    const r = getP83Row(0, style, id);
    const got = p83.matchesAnswer(sample, r);
    check(got === expected, `P8.3 ${id}/${style} "${sample}" expected ${expected}, got ${got}`);
  }

  for (const [d1Set, style, id, sample, expectedJudgment] of [
    [0, 'formal', 'd1-0-a', '山田さんが手伝います', 'accepted'],
    [0, 'formal', 'd1-0-a', 'えーと、山田さんが手伝います', 'accepted'],
    [0, 'formal', 'd1-0-a', 'いいえ', 'incomplete'],
    [0, 'formal', 'd1-0-a', 'いや', 'incomplete'],
    [0, 'formal', 'd1-0-a', 'ううん', 'incomplete'],
    [0, 'formal', 'd1-0-a', 'いいや', 'incomplete'],
    [0, 'formal', 'd1-0-a', 'はい', 'mismatch'],
    [0, 'formal', 'd1-0-a', 'いいえ、山田さんが手伝います', 'mismatch'],
    [0, 'formal', 'd1-0-a', '田中さんが手伝います', 'mismatch'],
    [0, 'formal', 'd1-1-q1', 'だれが料理しますか？', 'accepted'],
    [0, 'formal', 'd1-1-q1', 'だれが料理しますか?', 'accepted'],
    [0, 'informal', 'd1-1-q1', 'だれが料理する？', 'accepted'],
    [0, 'informal', 'd1-1-q1', 'だれが料理するか？', 'accepted'],
  ]) {
    const r = getP83Row(d1Set, style, id);
    const got = p83.classifyAnswer(sample, r)?.judgment;
    check(got === expectedJudgment, `P8.3 three-stage ${id}/${style} "${sample}" expected ${expectedJudgment}, got ${got}`);
  }
}

// ============================================================================
// 5. Practice 2.1 / 2.2 / 2.3 — P2.2 Set 2 response omission & P2.1/P2.3 clause-1 particles
// ============================================================================
{
  function createMiniDom() {
    const noop = () => {};
    function matchesSelector(el, sel) {
      const s = sel.trim().replace(/^:scope\s*>\s*/, '');
      const parts = s.split(/\s+/);
      const last = parts[parts.length - 1];
      if (!last) return false;
      const attrs = [...last.matchAll(/\[([^\]=]+)(?:="([^"]*)")?\]/g)];
      for (const [, k, v] of attrs) {
        const val = k.startsWith('data-')
          ? el.dataset[k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())]
          : el._attrs.get(k);
        if (v !== undefined ? String(val ?? '') !== v : val === undefined) return false;
      }
      const core = last.replace(/\[[^\]]+\]/g, '');
      const idMatch = core.match(/#([A-Za-z0-9_-]+)/);
      if (idMatch && el.id !== idMatch[1]) return false;
      const classes = [...core.matchAll(/\.([A-Za-z0-9_-]+)/g)].map(m => m[1]);
      for (const c of classes) if (!el.classList.contains(c)) return false;
      const tagMatch = core.match(/^([A-Za-z0-9_-]+)/);
      if (tagMatch && el.tagName !== tagMatch[1].toUpperCase()) return false;
      return true;
    }
    function makeEl(tag = 'div') {
      const classes = new Set();
      const el = {
        nodeType: 1,
        tagName: String(tag).toUpperCase(),
        id: '',
        _attrs: new Map(),
        dataset: {},
        style: { setProperty: noop, removeProperty: noop, getPropertyValue: () => '' },
        children: [],
        childNodes: [],
        parentElement: null,
        hidden: false,
        disabled: false,
        textContent: '',
        innerHTML: '',
        get className() { return [...classes].join(' '); },
        set className(v) { classes.clear(); String(v || '').split(/\s+/).filter(Boolean).forEach(c => classes.add(c)); },
        classList: {
          add: (...cs) => cs.forEach(c => c && classes.add(c)),
          remove: (...cs) => cs.forEach(c => classes.delete(c)),
          toggle: (c, force) => { if (force === undefined) { if (classes.has(c)) classes.delete(c); else classes.add(c); } else if (force) classes.add(c); else classes.delete(c); },
          contains: c => classes.has(c),
        },
        get firstElementChild() { return el.children[0] || null; },
        get lastElementChild() { return el.children[el.children.length - 1] || null; },
        setAttribute(k, v) {
          el._attrs.set(k, String(v));
          if (k === 'id') el.id = String(v);
          if (k === 'class') el.className = String(v);
          if (k.startsWith('data-')) el.dataset[k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = String(v);
        },
        removeAttribute(k) { el._attrs.delete(k); },
        getAttribute(k) { return el._attrs.has(k) ? el._attrs.get(k) : null; },
        append(...items) {
          for (const item of items) {
            if (item == null) continue;
            if (typeof item === 'object' && item.nodeType === 1) {
              item.parentElement = el;
              el.children.push(item);
              el.childNodes.push(item);
            } else {
              el.childNodes.push({ nodeType: 3, textContent: String(item) });
            }
          }
        },
        prepend(...items) {
          for (const item of [...items].reverse()) {
            if (item == null) continue;
            if (typeof item === 'object' && item.nodeType === 1) {
              item.parentElement = el;
              el.children.unshift(item);
              el.childNodes.unshift(item);
            } else {
              el.childNodes.unshift({ nodeType: 3, textContent: String(item) });
            }
          }
        },
        replaceChildren(...items) { el.children = []; el.childNodes = []; el.append(...items); },
        insertBefore(node) { el.append(node); return node; },
        insertAdjacentHTML: noop,
        insertAdjacentElement: (_, node) => { el.append(node); return node; },
        replaceWith: noop,
        remove() {
          if (el.parentElement) {
            el.parentElement.children = el.parentElement.children.filter(c => c !== el);
            el.parentElement.childNodes = el.parentElement.childNodes.filter(c => c !== el);
            el.parentElement = null;
          }
        },
        before: noop,
        after: noop,
        focus: noop,
        click: noop,
        addEventListener: noop,
        getBoundingClientRect: () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }),
        closest(sel) {
          let cur = el;
          while (cur) {
            if (sel.split(',').some(s => matchesSelector(cur, s))) return cur;
            cur = cur.parentElement;
          }
          return null;
        },
        querySelectorAll(sel) {
          const out = [];
          const directOnly = sel.trim().startsWith(':scope >');
          const walk = node => {
            for (const ch of node.children) {
              if (sel.split(',').some(s => matchesSelector(ch, s))) out.push(ch);
              if (!directOnly) walk(ch);
            }
          };
          walk(el);
          return out;
        },
        querySelector(sel) { return el.querySelectorAll(sel)[0] || null; },
      };
      return el;
    }
    return { makeEl };
  }

  function loadPractice2InVm(pageJsFile, pageId, hookPattern, exposeExpr) {
    const noop = () => {};
    const { makeEl } = createMiniDom();
    const byId = new Map();
    const body = makeEl('body');
    body.dataset.practice = pageId;
    const ensureId = id => {
      if (!byId.has(id)) {
        const el = makeEl('div');
        el.id = id;
        body.append(el);
        byId.set(id, el);
      }
      return byId.get(id);
    };
    for (const id of ['drill1Container', 'drill2Container', 'drill3Container', 'drill4Container', 'drill5Container', 'practiceRoot', 'voiceSelect', 'toggleRecordMode', 'togglePlaybackMode', 'labelAutoRecord', 'labelAutoPlay']) {
      ensureId(id);
    }
    const windowObj = {
      addEventListener: noop,
      localStorage: { getItem: () => null, setItem: noop },
      sessionStorage: { getItem: () => null, setItem: noop },
      speechSynthesis: { getVoices: () => [], cancel: noop, pause: noop, speak: noop, addEventListener: noop },
      FluentIcons: { create: () => makeEl('svg'), markup: () => '<svg></svg>' },
      AnswerIcons: { create: () => makeEl('svg') },
      FeedbackStatus: { appendAccepted: noop, createRetry: () => makeEl('span'), resolve: s => (s.isCorrect ? 'accepted' : 'mismatch') },
      ConversationDisplay: { format: noop },
      DrillAudio: { configure: noop, play: noop, playRelay: noop, startRecordingSession: noop, isChromeJapanese3: () => false, invalidatePlayback: noop, speak: noop },
      STTDisplay: { register: noop, format: s => s, projectDiff: d => d },
      DrillTooltips: { enableEscapeDismiss: noop, position: noop, initGuideTooltips: noop },
      QuestionIndicator: { markup: () => '' },
      SemanticDisplay: { highlightHTML: s => s },
      ResizeObserver: class { observe() {} unobserve() {} disconnect() {} },
      NodeFilter: { SHOW_TEXT: 4 },
      getComputedStyle: () => ({ columnGap: '0px', fontSize: '16px', lineHeight: '24px' }),
      requestAnimationFrame: cb => cb(),
    };
    const documentObj = {
      readyState: 'loading',
      documentElement: makeEl('html'),
      body,
      fonts: { ready: Promise.resolve() },
      getElementById: id => byId.get(id) || null,
      querySelector: sel => body.querySelector(sel),
      querySelectorAll: sel => body.querySelectorAll(sel),
      createElement: tag => makeEl(tag),
      createElementNS: (_, tag) => makeEl(tag),
      createTextNode: t => ({ nodeType: 3, textContent: String(t) }),
      createDocumentFragment: () => makeEl('#fragment'),
      createTreeWalker: () => ({ nextNode: () => null }),
      addEventListener: noop,
    };
    const ctx = {
      window: windowObj,
      document: documentObj,
      localStorage: windowObj.localStorage,
      sessionStorage: windowObj.sessionStorage,
      speechSynthesis: windowObj.speechSynthesis,
      navigator: { clipboard: { writeText: async () => {} } },
      console,
      setTimeout,
      clearTimeout,
      URL,
      ...windowObj,
    };
    ctx.globalThis = ctx;
    vm.createContext(ctx);
    for (const dep of ['drill-answer-rules.js', 'practice2.1-scenes.js', 'speaker-guide.js']) {
      vm.runInContext(fs.readFileSync(path.join(ROOT, dep), 'utf8'), ctx, { filename: dep });
    }
    ctx.DrillAnswer = ctx.window.DrillAnswer;
    ctx.SpeakerGuide = ctx.window.SpeakerGuide;
    const src = fs.readFileSync(path.join(ROOT, pageJsFile), 'utf8');
    const injected = src.replace(hookPattern, `window.__p2Unit = ${exposeExpr};\n${hookPattern}`);
    assert.notEqual(injected, src, `Failed to inject hook into ${pageJsFile}`);
    vm.runInContext(injected, ctx, { filename: pageJsFile });
    return { unit: ctx.window.__p2Unit, makeEl, byId };
  }

  {
    const {unit} = loadPractice2InVm('practice7.3.js', '7.3', 'window.practice73State =',
      '{ answerContext73, classifyAnswer73, qa73Model, qa73, sections, model, savedStatus }');
    const qa = (index, kind) => unit.answerContext73(unit.qa73Model(unit.qa73.items[index], kind), 'formal');
    const yes = qa(0, 'yes'), no = qa(0, 'no'), question = qa(0, 'q');
    for (const [raw, context, expected] of [
      ['今朝、友達と会ってました。', yes, 'accepted'],
      ['今日の午前中今日の午前中会っていました', yes, 'accepted'],
      ['友達に友達に会っていました', yes, 'accepted'],
      ['はいはい会っていました', yes, 'accepted'],
      ['昨日の夜会っていました', yes, 'mismatch'],
      ['会っていました？', yes, 'mismatch'],
      ['はい', yes, 'incomplete'], ['はい', no, 'mismatch'],
      ['いいや、会ってませんでした', no, 'accepted'],
      ['ううん、会っていませんでした', no, 'mismatch'],
      ['えーと、いや。', yes, 'incomplete'],
      ['えーと、', yes, undefined],
      ['今日の午前中、友達に会っていましたか?', question, 'accepted'],
      ['昨日の晩、出かけていました', qa(2, 'yes'), 'accepted']
    ]) check(unit.classifyAnswer73(raw, context)?.judgment === expected, `P7.3 classification ${raw}`);
    const until = unit.answerContext73(unit.model(unit.sections[2].items[0][1]), 'formal');
    check(unit.classifyAnswer73('去年まで働いていました', until)?.judgment !== 'accepted', 'P7.3 Until when preserves required work location');
    check(unit.savedStatus({raw:'会っていました',correct:false}) === 'mismatch', 'P7.3 restores legacy mismatch');
  }

  {
    const {unit} = loadPractice2InVm('practice7.2.js', '7.2', 'function practice7DiffTokens(',
      '{ classifyPractice72Answer, practice72SavedDiff, practice72SavedStatus }');
    const question = {style:'informal', question:true, acceptedTexts:['着ている', '着ている？', '着ているか', '着ているか？']};
    const no = {style:'informal', question:false, acceptedTexts:['知らない。', 'いいえ、知らない。', 'いや、知らない。']};
    for (const [raw, context, expected] of [
      ['着ている?', question, 'accepted'], ['着ている', question, 'accepted'],
      ['着ているか？', question, 'accepted'], ['着ているよ？', question, 'mismatch'],
      ['知らない。', no, 'accepted'], ['えーと、いいえ、知らない。', no, 'accepted'],
      ['知っていない。', no, 'mismatch'], ['はい、知らない。', no, 'mismatch'],
      ['知らない？', no, 'mismatch'], ['えーと、', no, undefined]
    ]) check(unit.classifyPractice72Answer(raw, context)?.judgment === expected, `P7.2 classification ${raw}`);
    for (const style of ['formal', 'informal', 'casual']) {
      for (const raw of ['いいえ', 'いいや', 'いや', 'ううん']) {
        check(unit.classifyPractice72Answer(raw, {...no, style})?.judgment === 'incomplete', `P7.2 ${style} response only ${raw}`);
      }
    }
    const diff = unit.practice72SavedDiff('知らない？', no);
    check(diff.redIndexes.has(4), 'P7.2 preserves question mark in mismatch diff');
    check(unit.practice72SavedStatus({isCorrect:false}) === 'mismatch', 'P7.2 restores legacy mismatch');
  }

  {
    const {unit} = loadPractice2InVm('practice7.1.js', '7.1', 'function practice71DiffTokens(',
      '{ practice71AnswerContext, classifyPractice71Answer, practice71SavedDiff, practice71SavedStatus }');
    const qa = {kind:'no', object:'本', stem:'読んで'};
    const no = unit.practice71AnswerContext('p71_d2_0_no', 'いいえ、読んでいません。', '', qa, 'formal');
    const casual = unit.practice71AnswerContext('p71_d2_0_no', 'ううん、読んでないよ。', '', qa, 'casual');
    const question = unit.practice71AnswerContext('p71_d2_0_q', '今、本を読んでいる？', '', {...qa, kind:'q'}, 'informal');
    const status = (raw, context) => unit.classifyPractice71Answer(raw, context)?.judgment;
    for (const raw of ['読んでません','いいや、今、本を読んでいません','えーと、読んでいません']) {
      check(status(raw,no)==='accepted', `P7.1 preserves Formal answer ${raw}`);
    }
    for (const word of ['いいえ','いいや','いや','ううん']) check(status(word,no)==='incomplete', `P7.1 standalone ${word}`);
    check(status('はい、読んでいません',no)==='mismatch', 'P7.1 rejects contrary polarity');
    check(status('音楽を読んでいません',no)==='mismatch', 'P7.1 rejects the wrong object');
    check(status('ううん、本読んでいない',casual)==='accepted', 'P7.1 Casual progressive and object particle variants');
    check(status('いいえ、読んでない',casual)==='mismatch', 'P7.1 Casual rejects Formal negative response');
    check(status('今、本を読んでいるか?',question)==='accepted', 'P7.1 Informal question allows か and ASCII ?');
    check(status('今、本を読んでいる',question)==='accepted', 'P7.1 question can omit punctuation in STT');
    check(status('えーと、',no)===undefined, 'P7.1 filler-only STT has no judgment');
    check(status('読んでいません？',no)==='mismatch', 'P7.1 statement rejects ？');
    const habit = {style:'formal', question:false, acceptedTexts:['いつも映画を見ます。','映画をいつも見ます。']};
    check(status('いつも映画を',habit)==='incomplete' && status('映画を見ます',habit)==='mismatch', 'P7.1 Habit distinguishes a prefix from a missing required time');
    check(unit.practice71SavedStatus({isCorrect:false})==='mismatch', 'P7.1 restores legacy mismatches');
  }

  {
    const {unit} = loadPractice2InVm('practice1.1.js', '1.1', 'function appendPractice1Incomplete(',
      '{ classifyPractice1Answer, practice1Candidates, practice1SavedDiff, practice1SavedStatus }');
    const base = {style: 'formal', question: false, negative: false, freeInput: true,
      acceptedTexts: ['私は学生です。']};
    const classify = (raw, context = base) => unit.classifyPractice1Answer(raw, context)?.judgment;
    check(classify('山田さんは先生です。') === 'accepted', 'P1.1 Free input accepts a well-formed noun sentence with different nouns');
    check(classify('私は学生') === 'incomplete', 'P1.1 Free input accepts a registered prefix as Incomplete');
    check(classify('山田さんは先生じゃないです。') === 'mismatch', 'P1.1 Free input rejects the opposite polarity');
    check(classify('山田さんは先生です？') === 'mismatch', 'P1.1 Free input rejects a question');
    check(classify('えーと、') === undefined, 'P1.1 filler-only speech has no judgment');
    check(classify('えーと、山田さんは先生です。') === 'accepted', 'P1.1 valid Free input may follow a filler');
    check(classify('いや') === 'incomplete', 'P1.1 standalone negative response is Incomplete');
    for (const mark of ['？', '?']) {
      const diff = unit.practice1SavedDiff('えーと、私は学生です' + mark, base);
      check(diff.redIndexes.size === 1 && diff.redIndexes.has(diff.chars.length - 1), 'P1.1 highlights only the extra question mark');
    }
    const casual = {...base, style: 'casual', freeInput: false, negative: true};
    casual.acceptedTexts = unit.practice1Candidates('私は学生じゃないよ。', '私は学生じゃないよ。',
      {...casual, topic: '私'});
    check(classify('私学生ではありません', casual) === 'accepted', 'P1.1 Casual preserves alternate ending and optional は');
    check(classify('私が学生ではありません', casual) === 'mismatch', 'P1.1 Casual does not permit replacing は with が');
    check(unit.practice1SavedStatus({audioOnly:true}) === null && unit.practice1SavedStatus({isCorrect:false}) === 'mismatch',
      'P1.1 restores legacy binary and audio-only results');
  }

  {
    const {unit} = loadPractice2InVm('practice1.2.js', '1.2', '    renderAll = function() {\n        if (busy()) return;',
      '{ practice2State, answerContext, classifyAnswer, practice2SavedDiff, practice2SavedStatus, setStyle: s => { speechStyle = s; } }');
    const key = 'p2_drill1_a_0';
    const views = unit.practice2State.views = {[key]: {negative: true, question: false}};
    unit.practice2State.replyReferences = {[key]: () => ['わたしは学生じゃないです。']};
    const no = unit.answerContext(key, 'いいえ、学生じゃないです。');
    const judgment = (raw, context) => unit.classifyAnswer(raw, context)?.judgment;
    for (const raw of ['学生ではありません','いいや、学生じゃないです','わたしは学生じゃないです']) {
      check(judgment(raw, no) === 'accepted', `P1.2 Formal negative accepts ${raw}`);
    }
    for (const word of ['いいえ','いいや','いや','ううん']) {
      check(judgment(word, no) === 'incomplete', `P1.2 standalone ${word} is incomplete`);
    }
    check(judgment('はい、学生じゃないです', no) === 'mismatch', 'P1.2 rejects contrary polarity');
    check(judgment('ううん、学生じゃないです', no) === 'mismatch', 'P1.2 Formal rejects Casual response word');
    check(judgment('えーと、', no) === undefined, 'P1.2 filler-only speech has no judgment');
    check(judgment('えーと、学生じゃないです', no) === 'accepted', 'P1.2 accepts a valid response with a leading filler');
    check(judgment('学生じゃないです？', no) === 'mismatch', 'P1.2 rejects ？ in a statement');
    const diff = unit.practice2SavedDiff('えーと、学生じゃないです？', no);
    check(diff.redIndexes.size === 1 && diff.redIndexes.has(diff.chars.length - 1), 'P1.2 highlights the extra question mark with neutral filler');
    views.q = {question: true};
    unit.setStyle('informal');
    const question = unit.answerContext('q', '専攻は何？');
    for (const raw of ['専攻はなん','専攻は何？','専攻は何?','専攻は何か？']) {
      check(judgment(raw, question) === 'accepted', `P1.2 Informal question variant ${raw}`);
    }
    unit.setStyle('casual');
    const casualQ = unit.answerContext('q', '専攻、何？');
    for (const raw of ['専攻、何か？','専攻、何よ？']) {
      check(judgment(raw, casualQ) === 'mismatch', `P1.2 Casual question rejects ${raw}`);
    }
    check(unit.practice2SavedStatus({isCorrect:false}) === 'mismatch', 'P1.2 restores legacy binary mismatches');
  }

  // (a) P2.1 Dr1 Set 2 — clause-1 final particles よ/ね/よね
  {
    const { unit, makeEl } = loadPractice2InVm(
      'practice2.1.js',
      '2.1',
      'renderAll = function() {',
      '{ practice2State, answerContext, classifyAnswer, practice2SavedDiff, renderDrill1, setStyle: s => { speechStyle = s; }, setScript: s => { scriptMode = s; } }'
    );
    let lastStyle21 = null;
    const evalP21 = (style, key, raw) => {
      if (lastStyle21 !== style) {
        lastStyle21 = style;
        unit.setStyle(style);
        unit.setScript('kanji');
        unit.practice2State.activeSet = 1;
        unit.practice2State.views = {};
        unit.practice2State.replyReferences = {};
        unit.renderDrill1(makeEl('div'));
      }
      const model = {formal:'いいえ、ノートです。',informal:'ノートだ。',casual:'ううん、ノートだよ。'}[style];
      const context = unit.answerContext(key, model, model);
      return unit.classifyAnswer(raw, context)?.judgment;
    };
    // Item 0 (p21_d1_s1_r_0): object=ノート (zone A), wrong=鉛筆 (えんぴつ)
    for (const [style, raw, expected] of [
      ['formal', 'いいえ、鉛筆じゃないですよ。ノートです。', 'accepted'],
      ['formal', 'いいえ、鉛筆じゃないですね。ノートです。', 'accepted'],
      ['formal', 'いいえ、鉛筆じゃありませんよね。ノートです。', 'accepted'],
      ['formal', '鉛筆じゃないですね。ノートです。', 'accepted'],
      ['informal', '鉛筆じゃないね。ノートだ。', 'mismatch'],
      ['informal', 'いいえ、鉛筆じゃないよね。ノートだ。', 'mismatch'],
      ['casual', 'ううん、鉛筆じゃないよね。ノートだよ。', 'accepted'],
      ['casual', '鉛筆じゃないね。ノートだよ。', 'accepted'],
      ['informal', '鉛筆じゃない。ノートだ。', 'accepted'],
      ['informal', 'いや、鉛筆じゃない。ノートだ。', 'accepted'],
      ['formal', 'いいや、鉛筆じゃないです。ノートです。', 'accepted'],
      ['casual', 'いや、鉛筆じゃない。ノートだよ。', 'accepted'],
      ['casual', 'いいえ、鉛筆じゃない。ノートだよ。', 'mismatch'],
      ['casual', 'ううんん、鉛筆じゃない。ノートだよ。', 'mismatch'],
      ...['formal','informal','casual'].flatMap(style=>['いいえ','いいや','いや','ううん']
        .map(raw=>[style,raw,'incomplete'])),
      // Negative guards
      ['formal', 'いいえ、鉛筆ですよ。ノートです。', 'mismatch'],
      ['formal', 'いいえ、鉛筆じゃないですか。ノートです。', 'mismatch'],
      ['formal', 'いいえ、鉛筆じゃないですよ。鉛筆です。', 'mismatch'],
      ['formal', 'はい、鉛筆じゃないですよ。ノートです。', 'mismatch'],
      ['formal', 'いいえ、鉛筆じゃないよ。ノートです。', 'mismatch'],
      ['casual', 'ううん、鉛筆じゃないよ。ノートです。', 'mismatch'],
    ]) {
      const got = evalP21(style, 'p21_d1_s1_r_0', raw);
      check(got === expected, `P2.1 Dr1 Set 2 (${style}) "${raw}" expected ${expected}, got ${got}`);
    }
    for (const style of ['informal','casual']) {
      evalP21(style, 'p21_d1_s1_r_0', 'いや');
      const question = unit.answerContext('p21_d1_s1_q_0', 'これは、鉛筆？', 'これは、えんぴつ？');
      check(question.question && question.acceptedTexts[0] === 'これは、鉛筆？',
        `P2.1 ${style} retains punctuation and the question attribute`);
      check(unit.classifyAnswer('これは鉛筆か？',question).judgment === (style==='informal'?'accepted':'mismatch'),
        `P2.1 ${style} question particle か`);
      for (const punctuation of ['','？','?']) {
        check(unit.classifyAnswer('これは鉛筆'+punctuation,question)?.judgment==='accepted',
          `P2.1 ${style} accepts optional question mark ${punctuation || '(none)'}`);
      }
      check(unit.classifyAnswer('これは鉛筆よ？',question).judgment === 'mismatch',
        `P2.1 ${style} question rejects よ`);
    }
    unit.practice2State.activeSet = 0;
    unit.practice2State.views = {};
    unit.renderDrill1(makeEl('div'));
    const statement = unit.answerContext('p21_d1_s0_A_0', 'これは、本だよ。', 'これは、ほんだよ。');
    check(!statement.question && unit.classifyAnswer('これは本だよ。',statement).judgment === 'accepted',
      'P2.1 D1 Set 1 first row is a statement despite its layout role');
    evalP21('formal','p21_d1_s1_r_0','いや');
    const formalQ=unit.answerContext('p21_d1_s1_q_0','これは、何ですか？','これは、なんですか？');
    for(const punctuation of ['','？','?']) {
      check(unit.classifyAnswer('これはなんですか'+punctuation,formalQ)?.judgment==='accepted',
        `P2.1 Formal question accepts optional question mark ${punctuation || '(none)'}`);
    }
    unit.setStyle('informal');
    unit.practice2State.activeSet=0;
    unit.practice2State.views={};
    unit.renderDrill1(makeEl('div'));
    const informalStatement=unit.answerContext('p21_d1_s0_A_0','これは本だ。','これはほんだ。');
    for (const filler of ['えーと、',' えっと、あのう。','うーん？']) {
      check(unit.classifyAnswer(filler,informalStatement)===null,`P2.1 filler-only recognition is invalid: ${filler}`);
    }
    check(unit.classifyAnswer('えーと、これは本だ。',informalStatement)?.judgment==='accepted',
      'P2.1 ignores a leading filler on a valid answer');
    for(const punctuation of ['？','?']) {
      const raw='これは本だ'+punctuation;
      check(unit.classifyAnswer(raw,informalStatement)?.judgment==='mismatch','P2.1 statement rejects an extra question mark');
      const diff=unit.practice2SavedDiff(raw,informalStatement);
      check(diff.redIndexes.has(diff.chars.length-1),'P2.1 diff marks the extra question mark');
    }
    const withFiller = unit.practice2SavedDiff('えーと、これは本だ？', informalStatement);
    check(withFiller.redIndexes.size === 1 && withFiller.redIndexes.has(withFiller.chars.length - 1),
      'P2.1 diff keeps the leading filler neutral and highlights the extra question mark');

  }

  // (b) P2.2 人物関係 Set 2 (items 1-2) — response-word omission + polarity guard
  {
    const { unit, makeEl } = loadPractice2InVm(
      'practice2-next.js',
      '2.2',
      'renderAll = function() {',
      '{ practice2State, answerContext, classifyAnswer, renderPeopleChoosing, setStyle: s => { speechStyle = s; }, setScript: s => { scriptMode = s; } }'
    );
    let lastStyle22 = null;
    const evalP22 = (style, key, raw) => {
      if (lastStyle22 !== style) {
        lastStyle22 = style;
        unit.setStyle(style);
        unit.setScript('kanji');
        unit.practice2State.peopleConversationSet = 1;
        unit.practice2State.views = {};
        unit.practice2State.replyReferences = {};
        unit.renderPeopleChoosing(makeEl('div'));
      }
      return unit.classifyAnswer(raw, unit.answerContext(key))?.judgment === 'accepted';
    };
    for (const [style, key, raw, expected] of [
      // Item 0 (弟 / younger brother, answerer=B, zone=B -> この人) — omitted & with negative response word
      ['formal', 'p22_people_relations_r_0', 'この人は私の弟です', true],
      ['formal', 'p22_people_relations_r_0', '私の弟です', true],
      ['formal', 'p22_people_relations_r_0', '弟です', true],
      ['formal', 'p22_people_relations_r_0', 'いいえ、この人は私の弟です', true],
      ['formal', 'p22_people_relations_r_0', '私のクラスメートじゃないです。この人は私の弟です。', true],
      ['informal', 'p22_people_relations_r_0', 'この人は私の弟だ', true],
      ['casual', 'p22_people_relations_r_0', 'この人は私の弟だよ', true],
      ['casual', 'p22_people_relations_r_0', 'ううん、この人は私の弟だよ', true],
      // Item 1 (友達 / friend, answerer=A, zone=A -> この人)
      ['formal', 'p22_people_relations_r_1', 'この人は私の友達です', true],
      ['casual', 'p22_people_relations_r_1', 'この人は私の友達だよ', true],
      ['casual', 'p22_people_relations_r_1', '友達だよ', true],
      // Negative guards: polarity contradiction, standalone response word, wrong relation
      ['formal', 'p22_people_relations_r_0', 'はい、この人は私の弟です', false],
      ['casual', 'p22_people_relations_r_0', 'うん、この人は私の弟だよ', false],
      ['formal', 'p22_people_relations_r_0', 'いいえ', false],
      ['casual', 'p22_people_relations_r_0', 'ううん', false],
      ['formal', 'p22_people_relations_r_0', 'この人は私の友達です', false],
      ['formal', 'p22_people_relations_r_1', 'はい、この人は私の友達です', false],
    ]) {
      const got = evalP22(style, key, raw);
      check(got === expected, `P2.2 Set 2 ${key}/${style} "${raw}" expected ${expected}, got ${got}`);
    }
  }

  // P2.2 common status, saved punctuation and raw STT.
  {
    const {unit} = loadPractice2InVm('practice2-next.js', '2.2', 'renderAll = function() {',
      '{ classifyAnswer, practice2SavedDiff }');
    const informal = {style: 'informal', question: false, acceptedTexts: ['これは本だ。']};
    const question = {style: 'informal', question: true, acceptedTexts: ['これは何？', 'これは何', 'これは何か？', 'これは何か']};
    const casual = {...question, style: 'casual', acceptedTexts: ['これは何？', 'これは何']};
    const status = (raw, context) => unit.classifyAnswer(raw, context)?.judgment;
    for (const word of ['いいえ','いいや','いや','ううん']) {
      check(status(word, informal) === 'incomplete', `P2.2 standalone ${word} is incomplete`);
    }
    check(status('えーと、', informal) === undefined, 'P2.2 filler only has no judgment');
    check(status('えーと、これは本だ。', informal) === 'accepted', 'P2.2 leading filler is comparison-only');
    check(status('これは本だ？', informal) === 'mismatch', 'P2.2 statement rejects extra question mark');
    const diff = unit.practice2SavedDiff('これは本だ？', informal);
    check(diff.redIndexes.has(diff.chars.indexOf('？')), 'P2.2 extra question mark is highlighted');
    check(status('これは何か？', question) === 'accepted', 'P2.2 registered Informal question allows か');
    check(status('これは何', question) === 'accepted', 'P2.2 question permits STT without punctuation');
    check(status('これは何か？', casual) === 'mismatch', 'P2.2 Casual question rejects か');
    check(status('これは何よ？', casual) === 'mismatch', 'P2.2 Casual question rejects よ');
  }

  // (c) P2.3 Dr1 Set 3 — clause-1 final particles よ/ね/よね (incl. item 2 も-construction)
  {
    const { unit } = loadPractice2InVm(
      'practice2-next.js',
      '2.3',
      'renderAll = function() {',
      '{ practice2State, answerContext, classifyAnswer, renderCitySections, setStyle: s => { speechStyle = s; }, setScript: s => { scriptMode = s; } }'
    );
    let lastStyle23 = null;
    const evalP23 = (style, key, raw) => {
      if (lastStyle23 !== style) {
        lastStyle23 = style;
        unit.setStyle(style);
        unit.setScript('kanji');
        unit.practice2State.whereDrillSet = 2;
        unit.practice2State.views = {};
        unit.practice2State.replyReferences = {};
        unit.renderCitySections();
      }
      return unit.classifyAnswer(raw, unit.answerContext(key))?.judgment === 'accepted';
    };
    // Item 0: reply=A, object=カバン (zone A -> ここ), wrongPlace=far (あそこ)
    // Item 2: reply=A, object=ノート (zone far -> あそこ), wrongPlace=A (ここ), supports も-construction
    for (const [style, key, raw, expected] of [
      ['formal', 'p23_where_d1_s2_0_r', 'いいえ、あそこじゃないですよ。ここです。', true],
      ['formal', 'p23_where_d1_s2_0_r', 'いいえ、あそこじゃないですね。かばんはここです。', true],
      ['formal', 'p23_where_d1_s2_0_r', 'あそこじゃありませんよね。ここです。', true],
      ['informal', 'p23_where_d1_s2_0_r', 'あそこじゃないね。ここだ。', false],
      ['casual', 'p23_where_d1_s2_0_r', 'ううん、あそこじゃないよね。ここだよ。', true],
      ['formal', 'p23_where_d1_s2_2_r', 'いいえ、ここじゃないですね。ノートもあそこです。', true],
      ['casual', 'p23_where_d1_s2_2_r', 'ここじゃないよね。ノートもあそこだよ。', true],
      // Negative guards
      ['formal', 'p23_where_d1_s2_0_r', 'いいえ、あそこですよ。ここです。', false],
      ['formal', 'p23_where_d1_s2_0_r', 'いいえ、あそこじゃないですか。ここです。', false],
      ['formal', 'p23_where_d1_s2_0_r', 'いいえ、あそこじゃないですよ。あそこです。', false],
      ['formal', 'p23_where_d1_s2_0_r', 'はい、あそこじゃないですよ。ここです。', false],
      ['formal', 'p23_where_d1_s2_0_r', 'いいえ、あそこじゃないよ。ここです。', false],
      ['casual', 'p23_where_d1_s2_0_r', 'ううん、あそこじゃないよ。ここです。', false],
    ]) {
      const got = evalP23(style, key, raw);
      check(got === expected, `P2.3 Dr1 Set 3 ${key}/${style} "${raw}" expected ${expected}, got ${got}`);
    }
  }
}

const elapsedMs = Date.now() - startedAt;
// Practice 7.6 — approved models, alternate orders, and saved step results.
{
  const { internals: p76, state } = loadPageInVm('practice7.6.js',
    '{ sections, makeRow, models, P76_TRANSLATIONS, rowEnding, words, displayKana, setStyle: style => { speechStyle = style; } }',
    'window.practice76State = {', 'practice76State');
  const specs = p76.sections.flatMap(section => [...section.examples, ...section.cards.flat()]);
  check(specs.length === 52 && new Set(specs.map(row => row.id)).size === 52, 'P7.6 has 52 independent row keys');
  check(p76.sections.map(section => section.cards.flat().length).join() === '15,12,8,8', 'P7.6 drill row counts');
  const cueKanji = new Set('一二三四五六七八九十百千万円時日本人月火水木金土曜上下中半山川元気天私今田女男見行食飲東西南北口出右左分先生大学外国京子小会社父母高校毎語文帰入何来');
  for (const word of Object.values(p76.words)) {
    check((word.cue.match(/\p{Script=Han}/gu) || []).every(character=>cueKanji.has(character)), `P7.6 cue kanji: ${word.cue}`);
  }
  check(p76.words['さっき'].english === 'earlier', 'P7.6 uses earlier as the D4-1 cue gloss');
  check(p76.P76_TRANSLATIONS['d4-1'].en === 'Earlier, a neighbor came to my house to apologize.',
    'P7.6 D4-1 English translation uses Earlier');
  check(Object.keys(p76.P76_TRANSLATIONS).length === 57, 'P7.6 translation keys cover title, headings, instructions and 48 distinct models');
  for (const entry of Object.values(p76.P76_TRANSLATIONS)) {
    check(['en','de','it','fr','es'].every(language => Boolean(entry[language]?.trim())), 'P7.6 translation has all five languages');
  }
  for (const style of ['formal','informal','casual']) {
    for (const spec of specs) {
      const row = p76.makeRow(spec,style);
      check(spec.cueIds.every(id => Boolean(p76.words[id]?.english)), `P7.6 cue vocabulary coverage: ${row.id}`);
      check(row.answerRule.accepted[0] === row.text && typeof p76.P76_TRANSLATIONS[row.translationKey]?.en === 'string', `P7.6 model first and translated: ${style}/${row.id}`);
      check(state.classifyAnswer(row.text,row)?.judgment === 'accepted', `P7.6 model self-match: ${style}/${row.id} ${row.text}`);
      check(state.findDiff(row.text,row.answerRule.accepted,style,row.question)?.cost === 0, `P7.6 model diff: ${style}/${row.id}`);
    }
  }
  for (const style of ['formal','informal','casual']) {
    const row = p76.makeRow(specs.find(spec=>spec.id==='d1-1-1'),style);
    for (const word of ['いいえ','いいや','いや','ううん']) {
      check(state.classifyAnswer(word,row)?.judgment === 'incomplete', `P7.6 ${style}: single negative response ${word}`);
    }
  }
  check(p76.displayKana('ラーメン屋、プール、デパート、コンビニ、アルバイト、デート、カメラ、スキー、ゲーム会社、スマホ') ===
    'ラーメンや、プール、デパート、コンビニ、アルバイト、デート、カメラ、スキー、ゲームがいしゃ、スマホ',
    'P7.6 display converts kanji while preserving katakana');
  function expect(id, style, raw, judgment) {
    const row = p76.makeRow(specs.find(spec=>spec.id===id), style);
    check(state.classifyAnswer(raw,row)?.judgment === judgment, `P7.6 ${id}/${style}: ${raw} should be ${judgment}`);
    if (judgment === 'accepted') {
      check(state.findDiff(raw,row.answerRule.accepted,style,row.question)?.cost === 0, `P7.6 accepted variant diff: ${raw}`);
    }
    return row;
  }
  expect('d2-3-1','formal','ぷーるにいきます','accepted');
  expect('d1-5-3','formal','妹と、ご飯に、町へ行きます。','accepted');
  expect('d1-5-3','formal','妹と、あした、ご飯に、町へ行きます。','mismatch');
  expect('d1-5-2','formal','妹と、ご飯に行きます。','accepted');
  for (const [id,place,formal,plain] of [
    ['d2-1-2','喫茶店','友達と話します','友達と話す'],
    ['d2-2-2','映画館','映画を見ます','映画を見る'],
    ['d2-3-2','プール','泳ぎます','泳ぐ'],
    ['d2-4-2','図書館','本を借ります','本を借りる']
  ]) {
    for(const [style,body] of [['formal',formal],['informal',plain],['casual',plain+'よ']]){
      expect(id,style,place+'で、'+body+'。','accepted');
      expect(id,style,place+'に、'+body+'。','mismatch');
    }
  }
  for(const [id,raw] of [
    ['d1-ex-2','買い物に行きます。'],['d2-ex-3','ラーメン屋に、昼ご飯を食べに行きます。'],
    ['d3-ex','家族に、会いに来ました。'],['d4-ex','お父さんが、保育園に、子供を迎えに来ました。']
  ])expect(id,'formal',raw,'accepted');
  for(const section of p76.sections){
    for(const spec of section.examples){
      const row=p76.makeRow(spec,'formal');
      check((row.text.match(/\p{Script=Han}/gu)||[]).every(character=>cueKanji.has(character)),`P7.6 Example model kanji: ${row.id}`);
    }
  }
  for(const [question,answer] of p76.sections[2].cards){
    check(question.kind==='Q'&&question.question&&question.modelKey==='d3-q'&&answer.kind==='A'&&!answer.question,
      `P7.6 D3 question and answer pair: ${answer.id}`);
    expect(question.id,'formal','何をしに、日本に来ましたか。','accepted');
    expect(question.id,'informal','何をしに、日本に来たか？','accepted');
    expect(question.id,'casual','何をしに、日本に来たか？','mismatch');
  }
  for(const id of ['d1-5-1','d1-5-2','d1-5-3']){
    check(Object.values(p76.P76_TRANSLATIONS[id]).every(text=>!/tomorrow|morgen|domani|demain|mañana/iu.test(text)),
      `P7.6 D1-5 removes tomorrow from all languages: ${id}`);
  }
  expect('d2-1-3','casual','友達と話しに、喫茶店へ行くね。','accepted');
  expect('d2-1-3','casual','喫茶店に友達と話し行く。','mismatch');
  expect('d2-1-3','informal','喫茶店に友達と話しに行くよ。','mismatch');
  expect('d3-q','informal','何をしに日本に来たか？','accepted');
  expect('d3-q','casual','何をしに日本に来たか？','mismatch');
  for (const particle of ['よ','ね','よね']) {
    const question = expect('d3-q','casual',`何をしに日本に来た${particle}？`,'mismatch');
    const difference = state.findDiff(`何をしに日本に来た${particle}？`,question.answerRule.accepted,'casual',true);
    check([...difference.red].sort((a,b)=>a-b).map(index=>difference.chars[index]).join('') === particle, 'P7.6 question retains invalid particle in diff');
  }
  expect('d3-4','formal','ゲーム会社','incomplete');
  expect('d3-4','formal','ゲーム会社に','mismatch');
  const company = expect('d3-4','formal','ゲーム会社に、働きに来ました','mismatch');
  const difference = state.findDiff('ゲーム会社に、働きに来ました',company.answerRule.accepted,'formal',false);
  check([...difference.red].some(index=>difference.chars[index]==='に'), 'P7.6 game company diff highlights wrong particle');
  expect('d3-4','formal','日本へ、ゲーム会社で、働きに来ました','accepted');
  expect('d4-1','formal','近所の人が、さっき、謝りに、家へ来ました。','accepted');
  for (const [style,go,come] of [
    ['formal','いきました。','来ました。'],
    ['informal','いった。','来た。'],
    ['casual','いったよ。','来たよ。']
  ]) {
    const airport = expect('d4-8',style,'一昨日、空港へ、兄を迎えに'+go,'accepted');
    check(airport.text === 'おととい、くうこうに、あにをむかえに'+go, `P7.6 airport model is kana in ${style}`);
    const sister = expect('d4-2',style,'きのう、姉が、引っ越しを手伝いに'+come,'accepted');
    check(sister.text.includes('あねが') && !sister.text.includes('お姉さん'), `P7.6 D4-2 model uses あね in ${style}`);
  }
  expect('d4-8','formal','おととい、くうこうで、あにをむかえにいきました。','mismatch');
  expect('d4-2','formal','きのう、おねえさんが、ひっこしをてつだいにきました。','mismatch');
  check(p76.P76_TRANSLATIONS['d4-8'].en === 'The day before yesterday, I went to the airport to pick up my older brother.',
    'P7.6 airport English model uses past tense');
  expect('d4-7','formal','けさ、スマホを取りに、うちへ帰りました。','accepted');
  check(p76.rowEnding({motion:'home',past:true,negative:true},'formal') === '帰りませんでした。' &&
    p76.rowEnding({motion:'come',negative:true,question:true},'casual') === '来ない？', 'P7.6 movement conjugation preserves tense, polarity and question');
  const firstSteps = state.rowsFor(0)[0];
  for (const row of [firstSteps[0],firstSteps[2]]) {
    const raw = row.step === 1 ? row.text : '京都旅行に行きます。';
    state.saved.set(state.keyFor(row), {raw,style:row.style,judgment:state.classifyAnswer(raw,row).judgment,answerCandidates:row.answerRule.accepted});
  }
  const firstCopy = state.entriesFor82(0);
  check(firstCopy[0].includes('✅ 京都に行きます。') && firstCopy[1].includes('🔥 京都＿旅行に行きます。'), 'P7.6 Copy inserts the missing destination particle in place');
  p76.setStyle('casual');
  check(state.entriesFor82(0).join() === firstCopy.join(), 'P7.6 Copy uses recording-time judgment and candidates');
  check(!state.buildCumulativeCopyText82(2).includes('Drill 2') && state.buildCumulativeCopyText82(2).includes('Drill 1'), 'P7.6 cumulative Copy omits unanswered drills');
}

// Practice 8.1 — common classification, style-specific differences and archived results.
{
  const {internals:p81,state}=loadPageInVm('practice8.1.js',
    '{rowsFor,makeRow,classifyAnswer,recordedAdjective,speechText,normalize,findDiff,entriesFor81,setStyle:style=>{speechStyle=style}}',
    'window.practice81State = {','practice81State');
  function expect(raw,row,expected) {
    check(p81.classifyAnswer(raw,row)?.judgment===expected, `P8.1 ${row.id}/${row.style}: ${raw} should be ${expected}`);
  }
  for(const style of ['formal','informal','casual']){
    p81.setStyle(style);
    state.choices.set('degree-0','washDish');
    for(const id of ['self-0','self-1','self-2','self-3'])state.choices.set(id+'-response','yes');
    for(let section=0;section<5;section++){
      const rows=p81.rowsFor(section).flat();
      for(const current of rows){
        const row={...current,pending:false};
        expect(row.text,row,'accepted');
        expect(row.hira,row,'accepted');
        expect('あした宇宙に行く',row,'mismatch');
      }
    }
    for(const answer of ['yes','no']){
      state.choices.set('self-0-response',answer);
      const row=p81.rowsFor(1)[0][1];
      for(const word of ['いいえ','いいや','いや','ううん'])expect(word,row,'incomplete');
      for(const word of ['いえ','うんん','ううんん'])expect(word,row,'mismatch');
      expect('はい',row,answer==='no'?'mismatch':'incomplete');
    }
  }
  expect('いいえ、好きじゃないよ',p81.rowsFor(1)[0][1],'mismatch');
  const casualQ=p81.rowsFor(1)[0][0];
  expect('コーヒーを飲むのが好き？',casualQ,'accepted');
  for(const tail of ['か','よ','ね','よね']){
    for(const punctuation of ['','？'])expect('コーヒーを飲むのが好き'+tail+punctuation,casualQ,'mismatch');
  }
  check(p81.recordedAdjective('掃除するのが得意だよ。')==='strong','P8.1 Casual D5 adjective extraction');
  check(p81.speechText('ううん、好きじゃないよ。').startsWith('ううんん、'),'P8.1 speech-only reading retained');
  p81.setStyle('informal');
  const informalQ=p81.rowsFor(1)[0][0];
  expect('コーヒーを飲むのが好きか？',informalQ,'accepted');
  check(informalQ.question&&!p81.rowsFor(1)[0][1].question,'P8.1 question metadata follows qa');
  const row=p81.rowsFor(0)[0][0];
  for (const filler of ['えーと、',' えっと、あのう。','うーん？']) {
    check(p81.classifyAnswer(filler,row)===null, `P8.1 filler-only transcript is invalid: ${filler}`);
  }
  expect('えーと、本が好きだ。',row,'accepted');
  for (const mark of ['？','?']) {
    expect('本が好きだ'+mark,row,'mismatch');
    const diff=p81.findDiff('本が好きだ'+mark,row.refs,row.style,row.question);
    check(diff.red.has(diff.chars.length-1),'P8.1 highlights the extra question mark');
    expect('コーヒーを飲むのが好き'+mark,informalQ,'accepted');
  }
  expect('コーヒーを飲むのが好き',informalQ,'accepted');
  expect('コーヒーを飲むのが好きか',informalQ,'accepted');
  expect('コーヒーを飲むのが好き',casualQ,'accepted');
  for(const particle of ['よ','ね','よね']){
    const raw=row.text.replace(/。$/u,particle);
    expect(raw,row,'mismatch');
    const diff=p81.findDiff(raw,row.refs,row.style,row.question);
    check([...diff.red].sort((a,b)=>a-b).map(i=>diff.chars[i]).join('')===particle,'P8.1 Informal diff preserves exact particle');
  }
  check(p81.normalize('よくねる','informal')==='よくねる'&&p81.normalize('いえ','formal')==='いえ','P8.1 lexical よ／ね and いえ remain unchanged');
  p81.setStyle('formal');
  const formalQ=p81.rowsFor(1)[0][0];
  for (const suffix of ['','？','?']) expect('コーヒーを飲むのが好きですか'+suffix,formalQ,'accepted');
  expect('いいや、好きじゃないです',p81.rowsFor(1)[0][1],'accepted');
  state.choices.set('self-0-response','yes');
  expect('はい',p81.rowsFor(1)[0][1],'incomplete');
  expect('はい、コーヒーを飲むのが',p81.rowsFor(1)[0][1],'incomplete');
  state.saved.set('compare-0-action:fixed',{raw:'本読むのが好きです。',status:'mismatch',style:'formal',refs:['本を読むのが好きです。']});
  p81.setStyle('casual');
  check(p81.entriesFor81(0)[0]?.includes('🔥 本＿読むのが好きです。'),'P8.1 Copy uses stored style and inserts marker after 本');
}

// P9.6 Formal Vていません -> Vてません contracted form acceptance
{
  const findP96Row = (id) => {
    for (let si = 0; si < p96.sections.length; si++) {
      const ex = p96.sections[si].example;
      if (ex) {
        for (const r of (ex.rows || [])) {
          if (r.id === id) return p96.makeRow(r);
        }
      }
      for (const card of p96.rowsFor(si)) {
        for (const r of card) if (r.id === id) return r;
      }
    }
    return null;
  };
  p96.setStyle('formal');
  const formalCases = [
    ['dr3-1-a', 'いいえ、まだ、読んでいません。', 'いいえ、まだ、読んでません。', 'いいえ、まだ、読みません。'],
    ['dr3-2-a', 'いいえ、まだ、さんぽしていません。', 'いいえ、まだ、さんぽしてません。', 'いいえ、まだ、さんぽしています。'],
    ['dr3-3-a', 'いいえ、まだ、うんどうしていません。', 'いいえ、まだ、うんどうしてません。', 'いいえ、まだ、うんどうしません。'],
    ['dr3-4-a', 'いいえ、まだ、話していません。', 'いいえ、まだ、話してません。', 'いいえ、まだ、話してます。'],
    ['dr4-1-a', 'いいえ、まだ、書いていません。', 'いいえ、まだ、書いてません。', 'いいえ、まだ、書いてます。'],
    ['dr4-2-a', 'いいえ、まだ、せんたくしていません。', 'いいえ、まだ、せんたくしてません。', 'いいえ、まだ、せんたくしました。'],
    ['dr4-3-a', 'いいえ、まだ、おぼえていません。', 'いいえ、まだ、おぼえてません。', 'いいえ、まだ、おぼえます。'],
    ['dr4-4-a', 'いいえ、まだ、はじめていません。', 'いいえ、まだ、はじめてません。', 'いいえ、まだ、はじめました。'],
    ['dr5-1-a', 'きっていません。', 'きってません。', 'きりました。'],
    ['dr5-2-a', '忘れていません。', '忘れてません。', '忘れました。'],
    ['dr5-3-a', 'まだ買っていません。', 'まだ買ってません。', 'まだ買いました。'],
    ['dr5-4-a', '持ってきていません。', '持ってきてません。', '持ってきました。'],
  ];
  for (const [id, full, short, bad] of formalCases) {
    const r = findP96Row(id);
    check(Boolean(r), `P9.6 Formal row ${id} exists`);
    check(p96.classifyAnswer(full, r).judgment === 'accepted', `P9.6 Formal ${id} accepts full form`);
    check(p96.classifyAnswer(short, r).judgment === 'accepted', `P9.6 Formal ${id} accepts contracted Vてません`);
    check(p96.classifyAnswer(bad, r).judgment !== 'accepted', `P9.6 Formal ${id} rejects wrong tense/polarity/verb`);
  }
  p96.setStyle('informal');
  check(p96.classifyAnswer('いいえ、まだ、読んでません。', findP96Row('dr3-1-a')).judgment !== 'accepted', 'P9.6 Informal does not accept Formal Vてません');
  p96.setStyle('casual');
  check(p96.classifyAnswer('ううん、まだ、読んでません。', findP96Row('dr3-1-a')).judgment !== 'accepted', 'P9.6 Casual does not accept Formal Vてません');
  p96.setStyle('formal');
}

console.log(`PASS: unit-japanese-stt (${checks} checks, ${elapsedMs}ms)`);
