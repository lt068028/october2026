# German Drills（Deutsche Übung）暫定参照メモ

**文書状態：暫定（2026-12-08更新）**<br>
**用途：共通仕様・現行コード・テストへ移行するまでの確認用。恒久的な独立正本として維持する前提ではない。**<br>
**適用対象：Deutsche Übung 0.0（基準テンプレート）・Deutsche Übung 1.1**<br>
**現行実装の参照先：`uebung0.0.html` / `uebung0.0.js`、`uebung1.1.html` / `uebung1.1.js` および対応テスト**

---

## 1. 概要と基本方針

本書は、German Drillsに関する既存の固有事項を移行期間中に参照するための暫定資料である。共通機能は `PROJECT_SPEC.md` と `UI_LAYOUT_SPEC.md` を優先し、現行動作はコードと対応テストで確認する。記載が現行実装・共通仕様と矛盾する場合は、そのまま正として扱わず、差異を確認して必要最小限の更新または削除対象とする。

### 1.1 目的
- German固有の教材・文法・地域変種は言語固有の登録ルールとして扱い、共通UI・音声セッション・STT保持・回答判定の基本契約は共通仕様に従う。
- 共通機能の移植・共通化・影響確認では、日本語を含む他言語の関連コードやテストも必要な範囲で参照する。言語の違いだけを理由に横断確認を禁止しない。
- 本書の詳細は移行対象の棚卸し用であり、記載内容をそのまま永久に残すことを目的としない。

### 1.2 ドリルの別解許容原則 【最優先基本原則・2026-11-10確定】
- **ドリルの正解はモデル文一つに限定しない。**
- キューで指定された学習目標を満たし、文法的に正しい別解を常に考慮する。
- 主語・時制・語順が指定されていない場合、それらの違いだけを理由に不正解としてはならない。
- モデル文は代表的な正しい回答例であり、唯一の正解ではない。
- この原則は今後作成するすべてのDeutschドリルにも適用する。

### 1.3 区分
本書では、以下の3つの状態を明確に区別して記載します。
- **【実装済み】**：Deutsche Übung 0.0 / 1.1 の現行コードに反映済みの仕様。
- **【既存共通仕様】**：サイト全体（`drill-audio-session.js`, `style.css` 等）で共有されている共通契約。
- **【今後の設計方針】**：将来のページ（Deutsche Übung 1.2+）で拡張可能な推奨設計。

---

## 2. 標準ページ構造（HTML骨格）

HTML 骨格、グローバル設定バー（`.compact-settings`）、フッターおよびスクリプト読込順序は `UI_LAYOUT_SPEC.md` および `PROJECT_SPEC.md` を正本とする。ドイツ語ページ固有として、`<body>` に `.site-scale` と `.uebung11-page`（D0.0 は `.uebung00-page` を併用）を付与し、ページ固有データを `uebungX.X.js` で読み込む。

## 3. Example / Drill の基本構成

各ドリルセクションは、案内パネル（`.info-panel`）、Example カード（`.example-box`）、Drill 設問群（`.drill-row`）で構成します。共通UIアイコン・配置・表示の詳細は `UI_LAYOUT_SPEC.md`（§3〜§4、§6.2、§9、§13）を正本とします。

### 3.1 案内パネル（`.info-panel.info-panel-task1`） 【実装済み】
- ドリルのタイトル（`span.info-panel-title`、例: `Drill 1: nach — Cities & Countries`）
- 文法焦点・使い方の説明文（`span.info-panel-desc.instruction-steps`）。先頭に Microsoft Fluent `Lightbulb 24 Regular` SVG（`.p82-lightbulb-icon.uebung-instruction-bulb`、`20×20px`、`currentColor`）を配置する（`UI_LAYOUT_SPEC.md` §6.2・§13.1 準拠）。
- 必要に応じた補足注記（例文パターンや語彙ルール）

### 3.2 Example カード（`.example-box.example-text-layout`） 【実装済み】
- カード構造：
  - テーブル（`table.drill-example-table`、`recording-table` とは分離して 4 列でレイアウト）。
  - **Col 1 (Cue)**: `td.prompt-label.drill-cue-cell` > `span.cue-content`（`formatCue()` によるヒント展開。疑問文作成課題では `.uebung00-question-marker` を左側に独立配置。ユーザー未指定の「Ex: 」項目名は配置せず、ホバー時は `.tooltip-wrap` / `.target-word` / `.tooltip-tip` により日本語 Practice と同様の点線下線を表示）。
  - **Col 2 (Arrow)**: `td.example-arrow-cell`（幅 28px・中央寄せ、オレンジ `#F28C28` の SVG 矢印、`aria-hidden="true"`）
  - **Col 3 (Audio)**: `button.ex-audio-btn`（Microsoft Fluent `Speaker 2 24 Regular` SVG、`20×20px`、`aria-label="Beispiel anhören"`。Drill 1 の Example のみホバー説明 `Listen to the example.` を配置し、Drill 2 以降の Example には配置しない。再生中は `UI_LAYOUT_SPEC.md` §13.3 に従い `Stop 24 Regular` へ切替）
  - **Col 4 (Model)**: `td.example-model-cell` > `span.model-text`（`highlightGrammar()` による文法強調。音声ボタンとの重なりを防止。D0.0・D1.1 では翻訳ボタン `.translation-control` をモデル行の右端へ同一行配置）
