# テスト運用ガイドとテスト一覧

> **版：2026-12-09.2**
>
> - 既存のテスト運用方針：ユーザー承認済み（2026-11-14）
> - 現行のテスト体系は §1.1 の4分類に従う。
> - テスト運用規定整備（Smoke 制約・軽量直接検証の型・凍結 `legacy-test` 廃止手順）：2026-12-09 更新
> - 実機受入前テストを共通の `tests/check-page.cjs` に一本化：2026-12-09 更新
> - マニフェスト登録状況（全 102 件）：最小スモーク 1 件＋ブラウザ不要 Node 単体 1 件（Push 時 CI 必須）＋従来グループ 73 件（凍結・手動別枠）＋補助・ページ別チェック 27 件

本ドキュメントは、October2026 プロジェクト（`lt068028/october2026`）における回帰テストの運用方針およびテスト一覧をまとめたものです。

---

## 1. テスト運用の基本方針

### 1.1 テスト体系の4分類

- **CIテスト**：対象のPushごとに自動実行する。標準は `npm run test:unit`、`npm run test:smoke`、`npm run test:ci:check` と構文確認。標準実行に環境変数を要求しない。個別ページの画面テストを追加しない。Smokeの画面対象はP0.0・D0.0に限り、検証範囲に及ぶテンプレート仕様変更ではSmokeも同時に更新する。文書のみの変更の自動起動除外は§1.5に従う。
- **実機受入前テスト**：新規ページ完成時・大改訂時に対象ページを指定して手動実行する。全ページ共通のテスト1本を標準とし、必要な場合だけ変更点の最小限の確認を加える。マニフェストでは `excluded` に置き、無断でPush CIへ組み込まない。標準コマンドは `npm run test:page -- <page>` とする。軽量直接確認は対象ページのみ・600px／1440px・Light／Dark・`pageerror: 0`・変更点のみを標準とする。
- **実機受入テスト**：ユーザーが本番URLで実機操作を行う。実マイク・STT・TTS・表示・操作感を確認し、ユーザーの合格確認をもって受入完了とする。手順と完了報告は [RELAY_WORKFLOW.md §2・§3](../docs/RELAY_WORKFLOW.md#2-作業保存検証) に従う。
- **凍結レガシー**：`legacy-test` の7グループ71本。手動専用・Push CI対象外で、現行仕様との一致を保証しない。更新・追加・流用は行わない。必要な検証は現行仕様から別途作り、旧テストの廃止は [§1.8](#18-凍結-legacy-test-の扱いと廃止手順) に従う。
- **FAIL 時の 2 分岐ルール**：詳細は [`docs/RELAY_WORKFLOW.md` §2](../docs/RELAY_WORKFLOW.md#2-作業保存検証) を正本とします。今回の変更に起因する FAIL、または関連性を切り分けできない FAIL のみ停止し、今回の変更と無関係な既存不具合・環境要因の FAIL のみと根拠をもって切り分けできた場合は停止せず Commit・Push し、結果と根拠を事後報告します（PASS とは偽りません）。
- **エージェントに依存しない基準**：Codex、Google Antigravity 等の担当エージェントや、GitHub Codespaces／Antigravity Remote Agents 等のクラウド作業環境によって、テスト対象・期待値・合格条件を変えません。環境差がある場合はバージョン等の実行条件を明記します。
- **ページ最終確認との区別**：ページの教材・表示・操作・実機確認等を対象にしたページ最終確認は、自動テストの実行とは別に扱います。
- **ページ限定実行**：環境変数（例: `PRACTICE_PAGES=practice8.1` 等）で対象を絞り込める既存テストは、必要時に変更・影響範囲に応じてページ限定で実行できます（`npm run test:smoke` の環境変数不要原則とは区別します）。

CIテストの所要時間は、依存導入とジョブ待ちを除いた各コマンドのテスト本体で測る。

- **ブラウザスモークテスト（`npm run test:smoke`）**：所要時間の上限は10秒とする。
- **単体テスト（`npm run test:unit`）**：軽量に保ちながらテスト件数の増加を許容する。所要時間が20秒を超えるたびに、軽量化の案を提示する。20秒は合否の上限ではなく、軽量化提案の基準とする。

### 1.2 正式サポート端末と画面幅に関する方針
- **正式な対応対象はPCおよびタブレット**: 本プロジェクトにおける正式なレスポンシブ・レイアウト検証対象はPCおよびタブレット画面のうち、幅600px以上です。600px・900px・1440px等は代表的な確認幅であり、1440pxを上限とはしません。
- **スマートフォン幅（375px）の扱い**: スマートフォン幅（375px）での表示検証は、過去の検証記録や一部既存テストコード（`viewport: { width: 375 }`）に含まれていますが、現行プロジェクトにおける**必須の合格条件ではありません**。過去の記録やテストコード内の375px記述を、現在の必須要件と誤認しないようにしてください。

### 1.3 テスト結果と合格判定の区別
以下の事実はそれぞれ独立しており、厳密に区別して扱います。
1. **テストファイルが存在すること**: テストファイルが存在しても、それが現在の最新仕様を完全に保証しているとは限りません。
2. **テストが現在の仕様に対応していること**: 過去の仕様を前提とした古いテストや、表示fixtureのみを検証するテストが存在します。
3. **テストを実行したこと / テストが成功したこと**: Playwrightやモック環境での機械的自動検証に成功した状態です。
4. **ユーザーの実機確認が完了したこと**: 公開URLまたは実機ブラウザ環境で、実際の音声合成品質、マイク録音、音声認識精度、表示・操作感をユーザー自身が確認した状態です。自動テストの成功をもって実機確認済みとみなすことはできません。

### 1.4 実行環境とコマンド一覧
- **作業環境の区分と保証範囲**：ユーザーPCのローカル環境にはNode.jsを導入しません。作業環境の区分および各クラウド作業環境で保証する実行範囲は [`AGENTS.md` §1「ローカル環境の利用」](../AGENTS.md) を正本とします。
- **Push前実行**：自動テストは、Node.js／Playwright／Chromiumを実行できるクラウド作業環境でPush前に実行します。
- **エージェント非依存の共通コマンド**：
  - **普段の最小スモークテスト（Antigravity / Codespaces / GitHub Actions 共通）**: `npm run test:smoke`（＝ `node tests/smoke-p00-d00.cjs`。環境変数なしで `./node_modules` と `/tmp/pw/node_modules`・システム/Playwright Chromium を自動解決します）
  - **ブラウザ不要の日本語 STT 単体テスト（Push 時 CI 必須・1〜2秒）**: `npm run test:unit`（＝ `node tests/unit-japanese-stt.cjs`。環境変数・ブラウザ不要）
  - **実機受入前テスト（手動実行）**: `npm run test:page -- <page>`（＝ `node tests/check-page.cjs <page>`。環境変数なし）。実行例は §3.0 を参照。
  - **マニフェスト整合チェック**: `npm run test:ci:check`（＝ `node scripts/run-ci-tests.cjs --check`）
  - **折々の従来グループ単体実行**: `node scripts/run-ci-tests.cjs --group <ID>`（`1`, `2`, `3A`, `3B`, `4A`, `4B`, `5`）
  - **折々の従来 71 件一括実行**: `npm run test:ci`（＝ `node scripts/run-ci-tests.cjs --all`）
  - **個別テストの直接実行**: `node tests/<file>.cjs`（`npm test` は従来どおり `tests/e2e-all-practice-pages.cjs` のみを実行）
- **検証手順・完了判定の正本**：区分・開始条件・FAIL 時 2 分岐・Push前検証の詳細は [`docs/RELAY_WORKFLOW.md` §2](../docs/RELAY_WORKFLOW.md#2-作業保存検証) を正本とします。
- **実行環境補足**：サイト本体にはビルド手順やnpm実行時依存はありません（静的HTML/CSS/JS構成）。自動テストはNode.js、Playwright、Chromiumを使用します。GitHub Actionsのテスト実行用Node.jsはWorkflowで24を指定します（`actions/checkout@v5`・`actions/setup-node@v5` はNode.js 24ランタイム対応版）。

### 1.5 GitHub Actions CIの起動・重複実行制御

- **Push / PR 時（必須・最小ライン）**：`main` へのコード／テスト／ワークフロー等の変更（`*.md`・`**/*.md`・`docs/**` のみの変更は除外）で `.github/workflows/test.yml` の **`smoke` Job** のみを実行します（`node --check practice0.0.js uebung0.0.js drill-answer-rules.js practice9.6.js`、`node scripts/run-ci-tests.cjs --check`、`npm run test:unit`、`npm run test:smoke`）。従来の 7 グループ 71 件や実機受入前テスト（`tests/check-page.cjs`）は Push / PR では起動しません。
- **手動実行（`workflow_dispatch`・別枠）**：文書のみの変更であっても利用できます。`inputs.suite` で `smoke`（既定）／`legacy-all`（従来 7 グループ 71 件）／`group`（`inputs.group` で単一グループ選択）を切り替えて実行できます。
- 同一ワークフロー・同一Git refでは、新しい実行が古い実行を置き換えます（`cancel-in-progress: true`）。キャンセルされた実行は合格ではなく「最新変更によって不要になった旧実行」として扱います。
- 文書のみの変更でCIが起動しないことは、テスト合格を意味しません。アプリコード・テスト対象が変わっていないため、CI実行を省略した状態として扱います。
- 起動条件と実行構成の実装正本は `.github/workflows/test.yml` とします。

### 1.6 検証方法の選択とCI対象との照合

- **普段の作業**：`npm run test:unit`・`npm run test:smoke`（最小スモーク）と構文チェックを基準とし、変更箇所・直接影響する範囲に応じて必要な確認（`npm run test:page -- <page>` 等）を追加します。
- **実機受入前テスト・凍結レガシー**：前者は§1.1の対象ページを手動で検証する。後者を実行する場合はユーザーが明示した範囲で、`workflow_dispatch`（`legacy-all` / `group`）または既存ランナーを用いる。
- **CI対象の確認**：テストファイルが存在することだけで Push 時 CI 実行対象と判断せず、`tests/ci-groups.json`（登録正本）と `.github/workflows/test.yml`（起動正本）を確認します。
- **未検証の扱い**：実施できなかった検証は未実施と理由を明示し、PASS と扱いません。
- **結果の意味**：Push 時 `smoke` Job の成功は、最小スモーク＋Node 単体テストの成功を意味します。従来 73 件・補助 22 件やユーザーの実機確認まで成功したことを意味しません。

### 1.7 テスト作成・改訂時の検証対象および共通テスト整合規定（2026-11-18追記）

- **画面上の最終描画結果・算出スタイル・要素間の幾何関係の直接検証**：機能・表示修正のテストでは、内部変数やクラス付与だけでなく、学習者の画面に最終的に描画される DOM 要素・テキスト・算出スタイル（`getComputedStyle`）を直接検証すること。幅計測に基づいて列・トラック幅や段組みを決める場合は、計測対象が同じ表示単位の全要素（兄弟要素のアイコン・マーカー・ラベル等を含む）を含むことに加え、計測値→CSS変数／レイアウトトラック→隣接要素の位置という伝達経路を確認する。実ブラウザ検証では、対象ページを実際に開き、対象要素と隣接要素の矩形・間隔・重なりを測定し、必要な幅・表示切替条件を確認する。静的ソースコード検査は補助として使用できるが、最終描画・要素間の位置関係を確認した代わりにはならない。
- **仕様改訂時の個別テスト・共通テスト同時整合確認**：仕様書の動作ルールを改訂した際は、対象ページの検証と、適用対象を含む現行の共通テストの期待値を同時に照合する。凍結レガシーは更新しない。
- **合意した別回答・STT表記揺れの入力**：モデル文の自己照合に加え、承認された別回答・表記揺れを実際のページ判定関数へ入力する。人力で確認した raw STT は文字列を整形せず、設問IDと期待判定を対にして回帰ケースへ登録する。正答として通す例だけでなく、意味・文法等が異なる拒否例も登録する。全回答行、ページが提供する文体、回答選択など判定に影響する状態を対象とし、モデル／生成かなの自己照合と実STT表記の確認結果を別に報告する。表示・raw保存・Copyの確認は判定テストと区別する。実STT例のない候補を認識器の実機確認済みと扱わない。

- **`node tests/stt-orthography-regression.cjs`**：P0.0／P5.1／P5.2／P7.6／P8.2／P9.6の全回答行、およびP5.3 Drill 1について、モデル文と生成かな文を全提供文体で照合する。P5.2は全提供文体で登録済み許容候補とY/N反対選択時の拒否も確認し、P0.0／P5.2／P5.3 Drill 1の月表記受理・形容詞違いの拒否を検証する。人力で確認した raw STT の回帰ケースは設問ID・文体・選択状態・原文文字列を含めて追加する。手動・ページ横断の回帰確認であり、Push CIには登録しない。

### 1.8 凍結 `legacy-test` の扱いと廃止手順

従来の 7 グループ 71 テスト群（`legacy-test`）は **凍結**（手動専用・通常保守の対象外・現行仕様との一致は保証しない）とします。廃止・置換の進捗を管理する個別台帳は作成せず、次の 4 ステップで段階的に整理します。

1. **発動条件**：対象ページを改訂するときに、そのページに紐づく凍結テストを見つけた、または選択した場合のみ（先回りの一括整理はしない）。
2. **処置判断**：テスト 1 本ごとに「置換（現行仕様を検証する新軽量検証を用意し、旧テストを外す）／廃止」のどちらかを選ぶ（分類目安：共通ロジック、レイアウト、ページ固有）。
3. **反映範囲**：同一コミットで「`tests/` ファイル削除」「`tests/ci-groups.json` からの除外」「`tests/README.md` 該当記載の更新」の 3 点を揃え、`npm run test:ci:check` が通ることを確認する。
4. **報告**：完了報告とコミットメッセージに、廃止または置換したテスト名と理由（置換先）を記載する。

- **制限**：複数ページにまたがる一括廃止は通常作業に含めず、必要な場合はユーザーの指示による独立作業とする。

---

## 2. 基本的な音声回帰テスト（代表例）

音声操作の中核ロジック（トランジション、ライフサイクル、リカバリ、リレー）を変更した際に参照・選択する基本テスト群です。

```bash
node tests/audio-transitions.cjs
node tests/audio-lifecycle.cjs
node tests/audio-recovery.cjs
node tests/audio-relay.cjs
node tests/relay-zero-gap.cjs
```

※ 上記コマンドは代表的なテストの例示であり、日常の小修正でこれらすべてを一律に実行することを義務付けるものではありません。変更内容に応じたテストを選択してください。

---

## 3. テスト一覧（用途別の整理）

- **マニフェスト登録状況（全 109 テスト、`tests/ci-groups.json`）**：
  - **Push 時 CI 必須（最小スモーク 1 件＋Node 単体 1 件）**：`tests/smoke-p00-d00.cjs`（`npm run test:smoke`）、`tests/unit-japanese-stt.cjs`（`npm run test:unit`）
  - **手動・別枠（凍結 7 グループ 73 件）**：Group 1, 2, 3A, 3B, 4A, 4B, 5（`workflow_dispatch` の `legacy-all` / `group`、または `scripts/run-ci-tests.cjs` で必要時に実行）
- **CI 対象外（個別補助・ページ実機前チェック 42 件）**：`check-page.cjs`（`npm run test:page -- <page>`）, `practice00-dr7-note-select.cjs`, `p00-dr7-10-regression.cjs`, `copy11.cjs`, `copy12.cjs`, `copy21.cjs`, `copy22.cjs`, `copy23.cjs`, `copy71.cjs`, `copy73.cjs`, `copy81.cjs`, `eyeless-answer-icons.cjs`, `fluent-filled.cjs`, `recorded-play-icons.cjs`, `legacy-mic-icons.cjs`, `legacy-model-speaker-icons.cjs`, `practice21-checkmark-stroke.cjs`, `practice21-feedback-icons-preview.cjs`, `practice21-feedback-status.cjs`, `practice21-feedback-wrap.cjs`, `practice21-keep-going.cjs`, `qa-role-policy.cjs`, `recording-session-engine.cjs`, `stt-orthography-regression.cjs`, `yn-segmented-controls.cjs`, `practice53-stage1.cjs`, `practice53-informal.cjs`, `practice53-casual.cjs`, `practice53-stage2.cjs`, `practice53-stage3.cjs`, `practice84-stage1.cjs`, `practice84-stage3.cjs`, `practice84-informal.cjs`, `p72-tense-badges.cjs`, `p73-past-badge.cjs`, `practice85-stage1-unit.cjs`, `practice85-stage1.cjs`, `practice86-unit.cjs`, `practice86.cjs`, `practice91-unit.cjs`, `practice91.cjs`, `practice92-unit.cjs`
- **対象ページ数・検証範囲の最新基準**：`fluid-width.cjs`（12 ページ）、`global-display.cjs`（12 ページ）、`example-vertical-spacing.cjs`（既定 14 ページ）、`section-spacing.cjs`（practice・pronunciation・composition の HTML 走査）、`tooltip-layout.cjs`（9 Practice ＋ Composition・Pronunciation 対象、Mouse Hover / Tab Focus / Escape 閉鎖 / Voice Dropdown 優先 Escape / Touch / Practice 8.2・Übung 1.1 契約検証）。

### 3.0 CIテストと実機受入前テスト

- **`node tests/smoke-p00-d00.cjs`**（`npm run test:smoke`／Push 時 CI 必須）
  - **対象**: Practice 0.0（`practice0.0.html`）および Deutsche Übung 0.0（`uebung0.0.html`）
  - **検証内容**: 初期表示・`pageerror: 0`・共通 SVG（Script Mode / Display / 翻訳 Dictionary / Lightbulb Regular `currentColor` / マイク 20px）、モード切替（P0.0: Script / Speech Style / English Cues、D0.0: DE / AT / CH・English Cues 時 `.uebung-cue-alt-line` 非表示・`.inactive-mode`）、中核判定・保護（P0.0: Casual 非縮約形許容・`dr2-1-a` `selectionHelp` 解消・Copy Mismatch 保存時基準・空 STT 保護、D0.0: 3 段階判定・Incomplete 末尾 `…` 重複抑止・空 STT 保護）、レイアウト（600px / 1440px、Light / Dark、横はみ出し 0、`… Not yet` 右寄せ、STT折り返しの全幅・操作との重なり防止・ページ別の符号付き開始位置と継続行位置、`.result-notice` 18.2px、Autostop Tooltip `2s of silence.`）。P0.0は固有のMismatch先頭ブロックを含めて判定し、D0.0は独自基準を使う。375px は対象外。
  - **実行場面**: 普段の通常作業・Push 前確認・GitHub Actions Push 時必須チェック。
- **`node tests/unit-japanese-stt.cjs`**（`npm run test:unit`／Push 時 CI 必須・ブラウザ不要・1〜2 秒）
  - **対象**: `drill-answer-rules.js`・Practice 9.6（全 40 問 × 3 文体）・Practice 0.0（全問 × 3 文体）
  - **検証内容**: 本番関数を直接 `vm` 読み込みし、`JAPANESE_READINGS` 活用・送り仮名単体、全問 × 3 文体の漢字/かな・送り仮名・時刻・`家/いえ/うち`・`ですよ`・Casual 縮約 4 組正逆・`Incomplete` の判定と `findDiff()` 誤爆 0（文中 `よ`/`ね` 保持含む）、誤受理防止対テスト（`8時30分`・時制/肯否/述語違い）、モデル・TTS 変換・翻訳 5 言語・Copy（`Practice 9.6 — ...` 見出し・文体切替不変・空 STT 除外）を検証。
  - **実行場面**: 普段の通常作業・Push 前確認・GitHub Actions Push 時必須チェック。
- **`npm run test:page -- <page>`**（実機受入前テスト、手動実行・Push CI 対象外）
  - **対象**：共通仕様に対応した学習ページ。確認する HTML ファイル名を指定する。
  - **STT折り返し位置**：`.result-main-row`との開始位置・継続行の開始位置を符号付きで検査する。P0.0のMismatch先頭ブロックとP8.2のretry-label余白はページ固有条件として扱い、P8.2の数値を他ページへ一律適用しない。
  - **実行例**
    - `npm run test:page -- practice0.0.html`
    - `npm run test:page -- practice9.6.html`
    - `npm run test:page -- uebung0.0.html`
  - **検証内容**：共通設定の応答、モデル再生・停止・ロック、モックによる録音結果と空 STT 保護、Copy、`600px / 800px / 1440px` × Light / Dark での横スクロールと結果欄の折り返し、ページエラーの有無。
  - **実行場面**：新規ページ完成時・大改訂時の実機受入前確認。
- **`npm run test:p84-stage1`**（P8.4のP0.0構造・全3ドリル回帰確認、手動実行・Push CI対象外）
  - **検証内容**：Ex 3組・Dr 3本（24問・72行）のQ/Y/N行・単一Drill番号・右側スピーカー／マイク、Beyond L8 Words（`ことば(1語)`）、Copyボタン3箇所、Casual既定とInformal切替時の左キュー「はい、／いいえ、」除去、Casual回答がDr本文に表示されないこと、漢字／ひらがな切替、600px / 1000px / 1440pxの横はみ出し、およびページエラー。
  - **実行場面**：P8.4の構造・回答表示・Script Mode・Speech Styleを変更したとき。
- **`node tests/practice84-stage3.cjs`**（P8.4 段階3 翻訳データ静的検証、手動実行・Push CI対象外）
  - **検証内容**：P8.4の全81文状態（Ex 9行 + Dr 72行）に対する5言語（`en`/`de`/`it`/`fr`/`es`）計405件の翻訳キー網羅・非空検証。
  - **実行場面**：P8.4の翻訳データ・状態キーを変更したとき。
- **`node tests/practice84-informal.cjs`**（P8.4 Informal／Casual 静的検証、手動実行・Push CI対象外）
  - **検証内容**：全81文状態のInformalモデル、「はい、／いいえ、」除去後の左キュー生成、Informalでの「か」あり/なし許容と「よ／ね／よね」拒否、Casualでの終助詞「か」拒否と語彙内「か」（`にぎやか`・`しずか`）保持。
  - **実行場面**：P8.4のInformal／Casualモデルや回答判定ロジックを変更したとき。
- **`node tests/practice85-stage1-unit.cjs`**（P8.5 第1段階 単体ロジック検証、ブラウザ不要・手動実行・Push CI対象外）
  - **検証内容**：全61項目（Ex 10組・Dr 51問：Dr1 5問、Dr2 Ichidan-Verbs 5問、Dr3 Godan-Verbs 8グループ〔く・ぐ・す・つ・ぬ／む・ぶ・る・う〕Ex 8組＋Dr 41問）の肯定／否定ペア表示、Ex2語尾強調（`ます`・`ません`・`る`・`ない`）、Ex3〜Ex10ローマ字付加・強調（`きki`/`くku`/`かka`〜`いi`/`うu`、Ex10 `わwa` は否定色 `.p85-negative-highlight`）、全61項目の肯定ます形へのVocab Tooltip（`ローマ字, 意味` 形式、否定・辞書・ない形非付与）、L8漢字制御と語単位読み正規化、正解ペア受理、片方のみ（肯定のみ／否定のみ）のIncomplete判定、空文字・空白のみSTTのIncomplete非該当（保護）、順序違い・活用違い・終助詞・応答詞付きのMismatch判定、およびP8.5用Copy形式（Ex除外、`Ichidan-Verbs`／`Godan-Verbs`見出し）。
  - **実行場面**：P8.5の第1段階データ・ペア判定・Copy形式を変更したとき。
- **`node tests/practice85-stage1.cjs`**（P8.5 第1段階 ブラウザ構造・レイアウト検証、Playwright必須・手動実行・Push CI対象外）
  - **検証内容**：P8.4との共通UI（Global Settings・電球）比較、P8.5のSpeech Style（Informal選択、Formal／Casual非対応表示）確認、P0.0との全10 Example矢印SVG・スピーカーラッパー（`.ex-audio-icon`）・寸法・矢印とスピーカーアイコン中心揃え比較、Ex2の語尾強調表示（`ます`・`ません`・`る`・`ない`のみ）、Ex3〜Ex10のローマ字表示・強調、Ex2〜Ex10のP0.0 `.p51-na-highlight` およびEx10 `わwa` の否定色 `.p85-negative-highlight` とLight/Dark背景色・文字色・角丸・余白・太字一致、Ex 10組・Dr 51問の肯定ます形Tooltip（`ローマ字, 意味` 文言・否定形／モデル側への非付与・Hover/Focus表示と画面内収まり）、DrillごとのCue幅共有とスピーカー／マイク位置整列、Dr3-39の括弧付きCueおよび短形式モデル音声データ、Hint切替／Beyond／Q・Y・N／翻訳非存在確認、全Ex 10行（Dr3グループ見本7行含む）・Dr 51行（Dr1: 5、Dr2: 5、Dr3: 41）・`Ichidan-Verbs`／`Godan-Verbs`見出し・Copyボタン3箇所、漢字／ひらがな切替、600px / 1000px / 1440pxの横はみ出し、およびページエラー。
  - **実行場面**：P8.5第1段階のDOM構造・CSS・画面表示を変更したとき。
- **`node tests/practice86-unit.cjs`**（P8.6 Formalページ 単体ロジック検証、ブラウザ不要・手動実行・Push CI対象外）
  - **検証内容**：全27問（Dr1〜3各Ex 1＋Dr 8）の `leftDisplayText`（With漢字／Hiragana）・`modelDisplayText`（`と、` 非表示）・`ttsText`（Dr1/Dr2 `と、` 付与）、L8漢字制御境界（`らい月` に `来月` 非混入）、Dr1〜3の正誤・Incomplete判定（Dr3は `いいえ、` 有無双方を受理、空STTはIncomplete非該当）、およびP8.6用Copy出力（Ex除外、`Practice 8.6 — Drill N: ... — Formal — YYYY-MM-DD`）を検証。
  - **実行場面**：P8.6の教材データ・表記・判定・Copy出力を変更したとき。
- **`node tests/practice86.cjs`**（P8.6 Formalページ ブラウザ構造・レイアウト検証、Playwright必須・手動実行・Push CI対象外）
  - **検証内容**：全27問（固定Ex 3行・Dr 24行）、固定公式 `.p86-formula` 3件、電球SVG 3件、Copyボタン3箇所、Speech Style／Vocab／Beyond／Tooltip／翻訳UIの非存在、With漢字／Hiragana切替、600px / 1000px / 1440pxの横はみ出し、およびページエラー。
  - **実行場面**：P8.6のDOM構造・CSS・画面表示を変更したとき。
- **`npm run test:p00-dr7-10`**（P0.0 Dr7〜Dr10専用回帰確認、手動実行・Push CI対象外）
  - **検証内容**：Dr7／Dr8 Select候補、Dr9のQ＋独立回答2行とQ行のみの時制、Dr10のQ/A・Q行のみの時制・未選択Y/Nと録音ロック、対象行のスピーカー／マイクを一度確認する。続けて同じページを再読込せず、`600px / 800px / 1440px` × Light / Darkで共有Cueトラック後の操作位置・折返し・横はみ出しを確認する。フォント読込と画面描画の安定後に寸法を測り、最後にページエラーを確認する。結果には検査件数と所要時間を出す。
  - **実行場面**：P0.0 Dr7〜Dr10の構造・Cue幅・操作配置・選択状態を変更したとき。
- **`npm run test:p53-stage1`**（P5.3第1段階の内容・操作回帰確認、手動実行・Push CI対象外）
  - **検証内容**：4 DrillのEx／カード数、D1全10問の正誤選択・Present/Past生成・Note文面と保持、D2の6副詞と肯否・時制生成、D3のペア選択と時制バッジ、D4のQ＋Y/N応答と肯否・時制、Tooltip／English Cuesの基本訳一致とEnglish Cues見出し、600px / 1000px / 1440pxの横はみ出し、およびページエラー。
  - **実行場面**：P5.3第1段階の教材構造・生成文・選択・時制・Tooltipを変更したとき。
- **`npm run test:p53-informal`**（P5.3 Informal 段階の回帰確認、手動実行・Push CI対象外）
  - **検証内容**：Informal 切替時の Ex 表示、Drill 1 の選択・時制別全文回答候補、Drill 2 の副詞・肯否・時制、Drill 3 のQ「か」有無と回答文、Drill 4 のY/N・時制・な形容詞活用、およびページエラー。
  - **実行場面**：P5.3 の Informal 表示・TTS・許容回答処理を変更したとき。
- **`npm run test:p53-casual`**（P5.3 Casual 段階の回帰確認、手動実行・Push CI対象外）
  - **検証内容**：Casual切替時のEx／Drモデル、疑問文の「？」と「か／よ」不付加、Y/N応答詞、肯定・否定・時制・な形容詞活用、終助詞「よ／ね／よね」の回答候補、およびページエラー。
  - **実行場面**：P5.3のCasual表示・TTS・許容回答処理を変更したとき。
- **`npm run test:p53-stage2`**（P5.3 Beyond追加の回帰確認、手動実行・Push CI対象外）
  - **検証内容**：段階0で確定したBeyond L5 Words 34語の一覧を固定期待値として、L5漢字制御表記・`【L{N}】`／`【Genki外】`ラベル・英語意味・共通表示形式（項目内にDrill番号を付けない）、Kanji／Hiragana切替、件数表示、開閉、600px / 1000px / 1440pxのLight／Dark横はみ出し、およびページエラー。実装差分に合わせて期待リストを自動変更しない。
  - **実行場面**：P5.3のBeyond語彙一覧・表示切替を変更したとき。
- **`node tests/practice53-stage3.cjs`**（P5.3 段階3 翻訳対応の検証、手動実行・Push CI対象外）
  - **検証内容**：P5.3の全204文状態（Ex 8行 + Drill 1 40状態 + Drill 2 72状態 + Drill 3 30状態 + Drill 4 54状態）に対する5言語（`en`/`de`/`it`/`fr`/`es`）計1020件の翻訳キー網羅・非空検証、全8 Ex行の翻訳コントロール表示と言語別の実描画、Select／時制／Y/Nを選んだDrill行のSTT後翻訳追従、600px / 1000px / 1440pxのLight／Dark横はみ出し、ページエラー、および指定した監査済み訳文の意味・時制回帰。
  - **実行場面**：P5.3の翻訳データ・状態キーを変更したとき。

### 3.1 音声操作・録音・リレー・ライフサイクル

原則として外部環境に依存しない制御可能な代替（モック）を使用していますが、一部テストではブラウザ標準 API ラッパーや明示的なイベント制御を併用しています。実際のブラウザ音声認識精度、実TTS発音、実マイク音質を保証するテストではありません。

- **`node tests/audio-transitions.cjs`**
  - **対象**: 作文、発音1、発音2
  - **検証内容**: 有効な録音→自動再生→次行、Labの左右切り替え、録音→再生→モデル音→再録音、マイク許可拒否からの復帰、Autostop ON/OFF、禁止カーソル、モデル収音の終了通知欠落、発音2のリレー／手動／Labで再生中ボタンがStop状態（SVG、またはSVG非対応時の`Stop`文字fallback）になることと再生中Autoplay切替許可、Casual無効化、案内表示の検証（84項目）。
  - **実行場面**: 作文・発音ページの音声状態遷移やAutostop/Autoplay設定の変更時。
- **`node tests/audio-lifecycle.cjs`**
  - **対象**: 9ページ（Practice 1.1／1.2、7.1〜7.3、8.1、Composition 1、Pronunciation 1／2。`PRACTICE_PAGES` で絞り込み可能）
  - **検証内容**: 操作ロック、再生キャンセル、遅延イベント、ページ離脱、Voice変更とモデル曲線の無効化（167項目）。
  - **実行場面**: 排他ロック制御、ページ離脱時の音声停止、音声モデル切り替え処理の変更時。
  - **実行例**: `PRACTICE_PAGES=practice8.1 node tests/audio-lifecycle.cjs`
- **`node tests/audio-recovery.cjs`**
  - **対象**: 全8ページ
  - **検証内容**: TTSタイムアウト（20秒）、録音再生duration＋3秒（未取得時23秒）、作文の個別・リレー表示、Lab解析10秒タイムアウト、未完了のdecode/close処理、録音データ保持・再試行・遅延結果の破棄。Worker計算一致とCPU占有Workerの中断（88項目）。
  - **実行場面**: タイムアウト処理、エラーリカバリ、Worker通信の修正時。
- **`node tests/audio-relay.cjs`**
  - **対象**: 12ページ（Practice 1.1／1.2、2.1〜2.3、7.1〜7.3、8.1、Composition 1、Pronunciation 1／2。`PRACTICE_PAGES` で絞り込み可能）
  - **検証内容**: 自動リレー全区間の表示、途中OFF後の継続、次回録音への設定適用、個別再生表示、TTSエラー時の中止と録音保持、別再生・次録音によるキャンセル、遅延通知の破棄、LabのInstructionとTTSエラー時のマイク解放（293項目）。モデルTTS速度指定値、録音再生1.0の確認。
  - **TTS速度の扱いに関する注意**:
    - テストコード内で照合されているTTS速度（練習1・2系: 0.75、練習7系: 0.8、作文・発音・8系等: 0.9）は、既存ページの実装に合わせた**テストコード上の現行検証値（実装値）**である。
    - これらの数値をページ番号に応じた今後の標準仕様として扱わない。新規作成・更新する通常Drillの標準速度は「0.9」とするプロジェクト方針と混同しないこと（今回はテストコードおよびページ実装の変更は行わない）。
  - **実行場面**: 録音後の自動リレー再生や再生キュー処理の変更時。
  - **実行例**: `PRACTICE_PAGES=practice8.1 node tests/audio-relay.cjs`
- **`node tests/recorded-play-icons.cjs`**（旧13ページの録音音声Play Circle表示横断検査、Playwright必須・手動実行・Push CI対象外）
  - **対象**: 旧13ページ（`practice1.1`、`practice1.2`、`practice2.1`、`practice2.2`、`practice2.3`、`practice7.1`、`practice7.2`、`practice7.3`、`practice8.1`、`practice8.3`、`composition1`、`pronunciation1`、`pronunciation2`。`PRACTICE_PAGES` で絞り込み可能）
  - **検証内容**: 有効STT録音モックで録音済み結果を生成し、`.recording-result` 内の録音再生ボタンに `svg.fluent-icon-playCircle`（24×24px、Regular variant、`▶️` fallbackなし）が表示されること、および再生完了後に通常のPlay Circle Regular表示へ復帰することを確認。
  - **実行場面**: 旧ページの録音再生ボタンアイコンや `FluentIcons.create/markup('playCircle', 24, '', 'regular')` の変更時。
  - **実行例**: `CHROMIUM_PATH=/usr/bin/chromium node tests/recorded-play-icons.cjs`（個別確認例：`PRACTICE_PAGES=practice8.3 node tests/recorded-play-icons.cjs`）
- **`node tests/legacy-mic-icons.cjs`**（旧13ページの録音開始ボタンMic SVG横断検査、Playwright必須・手動実行・Push CI対象外）
  - **対象**: 旧13ページ（`practice1.1`、`practice1.2`、`practice2.1`、`practice2.2`、`practice2.3`、`practice7.1`、`practice7.2`、`practice7.3`、`practice8.1`、`practice8.3`、`composition1`、`pronunciation1`、`pronunciation2`。`PRACTICE_PAGES` で絞り込み可能）
  - **検証内容**: 各ページの録音開始ボタン（`[data-audio-role="record"]`）に `svg.fluent-icon-mic`（20×20px、Regular variant、`aria-hidden="true"`）と「とる」が表示され、`🎙️`／`⏺️` 絵文字が残っていないこと、および録音中の無効化と停止後の再有効化・SVG保持を確認。
  - **実行場面**: 旧ページの録音開始ボタンアイコンや `FluentIcons.create/markup('mic', 20)` の変更時。
  - **実行例**: `CHROMIUM_PATH=/usr/bin/chromium node tests/legacy-mic-icons.cjs`
- **`node tests/legacy-model-speaker-icons.cjs`**（旧13ページのモデル音声Speaker SVG横断検査、Playwright必須・手動実行・Push CI対象外）
  - **対象**: 旧13ページ（`practice1.1`、`practice1.2`、`practice2.1`、`practice2.2`、`practice2.3`、`practice7.1`、`practice7.2`、`practice7.3`、`practice8.1`、`practice8.3`、`composition1`、`pronunciation1`、`pronunciation2`。`PRACTICE_PAGES` で絞り込み可能）
  - **検証内容**: 各ページのモデル音声ボタン（`[data-audio-role="listen"]`）に `svg.fluent-icon-speaker2`（20×20px、Regular variant、`aria-hidden="true"`）が表示され、`🔊` 絵文字が残っていないこと、再生中の `Stop 24 Regular` 表示、および自然終了・手動停止後の Speaker 2 SVG・ラベル・寸法復帰を確認。
  - **実行場面**: 旧ページのモデル音声ボタンアイコンや `FluentIcons.create/markup('speaker2', 20)` の変更時。
  - **実行例**: `CHROMIUM_PATH=/usr/bin/chromium node tests/legacy-model-speaker-icons.cjs`
- **`node tests/relay-zero-gap.cjs`**
  - **対象**: 全11練習ページ
  - **検証内容**: 通常Drillの実録音後経路において、疑似TTS終了コールバックと同一同期ブロック内でAudio.playが即座に呼び出されること（間隔0秒）を確認。
  - **実行場面**: リレー再生開始タイミングの変更時。
- **`node tests/practice72-audio-interruption.cjs`**
  - **対象**: Practice 7.2
  - **検証内容**: 新しい行での録音開始時に先行するモデルTTSおよび録音Audioが即座に中断される排他制御、古いAutoplayコールバックの破棄、データ損失のない再録音動作。
  - **実行場面**: 行間移動時の音声中断・排他制御の変更時。

- **`node tests/f4-recording-limits.cjs`**
  - **対象**: 日本語の録音対象14ページ（`PRACTICE_PAGES` で絞り込み可能）
  - **検証内容**: 発話開始前5秒停止（Autostop ON時のみ）と停止理由メッセージ `No speech detected within 5 seconds.`、Manual時は発話前5秒を超えて録音が継続すること、発話後の連続2.0秒無音停止と途中発話による計測リセット（Autostopのみ）、Manual時の発話後無音停止なし、20秒の絶対上限と停止理由メッセージ `Auto-stopped after 20 seconds.`（Autostop／Manual双方）、認識終了イベント単独では2.0秒の無音停止を代替しないこと、および停止時のマイク・音量監視リソース解放。制御されたモック環境による検証。
  - **実行場面**: 共通録音停止条件または対象ページの録音停止監視ロジックを変更した場合。

---

### 3.2 回答判定・STT・TTS

文字列を実際のページ判定ロジックに入力して検証するテスト群です（マイクの音響認識精度の試験ではありません）。

- **`node tests/p00-d00-template.cjs`**
  - P0.0（日本語テンプレート）および D0.0（ドイツ語テンプレート）の詳細検証（従来 Group 4B／手動・別枠。日常の最小スモークは `tests/smoke-p00-d00.cjs` を使用）。
- **`node tests/answer-rules.cjs`**
  - **対象**: 共通回答判定を使用するページ群、およびPractice 0.0の回答表示
  - **検証内容**: 各文体での「よ／ね／よね」、Formal質問の「か」、数字の表記揺れ、主語と目的語の区別、時間条件、言い直し、Habit必須語の正誤判定に加え、Practice 0.0のSpeech StyleによるEx／Drモデル・TTS切替、疑問文形式、回答候補の分離、録音時点の判定スナップショット、録音URLの置換・破棄時の解放を確認する。共通Mismatch差分処理とPractice 0.0のDrill 1／2三段階判定、候補選択、フィラーの差分中立性、幅に応じた折り返し、Footprints寸法、Copyマーカー・raw STT保持・Mismatch欠落記号挿入・4ページのD1.1準拠赤字／通常太さも確認。
  - **実行場面**: 回答判定ルールや正規化ロジックの修正時。
- **`node tests/stt-display.cjs`**
  - **対象**: 全10対象ページ
  - **検証内容**: 平仮名保持、課別カタカナ、専攻限定語彙、境界判定、同音語、全角記号・空白の処理、誤答差分の文字対応。
  - **実行場面**: 音声認識結果（STT）のテキスト整形・表示ロジック変更時。
- **`node tests/tts-model-script.cjs`**
  - **対象**: 公開11練習ページ
  - **検証内容**: 表示モード（漢字／ひらがな等）に依存せず、漢字かな交じりの同一モデル文がブラウザTTSへ渡ることを確認。P1.2／P2.1／P2.2／P2.3／P7.1／P7.2／P7.3／P8.1／P8.3はFormal／Informal／Casualの疑問文TTS終止形、表示とTTSの一致、疑問属性、モデル回答の受理、Informalの「か」省略形受理、Formalの「か」省略拒否、Casualの「か」付加拒否も検証する。P7.3は固定Qモデル変換と生成Q/Aモデルの両方を検証する（188項目）。
  - **実行場面**: 表示モード切替とTTS発話テキスト生成の連携修正時。
- **`node tests/voice-default.cjs`**
  - **対象**: 全8ページ
  - **検証内容**: 日本語音声の初期選択、Utteranceのvoice指定、全角／空白／英語表記の揺れ、保存済み手動設定の復元、候補不在時のフォールバック、遅延リスト取得時の順位維持（112項目）。
  - **実行場面**: 音声選択ドロップダウンや初期Voice決定ロジックの変更時。

---

### 3.3 共通UI・レイアウト・表示

画面幅、コンポーネント配置、テーマ、CSSクラスの共通規則を検証するテスト群です。

- **`node tests/fluid-width.cjs`**
  - **対象**: 全公開9ページ
  - **検証内容**: 幅1440〜2560pxでの本文幅連続計算、最大幅1600px上限、左右余白、キュー／音声／録音ボタンの横位置維持、録音結果側への幅拡張、長い認識結果のはみ出し防止。
  - **実行場面**: ページ最大幅やフルード幅計算CSS/JSの変更時。
- **`node tests/content-layout.cjs`**
  - **対象**: 公開Practice 12ページ（Drill部分）および Deutsche Übung 1.1（Drill部分）。Practice 8.2、Practice 9.6、Deutsche Übung 1.1では共有実測トラック・実際のCue最小幅・操作／現在のSTT幅を用いたInline／Stacked判定を検証する。
  - **検証内容**: 幅600〜1280px（過去の375pxも含む）でのDrill要素の必要幅、不必要な強制改行の有無、グループ内Cue幅共有、ボタン収容、表示文言維持の実測検証。
  - **環境変数**: `CONTENT_BASELINE=/path/to/baseline` で変更前ツリーと比較可能。`PRACTICE_PAGES`、`CONTENT_WIDTHS`、`CONTENT_REPORT` で対象・幅・出力先を指定可能。
  - **関連テスト**:
    - `node tests/content-examples.cjs`: 表形式・画像付き・8系グリッド・Deutsche Übung 1.1の4セルExample等の共有Example行・セル矩形検証。
    - `node tests/content-layout-states.cjs`: Set切替、英語キュー切替、表示モード切替時の安定性。
    - `node tests/content-layout-boundaries.cjs`: Drill行の実改行境界と前後1pxの測定。
    - `node tests/content-photograph-controls.cjs`: 写真下の操作ボタン配置検証。
    - `node tests/content-food-callout.cjs`: 2.2 Ex3の食品注釈・価格衝突検証。
    - `node tests/content-price-cues.cjs`: 2.2の価格語中改行防止検証。
- **`node tests/tooltip-layout.cjs`**
  - **対象**: 9 Practice（Practice 5.2を含む）＋ Composition・Pronunciation・Practice 8.2・Übung 1.1
  - **検証内容**: 幅600/1440px、明暗テーマでの語彙ツールチップ（20px/18px）の画面内配置・はみ出し防止、Mouse Hover / Tab Focus / Escape 閉鎖 / Voice Dropdown 優先 Escape / Touch、および共通 `ResizeObserver`（コンテンツ領域サイズ変化・非ループ収束）・スクロール・Viewport リサイズ時の通常／ガイド Tooltip 自動追従。
  - **実行場面**: ツールチップ表示・再配置ロジックやCSS変更時。
- **`node tests/display-cue-lines.cjs`**
  - **対象**: 1.1, 1.2, 7.1, 7.2, 7.3
  - **検証内容**: Vocab Display時の語句単位改行、語句とヒントの対応、はみ出し防止、英語キュー表示時の区切り維持。
  - **実行場面**: 語彙ヒント表示時の折り返し仕様変更時。
- **`node tests/section-spacing.cjs`**
  - **対象**: 全11練習ページ
  - **検証内容**: ExampleからDrillへの間隔（24px）、セクション間余白の統一。
  - **実行場面**: セクション間マージンやカード外枠の変更時。
- **`node tests/example-arrow-alignment.cjs`**
  - **対象**: 練習1, 2, 7, 8（9ページ）
  - **検証内容**: 同一Example内での矢印（👉️）開始位置の列揃え検証。
  - **実行場面**: Example内のキュー・矢印配置CSS変更時。
- **`node tests/example-vertical-spacing.cjs`**
  - **対象**: 全13練習ページ
  - **検証内容**: Example内の縦余白の共通値、発話強調時の表示崩れなしを確認。
  - **実行場面**: Example内の縦方向マージン・行間変更時。
- **`node tests/shared-conversation-display.cjs`**
  - **対象**: 全13練習ページ
  - **検証内容**: 会話役割（Q/A）と人物色、画像内外の発話同期、指示語返答時の対象強調制御。
  - **実行場面**: 会話UIコンポーネントの表示ロジック変更時。
- **`node tests/semantic-colors.cjs`**
  - **対象**: 11 Practice ＋ 作文・発音（計14ページ）
  - **検証内容**: 文法意味色、太さ700、句読点、明暗テーマでの配色維持。
  - **環境変数**: `SEMANTIC_BASELINE_ROOT=/path/to/baseline` で変更前比較。`SEMANTIC_REPORT` で結果出力。
  - **実行場面**: 共通カラーパレットや文法ハイライトCSSの変更時。
- **`node tests/example-negative.cjs`**
  - **対象**: 11 Practice
  - **検証内容**: 指定された否定要素のみが共通否定色・太字700となり、他のテキスト・DOM・TTS入力が不変であることの回帰検証。
  - **環境変数**: `NEGATIVE_BASELINE_ROOT=/path/to/baseline` で変更前比較。`NEGATIVE_REPORT` で結果出力。
  - **実行場面**: 否定表現の強調表示変更時。
- **`node tests/common-yn-examples.cjs`**
  - **対象**: 1.2, 7.1, 7.2, 7.3, 8.1
  - **検証内容**: 全文体での肯定／否定モデル常時表示、標準化されたYes/No音声ボタンの独立再生とDrill選択不変の照合。
  - **実行場面**: Yes/No選択式Exampleの構造変更時。
- **`node tests/labels-and-speakers.cjs`**
  - **対象**: 1.1, 1.2, 練習2全ページ
  - **検証内容**: Q/A表示、人物X/Y/Zラベル、TTS専用読み、内部キーと画面表示名の分離検証。
  - **実行場面**: 人物ラベルや話者表示の変更時。
- **`node tests/qa-icons.cjs` / `node tests/qa-role-policy.cjs` / `node tests/eyeless-answer-icons.cjs` / `node tests/fluent-filled.cjs`**
  - **対象**: 会話表示を使用する対象ページ群（`eyeless-answer-icons.cjs` は P1.2, P7.1, P7.2, P7.3, P8.1, P8.2, P8.3）
  - **検証内容**: Microsoft Fluent アイコンパス、SVGレンダリング、アスペクト比、明暗テーマ色、排他ポリシー。STT学習ガイドの全配置ページでは、ミニアイコンの白い表示面と`currentColor` SVG前景色をLight／Dark（OSテーマ・`body.dark-mode`・`data-theme`）で検証。`eyeless-answer-icons.cjs` では目なしSmile/Frown SVG契約（20×20px）に加え、ページ別の期待Y/Nグループ数・各Yes/Noボタンおよび`.example-box`内音声ボタンのSVG存在保証、外枠・中央仕切り・未選択／選択状態のLight/Dark計算色を照合（Hover・選択outlineは対象外）。
  - **実行場面**: 会話アイコンSVGや表示スタイルの変更時。
- **`node tests/question-indicator.cjs`**
  - **対象**: Practice 1.1, 1.2, 2.1, 2.2, 2.3, 7.1, 7.2, 7.3, 8.1, 8.2, 8.3, Composition 1
  - **検証内容**: 停止ボタン横の疑問文インジケーター（`QuestionIndicator`）の構造・表示数・非表示条件（Practice 1.1およびPractice 8.2では0個）の契約検証（Practice 8.2 Drill 2のキュー左側「疑問文マーカー」は `tests/practice82.cjs` で分担検証）。
  - **実行場面**: `QuestionIndicator` の表示条件・構造変更時（GitHub Actions CI Group 4A に登録済み）。
- **`node tests/settings-availability.cjs`**
  - **対象**: 全11ページ
  - **検証内容**: 設定絵文字（Script/Vocab/Speech Style等）の利用可否表示、明暗テーマ色、無効時の白黒表示制御。
  - **実行場面**: ヘッダー設定コントロールの仕様変更時。
- **`node tests/english-cue-navigation.cjs`**
  - **対象**: Practice 7.1, 7.2, 7.3, 2.3, 2.1、および Deutsche Übung 1.1（テストコードが実際に検証する6ページ）
  - **検証内容**: 下部パネル等からのEnglish Cues切替時に、ビューポート上端に1行分の余白を残して対象の指示パネル見出しへスムーズスクロールする動作の検証（Practice 7.1では現在の段階見出し、Deutsche Übung 1.1ではDrill 1の指示パネル見出し）。
  - **共通仕様と検証範囲の区別**:
    - **共通仕様上の確定ルール**: 切替後の移動先は対応する指示パネル見出しとする。Practice 2.1／2.3／7.2／7.3はDrill 1、Practice 7.1は現在選択中の段階（Drill 1／2／3）の見出し。
    - **テストの検証対象**: 本テストが実際に見出しの位置を検証しているのは上記6ページであり、見出し文言自体の正しさを照合するテストではない。後からEnglish Cuesが追加・拡張されたページ（1.2, 8.1, 8.3等）や未対応ページは本テストの検証対象に含まれておらず、テストの存在が全ページのスクロール実装完了を保証するものではない（キュー表示自体の拡張検証は `english-cues-expansion.cjs` を参照）。
  - **実行場面**: English Cues切替時のDrill 1へのスクロールナビゲーション変更時。
- **`node tests/english-cues-expansion.cjs`**（`npm run test:english-cues`）
  - **対象**: Practice 1.2, 8.1, 8.3
  - **検証内容**: 新たに展開されたEnglish Cues機能（問題キューの英語化、スラッシュ表記、日本語音声維持）の検証。
  - **実行場面**: 対象ページでのEnglish Cues追加・修正時。
- **`node tests/feedback-rendering-contract.cjs`**
  - **対象**: 判定結果アイコン共通仕様
  - **検証内容**: 現行のAccepted／Mismatch（Checkmark、Fire＋Keep going!）のレンダリング契約。Footprints／Undeterminedの現行機能を検証するテストではない。
  - **実行場面**: 判定アイコン描画コンポーネントの変更時。
- **`node tests/css-regression.cjs`**
  - **注意**: 本テストは整理前の古い特定コミット（`f893dd6`）と現行CSSを画素単位で比較する歴史的テストです。現行の意図された130%基準やレイアウト改訂とは互換性がないため、日常の回帰テストとしては実行しません（現在の表示検証は `global-display.cjs` や `content-layout.cjs` を使用します）。
- **`node tests/global-display.cjs`**
  - **対象**: 全公開9ページ
  - **検証内容**: 130%基準、幅600〜1440px、テーマ、文体・Vocab・表記切替時の主要領域はみ出し防止、Example縦長化防止、Text/Hideボタンが非生成であることの確認。
  - **実行場面**: 全体的な表示倍率や共通レイアウトの広範な改修時。
- **`node tests/layout-rules.cjs`**
  - **対象**: 文法5ページ（練習7系中心）
  - **検証内容**: カード内容幅850px前後の段組み境界、説明文ブロック構造の整合性検証。
  - **実行場面**: 練習7の説明文や段組み境界の変更時。
- **`node tests/example-order.cjs`**
  - **対象**: 練習7（7.1, 7.2, 7.3）
  - **検証内容**: 先頭区分、キュー、矢印、音声、本文の列順序、区分の重複禁止、横はみ出し防止。
  - **実行場面**: 練習7のExample構造変更時。`EXAMPLE_ORDER_SMOKE=1 node tests/example-order.cjs` でスモーク実行可能。
- **`node tests/p72-tense-badges.cjs`**
  - **対象**: Practice 7.2（`practice7.2.html`）
  - **検証内容**: 600px／1440px × Light／OS Dark（`prefers-color-scheme: dark`）／アプリ Dark（`body.dark-mode`）で、`Past`（`.tense-badge--past`）および `ているPresent`（`.tense-badge--present-state`）バッジのクラス・ラベル・14×14px対応SVG（`aria-hidden="true"`）・`2px solid` 枠線・§15計算色・横はみ出し0・ページエラー0を確認。
  - **実行場面**: P7.2 の時制バッジや `.tense-badge--past` / `.tense-badge--present-state` CSS・テーマ処理を変更したとき。
- **`node tests/p72-p73-incomplete.cjs`**
  - **対象**: Practice 7.2（`practice7.2.html`）、Practice 7.3（`practice7.3.html`）
  - **検証内容**: 600px／1440px × Light／Dark で実録音フローを通じ、Incomplete（25×25px Lucide Footprints SVG、`#8064B0` / `#B9A2E5`、`aria-label="Incomplete"`、Mismatch 遺物なし）と状態遷移（Incomplete ↔ Accepted ↔ Mismatch）を確認。
  - **実行場面**: P7.2 / P7.3 の Incomplete 表示や `FeedbackStatus.appendIncomplete()` を変更したとき。
- **`node tests/comp1-p2-classification.cjs`**
  - **対象**: Composition 1（全8問）、Pronunciation 2（全5問）
  - **検証内容**: `DrillAnswer.classifyThreeStage()` 統一について、各話法モデル・表記ゆれ・`は`/`が` 互換と補足表示・終助詞・フィラー・疑問符制約・Prefix Incomplete・Mismatch を検証。
  - **実行場面**: `composition1.js` / `pronunciation2.js` の分類・正規化処理を変更したとき。
- **`node tests/p73-past-badge.cjs`**
  - **対象**: Practice 7.3（`practice7.3.html`）
  - **検証内容**: 600px／1440px × Light／OS Dark（`prefers-color-scheme: dark`）／アプリ Dark（`body.dark-mode`）で、`Past` バッジ（`.tense-badge.tense-badge--past.p73-tense`）の `display: inline-flex`、14×14px SVG、`2px solid` 枠線と §15 計算色、および対象外ラベル（`◀️Past Ongoing` / `⏳Past State`）の保持を確認。
  - **実行場面**: P7.3 の時制バッジや `.p73-tense` / `.tense-badge--past` CSS・テーマ処理を変更したとき。

---

### 3.4 Practice固有の検証

各ページの固有機能・教材内容・表示ロジックを検証するテスト群です。該当ページを修正した際に選択して実行します。

#### Practice 1.1 / 1.2
- **`node tests/practice11-topic.cjs`**: 1.1 D2/D3の「は」表示、実ボタンからのTTS入力、3文体モデル、D1 Casualの維持。
- **`node tests/p11-cue-resize.cjs`**: 1.1 Exampleセルの幅、単語境界、リサイズ状態の検証。
- **`node tests/copy11.cjs`**: 1.1 Task 1〜3のCopy対象範囲、各Taskの日付付き見出し、Copied表示・復帰、クリップボード失敗時の動作。
- **`node tests/display-size.cjs`**: 1.2の130%相当固定、Size選択撤去、設定マトリクス（4幅×通常/ダーク×3文体×Vocab×漢字/ひらがな）での横はみ出し防止、Yes/No応答行の配置照合。
- **`node tests/listen-help.cjs`**: 通常Listen説明撤去、Y/N未選択理由、1.2 D2専攻選択理由、ホバー／キーボード表示と選択後の有効化検証。
- **`node tests/copy12.cjs`**: 1.2 Drill 1／2のCopy対象、日付付き見出し、Copied表示・復帰、クリップボード失敗時の動作。

#### Practice 2.1 / 2.2 / 2.3
- **`node tests/practice21.cjs`**: 2.1 Ex1の6音声モデル、話者・領域交代、下部モデル対応、各画面幅での表示検証。
- **`node tests/copy21.cjs`**: 2.1 Drill 1〜3の全セット累積Copy、所属Drillのボタン有効条件、三状態マーカー、raw STT上の不足位置、日付付き見出し、Copied表示・復帰、クリップボード失敗時の動作。
- **`node tests/practice21-keep-going.cjs`**: 2.1 Mismatch時の「Keep going!」文言およびFireアイコンの表示検証。
- **`node tests/practice21-feedback-status.cjs`**: 2.1のAccepted／Incomplete／Mismatchの保存・表示、認識エラー・音声のみ・キャンセル等で既存判定を維持すること、および旧Undetermined表示fixtureの互換を確認するテスト。fixtureの保留表示は現行機能・現行仕様を意味しない。
- **`node tests/practice21-feedback-wrap.cjs`**: 2.1 フィードバック表示の折り返し挙動検証。
- **`node tests/practice21-inline-wrap-geometry.cjs`**: 2.1 インライン折り返しのDOMジオメトリ実測検証。
- **`node tests/practice21-checkmark-stroke.cjs`**: 2.1 正解チェックマークの外観・ストローク検証。
- **`node tests/practice21-feedback-icons-preview.cjs`**: 2.1 アイコン表示プレビュー用検証。
- **`node tests/practice2-next.cjs`**: 2.2のモデル、指示語、価格、場所、短答／全文判定、録音保持（`NEXT_SCREENSHOT_DIR` でスクリーンショット保存可能）。
- **`node tests/practice2-next-inline-wrap-geometry.cjs`**: 2.2/2.3におけるインライン折り返しのDOMジオメトリ検証。
- **`node tests/practice22-qa.cjs`**: 2.2限定のQ/A役割アイコン、人物角丸表示、Ex1〜Ex3およびD1〜D5の話者強調検証。
- **`node tests/copy22.cjs`**: 2.2 Drill 1〜5のCopyボタンと、全セット・両モードの保存済みSTTを含む累積出力、出力見出し、クリップボード動作の検証。
- **`node tests/practice22-umbrellas.cjs`**: 2.2 D5傘比較課題のモデル、指示語／形式誤答判定、所有対象同期、録音排他と保持。
- **`node tests/practice23-cities.cjs`**: 2.3街課題（Ex1、D1人物/持ち物所在、D2 Country/Time/Cities、D3 Day、D4 English cues）の全モデル、話者色交換、短答／全文判定、録音保持。
- **`node tests/copy23.cjs`**: 2.3 Drill 1〜3のCopy対象、日付付き見出し、Copied表示・復帰、クリップボード失敗時の動作。
- **`node tests/speaker-guide.cjs`**: 練習2の全Exampleにおける話者案内（WhoからA/Bへの変更、Playing時点滅、復帰）の検証。
- **`node tests/lesson2-speaker-pulse.cjs`**: 練習2の人物名赤点滅、外枠強調、reduced-motion対応の検証。
- **`node tests/lesson2-cue-spacing.cjs`**: 練習2の全セット・表記における余計な空白文字の検出。

#### Practice 7.1 / 7.2 / 7.3
- **`node tests/practice71-answer-selection.cjs`**（`npm run test:p71`）: 7.1 Drill 2のYes/No回答選択における局所DOM更新（churnなし）、状態保持、With漢字／Hiragana切替時の維持を検証。
- **`node tests/copy71.cjs`**: 7.1のCopyボタン2個（Drill 1／Drill 2）の個別有効状態と、押下対象までのページ順累積出力を検証する。Drill 2のCopyではDrill 1＋Drill 2の保存済みSTTを累積し、空のDrill見出し・空白STT・未選択行・非選択側のQ/A回答を除外する。Q/A区分・正誤マーカー、Copied表示・復帰、クリップボード失敗、録音中の無効化も検証する。
- **`node tests/copy72.cjs`**: 7.2のCopy機能・録音制御の検証。
- **`node tests/copy73.cjs`**: 7.3のDrill 1〜4のCopy配置・累積出力・Yes/No選別・保存判定・不足位置・フィラー除外を検証する実機受入前テスト。
- **`node tests/preview73.cjs`**: 7.3の130%表示、文法強調（「の」「なんですか」）の検証。

#### Practice 8.1 / 8.2 / 8.3
- **`node tests/practice81.cjs`**: 8.1 D1〜D5のモデル、選択肢、文体設定、文法／状況別フィードバック、Example基線揃え、録音保持の検証。
- **`node tests/practice81-cue-fit.cjs`**: 8.1 D5の配置マトリクス（要素間隔、操作ボタン整列、はみ出し・クリップ測定）。
- **`node tests/practice81-final.cjs`**: 8.1 確定タイトル／説明、問題順／保存ID、L8漢字、Beyond照合、開閉状態保持の総合検証。
- **`node tests/practice81-timing.cjs`**: 仮想時計による録音タイミング・エラーリカバリ検証（※録音タイムアウト時間に関する詳細は第4節を参照）。
- **`node tests/practice81-activity-select.cjs`**: 8.1 ピッカー操作と録音・選択解除の検証。
- **`node tests/copy81.cjs`**: 8.1 Drill 1〜5のCopyボタン配置・有効化、コピー本文、Copied表示・復帰、クリップボード失敗時の動作。
- **`node tests/practice82.cjs`**: 8.2 全モデル、3文体/2表記/3ヒント、否定形、短答、Incomplete表示・5秒STT保護・フィラー、0秒リレー、録音保持の検証。
- **`node tests/practice82-example-layout.cjs`**: 8.2 Ex1〜Ex4の配置、英語右端整列、非クリップ検証（`P82_LAYOUT_BASELINE` で比較可能）。
- **`node tests/copy82.cjs` / `node tests/copy83.cjs`**: 8.2 / 8.3 のCopyボタン・出力内容・状態保持の検証。Practice 8.2では、各DrillのCopyボタンはそのDrill自身に有効な保存済みSTTがある場合に個別に有効化し、押下時は`PROJECT_SPEC.md` §7.2に従ってDrill 1から押下対象Drillまでをページ順に累積する。保存済みSTTのない行・Drillと後続Drillは出力しない。
- **`node tests/practice83-speech-style.cjs`**: 8.3 スピーチスタイル（文体）、TTS入力文、保存状態維持の検証。

#### 共通Beyond（未習語彙・漢字アコーディオン）
- **`node tests/beyond-button.cjs`**: 8.1, 8.2, 8.3 の未習語（Beyond）アコーディオン開閉、スタイル、明暗テーマ色、モード切替時の状態維持検証。

---

### 3.5 German Practice固有の検証

- **`node tests/uebung11.cjs`**
  - **対象**: Deutsche Übung 0.0（`uebung0.0.html`）および Deutsche Übung 1.1（`uebung1.1.html`）
  - **D0.0検証内容**: Drill 1既存データの維持、Drill 2の3疑問文・German共通Cue提示順（主語→動詞→目的語／補語→時間→場所）、Exampleおよび4設問CueのQマーカーと、Qマーカー等を含むCueセル全体の幅計測コード構造（静的確認。実ブラウザでの要素間の位置・重なり検証は未実装）、DE / AT / CH の地域別モデル文・Cue切替（Natel/Handy、Erdäpfel/Kartoffeln、Marille/Aprikose、地域別の仕事表現）、Tooltipの性・数表示と単数／複数語彙登録、`e+` / `d+`、English Cuesの全Drill対応、地域別ブラウザ音声ロケール選択・フォールバック、累積Copyの構造、Mismatch時の欠損トークン `＿` 生成と Accepted／Incompleteでの非生成。
  - **D1.1検証内容**: 静的構造、Global Settings 24px / Drill 20px Fluent SVG・`Auto-Compare` 表記・左詰め標準英文ツールチップ、4 Drills（各Ex 1問＋練習3問・全16問動詞重複なし、PROJECT_SPEC.md §3.1のGerman共通Cue提示順に適合、主語明示 `Ich`/`Du`/`Er`/`Ihr`）、German variety設定（DE / AT / CH）および地域別名詞交代（`Krankenhaus`/`Spital` 3モード対語直下表示）・DE/AT/CH ベクターSVG国旗・右端シンプル地域補足、`zum`/`zur` に対する非縮約形（`zu dem`/`zu der`）の厳格許容、3状態判定（`Accepted` / `Incomplete` / `Mismatch`）、空STT時の録音データ破棄、単語単位差分・赤字（`.result-incorrect`）・細字欠落 `＿`（`.result-missing`）・Footprints 25×25px+`…` 描画、`Playing...` 廃止・`Auto-Compare` ON リレー再生制御（`keepButtons: true`・全終了経路復元・二重イベント/旧イベント防止）・1行目限定ホバー、`drill-audio-session.js` のボタン限定 `cursor: default`、各Drillの既存CopyボタンからDrill 1〜押下対象Drillまでをページ順・回答済みDrillのみ累積コピー（ボタンラベル `Copied` 2秒自動復帰・`✅`/`👣`/`🔥`マーカー・raw STT保持・Mismatch欠落位置の`＿`挿入・再生維持）、HTML/JS/CSS設計契約の検証。（※`docs/GERMAN_DRILL_SPEC.md` は共通仕様・コード・テストへの移行と廃止可否の確認中。現在の規則の正本として恒久維持する前提ではない）
  - **Germanフィラー `oh` の保持**：`Oh`／`oh` をフィラーとして除去せず、原文を維持する否定テストを `tests/uebung11.cjs` に含む。
  - **実行場面**: ドイツ語ドリルページの新規作成・修正時。

---

### 3.6 E2E・横断的な回帰検証

- **`node tests/e2e-all-practice-pages.cjs`**（`npm test` または `npm run test:e2e`）
  - **対象**: 全11 Practiceページ（1.1, 1.2, 2.1, 2.2, 2.3, 7.1, 7.2, 7.3, 8.1, 8.2, 8.3）
  - **検証内容**:
    - **JS例外なし**: 全11ページでの実行時未処理エラー0件を確認。
    - **スラッシュキュー仕様**: 全角 `／` の完全排除、日本語キューのスペース規則維持、English Cues ON時の半角スラッシュ（`word / word`）描画確認。
    - **Vocab / Script切替**: Vocab OFF/Hover/Display時のレイアウト、With漢字／Hiragana Only切替時の状態維持。
    - **回答選択と局所更新**: Practice 0.0 Dr2-1のY/Nボタン同一Cueセル内・右寄せ配置と選択動作、7.1 Drill 2のDOM維持局所更新、7.2の属性同期、1.2の選択状態保持。
    - **音声排他制御**: モデル音声再生発火、録音開始時の先行音声Cancel、操作ロック解放。
    - **レイアウト検証**: PC（1440px）およびタブレット（600px）幅での横スクロールはみ出しなし、キュー要素の画面外クリップなし、1文字縦落ちなしを要素バウンディングボックスで実測。
    - **注意（375pxについて）**: 本テストのコード内には過去の検証条件として375pxが含まれていますが、現在の正式サポート範囲はPC・タブレットです。375pxの合格を日常の必須要件として扱わないでください。
  - **実行場面**: 共通基盤の大規模改修など、全ページへの影響が想定される場合や、ユーザーの指示・依頼された受入条件が全体確認を求める場合。ページ作業完了の宣言だけでは実行せず、変更範囲に応じて要否を判断し、毎回の実行を義務付けない。

---

### 3.7 開発補助・音声収録

- **`node tests/model-recorder.cjs`**
  - **用途**: 開発用モデル音声収録スクリプト。Playwright Chromium上のWeb Audio合成信号をMediaRecorderでWAV記録し、ZIPアーカイブを生成する検証補助ツール。

---

## 4. 録音停止条件テストの参照

共通録音停止条件の正本は `PROJECT_SPEC.md` §5.2.1・§5.2.2です。本節はテストごとの期待値と現行仕様との関係を整理するものであり、録音停止条件そのものを再定義しません。

### `tests/practice81-timing.cjs` の旧ページ個別検証値

`tests/practice81-timing.cjs` のソースに記載された時間条件は次のとおりです。

- `scenario === 'pre-speech'`: `p.clock.fastForward(15100)`（**15.1秒**）
- `scenario === 'autostop'`: `p.clock.fastForward(2100)`（**2.1秒**）
- `scenario === 'upper'`: `p.clock.fastForward(20100)`（**20.1秒**）

> [!WARNING]
> このテストは作成当時のページ個別条件（発話前タイムアウト15秒）を前提とする旧テストです。現在の共通仕様である「発話開始前5秒」を検証するものとして扱わないでください。
> - 旧テストの期待値を、現在の共通仕様の根拠として使用しないでください。
> - このテストの存在・成功だけでは、現行の共通録音停止条件への適合を証明しません。
>
> 現行共通条件を対象とする `tests/f4-recording-limits.cjs` は、日本語の録音対象14ページについて、発話開始前5秒と正確な停止理由メッセージ、連続2.0秒の無音停止と途中発話による計測リセット、Manual時の発話後無音停止なし、20秒の絶対上限と正確な停止理由メッセージ、認識イベント単独での代替不可、および停止時のリソース解放をモック環境で検証する内容です。記載された検証内容は、テスト実行済み・実機確認済みを意味しません。

- **TTS 専用文の検証観点**：With Kanji / Hiragana Only 切替時の TTS 入力文字列不変性および `[ ]` / `⊖` 等の非混入を `tests/unit-japanese-stt.cjs`・`tests/p00-d00-template.cjs` で検証する。
