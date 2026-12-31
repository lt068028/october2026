# October2026 共通UI・レイアウト仕様（UI_LAYOUT_SPEC）

> **文書バージョン：V5.14（2026-12-26 日本語ドリルの語彙Select共通契約を追加）**
>
> - 文書状態：既存のユーザー承認済み共通UI契約を維持し、2026-11-19のGlobal Settings・音声再生UI、2026-11-27の説明型TooltipにおけるEscape閉鎖対象（Tab Focusのみ）、2026-11-29のTooltip英語表現選定の正本参照、2026-11-30の録音結果折り返し時の再生ボタン上端揃え、および2026-12-08のGlobal SettingsにおけるScript Modeラベル（`Hiragana`）・Script Mode 2種（斜め縦長 `あ ア`／`あ 漢`）・Vocabulary Display `Display`（Material Symbols `Short Text`）・翻訳ボタン（Material Symbols `Dictionary`）の共通仕様、説明文電球アイコンの `Lightbulb 24 Regular`（`currentColor`）整合、SVG化済みページへの一括適合・旧絵文字ページの据え置き方針、Example翻訳ボタンの行内右端配置および意図的な複数行モデルの行別翻訳表示、2026-12-26の日本語ドリル語彙Select共通契約（左揃え・読み非表示・意味重複防止・否定色・選択前の音声操作無効化）を反映したもの。文書への掲載は、全ページの実装適合や実機確認を意味しない。
> - Q/A Filled：ユーザー承認済み（2026-11-16確認）。
> - この文書への掲載・承認は、すべての既存ページの実装適合やProductionでの実機確認を意味しない。

## 1. 目的・適用範囲・正本

本書は、October2026の共通UI、表示、操作部品の外観、レイアウト、幅配分および折り返しの設計契約を定める。今回、Global Settingsと音声再生ボタンの共通表示・操作補助規則、Y/N選択ボタンの共通配置・CSS実装条件、疑問文に対するQ表示の共通適用条件、および幅計測対象と実際の表示単位を一致させる共通条件を定める。