- **レスポンシブ契約**:
  - 広幅時: [キュー] [矢印SVG] [音声ボタン] [モデル文] を同一行・8px 列間隔で整列。
  - 正式サポート範囲内で実際の内容幅が不足する場合は、キューを必要に応じて別段へ移し、[矢印SVG] [音声ボタン] [モデル文] の対応関係を保つ。矢印と音声ボタンを分断せず、モデル文の表示領域を確保する。固定のスマートフォン幅を必須の切替条件にしない。
- **責務分離原則**: Example は独立した変更対象であり、Example の修正が Drill 設問に波及したり、Drill の修正が Example に波及してはならない。

### 3.3 Drill 設問群（`.drill-row`） 【実装済み】
- 各設問（通常 1 ドリルあたり 3 問）を行形式カードとして配置。
  - テーブル（`table.recording-table`）を番号・キュー・操作／結果の 3 領域で配置し、番号とキューの幅は共通レイアウト処理が内容に応じて計測する。
  - **Col 1 (Number)**: `td.drill-number-cell`（例: `1.`）
  - **Col 2 (Cue)**: `td.prompt-label.drill-cue-cell` ＋ `span.cue-content`（疑問文作成課題では `.uebung00-question-marker` を左側に独立配置。ホバー時は `.tooltip-wrap` / `.target-word` により点線下線を表示。共有 `content-layout.js` が Cue 表示単位を計測し、`--content-number-width`／`--content-cue-width` へ幅を渡す）
  - **Col 3 (Controls & Result)**:
    - 操作ボタン群（`.recording-actions`）:
      - 基本操作ホバー（初学者案内）：**Drill 1 の Example と Drill 1 の設問 1 だけに限定設置**（Drill 1 設問 2 以降および Drill 2 以降には基本操作ホバーを配置しない）。
        - モデル聴取ボタン（`.drill-listen-btn`）：Microsoft Fluent `Speaker 2 24 Regular` SVG（`20×20px`、`aria-label="Modellantwort anhören"`、Drill 1 設問 1 のみホバー `Listen to the model answer.`）。再生中は `UI_LAYOUT_SPEC.md` §13.3 に従い `Stop 24 Regular` へ切替。
        - 録音ボタン（`.drill-record-btn`、`.p82-autostop-tip-host` 内）：Microsoft Fluent `Mic 24 Regular` SVG（`20×20px`、`aria-label="Antwort aufnehmen"`、Drill 1 設問 1 のみホバー `Record your answer.`）。独立した停止ボタンは設けず、Autostop ON 録音中は状態 Tooltip（`Autostop: ON`）を表示し、Autostop OFF（Manual）録音中は同ボタンが赤色強調の停止操作へ切り替わる。
    - 結果表示（`.recording-result` > `.result-main-row` / `.result-sub-row`）:
      - 未録音時：`span.result-text.not-recorded-yet`（`… Not yet`）
      - 録音後は `Accepted`／`Incomplete`／`Mismatch` の 3 状態で扱い、状態アイコン・色・Tooltip の視覚契約は `UI_LAYOUT_SPEC.md` §9 を正本とする。
        - `Accepted`：`Checkmark 24 Filled` SVG ＋ raw 認識テキスト（選択外地域の許容文発話時は `.result-sub-row` に地域推奨モデルの補足 `.uebung-regional-note` を付与）。
        - `Incomplete`：`PROJECT_SPEC.md` §6.4.1 の共通三段判定に従い、正規化後の回答文字列が登録済み正解候補の先頭部分と一致する場合に限る。単語境界は条件とせず、単語途中までの一致も `Incomplete` とする。視覚表示は `UI_LAYOUT_SPEC.md` §9 に従い Lucide `Footprints` SVG（ホバー／フォーカス Tooltip 付き）＋認識テキスト末尾 `…`（末尾に既存の `…` または `...` がある場合は重複抑止済み）とし、Mismatch 差分・Fire アイコン（`Keep going!`）は表示しない。
        - `Mismatch`：`UI_LAYOUT_SPEC.md` §9 に従い、Microsoft Fluent `Fire 24 Regular` SVG（Tooltip: `Keep going!`）→ 差分表示付き生テキスト（不一致箇所は `.result-incorrect`、欠落箇所は `.result-missing`）を `.result-text` 内に表示する。`❌` マークの付与、常時テキスト `Keep going!` の独立行表示（`.correction-box` 展開）、重複するモデル聴取ボタンやモデル文の自動開示は行わない。
      - 録音再生ボタン（`.play-recording-btn`）：音声データが存在する場合に Microsoft Fluent `Play Circle 24 Regular` SVG（`20×20px`、Drill 1 設問 1 のみホバー `Play your recorded voice.`）を結果行先頭右端へ表示（D0.0・D1.1 では `.stt-result-actions` 内に再生 → 翻訳ボタン `.translation-control` の順で右端配置、再生中は `Stop 24 Regular` へ切替）。
  - **レスポンシブ契約**: 幅配分・折り返しおよび結果欄の右寄せ・2 行目以降全幅の配置は §3.4 および `UI_LAYOUT_SPEC.md` §3・§4.1・§13.3 を正本とする。固定のスマートフォン幅を必須の切替条件にしない。

