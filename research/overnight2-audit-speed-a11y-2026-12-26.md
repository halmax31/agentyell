# 夜通し第2弾 監査B：速度・アクセシビリティ再監査（静的解析）2026-12-26

担当B。一覧化のみ・未修正。

## 対象・方法

- 主対象：sitemap-main.xml（61）＋sitemap-districts.xml（168）＝**229ページ**（全件ファイル対応付け成功、欠落0）。
- 除外：research / backups / doc-samples / gas-* / instagram 等の非公開・作業用HTML（全体403件中174件）。
- 方法：HTMLパース＋正規表現の静的解析。実ブラウザ計測なし（LCP/CLS実測、gzip/brotli後サイズ、キャッシュ、JS注入後DOMは未検証）。
- ページ初期読込推定＝HTML＋参照CSS/JS＋eager画像（srcのみ、重複除外）＋preload≠none動画/ポスター。**フォント・外部GA・srcset選択差は含まない**ため実測より小さめ。

## 結論（先に）

土台はかなり良い。lang/viewport/alt属性/リンク文言/旧色はほぼ全滅級にクリーン。残る本丸は
①blog画像（714KB eager＋933KB lazy、width/height欠落107件がblog集中）
②ロゴ67KB×全ページeager
③フォント最大約776KB（sans 3面）の実ダウンロード確認
④data/area系HTML肥大（最大352KB・inline style 1,019件）
⑤入力ラベル未関連付け42件、悩みページ見出し飛び4件。

## 速度

### ページ初期読込推定（フォント除く）

- 中央値 **226KB** / p90 304KB / 最大562KB。500KB超は4ページ、1MB超は0。
- 上位：akiya/ 562KB（HTML200+css42+js40+eager画像244+動画ポスター34、lazy画像別途360）
  / lp/urenai/ 561KB / lp/norikae/ 520KB / data/kyoto/ 520KB（うちHTML352KB）
  / lp/zeikin/ 480KB / lp/kaitori/ 474KB / トップ 461KB（lazy画像別途977KB）。

### 大きい画像・動画（>500KB）

参照あり（sitemapページから）：

| サイズ | ファイル | 参照 | 備考 |
|---|---|---|---|
| 8,110KB | assets/video/about-full90.mp4 | about/ 1 | preload=none＋poster有＝初期読込には入らない |
| 1,305KB | assets/video/worry-zanchibutsu-30s.mp4 | 1 | 同上 |
| 1,294KB | assets/video/about-top60-web.mp4 | 2 | 同上 |
| 1,272KB | assets/video/worry-saikenchiku-fuka-30s.mp4 | 1 | 同上 |
| 875KB | assets/video/about-15s-web.mp4 | 7 | 同上（LP系） |
| 714KB | assets/img/blog-drive/1UpcKP6feVuNUOrHlGSKH7FeJod0eK2QJ.webp | blog/kanri-fuzen/ ほか | **kanri-fuzenではeager**（初期読込に直撃）、blog一覧・カテゴリではlazy |
| 536KB | assets/video/worry-sozoku-touki-miryo-30s.mp4 | 1 | preload=none |
| 518KB | assets/video/worry-kyoyu-meigi-30s.mp4 | 1 | preload=none |
| 933KB | assets/img/blog-drive/1FrvnodXbR5fXv06WCkK4GUjgmuniSlM3.webp | blog/kanri-fuzen/ | lazyだが本文表示時に重い |

- 動画16本中14本は preload=none＋poster有で初期負荷は小さい。例外は taiken/ の自動再生ループ（taiken/eeru-loop.mp4 106KB、muted/playsinline/poster有）と lp/urenai/ の同ループ（preload=metadata、aria-hidden）。
- 参照なしの大物（デプロイ容量のみ、ページ速度に無関係。削除は要確認）：
  assets/video/about-top60.mp4 5,575KB、about-v2-97f07a9a/ 配下に about-90s 8,110KB・about-60s 5,575KB・about-30s 2,479KB・about-15s 1,161KB（現行 -web 版と重複疑い）。
  assets/data/kansai-district-stats.json 711KB（参照元は今回未追跡）。

### 画像の読み込み指定