| 情報 | 正本 |
| --- | --- |
| 共通UI・表示・操作配置・レイアウト | 本書 |
| 録音・再生・TTS／STT・状態保持・回答判定・共通機能 | [PROJECT_SPEC.md](PROJECT_SPEC.md) |
| 現在の設問・教材・語彙・表示文言・選択肢 | 各ページの実装コード |
| ページ固有の教育上の制約・承認済み表示例外 | 該当するPractice固有仕様書 |
| STT原文・表示変換・境界例 | [STT_DISPLAY_RULES.md](STT_DISPLAY_RULES.md) |
| 自動検証の具体的手順 | 対応するテストコード |
| 文書の新設・更新・統合・廃止・整合性確認 | [RELAY_WORKFLOW.md §5](RELAY_WORKFLOW.md#5-仕様書管理と継続的整合性確認) |

同じ共通規則を複数文書で再定義しない。ページ固有の承認済み例外は該当ページ仕様書へ置き、本書にはその内容を重複転記しない。Deutsche Übungを含む各言語ページは、共通UI規則のうち同等の設定・操作を採用するものを適用する。日本語Practice固有の教材・教育・設問規則を他言語へ自動適用しない。German固有の学習内容・地域変種・TTSロケール等は、共通仕様・コード・テストへの移行が完了するまでに限り既存の `GERMAN_DRILL_SPEC.md` を参照する。ドイツ語ページの説明文・音声案内は、対象言語と機能に合わせた文面にできる。

## 2. 正式サポート範囲・基本寸法

- 正式サポート対象はPC・タブレットとし、画面幅600px以上を基準とする。スマートフォンは正式サポート対象外。375pxは必要時の参考診断であり、必須検証・合格条件・動作保証にはしない。
- 文字・学習操作は既存の130%相当の標準表示を維持する。文字サイズの指定は余白・列間隔・行間まで一律に1.3倍する意味ではない。独自のSize切替やズームUIを追加しない。
- ページ本文は通常1280pxを基準とし、大画面では連続的に最大1600pxまで拡張する。標準幅の画面1440pxでは本文1280px、画面1920pxでは1520px、2080px以上では1600pxを上限とし、左右外側に最低32pxを確保する。
- 説明パネルの本文（`info-panel-desc`）は最大75chを目安とし、教材本文領域の幅とは分けて扱う。

## 3. 共通レスポンシブ・幅配分の設計契約（2026-12-05改訂）

適用対象は、Example・Drill等でラベル、キュー、矢印、音声ボタン、モデル本文および結果領域を、内容幅の計測とGrid／Flex等の列・トラック幅配分によって配置するレイアウトとする。Practice全ページに加え、Deutsche Übungを含む他言語ページも、同じ幅配分・計測機構または同等の配置関係を採用する範囲に適用する。ページ分類・言語・ファイル名だけを理由に適用対象から除外しない。適用判断は実際のDOM構造、幅計測処理、計測値を受け取るCSS／レイアウト、および隣接する表示・操作部品との配置関係に基づく。ページ固有の教育上の配置・会話構造・画像上の操作配置は維持し、見た目の一律化や同一HTML／JS／CSS構造の強制ではなく、幅配分と折り返し判定の原則を共通化する。

1. **実測必要幅を基準にした幅配分**：操作ボタン・矢印・意味上不可分な日本語キュー／ラベルは、現在の表示設定で完成した表示単位を実測し、必要幅を確保する。同じExample／Drill内で共有すべき列は、そのグループ内の実測必要幅に合わせる。キュー列へ一律の割合（例：55%・60%）や、利用可能幅と無関係な固定上限を設けない。キューの自然幅が利用可能幅を圧迫する場合は、意味単位を維持してキュー自体を折り返した後の必要幅を基準とする。確保後の残余幅はモデル本文・英訳・STT・結果表示などの可変領域へ配分し、キューへ余剰幅を割り当てない。
2. **意味単位での折り返し**：`🔊きく`等の操作表示、教師が指定したキューの語句単位、矢印と対応する音声ボタン、区分と対応する内容を不自然に分断しない。意図的な質問／回答の別行やDisplayヒントの語句単位改行は維持する。スペースが不足する場合は、意味のまとまりを保った単位で段を切り替える。
3. **不足幅への対応順序**：主要な学習内容と操作を先に確保し、不必要な余白を縮小したうえで、伸縮可能なモデル本文・補助英訳・結果領域を調整する。補助英文の省略は内容確認手段（Hover・フォーカス・展開等）を備え、教材の意味や音声操作を損なわない場合に限る。日本語・操作ボタンを隠す、画面外へ押し出す、単に`overflow:hidden`で問題を覆う対処は禁止する。
4. **共通実装優先**：既存の共通`style.css`、`example-text-layout`、共有列・既存共通部品とCSS変数を優先使用する。類似するExample／Drillの幅配分・段組みをページごとに独立再実装しない。異なるページ構造に共通HTML／JSの全面統一を強制しない。固有指定・上書きが必要なら、対象セレクタ・根拠・影響範囲を限定する。
5. **実際の収まりを優先するレスポンシブ判定**：画面幅やコンテナ幅の固定境界だけを理由として、主要要素が十分収まる行を不要に分割しない。改行の要否は利用可能な内幅、文字の実測幅、列間隔・余白、選択中の文体／表記／Vocab／表示倍率を踏まえて判定する。画面幅だけによる一律の段組み切替を、Example・表形式Drillの折り返し条件にしない。
6. **振る舞いを検証する**：新規制作・該当レイアウトの修正では、狭幅から広幅へ複数の幅と境界の前後を実ブラウザで測り、不要な行分割、意味単位の分離、ボタンの欠落・重なり、横はみ出し、拡大縮小や設定切替後の破綻を検出する。単なる`scrollWidth`検査や幅ごとのスクリーンショットだけで合格としない。意図的な改行と不具合を区別するため、仕様上の行グループと実測位置を照合する。
7. **不合格時のフィードバック**：規則違反の疑いが出た場合は、ページ・Example／Drill・対象要素・画面／コンテナ幅・表示設定・要素の矩形と利用可能な内幅・違反条件・関連CSS／推定原因を提示する。確定できない判定は「要確認」とし、誤検知を合格／不合格に偽装しない。修正後は該当範囲を再テストし、未解消の規則違反が残る場合は検証完了としない。
8. **幅計測対象と表示単位の一致**：JavaScript等で列幅・トラック幅を決めるために内容幅を実測する場合、計測対象はその列／セルに実際に配置される完成した表示単位全体とする。本文テキストだけでなく、同じセル内に別要素として置かれるアイコン・Qマーカー・ラベル・prefix／suffix・区切り・要素間隔・margin等、表示幅に寄与する要素を含める。計測対象となる要素の追加・削除・DOM位置変更時は、計測範囲も表示全体を含むことを確認し、回帰テストへ反映する。計測処理が対象とするDOM要素だけでなく、計測値を受け取るCSS変数・Grid／Flexトラック・幅上限・Inline／Stacked等のレイアウト切替まで経路を追跡し、隣接セル・操作部品の実際の位置と照合する。表示単位を複数の兄弟要素で構成する場合も、その表示単位全体を計測対象に含める。計測対象外の子要素が列幅からはみ出し、隣接する列・音声／録音等の操作部品と重なる構成を許容しない。計測値に対する上限を設ける場合は、画面幅の固定割合ではなく、その時点の利用可能内幅と他の必須要素の必要幅から導く。上限に達した場合もキューを切り捨てず、意味単位で折り返した実測幅を使って残余領域を再配分する。

仕様登録だけで既存実装の適合や是正完了を意味しない。共通仕様の影響調査・是正・再検証の起動条件と完了条件は[RELAY_WORKFLOW §5.8](RELAY_WORKFLOW.md#58-共通仕様の新設変更時の適用確認と是正完了義務)に従う。ページ作業完了後は変更箇所と直接影響を受ける範囲を最終確認する。ページ全体テストは、ユーザーの明示指示、依頼された受入条件、または変更がページ全体へ及ぶなど作業範囲上必要な場合に限り実施し、ページ作業完了だけを理由に自動開始しない。

## 4. 共通行・列・縦余白

### 4.1 キュー・矢印・音声列

- キュー列幅は内容基準とする。Drillは同一Drill内、Exampleは同一Example内で必要な列を共有する。ページ全体の全Drillを一つの列へ揃えない。
- 同一グループ内の実測した最長キュー必要幅を基準に矢印・音声ボタンの開始位置を揃え、確保した後の残余幅をモデル本文・STT等へ配分する。55%・60%など画面／カード幅に対する固定割合の上限は使わない。必要幅が利用可能幅を超える場合は、キューを意味単位で折り返してから実測し直す。JavaScriptが実測値をpxで保持する場合は、§3の8に従い、同じセル内のマーカー等を含む表示単位全体を計測する。
- 矢印と対応する音声ボタンは一組として扱う。狭幅でラベル／キューを上段へ移す場合も、矢印だけを上段に残さず、対応する音声ボタンと同じ段に置く。
- モデル本文・英訳・結果欄は残余幅を活用し、必要なときだけ次行へ送る。結果欄は 1 行に収まる場合（`… Not yet`・短い STT・通知を含む）は右寄せを基本とし、複数行に折り返す場合は 2 行目以降の左端を 1 行目の開始位置（先頭ステータスアイコンを含む）に揃える（P0.0・D0.0・P9.6 および `.stt-result-actions` 採用ページ）。操作領域や停止ボタンの必要幅を侵食しない。
- Exampleの同じ行にある本文と音声ボタンはベースラインを共有する。共通の`example-text-layout`を使い、個別のtop／transform等で補正しない。折り返して別行になった本文へ同じY座標を要求しない。
- 会話Exampleの基本順序は、発話役割 → 人物（指定がある場合）→ キュー → 矢印 → 音声 → モデル本文とする。人物指定のない課題へ人物名や人物表示を新設しない。

### 4.2 Example・セクションの縦余白

| 場所 | 基準 |
| --- | ---: |
| 独立したExample本文行の間 | 8px（`--example-row-gap`） |
| 同一行グループ内での折り返し | 4px（`--example-wrap-gap`） |
| 画像とExample本文群の間 | 12px（`--example-content-gap`） |
| Exampleから対応するDrillまで | 24px（`--example-drill-gap`） |
| 次の練習セクションまで | 40px（`--practice-section-gap`） |

- 行間は親のgap等の共通トークンで管理し、段落のブラウザ標準marginや各行の個別paddingを重ねて余白を作らない。
- Example内の発話行間にグレーの点線・破線を使わない。発話行は既定の行配置・余白・話者表示で区別する。語彙Hoverの点線下線、Exampleカード外枠、Drill内の区切り、Practice 8.3のカテゴリ／セット区切りは対象外とする。

### 4.3 Yes/No Exampleの表示配置

- Yes/No Exampleでは質問・肯定返答・否定返答の3モデルを常時表示し、いずれかの選択や再生によって他のモデルを隠さない。モデル文の表示・選択・再生の機能条件はPROJECT_SPEC §7.3を参照する。
- 3つの音声ボタンは同じ縦列に配置する。肯定・否定のモデル本文も縦に並べ、Responseの役割ラベルは返答群の最初だけに表示する。
- Question／Responseの役割アイコンは本書§7.2に従う。Yes/Noアイコンの外観は本書§8に従い、音声ボタンと本文の基線を維持する。

## 5. 共通UIの既定契約

新規ページ・改修対象では、次の共通部品・基本値を使い、承認のないページ固有の再定義を追加しない。

| 対象 | 共通実装・基本値 | 適用原則 |
| --- | --- | --- |
| 通常の項目名・役割名・比較項目名 | `example-label-title`、太字、`--example-label-color`。通常の背景バッジなし | 文法意味色とは別管理。概念区分は原則Example内に置き、通常Drillへ無断展開しない |
| 時制・アスペクト区分 | Practice 7の比較用区分表示 | 異なる時制・アスペクトを比較するExample／Drillに限る。通常項目名や単一区分のDrillへ追加しない |
| 文法強調 | `grammar-highlight`／`--grammar-highlight-color` | 指定された文法要素だけを強調する。色トークンは共通`style.css`で管理し、ページ内で独自の色値を再定義しない。句読点の扱いは該当ページ仕様に従う |
| Example本文・音声文字 | `example-text-layout`の基線配置 | 同じ行の最初の文字の基線差は0.5px未満を目標に確認。固定px移動で合わせない |
| 程度副詞の肯定・否定 | `degree-positive`／`degree-negative`、`--degree-positive-color`／`--degree-negative-color` | PROJECT_SPECの共通肯定／否定色への参照として使う。課題固有の適用範囲・語句はPractice固有仕様を参照 |

- すべての太字を文法意味色へ変換しない。文法強調は指定箇所に限る。
- 通常の項目名に装飾バッジを新設しない。ページ固有の承認済みバッジ例外はPractice固有仕様に記録する。

### 5.1 日本語ドリルの語彙選択Select

Cue内で学習者に語彙・表現を選ばせるSelect（Global Settingsやページ固有の別機能であるSelectは除く）は、次の共通契約に従う。

- **初期状態と揃え**：選択前は未選択の`Select`を表示し、最初の選択肢を自動選択しない。Select本体、閉じた状態の選択ラベル、開いた選択肢の日本語表記は左揃えとする。Drillごとに中央揃えへ変えない。
- **表示幅と読み**：ローマ字等の読みはSelect内に表示しない。選択対象の日本語表記と必要な記号が切れない幅を確保し、画面の利用可能幅を超える場合は利用可能幅内で表示する。表示幅を理由に読みを付け足さない。
- **意味の重複防止**：語の意味が同じ設問に付随する表・説明等で既に明示されている場合、Select内で重ねて表示しない。意味が別途必要な選択肢だけ、Hover／Display設定に従って意味を示す。English Cuesが明示的に有効な場合の英語Cue表示は、そのモードに従う。
- **否定選択肢**：⊖等の否定記号を語に隣接させ、間に不要な空白を入れない。否定記号には共通の否定色を適用する。記号は選択肢表示にのみ使い、生成されるモデル文へ混入させない。
- **音声操作の有効化**：回答生成に必須のSelectが未選択の間、該当行のスピーカーとマイクを実操作・見た目の両方で無効化する。必要な別の選択条件（時制等）がある設問では、必要条件をすべて満たすまで有効化しない。無効状態をネイティブの`disabled`等で支援技術にも伝える。正答条件を満たさない選択肢の無効化はページ固有の出題仕様に従う。
- **選択状態の維持と確認**：表示モード・テーマ・画面幅の変更で選択値を勝手に変えない。表示ラベルと生成モデル文を別々に検証し、余分な空白・記号混入・欠けがないことを確認する。
- **検証**：未選択／選択後、必要な表示モード、否定選択肢の色、音声操作の無効／有効状態、左揃え、利用可能幅での欠け・重なりを対象ページのブラウザテストで確認する。

## 6. ラテン文字フォント・説明文・キュー表示

### 6.1 ラテン文字フォント

- 日本語学習DrillサイトのLatin-script UI textはLatoを標準フォントとする。日本語文字は既存の日本語フォント設定を維持し、日本語をLatoへ強制しない。
- 対象は英語Cue文、英語ラベル、セット切替ボタン、ドリル切替・操作案内、セグメント制御オプション、ドロップダウン項目、英語見出し・説明文、ツールチップ等。
- 日英混在では`Lato, sans-serif`のフォールバックまたは言語別セレクタを使い、日本語グリフは従来の日本語フォントで描画する。既存コンテンツをフォント適用だけのために不必要にDOM分割しない。
- 共通フォントは`style.css`で管理し、対象HTMLでフォント本体を読み込む。CSSのfont-family指定だけで読み込み済みと判断しない。

### 6.2 Drill説明文

- Drill説明文（`.info-panel-desc`、English Cues説明文を含む）の先頭にはMicrosoft Fluent `Lightbulb 24 Regular` SVGアイコン（`lightbulb`、`regular`、`color: currentColor`）を配置し、文章を短縮しても先頭の電球アイコンを残す。SVG化済みの現行5ページ（Practice 0.0・Deutsche Übung 0.0・Practice 8.2・Practice 9.6・Deutsche Übung 1.1）はいずれも `Lightbulb 24 Regular`（`currentColor`）を使用する。旧絵文字を維持している未移行ページは現行のまま据え置く。
- 短い同目的の説明は一段落にまとめる。課題と補足、独立した操作手順は分け、句点ごとの一律改行はしない。
- 課題を先に示し、タイトル・Exampleと重複する前置きを省く。学習者に必要な操作・文型が伝わることを優先し、画面幅に応じて自然に折り返す。

### 6.3 Vocab・キュー区切り

- 文法Exampleの語彙ヒントは原則キュー側へ表示し、モデル本文へ同じローマ字・英訳ヒントを重複表示しない。画像教材・Example内の語彙Hover等、承認済みのPractice 2固有例外は各ページ仕様に従う。
- Vocab Displayでは、日本語キューと対応する読み／意味を一組として扱い、各組を別行に置く。組の内部で長いヒントがある場合は自然に折り返す。Hover／OFFおよびEnglish Cuesの既存配置を変えない。対象はVocab機能を持つPracticeページに限る。
- 日本語キューの区切りスラッシュは半角`/`を使用し、既存の空白規則を維持する。指定のないスペースを追加・削除しない。English Cuesではスラッシュ前後に半角スペースを各1個置く（`word / word`）。語句内部の空白は維持する。Vocab Displayでは既存のスラッシュ非表示動作を維持する。
- スラッシュ規則はタイトル、説明文、語彙訳、数式・除算演算子、Deutsche Übungには適用しない。

## 7. 会話役割・人物ラベル・疑問文アイコン

### 7.1 Q/Aの意味と疑問文マーカーの区別

- Q/Aは文法形式ではなく、会話における質問・回答という発話の役割を示す。通常の質問→回答はQ→Aとする。
- Q/A役割アイコン（.conversation-role / .conversation-role-circle）と、単独の疑問文・質問作成Cueに付ける疑問文マーカーは用途を区別する。両者は同じQ図柄を使っても意味・DOM・適用条件を混同しない。
- **サイト共通のQ表示原則：** サイト上で疑問文として提示するすべての発話行・独立文、および課題指示が疑問文の作成を求めるCue行には、Q図柄を表示する。会話上の質問役割がある行ではQ/A役割アイコンのQを使い、会話役割がない単独疑問文・質問作成Cueでは疑問文Cueマーカーを使う。同一の質問・Cue行にQを重複表示しない。適用対象をページや言語で除外しない。疑問文モデルが単独で表示されている場合もQ表示の対象とする。
- Q/A役割アイコンは、質問役・回答役が定義された会話／応答構造に付ける。言語を理由に対象から除外しない。ただし会話役割が存在しない単独文作成課題へQ/A役割を作り出すことはしない。
- Smile/Frown付きの回答行・回答群ではAを省略し、質問のQは維持する。Y/N文法だけを理由にAを省略しない。
- A省略はSmile/Frown付き回答と、承認済みのページ固有構造に限る。通常の返答行のAは維持する。Practice 8.3のQ→Q→なしはPRACTICE8_SPEC.mdの固有例外に従う。
- 次の表示概念を厳格に区別する：
  1. **Q/A役割アイコン**：会話役割を示す（Q＝Chat Help 24 Filled／A＝Chat 24 Filled）。
  2. **疑問文Cueマーカー（例：.p82-question-marker、.uebung00-question-marker）**：課題指示が疑問文の作成を求めるCue行、または表示上の単独疑問文を示す文属性マーカー。Q図柄（Chat Help 24 Filled）を再利用し、Q/A役割とは別DOM要素として扱い、支援技術から重複読上げされないようaria-hidden="true"とする。言語を理由に適用対象から除外しない。
  3. **QuestionIndicator（.question-indicator / .stop-indicator-wrap）**：録音対象文が疑問文であることを停止ボタン右側で示す別機能のインジケーターであり、上記2種と混同しない（図柄：Chat Help Filled 16×16px・グレー色・4px間隔・停止ボタンとの一体配置）。

### 7.2 Fluent Filledアイコン・適用契約

- QはMicrosoft Fluent UI System Icons Chat Help 24 Filled、AはChat 24 Filledを使用する。ユーザー承認済み仕様である。
- アイコン色はLight #71839A／Dark #D9DDE3。currentColorを使い、追加ストローク、丸囲み、背景、バッジ、影を付けない。
- 役割のアクセシブル名は親コンテナに残し、内側のSVGは支援技術から重複して読まれないようにする。空の継続役割欄は必要な場合にレイアウト領域だけを保ち、SVGを生成しない。
- Q/A役割アイコンは会話上の質問・回答役割が定義された行に適用し、言語を適用除外条件にしない。CompositionにQ/A役割表示を新設しない。
- 疑問文Cueマーカーは、会話上のQ役割が設定されていない単独疑問文および質問作成Cue行に適用し、Q/A役割表示や停止ボタン右側のQuestionIndicatorと混在・代用しない。疑問文行にQを表示するという共通条件は、ページ／言語を理由に除外しない。
- QuestionIndicatorは停止ボタン右側に16×16px、既存グレー色・4px間隔・停止ボタンとの一体配置を維持する。適用ページは各ページの録音対象文データ・既存仕様に従う。
- **既存の疑問文Cueマーカー配置**：Practice 8.2 Drill 2では、疑問文Cueマーカーをキュー左側に各行1個ずつ配置し、右側のQuestionIndicatorを使用しない。Deutsche Übung 0.0 Drill 2では、質問作成課題の指示に対応し、Example CueおよびExample 1件＋設問 3件のCueの左側に同じ図柄の独立要素（`.uebung00-question-marker`、`aria-hidden="true"`）を各1個配置する。いずれもQ/A会話役割や停止ボタン右側のQuestionIndicatorとは区別する。これらのマーカーをCue本文と別の兄弟要素として配置する場合も、マーカーを含むCue表示単位全体を§3の8および§4.1に従って幅計測し、隣接する列・操作部品へはみ出さないようにする。
### 7.3 人物ラベル

- 人物指定がある行だけに角丸の人物ラベルを表示する。会話役割Q/Aとは別の要素として扱い、役割→人物→キューの順序を保つ。
- 人物ラベルは角丸の矩形とし、LightはX背景`#6d28d9`／白文字、Y背景`#7dd3fc`／白文字。DarkはX背景`#c4b5fd`／文字`#2e1065`、Y背景`#67e8f9`／文字`#083344`とする。色は話者識別用であり、Q/A役割アイコンの色とは別に管理する。
- 表示名X／Yと内部のA／B等の識別子を混同しない。表示名のTTS専用読みと回答照合は[PROJECT_SPEC.md](PROJECT_SPEC.md) §§4.5／6.5を参照する。人物を割り当てていない課題へ人物ラベルを追加しない。
- 発話中の話者強調は人物ラベルの背景色・文字色を変えず、外側に固定の白い2px輪郭を付ける。補助外周は濃色`#334155`の4pxから、白6px＋濃色8pxへ1.2秒周期で変化させ、元に戻る。動きを減らす設定では白6px＋濃色8pxの静的な輪郭とする。
- 強調対象はその時点で実際に発話している人物だけとし、Q/A役割アイコンや会話中に紹介される第三者を発話者として強調しない。
- 話者強調の発火条件・解除・画像内外の連動など、ページ固有の動作はPractice固有仕様と[UI_ROLLOUT_REVIEW.md](UI_ROLLOUT_REVIEW.md)を参照する。

## 8. Yes/Noボタン・アイコン

- Yes/No選択ボタンとExample音声ボタンでは、目なしSmile/Frownの承認済みSVGを使用する。20×20px、`viewBox="0 0 24 24"`、塗りなし、`currentColor`のstroke 2、round cap/joinとし、目を追加しない。
- UI表示に🙆／🙅の絵文字を使わない。Q/A Filled、停止横の疑問文マーク、FeedbackのFireアイコンとは別の資産として管理する。
- 未選択時のボタン背景・枠はLight `#E5E7EB`／`#d1d5db`、Dark `#374151`／`#4b5563`。未選択アイコンはYesがLight `#16a34a`／Dark `#4ade80`、NoがLight `#dc2626`／Dark `#f87171`。
- 選択中のYesはLight背景`#4ade80`・枠`#22c55e`・文字`#14532d`、Dark背景`#14532d`・枠`#15803d`・文字`#bbf7d0`。NoはLight背景`#fca5a5`・枠`#ef4444`・文字`#7f1d1d`、Dark背景`#7f1d1d`・枠`#b91c1c`・文字`#fecaca`。
- セグメント外（`.yn-segmented-control` を持たない単独の `.answer-choice`）における選択中のoutlineはLight `2px solid #64748b`、Dark `2px solid #94a3b8`、outline-offset 1px、HoverはLight `brightness(0.96)`、Dark `brightness(1.1)`とする。セグメント型（`.yn-segmented-control`）の選択時・ホバー時・フォーカス時の扱いは下記のセグメント型表示に従う。
- 選択ボタンは`data-answer="yes|no"`、適切な`aria-label`、`aria-pressed`を設定する。Example音声ボタンにも肯定／否定モデルを示すアクセシブル名と`data-answer`を設定し、SVGは`aria-hidden="true"`とする。
- **共通配置（DOM）：** 共通仕様対応ページのDrill Y/N選択ボタンは、Yes→Noの順で一つの`.yn-segmented-control`グループにまとめる。標準配置は、該当する回答Cue本文の直後、Cueセル（通常は`.drill-cue-cell`）内とする。これはPresent／Past切替ボタンの有無にかかわらず適用する。P5.1／P8.2、P0.0 Dr2-1はこの標準配置を使う。P0.0 Dr10の共有操作スロット配置は、Q/A行にPresent／Past切替ボタンがあり、Q行のPastとA行のFrownの右端を揃える要件に対応するページ固有の例外である。この要件を持たないDrill、とくにPresent／Past切替ボタンのないDrillには適用しない。新規ページへ同じ例外を適用する場合は、該当する操作部品と位置合わせ要件があり、ページ固有仕様として承認されていることを条件とする。
- **共通配置（CSS・通常レイアウト）：** Cueセル内にY/Nボタンが存在する行では、CueセルをFlexレイアウトとし、`display: flex`、`align-items: center`、`justify-content: flex-end`を明示する。これによりCue本文とYes／NoボタンのまとまりをCueセルの右端へ寄せ、縦方向は中央に揃える。DOM上でCueセルへボタンを追加するだけでは右寄せは保証されないため、これらのCSS指定を配置実装の必須条件とする。
- **セグメント型表示：** `.yn-segmented-control`は共通外枠＋中央仕切りとし、外枠はLight背景`#e2e8f0`・枠`#94a3b8`、Dark背景`#334155`・枠`#64748b`、寸法96×34px。内側ボタンは各47×32px、SVGは20×20px。未選択のYes／No個別ボタンは透明背景・枠線なし（ホバー時も透明維持）として外枠に同化させ、中央仕切りは外枠と同系色とする。選択後のYes緑／No赤は本節の色を維持し、選択中のボタンには外側輪郭線（`outline`）を表示せず、ホバー中も通常選択時と同じ背景色を保つ。キーボードの`:focus-visible`表示はセグメント内側（`outline: 2px solid var(--accent-primary, #1f6feb)`、`outline-offset: -3px`）に表示する。初期値は未選択で、両方の`aria-pressed`を`false`にする。適用はY/N選択が既に存在する回答行だけとし、ページ固有の選択解除、選択保持、回答行再生成、録音ロック動作を変更しない。Y/N選択のないページ・設問へ新設する根拠にはしない。
- **P0.0 Ex10モデル再生ボタン：** Example内のYes／Noは選択トグルではなく、それぞれ独立したモデル再生ボタンとする。P8.2 Ex3と同様にスピーカーと肯定／否定アイコンを同一ボタン内に置く。ボタン枠を表示し、P0.0切替コントロールと同じニュートラル枠色（Light `#94a3b8`／Dark `#64748b`）を使う。幅は約62px、標準の音声ボタン高を維持する。Dr10の共有外枠・中央仕切りをEx10の各再生ボタンへ適用しない。
- **行の縦位置：** 非Stacked表示では、Y/Nグループと同じ行のスピーカー／マイクボタンの外接矩形の垂直中心を1px以内で一致させる。Cueセルと録音操作セルのpaddingを揃えるだけでは合格根拠にならないため、実ブラウザで座標を測る。Cueセル独自のFlexレイアウトやページ固有の表行構造がある場合も、非Stackedでの中心一致を優先し、必要な補正は当該ページに限定する。Stacked表示ではY/Nグループと音声操作が別段に配置されるため、両者の段をまたぐ中心一致は求めず、各段内で中央配置・重なりなしを確認する。
- **レイアウトモードとCSSセレクター：** 非Stacked行では、CueセルをFlexにしてグループを右端へ寄せる。`data-content-layout="stacked"`等ではこのFlex指定や非Stacked用の縦補正を流用せず、同じCueセル内・Yes→No順・重なりや欠落なしを保つ。CSSの基本条件はページ名やDrill番号ではなく、Y/Nグループを含む回答Cueの構造・役割とする。ページ固有セレクターは構造上必要な補正に限定する。
- **配置の検証：** 標準配置では、`.yn-segmented-control`が同じ回答Cueセル内にあり、グループ内のYes／Noがその順であること、Cueセルの計算済み`display`が`flex`、`justify-content`が`flex-end`であることを確認する。共有CueトラックはY/Nグループを含む完成Cueの実測最大幅で決まり、そのトラックの後に音声操作が仕様上の間隔で続くことを実ブラウザで測る。仕様にない固定スロットや追加幅をCueトラックと音声操作の間へ設けない。P0.0 Dr2-1では回答Cue内に初期未選択のグループを置き、選択後のaria状態・既存色を確認する。P0.0 Dr10では、Present／Past切替ボタンを含むQ/A行の共有操作スロット内に同じグループを置き、Q/A音声位置およびPast／Frown右端の一致を確認する。Stacked等の別レイアウトも採用する場合は、その表示モードで同じ配置要件が維持されることを別途確認する。
- 目なしSmile/Frownを使うY/N選択機能は、課題の学習目的・設問形式に基づいて採用する。採用したページ・回答行では本節の外観・配置・CSS・アクセシビリティ契約を満たし、言語を理由に適用除外しない。疑問文であることだけを理由にY/N選択ボタンを追加するものではない。採用範囲の拡張は課題形式とユーザー承認に基づいて行い、単なる言語差や既存ページの実装範囲を適用除外の理由としない。

## 9. Feedback状態アイコン

本節は、Accepted／Incomplete／Mismatchを表示するページの共通視覚契約を定める。判定生成・判定状態の保存・復元はPROJECT_SPEC.mdおよび各ページ固有仕様を正本とする。

| 表示 | アイコン | サイズ | Light | Dark |
| --- | --- | ---: | --- | --- |
| Accepted | Microsoft Fluent Checkmark 24 Filled | 22×22px | #16A34A | #4ADE80 |
| Incomplete | Lucide Footprints アウトラインSVG | 25×25px | var(--status-incomplete-color, #8064B0) | var(--status-incomplete-color, #B9A2E5) |
| Mismatch | Microsoft Fluent Fire 24 Regular | 20×20px | #B47732 | #E4AD69 |
| 未回答・録音中 | 新しい判定アイコンなし | — | — | — |

- Acceptedのチェックは丸囲みなしとし、24×24のviewBoxを維持した元のFilled形状に同色の1.5pxストロークを追加して22×22pxで表示する。Checkmark Circleは使用しない。
- **Mismatchの共通表示単位**は、🔥（Tooltip: `Keep going!`、1種類固定）→ 差分表示付き認識テキスト の順とする。常時テキスト「Keep going!」のインライン／独立行（`subRow`）表示は行わない。
- IncompleteではMismatch差分・赤字・🔥（Keep going!）を表示しない。保存用raw STT、Copy出力、回答判定データへ表示専用の「…」やTooltip文言を混入させない。
- 判定更新時は古い表示を残さず、Accepted／Incomplete／Mismatchを重複表示しない。未回答・録音中に新しい判定アイコンを生成しない。

## 10. Copy my sentencesボタン

- 録音付きDrillのコピー操作領域は、左にMicrosoft Fluent `Clipboard 24 Regular` SVG（20×20px、`currentColor`）、右に`Copy my sentences`を並べる。絵文字📋は使用しない。
- ボタン下の共通補助説明は `Copy your drill results to review or share.` とする。Copy範囲はPROJECT_SPEC.md §7.2に従い、各ボタンの押下対象Drillまでの累積範囲とする。補助説明で「当該Drillのみ」または「全Drill一括」と誤解させない。
- 操作領域は各録音付きDrillの最終問題カード直後・カード枠外、同じDrillセクション内に置く。次のDrillやExampleのコンテナへ含めない。
- ボタン、補助説明、成功／失敗ステータスを一つの操作領域とし、Drill内の右端に揃える。1つのDrillに1つだけ置き、再描画や設定変更で重複生成しない。
- 既存のボタン外観を維持し、正式サポート範囲（600px以上）でラベルの縦折れや横はみ出しを起こさない。375pxは参考診断に限る。
- コピー対象・有効条件・失敗時の機能動作はPROJECT_SPEC「Copy my sentences」を正本とする。録音対象のないDrillやExampleに追加しない。

## 11. ツールチップ・Vocab表示

- 本節はTooltipの表示・配置・操作を定める。Tooltipに含める英語表現の選定は `PROJECT_SPEC.md` §7.1 を正本とし、English Cuesと共通の選定原則を適用する。
- ドイツ語語彙ヒントの性・数タグの意味と適用対象は `GERMAN_DRILL_SPEC.md` §8.3、本節§11.2を表示・配色の正本とする。
- 語彙キューのHover tooltip（`tooltip-tip`）は20px、ボタン操作説明（`custom-tip-box`）は18pxとする。いずれも最終CSS pxであり、130%をさらに掛けない。VocabのHover表示と操作理由の説明は別機能として扱う。
- 説明枠は最大360pxかつ画面幅−24px以内とし、左右に最低12pxの余白を確保する。長い語も折り返す。上側に十分な空間がない場合は下側へ配置し、画面内に収める。
- 対象要素が画面内にある間は、リサイズ・スクロール・レイアウト変化に応じてTooltipを画面内に収まるよう追従配置する。一方、対象要素が画面外へ移動した後の追従継続・自動閉鎖は共通必須仕様としない。
- 配置補正は共通の`tooltip-layout.js`を優先使用し、ページごとに別の位置補正を作らない。
- ボタンの実行条件・無効化条件・説明文を出す対象はPROJECT_SPEC §5.4を正本とする。条件不足の理由説明はVocab設定と独立し、停止・Yes/No・Selectへ同じ説明を無条件に重複させない。
- Vocab Displayは、日本語と対応する読み／意味を語句単位で表示する。組の内部は自然に折り返す。Hover／OFFの動作とEnglish Cuesの既存配置を変えない。Vocab機能を持たないページへ新設しない。
- 練習2の画像内品物・Example本文の語彙Hoverは承認済みのページ固有仕様であり、キュー側だけという共通原則を理由に撤去しない。


### 11.1 説明型Tooltipの表示・Escape閉鎖・Touch操作（共通原則／先行適用）

**対象と表示トリガー**

- 説明型Tooltipは、語彙・キュー・ガイド等の説明を表示する `.tooltip-wrap` と、操作ボタンの説明を表示する `.custom-tip-wrap` 等を指す。状態を示すだけの表示は対象外とする。
- 説明型Tooltipは、Mouse Hover およびキーボード Tab Focus で表示する。キーボード操作による表示は、実際のTab／Shift+Tabによるフォーカス移動を対象とし、プログラムからの `.focus()` だけをTab操作の検証根拠にしない。
- `.custom-tip-wrap` の操作説明は、実Touchでは表示しない。PC・タブレット等でのMouse Hover／Tab Focus表示は維持する。
- `.tooltip-wrap` の語彙説明はTouchに対応する。有効なタップで開き、同じホストへの有効な再タップ、別の `.tooltip-wrap` のタップ（前の表示を閉じて新しい対象を開く）、またはTooltip外のタップのみで閉じる。Mouse Hover／Keyboard Focusへの移動やEscapeではTouch表示（`.tap-tip-open`）を閉じない。

**Touchのタップ判定**

- `.tooltip-wrap` はTouch／Penのpointerdownからpointerupまでの移動量が10px以内の場合に有効なタップとして扱う。10pxを超える移動および `pointercancel` はスクロール等として扱い、Tooltipを開閉しない。
- Touchで開いたTooltipは `.tap-tip-open` で管理する。再タップによる閉鎖は同じホストに限定し、他ホストや無関係な操作へ波及させない。

**Escapeによる閉鎖**

- Escapeで閉じる説明型Tooltipは、Tab Focus（キーボードフォーカス）で開いた説明型Tooltipのみとする。
- Mouse Hoverで開いたTooltip、およびTouchで開いたTooltip（`.tap-tip-open`）はEscapeでは閉じない。ポインターが乗っていても、または `.tap-tip-open` が開いていても、Tab Focusによる表示でなければEscapeの閉鎖対象へ選ばない。Touchで開いたTooltipは、同一対象の再タップ・別対象のタップ・Tooltip外タップのみで閉じる。
- Escape 1回につき最優先対象を1つだけ閉じる。Voice Dropdown、Drawer、Picker Panel、開いている `<dialog>`、フォーカス中の `<select>` 等、Tooltipより優先されるUIがある場合は、そちらの操作を優先する。
- 状態表示型Tooltip（少なくとも `.p82-autostop-open`、`.p82-autoplay-stop`、`.p82-autostop-tip-host`、`[data-tip-status-only]`）は対象外とし、状態や操作に干渉しない。
- Escapeで閉じたTab Focus対象は、フォーカスが別要素へ移るまで再表示を抑止する（`data-tip-suppressed="true"`）。Mouse Hover対象およびTouch対象（`.tap-tip-open`）にはEscapeによる閉鎖・再表示抑止を適用しない。

**適用範囲・実装管理**

- 共通規則を定めることは、全ページへの実装適用を意味しない。各ページへの適用は、既存構造・操作・フォーカス管理を確認した範囲に限る。
- 状態表示型Tooltip、Portal型Hint、Selection Helpは、個別に適用を確認する。これらを説明型Tooltipと同一視して一律に閉鎖制御しない。
- 本節は共通のユーザー向け動作と適用原則を定める。実装コードや自動テストの作業経緯は仕様書へ転記しない。


### 11.2 ドイツ語語彙ヒントの性・数タグの表示・配色

- ドイツ語のVocabulary Displayで性・数を表示する場合は、`[m]`、`[f]`、`[n]`、`[pl]` の形式を使用する。意味と適用対象は `GERMAN_DRILL_SPEC.md` §8.3に従う。
- 角括弧 `[`／`]` は通常の文字色とし、色を付けるのは内側の `m`／`f`／`n`／`pl` の文字だけとする。タグ文字は太字とし、文字による識別を常に維持する。色のみで性・数を表さない。
- 性・数タグはHover TooltipとParen／Displayの両方に表示する。表示する背景が異なるため、同じタグ情報を維持したうえで、色はそれぞれの実際の背景に合わせて選択する。OFFでは語彙ヒントとともにタグも表示しない。
- **Hover Tooltipの配色は、ページテーマではなくTooltip自体の実際の背景色を基準にする。** 現行共通CSSの暗いTooltip背景 `#333333` では既存色のDark側、明るいTooltip背景 `#f8fafc` では既存色のLight側を使う。これはTooltip背景が通常ページ背景と反対になるためである。
- **Paren／Displayの配色は、Tooltipではなくインライン表示先のページ背景を基準にする。** LightページではLight側、DarkページではDark側の色を使い、Tooltip用の反転選択を適用しない。
- 青・赤・アンバーゴールドは既存の意味色を再利用し、次の値を用いる。

| 表示色 | Light側（明るいページ／明るいTooltip） | Dark側（暗いページ／暗いTooltip） |
| --- | --- | --- |
| `m`（青） | `#0057E7` | `#63D6F5` |
| `f`（赤） | `#E11D48` | `#FF8AA5` |
| `pl`（アンバーゴールド） | `#D97706` | `#FBBF24` |

- `n`（緑）は既存の状態色を流用せず、性表示専用として次のLight／Dark色を定義する。

| 表示色 | Light側（明るいページ／明るいTooltip） | Dark側（暗いページ／暗いTooltip） |
| --- | --- | --- |
| `n`（緑） | `#15803D` | `#86EFAC` |

- Tooltipの背景色が上表の現行値と異なる場合は、ページテーマ名だけで色を選ばず、実際の背景に対するコントラストを再確認する。現行Tooltip背景での概算コントラスト比は、暗い背景 `#333333` 上で青7.50:1・赤5.67:1・緑9.00:1・アンバー7.57:1、明るい背景 `#f8fafc` 上で青5.71:1・赤4.49:1・緑4.79:1・アンバー3.04:1。明るいTooltip上のアンバーは余裕が小さいため、太字を維持し、実際の表示で視認性を確認する。
- Paren／Displayでは通常ページ上にインライン表示されるため、Tooltip背景用の反転色を流用しない。色は各ページ背景に対する既存Light／Dark色を使用し、性・数情報の意味やタグ表記はHover Tooltipと同じにする。
- 色の選択は表示背景に応じて行い、CSSのOSテーマ判定やページテーマ判定だけに依存してTooltipとインライン表示を同一処理にしない。Tooltip背景・ページ背景・文字サイズ等の変更時はコントラストを再確認する。

## 12. 録音結果・状態メッセージの文字サイズ

録音結果・状態表示は、情報の役割に応じて次の3区分とする。

| 区分 | 対象 | 最終表示サイズ |
| --- | --- | ---: |
| 抽出テキスト | STTで得られた学習者の発話テキスト | **20.8px**（16px × 130%） |
| 状態・結果・エラー表示 | 録音・音声認識・再生の状態／結果、タイムアウト、録音エラー、認識エラー等。Pitch Labの`.pitch-status`を含む | **18.2px**（14px × 130%） |
| 未録音結果 | `… Not yet` | **15.6px**（20.8px × 75%） |

- `No transcription available.`、`Preparing microphone...`、`Recording...`、タイムアウト、録音エラー、認識エラー等の結果欄メッセージは18.2pxとする。抽出テキストと同じサイズにしない。
- Pitch Labの`.pitch-status`に表示する録音・再生状態も18.2pxとする。`Ready`や`Not recorded yet`は操作状態であり、未録音結果の`… Not yet`とは区別する。
- `Keep going!`等の回答フィードバック文言も18.2pxとする。表示順序・色・アイコン・配置は該当するページ固有仕様を維持する。
- `… Not yet`は`var(--text-secondary)`とし、文言全体を一塊として扱い、内部で改行しない。結果欄が右寄せの行では右端に揃え、幅が足りない場合は文言全体を次行へ送る。
- 音声再生中の表示仕様は §13.3（`Playing...` を表示しない）へ一本化する。本節の18.2px対象は結果欄の状態・結果・エラー表示に限定する。
- 録音・再生ボタン本体、ツールチップ、操作説明、Pitch Labのタイトル・説明文・音量補助文も本規則の対象外とする。
- 本節は共通表示仕様であり、すべての既存ページの実装がこのサイズに一致していることを意味しない。各ページの適合状況は、対象となる実装範囲に応じて別途確認する。

## 13. 共通UIアイコン（Fluent SVG）・光学サイズ調整・音声再生UI・無効化カーソル規定（2026-11-19更新）

### 13.1 共通UI 4領域・翻訳ボタンおよび音声操作のアイコン仕様（2026-12-08 共通仕様改訂）

たたき台ページ（Practice 8.2）および基準テンプレート（Practice 0.0・Deutsche Übung 0.0）をリファレンス実装とし、SVG化済みページの共通UI 4領域（①もどるボタン、②Drill説明文の電球、③左下Voiceラベル、④グローバル設定の全ボタン）、⑤翻訳ボタン、および音声操作ボタンでは旧絵文字を廃止する。原則として公式 Microsoft Fluent UI System Icons（`@fluentui/svg-icons`、`fluent-icons.js`）のSVGを使用するが、**Script Mode（`Hiragana`／`With漢字`）は共通の斜め縦長カスタム文字SVG**、**Vocabulary Display — `Display` は Google Material Symbols `Short Text`**、**翻訳ボタン（`.translation-trigger`）は Google Material Symbols `Dictionary`（Outlined 24px, weight 400; Apache-2.0）** を共通仕様として採用する（いずれも `currentColor` 連動、`aria-hidden="true"`、`focusable="false"`）。また、Script Mode のひらがな側ボタンラベルは **`Hiragana`**（旧 `Hiragana Only`）とする。

| 領域・項目 | アイコン仕様・名称 | キー／クラス（variant） | viewBox | 実描画高さ（in vb） | 表示サイズ / 光学補正（基準実装） |
| --- | --- | --- | :---: | :---: | --- |
| ① もどるボタン（`.back-link`） | `Arrow Hook Down Left 24 Regular` | `arrowHookDownLeft` (`regular`) | `0 0 24 24` | 16.77 | `20×20px`、`translateY(-0.5px)`（Optical Height ≈ 14.0px） |
| ② Drill説明文先頭（`.info-panel-desc`、English Cues説明文を含む） | `Lightbulb 24 Regular` | `lightbulb` (`regular`) | `0 0 24 24` | 20.00 | `20×20px`、`vertical-align: -3.5px`、`color: currentColor`（Optical Height ≈ 16.7px） |
| ③ 左下Voiceラベル（`.voice-select-label`） | `Speaker 2 24 Regular` | `speaker` / `speaker2` (`regular`) | `0 0 24 24` | 17.99 | `20×20px`（モデル音声ボタンと同一パスを共有、Optical Height ≈ 15.0px） |
| ④ Script Mode — Hiragana | 斜め縦長カスタム文字SVG（`あ`↘`ア`：`あ` `fs=20`/`scale(0.62 1)`、`ア` `fs=15.2`/`scale(0.7 1)`、`font-weight="600"`） | `.p00-script-kana-icon` | `0 0 24 24` | 約21 | `24×24px`（枠内最大） |
| ④ Script Mode — With漢字 | 斜め縦長カスタム文字SVG（`あ`↘`漢`：`あ` `fs=16`/`scale(0.62 1)`、`漢` `fs=19.2`/`scale(0.72 1)`、`font-weight="600"`） | `.p00-script-kanji-icon` | `0 0 24 24` | 約21 | `24×24px`（枠内最大） |
| ④ Speech Style — Formal | `Building 24 Filled` | `buildingFilled` (`filled`) | `0 0 24 24` | — | `24×24px`（枠内最大） |
| ④ Speech Style — Informal | `Edit Line Horizontal 3 24 Filled` | `editLineHorizontal3Filled` (`filled`) | `0 0 24 24` | 20.00 | `24×24px`（枠内最大） |
| ④ Speech Style — Casual | `Home 24 Filled` | `homeFilled` (`filled`) | `0 0 24 24` | — | `24×24px`（枠内最大） |
| ④ Vocabulary Display — Hover | `Chat Hint Half 24 Filled` | `chatHintHalfFilled` (`filled`) | `0 0 24 24` | 約20 | `24×24px` |
| ④ Vocabulary Display — Display | Google Material Symbols `Short Text`（`M4 14.25v-1.5h9.725v1.5H4Zm0-3v-1.5h16v1.5H4Z`） | `.display-short-text-icon` | `0 0 24 24` | 4.50 | `24×24px` |
| ④ Autostop | `Mic 24 Filled` | `micFilled` (`filled`) | `0 0 24 24` | 20.00 | `24×24px`、Slate（Light `#475569` / Dark `#cbd5e1`） |
| ④ Auto-Compare（旧Autoplay） | `Play Circle 24 Regular` | `playCircle` (`regular`) | `0 0 24 24` | — | `24×24px`、Slate（Light `#475569` / Dark `#cbd5e1`） |
| ⑤ 翻訳ボタン（`.translation-trigger`） | Google Material Symbols `Dictionary`（Outlined 24px, weight 400; `dictionary_24px.svg`, Apache-2.0） | `.translation-icon-dictionary`（`dataset.translationIcon="dictionary"`） | `0 -960 960 960` | 640 | `20×20px`（`30×30px` トリガー内中央配置、`var(--text-secondary)` / Hover時 `var(--accent-color)`） |

- **もどるボタン（`.back-link`）の遷移先契約**：全教材ページの `.back-link` は `href="index.html"` 固定とし、`window.history.back()` 等の履歴戻り用インライン `onclick` を使用しない（外部リンクや直接 URL からの遷移でも確実に Index へ戻るため）。
- **Example翻訳ボタンの配置**：`.translation-control` はモデル本文と同じ表示行ユニット内に置き、行ユニットの最右端に配置する。翻訳ボタン専用の別行は設けない。時制バッジ等の補助要素がある場合は、モデル本文 → 伸縮可能な余白 → 補助要素 → 翻訳ボタンの順に並べ、補助要素を翻訳ボタンの直前、両者を行末へ揃える。モデル本文は必要に応じて折り返し、補助要素とボタンは縮小・重なりを起こさない。
- **意図的な複数行Exampleモデル**：モデル文を複数の意味上の行に分ける場合は、原則として各行に独立した翻訳ボタンを置き、その行の訳と1対1に対応させる。1行表示の連続文には、従来どおり1つの翻訳ボタンを置く。本文が幅不足で折り返す場合も、翻訳ボタンを単独の別行へ送らない。
- **Drill録音結果側との配置整合**：Drillの録音結果に再生ボタンと翻訳ボタンを置く場合は§13.3に従い、同じ先頭行の右端へ再生 → 翻訳の順で配置する。録音結果テキストの右寄せと複数行の折り返しは§4.1および§13.3の規則を維持する。

- **2026-12-08 改訂の適用対象・方針**：本節の共通SVG仕様・`Hiragana` ラベル・翻訳ボタン `Dictionary` は、**SVG化済みの全ページ（Practice 0.0・Deutsche Übung 0.0・Practice 8.2・Practice 9.6・Deutsche Übung 1.1）および今後の新規SVG化ページ**を共通適用対象とし、対象5ページすべてへ適合済みとする。旧絵文字（Emoji）を残す既存ページ群（Practice 1.1〜8.3（8.2除く）・Composition 1・Pronunciation 1／2）は一括移行の対象とはせず、個別の改修指示・機会に応じて§13.1・§13.3の契約へ順次移行する。
- Vocabulary Display の `OFF` はアイコンを置かずテキストのみとする。
- **枠内最大サイズ（2026-11-18）**：グローバル設定の全アイコン（Script Mode / Speech Style / Vocabulary Display / Autostop / Auto-Compare）は、セグメントボタンの高さ（`min-height`）および上下paddingを変えず、内容領域に収まる最大の `24×24px` に統一する。ラベル文字・隣接要素と重ねない。
- **アンバーゴールド（`#fbbf24`）の適用範囲**：セグメントボタン（Script Mode / Speech Style / Vocabulary Display）は選択中（`aria-pressed="true"`／`.is-selected`）のアイコンのみ `#fbbf24`（青背景・白文字は維持）。非選択時の色・背景は変更しない。説明文の電球アイコン（`Lightbulb 24 Regular`、`currentColor` 連動）および Autostop・Auto-Compare には適用しない。
- **Autostop / Auto-Compare のアイコン色**：両アイコンはSlate系を使用し、Light `#475569` / Dark `#cbd5e1` とする。Light/Darkのテーマに応じて切り替え、アンバーゴールドにはしない。
- **Global Settingsのホバー説明（全採用ページ共通／2026-11-19）**：
  - 対象はGlobal Settingsパネル内の設定項目およびVoiceヘルプの説明領域とする。Practice 8.2の11領域は初期リファレンスであり、同じ設定項目を採用する既存・新規ページにも適用する。既存ページは改修機会に順次移行し、新規ページは制作時から適用する。設定項目のないページへ項目を追加する義務はない。
  - 説明テキスト領域は左詰め（`text-align: left`）とする。対象はGlobal Settings内の説明に限り、設問内の語彙Hoverやその他の一般ツールチップへ自動拡張しない。
  - 機能の動作を動詞で説明する英文は、設定項目を主語とする三人称単数形を用いる（`Displays...`, `Hides...`, `Shows...`, `Uses...`, `Stops...`, `Auto-plays...` 等）。名詞句や利用者への案内文には機械的に適用しない。
  - `Autostop` および `Auto-Compare` のON/OFF説明は、同じホバー内で `OFF:` の直前に改行を入れる。
  - **ON/OFFラベルと説明文の折り返し整列**：`Autostop` および `Auto-Compare` のTooltipでは、`ON:`／`OFF:` のラベル列と説明文列を分ける。両ラベルの左端を揃え、説明文はどちらの行も同じ位置から開始する。説明文が複数行に折り返される場合、継続行も説明文の開始位置に揃え、ラベル列の下へ戻さない。ラベル列の幅はラベル内容に応じて確保し、固定ピクセル幅を指定しない。説明文列はTooltip内で利用可能な残り幅を使って自然に折り返す。
  - 同一機能を採用するページは次の標準英文を使用する。Voice Helpは対象言語に合わせて `Japanese`／`German` 等を置き換えられる。

| 設定 | 標準ツールチップ文言 |
| --- | --- |
| Script Mode — Hiragana | `Displays sentences in Hiragana only.` |
| Script Mode — With漢字 | `Displays sentences with Kanji and Kana.` |
| Speech Style — Formal | `Polite speech for work or unfamiliar people.` |
| Speech Style — Informal | `Plain forms used in writing.` |
| Speech Style — Casual | `Relaxed speech with family and friends.` |
| Vocabulary Display — OFF | `Hides vocabulary hints.` |
| Vocabulary Display — Hover | `Shows vocabulary hints on hover.` |
| Vocabulary Display — Display | `Always shows vocabulary hints.` |
| Autostop | `ON: Stops automatically after 2s of silence.` / `OFF: Uses the stop button.`（`OFF:`の前で改行） |
| Auto-Compare | `ON: Auto-plays the model audio and your recording in sequence after recording.` / `OFF: Uses the Play buttons separately.`（`OFF:`の前で改行） |
| Japanese Voice Help | `If no voices appear, you can add a Japanese voice in your device's Text-to-Speech settings.` |

  - German Voice Help等の言語固有案内は説明内容を対象言語に合わせて変更できるが、左詰めと適切な折り返しを維持する。アイコン形状・色を説明文に書く必要はなく、実装アイコンと矛盾する説明を追加しない。
- Speech Style の3項目はすべてFilled（Formal＝Building、Informal＝Edit Line Horizontal 3、Casual＝Home）。旧 `personAccounts`・`chatMultiple` 定義は未使用のため削除済み。
- **光学サイズ統一の原則（Optical Size Alignment）**：SVG の外枠 `width`/`height` を単に一律の数値に揃えるのではなく、`viewBox` 内の余白を除いた絵部分の実描画バウンディングボックス高さ（`y_max - y_min`）と垂直中心（`(y_min + y_max) / 2`）を算出し、同じUI領域（特にグローバル設定ボタン群）内で**絵そのものの視覚的な高さ（Optical Height）と垂直中央位置が揃うよう**アイコン別の表示サイズおよびYオフセットを設定する。

### 13.2 無効化（`disabled`）ボタンにおける禁止カーソル（`cursor: not-allowed`）の廃止

- ボタンが無効化・ロック状態（`button:disabled`、録音中の他ボタンロック、Yes/No未選択時の再生・録音ロック、未録音時の `Copy my sentences` 無効化等）にある場合、**グレーアウト（`disabled` による減光・不透明度低下）のみで無効状態を示し、禁止カーソル（`cursor: not-allowed`）は付与しない**（`cursor: default` とする）。

### 13.3 音声再生ボタンの再生中表示・ホバー・排他状態

- `Auto-Compare`設定アイコンと録音再生ボタンは、Microsoft Fluent `Play Circle 24 Regular`（`playCircle`、`regular`）を使用する。モデル音声の通常再生ボタン（`[data-audio-role="listen"]`）は、Microsoft Fluent `Speaker 2 24 Regular`（`speaker2`、`regular`、`viewBox="0 0 24 24"`、`20×20px`、`aria-hidden="true"`）を使用し、既存のボタン寸法・クリック領域・配置・表示文言（「きく」やA/B等）を維持する（アイコン変更だけを理由に拡大縮小しない。Canvas上の非操作凡例 `Model (🔊)` 等は対象外）。旧ページ群（Practice 1.1〜8.3（8.2除く）・Composition 1・Pronunciation 1／2）への適用は一括ではなく順次移行として扱う。
- **録音開始ボタンのマイクアイコン契約（2026-12-30追記）**：録音開始ボタン（`.drill-record-btn`／`[data-audio-role="record"]`）は、Microsoft Fluent `Mic 24 Regular`（`mic`、`regular`、`viewBox="0 0 24 24"`、`20×20px`、`aria-hidden="true"`）を使用する。Global Settingsの `Autostop` 設定アイコン（§13.1 `Mic 24 Filled`、`24×24px`）とは別項目・別用途とし、流用しない。既存のボタン寸法・クリック領域・配置・表示文言（「とる」を維持するページではそのまま維持）および停止ボタンとの構造は変更しない。旧ページ群（Practice 1.1〜8.3（8.2除く）・Composition 1・Pronunciation 1／2）への適用は順次移行として扱う。
- 録音結果テキストの隣に録音再生ボタンを配置する場合、ボタンの上端を結果テキストの先頭行の上端に合わせる。結果テキストが複数行に折り返されても、テキスト全体の高さに対する垂直中央揃えは行わない。この規則は録音再生ボタンの縦位置に適用し、結果テキストの右寄せや折り返し幅、ボタンの寸法・クリック領域は別途定める既存規則を維持する。
- 録音結果テキストに録音再生ボタンと翻訳ボタンを併設する場合、STT本文と両ボタンは同じ結果表示領域内の同じ先頭行に配置する。ボタンは一組として右端に寄せ、録音再生ボタンを翻訳ボタンの直前、翻訳ボタンを最右端に置く。1 行に収まる STT 本文（および `… Not yet`・通知）は右寄せを維持し、複数行に折り返す場合は 2 行目以降の左端を 1 行目の開始位置（先頭ステータスアイコンを含む）に揃えつつ、先頭行のみボタン一組の幅を避け、2行目以降はボタン幅を予約せず結果表示領域の全幅を使えるようにする（P0.0・D0.0・P9.6 および `.stt-result-actions` 採用ページ）。ボタン専用の別行や、複数行全体にわたる固定の右側空き列を設けない。ボタンの寸法・クリック領域は維持し、録音再生ボタンは先頭STT行の上端に揃える。
- モデル音声または録音音声の再生中は、該当ボタンを `Stop 24 Regular`（`stop`、`regular`）へ切り替え、通常のアイコン文字色（`currentColor`）で表示する。Filled variantや赤色（`#d93025` 等）・警告色による強調は、共通ルール・ページ固有ルール（Practice 8.2の `.drill-listen-btn.is-playing` / `.play-recording-btn.is-playing` 等）のいずれにおいても使用しない。再生中に `Playing...` という文字表示は使用しない。
- 本規則は**再生中の停止操作**だけに適用する。Manual録音中の停止ボタン（`.drill-record-btn.stop-btn-active` での `#d93025` 赤色強調）、およびAutostop録音中の波形・録音状態表示は別機能として扱い、現行の明確な停止表示を弱めない。
- 停止操作を警告・主要アクションのように過度に強調せず、教材や学習者の発話へ注意を向ける。ボタン寸法とクリック領域は維持する。
- 通常時のモデル音声／録音音声ボタンの操作ガイドは、Exampleまたは最初の設問行だけに表示し、同じリストの2行目以降には表示しない。これは音声ボタンの通常ガイドに限る。
- Auto-Compare ONでモデル音声→録音音声のリレー再生中は、通常の1行目限定ルールの例外とし、リレーに参加する停止操作部にAuto-CompareがONであることを知らせる説明を表示する。説明の表示位置は操作対象の行に合わせる。
- 他の音源が再生中のため操作できない音声ボタンは、§13.2に従いグレーアウト・disabledで示し、禁止カーソルは使わない。
- 再生ボタンと停止アイコンの外観規則はGlobal Settingsの有無や言語にかかわらず、同じ音声操作UIを採用するページに適用する。

### 13.4 状態通知アイコンと共通状態色トークン（`--warning-color`）

- 共通 `:root` トークンとして `--warning-color` を正式定義する（Light `#d97706` / Dark `#fbbf24`）。未定義変数（`--bg-card`・`--muted-text` 等）は使用せず、パネル背景には `--bg-panel`、補助文言（Info等）には `--text-secondary` を使用する。
- 通知の3段階アイコンは Microsoft Fluent UI System Icons（`fluent-icons.js`）を使用する：**Info**＝`Info 24 Regular`（`info`, `regular`、`var(--text-secondary)`、`role="status"` / `aria-live="polite"`）、**Warning**＝`Warning 24 Filled`（`warningFilled`, `filled`、`var(--warning-color)`、`role="status"` / `aria-live="polite"`）、**Error**＝`Error Circle 24 Filled`（`errorCircleFilled`, `filled`、`role="alert"` / `aria-live="assertive"`）。

### 13.5 録音中・再生中の操作ロックと無効表示

- **録音準備中・録音中の抑止**: マイク準備中および録音中は、録音対象外の録音・再生操作、設定変更、選択操作、コピー操作、翻訳メニュー操作を仕様に従い抑止し、完了または中断後に元の操作状態へ戻す。
- **手動停止・自動停止の制御**: 手動停止モードでは録音中の停止操作を有効とし、停止要求から完了通知までの二重操作を抑止する。
- **再生中の制御と停止表示**: 再生・比較再生中の操作可否は各ページの仕様に従い、再生停止操作は専用の停止アイコンで示す。
- **無効状態の視覚表現**: 無効化された操作要素はグレーアウトと `cursor: default` で示し、有効時の操作可能カーソルと区別する（§13.2）。

## 14. ページ固有仕様への参照

- Practice 2.1： [PRACTICE2_SPEC.md](PRACTICE2_SPEC.md)
- Practice 2.2／2.3： [PRACTICE22_23_SPEC.md](PRACTICE22_23_SPEC.md)。Practice 2.1〜2.3共通のMismatch配置は[PRACTICE2_SPEC.md](PRACTICE2_SPEC.md)も参照。
- Practice 7.1〜7.3： [PRACTICE7_SPEC.md](PRACTICE7_SPEC.md)
- Practice 8.1／8.3： [PRACTICE8_SPEC.md](PRACTICE8_SPEC.md)
- Practice 8.2： [PRACTICE82_SPEC.md](PRACTICE82_SPEC.md)
- Deutsche Übung： [GERMAN_DRILL_SPEC.md](GERMAN_DRILL_SPEC.md)
- STT表示変換： [STT_DISPLAY_RULES.md](STT_DISPLAY_RULES.md)
- 展開・実装・検証の履歴： [UI_ROLLOUT_REVIEW.md](UI_ROLLOUT_REVIEW.md)

## 15. 恒常時制・アスペクト表示バッジ

この節は、例文・モデル文に添えて文の時制／アスペクト形を示す恒常バッジに適用する。文法上の意味差を説明するために一時表示するページ固有ラベル（P7.1の`Habit`／`Ongoing`、P7.3の`Past Ongoing`／`Past State`等）は対象外とする。

### 15.1 種類・ラベル・SVG

| 意味 | CSSクラス | 表示ラベル | 左側SVG |
|---|---|---|---|
| 通常の現在 | `.tense-badge--present` | `Present` | 時計 |
| ている形の現在 | `.tense-badge--present-state` | `ているPresent` | 砂時計 |
| 通常の過去 | `.tense-badge--past` | `Past` | 巻き戻し（左右の三角形） |
| ている形の過去 | `.tense-badge--past-state` | `ているPast` | 砂時計 |

SVGは14×14px、装飾として`aria-hidden="true"`とする。例文・モデル文の右端バッジにはSVGを付ける。Present／Pastを選択する操作ボタンにはSVGを付けず、選択中の背景色・文字色だけ対応するバッジ色にする。習慣・進行中など個別の文法用法ラベルは、この4種へ機械的に置き換えない。

### 15.2 配色・枠線

| バッジ | Light：背景／文字／枠線 | Dark：背景／文字／枠線 |
|---|---|---|
| Present | `#eff6ff`／`#1d4ed8`／`#3b82f6` | `#172554`／`#dbeafe`／`#60a5fa` |
| ているPresent | `#bfdbfe`／`#1e40af`／`#3b82f6` | `#1e40af`／`#eff6ff`／`#60a5fa` |
| Past | `#fff7ed`／`#c2410c`／`#ea580c` | `#431407`／`#ffedd5`／`#fb923c` |
| ているPast | `#fed7aa`／`#9a3412`／`#ea580c` | `#9a3412`／`#fff7ed`／`#fb923c` |

全種`2px solid`。Present系は同じ青枠、Past系は同じ橙枠を使う。`prefers-color-scheme: dark`とアプリの`body.dark-mode`の双方でDark値を適用する。P0.0のPresent／Past操作ボタンは、選択中のみそれぞれのバッジ背景色・文字色を使い、未選択色・共通外枠・中央仕切りの現行寸法を維持する。

### 15.3 適用・確認

まずP0.0へ先行適用し、4種の表示、配色、枠線、SVG、Present／Past操作状態をLight／Darkで確認する。P0.0で確認した後、恒常バッジを使う他ページへ個別に展開する。ページ固有のCSS上書きが共通色を打ち消さないこと、テーマ切替後も色が一致することを確認する。4種すべてを教材行に常設する必要はなく、未使用種は確認用の一時DOMで検証できる。