### 3.4 キュー幅配分・折り返し

Deutsche Übungを含むCue・操作・結果領域の幅配分と実測方法は `UI_LAYOUT_SPEC.md` §3・§4.1を正本とする。旧来の「自然幅を原則1行で維持し、必要なら操作群だけを次段へ送る」契約は適用しない。

- 共有レイアウト処理は同一Drill内で番号・Cue・操作・現在のSTTに必要な幅を計測する。日本語Cue表示単位、録音操作、必要な結果幅を収めた後の残余はSTT／結果欄へ配分し、Cueへ余剰幅を加えない。画面幅に対するCueの固定割合上限は使わない。
- ドイツ語の地域別代替Cueを含む場合、全表示語句を計測対象とする。非表示のTooltip本文は幅計測から除く。ページのCueマーカーや隣接表示も、Cue表示単位の必要幅に含める。
- 自然幅は現在の折り返し結果から逆算しない。幅が足りない場合は、キュー内の教師指定語句・単語境界を保って折り返し、操作列は実際の必要幅に応じて同じ行または下段へ配置する。
- OFF／Hover／Display、地域選択、Cue更新、フォント読込、リサイズ後は、共有処理が内容と利用可能幅に基づき再計算する。旧 `alignDrillCues()` による独立幅割当てや `data-controls-layout` は使用しない。
- 正式サポート幅で横はみ出し・重なり・クリップを避ける。375pxは必須合格条件にしない。
- この契約は新規ドイツ語Drillにも適用し、言語やページ番号を理由に旧レイアウトへ戻さない。

### 3.6 German Cueの共通提示順（正本）

- ドイツ語学習ページの Cue は、学習者が文構築時に語順の選択負担を減らし、明確な基本構造から組み立てられるよう、全ページ共通の基本提示順を採用する。
- **基本順序**：**主語 → 中心となる動詞（動詞表現）→ 目的語／必要な補語 → 時間表現 → 場所表現 → その他の補足要素**。
- 目的語・補語等が複数ある場合は、教材の意味・文法上必要な順序を優先し、Cue 内で役割が曖昧にならないよう配置する。不要な要素は省略する。
- Cue の基本順序は完成文の語順・倒置・動詞位置、質問文の語順、回答判定上の許容語順を固定または限定する規則ではない。質問作成課題でも Cue は基本順序を維持し、疑問文への語順変換は学習者が行う。疑問文作成を指示する Cue には `UI_LAYOUT_SPEC.md` §7 の疑問文 Cue マーカーを付け、言語を理由に省略しない。
- Cue の再配列時は `cueParts`、`hints`、`articleMarkers`、`hintGenders`、地域別 Cue 置換インデックス等の対応関係と、回答判定データ構造の依存を確認し、必要な分離を行う。既存の教師確定教材の再配列は教材変更となるためユーザー承認を経て行う。

### 3.5 ドイツ語Cueの冠詞マーカー・前置詞／格ヒントの制限（ドイツ語共通方針）

**冠詞マーカー**

- ドイツ語のGerman Cueでは、必要な冠詞の種類だけを次の小文字マーカーで示す。
  - `e+`：不定冠詞が必要。
  - `d+`：定冠詞が必要。
  - マーカーなし：当該Cueでは冠詞を付けない。