- img総数858。loading=lazyでないもの477件だが、内訳はほぼロゴ（/assets/img/logo.png、67KB・1000×287、参照442件＝ヘッダー＋フッター、全ページeager）と各ページ先頭ヒーロー。3枚目以降でeagerは62件（大半フッターロゴ、次点ailekun.webp 6KB）。
- srcset有りは14/858、fetchpriority有り21/858、decoding有り11/858。トップはhero preload（imagesrcset＋fetchpriority=high）済みで良好。LP系ヒーローのsrcset/fetchpriorityは未整備疑い。
- 絶対URL画像（https://agentyell.jp/assets/...）86件、実体欠落0、うちeager10件（blog系）。相対化は速度影響小だが管理上は統一候補。

### CSS/JS/フォント/HTML肥大

- CSS：impact 21KB（222ページ）、cms 17KB（196）、megamenu 11KB（221）、revamp 12KB（14）、lp 37KB（4）等。ページあたりCSS合計は概ね36〜85KB。
- JS：track 20KB＋megamenu 13KB＋consent 7KBが全ページ級。**consent.jsだけdeferなしでhead内・全229ページ**（7.6KB）。同意ゲートの都合で意図的と推測。defer化は同意前Pixel/Clarity読込事故に直結しうるので、やるならサンドボックス検証必須。
- フォント（推定に未算入・最大の不確定要素）：fonts.cssはpreload→stylesheet化＋font-display:swap済み。ただし面が重い：Noto Sans JP 400/700/900各約258〜261KB＝**3面使えば約776KB**、Noto Serif JP 600/700各約345〜349KB（lp/revamp系で使用）、DM Serif 11KB。ブラウザは使われた面だけ落とすので、実ページで何面落ちているか要実測。500は2026-12-26に外し済み（fonts.css内コメント）。
- HTML肥大：中央値58KB、data/kyoto 352KB・data/osaka 238KB・data/kobe 228KB・akiya/ 200KB。inline style属性は全229ページで18,328件、data/kyoto単独1,019件。brotliでかなり縮むはずだが、パース/描画コストと保守性では重い。共通CSS化は生成器側の改修案件。

## アクセシビリティ

### クリーンだった項目（229ページ）

- html lang欠落 **0** / meta viewport欠落 **0**
- img alt属性そのものの欠落 **0**（858件中）
- リンクテキスト「こちら」等の曖昧文言 **0**（17,783リンク）
- テキストもaria-labelも画像altも無いリンク **0** / 同ボタン **0**（1,044ボタン。ロゴリンクは画像altで名前あり）
- target=_blank で rel=noopener欠落 **0** / 正のtabindex **0** / iframe **0件**
- h1欠落・複数h1 **0**

### 残っている項目

1. **width/height欠落（CLS疑い）107件・18ページ、ほぼ全部blog**：
   blog/index 14、blog/c/soudan 8、blog/kanri-*・kaitori-chukai-* 各6〜7、blog/c/akiya 5 等。
   CSSでaspect-ratio指定があれば実害は下がるが静的には未確認。生成テンプレート側で実寸付与が本筋。
2. **入力ラベル未関連付け42件・29ページ**（text/number/search系。checkboxのlabel包みは正常として除外済み）：
   area系テンプレート2件×11ページ（検索input等）、akiya/ 2件（`<label>市区町村名</label>`がforなし・包みなしの兄弟要素＝プログラム的には未関連）、taiken/ 2件（inBanchi・inManualAddr、span見出しのみ）、form/ 1件（f-age-year）等。
   id＋for か aria-label 付与で解消。見た目不変の安全修正。
3. **見出しレベル飛び4件**：悩みページ4件（akiya/kyoyu-meigi・saikenchiku-fuka・sozoku-touki-miryo・zanchibutsu）で h1→h3「まず状況チェック」。h2化（見た目はCSSで維持）候補。
4. **alt="" のまま装飾マークなし5件**：トップhero、akiya/ hero、buyer/ hero、voice/ ailekun、for-agent/ form-documents。
   装飾なら role="presentation" 明示、意味があるならalt付与。heroはLCP要素でもあるのでalt判断は要確認。
5. **悩みページ動画4本**：width/heightなし・aria-labelなし（source子要素型、poster有・preload=none）。
   他ページの動画はaria-label＋寸法あり。CSS aspect-ratioでCLS回避できているか要実機確認。
