# Practice 0.0 仕様書・新規ページ複製基準（PRACTICE00_SPEC）

## 1. 位置づけ

`practice0.0.html` / `practice0.0.js` は、October2026 における日本語Practiceページの動作検証用テスト基準ページであり、今後の新規ページ（例：Practice 5.2 以降）を作成する際の複製元テンプレートである。

- 共通規則の正本は [PROJECT_SPEC.md](PROJECT_SPEC.md) および [UI_LAYOUT_SPEC.md](UI_LAYOUT_SPEC.md) とする。
- 本書は P0.0 固有のテスト構成および新規ページ複製時の確認事項を定める。

---

## 2. 構成一覧（Ex/Dr 1〜6・各 Dr 2 題）

| 枠 | 出典 | Ex 行数 | Dr（2 題） | 主な検証対象機能 |
|---|---|---|---|---|
| **Ex/Dr 1** | P0.0 既存 | 1 行（`example-model`） | `drill-1-1`, `drill-1-2` | 基本キュー・モデル再生・録音・STT判定 |
| **Ex/Dr 2** | P0.0 既存 | なし | `dr2-1-q/a`, `dr2-2-q/a` | Q/A 2 行カード、Y/N 選択（`yn: true` + `responseRules`）、未選択ロック |
| **Ex/Dr 3** | P5.1 Ex3・Dr3-1/2 | 2 行（`p00-ex3-q/a`） | `p00-dr3-1-q/a`, `p00-dr3-2-q/a` | 文法 Tooltip、下線（`.optional-particle`）、背景色（`.p00-highlight-bg`）、否定色（`.degree-negative`）、Y/N 共通処理 |
| **Ex/Dr 4** | P5.1 Ex6（7 行）・Dr6-1/2 | 7 行（`p00-ex4-1`〜`7`） | `p00-dr4-1`, `p00-dr4-2` | 程度表現（`まぁまぁ`、`きぶんが、あまり／ぜんぜんよくないです。`）、Select 2 列候補表示・重複除外・状態保持・Tooltip（`.p00-choice-select`） |
| **Ex/Dr 5** | P9.6 Drill 2（Ex2・Dr2-1/2） | 2 行（`p00-ex5-q/a`） | `p00-dr5-1-q/a`, `p00-dr5-2-q/a` | 複数文 1 録音単位（`いいえ、まだです。今、〜ます。`）、時制バッジ（`Past` / `Present`）、結果保持 |
| **Ex/Dr 6** | P9.6 Drill 3（Ex3・Dr3-1/2） | 2 行（`p00-ex6-q/a`） | `p00-dr6-1-q1/q2/a`, `p00-dr6-2-q1/q2/a` | 3 行構成（Q1・Q2 別録音単位＋A）、`copyKind: 'Q'`、`Past` / `ているPresent` バッジ、`ていません`/`てません` 許容、Mismatch 差分・Copy |

---

## 3. キー設計・話法切替・Copy 規則

1. **録音・結果保存キー (`keyFor(r)`)**:
   - 通常行：`${r.id}:fixed`
   - Y/N 行 (`r.yn`)：`${r.id}:${r.unselected ? 'unselected' : r.answer}`
   - Select 行 (`r.selectChoice`)：`${r.id}:${r.unselected ? 'unselected' : r.selectedChoice}`
   - 話法（Formal / Informal / Casual）はキーに含めず、`saved` 内に録音時 `style` と `answerCandidates` を保持して切替後も結果を復元・再表示する。
2. **話法別モデル・許容回答**:
   - 語彙種別・肯否・話法ごとに `styledForms` / `acceptedByStyle` を明示定義し、単純な文字列置換（`です → だ` 等）による誤変換を防ぐ。
3. **Copy 出力**:
   - `r.copyKind || r.kind` により、Q2 行（`kindSpacer: 'Q', copyKind: 'Q'`）も `Q:` として出力する。

---

## 4. 新規ページ複製時のチェックリスト

1. `practice0.0.html` / `practice0.0.js` を複製し、`body[data-practice]`・ページタイトル・ストレージキー・翻訳キーのプレフィックスを対象ページ固有値へ変更する。
2. `sections` に教材データを定義し、不要なテスト用機能（例：Select を使わないページでの `#drill4` 専用スタイル等）を整理する。
3. `tests/practice00-template.cjs`・`npm run test:smoke`・`npm run test:ci:check`・`npm run test:page` で構文・レイアウト・話法・録音状態保持を確認する。