- マーカーは冠詞の種類だけを示す。名詞の性・数・格、具体的な冠詞形（例：`ein`、`einen`、`der`、`die`、`das`、`dem`、`den`）を示さない。学習者が文脈と文法に基づいて実際の形を判断する。
- 同じ名詞Cueに対応するEnglish Cue切替機能が既に存在する場合は、English Cueにも同じ `e+`／`d+` マーカーを付ける。マーカーの後ろには対応する英語の語彙訳を置く。English Cue機能が存在しないページへ、この規則だけを理由に切替機能を新設しない。
- この表示規則はExampleとDrillのGerman Cueに適用する。English Cueについては、既存機能が対象とするDrill等の範囲に限って同じマーカーを適用し、Example向けEnglish Cue機能を新設する意味ではない。
- ドイツ語の都市・国名等で当該Cueに冠詞を付けないものは、マーカーを付けず、その語をそのまま表示する。冠詞が必要な語には、そのCueの文法上必要な冠詞種別に応じて `e+` または `d+` を付ける。
- 地域差を説明する補助表示は、文を作るための主たるCueと役割を分ける。補助表示が地域固有の語彙形を紹介する目的で実際の冠詞付き表記（例：`das Spital`／`das Krankenhaus`）を示している場合、その表記は保持し、主たるCueのマーカー表記へ置き換えない。補助表示は主たるCueに対する冠詞・格の指示として扱わない。

**前置詞・格を先回りして示さない**

- 学習者が文に必要な前置詞・格を選ぶ課題では、German CueおよびEnglish Cueに、前置詞（例：`nach`、`in`、`zu`、`zum`、`zur`）や格名・格を特定するヒント（例：`Akkusativ`、`Dativ`）を追加しない。冠詞マーカー `e+`／`d+` は前述の限定された例外であり、格や具体的な冠詞形を示してはならない。
- この制限はCue表示に対するものであり、既存のDrillタイトル・説明文、学習目的の説明、モデル文、TTS用テキストを削除・変更するものではない。

**文法処理データと表示データの分離**

- 冠詞マーカーはCueの表示専用情報とする。モデル文、TTS用テキスト、文法判定用データ、回答候補・`allowedAnswers`、評価エンジンへマーカーを混入させない。
- `cueParts` 等の既存データが文法条件や許容回答の判定にも使われている場合、その値を表示用の `e+`／`d+` 表記へ直接置き換えない。実際の文法処理に必要な値を保持し、表示専用データまたは独立した表示変換でCueを構成する。
- D0.0の先行実装は表示上の考え方を参照できるが、D1.1を含む他ページへデータ構造・レンダラーをそのまま複製しない。ページごとの文法処理・地域差・既存表示の責務を確認し、必要な処理だけを共有する。
- 地域別Cue、地域別モデル文、TTS内容、回答判定および許容回答は、表示変更を理由に正規化・置換・変更しない。

---

---

## 4. モデル文の表示・再生と音声セッション管理

### 4.1 文法ハイライト（`highlightGrammar`） 【実装済み】
- ドイツ語の前置詞や冠詞などの重要学習対象語句を `<strong class="grammar-highlight">` で強調する。
  ```javascript
  function highlightGrammar(text) {
      return text
          .replace(/\b(nach)\b/g, '<strong class="grammar-highlight">$1</strong>')
          .replace(/\b(in die|in den)\b/g, '<strong class="grammar-highlight">$1</strong>')
          .replace(/\b(zum|zur)\b/g, '<strong class="grammar-highlight">$1</strong>');
  }
  ```

### 4.2〜4.3 再生中排他表示・共通音声セッション連携

再生中ボタンの排他表示（`markPlaying` / `stopPlayback`）および `drill-audio-session.js` との共通連携契約は `UI_LAYOUT_SPEC.md`（§13.2・§13.3）および `PROJECT_SPEC.md` を正本とする。

### 4.4 ドイツ語TTS診断・再生失敗通知・専用バナー 【実装済み】
- **専用通知バナー（`#germanTtsNotice`）**:
  - ヘッダー直下に配置された専用のインラインバナー。既存の `#audioRecoveryStatus` および `#voiceRegionNotice` とは完全に分離・独立。
  - 閉じるボタン（`#germanTtsNoticeClose`）を備え、キーボード操作および正式サポート範囲内の画面幅に対応。
  - 新たな再生失敗時は自動的に再表示され、正常再生成功時には再生エラー通知を自動消去する。
- **起動時TTS診断（`diagnoseTtsStartup`）**:
  - `unsupported`: Web Speech API非対応ブラウザへの案内（`German audio is not supported`）。
  - `unknown`: 初回 `getVoices()` が空配列の場合、1000msのタイマーと `voiceschanged` イベントで遅延ロードを待機（断定的な誤警告を防止）。
  - `unavailable`: 音声一覧確定後もドイツ語音声が0件の場合の案内（`German voice not detected`）。
  - `available`: ドイツ語音声が検出された場合（既存の未検出警告があれば自動解除）。
- **再生時診断とライフサイクル監視**:
  - `addEventListener('start' / 'error' / 'end')` を `u` に直接付与し、`guardUtterance` によるコールバック握り潰しを回避して確実にエラーを捕捉。
  - **開始タイムアウト（5000ms）**: 発話開始（`onstart`）が遅延・未達の場合に検知し、`German audio did not start` を通知。
  - **明示的エラー（`onerror`）**: サービスエラー時に `German audio could not be played` を通知。
  - **短時間終了（<150ms）**: 10文字以上の文が極短時間で終了した（音声データ欠落や無音終了の疑い）場合に `Can't hear the audio?` を案内。
  - **意図的キャンセル保護**: 別ボタンクリック、録音開始、地域変更等の正規中断時は `cancelActivePlaybackToken(true)` により誤通知を完全に防止。