6. taiken/ 自動再生ループ：muted済みだが prefers-reduced-motion 対応は静的には確認できず（assets CSS 12本中8本はreduced-motion有り、impact/mobile/revamp/site-polish/worry/lp等。megamenu/cms/geo-area/lp-intlは無し）。

### コントラスト・旧色残存

- **旧ピンク #E84080・旧LINE緑 #06C755/#00B900 は、sitemap対象HTMLとassets/*.cssに残存0**。
  （gas-copy/gas-prodのメール・LIFF生成コードとdoc-samplesには残存あり。公開HP外だが、メール/LIFF側の白文字ボタンは旧色のまま＝別途判断。）
- 現行色の対白コントラスト（WCAG計算）：ピンク #C93366＝5.06（AA合格）、hover #A81E52＝7.06、
  LINE緑 #007A00＝5.55（AA合格）、hover #006100＝7.75。旧色は #E84080＝3.83、#06C755＝2.26 で不合格だったので是正済み。
- 淡ピンクの二重管理：ページinline :root に --pink-l:#F0558A が219ページ残るが、impact.css（222ページ読込）が後勝ちで #FF8FB5 に上書きする設計（impact.css内コメントに明記）。
  impact未読込の7ページ（悩み4＋kanri＋shien-hojin＋taiken）はinline定義も無いため実害なし。ただし定義の残骸自体は将来の事故源なので、生成器側でinline --pink-l を落とすのが安全。
  なお #FF8FB5 は対白2.13（不合格）・対紺#071D4D 7.62（合格）＝紺地専用。白地で文字色に使うと即不合格になる点だけ注意。
  #F0558A は対白3.30・対紺4.93。
- 補助テキスト色：#5A5A6A＝6.76、#5B6B8C＝5.35、#6B7089＝4.88（対白、AA合格）。#6B7089は対クリーム#F8F5F0で4.49と境界線上。

## 安全修正候補（優先順）

| 優先 | 候補 | 効果 | リスク |
|---|---|---|---|
| P1 | blog画像2点（714KB eager/933KB lazy）のリサイズ・再圧縮＋blogテンプレートでimgにwidth/height付与（107件） | kanri-fuzen初期読込−約600KB級、blog全体CLS改善 | 低（生成器改修時はサンドボックス検証） |
| P1 | logo.png 67KB（1000×287）を表示寸法のwebp化、フッター側はloading=lazy | 全229ページ初期読込−数十KB | 低（見た目確認のみ） |
| P1 | 入力ラベル関連付け42件（areaテンプレート11ページ分＋akiya/taiken/form） | スクリーンリーダー・タップ領域改善 | 低（見た目不変） |
| P2 | フォント実ダウンロード面数の実測→900面の要否判断、unicode-range分割検討 | 最大約776KBの削減余地判定 | 中（見た目変化あり、要実測先行） |
| P2 | 悩み4ページ h1→h3 を h2化（CSSで見た目維持）＋動画に寸法/aria-label | 見出し構造・CLS | 低 |
| P2 | alt="" 5件の装飾マーク/alt付与 | 読み上げ改善 | 低（heroの意味判断のみ要確認） |
| P2 | inline --pink-l:#F0558A 定義219ページ分を生成器から除去 | 旧色事故予防 | 低（impact上書き前提の確認後） |
| P3 | data/area HTML肥大・inline style共通CSS化 | パース負荷・保守性 | 中（生成器大改修、brotli実測が先） |
| P3 | consent.js defer化可否のサンドボックス検証 | headブロッキング7.6KB解消 | 高（同意ゲート事故）＝検証なしで触らない |
| P3 | 未参照大容量動画（about-top60.mp4、about-v2-97f07a9a/）の要否確認 | デプロイ容量約21MB | 中（参照元確認が先、速度無関係） |
| P3 | LP系ヒーローへsrcset/fetchpriority展開、絶対URL画像86件の相対化 | LCP・管理統一 | 低 |

## 未検証・要実機

- 実LCP/CLS/INP、brotli後転送量、フォント実ダウンロード面数、JS注入後（メガメニュー・同意バナー）のaria状態、CSSカスケード込みの全文字色×背景色ペア、blog画像のCSS aspect-ratio有無。