---

## 5. 学習者の録音・再生・音声認識（STT）

### 5.1 録音処理・監視・停止条件 【実装済み】
- **マイクストリーム取得**：DrillAudio.getUserMedia({ audio: true })によりマイクストリームを取得する。
- **録音と状態保持**：MediaRecorder（audio/webm;codecs=opus等を環境に応じて選択）で学習者の音声を録音・Blob化する。録音中はdocument.body.classList.add('drill-recording-locked')を付与し、競合する操作を排他制御する。
- **マイク音量監視（AudioContext / AnalyserNode）**：マイク入力音量を監視し、音響入力による発話開始（`speechStarted = true`）と最終音響検知時刻（`lastSoundAt`）を更新する。発話開始検知・連続無音判定およびSTTイベントとの分離に関する共通条件は `PROJECT_SPEC.md` §5.2.2に従う。初期化・音量監視に失敗した場合は`Recording error.`として安全に停止し、リソースを解放する。
- **録音停止条件の正本**：共通の停止時間・判定条件・STTによるタイムアウト保護は `PROJECT_SPEC.md` §5.2を正本とする。German固有のロケール・録音音声保存条件・エラー表示は本書§5.2に従う。
- **停止処理とリソース解放**：stoppingフラグで重複停止を抑止する。停止・破棄時にはマイクトラック、AudioContext、監視タイマー群を確実に解放する。

### 5.2 音声認識（STT）と音声検出の分離・メッセージ仕様 【実装済み】
- **STTエンジン**：webkitSpeechRecognitionまたはSpeechRecognitionを利用する。
- **言語設定**：recognition.langには選択中の地域ロケール（de-DE、de-AT、de-CH）を明示設定する。
- **音響検出と文字起こしの状態管理**：ページ固有の音響検出フラグ（`speechStarted`）と認識テキスト（`raw`／`interim`）を別々に保持する。両者の関係およびSTTイベントの扱いは `PROJECT_SPEC.md` §5.2.2に従う。
- **録音音声の保存条件**：発話検出または有効なSTT認識テキストがあり、有効なマイク録音データ（非空chunks）と空白だけではないSTT原文の両方が得られた場合に限り、録音音声Blob／再生URLを保存する。STTが有効でも録音データが欠損している場合は再生URLを生成しない。判定・Copy用raw STTは認識原文のまま保持し、画面表示用の加工を保存値へ書き戻さない。
- **有効STT・録音チャンクなしの場合**：空白だけではない有効なSTT原文が得られた場合は、録音データ（`chunks`）が0件でも回答・判定結果を保存し、通常どおりCopy対象に含める。保存は判定結果が`accepted`であることを条件としない。録音チャンクがない場合は音声Blob／再生URLを生成せず、保存エントリのURLは空文字列（`""`）とし、録音再生ボタンおよびAuto-Compareによる録音音声の再生は行わない。既存回答がある場合は新しい回答で置き換え、旧URLがあればrevokeする。回答・判定結果の保存と録音音声URLの生成は独立して扱う。
- **発話検知あり・STT原文空の場合（有効な録音データあり）**：`speechStarted`で発話が検知され、非空の録音データ（`chunks`）が得られている一方、STT原文が空または空白のみの場合、新しい保存用録音Blob／ObjectURLを生成・保存せず、空の回答エントリも保存しない。Auto-Compareリレーも開始しない。
- **同じ行に既存の有効回答がある場合**：既存のraw STT・判定結果・録音音声URL・Copy対象状態を上書き・削除せず保持し、既存URLをrevokeしない。以前の回答を結果欄に表示したまま、下段に`.result-notice`として`No transcription available.`を一時表示する。既存URLがある場合は、それに紐づく録音再生ボタンも引き続き利用可能とする。通知は保存回答・Copy本文には含めない。
- **同じ行に既存回答がない場合**：空の回答エントリを作成せず、結果欄に`No transcription available.`を表示する。録音再生ボタンは表示せず、Copy対象にも含めない。
- **録音データ欠損・別の停止理由との区別**：発話検知があり、録音データ（`chunks`）を取得できず、STT原文も空または空白のみの場合は`Recording error.`として扱う。有効STTが得られている場合は前項に従って回答・判定結果を保存し、録音再生用URLは生成しない。発話開始前5秒タイムアウトは`No speech detected within 5 seconds.`を維持し、その他の録音／認識エラー表示も変更しない。
- **フィラー正規化**：判定用のフィラー除去はPROJECT_SPEC.md §6.4.3に従う。Germanの登録語、単語境界、非登録語（ohを含む）の扱いを本書で別定義しない。
- **STT認識エラーまたは開始例外**：recognition.onerrorまたはrecognition.start()の例外ではRecognition error.を表示し、空STTのため録音音声・再生URLを保存しない。再生ボタンも表示しない。
- **録音処理自体の失敗**：録音開始または録音処理そのものが失敗した場合は`Recording error.`として区別する。有効なSTT原文が得られ、録音チャンクだけが欠損している場合は、上記の有効STT規則に従って回答・判定結果を保存する。
- **メッセージ体系**：
  - 準備中：Preparing microphone...
  - 録音中：Recording...
  - 発話開始前5秒タイムアウト：No speech detected within 5 seconds.（条件とSTT保護はPROJECT_SPEC.md §5.2を参照。音声保存なし）
  - 20秒絶対上限停止：Auto-stopped after 20 seconds.（共通条件はPROJECT_SPEC.md §5.2を参照）
  - 発話検知あり・STT空：No transcription available.（録音音声保存なし、再生ボタンなし）
  - 非対応ブラウザ案内：
    - STT非対応：Speech recognition is not supported in this browser.
    - 録音非対応：Recording is not supported in this browser.
    - 両方非対応：Speech recognition and recording are not supported in this browser.
  - エラー案内：
    - 録音エラー：Recording error. / Could not start recording.
    - 認識エラー：Recognition error.（空STTとなるため録音音声保存・再生ボタンなし）

### 5.3 回答候補生成・正規化と共通三段判定の適用 【実装済み】

回答をAccepted／Incomplete／Mismatchへ分類する処理順・境界は、言語を問わず PROJECT_SPEC.md §6.4.1の「共通三段判定の処理契約」に従う。実際の分類は drill-answer-rules.js の DrillAnswer.classifyThreeStage() が担い、本ページのJavaScriptでは独自の三段分類を行わない。本節では、Deutsche Übung 0.0 / 1.1に固有の正規化・正解候補生成およびMismatch時の表示差分だけを定める。

- **比較用正規化**：現行の `normalizeGerman(text)` は、小文字化、句読点等の除去、連続空白の単一空白化、前後空白の除去を行う。この比較用正規化はraw STT・表示用STT・保存済み回答を書き換えない。学習者回答と各正解候補に同じ正規化を適用して比較する。

- **ドイツ語固有の正解候補生成**：
  - モデル文、地域別モデル、allowedAnswers および getAllowedCandidateSentences(item, variety) が生成する登録済み文候補を、設問の正解候補集合として扱う。
  - 主語・動詞活用・目的地・前置詞・地域変種・承認された語順・時制等のドイツ語固有条件は、正解候補の生成・登録側で表現する。
  - 候補生成はドイツ語固有でよいが、候補と学習者回答を三状態へ分類する処理は共通契約から変更しない。

- **共通三段判定の適用**：
  1. **accepted（正解受容）**：正規化後の学習者回答が、登録済み正解候補のいずれかと完全一致する場合。モデル文・地域別許容文・登録済み文法候補を含む。
  2. **incomplete（途中回答）**：完全一致ではなく、正規化後の学習者回答が空でない場合に、いずれかの正規化済み正解候補が学習者回答の文字列で始まる場合。**文字列単位のprefix照合**であり、単語境界や単語の完全一致を要求しない。例えば正解候補が `Ich fahre nach Graz.` の場合、句読点等を正規化した `ich fahre nach gra` はIncompleteとなる。
  3. **mismatch（不一致）**：AcceptedにもIncompleteにも該当しない回答。例えば同じ正解候補に対する `fahre nach` は候補文の先頭から始まらないためMismatchとなる。単に意味上途中に見えることを理由にIncompleteへ変更しない。
  - 完全一致を先に確認し、その後にprefixを確認する。Incompleteの判定に単語数の下限・単語単位prefix・任意の短文保留等を追加しない。
  - 空入力・未録音・有効なSTTがない状態は、学習者向け三段判定を出す対象ではない。これをPendingやUndetermined等の第四の判定状態として扱わない。

- **Mismatch差分の表示**：不一致箇所の特定には、既存の単語単位差分（computeTokenDiff／selectBestMismatchDiff）を利用できる。これはMismatch表示の赤字・欠落位置を求める処理であり、三状態の分類には使用しない。UI表示は `UI_LAYOUT_SPEC.md` §9に従い、Microsoft Fluent `Fire 24 Regular` SVG（Tooltip: `Keep going!`）→ 生認識テキストの不一致箇所赤字（`result-incorrect`）・欠落箇所（`result-missing`）で示す。
---

## 6. ドイツ語地域設定（German Variety: DE / AT / CH）【D0.0 のページ固有実装・データ例】

### 6.1 地域変種の仕様 【実装済み】
- ドイツ語圏の主要3地域を切り替えるセグメントコントロール：
  - `🇩🇪 DE` (Germany)
  - `🇦🇹 AT` (Austria)
  - `🇨🇭 CH` (Switzerland / Schweizer Hochdeutsch)
- 切替時、全ドリル（ExampleおよびDrill）の表示モデル文、ヒント、TTS音声、STTロケール、判定基準を即座に再描画・更新する。

### 6.2 地域推奨モデルと許容文の評価契約（Drill 4 Item 3方式） 【実装済み】

ドイツ語地域差は、次の 2 パターンに分けて扱う。

- **パターンA：国によって語彙（名詞そのもの）が変わる場合**（例：`Krankenhaus` / `Spital`、`Handy` / `Natel`、`Kartoffeln` / `Erdäpfel`、`Aprikose` / `Marille`）
  - Cue は選択中の国の語彙へ切り替える。
  - **ドイツ語 Cue 時のみ**、Cue の下に選択外の国の語彙を国旗 SVG 付き（`.uebung-cue-alt-line`）で併記し、**English Cues 時は非表示**とする（D0.0 実装済み。D1.1 の English Cue 側は未移行）。
  - モデル文・モデル音声（TTS）は選択中の国の語彙で再生する。
  - 回答判定は全地域の語彙を Accepted とし、選択外の国の語で正答した場合は選択中の国の推奨モデルを補足表示（`.uebung-regional-note`）する。
- **パターンB：国によって表現（前置詞等）が変わる場合（名詞自体は共通）**（例：`zur Schule` / `in die Schule`、`zur Arbeit` / `in die Arbeit` / `auf die Arbeit`）
  - Cue は共通の名詞（冠詞マーカー付き、例：`d+ Schule`、`d+ Arbeit`）とし、前置詞は表示せず、Cue 下の他地域併記（`.uebung-cue-alt-line`）も行わない。
  - モデル文・モデル音声（TTS）は選択中の国の表現で再生する。
  - 回答判定は全地域の表現を Accepted とし、選択外の国の表現で正答した場合は選択中の国の推奨モデルを補足表示（`.uebung-regional-note`）する。

特定の表現において地域変種が存在する場合（例：学校へ行く＝DE/CH: `zur Schule`, AT: `in die Schule`）：
- **データ構造**:
  ```javascript
  regionalModels: {
      DE: "Ich gehe zur Schule.",
      AT: "Ich gehe in die Schule.",
      CH: "Ich gehe zur Schule."
  },
  allowedAnswers: [
      "Ich gehe zur Schule.",
      "Ich gehe in die Schule."
  ]
  ```
- **フィードバック契約**:
  1. 選択中地域の推奨文と一致：正解 `accepted`（`Checkmark 24 Filled` SVG、補足表示なし）。
  2. 選択外の他地域許容文を発話：正解 `accepted`（`Checkmark 24 Filled` SVG）を付与しつつ、選択中地域の推奨文を補足表示（`.uebung-regional-note`、国旗 SVG＋推奨文、例: AT `Ich gehe in die Schule.`）として `.result-sub-row` に提示。
  3. 不一致文を発話：`mismatch` とし、`UI_LAYOUT_SPEC.md` §9 に従い `Fire 24 Regular` SVG（Tooltip: `Keep going!`）＋不一致箇所の赤字（`.result-incorrect`）・欠落箇所（`.result-missing`）表示とする。

---

## 7. 音声合成（TTS）と透過的案内

### 7.1 ロケールと優先探索 【実装済み】
- **標準 TTS 再生速度**：ドイツ語通常 Drill の標準 TTS 再生速度（`utterance.rate`）は `0.85` とする。
- 教材ロケールは DE = `de-DE`、AT = `de-AT`、CH = `de-CH` とする。教材テキストとSTTの認識ロケールは教材地域に従う。TTSは採用音声の `voice.lang` を `utterance.lang` に設定し、音声を指定できない場合のみ教材ロケールを使用する。
- 地域の比較時に大文字小文字とアンダースコア／ハイフンの表記揺れを吸収する。発話に渡すタグではアンダースコアをハイフンに揃える。
- 保存済みの手動選択（`october2026.german.selectedVoiceName.v2`）が利用可能なら最優先で採用する。一時的に利用できない場合は保存値を保持したまま自動選択し、音声一覧に戻ったときに手動選択を復元する。
- 自動選択とVoice一覧は以下の順とする。
  1. 教材と同地域の高品質音声
  2. `de-DE` の高品質音声（ドイツ地域のロケール変種を含む）
  3. その他の高品質ドイツ語音声
  4. 教材と同地域の通常ローカル音声
  5. その他のドイツ語音声
- 高品質候補の判定には `localService === false` または名称中の `-network`／`Natural`／`Neural`／`Online`／`Google` を使う。名称中に `-local` または `-language` がある音声は高品質枠から除外する。同順位内では教材ロケールへの完全一致を優先し、続いてブラウザの列挙順を維持する。

### 7.2 透過的案内と通知3段階分離（Info / Warning / Error） 【実装済み】
- 通知は情報重要度に応じて **Info / Warning / Error の3段階**に分離し、`#voiceRegionNotice`（フッター）と `#germanTtsNotice`（上部専用バナー）の重複表示を防ぐ：
  - **Info（`#voiceRegionNotice`）**：採用した音声と教材地域が異なる場合に、教材ロケール・採用音声名・音声のロケールを表示する。同地域の別音声が一覧にある場合や、手動選択によって地域差が生じた場合も同じ条件を適用する。同地域の音声を採用した場合と、ドイツ語音声が0件の場合は非表示にする。Microsoft Fluent `Info 24 Regular`（`info`、`regular`、`20×20px`）、補助文字色 `var(--text-secondary)`、`role="status"`、`aria-live="polite"` を使用する。
  - **Warning（`#germanTtsNotice`）**：ドイツ語音声が1件も検出できない起動時未検出（`German voice not detected`）および短時間無音終了疑い案内（`Can't hear the audio?`）を表示する。`Warning 24 Filled`（`warningFilled`, `filled`、`20×20px`）、左境界・アイコン色 `var(--warning-color)`（Light `#d97706` / Dark `#fbbf24`）、`role="status"`、`aria-live="polite"` を使用する。ドイツ語音声が利用可能になった場合は起動時通知を自動消去する。
  - **Error（`#germanTtsNotice.is-error`）**：Speech Synthesis 非対応、再生エラー、開始タイムアウト等のエラーを表示する。`Error Circle 24 Filled`（`errorCircleFilled`, `filled`、`20×20px`）、赤系エラー強調、`.is-error`、`role="alert"`、`aria-live="assertive"` を用い、`showGermanTtsNotice()` で `type` に応じてアイコン・色・ARIA属性を同期切替する。
- 音声エラー発生時は無言で終了せず、上記バナーを用いて画面上に明確な通知を行う。

---

## 8. 語彙ヒント（Vocabulary Display）

### 8.1 3つの表示モード 【実装済み】
- `off`（OFF）：語彙訳を表示せず、キュー単語のみを表示。
- `hover`（Hover、既定）：単語に点線下線を付与し、ホバー時にツールチップで英訳を表示（`tooltip-layout.js` 連携）。
- `paren`（Display）：単語の後ろに括弧付きで英訳を常時インライン表示。

### 8.2 データ構造

- `cueParts`と`hints`は同じインデックスで対応させ、独立した英語ヒントが重複・不要な箇所には`null`を使用する。
- `hints`に設定する英語表現の選定は、`PROJECT_SPEC.md` §7.1のTooltip／English Cues共通原則に従う。ユーザー指定表現は同節の共通参照表を優先する。
- 個々のキュー・ヒントのデータ正本は各ページの実装コードとする。D0.0は`uebung0.0.js`、D1.1は`uebung1.1.js`を正本とし、本書に全件一覧やコード例を再掲しない。

### 8.3 性・数情報のVocabulary Display

- 性・数情報は、対応するドイツ語Cueの語彙対象が名詞であり、その語の性・数が語彙学習上有用な場合に限って付与する。動詞・形容詞等に機械的に付けない。情報は英語訳の性質ではなく、対応するドイツ語名詞の性・数を示す。
- 性・数タグは `[m]`（男性）、`[f]`（女性）、`[n]`（中性）、`[pl]`（複数形）とする。単数名詞は性に応じた一つのタグ、複数形として提示する名詞は `[pl]` を用いる。性・数を示す必要がない語にはタグを付けない。
- 性・数タグはVocabulary Displayの `hover` と `paren`（Display）の両方で英語ヒントとともに表示する。D0.0の現行表示を維持し、Paren／Displayだけからタグを除外しない。`off` では英語ヒントとともにタグも表示しない。
- 性・数タグはTooltip／Vocabulary Displayの語彙補助情報であり、English Cueには表示しない。また、冠詞マーカー `e+`／`d+` とは別の情報として扱う。
- 性・数タグの形式・色・角括弧の扱いは`UI_LAYOUT_SPEC.md` §11.2を正本とする。

---

## 9〜11. 共通機能・UI・テスト参照

- **「Copy my sentences」機能**：`UI_LAYOUT_SPEC.md` の共通仕様を正本とする。
- **共通 CSS・UI・アクセシビリティ**：`UI_LAYOUT_SPEC.md` および `PROJECT_SPEC.md` を正本とする。
- **専用テスト（`tests/uebung*.cjs`）**：実行方法・CI 登録状況は `tests/README.md` を正本とする。
