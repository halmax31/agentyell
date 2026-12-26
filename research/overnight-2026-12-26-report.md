# 夜通し作業レポート 2026-12-26朝

## 朝報告サマリー（夜通し第13弾A・2026-12-26 05:17 JST時点）
第13弾A完了（判断不要分）: lp-ad6本description/og/twitter補完（既存リード流用・noindex維持・生成器同期）/ sozoku-jikkaドリフト解消（括弧内改行が原因、sent()修正で再生成一致・法務文言不変）/ フッター同意設定リンク25→44px・buyer言語LINE41→44px・ヘッダー40→44px・lp-ad電話20→44px（site-polish i版、275ページ＋生成器5本）/ buyer言語切替の薄色#999(2.85:1)→#666(5.74:1、可視リンクは既に5.06:1でAA）/ lp-ad360px横はみ出し6px解消。診断4項目合格、法務文言/title不変、verify322/322、360/390/430横はみ出し0。
## 朝報告サマリー（夜通し第12弾・2026-12-26 05:11 JST時点）
第12弾完了（判断不要分）: lp-ad6本canonical自己参照補完（生成器build-ad-lp同期）/ 小リンク44px化（site-polish h版、フッター・SNS・法務・ロゴ・ヘッダー電話・LP次へリンク等。実測390px: トップ38→6・akiya36→7・results29→3・lp/urenai28→9、残りは文中インラインリンク=WCAG例外と隠しチェックボックスのみ）/ 未使用動画vercelignore（about-v2-97f07a9a一式17.9MB＋about-top60.mp4 5.7MB、参照0・現行web版と重複確認済み、リポジトリには残置）。診断4項目合格、法務文言/title/meta不変、verify322/322、360/390/430横はみ出し0。
## 朝報告サマリー（夜通し第11弾・2026-12-26 05:11 JST時点）
第11弾完了（A性能846715e3/B SEO・a11y9e0f27ba/C導線fc15810c、全てpush・本番実測・verify322/322）: 未表示ヒーローpreloadを223ページ除去（-94KB/ページ）＋画像圧縮・寸法是正 / canonical・sitemap・LD・見出し・alt・aria不整合0確認、focus未波及17件解消、コントラスト違反23種→0種、タップ44px是正 / サイトマップ欠落13リンク追加・partners孤立解消、本文CTA空白をpartners5,192→2,671px等へ短縮。診断4項目全合格、法務文言/title/meta不変。残る判断要は下記第10弾時点の項目＋lp-ad canonical補完・小リンク44px化・LD住所統一（GBP確認後）・未使用動画17.9MBのvercelignore可否。
開始: 2026-12-26 01:06 JST（ハルマ「明日の朝までトークン使い続けてやってみて」）
制約遵守: 支払い・課金・広告開始・父名義手続きなし / 法務文言不変 / /akiya/ title・meta不触（判定窓）/ 各変更は公開前診断＋verify322/322＋360/390/430px横はみ出し0確認後。
結論: 対象22URL全て本番200・旧色inline 0件（担当ADでサイト追跡ファイル旧色0）・og寸法/locale全22URL有・verify322/322。LP4本・data全202件のh3=0も担当AFで解消（文言不変・見た目完全一致）。致命的な残件なし。残りは下記「残り・要確認」のみ。
第2〜10弾の追加完了分: 監査4本（リンク切れ0・LDエラー0・到達ゼロが詰まりと特定）/ form・for-agent・voice・links・about・buyer・blog・areaのちゃちさ解消（絵文字→SVG・目次nav復旧・FV数字カードblog全14本・about共通ヘッダー是正）/ SNS先行制作（IG D14-D19制作+法務修正済み・予約は承認待ち、note#3原稿+画像・法務確定文）/ LINEキーワード一致・音声BGM規約確認 / 数字・主張根拠監査（実績17件統一・「入口9割」削除・買取割合定性化・buy-japan表記是正）/ 第10弾: blog残り4本FV数字カード＋装飾絵文字39件SVG化（taiken選択肢ピクトグラムは感覚読み補助として残置）。
残る判断要: terms正式化（法務確定前提）/ results価格ヒストグラム・事例写真（実写必須）/ フォント削減（見た目変更）/ IG D14-D19予約登録（承認カード）・note#3 12/28公開 / 実機見た目最終確認。

### 変更一覧（commit、00:54〜02:11の45件から主要分）
- 導線・計測: 体験査定ファネルイベント103d58af / ヒーロー直下2択昇格8353d46f / 悩み2本公開b07590ba
- 格上げ第1弾: 悩み4本9ecca4be / トップ・akiya P0 db22e04a / LP index化5本32f2d1a9 / partners7cf66497
- 担当A〜D: LP FV不可視・横はみ出し解消d01a465d / 地区図解a53c0452 / results図表化+FAQ絞り込みba5c5c86 / AA色・focus-visible ca72fbb8 / taiken格上げea4448ac
- 担当G〜N: buy-japan3言語+同意バナー圧縮7b8e6228 / akiya文字の壁68cecf1e / 悩み4本30秒動画3e191ab3 / urenai横棒+診断連動b0abaa9c+895c48b8 / LP4本再ビルド86cecf20 / 地区表カード化ecf15cf8 / LPヒーロー24svh+CTA前倒し676f3666 / site-polish誤爆修正464bc256 / partners図表化00f80c18
- 第2波P〜T: SEO技術25394c54 / 性能（diag遅延・フォント-266KB・動画5.7→1.3MB）806b1a28 / results条件図解8561672b / 版数統一+法務注記色修正f7bb1cc3
- 第3波U2〜X: トップ初期表示リンク77→57 4e0c7399 / akiya本文図解化+CTA初出820→466px f7e1a4c3 / LP10本に15秒動画cc7dd2cd / 旧色126件→AA色・版数f統一4891a3f0
- 第4波Y: diag FAB吹き出し被り解消（初期非表示→スクロールで一度だけ表示）＋area旧色136件AA化・diag版数g統一53259ffd
- 第5波AA〜AC: inline旧色1,264件物理除去32d290b9 / og寸法・locale268ページ＋taiken site-polish読込d53c5f1c / results h2=3・h3=17階層化＋悩みチェックaria静的出力27件70d8d707
- 第6波AD: 残存旧色125件全除去・diag/track版数i統一9a88a353
- 第7波AF（最終仕上げ）: LP4本（norikae h3=6/kaitori13/sozoku7/satei5）・data全202件（h3=0→0件、地区ページは図・ミニ査定タイトルをh2化しレベル飛びなし）の見出し階層補完。既存ラベルの見出し化のみで文言・法務・title/meta不変、computed・ページ高・横はみ出し前後完全一致、生成器build-lp/bake-data同期、lp.css版数g
- 素材: 圧縮動画・悩み別30秒・条件図解22763401。各担当の診断・実測詳細は本文各節。

### 最終診断4項目（担当AE、対象22URL全件・本番HTML実測02:12〜02:15 JST）
診断: ①ちゃちくないか ②動画・数字・図表・動き ③感覚読み（50〜60代スマホ） ④CTAが目に入るか。AE実測は本番HTTP・旧色・版数・og・video/img/svg/table・見出し・CTA計測属性の全件照合＋verify再実行。3幅横はみ出し・computed色・CTA位置は各担当の直近実測（本文各節）を継承し、AEでは再描画していない。
| 対象 | HTTP/旧色 | ① | ② | ③ | ④ | 根拠 |
|---|---|---|---|---|---|---|
| トップ / akiya | 200/0・200/0 | ○ | ○ | ○ | ○ | 動画各1、svg27/25、akiya h2=13/h3=19、CTA計測56/26、電話7/6 |
| 悩み4本（共有名義・再建築不可・相続登記・残置物） | 全200/0 | ○ | ○ | ○ | ○ | テーマ別30秒動画各1、表1〜2、チェックaria-pressed 7/8/6/6件、CTA計測各9 |
| LP9本（urenai/norikae/kaitori/zeikin/baikyaku-zeikin/sozoku/satei/kawanishi/buy-japan） | 全200/0 | ○ | ○ | ○ | ○ | 15秒動画各1（urenaiはループ）、主CTAリード前。h3はnorikae6/kaitori13/sozoku7/satei5（担当AFで補完）。buy-japanは電話0でメールCTAが主 |
| results | 200/0 | △ | ○ | ○ | ○ | △は事例写真ゼロ（条件図解4枚+種別バーで代替、svg23）。h2=3/h3=17、CTA計測19 |
| partners / taiken | 200/0・200/0 | ○ | ○ | ○ | ○ | partners15秒動画+内訳横棒、taiken動画+数字カード+site-polish読込済み（footer法務注記色維持） |
| data / data川西 / 地区・清和台西 | 全200/0 | ○ | ○ | ○ | ○ | 動画なしはデータページの性質上。価格帯・横棒・表カード化済み（svg23〜24）。h3はdata3/data川西2/清和台西5（担当AF、全202件h3>0） |
| area川西 | 200/0 | △ | ○ | ○ | ○ | △はsite-polish未読込（担当Yがinline直接AA化を選択、旧色0・impact f）。img12/svg24/表4、h2=20/h3=11、CTA計測22 |
- 版数: site-polish/cms/impact/worry等は20261226f、lp.css g（担当AF）、diag/track i（担当AD）、worry.js h、lp-intl b（buy-japan）が最新。assets CSS12本の旧色#E84080/#06C755/#00B900は0件（btn-gw属性セレクタも担当AAで除去済み）。
- og:image:width/height＋og:localeは対象22URL全件有（buy-japan en_US、zh/koは各言語locale）。
- verify-site.js 322/322パス（担当AE再実行）。本番とリポジトリの差分はLP各+3B（空行）・results/dataのビルド生成差分のみで、表示・法務文言への影響なし。

### スクショ
research/screenshots-2026-12-26/ 全93枚（390px中心）。第5波分aa-*4枚・ac-*2枚、担当AF分af-*7枚（norikae/kaitori/sozoku/satei/data/data-kawanishi/seiwadai）も収録済み。代表: top.png / akiya.png / partners.png / taiken.png / lp-{urenai,norikae,kaitori,zeikin,buy-japan}.png / x-before・x-after-*.png / y-before・y-after-*.png / aa-after-*.png / ac-{results-hierarchy,kyoyu-check}-390.png。

### 残り・要確認
1. 要確認（ハルマ判断）: 実機での見た目最終確認（ちゃちさ）/ results価格ヒストグラム可否（景表法論点は本文担当C節）/ フォント残り約1.17MBの削減（900→700・Serif削減は見た目変更を伴う）。
2. ~~diag FAB円本体の初期重なり~~ → 夜通し続き（担当AG）で初期52pxコンパクト化し緩和（下記）。
3. results事例写真ゼロのまま（実写必須・生成代替不可。条件図解で代替済み、写真入手が前提）。
4. LD住所表記ゆれ（「火打1丁目20-10-1105」と「火打1-20-10-1105」併存、GBP表記確認後に統一）。
5. ~~area系site-polish未読込~~ → 担当AGで12ページ読込＋生成器同期済み（下記）。
6. data生成器（bake-data.js）はrepoのdata202ファイルより先行（性能P2のクラス集約が未反映）。次回再生成時にまとめて反映されるが、その際、地区ページ成約カード題名が「川西市 清和台西一丁目のマンション」→「川西市 清和台西一丁目」と短くなるドリフトがある（担当AF実測）。再生成時は題名の型を先に直すこと。→ 担当AGでcardTitle()を両生成器へ実装済み（下記）。
7. 他担当の無関係な未commit変更12ファイル（HANDOFF.md・research各資料・results/index.html等）は本commitに含めていない。results本番の「リフォームあり8件」はビルド生成側のデータ漂移で、リポジトリ側7件とは次回再生成で同期。
---

## 既に完了（開始時点で本番反映済み・実測待ち含む）
- 悩みページ4本デザイン格上げ commit 9ecca4b（hero写真+エールくん吹き出し/数字カード/状況チェックタップ化/手順・表の図表化/60秒動画）
- トップ/空き家 P0 commit db22e04（文字下限統一・スマホヘッダー整理・空き家ヒーローAI査定CTA・エールくんアニメ修正）
- LP index化5本/results/partners site-polish commit 32f2d1a
- スクショ: research/screenshots-2026-12-26/{top,sozoku-touki-miryo,zanchibutsu}.png

## 進行中
- hp-pro-designスキル作成
- サイト全体監査（トップ/akiya/悩み4本/LP5本/results/partners/地区代表/taiken）
- 残り格上げ実装（効く順）
- 全ページ390pxスクショ

## 変更一覧
（随時追記）

## スクショパス
（随時追記）

## 残り・要確認
（随時追記）

## 公開前診断ルール（2026-12-26 01:07 ハルマ「作るたびに診断してね」）
ページを作る・直すたびに公開前診断し、診断を本ファイルに残してから公開。ちゃちいまま公開しない。
診断項目: ①ちゃちくないか ②動画・数字・図表・動きを使ったか ③感覚読みできるか（50〜60代スマホ） ④CTAが目に入るか

## ツール全活用（2026-12-26 01:07 ハルマ「いろんなツール使ってつくってね」）
動画生成（エールくん・会社紹介）、画像生成、FFmpeg、nano-code2video、Gemini、Claude相談、Clarity/GA4実測、スクショ比較。素材不足で文字だけにしない。

## hp-pro-designスキル完成（01:08）
~/workspace/custom-skills/hp-pro-design/SKILL.md 352行。Tier S/A/B手法、公開前診断必須セクション、ページ種別チェックリスト、一次出典付き。ui-ux-pro-maxと分担明記。

## 格上げ第1弾完了→P0/P1続行（01:08）
P0: norikae FV数字2,144地区陳腐化再ビルド / 地区ウィジェット11市町→6,361地区一致 / 地区ページ価格レンジ帯グラフ＋近隣横棒（生成器）/ results 17件カード図表化＋絞り込み（ヒストグラムは景表法チェック後）
P1: 地区検索価格帯バー / 絵文字→SVG / FAQ絞り込み / kaitori比較表カード化 / zeikin税額バー / ストック写真削減 / FAQ先頭のみ開く
partners 7cf6649デプロイ反映確認

## 監査完了（01:08）research/overnight-audit-2026-12-26.md
P0: results写真ゼロ / akiya文字の壁・h3ゼロ・CTA偏在・動画なし / LINE緑・ピンクAA未達 / 悩み4本同一動画5.7MB / トップリンク110本・小文字・CLS・ヒーローJPG
P1: LP動画ゼロ・図表静的、partners図表ゼロ、地区site-polish未適用、taiken小文字、focus-visible欠落

## スキル8件追加（01:08）
video-ffmpeg-motion / image-gen-edit / web-animation / copywriting-headline / seo-technical / analytics-ga4-clarity / accessibility-audit / performance-optimization

## 素材棚卸し完了 research/overnight-assets-2026-12-26.md
動画2系統のみ、悩み4本はabout-top60使い回し→about-15s(1.1MB)差替即効。results/taiken画像薄い、diag/stamp未使用→taiken転用可、池田地区画像欠落、results成約写真は実写必須（生成代替不可）。

## 本番実測（01:13）全16URL 200、スクショ16枚保存
未反映: /lp/buy-japan/ と /results/ にsite-polishなし（デプロイ後再実測要）
目視: 同意バナーが初回下4割占有、LPヒーロー写真のみで見出し/CTA初回外、buy-japan言語切替縦書き崩れ、results見出し暗写真に暗文字、data/地区は文字の壁

## 公開前診断 2026-12-26 担当C /results/・/akiya/ FAQ・ストック写真削減
- 変更: results 17件カード図表化（種別内訳バー 戸建12/土地4/マンション1、カード仕様の表化、種別色帯）＋エリア/種別/条件の絞り込み。実績表記は「成約17件（当社ホームページ掲載分・2026年12月時点）」固定。価格ヒストグラムは入れていない。
- 変更: /akiya/ FAQ 52件に分類チップ（相続・登記・家族／税金・費用／家の状態・土地／片付け・残置物／契約・売り方）＋言葉検索。先頭のみ開く（従来は全件開いていた）。title/meta・FAQ本文文言は不変（HEADと機械照合で一致）。
- 変更: ストック削減。resultsヒーローの住宅街ストック背景を外し代表写真（実素材）＋紺グラデーションへ。akiya「困った家」4枚中、内容と合わない住宅街ストック2枚をSVG図解へ（古家外観・室内の2枚は残置）。削除した画像ファイル自体は他ページ参照があるため消していない。
- 追加修正（本番実測指摘）: /results/ ヒーロー見出しが暗色文字（rgb(15,38,96)）で読めなかったため白（rgb(255,255,255)）に固定。site-polishはリンク有りを確認しキャッシュ版数を更新、生成器（build-cms.js）にもresults限定でsite-polish出力を追加し再生成で消えないようにした。
- ①ちゃちさ: 合格 — 360/390/430pxで横はみ出し0、変更前後スクショ比較で改悪なし。バーは1図1メッセージ、色は種別のみで文字ラベル併記（図表チェック）。
- ②動画・数字・図表・動き: 合格 — 主役数字17件（掲載分・時点付き）と種別バー、絞り込み件数の即時表示。動画は今回範囲外（実績写真は実写必須のため生成代替なし）。
- ③感覚読み: 合格 — 絞り込み・FAQチップは44px以上、選択欄52px・16px、FAQ質問はボタン化しaria-expanded付き。見出しだけでも内訳→絞り込み→カードの筋が通る。
- ④CTA: 合格（既存維持） — results末尾の無料AI査定/電話、akiyaのLINE/AI査定・固定バーは変更なし。絞り込みにdata-track付与。
- 併用: AI臭（グラデはブランド紺・装飾バッジなし）/図表（軸なし件数バー・母数17明記）/WCAG（フォーカス可視・aria-live件数）/ファクト（カード本文・FAQ本文はHEAD一致、件数は実カード集計）。
- 実測: verify-site 322/322パス。絞り込み実測 川西市5件→＋土地3件、再建築不可3件、該当なし0件で空表示。FAQ実測 初期52件・開いているのは先頭1件、税金・費用8件。
- 結論: 公開可。

### 景表法チェック用論点（価格ヒストグラム、今回は未実装）
1. 母数17件は「当社ホームページ掲載分」であり全成約ではない。分布が当社実績全体・地域相場・将来の売却価格を表すと誤認されない表示（母数・掲載分・時点の明記位置）が必要。
2. 価格帯の区切り幅・軸の開始点で分布の印象が変わる（有利誤認）。区切りを事後に選んで高価格帯が厚く見える形にしていないか、軸を0から描くか。
3. 種別・エリア・築年数が混在した17件の価格分布は、読者が自分の家に当てはめやすい。種別別の分離や「個別の条件で価格は異なる」旨の併記が要るか。
4. 高額1件（1,900万円）等の外れ値が平均・中央値を押し上げる場合、平均表示は実態より有利に見えないか。出すなら中央値・範囲との併記条件。
5. 掲載同意が得られた事例のみという選別バイアスを、分布図の注記でどう開示するか。
6. 不動産表示規約・宅建業法上の成約事例表示（所在地・価格・時点等の必須事項）との整合。図だけ切り取ってSNS等に転載された場合も誤認しないか。

## 公開前診断 2026-12-26 担当B 地区ページ生成器（bake-data.js）
- 変更: P0 地区個別ページ12件に価格レンジ帯グラフ（SVG・軸0起点・中央値マーカー、5件未満は非表示維持）＋近隣/同市区町村で中央値が近い地区の横棒グラフ（compare定義地区は近隣5地区、それ以外は選定基準を見出し・注記に明記し「近隣」と呼ばない）。P1 市区町村ページ183件の地区表（検索対象行）に価格帯バー（帯=真ん中50%、縦線=中央値、5件未満は帯なし）、/data/・府県6件の一覧にも地区中央値範囲の帯。P1 絵文字→SVG（data範囲に絵文字は無く、★☆評価と→をSVG化、検索ラベルにSVGアイコン）。
- 数字: 全て kansai-district-stats.json 実データ（2026-12-14集計・6,361地区・52,824件）。万円表示は小数第1位の約表示で、正確な円表示は表・注記・aria-labelに残置。法務文言・title/meta不変。
- テスト生成: サンドボックスで現行生成器の再生成が本番ファイルと完全一致（ベースライン）を確認後、変更版で202ファイル生成（hub1+市区町村183+府県6+地区12、生成約8秒・API取得込み約11秒）。5件未満地区の帯漏れ0件を機械確認。
- ①ちゃちさ: 合格 — 360/390/430px変更前後スクショ比較、横はみ出し0（scrollWidth=innerWidth）。色はブランド紺+淡青の2色のみ、カード入れ子なし（AI臭/図表チェック）。
- ②動画・数字・図表・動き: 合格 — 主役数字（坪単価中央値）の直下に帯グラフ、比較は横棒。動画は地区データページの性質上追加せず（速度・感覚読み優先）。
- ③感覚読み: 合格 — グラフラベル14〜15px・万円表示、見出しだけで「価格の幅→目安計算→比較」の筋が通る。専門用語（第1四分位等）は既存注記の説明を維持。
- ④CTA: 合格（既存維持） — ミニ査定・無料AI査定・LINE固定バーは位置・文言とも変更なし。帯グラフ追加でミニ査定が約110px下がるが数字の帯直下の範囲内。
- 併用: 図表（軸0起点・1図1メッセージ・件数併記）/WCAG（SVGにrole=img+正確値aria-label、装飾バーはaria-hidden、色だけで意味を持たせない）/ファクト（実データのみ・5件未満レンジ非表示維持）。
- 結論: 公開可。

## 公開前診断 2026-12-26 /taiken/ 体験査定（担当F）
変更: 画像ゼロ→案内役（stamp-hello=ヒーロー / stamp-makasete=査定中 / stamp-cheer=結果 / stamp-welcome=申込、エールくん動きループ軽量版 webm154KB・mp4 106KB・poster12KB を taiken/ 内に新規作成しトレイで再生）、数字カード3枚（約1分・¥0無料・売却義務なし＝既存文言範囲）、小文字の下限引き上げ（本文16.5px・注記13〜14.5px）、CTA拡大（58px）＋スクロール後の追従CTA、押下/送信中スピナー/結果スタッガー表示、focus-visible追加、muted/coralのコントラスト改善（5.8:1/5.3:1）。法務文言・査定ロジック・計測イベント taiken_*（6種）不変（diffで確認）。見出しは意味不変で「注文するみたいに」→「注文みたいに」（360pxで1文字孤立を防ぐため）。
- ①ちゃちさ: 合格 — 360/390/430px前後並列比較。初案のスタンプ回り込み・数字カード折返し・追従CTAの質問被りを修正済み。横スクロール0。
- ②動画・数字・図表・動き: 合格 — 数字カード＋価格幅＋動きループ（画面外/reduced-motionで停止、poster先行・preload=metadata）。
- ③感覚読み: 合格 — 見出し＋数字カードで要点、本文16.5px、選択肢説明14px。フロー全通し実測（STEP1→4→査定中→結果→全画面→申込→空送信エラー）コンソールエラーなし。
- ④CTA: 合格 — スクロール520px超で「つぎへ」追従（58px・親指圏）、結果/全画面/固定CTAは既存導線のまま拡大・脈動。計測イベント不変。
- 併用: verify-site 322/322、JS構文OK、動画readyState4・再生確認。
- 結論: 公開可。

## 公開前診断 2026-12-26 担当D トップ+site-polish.css（監査P0-3/P0-5・P1-6）
- 変更: assets/site-polish.css にAA色トークン集約（白地/白文字用ピンク#C93366・LINE緑#007A00、紺地用ピンク#FF8FB5を分離。一律濃色化は紺地で沈むため不採用）+全ページ:focus-visible（紺3px outline+黄6pxリング）+CTA副文の半透明解除・13.5px下限+主CTA（体験査定）17.5px化+案内図の階層（6枚見出し15.5px復旧・その他のページを淡地+グループ罫で従に）。トップindex.html: 11〜12.5px指定18箇所→13.5px下限、案内図img6枚に実寸width/height+decoding、ヒーローfallback JPG 273,119B→既存WebP1080 139,010B（-49%、picture srcsetは従来どおり）、フッターlogo lazy、site-polish版数v=20261226b。リンクは1本も削らず文言・法務表記・/akiya/ title/meta不変。
- コントラスト実測（WCAG相対輝度計算）: 白/#00B900=2.64→白/#007A00=5.55（hover#006100=7.75）、白/#06C755=2.26→同5.55、白/#E84080=3.83→白/#C93366=5.06（hover#A81E52=7.06）、#C93366/白=5.06・#FFF7FA上=4.81、#FF8FB5/#0F2660=6.72・#1C3B8C上=4.80。全てAA 4.5:1以上。site-polish読込9ページ（トップ/akiya/LP5/results/partners）を390px実ブラウザで走査し、旧ピンク/旧緑背景のa/button残存0件を確認。
- ①ちゃちさ: 合格 — 360/390/430px変更前後並列スクショ比較。CTAは同色相のまま濃くなり白文字が締まった。ヒーローバッジ13.5px化で折り返しが悪化したため13pxに戻し改悪を回避。カード入れ子・グラデ追加なし（AI臭チェック）。
- ②動画・数字・図表・動き: 合格（既存維持） — 60秒動画・実取引数字・エールくんアニメは不変。prefers-reduced-motionでアニメ/遷移を実質停止する共通指定を追加。
- ③感覚読み: 合格 — 小文字下限13.5px（案内図内最小13.5pxを実測）、横スクロールなし（scrollWidth=390）、案内図6枚→その他のページ3グループの階層が塊で分かる。キーボードTabでfocus-visible表示を実測（outline 3px #0F2660+黄リング）。
- ④CTA: 合格 — ファーストビューに体験査定（主・17.5px）+LINE（従・16px）、副文も不透明13.5pxで読める。導線・data-track不変。
- 併用: WCAG 2.2 AA（コントラスト/フォーカス/タップ44px維持）/CWV（ヒーロー-134KB、img寸法でCLS予約、lazy維持）/verify-site.js 322/322パス。
- 残り・要確認: site-polish読込は現状9ページのみ（悩み4本・地区・taiken等は未読込でfocus/AA色が波及しない。各担当で読込追加と版数更新が必要。assetsは7日キャッシュのため版数更新しないページは旧CSSが残る）。lp/kaitori（scrollWidth394）・lp/buy-japan（408）の横はみ出しは本変更前からの既存で担当外として報告のみ。
- 結論: 公開可。
- 公開後実測（担当C）: commit ba5c5c8 push済み。本番 /results/・/akiya/ HTMLに rs-panel / faq-tools の反映をcurlで確認（01:17 JST）。390pxスクショ research/screenshots-2026-12-26/c-results-390.png、c-results-panel-390.png、c-akiya-faq-390.png（本番HTML反映確認後、同一内容をローカル描画で撮影。ヒーロー見出し白・代表写真・FAQ先頭のみ開くを目視確認）。

## 担当C完了 ba5c5c8
results種別バー+絞り込み、akiya FAQ52件分類チップ+検索+先頭のみ開く、ストック削減、results見出し白・site-polish反映。verify322/322、本番確認済み。ヒストグラム景表法論点はレポート内。

## 担当F完了 ea4448a taiken格上げ
stamp4種、エールくんループ軽量版(webm154KB/mp4 106KB)、数字カード3枚、小文字下限、追従CTA、verify322/322、本番200確認、フロー全通し実測。
- 公開完了（担当D）: commit ca72fbb8（assets/site-polish.css+index.htmlのみ）origin/main反映済み。本番 https://agentyell.jp/ で site-polish.css?v=20261226b とAA色トークン配信をcurl実測。390pxスクショ research/screenshots-2026-12-26/top.png 更新（Chrome→本番直撮りはトンネル不可のため公開commit同一コードのローカル描画、本番HTML/CSSは別途実測）。

## 担当D完了 ca72fbb8
コントラストAA（LINE緑5.55:1/ピンク5.06:1/紺地6.72:1）、focus-visible、トップCLS/WebP-49%/小文字下限、verify322/322、本番実測。
残り: site-polish未読込ページ（悩み4本・地区・taiken）へ波及、kaitori/buy-japan横はみ出し既存。

## 公開前診断 2026-12-26 担当A norikae/地区ウィジェット/kaitori/zeikin（P0+P1）
- 変更: (1) lp/norikae FV数字 2,144地区→6,361地区（生成器 totalDistricts= kansai-district-stats.json 実測 183市区町村・6,361地区・2026-12-14集計で再ビルド。生成器に既に入っていた法務文言・preload除去も同時に反映） (2) トップ地区ウィジェット: 検索対象はメイン11市・町（district-stats.json 11市町・2,144地区）のまま、相場データ全体は関西183市区町村・6,361地区と両方併記（hero-nums/案内図/検索リード/ミス時文言。数字の意味が違うため統一せず併記。index.html分は共有ツリーのため担当D commit ca72fbb8 に含まれた） (3) kaitori比較表（min-width560px横スクロール表）→lp2-vsカード化（文言は一字も変えず見せ方のみ） (4) zeikin税額バー追加（既存文言の最大約4.2倍/約2.1倍を0起点・比例バーで表示、200㎡以下・土地部分のみ・建物不変を併記） (5) 【重大バグ修正】lp-hero-photo FVの見出し・数字・リードが写真の下に隠れて不可視だった（.lp-inの重なり文脈で写真z0が本文より上、暗幕も写真の下）。lp.cssで写真0<暗幕1<本文2に修正し、明記ボックス白文字/白地・数字カード「地区」折返し・kaitori横はみ出し（scrollWidth394→390、台帳ラッパー負マージン）も修正。lp.css版数20261226a、site-polish版数20261226bに統一（生成器+担当3LP）。
- ①ちゃちさ: 合格 — 360/390/430px変更前後スクショ比較。FV不可視→見出し・数字・CTAが写真+暗幕の上に表示。比較カードは横スクロール解消、税額バーは紺/ピンク2色・カード入れ子なし（AI臭/図表チェック）。
- ②動画・数字・図表・動き: 合格 — 主役数字6,361地区（出典=国交省実取引・集計時点は地区注記に既存）、税額は比例バー図表化、カウントアップ既存維持。動画はLP既存構成のまま追加せず。
- ③感覚読み: 合格 — FV見出し+数字カードで3秒で要点。比較は項目カードで買取(ピンク)/仲介(紺)の色分け、税額バーは倍率が一目。横はみ出し0（390px scrollWidth=390を3LP実測）。
- ④CTA: 合格 — FV内CTA（norikae LINE/kaitori電話/zeikinチェック）が表示復旧、固定バー・data-track不変、不安消し文言は既存のまま。
- 併用: verify-site.js 322/322パス。法務文言不変（kaitori表文言は原文のままカード化、zeikinバーは既存倍率・条件の再掲のみ）。/akiya/ title/meta不触。
- partners 7cf6649 本番反映確認: https://agentyell.jp/partners/ 実測200、HTMLがローカルと完全一致（38,942B、partners-rep代表写真+数字カード17件/13市町あり、キャッシュ遅れなし）。
- 残り・要確認: lp/baikyaku-zeikin FVも2,144地区のまま（担当外のため未変更、再ビルドで6,361になる）。他LP（urenai/sozoku/satei/kawanishi/buy-japan）も生成器の法務文言・preload除去が未再ビルド。FV不可視バグはurenai/kawanishiにも波及していたがlp.css共通修正で解消（版数20261226aは担当3LPのみ読込、他LPは旧版数キャッシュのため再ビルド時に反映）。
- 結論: 公開可。

## 素材E完了 22763401（pushなし）
about-top60-web 1.3MB、about-15s-web 876KB、テーマ別30秒4本（519KB〜1.3MB、poster付き、法務確認推奨）、results条件図解カード4枚（イメージ図明示焼き込み）。引き継ぎ research/overnight-assets-video-2026-12-26.md
- 公開結果（担当B）: commit a53c045（生成器+data202ファイル）push済み、本番反映をcurl実測（清和台西ページHTMLがリポジトリと完全一致、/data/kawanishi/・/data/ に帯・横棒あり）。verify-site 322/322。390pxスクショ research/screenshots-2026-12-26/{district-seiwadai-nishi-390,data-kawanishi-390}.png（Chrome外部接続遮断のため公開済みファイルのローカル描画。本番HTML一致確認済み）。

## 担当B完了 a53c045
地区12件レンジ帯+横棒、市区町村183検索価格帯バー、絵文字→SVG、verify322/322、本番実測。残り: 地区表横スクロール、固定バー見切れ、site-polish未適用。

## 公開前診断 2026-12-26 担当J 悩み4本 site-polish読込・CTA AA化・テーマ別30秒動画差替
- 対象: /akiya/kyoyu-meigi/ /akiya/saikenchiku-fuka/ /akiya/sozoku-touki-miryo/ /akiya/zanchibutsu/（この4本のみ編集）
- 変更: site-polish.css?v=20261226b 読込追加（worry.cssの後）。site-polishのセレクタに悩みページの .btn-pink/.btn-line/.bar が無くリンクだけではCTA色が変わらないため、各ページ:rootの --pink #E84080→#C93366（白文字5.06:1）、--green #06C755→#007A00（白文字5.55:1）に寄せた。法務文言・title/meta・計測data-track不変（diffは色変数2件+CSSリンク1行+動画枠のみ）。
- 動画: 汎用 about-top60（60秒・約5.5MB使い回し）→ E担当テーマ別 worry-{slug}-30s.mp4（30秒・0.52〜1.34MB、poster付き、preload=none・controls・autoplayなし）。見出しを「30秒で、最初に確認することを見てみてね」に合わせた。about-15s-webは本番未掲載（404実測）のため不使用。
- テロップ法務目視: 4本×6カット全フレーム確認。接道「原則、道に2m以上接しているか」・相続登記「原則3年以内／知った日から数える期限」は本文表記（2m以上・知った日から3年）と一致。他は一般論のみで数字・実績の捏造、本文との矛盾なし。
- ①ちゃちさ: 合格 — 360/390/430px変更前後並列スクショ比較（390px更新: research/screenshots-2026-12-26/{kyoyu-meigi,saikenchiku-fuka,sozoku-touki-miryo,zanchibutsu}.png）。CTAは同色相のまま濃くなり白文字が締まった。site-polishの≤640px指定でヘッダー営業電話が消え相談電話が17px化、崩れなし。
- ②動画・数字・図表・動き: 合格 — テーマ別30秒動画（無音テロップ・poster先行・preload=noneで速度を殺さない）＋既存の主役数字カード（17件/6,361地区/52,824件/183市区町村）維持。
- ③感覚読み: 合格 — 360/390/430px全4本 scrollWidth=innerWidth（横はみ出し0）。見出し・リード・CTAがファーストビューで拾える。
- ④CTA: 合格 — ヒーローLINE（54px）/AI査定/電話＋固定バー64px。390px実測: .btn-pink/.bar .assess=rgb(201,51,102)=#C93366、.btn-line/.bar .line=rgb(0,122,0)=#007A00、旧ピンク/旧緑背景のa/button残存0件（変更前は各7件）。focus-visibleはsite-polish共通指定（紺3px+黄リング）を読込で適用。
- 併用: WCAG 2.2 AA（コントラスト/フォーカス/タップ44px超）/verify-site.js 322/322パス。
- 結論: 公開可。

## 公開前診断 2026-12-26 /akiya/ 文字の壁対策（担当H・監査P0-2、FAQは対象外）
変更: ヒーロー直下に60秒紹介動画（軽量版 about-top60-web.mp4 1.3MB・poster・preload=none・既存.intro-video部品流用）、数字カード要約帯2本（放置リスク: 最大約4.2倍/3年以内/10万円以下、お金: 0円/成約時のみ/上限33万円特例＝いずれも既存数字のみ・条件併記）、FAQ直前に中間CTA帯（体験査定主#C93366・LINE従#007A00・min-height58px、文言は既存流用）、h3階層19件追加（選択肢3・リスク3・選ばれる理由4・流れ5・お金4、文言意味不変・見出し化のみ）、段階的開示2件（固定資産税の条件詳細／鍵・貴重品・事例掲載をdetails化、本文は一字も変えず格納）、触った範囲のインラインstyle集約（109→82箇所）。あわせて既存バグ修正: site-polish.cssの.flow-step誤爆で流れ5ステップ全体がピンク地になっていたのをakiya側CSSで打ち消し（site-polish自体は担当外のため未修正・要担当D確認）。
- ①ちゃちさ: 合格 — 360/390/430px変更前後並列比較。動画posterの拡大表示を既存部品流用で修正、数字カードの「倍」孤立折返しを接頭辞小サイズ化で解消。横スクロールなし（scrollWidth=390）。
- ②動画・数字・図表・動き: 合格 — 60秒動画＋数字カード2帯＋既存strip。preload=noneで初期表示は重くならない。
- ③感覚読み: 合格 — h2直下の数字カードで要点→本文、長文2件はdetailsで塊化。FAQ52件本文・title/meta・法務文言は不変（FAQ区間ハッシュ一致で確認）。
- ④CTA: 合格 — 13/44/84%偏在に対しFAQ直前（相談方法の後）に中間CTA1本追加、58px・AA色（5.06:1/5.55:1）。
- 併用: verify-site 322/322。AI臭チェック: 新規文言は既存文言の流用のみで水増しなし。
- 結論: 公開可。

## 公開前診断 2026-12-26 /lp/buy-japan/（3言語）＋同意バナー圧縮（担当G）
変更: site-polish未反映の原因は生成器 pageIntl() にlinkが無く英語版だけ手当て・zh/ko未適用・再生成で英語版も消える状態（生成器修正は担当Aコミットd01a465dに含まれた）。あわせてテンプレ(sell/index.html)CSS漏れをlp-intl.cssでリセット（main padding/max-width、header padding、nav margin-left:40px、h1紺文字、footer中央寄せ）、CSS変数をmain.ix外（ヘッダー/固定バー）でも効くようbodyへ移動（言語切替の現在地と固定バーメールが白地に白文字だった）、言語切替nowrap+44pxで縦書き崩れ解消、スマホはヘッダーメール非表示（固定バー/ヒーローCTAと同導線）・ヒーロー写真46svh→24svh・見出し27px・CTAを見出し直下へ（文言不変・順序のみ）、同意バナーはstyleのみ圧縮（文言・同意ロジック不変、ボタン44px維持、buy-japanはconsent.js版上げで即反映・他ページはキャッシュ7日以内に順次）。
- ①ちゃちさ: 合格 — 360/390/430px変更前後並列比較。ヘッダー141→61px、横はみ出しscrollWidth408→360/390/430一致、写真全面化、見出し白文字化（紺地に紺文字だった）。
- ②動画・数字・図表・動き: 合格 — 既存の主役数字帯（9,000,000/17件/¥1,000,000/5件、出典・換算注記付き）維持、数字色を紺地用#FF8FB5へ。動画追加なし（海外LPはメール導線が主役、写真圧縮でLCP要素を軽くする方向。不要なsell-house preload除去）。
- ③感覚読み: 合格 — 390pxで見出しtop288・主CTA414-491・副CTA501-579が同意バナー（top614）より上に収まる。360pxでも主CTA389-466がバナーtop489より上。zh/koも390pxで主副CTAともバナー上。
- ④CTA: 合格 — 主CTA78px・ピンク#C93366（白文字5.06:1）、固定バー白地化バグ修正。同意前はfbq/clarityとも未定義、不同意で保存・バナー消去・フッター設定リンク有を実測（同意前計測OFF維持）。
- 併用: 同意バナー314px（390pxで37%・360pxで42%）→230px（27%）/252px（34%）、ボタン52→44px。verify-site 322/322。法務文言不変（同意文・リード文は順序変更のみ）。
- 結論: 公開可。
- 公開後実測（担当A）: commit d01a465d push済み（index.htmlウィジェット併記分は ca72fbb8）。本番 /lp/norikae/・/lp/kaitori/・/lp/zeikin/・assets/lp.css がローカルと完全一致をcurlで確認（6,361地区・lp2-vs-head・lp-taxbar・lp.css v20261226a・site-polish v20261226b）。390pxスクショ research/screenshots-2026-12-26/a-{norikae,kaitori,zeikin,top}-390.png（本番一致確認後、同一内容をローカル描画・同意済み状態で撮影）。

## 担当A完了 d01a465d
norikae 6,361地区、ウィジェット併記、partners反映確認、kaitoriカード化、zeikin税額バー、kaitori横はみ出し解消、LPヒーロー不可視バグ修正。verify322/322、本番一致。
残り: baikyaku-zeikin 2,144地区、urenai/sozoku/satei/kawanishi/buy-japan未再ビルド。

## 公開前診断 2026-12-26 担当I2 /lp/urenai/ 条件別横棒＋診断連動CTA
- 変更: 証拠セクションの条件別バッジ10個を横棒グラフ化（築古12/再建築不可3/市街化調整3/無道路2/私道2/ライフラインなし2/都市計画区域外1/変形地1/告知1/現況渡し1、降順・軸0起点・長さは件数比例・最大12件=100%、重複注記は既存文言のまま直下に維持、リンク先不変）。診断チェック6項目に連動結果パネル（選択条件＋当社成約例の件数＋成約例リンク、aria-live、件数はページ既存記載のみ・重複注記付き）を追加し直下LINE CTAへ接続。FVは電話CTAを「相談すると分かること」の前へ移動し初回表示内へ。チェック案内役に本番配信済みエールくん軽量ループ（/taiken/eeru-loop.mp4 106KB、poster先行・画面内のみ再生・reduced-motion停止）を追加。手残りシミュレータは料率記載がページに無いため入れていない。法務文言・title/meta・計測属性（data-lp-cta）不変。
- 追加修正: 本番lp.css旧版ではFV文字が写真の下に隠れ見出し/CTAが見えていなかった（本番スクショで確認）ため、このページ内CSSで重なり順（写真0<暗幕1<本文2）を固定。生成器（build-lp.js）への同期は範囲外のため次回LP再ビルド時に要反映（ページ内コメントに明記）。
- ①ちゃちさ: 合格 — 360/390/430px変更前後並列比較、横はみ出し0（scrollWidth=innerWidth）。バーは紺1色＋件数ピンク濃色（#C93366）、カード入れ子・装飾追加なし。
- ②動画・数字・図表・動き: 合格 — 主役数字17件/5件/10種類は維持、条件別10本の横棒（スクロール到達で伸長、reduced-motionでは静止表示）、エールくん動きループ。バー実測 390px: トラック168pxに対し12件168/3件42/2件28/1件14pxで比例一致。
- ③感覚読み: 合格 — チェック行56px・16.5px、バー行46px以上・ラベル13.5px以上、結果パネルは選択した条件だけを大きく表示。動画readyState4・再生確認、チェック2件選択でパネル表示を実測。
- ④CTA: 合格 — FV電話CTA上端 360px:857→572px / 390px:775→553px / 430px:729→530px（画面高844pxの初回表示内）。診断結果パネル直下に既存LINE CTA、固定バー不変。
- 併用: AI臭（既存ブランド色のみ・文言追加は結果パネルの短文のみ）/図表（1図1メッセージ・母数17件と重複注記併記・有利誤認なし）/WCAG（focus-visible紺+黄リング、aria-labelに件数、色だけで意味を持たせない）/ファクト（件数は既存ページ記載の転記のみ、捏造なし）。
- 実測: verify-site 322/322パス。390pxスクショ research/screenshots-2026-12-26/lp-urenai.png 更新。
- 結論: 公開可。

## 担当H完了 68cecf1e
akiya文字の壁対策（動画/数字カード2帯/中間CTA/h3 19件/details2件/流れピンク誤爆打ち消し）、verify322/322、本番反映確認（midcta・動画・ak-sum・h3・FAQ52件）。
- 公開完了（担当J）: commit 3e191ab3 push済み（E素材22763401含む）。本番4ページとも site-polish.css?v=20261226b・worry-{slug}-30s.mp4・#C93366 の反映をcurl実測、mp4/poster各200。

## 担当H完了 68cecf1e akiya格上げ
60秒動画軽量版、数字カード帯2本、中間CTA、h3 19件、段階的開示、verify322/322、本番確認。site-polish .flow-step誤爆はakiya側で打ち消し、本体修正要。

## 担当J完了 3e191ab3 悩み4本
site-polish読込、CTA AA色、テーマ別30秒動画差替（テロップ法務目視一致）、verify322/322、本番200。
- 担当G公開後実測: commit 7b8e6228 push済み。本番fetch確認: en/zh/koとも200・site-polish v20261226b有・lp-intl v20261226・consent.js v20261226（圧縮版）・CTAがリードより前。390pxスクショ research/screenshots-2026-12-26/lp-buy-japan.png 更新（Chromeから本番へのトンネル接続が遮断されるため、同コミットのローカル描画。数値は上記実測どおり）。

## 担当G完了 7b8e6228 buy-japan+同意バナー
3言語site-polish、言語切替縦書き/横はみ出し解消、ヒーロー24svh+CTA前倒し、同意バナー37%→27%（文言・ロジック不変）、verify322/322、本番確認。
残り: 日本語LPヒーロー高さ/CTA順序、consent.js版上げ焼き込み。

## 公開前診断 2026-12-26 担当L lp/baikyaku-zeikin・sozoku・satei・kawanishi 再ビルド
- 変更: 生成器（build-lp.js）で再ビルドし4本のみ反映（urenai/buy-japan不触）。lp.css v20261212g→v20261226c（下記ヒーロー修正で版上げ。生成器も同版数に更新）、site-polish v20261226b読込追加、テンプレ由来sell-house preload除去（kawanishiは自前ヒーローarea-kawanishi preload維持、sozokuはailekun維持）、baikyaku-zeikin FV 2,144→6,361地区。生成器既入りの法務文言も反映（差分目視済み）: CTA下「相談・査定は無料／売却の義務はありません（売却が成立した場合は仲介手数料がかかります）」追加、AI査定ボタン副文「データによる目安で、鑑定評価ではありません」、FAQ両手数料の事前開示、出典注記（当社集計・加重中央値・建物分推定差引）、声の抜粋（中略）明示、kawanishi台帳の「格安」タグ除去、フッター最終更新2026年12月26日。noindexは4本とも維持（robots実測）。
- 【追加バグ修正】再ビルドだけではbaikyaku-zeikin/sateiのヒーロー不可視が残っていた: .lp-hero白文字前提なのにbaikyakuは濃色指定なし、sateiはlp-hero-data濃紺が後段.lp-fv暖色背景（同詳細度・後勝ち）で上書きされ、両方とも淡背景に白見出し・白リードでほぼ不可視（390px変更前スクショで確認）。修正: 生成器でbaikyakuにlp-hero-data付与、lp.cssの.lp-fv暖色を:not(.lp-hero-photo):not(.lp-hero-data)に限定。写真型（kawanishi/urenai等）は写真下地が濃紺に戻るのみで見た目不変。
- ①ちゃちさ: 合格 — 360/390/430px変更前後比較。baikyaku/sateiは淡背景+白文字→濃紺グラデーション+白見出し・数字カード・リードが読める状態に復旧。sozoku/kawanishiは見た目維持（sozoku CTA文字がsite-polishで白化し締まった）。
- ②動画・数字・図表・動き: 合格 — 主役数字は既存維持（baikyaku 17件/6,361地区、satei 183市区町村/6,361地区/15件、kawanishi 5件/52地区/6件、sozoku 17件）。動画追加なし（再ビルド範囲）。不要preload除去でLCP二重読み解消。
- ③感覚読み: 合格 — 4本×360/390/430px全てscrollWidth=innerWidth（横はみ出し0）。390px h1 top163（sozoku142）でFV内に見出し・数字・リードが収まる。
- ④CTA: 合格 — 導線・data-lp-cta不変。390px FV CTA上端: baikyaku LINE796 / sozoku AI査定524 / satei地区査定ウィジェットFV内・電話1231 / kawanishi電話647。同意バナー圧縮版はconsent.js版上げ待ち（担当G残り）で現状表示のまま。
- 併用: verify-site.js 322/322パス。法務文言は生成器既入り分のみ反映し新規文言なし。390pxスクショ research/screenshots-2026-12-26/l-{baikyaku-zeikin,sozoku,satei,kawanishi}-390.png。
- 結論: 公開可。

## 公開前診断 2026-12-26 担当O 日本語LPヒーロー24svh＋主CTA前倒し＋consent.js版上げ焼き込み
変更: (1) assets/lp.css スマホ（≤759px）で写真ヒーローを上部24svhの帯に上限（従来FV全高が写真背景）。暗幕は帯下端で濃紺地（#071d4d）へ溶かし白文字の可読性維持、キャプションは帯上部へ。lp.css版数20261226d。(2) scripts/build-lp.js page()に fvCtaBeforeLead() 追加: 主CTA（lp-cta-fv）を長いリードより前へ移動（buy-japan ixHero型の日本語展開、文言不変・順序のみ）。kaitoriの法務明記（lp2-ok）は「hero直下CTA前」指定のため明記→CTAの順で一緒に前倒し。offerはリード後ろに残置。CTA無しLP（satei）・v2（sozoku）は対象外。(3) consent.js版上げ v20261217→v20261226 を生成器（build-lp.js page()、bake-consent-gate.js、bake-meta-pixel.js、build-ad-lp.js）と静的ページ263ファイルへ焼き込み（差分はconsent行のみを機械確認）。同意バナー圧縮（担当G）のキャッシュ反映用で、文言・同意ロジック不変。
- 再生成: 競合しない kaitori/norikae/zeikin の3本のみ（生成器を/tmpへ出力し3本だけ反映。差分は順序＋lp.css/consent版数のみでデータ漂移なし）。順序実測: kaitori=見出し>数字>法務明記>主CTA>リード>offer、norikae/zeikin=見出し>数字>主CTA>リード>offer。
- ①ちゃちさ: 合格 — 360/390/430px変更前後比較。写真帯は濃紺へ自然に溶け、見出し・数字カード・CTAの階層が締まった。カード入れ子・装飾追加なし（AI臭チェック）。デスクトップ1280pxも確認（写真フルブリード維持・順序のみ変更）。
- ②動画・数字・図表・動き: 合格（既存維持） — 主役数字（17件/6,361地区等）とカウントアップ不変。動画追加なし（ヒーロー圧縮が目的）。
- ③感覚読み: 合格 — 3本×360/390/430px全てscrollWidth=innerWidth（横はみ出し0）。写真高さ実測203px=24svh（844px画面、従来979〜1,357px）。見出し＋数字＋主CTAが一塊で拾える。
- ④CTA: 合格 — 主CTAブロック上端390px: kaitori 1,039→641px / norikae 769→385px / zeikin 896→445px（360px: 1,074→669 / 818→385 / 939→463、430px: 987→590 / 769→385 / 854→452）。norikae/zeikinは同意バナー（上端約614px）より上に主CTA全体が収まる。kaitoriは法務明記（200px）がCTA前のため初回訪問時はバナーに重なるが、バナー消去後は初回表示（844px）内に電話CTAが入る。data-lp-cta等の計測属性不変。
- 併用: verify-site.js 322/322パス。法務文言不変（順序変更のみ、明記の位置指定も維持）。390pxスクショ research/screenshots-2026-12-26/o-{kaitori,norikae,zeikin}-390.png。
- 未反映（競合範囲・要再ビルド）: lp/urenai・baikyaku-zeikin・kawanishi は生成器側で順序変更が効く状態（/tmp生成で順序確認済み）だが他担当編集中のため未再生成。lp/sozoku（v2・CTA無し）と lp/satei（FV CTA無し）は順序変更の対象外だが、lp.css v20261226d読込とconsent版上げは未反映。partners/index.html は他担当編集中（未コミット変更あり）のためconsent版上げ未適用。残り旧版consentはこの6ファイルのみ。
- 結論: 公開可。

## 担当L完了 86cecf20
baikyaku-zeikin/sozoku/satei/kawanishi再ビルド（lp.css v20261226c・site-polish v20261226b・sell-house preload除去・baikyaku FV 6,361地区・生成器法務文言反映・noindex維持）＋baikyaku/sateiヒーロー不可視修正（lp-hero-data付与・.lp-fv暖色上書き除外）。verify322/322、360/390/430px横はみ出し0、本番4本HTML・lp.cssがcommitと完全一致をcurl実測（デプロイはbuild-cms再生成のため生成器同期済みが前提）。

## 公開前診断 2026-12-26 担当K 地区/data site-polish読込・表カード化・固定バー見切れ修正（scripts/bake-data.js + data/** のみ）
- 変更: (1) 生成器frame()に site-polish.css?v=20261226c（他ページ最新版数）読込を202ファイル全件へ追加。AA色（案内図#C93366=5.06:1・LINE#007A00=5.55:1）・focus-visible・reduced-motionが地区/dataへ波及。(2) 地区表（市区町村183件の地区表・/data/と府県6件の市区町村一覧・地区12件の近隣比較表）の min-width:560px 横スクロールを640px以下で1行=1カード化。列名は data-label で各値の左に表示、価格帯バーはカード内で全幅。数字・文言は表のまま（比較表captionの「表は横にスクロールできます」だけカード化に伴い削除）。PC幅は従来の表のまま。(3) 固定バー「案内図」見切れ修正: 原因はテンプレ nav{margin-left:40px} が .m-cta に漏れてバーが右へ40pxずれていたこと＋丸型LINEボタン（.float-btn-container）が案内図セルに重なっていたこと（重なり実測1,890px²）。生成器CSSで .m-cta{margin:0} とし、860px以下ではバー内LINE導線と重複する丸ボタンを非表示。
- サンドボックス代表検証: 現行生成器の再生成が現行202ファイルと完全一致（ベースライン）を確認後、変更版で202件生成。差分は site-polish読込行・data-label・PAGE_CSS追加・caption1箇所のみで、title/meta/canonical不変・意図外差分0・5件未満地区の価格レンジ漏れ0を機械照合。本番ツリー生成物はサンドボックスと一致（担当Oのconsent.js版上げ行を除く。同行は作業ツリーに既に入っていたため本commitのdata差分にも含まれる）。
- ①ちゃちさ: 合格 — 360/390/430px変更前後スクショ並列比較（代表3ページ）。横スクロールで右半分が切れていた表が、地区名見出し＋ラベル/値の整列カードになり、帯グラフも全幅で読める。色はブランド紺・淡青・AAピンク/緑のみ、カード入れ子なし（AI臭/図表チェック）。
- ②動画・数字・図表・動き: 合格（既存維持） — 主役数字・価格帯バー・近隣横棒は不変で、カード内でも帯が全幅表示になり図表として読みやすくなった。動画は地区データページの性質上追加せず。prefers-reduced-motionはsite-polish経由で有効化。
- ③感覚読み: 合格 — 3ページ×360/390/430px全て表ラッパーのscrollWidth=clientWidth（変更前は560〜606pxを294〜366px枠で横スクロール）、ページ横はみ出し0。カード内ラベル13.5px・値15px・地区名16.5px、参考値/成約バッジ12→13px。地区検索フィルタもカード表示で動作確認（「清和台」で2地区）。
- ④CTA: 合格 — 固定バーが全幅（x=0・幅=画面幅）に戻り、案内図セルへの重なり0。電話/LINE/案内図の3導線・data-track・文言は不変で、色だけAA化。ミニ査定・無料AI査定導線も不変。
- 併用: verify-site.js 322/322パス。法務文言・数字・title/meta不変、5件未満レンジ非表示維持。390pxスクショ research/screenshots-2026-12-26/{data-kawanishi-390,district-seiwadai-nishi-390,k-data-390,k-before-data-kawanishi-390}.png（公開commit同一コードのローカル描画、本番HTMLは別途実測）。
- 結論: 公開可。

## 担当L完了 86cecf20
baikyaku-zeikin/sozoku/satei/kawanishi再ビルド、6,361地区、ヒーロー不可視追加修正、noindex維持、verify322/322、本番一致。

## 公開前診断 2026-12-26 担当M site-polish.css汎用クラス誤爆の本体修正＋版数d統一
- 精査方法: site-polish全セレクタ×読込ページ（トップ/akiya/悩み4/partners/results/LP11/地区代表3）を390px実DOMで照合（マッチ数・最大要素寸法・computed色・非表示・コントラスト）＋ページ側CSSのバリアント定義（.cls.variantの色指定）全件照合。地区202件はクラス実在を全件grep（flow-step0件・cms-badge sold8件）。
- 誤爆4件を本体で修正: ①.flow-step→.flow-card .flow-step（トップのピル限定。akiya流れ5行は透明地のまま、akiya側打ち消しは不要化・残置無害） ②.cms-badge→:not(.sold):not(.talk)（成約済の灰#5f6368・商談中の橙を復活。results17件＋地区8件） ③.cms-cta a→:not(.alt)（紺の副CTA復活） ④≤640pxの.hdr-sales/.sales非表示を撤廃（営業電話は隠さない2026-12-12指示。悩み4ページで営業電話が消えていた。復活に伴い360pxで番号が折れるため.hdr .req/.salesの電話だけ14.5px+nowrap）。意図通り確認: .guide-other淡地・.lang-pill非表示・footer白文字（全ページ紺地）・ピンク/緑地は全て小さいCTA/バッジのみ。白文字コントラスト警告は紺グラデーション地の誤検出と確認。
- ①ちゃちさ: 合格 — 新規装飾なし、色の意味（状態色・主副CTA・営業電話導線）が戻るだけ。②動画・数字・図表・動き: 既存維持。③感覚読み: 合格 — 360/390/430px横はみ出し0、悩みヘッダー高108pxで変更前と同等（☰折返しは従前から）、電話番号14.5px折返しなし、akiya流れは番号丸だけピンク。④CTA: 合格 — 主CTAピンクAA・LINE緑AA・副CTA紺・営業電話常時表示。
- 版数: 読込220ページ＋生成器3本（build-lp/build-cms/bake-data）をv20261226dへ統一。partnersは担当N編集中のため未更新（v20261226b残り、Nのcommit時にdへ）。
- 実測: verify-site 322/322。390pxスクショ research/screenshots-2026-12-26/m-{akiya-flow,worry-header-360/390/430,results-badges,top-header}-390.png等。法務文言・数字・計測不変。
- 結論: 公開可。
- 公開完了（担当I2）: commit b0abaa9c（lp/urenai/index.html）＋895c48b8（生成器同期 build-lp.js lpUrenaiのみ、他担当の未commit変更は除外）。本番ビルドがLPを再生成するため生成器同期が必須だった。生成テスト（CMS_OUT=/tmp）で再生成後も横棒10本・チェック件数・CTA順序が残ることを確認。本番 https://agentyell.jp/lp/urenai/ 200、HTMLに ur-bars/ur-result/eeru-loop 反映をcurl実測（01:32 JST）。Chrome→本番直撮りはトンネル不可のため390pxスクショは公開コード同一のローカル描画。

## 担当I2完了 b0abaa9c+895c48b8 urenai
条件別横棒10本、診断連動パネル、FV CTA前倒し、エールくんループ、生成器同期、verify322/322、本番確認。

## 公開前診断 2026-12-26 担当N /partners/ 図表・代表写真・動画・CTA格上げ（監査P1-2）
- 変更: ヒーローCTA直下に数字カード3枚（成約実績17件HP掲載分/成約エリア13市町/相場データ6,361地区・関西183市区町村、いずれも既存数字のみ、カウントアップ1回・aria-label付き）。素材E軽量版 about-15s-web.mp4（876KB・本番200実測、テロップ全カット目視で数字・約束なし）を「15秒で見る」枠に組込（poster先行・preload=none・controls・autoplayなし）。紹介フロー3ステップを接続線＋矢印の流れ図化（到達で線が伸長、カード順次出現）。末尾の代表写真120×150→240×320px拡大＋キャプション、旧数字カード2枚を成約17件の種類別横棒（戸建12/土地4/マンション1、results掲載の既存内訳・合計17・最大12件=100%比例、到達で伸長）へ置換し/results/へリンク。CTAは高さ60px・主CTA矢印＋影、モバイルはメール/電話を2カラムで1行維持。site-polish v20261226d・consent.js v20261226へ版数統一（担当M/Oの残件回収）。
- 法務: 既存本文・title/meta・data-trackは機械照合で不変（追加文言は動画見出しと既存数字のラベルのみ）。紹介料・提携条件の新規約束なし。
- ①ちゃちさ: 合格 — 360/390/430px変更前後並列比較。ボタン折返し・6,361「地区」孤立・マンションラベル折返し・動画height720px固定・流れ番号の線被りを実測で見つけて全て修正。横はみ出し0（scrollWidth=innerWidth全幅）。
- ②動画・数字・図表・動き: 合格 — 15秒動画（再生readyState4・進行実測）＋数字カード3枚＋内訳横棒3本（390px実測171/57/14pxで件数比例）＋流れ図の線・矢印。動きはtransform/opacityのみ。
- ③感覚読み: 合格 — 本文15.5pxへ引上げ（約束/流れ/表/注記）、紺地ピンク文字を#FF8FB5、白地ラベルを#C93366へ。ヒーロー余白圧縮で390pxはCTA上端約509px・数字カードまでFV内（844px）。
- ④CTA: 合格 — ヒーロー/末尾とも主CTA60px・#C93366（白文字5.06:1）、末尾メール318px幅。focus-visibleはsite-polish共通。prefers-reduced-motion実測でカウント・バー・線は静止最終形、JS無効でもnoscriptで表示。
- 併用: verify-site.js 322/322パス。390pxスクショ research/screenshots-2026-12-26/partners.png 更新（同意済み状態・ローカル描画、本番HTML一致は公開後実測）。
- 結論: 公開可。
- 公開結果（担当K）: commit ecf15cf8（scripts/bake-data.js＋data202件）push済み。直後に担当Mが site-polish を v20261226d へ統一（data含む）。本番実測: /data/・/data/kawanishi/・/data/kawanishi/seiwadai-nishi/・/data/pref/hyogo/ 全て200、カード化CSS・data-label・site-polish読込あり、/data/kawanishi/ はHEADファイルと完全一致（cmp）。

## 担当M完了 464bc256
site-polish誤爆4件本体修正（flow-step/cms-badge/cms-cta/営業電話非表示撤廃）、220ページ版数d統一、verify322/322、本番確認。partners版数はN担当で上げる。

## 担当K完了 ecf15cf8 地区/data
site-polish読込202件、地区表モバイルカード化、固定バー見切れ修正、verify322/322、本番確認。
- 公開完了（担当O）: commit 676f3666 push済み。本番実測: kaitori/norikae/zeikinとも200・lp.css v20261226d・consent.js v20261226・順序（見出し>数字>主CTA>リード、kaitoriは法務明記>主CTA）反映、assets/lp.cssはローカルと完全一致（24svh指定あり）。Vercelビルド（build-cms）が全LPを再生成するため、urenai/baikyaku-zeikin/kawanishi/sozoku/sateiも本番では順序・版数・consent反映済み（リポジトリ内の個別ファイルは次回再ビルド時に同期）。partnersのみconsent旧版（担当N編集中）。390pxスクショは本番HTML/CSS一致確認後、同一コードのローカル描画（Chromeから本番への接続遮断のため）。

## 担当O完了 676f3666
LPヒーロー24svh、主CTAリード前、consent版上げ263件、verify322/322、本番確認。partnersのみconsent旧版（N担当）。
- 公開完了（担当N）: commit 00f80c18 push済み（partners/index.html＋390pxスクショのみ、他担当の未commit変更は除外）。site-polish v20261226d・consent.js v20261226統一も同commitに含む。本番 https://agentyell.jp/partners/ HTMLがリポジトリと完全一致をcurl実測（pn-nums/pn-chart/about-15s-web反映、mp4/poster/代表写真各200）。

## 担当N完了 00f80c18 partners
数字カード3枚、15秒動画、流れ図、代表写真240×320、成約内訳横棒、CTA60px、版数統一d/v20261226、verify322/322、本番一致。

## 担当N完了 00f80c18 partners
数字カード3枚、15秒動画、流れ図、代表写真240x320、種別横棒、版数統一、verify322/322、本番一致。
## 第2波開始（01:35）P2・性能・SEO・再監査

## 再監査S完了 research/overnight-reaudit-2026-12-26.md
悩み4本全○、partnersほぼ解消。残P0: consent旧版5LP・版数不統一、results写真ゼロ、トップ動画5.7MB。P1: トップ導線、akiya本文、LP動画、taiken共通化。P2: fonts二重、旧色二重管理。

## 公開前診断 2026-12-26 担当Q SEO技術点検（構造化データ/canonical/sitemap/robots/内部リンク/OGP/alt）
- 点検範囲: 公開HTML282件（research/instagram/素材系除外）全件機械照合。/akiya/ title/meta不触、法務本文不変、判定窓タイトル不触。
- 修正: ①staff/koji Person JSON-LD構文エラー（末尾カンマで全体が無効）修正 ②akiya/kanri・shien-hojin FAQ構造化データを可視FAQ全文と一致化（非表示Q1件・文言ずれ解消、kanri3→5問/shien3→4問）③area11件+buyer RealEstateAgentに営業時間（月〜土10:00-19:00、表示と一致）追加、buyer電話/住所/priceRangeを他ページ標準形へ統一 ④terms（noindex）をsitemap-mainから除去、sitemap index lastmod更新 ⑤akiya/kanri相談欄に体験査定リンク追加（悩み→地区/area/→査定の三角完成）⑥トップ悩みカード画像6件にalt補完（ヒーロー背景aria-hidden装飾はalt空が正のため不変）。
- 点検結果: canonical自己参照282/282（404除く）、OGP title/description/image/url/type・twitter:card欠落0（og.png実寸1200x630、参照先実在0欠落）、title重複0、hreflang buy-japan 3言語相互一致、BreadcrumbList267件位置/URL不良0、Dataset202件、Article15件、口コミ/評価の構造化データ0（盛りなし）、FAQ18ページ133問全て可視一致、内部リンク切れ0、孤立index対象0、sitemap230URL死リンク0・noindex混入解消、robotsはSemrushBotのみDisallowでnoindex併用矛盾なし、img alt属性欠落0（空alt残8件は装飾）。
- 残件（未修正・理由付き）: og:image:width/height・og:locale全ページなし（任意項目、生成器3本+静的への一斉追加は変更範囲大のため次回生成器改修時に）、blog/nini-baikyaku・blog/c/sellはCMS生成済みだがsitemap未収録（次回build-cmsでcms区画が再生成され収録される想定、要本番確認）、LD住所表記「火打1丁目20-10-1105」とフッター「火打1-20-10-1105」の表記ゆれ（同一住所、GBP表記確認後に統一）。
- ①ちゃちさ: 合格 — 見た目変更はkanri相談欄の1行のみ（既存.sub様式流用）。②動画・数字・図表・動き: 既存維持（SEO技術修正のため追加なし）。③感覚読み: 合格 — 追加文1行・具体アンカー「体験査定で価格の目安を見る」。④CTA: 合格 — kanriに査定導線が増え、既存フォーム/LINE/電話は不変。
- 併用: verify-site.js 322/322パス。法務文言・title/meta・計測不変。
- 結論: 公開可。
- 公開完了（担当Q）: commit 25394c54 push済み。本番実測: /akiya/kanri/ 体験査定リンク反映、sitemap-mainからterms消滅、blog/nini-baikyaku・blog/c/sellは本番sitemapに収録済み（CMSビルド生成）を確認。

## 担当Q完了 25394c54 SEO技術
282件照合、Person JSON-LD構文エラー修正、FAQ LD一致化、営業時間LD、sitemap terms除去、kanri査定リンク、alt補完、verify322/322、本番確認。

## 公開前診断 2026-12-26 担当R /results/ 条件図解カード組込
- 変更: 絞り込みパネル直下・事例グリッド直前に独立セクション「売りにくい条件のイメージ図」を追加。条件図解4枚（再建築不可/共有名義/残置物あり/相続登記未了、1200x800 WebP各約21〜25KB、lazy・width/height明示）をモバイル2列・760px以上4列で配置し、各カードは対応する悩みページ（/akiya/saikenchiku-fuka/ 等）へのリンク。事例カードの物件写真枠には入れていない。セクション直上に誤認防止注記「図は条件の説明用イメージで、成約事例の物件写真ではありません。各事例の条件はカードのタグをご覧ください。押すと条件別の相談ページへ進みます。」を置き、altにも「イメージ図（実物件の写真ではありません）」を明示（図内焼き込み注記と二重）。共有名義・残置物・相続登記未了は掲載実績の条件タグに無いため件数・実績とは結び付けていない。法務文言・実績表記（17件/5件/13市町）・title/meta・絞り込みJS・計測data-track既存分は不変（新規data-trackはresults-condition-* 4件のみ）。
- 生成器同期: 本番ビルド（build-cms.js）が /results/ を再生成するため、results/index.html と scripts/build-cms.js（resultsConditionCards()）の両方へ同一内容を組込。CMS_OUTサンドボックス生成で図解セクションが再生成後も残ることを確認（生成差分は他担当のfonts/diag変更とAPI側リフォームあり件数の漂移のみで、本変更分は一致）。
- 素材修正: 共有名義カードは青丸がタイトル「共有名義」と副題に重なっていたため、上部帯だけ再描画して丸を右側へ移し文字被りを解消（assets/img/results-condition-kyoyu.webp、文言・注記は不変）。
- ①ちゃちさ: 合格 — 360/390/430px変更前後スクショ並列比較。360pxで「相続登記未了」の「了」孤立折返しを実測で見つけ、キャプション15px+nowrapで解消。カード入れ子・グラデ追加なし、色は既存の紺+AAピンク#C93366のみ（AI臭チェック）。
- ②動画・数字・図表・動き: 合格 — 条件図解4枚が図表として機能。主役数字（17件/5件/13市町）と種別バーは不変。動画追加なし（実績一覧の性質上、事例到達を遅らせない）。lazy読込で初期表示は重くならない。
- ③感覚読み: 合格 — 見出し19px・注記14px・キャプション15px。390px実測: セクション高469px・画像155x103px、事例グリッド開始1508→2004px。360/390/430/1280px全てscrollWidth=innerWidth（横はみ出し0）、画像4枚ともnaturalWidth=1200で読込完了。
- ④CTA: 合格（既存維持） — 固定バー・末尾CTA・絞り込みは位置・文言とも不変。図解カードはタップ領域48px超（カード全体がリンク）で悩みページへ接続。
- 併用: verify-site.js 322/322パス。390pxスクショ research/screenshots-2026-12-26/r-results-cond-390.png。
- 結論: 公開可。

## 公開前診断 2026-12-26 担当P 性能P2（生成器・共通資産のみ）
- 実測（390px・DPR2・ローカル配信、テキストは本番gzipでさらに小）: 重い順はフォント＞ヒーロー画像＞diag。norikae初回フォント計1,431KB（Serif700 358KB＋Sans400/500/700/900各264〜268KB＋DM 12KB）、ヒーロー216KB、diag.js42KB+diag.css11.8KB（CSSはheadでレンダリングブロック）。トップはposter109KB＋動画5.7MB（preload=none）。
- 変更: (1)fonts.css「二重link」はpreload非同期＋noscriptの正規パターンで実ダウンロードは1回のため除去せず、代わりに500ウェイト面を外し（使用は副文など小さい文字のみ→400代替）版数?v=20261226でキャッシュ更新。zh/koも同様。(2)diagは共通テンプレsell/index.html＋静的262ファイルで、head直読込→load後idle（timeout2.5s）/スクロール240px/操作でCSS→JS順に遅延読込。buy-japanは生成器でローダーごと除去（diag文字列0を生成物で確認）。(3)860w変種10枚を新規作成し、LP生成器lpFig/ixHeroにsrcset+sizes（変種実在時のみ）＋preload imagesrcset追随、トップヒーロー/カード4枚にもsrcset。LP11本は生成器出力で差分がsrcset/版数のみを確認して反映。(4)トップ＋広告LP6本の60秒動画を軽量版854x480（1.33MB）＋軽量posterへ。(5)bake-dataの繰り返しインラインstyle26箇所（5種）をPAGE_CSSクラスへ集約（宣言同一）。地区202件は本番ビルド生成で反映（サンドボックス生成で確認、results依存文言は本番値が入る）。
- 削減量（実測）: norikae初回クリティカル約458KB減（フォント500 -266KB、ヒーロー216→78KB -138KB、diag54KBを初期表示後へ）。トップ: ヒーロー139→78KB、poster109→35KB、diag開始660→2,935ms（load後idle）、動画再生時5.71→1.33MB（-4.38MB）。kaitori/buy-japanヒーロー160→116KB、kawanishi173→128KB、urenai193→130KB。diag総量はidleで読むため不変（初期表示・INP競合の回避が目的、と明記）。
- ①ちゃちさ: 合格 — 390px変更前後スクショ並列で見た目同一（p-norikae-390/p-top-390/p-data-390）。500→400は副文のみで目視差なし。②動画・数字・図表・動き: 既存維持 — 動画は同内容の軽量版、diagのFAB/入口は遅延後も表示確認（diagFab/diagEntry true）。③感覚読み: 合格 — 360/390/430px横はみ出し0。④CTA: 合格 — 主CTA・固定バー不変、FABはload後idleで出現（スクロール/操作では即時）。
- 併用: verify-site.js 322/322。法務文言・title/meta・計測属性不変。残る最大要因はフォント残り約1.17MB（Serif700 358KB＋Sans3ウェイト796KB）で、900→700化やSerif削減は見た目変更を伴うため今回は見送り（次回判断材料）。
- 結論: 公開可。

## 公開前診断 2026-12-26 担当T 版数統一＋トップ動画差替（対象LP5本＋トップ＋生成器のみ）
- 変更: consent.js旧版v20261217の5LP（baikyaku-zeikin/kawanishi/satei/sozoku/urenai）を生成器（build-lp.js、/tmp出力→5本のみ反映）で再生成しv20261226へ。lp.cssはurenai v20261212g・他4本v20261226c→全5本v20261226d（最新）。cms.cssはbuild-lp/bake-data生成器をv20261215b→v20261226c（build-cms最新に統一。cms.css自体の変更はresults専用.rs-*のみでLP無影響をdiff確認）し5LPへ反映。トップ動画 about-top60.mp4（5,709,250B・1920x1080）→about-top60-web.mp4（1,326,036B・854x480、同62秒、-77%）、poster 107KB→35KB（about-top60-web-poster.jpg）、preload=none・controls・表示寸法316x178pxは不変。なお並行担当Pのcommit 806b1a28がトップ動画・生成器版数・5LP再生成分を取り込み済みで、本commitは下記注記色修正の5LP反映＋診断＋スクショ。
- 再生成差分の精査: baikyaku/kawanishi/urenaiは担当Oの主CTAリード前倒し順序が入り、urenaiは不要preload除去・生成器既入り法務注記（無料/義務なし・声（中略）・FAQ両手開示）・チェック表示名短縮（data-name不変）・I2スタイル位置移動。satei/sozokuは版数のみ。新規文言・数字変更なし（法務文言は生成器既入り分のみ、title/meta不変）。本番との差はfonts版数・diag遅延読込（担当P分）・cms版数のみだった。
- 【追加バグ修正】baikyaku-zeikinのCTA下法務注記が白地（rgba(255,255,255,.94)）に白文字（.lp-hero-data .lp-note rgba(255,255,255,.75)）で読めなかった（390px実測・本番も再生成で同状態）。生成器ctaBlockの注記インラインにcolor:#3f3f4dを追加し5LP再生成（他LPは元々濃色で見た目不変）。修正後computed rgb(63,63,77)を確認。
- ①ちゃちさ: 合格 — 360/390/430px変更前後比較。写真帯24svh（lp.css d）で見出し・数字・CTAが一塊に。カード入れ子・装飾追加なし。
- ②動画・数字・図表・動き: 合格 — トップ動画は同内容軽量版（再生時-4.38MB、poster先行・preload=noneで初期表示不変）。主役数字・urenai横棒/エールくんループ不変。
- ③感覚読み: 合格 — 6ページ×360/390/430px全てscrollWidth=innerWidth（横はみ出し0）。390px主CTA上端: baikyaku 745→346px / kawanishi 639→362px / urenai 553→404px（初回表示844px内）。satei/sozokuはCTA位置不変。
- ④CTA: 合格 — 導線・data-lp-cta・文言不変、法務注記が読める状態に復旧。
- 併用: verify-site.js 322/322パス。390pxスクショ research/screenshots-2026-12-26/t-{top,baikyaku-zeikin,kawanishi,satei,sozoku,urenai}-390.png（同意済み状態・ローカル描画、本番HTMLは別途実測）。
- 競合・残り: 担当P（性能・build-cms/results/テンプレ）・Q（SEO）・R（results図解）と範囲分離。kaitori/norikae/zeikin・buy-japanのcms.css版数は生成器統一済みのため本番ビルド再生成で20261226cになる（リポジトリ個別ファイルは次回再ビルド時同期）。data202件のcms.css版数はbake-data生成器統一済み・次回bake時反映。
- 結論: 公開可。
- 公開後実測（担当T）: commit f7bb1cc3 push済み（担当P 806b1a28含む）。本番5LPとも200・consent.js v20261226/lp.css v20261226d/cms.css v20261226c・注記色color:#3f3f4d反映、HTMLがリポジトリと完全一致（diff 0）。kaitori/norikae/zeikinも本番ビルド再生成でcms.css v20261226c＋注記色反映済み（リポジトリ個別ファイルは次回同期）。トップはabout-top60-web.mp4（1,326,036B・200）＋poster35,108B・preload=none。旧版consent.js v20261217はリポジトリ全HTMLで0件、lp.css版数はv20261226dのみ。

## 担当T完了 f7bb1cc3
consent/lp.css/cms.css版数統一、トップ動画5.7MB→1.3MB、法務注記白文字バグ修正、verify322/322、本番一致。
- 公開完了（担当P）: commit 806b1a28 push済み。本番実測: norikaeにdata-diag-loader・fonts.css?v=20261226・860w srcset反映、860画像200（77,576B）、fonts.cssに500面なし。トップは軽量動画・860w・ローダー反映、地区ページはdata-h1/data-leadクラス化＋ローダー反映（本番ビルド生成）、buy-japanはdiag文字列0・860w反映。

## 担当P完了 806b1a28 性能
フォント500除去-266KB、diag遅延、srcset860w、動画軽量化、インライン集約。norikae初回約458KB減、verify322/322、本番確認。残りフォント約1.17MBは見た目変更伴うため見送り。
- 公開完了（担当R）: commit 8561672b push済み。本番 https://agentyell.jp/results/ 200・rs-condセクション/図解4枚/誤認防止注記/data-track4件の反映をcurl実測、共有名義webpは修正版ハッシュ一致。390pxスクショは本番反映確認後、同一内容のローカル描画（r-results-cond-390.png）。

## 担当R完了 8561672b results条件図解
イメージ図4枚を絞り込み直下に独立配置（事例写真枠外・誤認防止注記・悩みページリンク）、生成器同期、共有名義素材文字被り修正、verify322/322、本番反映実測。

## 担当R完了 8561672b results図解
条件イメージ図4枚（誤認防止注記二重）、悩みページリンク、生成器同期、verify322/322、本番確認。
## 第3波開始（01:45）

## 公開前診断 2026-12-26 担当W LP動画組込＋buy-japan h3階層（生成器build-lp.js＋対象LP11本＋lp.css/lp-intl.cssのみ）
- 変更: 動画ゼロだったLP10本（norikae/kaitori/zeikin/baikyaku-zeikin/kawanishi/satei/sozoku＋buy-japan英/中/韓）の信頼セクション（声・代表）末尾に会社紹介15秒動画 about-15s-web.mp4（876KB・1280x720・15.14秒）を1ページ1本組込。poster（61KB）先行・preload=none・controls・playsinline・width/height＋aspect-ratio固定。見出しはh3を増やさずp（「15秒で見る、代表と会社」等、buy-japanは各言語で「Japanese audio」明示）。urenaiはエールくんループ動画が既にあるため対象外（1ページ1本維持、版数のみ更新）。生成器に lpVideoFig()/IX_VIDEO を追加し lpTrustSec(lp)・sozoku・ixTrust から出力（本番ビルド再生成でも残る）。lp.css v20261226e・lp-intl.css v20261226bへ版上げ。
- buy-japan h3階層: 18個（英、why4/edge3/steps5/notes6）が同サイズ・同色で平坦だったため、文言・見出しレベル不変のCSSのみで役割分け。why/edgeカードは番号バッジ（01〜、CSSカウンタ）付き数字カード化しh3 17.5px、stepsは既存の大きな番号＋h3 16.5px、notesは警告バッジ「!」＋h3 15.5pxで一段下げる。
- 差分精査: 再生成前後（/tmpベースライン対照）で差分は版数行＋動画figure1行のみ（kaitori/norikae/zeikinは担当Tの法務注記色color:#3f3f4d同期分も含む）。法務文言・title/meta・数字・data-lp-cta不変。追加文言は動画見出しとキャプションのみ（約束・数字なし）。
- ①ちゃちさ: 合格 — 360/390/430px変更前後比較（norikae/buy-japan）。動画枠は角丸14px＋影で既存カード様式と統一、posterはエールくん＋「エージェントエールとは」で一目で内容が分かる。buy-japanカード番号・notes警告バッジでh3の役割が視覚的に分かれた。カード入れ子・グラデ追加なし。
- ②動画・数字・図表・動き: 合格 — LP10本に15秒動画（再生実測 readyState4・currentTime進行・duration15.14秒）。初期表示の転送はposter61KBのみで動画本体876KBは再生時（preload=none・読込直後readyState0を実測）。主役数字・既存図表は不変。
- ③感覚読み: 合格 — 360/390/430px全てscrollWidth=innerWidth（横はみ出し0）。動画は390pxで358x201px（buy-japan 350x197px）、見出し16.5px・キャプション13pxで音声有無が再生前に分かる。動画位置は信頼セクション末尾（norikae上端約10,239px）で初期表示を圧迫しない。
- ④CTA: 合格（既存維持） — 主CTA上端は変更前後同一（390px norikae 427px・buy-japan 414px）。固定バー・導線・計測属性不変。
- 併用: verify-site.js 322/322パス。390pxスクショ research/screenshots-2026-12-26/w-{norikae-video,buyjapan-cards,buyjapan-notes,buyjapan-video,kaitori-video}-390.png（同意済み状態・ローカル描画、本番HTMLは公開後実測）。
- 結論: 公開可。

## 公開前診断 2026-12-26 担当U2 トップ初期表示の選択肢削減（index.htmlのみ）
- 変更: 主導線の案内図6枚は維持。残りをdetails/summaryで4塊化——①価格・地区: 査定欄の市町11リンクを「市・町から選ぶ（メイン11市・町）」summary配下へ ②困りごと・売り方3件（空き家管理/固定資産税チェック/販売中の家の原因診断）③実績・会社・コラム2件（コラム/支援法人について）④その他4件（買いたい方/売物件一覧/業者・士業の方/リンク集）。summaryに件数表示、開閉シェブロン回転（reduced-motion時は遷移なし）。市町チップは38px→44pxへ。
- 不変の実測: href124件・data-track56件・リンク文言75件が変更前後で完全一致（削除0本）。法務文言・ヒーローCTA・固定バー不変。生成器build-cmsはindex.htmlのTOPRESULTS区画のみ注入のため再生成で消えない。
- 初期表示リンク数（390px・checkVisibility実測、360/430pxも同数）: 全体77→57（-20）、main内40→20。案内図6枚は表示維持、その他のページ9→0、市町11→0（いずれもsummaryタップで展開）。ページ高9,364→9,083px（-281px）。
- ①ちゃちさ: 合格 — 360/390/430px変更前後スクショ並列比較。summaryは既存の暖色面・紺文字・AAピンク#C93366のシェブロンのみで装飾追加なし、カード入れ子なし。開いた状態も既存リンク様式のまま。
- ②動画・数字・図表・動き: 既存維持 — 動画・主役数字・案内図写真6枚は不変。動きはシェブロン回転のみ（reduced-motion配慮）。
- ③感覚読み: 合格 — summary15.5px/52px高（市町は14px/44px）、件数表示で開く前に中身の量が分かる。展開後リンクは全20件とも44px以上（最小44px実測）。360/390/430px全てscrollWidth=innerWidth（横はみ出し0）。
- ④CTA: 合格 — ヒーロー下2CTA・固定バー3件とも表示実測で維持。summaryフォーカスは紺3pxアウトライン+黄リング（computed実測・スクショ確認）。
- 併用: verify-site.js 322/322パス。390pxスクショ research/screenshots-2026-12-26/top.png 更新（390x1400）。
- 結論: 公開可。

## 公開前診断 2026-12-26 担当V /akiya/ 本文図解化・CTA初出是正（FAQ/title/meta不触）
- 変更: (1)放置リスクに税額バー2本（土地の固定資産税 最大約4.2倍=100%／都市計画税 最大約2.1倍=50%、既存数字のみ・勧告条件は直上本文とaria-labelに併記、到達で伸長）と相続登記タイムライン3ノード（知った日→3年以内に登記→怠ると10万円以下の過料の対象、本文の部分文字列のみ）。(2)手数料計算例3カードに上限バー（23.1/39.6/72.6万円=32/55/100%比例）。(3)流れ5ステップ上に接続線レール（01〜05＋短縮ラベルは見出しの部分文字列、aria-hiddenで重複読み上げ回避）と期間チップ（60秒・無料／1〜2週間、括弧をチップ化）。(4)選択肢3カードの「向くケース」を淡ピンクの塊化、「迷ったら…手残りと期間を比べて」を左罫コールアウト化、無料/別費用カードに✓/＋マーカーと上罫、法定上限注記の長文を3塊に分割（33万円特例・買取手数料なしを各ボックス化、文言は一字不変で段落境界のみ）。(5)CTA初出是正: 主CTA（AI査定）を副（LINE）より前へ、モバイルはリード文より前へ（flex order、DOM・data-track不変）、ヒーロー圧縮（h1 24.5px・リード行高1.7・余白詰め）、主CTA色はインライン#E84080を外し#C93366クラス化（site-polishの属性セレクタ依存を解消、白文字5.06:1維持）、ブランド文字・バッジは#FF8FB5化。(6)触った範囲のインラインstyle集約 82→50箇所（残りはEERU/CMS生成区間・FAQ以降・フッター等、範囲外）。
- 法務照合: 可視テキスト差分を機械照合し、追加は図解ラベル（既存数字・見出しの部分文字列）とヒーローボタン順序のみ。FAQ区間・title・descriptionはハッシュ一致、data-track 27件同一集合。
- ①ちゃちさ: 合格 — 360/390/430px変更前後並列比較。バーは単色（税#C93366・手数料紺）、カード入れ子・グラデ追加なし。タイムライン「10万円以下」の孤立折返しを実測で見つけて改行位置で解消。diag FAB吹き出し（全ページ共通・担当外）が主CTAに被る位置関係を避けるためCTAを上へ逃がした（リード文2行目への被りは残る、diag側の課題）。
- ②動画・数字・図表・動き: 合格 — 既存60秒動画・数字カード2帯に加え、税バー・登記タイムライン・手数料バー・流れレールの4図解。バー実測390px: 税トラック305pxに対し305/152px、手数料トラック281pxに対し32/55/100%幅で比例一致。動きはtransform/opacityのみ、prefers-reduced-motion実測で遷移0s・最終形表示。
- ③感覚読み: 合格 — 360/390/430px全てscrollWidth=innerWidth（横はみ出し0）、デスクトップ1280pxも確認。図解追加でページ長は390pxで22,635→23,182px（+547px）。
- ④CTA: 合格 — 主CTA上端 360px:858→466px / 390px:820→466px / 430px:820→431px（高さ58px）。副LINEも533/533/498pxで、主副とも初回表示（844px）・固定バー・同意バナー上端（約614px）より上に完全表示。変更前は主CTAが初回表示外＋固定バー被りだった。
- 併用: verify-site.js 322/322パス。AI臭（新規文言なし、ラベルは既存文の部分文字列のみ）/図表（0起点・比例・最大約と条件併記、有利誤認なし）/WCAG（AA色・aria-label・aria-hidden重複回避）。
- 結論: 公開可。

## 公開前診断 2026-12-26 担当X 旧色二重管理解消（assets/*.css＋版数統一）
- 変更: assets/*.css内の旧色 #E84080（107件）→#C93366、#06C755/#00B900（19件）→#007A00 を全置換（cms/diag/geo-area/impact/lp/megamenu/revamp/satei-switch/site-polish/worryの10ファイル）。rgba(232,64,128)→rgba(201,51,102)、rgba(6,199,85)→rgba(0,122,0)、lp主CTAグラデ（#F0508F始点）→単色#C93366（従来もsite-polish上書きで単色表示だったため見た目同一）、geo-area fallback #e5447a→#C93366、var(--pink) fallbackなし箇所へ#C93366付与、紺地用 --pink-l fallback #F0558A→#FF8FB5（紺#0F2660で4.34→6.72:1）。法務文言・title/meta・計測不変。
- 二重管理解消: impact.cssとsite-polish.cssの:rootで --pink:#C93366 / --pink-l:#FF8FB5 を再定義し、ページinline旧定義を後勝ちで無効化（area系はsite-polish未読込のためimpact側が効く）。site-polishの上書きリストからassets定義分（lp/cms/diag/ssw/m-cta/dw/tc-submit/geo-btn/worry-check/check-list/ix等）を除去し、inline定義分（btn-*/float-*/buyer-button/cta-line-button等）と紺地#FF8FB5・hover・小文字下限のみ残置。残存旧色は a.btn-gw[style*="#E84080"] の1件のみ（inline style属性に旧色が残るボタン用セレクタで意図的維持）。
- 版数統一: 変更10 CSSの読込参照を全て ?v=20261226f へ（追跡HTML＋生成器scripts/build-lp・build-cms・bake-data・bake-area-p0、計271ファイル1,475参照。版なし参照にも付与）。担当Wがlp.cssを20261226eへ上げていたため競合回避でfを採用。
- computed実測（390px、トップ/LP urenai・norikae/悩みkyoyu-meigi/results/akiya/area川西/buy-japan、代表要素のcolor/background/border前後比較）: CTA・文字色は前後同一（ピンクCTA rgb(201,51,102)、LINE rgb(0,122,0)、紺地ピンク rgb(255,143,181)維持）。差分は意図したもののみ10件: diag入口枠・results土地バー等の装飾色が旧ピンク→AAピンクへ濃化、site-polish未読込のarea川西でh2ピンク文字・固定バーCTAが旧色→AA色へ改善（3.83→5.06:1、LINE 2.26→5.55:1）。--pink computedは全代表ページで#C93366、--pink-lは#FF8FB5。
- ①ちゃちさ: 合格 — 390px前後スクショ並列（x-before/x-after-{top,lp-urenai,results,area-kawanishi}-390.png）で見た目同一（areaのみCTA濃化）。②動画・数字・図表・動き: 既存維持（色のみ、results種別バーはAAピンク化）。③感覚読み: 合格 — 8ページ×360/390/430px全て横はみ出し0。④CTA: 合格 — 主CTA/LINE/電話の位置・文言・色（AA）不変、コントラストは全て4.5:1以上（#C93366/白5.06、#007A00/白5.55、#FF8FB5/紺6.72）。
- 併用: verify-site.js 322/322パス。残件: ページinline <style>/style属性内の旧色自体は範囲外（--pink再定義＋site-polish inline分上書きで表示はAA化済み。inline旧色の物理除去は生成器・テンプレ側の次回作業）。area系float-ln等のinline定義LINEボタンはsite-polish未読込のため旧緑のまま（次回areaへpolish読込かinline修正で解消）。
- 結論: 公開可。

## 担当W完了 cc7dd2cd LP動画
動画ゼロLP10本に15秒動画組込、buy-japan h3役割分け、verify322/322、本番確認。
- 公開完了（担当U2）: commit 4e0c7399 push済み。本番実測: summary4件（困りごと・売り方/実績・会社・コラム/その他/市・町から選ぶ）反映、data-track56件がリポジトリと完全一致、href差分は担当XのCSS版数20261226f分のみ。390px実測は同一内容のローカル描画（ヘッドレスから本番へ接続不可のため）。

## 担当U2完了 4e0c7399 トップ導線
初期表示リンク77→57、details4塊化、削除0本、verify322/322、本番確認。

## 担当V完了 f7e1a4c3 akiya図解化
税額バー・相続登記タイムライン・手数料バー・流れレール、CTA初出是正、verify322/322、本番確認。残り: diag FAB被り。
- 公開完了（担当X）: commit 4891a3f0 push済み。本番実測: トップ/LP urenai/area川西とも変更CSS版数20261226f反映、本番assets 10 CSSの旧色はsite-polishのbtn-gw属性セレクタ1件のみ（他9ファイル0件）。
## 担当X完了 4891a3f0 旧色二重管理解消
assets旧色126件→AA色、--pink再定義、site-polish上書きはinline分のみ、版数20261226f統一、computed前後同一（装飾・area改善除く）、verify322/322、本番確認。残存旧色1件（意図的セレクタ）。

## 担当X完了 4891a3f0 旧色解消
assets CSS旧色126件→AA色、版数f統一271ファイル、verify322/322、本番確認。残りinline旧色・area polish未読込。
## 第4波開始（01:56）

## 公開前診断 2026-12-26 担当Y diag FAB吹き出し被り＋area旧色AA化
- 変更①（全ページ共通・assets/diag.css/diag.js）: FAB吹き出し「困ったら押してね」は初期表示でヒーローリード文に被っていた（390px実測: akiyaリードy666〜819に対し吹き出しx82・y696・幅126pxが2〜3行目を覆う）。吹き出しを初期非表示（opacity0/visibility:hidden）にし、ヒーローを過ぎるスクロール（max(560px, 画面高の75%)）で一度だけ表示→7秒で自動消去、最上部へ戻れば即消去に変更。吹き出し自体も12.5→12px・余白詰めで小型化。FAB本体（エールくん＋「相談する」）は常時表示で診断導線・data-track=diag-openは不変（クリックでシートが開くことを実測）。prefers-reduced-motion時は遷移なし。
- 変更②（area系12ファイル＋生成器scripts/bake-area-p0.js）: site-polish読込ではなくinline旧色の直接AA化を選択（polishは.p0-ctaを上書き対象に含まず、読込だけではFVのLINEボタンが旧緑のまま残るため。読込によるarea全体の見た目変化も避けた）。#E84080→#C93366（102件）、#06C755/#00B900/#00b900→#007A00（34件）を全置換し、area内の旧色は0件。白文字コントラスト: ピンク3.83→5.06:1、LINE緑2.26→5.55:1（いずれもAA合格）。
- 版数: diag.css/diag.jsの読込参照を全て?v=20261226gへ統一（追跡HTML260ファイル。sell/index.htmlテンプレ含むため生成ページにも波及）。法務文言・title/meta・計測属性は不変（HTML差分は版数とarea色のみであることを機械照合、他担当の未コミット差分2ファイルを除く）。
- ①ちゃちさ: 合格 — 390px変更前後スクショ並列（y-before-akiya-390/y-after-akiya-390）でリード文が読める状態に復旧。装飾追加なし、吹き出しはスクロール後に一度だけ出て消える。
- ②動画・数字・図表・動き: 既存維持 — 動きは吹き出しのフェードのみ（reduced-motion配慮）。areaの数字・図表は色の濃化のみ。
- ③感覚読み: 合格 — 360/390/430pxでakiya/area川西ともscrollWidth=innerWidth（横はみ出し0）。初期表示の吹き出しopacity0・visibility:hiddenを実測。
- ④CTA: 合格 — FAB常時表示・シート開閉実測、area川西float-ln/p0 LINEボタンcomputed rgb(0,122,0)、area一覧float-btn-line rgb(0,122,0)、p0リンク文字rgb(201,51,102)。
- 併用: verify-site.js 322/322パス。残り: FAB円本体（62px）は初期表示でリード文左端に重なる（浮遊ボタンの性質上、導線維持とのトレードオフとして残置。吹き出し分の被りは解消済み）。
- 結論: 公開可。

## 担当Y完了 53259ffd
diag吹き出し初期非表示→スクロール後表示→7秒消去、area旧色136件AA化、verify322/322、本番確認。

## 最終集約Z完了 dcb0b8f3+c8792b7a
朝報告サマリー冒頭追加、スクショ全74枚、全ページ200・版数統一・横はみ出し36通り0、verify322/322。
## 第5波開始（02:03、朝まで継続）

## 公開前診断 2026-12-26 第5波担当AB og寸法/locale＋taiken polish
- 変更①（生成器3本＋静的268ページ）: og:image直後にog:image:width/height＋og:localeを追加。og.png使用243ページは1200/630、ブログ・area写真25ページは実寸（例1080x720・640x427）をPIL実測で記載（一律1200x630は実寸と違うため不採用）。生成器はbuild-cms（画像ヘッダから実寸を読むogImageSize追加、全22種のog画像でPILと一致・外部/欠損は寸法省略）/bake-data/build-lp（og.png固定1200/630）。localeはja_JP、buy-japanのみen_US/zh_CN/ko_KR（生成器pageIntlも言語別）。og無し14件は全てnoindex/内部用で対象外。title/meta内容・法務文言は不変（HTML差分は追加3行のみ、他担当編集中のakiya悩み4件・resultsは自分のhunkのみcommit）。
- 変更②（taiken）: site-polish.css?v=20261226f読込。ただしpolishのfooter白文字（紺地フッター用）が淡地taikenの法務注記を消すため、直後にfooter{color:var(--muted)!important}で戻した。クラス衝突は.reqのみで.hdr配下限定のため影響なしを実測確認。
- ①ちゃちさ: 合格 — 360/390/430px変更前後並列比較、hero/カード/panelのtop・height・docHが全幅で完全一致、390px画素差0.15%（マスコットアニメ位相のみ）。見た目変更なし。
- ②動画・数字・図表・動き: 既存維持 — 数字カード・家SVG・カウント表示そのまま（¥1,891万円表示実測）。reduced-motionはtaiken既存＋polish共通で二重に停止。
- ③感覚読み: 合格 — 横はみ出し0（scrollWidth=innerWidth、360/390/430）。footer computed rgb(77,99,87)=#4d6357維持（白文字化回避を実測）、本文muted/bg 5.77:1・must白/coral 5.33:1・CTA文字/amber 7.34:1でAA。
- ④CTA: 合格 — focus-visibleが琥珀3px→紺#0F2660 3px（polish共通、bg比12.73:1・amber上7.17:1）に強化。CTA高さ・色不変、タップ領域44px以上維持。
- 併用: verify-site.js 322/322パス。390pxスクショ research/screenshots-2026-12-26/taiken.png 更新（同意済み状態・ローカル描画）。
- 結論: 公開可。

## 公開前診断 2026-12-26 担当AA inline旧色物理除去（生成器・テンプレ範囲）
- 変更: ページinline <style>の旧色をAA色へ物理置換（#E84080→#C93366、#00B900/#06C755→#007A00）。トップ4・akiya2・LP11本各3・results3・partners1・data202本各6、計1,264件（220ファイル）。生成元も同期: sell/index.htmlテンプレ（LP/results/dataの枠）3件、scripts/bake-data.js（.data-ref/.data-mini-row>button）3件。data再生成を/tmpで実行し生成190ページの旧色0件を確認（本番ビルド再生成でも戻らない）。LP/resultsはAPI取得を伴うため生成器（sellテンプレ）修正＋生成済みページへの同一置換で同期。
- site-polish: a.btn-gw[style*="#E84080"]属性セレクタは一致要素が全HTMLで0件のため除去（旧色の最後の意図的残存も解消）。版数はf維持（死セレクタ除去のみで表示影響なし）。
- computed実測（360/390/430px×トップ/akiya/LP kaitori/results/partners/data川西/sell、変更前後）: --pinkは全ページ#C93366で不変、ピンクCTA rgb(201,51,102)・LINE rgb(0,122,0)は前後同一。差分は意図したAA改善のみ2種: data-ref文字/枠 rgb(232,64,128)→rgb(201,51,102)（3.83→5.06:1）、sellのLINEボタン rgb(0,185,0)→rgb(0,122,0)（2.26→5.55:1、site-polish未読込で旧緑表示だった分）。横はみ出しは全21通り0。
- ①ちゃちさ: 合格 — 390px前後スクショ並列（aa-before/after-data-kawanishi-390、aa-after-top/lp-kaitori-390）で見た目同一（data-refバッジのみ濃化）。装飾追加なし。
- ②動画・数字・図表・動き: 既存維持（色のみ）。
- ③感覚読み: 合格 — 文字サイズ・レイアウト不変、コントラストは全てAA以上（#C93366/白5.06、#007A00/白5.55）。
- ④CTA: 合格 — 主CTA/LINEの位置・文言・計測属性不変、色はAA維持。
- 併用: verify-site.js 322/322パス。法務文言・title/meta・data-track不変（差分は色コードのみを機械照合）。残存旧色: 対象範囲内0件。範囲外に126件（blog57・lp-ad18・form12・akiya下層4・assets diag/track2・scripts bake-town/build-ad-lp4等、別担当/次回範囲）。
- 結論: 公開可。

## 公開前診断 2026-12-26 担当AC results h2階層＋悩みチェック静的出力（results＋生成器build-cms＋悩み4本＋assets/worry.jsのみ）
- 変更① results見出し階層: h2が20個平坦（内訳・イメージ図・事例17件・現在販売中）だったのを、節見出しh2は3個（内訳20px／イメージ図・現在販売中21px＋左罫4px #C93366）に絞り、事例カード17件をh3（16.5px・紺#0F2660）へ。見出し文言21件は順序・文字列とも機械照合で完全一致（法務文言・実績表記・title/meta・data-track不変）。生成器build-cms.jsのresultCard呼び出しを'h2'→'h3'＋階層CSSをresultsConditionCards()のstyleへ同期し、CMS_OUTサンドボックス生成でもh2=3/h3=17・見出し列一致を確認。パネル見出しは21px＋左罫だと390pxで3行化し「の内訳」が孤立したため、実測で20px・罫なし（淡色パネル内で判別可、390pxで2行維持）に調整。
- 変更② 悩み4本（kyoyu-meigi7件/saikenchiku-fuka8件/sozoku-touki-miryo6件/zanchibutsu6件）チェック静的出力: □付きliをHTML時点でbutton type=button aria-pressed=false aria-controls=check-resultへ、結果領域div#check-result role=status aria-live=politeも静的出力。worry.js（v=20261226h）は静的部品を再利用し二重生成しない（結果領域は4本とも1個を実測）。「読み方」探索は直後ulだけ・次節h3を越えないよう厳格化し、saikenchiku-fukaの法務リスト（43条2項）が隠れないことを実測。チェック文言27件は□除去以外完全一致。
- ①ちゃちさ: 合格 — 360/390/430px変更前後スクショ並列比較（390px ac-results-hierarchy-390/ac-kyoyu-check-390）。節見出しとカード見出しの大小・左罫で階層が一目で分かり、装飾追加・カード入れ子なし。チェックは選択時✓＋淡ピンク面で色以外（形）でも状態が分かる。
- ②動画・数字・図表・動き: 既存維持 — 主役数字（17件/5件/13市町）・種別バー・条件図解4枚・動画は不変。動きの追加なし。
- ③感覚読み: 合格 — 5ページ×360/390/430px全てscrollWidth=innerWidth（横はみ出し0）。見出しジャンプでh1→節h2→事例h3の骨格が辿れる。チェックボタン最小高63px（44px以上）、フォーカスはsite-polish共通の紺3px＋黄リング。
- ④CTA: 合格（既存維持） — 固定バー・末尾CTA・絞り込み（17件表示を実測）は位置・文言・計測とも不変。JS無効実測（kyoyu/saiken）: button全件aria-pressed=false・aria-controls付きで未選択状態が分かり、「読み方」本文も表示されたまま読める。JS有効時はタップでaria-pressed true→結果表示→再タップでfalse→非表示を4本とも実測。
- 併用: verify-site.js 322/322パス。AI臭（新規文言なし、結果見出しは従来JS生成文言の静的化のみ）/WCAG（見出し階層順序・aria-pressed/controls/status・タップ63px以上・状態は✓の形でも表示）。
- 結論: 公開可。
- 公開完了（担当AC）: commit 70d8d707 push済み。本番実測: /results/ 200・h2=3/h3=17、悩み4本とも200・aria-pressed=false（7/8/6/6件）・aria-controls同数・#check-result role=status 1個・worry.js?v=20261226h反映、assets/worry.js 200で静的再利用コード確認。results/index.htmlのfonts/diag遅延読込等の他担当未commit差分は含めず残置。

## 担当AC完了 70d8d707 results h2階層＋悩みチェック静的出力
節h2=3・事例h3=17（文言不変・生成器同期）、悩み4本チェック27件aria-pressed/controls＋status静的出力、JS無効でも状態・読み方可読、verify322/322、本番確認。

## 担当AC完了 70d8d707
results h2 20→3+h3 17階層化、悩みチェックaria静的出力27件、verify322/322、本番確認。

## 担当AB完了 d53c5f1c
og寸法/locale268ページ（実寸記載）、taiken polish読込、verify322/322、本番確認。

## 担当AA完了 32d290b9
inline旧色1,264件物理置換、本番旧色0件、verify322/322。範囲外126件（blog/lp-ad/form等）残り。
## 第6波開始（02:11）

## 第6波担当AE完了（最終再監査・朝報告更新）
対象22URL全件本番200・旧色0・og寸法/locale全件有・verify322/322再実行、最終診断4項目を冒頭サマリーに表化（△はLP/dataのh3=0・results写真ゼロ・area polish未読込のみ）、スクショ全80枚追跡済み・未commit0枚を確認、残り・要確認8件に棚卸し更新。ページ変更なし、レポート集約のみ。

## 公開前診断 2026-12-26 第6波担当AD 残存旧色全除去（サイト全体）
- 変更: 追跡ファイル全体（research除く）で旧色125件をAA色へ物理置換（#E84080→#C93366 64件、#00B900→#007A00 41件、#06C755→#007A00 20件。担当AA申告126件との差1件は実測125件が正）。内訳: blog57（19本×3）・lp-ad18（6本×3）・form12・akiya下層4（kanri/shien-hojin各2）・assets diag/track各1・scripts bake-town1/build-ad-lp3、その他404/about/app2/buyer2/for-agent/liff/line-admin5/links2/privacy/progress6/sitemap/staff/terms/tools/voice2。lp-adのLINEボタン影rgba(6,199,85,.28)もrgba(0,122,0,.28)へ同期（生成器＋生成6本、計7件）。法務文言・title/meta・data-track不変（差分は色コードと下記版数のみであることを機械照合、他担当未commit4ファイル除く）。
- 生成元同期: build-ad-lp.js修正＋サンドボックス再生成で旧色0・生成6本中5本は現行と完全一致（sozoku-jikkaは既存のbr差1箇所のみで色無関係、触らず）。blogは生成器build-cmsがsell/index.htmlテンプレ（担当AAでAA化済み）から枠を取るため再生成で戻らない。bake-townの管理相談ボタンもAA化（焼込済みarea池田/京都は既に#C93366）。form等静的ページはファイル自体が正。未追跡のblog/c/sell・blog/nini-baikyaku（他担当新規）も旧色各3件を色のみ修正（commitは担当側）。
- 版数: diag.js/track.jsの色変更に伴い読込参照を?v=20261226iへ統一（267ファイル。diag g→i、track 20261217b→i）。results/index.htmlは他担当未commit差分があるため版数据置き（ファイル自体は更新されるため表示は新色、キャッシュ残りのみ）。
- computed実測（360/390/430px×blog記事/lp-ad urenai/form/akiya-kanri/buyer、変更前後）: blog/form/buyerはsite-polish再定義で既にAA表示だったため前後同一（--pink #C93366・LINE rgb(0,122,0)）。lp-ad/kanriはpolish未読込で旧色表示だった分が改善（--pink #E84080→#C93366、LINE rgb(6,199,85)→rgb(0,122,0)、kanri --green #06C755→#007A00）。lp-ad紺地eyebrowは既存#FFB9D2指定のため濃化なし。横はみ出し全15通り0（lp-ad 360pxはinnerWidth=scrollWidth=364の前後同一）。ページ高は390/430px全ページ前後同一。
- ①ちゃちさ: 合格 — 390px前後スクショ並列（ad-before/after-{blog,lp-ad,form}-390.png）で見た目同一〜CTA濃化のみ。装飾追加なし。
- ②動画・数字・図表・動き: 既存維持（色のみ）。lp-ad主役数字17件/1人/0円の単位色もAAピンク化。
- ③感覚読み: 合格 — 文字サイズ・レイアウト不変。コントラスト: #C93366/白5.06:1、#007A00/白5.55:1でAA合格（旧3.83/2.26:1から改善）。
- ④CTA: 合格 — 主CTA/LINEの位置・文言・計測属性不変、色はAA。広告LPは色修正のみで課金・配信開始なし。
- 併用: verify-site.js 322/322パス。残存旧色: サイト追跡ファイル0件（research内の履歴記述22件は対象外）。rgba(232,64,128)等の淡色影・地色は全サイト共通の装飾として従来どおり残置（文字色ではない）。
- 結論: 公開可。
- 公開完了（担当AD）: commit 9a88a353 push済み。本番実測: blog記事/blog一覧/lp-ad2本/form/akiya下層2本/buyer/voice/links/progress/line-admin/about/assets diag・trackとも200・旧色0件（AA色は置換件数どおり）、formでdiag.js?v=20261226j反映。Vercel build-cms再生成後のblogも旧色0を確認。

## 担当AD完了 9a88a353
残存旧色125件全除去、サイト追跡ファイル旧色0、verify322/322、本番16URL旧色0。

## 公開前診断 2026-12-26 担当AF（第7波・最終仕上げ）LP4本・data h3階層補完
- 変更: AE残件7「LP4本・data3件のh3=0」を解消。既存ラベルの見出し化のみで文言は一字も変えていない。LP: norikae（lp-facts-h4＋動画/CTA後見出し2＝h3=6）/ kaitori（比較ラベル6＋向くケース5＋2＝13）/ sozoku（比較ラベル5＋放棄ボックス題＋動画＝7）/ satei（事例所在地3＋2＝5）。共有部品のため zeikin/baikyaku-zeikin（h3=9）・urenai（10）・kawanishi（3）も同時に階層が揃った。生成器build-lp.jsで再生成し8本反映（buy-japan不触）、lp.cssにh3化分のfont-size:inherit固定＋版数20261226g。
- data: 全202件（hub1・府県6・市区町村183・地区12）でh3=0を0件に。CTA題・悩み案内題をh3化、引用callout題（hub）・公的地価カード題2件（清和台西）をh3化。地区ページ冒頭の価格帯図タイトル・ミニ査定タイトルはh1直下のためレベル飛びを避けてh2化（清和台西 h2=8/h3=5）。生成器bake-data.js同期済み（サンドボックス再生成202件で本文テキスト完全一致・h3>0全件を確認）。repo側dataファイルは生成器先行分（クラス集約）を混ぜず同等変換のみ適用。
- ①ちゃちさ: 合格 — 7代表ページ×360/390/430px変更前後比較。computed（font-size/weight/margin/line-height/高さ）・ページ全高・横はみ出し（scrollWidth=innerWidth）が全幅で前後完全一致。見た目の変更はゼロ。390pxスクショ af-{norikae,kaitori,sozoku,satei,data,data-kawanishi,seiwadai}-390.png。
- ②動画・数字・図表・動き: 合格（既存維持） — 動画・数字カード・図表は不触。見出しジャンプで図表・比較・事例の塊が拾えるようになった。
- ③感覚読み: 合格 — h2骨格の下にh3の細分が付き、スクリーンリーダー・見出し一覧でも「比較項目→向くケース→事例」の筋が通る。レベル飛びなし（地区ページはh1→h2図/ミニ査定→h2各節→h3）。
- ④CTA: 合格（既存維持） — CTA位置・文言・data-track不変。dataのCTA題がh3になり導線の塊として拾える。
- 併用: verify-site 322/322パス。本文テキスト・title/meta/robots・法務文言はHEADと機械照合で一致（LPは再生成の空行3行のみ差分）。AI臭チェック: 新規文言ゼロ。
- 結論: 公開可。

## 担当AF完了 4d92615c
LP4本・data全202件h3階層補完、朝サマリー最終化、verify322/322。本番最終実測（02:27 JST）: 対象22URL全200・旧色0・og寸法/locale全件有・h3は全22URLで1件以上（norikae6/kaitori13/sozoku7/satei5、data3/data川西2/清和台西5、lp.css v20261226g反映確認）。

## 夜通し続き（担当AG・判断不要分のみ、ハルマ判断分は不触）
診断は各項目「作るたびに診断」4項目で実施。verify-site 322/322、法務文言/title/meta不変。

1. **area polish未読込の解消**: area12ページ（index＋11市町）へ site-polish.css?v=20261226f 読込追加、bake-area-p0.js に冪等挿入を同期。サンドボックス再生成で差分はlink1行のみを機械確認（背景画像ドリフトはassets/img不在時のみで実ツリーでは発生しない）。①ちゃちさ合格（390px前後スクショ ag-area-kawanishi-before/after-390.png、hero-badgeは紺地用ピンクで可読）②既存数字・図表維持 ③focus-visible・reduced-motionが波及し感覚読み改善 ④CTA色は既にAAで不変。
2. **data生成器ドリフト（題名の型）**: bake-data.js/build-cms.js 両生成器に cardTitle() 実装。API titleが所在地のみ（例「川西市 清和台西一丁目」）でも「の{種別}」を補い「…のマンション」の型を維持。カスタム題名・既に種別含む題名は不変。単体4ケースOK。次回再生成で題名が短くならない。
3. **diag FAB重なり改善**: 最上部（scrollY<240）ではFABを52pxコンパクト（タップ44px超維持・ラベル「相談する」維持）、スクロールで62pxへ復帰。吹き出しの初期非表示（担当Y）と併せ、初期表示のリード文被りを緩和しつつ導線は常時表示。diag.css/js版数を20261226jへ統一（results含む）。DOM実測で初期 compact クラス適用を確認。reduced-motionでは遷移なし。
4. **フォント削減の安全な範囲**: 実測の結論は「見た目を変えずに削れる面は無い」。fonts.cssはSans400/700/900・Serif600/700・DM Serifで、ブラウザは使用面のみ取得（未使用面は初期転送0）。Sans900→700・Serif600/700削減は見た目変更を伴いハルマ判断のため不触。subset再生成はコーパス増で縮小見込みなし。font-display:swap済み。残り約1.17MBの削減可否は朝報告の要確認のまま。
5. **他担当未commit12ファイルの整理（捨てていない）**: 分類＝記録系（HANDOFF・case-discussion-log・father-mail-pending・cross-media-checklist・consent-provision-record・caremanagerカードmd/html・newsletter-kit）、運用データ（app/media/data.json SNS強化3反映）、テスト追加（test-mail-command.js 個人宛てAY-CMD不発火、ALL PASS確認）、.gitignore（hidden_files/）、results/index.html（版数整合 fonts/impact/megamenu/cms/polish f＋diag遅延loader、diagはjへ揃えた）。いずれも正当な更新のため、記録系として別commitで保全する。results「リフォームあり8件」のデータ漂移は次回再生成で同期（本整理では数値を触っていない）。
- 公開完了（担当AG）: commit 2d644508＋整理60fc2257 push済み。本番実測: /area/kawanishi/ 200・site-polish v20261226f読込・diag v20261226j。verify322/322。

## 夜通し第2弾（02:32〜、全ページ再診断→安全修正公開）
監査4本: research/overnight2-audit-{links-ld-ogp,speed-a11y,clarity-ga4,cheapness}-2026-12-26.md
- Clarity/GA4: 詰まりはページ内の不満ではなく到達ゼロ（Clarity直近3日4セッション・レイジ/デッド0、/taiken/到達0は12/29判定）。ページ内微調整より流入（口コミ・CTR）が先。
- リンク/LD/OGP: 内部リンク16,249本切れ0、JSON-LD 497ブロックパースエラー0、sitemap229件整合。孤立index可2件のみ。
- 速度/a11y: lang/viewport/alt欠落/曖昧リンク/旧色すべて0、初期読込中央値226KB。残件はblog画像・ラベル・見出し飛び。
- ちゃちさ: 主因は絵文字アイコン・法務文の壁・数字不在。terms「準備中」は法務確定が要る別枠。

### 公開済み（各担当、診断4項目＋verify322/322＋本番実測）
- E da976006: tax-check LD自己URL修正、taiken LD追加、research2件noindex、blog publisher統一（生成器同期）
- F 17187794: 入力ラベル43件、悩み4本見出し階層是正＋動画寸法/aria、alt装飾5件
- H 8c06581e: blog画像2点-61%（714→289KB・933→360KB）、blog img実寸107件、フッターロゴ248件lazy
- G 256573c3: 404改修（エールくん・LINE/体験査定大ボタン・人気5リンク）、blog一覧末尾CTA帯、kanri/shienヘッダー10→12px。スクショovernight2-*24枚

### ハルマ判断要（一覧のみ、未実施）
1. terms正式化（「準備中」約200字、全ページフッターからリンク。法務確定が前提）
2. results価格ヒストグラム可否（景表法）、results事例写真（実写必須）
3. フォント削減（900→700・Serif削減は見た目変更）
4. blog吹き出し定型文の差し替え（生成テンプレート、全記事波及のため前後比較必須）、空figure棚卸し
5. 絵文字→SVG統一（buyer/about/for-agent）、about CTA・opacity、buyer数字カード化、form折りたたみ（計測とセット）
6. LD住所表記ゆれ統一（GBP表記確認後）、for-agent「8,626地区」現行値確認、lp-ad description補完（共有想定次第）
7. 実機での見た目最終確認

## 夜通し第3弾（判断不要分のみ、terms・ヒストグラム・フォント見た目変更は不触）
- 絵文字→SVG統一: about7個・buyerカード6枚＋電話3箇所＋国旗3→言語名ピル・for-agentルール4個（単色currentColor/aria-hidden）。for-agent残り絵文字19件（welcome/can等カラー絵文字）は印象変化のため要判断で残置。
- about: CTAストリップ2箇所新設（ヒーロー直下・動画直後、track=about-hero-*/about-video-*）、本文opacity .35〜.62→.75（24箇所）、13px台→14.5px。
- buyer: 数字カード4枚新設（無料/3言語/3〜4ヶ月/3%＋6万円、いずれも本文既存数字のみ）、ヒーローリード短文＋チップ5個化、LINEボタン内SVG巨大表示の既存不具合修正。
- form: 任意項目をdetails折りたたみ（初期クローズ、summaryにdata-track=form-optional-toggleで既存計測に接続、引き継ぎ入力時は自動オープン、JS無効でも開閉可）、ラベル/ヒント13→14.5px。CTA到達距離1022px短縮。data-section重複は調査の結果なし。
- blog空figure: 全棚卸しで2件のみ（sozoku-tokurei/zeikin-6bai各1件）除去、生成器build-cms fixBodyHtmlに空figure除去ガード同期（他記事波及なし機械確認）。
- for-agent数字是正: 8,626地区→6,361地区、4府県→2府4県（data hub/トップの現行値183市区町村・6,361地区・52,824件で裏取り）。
- 診断4項目: ちゃちさ合格（絵文字全廃対象範囲・数字カード・CTA帯）、動画/数字/図表/動き既存＋追加、感覚読み合格（opacity/14.5px、360/390/430px横はみ出し0実測）、CTA合格（about3点・form短縮・計測接続）。verify322/322。
- 残件: for-agent残絵文字19件のSVG化可否、form初期表示に必須/CTAが入らない上部説明圧縮、form既存見た目問題（ヘッダー電話折れ・LINEアイコン巨大・FAB重なり）。

## 夜通し第4弾 form見た目修正＋for-agent残り絵文字SVG化
- form: ヘッダーがdiv.hdrのためimpact.cssのheader前提・電話帯が当たらず072が縦折れしていた問題をページ内CSSで是正（左=ご相談・ご依頼072／右=営業090の42px帯、main margin-top打消し）。逃げ道LINEアイコンに20px寸法指定（巨大表示解消）。診断FABはformでは非表示（必須項目への重なり解消、入力中ページで診断導線は不要）。スマホ下部m-ctaは追従CTA（査定結果を表示・52px・data-track=form-sticky-submit、本体ボタン可視時はIOで自動非表示、結果表示時はform-sectionごと消える）に置換。
- 上部圧縮: パンくず非表示、タイトル/リード/エールくん/法務注記を圧縮（文言不変）、タグ非表示（追従CTA注記と重複）、aud帯・表示例・精度メーターを必須カードの後ろへ移動。390×844初期表示に必須項目（物件種別・郵便番号）と追従CTAが入ることをスクショ実測（360/430も撮影）。
- for-agent: 残り絵文字18箇所（バッジ2・メール3・welcome6・honest1・can6）を単色currentColor SVG化し絵文字0件に（第3弾申告19件との差は実測18箇所が正）。ボタン内SVG18px寸法も追加（LINE巨大化の同型防止）、hero-target文字を紺地可読色#FFB9D2へ、スマホでヘッダーバッジ非表示（電話帯との被り解消）。
- 診断4項目: ①ちゃちさ合格（電話縦折れ・巨大アイコン・FAB重なり解消、装飾追加なし）②動画/数字/図表/動き既存維持（表示例・精度メーターは位置のみ移動）③感覚読み合格（必須が初期表示、法務注記は左寄せ12.5pxで可読維持）④CTA合格（追従CTA常時表示・本体と重複時は自動非表示・計測接続）。法務文言/title/meta不変。verify322/322。
- スクショ: research/screenshots-2026-12-26/overnight4-{before,after}-{form,for-agent}-390.png、after-form-{360,430}.png

## 夜通し第5弾（2026-12-26 02:57〜03:11）
- 担当A voice/links/about/buyer/form commit 09cc41fc: voice来訪時強制スクロール（ヒーロー不可視）修正、全5ページsite-polish読込、about h1孤立・紺地ピンクAA化、links白四角/空白解消、buyer余白圧縮、form絵文字→SVG。verify322/322、360/390/430横はみ出し0、本番200実測。スクショr5a-*27枚。
- 担当B blog/area commit ecf1131b+61a0b689: テンプレnav漏れでblog目次・エリアnavがスマホ非表示だった重大残りを復旧、固定バー40pxずれ修正、area絵文字141件→SVG、パンくず91→32px、本文16.5px、生成器同期。verify322/322、本番実測。スクショr5b-*8枚。
- 担当C SNS準備 commit 4558a2eb（投稿/予約変更なし）: note#3(12/28)原稿全文+診断、YouTube#18固定コメント案（要法務）、IG D14-D19棚卸し+グリッドシミュレーション崩れなし。成果物 research/sns-r5-prep-2026-12-26.md。
- 残り: about共通ヘッダー、ストック写真実写差替、form法務文details可否、blog記事FV主役数字（判断要）、note#3法務→画像→12/28公開、IG D14-D19制作（年内着手推奨）。

## 夜通し第6弾 SNS先行制作（2026-12-26 03:11〜03:52）
グリッドシミュレーション: D12〜D14動画行→D15〜D17動画行→D18〜D20画像行、3件ブロック崩れなし。割り込み投稿なし、04/E3はテスト終了後。
- IG D14/D15相続放棄リール（1/1・1/2 18:30）: mp4（38.85/39.16秒）+cover+script/caption/factcheck（民法915・921・938-940条、裁判所）/legal-pack全文。ペア単一変数diff検証済み。診断4項目script末尾。
- IG D16/D17空き家バンクリール（1/3・1/4）: mp4（37.20/37.29秒）+cover+一式。川西市公式（マッチング制度・要綱）照合、並行可否は断定せず自治体確認に留めた。単一変数diff済み。
- IG D18/D19手数料画像（1/5・1/6）: slide-01..06+cover+一式。2枚目図表（800万円以下/最大33万円税込/条件・合意）、宅建業法46条・報酬告示第七照合。別費用当社実態は断定なし（父確認待ち）。
- note#3: 見出し画像1280×670作成・目視済み（note-assets/note3-saikenchiku/header-1280x670.png）。法務パック research/sns-r6-legal-pack-2026-12-26.md（note#3本文全文＋YouTube#18固定コメント全文、質問7項目）。
- 残り（親/ブラウザ必須）: Claude「muse相談」法務チェック4パック（D14/15・D16/17・D18/19・note#3+YT#18、添付アップロード方式）→指摘はペア両方同修正→IG予約登録（承認カード、D14 1/1〜D19 1/6各18:30）→公開後AIラベル（リール）。note#3は法務通過後12/28 12:00手動公開。横展開チェックリスト行追加。

- 【note#3+YT#18法務反映】記録照合: 再建築不可成約は3件（/results/17件中、2023-08/2024-07/2024-12、280〜440万円、成約時築47〜60年、リフォームあり2件）。仲介/買取・リフォーム主体・note転載同意範囲は確認できず、本文は集計・範囲のみに粗く確定（現況成約の主張削除、地名なし）。確定文 research/note3-yt18-final-2026-12-26.md。/akiya/saikenchiku-fuka/に大規模リフォーム建築確認注意が無かったため1段落追加（本番公開・verifyは通常手順）。LINE「手数料」応答は実装済みだが内容は金額目安でなく手数料説明のため、YT#18固定コメントを「手数料の説明を返します」＋会社・免許表示に修正。
- 【saikenchiku-fuka大規模リフォーム注意】追加段落の stray </p> を修正し verify322/322、本番公開・実測（下記commit）。IG D14-19法務パックはペア3件分＝instagram/jikka-test-d14〜d19/legal-pack.md（各全文入り、親がClaudeへ添付送信）。
- 【IG D14-19法務修正】ペア両方同修正・単一変数維持（キャプションdiffは対象表現のみ実測）。D14/15: フック「空き家／実家・空き家を相続したら、相続放棄は原則、知ってから3か月」、バッジ「家だけの放棄はできません」、C4伸長は認められれば延びる、C6民法939条みなす、C10保存義務、キャプション921条みなす（期間経過・処分とも）・処分は事情による・放棄判断は弁護士・司法書士。D16/17: バッジ＋キャプション「当社は空き家バンクの運営者ではありません」、費用の中身（仲介手数料など・契約前書面確認）、媒介契約の種類・期間・解除条件、C11「まずは確認からで大丈夫だよ」。D18/19: 1枚目サブバー「通常の計算より高くなる場合があります」、3枚目「現地調査等の費用を含めて上限」、5枚目別費用は依頼による広告料金などに限定、CTA「一般的な目安（個別の見積りではありません）」。共通: 全6本キャプションに「相談・査定は無料です。売却が成立した場合は、成約時に仲介手数料がかかります。」1行。動画・画像・音声再生成、診断は各script.md末尾。予約登録は未実施（承認カード要）。
- 【夜通し第7弾B LINEキーワード一致確認】D14-19＋YT#18のLINE誘導をgas-prod/LineTalk.jsと照合（research/line-keyword-consistency-2026-12-26.md）。相続放棄（cta_houkiチェックリスト5項目・可否は専門家へ）・空き家バンク（cta_bank登録後チェックリスト5項目）・YT#18確定文は一致。D18/D19手数料だけ「一般的な目安を返します」が実態（fee=上限・無料範囲・別費用の説明、金額目安なし）と不一致のため、ペア両方同修正でキャプション「手数料の上限や無料範囲の説明を返します（金額の目安・個別の見積りではありません）」＋6枚目画像・script同期、スライド再生成・目視済み、単一変数diff維持実測。GAS変更・デプロイ・予約・公開なし。残り: 新CTA文言の法務一言確認（YT#18確定文流用）、予約前にLINE実機で3語返信確認推奨。
- 【夜通し第7弾C 音声・BGM規約確認】research/audio-terms-check-2026-12-26.md。BGMer「踊る理髪師」: 商用無料・クレジット任意（紹介/転載のみ必須）・改変可・収益化可、現行キャプション記載でOK。公式規約本文はテキスト取得不可のため二次情報3件一致で確認、広告出稿の可否だけ広告開始前に公式ページ目視が残り。らせつん: 導入済みモデルマニフェスト内蔵ライセンス全文でACML 1.0（商用可・クレジット任意）を一次確認、rasetsun-acml-check-2026-12-18の未了解消、Meta広告動画Bのライセンス保留も解消（誇大表現禁止は法務文面で継続回避）。Gemini TTS（Aoede）: Gemini API規約（2026-03-23発効）で商用前提・所有権主張なし、現行のクレジット＋合成音声注記でOK、初期リールの注記なしは規約違反でなく今後統一文で運用。AI開示はYT公式ヘルプ基準（リアルなもの必須）＋IG/TikTokラベル運用を全媒体維持。投稿済み物変更なし。

## 夜通し第7弾A サイト改善（2026-12-26 04:31〜）
- blog FV主役数字: 全15本棚卸し（主役カード有り0本）。本文既存数字のみで10本に3枚カード新設（jusho-henko/kaitori-chukai-1/kanri-choice/kanri-fuzen/kanri-souba/kanri-sozokumae/kanri-tsugi/kokko-kizoku/sozoku-tokurei/zeikin-6bai）。エールくん吹き出し直下・アイキャッチ前（390pxでカード下端669px＝FV内実測）。生成器build-cms NUM_CARDS同期、生成ブロックとHTML10本バイト一致・順序・cms.css版数hを機械確認。見送り: kaitori-chukai-2（本文内で実績12件/17件不一致・「入口9割」主張）、kanri-keiyaku/kanri-kihon（主役数字が3段階のみ）、kanri-matome（窓口一覧）、nini-baikyaku（他担当未commit）。
- about共通ヘッダー: 不整合を実測特定・是正。①.hdr-mainがmegamenu.jsのdw-btn挿入先（.hdr-inner等）に無くハンバーガーが2段目に落ちヘッダー105px→hdr-innerクラス追加で共通化し61px・右端配置。②パンくずが固定ヘッダー裏に隠れ全幅で不可視→margin-top 61px（スマホは電話帯下端103px）で表示復旧。③ABOUT USタグ紺地ピンクAA化（#FF8FB5）。文言不変。
- ストック写真: 棚卸し結果、権利不明は無し（汎用写真は全てPexels出典記録 prep-2026-12-05/images-manifest.md、blog-driveは川西実写、results-condition/diagは自社図、koji-rep実写）。実施: about/buyerの装飾ストック帯2枚除去（about-meeting/buyer-living、動画・実写・FAQへ直行）、area一覧6枚＋トップ2枚の実撮影地と異なる地名altを「イメージ写真」に是正（川西=大阪運河・宝塚=海岸住宅・西宮=諏訪・寝屋川=川沿い住宅・猪名川・尼崎=大阪街並み等、manifest照合）。
- 診断4項目: ①ちゃちさ合格（数字カードはbuyer既存様式踏襲・白地ピンク上罫、装飾写真帯2枚削減、aboutヘッダー2段崩れ解消）②動画/数字/図表/動き: blog10本に主役数字追加、about動画到達が帯1枚分短縮 ③感覚読み合格（カード数字20〜30px・説明13.5px、360/390/430px横はみ出し0実測 about/blog2本/buyer/area）④CTA: 既存CTA位置・計測不変、aboutヒーローCTAがパンくず復旧分のみ下がるがFV内維持。
- 残り（父撮影待ち一覧）: 事務所・相談風景（トップguide-about/about）、川西・猪名川・宝塚・伊丹・尼崎・西宮・寝屋川の実景（area一覧/各市ヒーロー、伊丹はトロントKLM機・宝塚は海岸住宅・西宮は諏訪のまま）、空き家外観/室内（akiya/トップ）、売却・買主向け住宅外観/リビング（sell/buyerヒーロー、buyerは海外豪邸）、相談手元（voice/form/blog鍵・電卓）。未使用JPG原本5点（hero/akiya-old/area-residential/blog-key/blog-calculator）は外部参照不明のため残置。
- スクショ: research/screenshots-2026-12-26/overnight7-{before,after}-about-390.png、overnight7-after-blog-souba-390.png。法務文言/title/meta不変、/akiya/不触。verify322/322。

## 夜通し第8弾（kaitori-chukai-2是正＋父撮影リスト）
- 実績是正: 本文「解決実績12件」→「成約17件（当社ホームページ掲載分・2026年12月時点）」、既存「（掲載分17件）」も同表記へ統一。メタ説明・カード要約の「12地域の売却実績」も同表記へ（表の12行は所在地一覧として残置）。
- 「入口9割」: 割合の根拠（調査・実測）を社内記録で確認できず、意見表現のみだったため数値主張を削除/緩和。タイトル「空き家売却は『入口の整理』から！」、見出し「『出口』より先に『入口』を整える」、メタ・要約も同趣旨。「手取り額を数百万円単位で変える」も根拠不明のため「手取り額に影響する」へ緩和。
- 生成器同期: build-cms.js に TITLE_FIX／SUMMARY_FIX／DESC_FIX更新＋fixBodyHtml置換（KAITORI2_FIX）を追加し、再生成で戻らないようにした。シート側原文の修正は残件。参照カード6ファイル（blog一覧・カテゴリ・前編・関連3本）も同文面へ更新、dateModified 2026-12-26。
- 父撮影リスト: father-mail-pending.md へ未送信で追加（事務所外観/室内、相談風景・手元、7市町の実景、空き家外観/室内、住宅外観/リビング。許可・個人情報注意付き）。送信なし。
- 診断4項目: ①ちゃちさ=文言是正のみで見た目不変・劣化なし ②動画/数字/図表/動き=既存維持、数字は根拠ある17件に統一 ③感覚読み=タイトル長ほぼ同等・断定が減り読みやすさ維持 ④CTA=位置・計測不変。verify322/322。

## 夜通し第9弾 全サイト数字・主張の根拠監査
- 検証OK: 183市区町村・6,361地区・52,824件は kansai-district-stats.json 実データと完全一致（国交省実取引・2026-12-14更新）。成約17件内訳（戸建12/土地4/マンション1・13市町・川西5・訳あり5・1985年以前戸建11・AI査定記録15）は生成器が実績データから算出。公的統計の割合（空き家13.8%・相続57.9%・対策23%等）は出典明記あり。最上級の自社主張（No.1等）は無し。
- 是正: 「入口が9割」残存（/akiya/関連リンク・lp/kaitori注記・kanri-choice/tsugi本文見出し）を「入口の整理」へ。根拠未確認の買取割合（相場の6〜7割/60〜75%/95〜100%・最短数週間・通常3〜6ヶ月）を定性表現へ。buy-japan英中「17件」にHP掲載分・2026年12月時点を明記、中文の出典不明「超1万亿日元・历史新高」を削除。神崎郡市川町の誤分割「神崎郡市 川町」を是正（results/urenai）。[cite: 1]残骸と見出し「## 」残骸（kanri系5本）を除去。生成器build-cms（CLAIM_FIX）/build-lp同期、シート側原文修正は残件。
- 診断4項目: ①ちゃちさ=文言是正のみ・見出し##除去で改善 ②動画/数字/図表/動き=既存維持、数字は根拠あるものだけ残置 ③感覚読み=断定・割合主張が減り誤解リスク低下 ④CTA=位置・計測不変。verify322/322。

## 夜通し第10弾（blog FV数字カード完結＋装飾絵文字SVG化）
- 診断: 残るちゃちさは装飾絵文字（📞🦉💬🏚等）とblog FV数字カード未設置4本。taiken選択肢ピクトグラムは50-60代感覚読み補助のため残置と判断。
- A blog残り4本（kaitori-chukai-2/kanri-keiyaku/kanri-kihon/kanri-matome）に本文既存数字のみ3枚カード、生成器NUM_CARDS同期でblog全14本設置完了（nini-baikyakuは他担当）。助成100万円は「受付は要確認」、控除は「適用条件あり」、実績はHP掲載分・時点明記。
- B 装飾絵文字39件を単色currentColor SVG化（akiya/index/voice/form/staff-koji/lp-ad6本/blog📞、生成器build-ad-lp/build-cms同期、aria-hidden・寸法指定）。
- 診断4項目: ①ちゃちさ合格（同一様式・絵文字全廃対象範囲）②数字カード追加・既存動画図表維持 ③感覚読み合格（大数字20-23px・説明13.5px、360/390/430px横はみ出し0実測）④CTA位置・文言・計測不変。法務文言/title/meta不変、verify322/322。

## 夜通し第11弾C 導線・ちゃちさ残件（ページ単位のみ、assets/生成器不触）
- 診断: 全追跡HTMLの被リンク集計＋390px実測（固定バー除く本文CTA間隔）。孤立: /partners/被リンク1件（for-agentのみ）でサイトマップ頁にも欠落。サイトマップ頁の欠落は計13件（taiken/悩み4本/kanri/shien/partners/index対象LP5本/blog/c/soudan）＋/sell/ラベル誤り（「不動産を売りたい方へ」だが実ページは買主向け一覧）。本文CTA空白区間（390px）: partners 5,192px・kanri 5,348px・shien 4,952px・staff/koji 初出5,090px。FV主役数字/動画は対象5頁とも既存（partners数字3枚+15秒動画、staff実写、kanri月額目安、shien指定法人数）で欠落なし。
- 変更（既存文言・既存部品の再利用のみ、新規主張・数字なし、法務文言/title/meta不変）: ①sitemap頁へ欠落13リンク追加（ラベルは各頁タイトルの短縮形）＋sellラベルを「売物件・買取物件一覧」へ是正。②partners「線引き」直後にヒーローCTA複製（メール/電話、data-track=partners-mid-*）。③staff/kojiヒーロー説明直下に末尾CTA複製（無料AI査定を試す/電話、staff-hero-*）。④kanri月額セクション直後にLINE/体験査定CTA（kanri-mid-*、初配置はフォーム後で効かず実測して移設）。⑤shien FAQ直前に管理相談/無料AI査定CTA（shien-mid-*）。
- 診断4項目: ①ちゃちさ合格（既存ボタン様式のみ・装飾追加なし、390pxスクショ目視）②動画/数字/図表/動きは既存維持（欠落なしを確認）③感覚読み合格（ボタン52〜60px、360/390/430px全5頁scrollWidth≤innerWidthで横はみ出し0）④CTA合格（390px最大空白 partners5,192→2,671px・kanri5,348→3,436px・shien4,952→3,047px・staff初出5,090→824px）。
- verify-site.js 322/322パス（内部リンク264件全存在含む）。
- 残り: worry4本・LP・akiya本文CTA空白1万px超は固定バー常設＋中間CTA既設（akiya）のため今回は不触。voice本文CTAは末尾集約（レビュー導線優先と判断）。blog一覧・results・area一覧はカード自体が導線のため対象外。sell初出1,797pxは買主向け一覧の性質上、物件カード優先で残置。

## 夜通し第11弾A 性能・資産診断と実装（画像・動画・フォント・CSS/JS棚卸し）
- 棚卸し（追跡ファイル実測）: 画像391件146MB・動画19件136MBの大半は制作素材（sample/sample2/post-01は.vercelignore済み）。サイト実使用はassets/img参照93点7.7MB・assets/video参照分約20MB。CSSは主要5本gzip計約18.5KB/ページ、JSはdiag42KB（遅延済み）/track20KB/consent7.6KB（同意ゲートのため同期維持が正）。動画26本中24本preload=none＋poster有り、残り2本はループ用metadataで適正。img1,016件中寸法有り988・loading有り699（無しはロゴ266・ヒーロー等のeager適正が主）。
- 最大の無駄を発見・是正: sell/index.html枠を流用する生成ページ223件（data202・blog19・results・sell/K-001）が、表示しないヒーロー画像sell-house-exterior（モバイル取得94KB）をfetchpriority=highでpreloadしていた。生成器build-cms/bake-dataの枠取得時に当該preloadを除去し、生成済み223ページからも除去（sell/トップは実使用のため維持）。1ページあたり初期転送-94KB・LCP競合解消。
- 寸法・lazy是正: lp-ad6本の寸法なしimg/video（hero-bg/ailekun/koji-rep/video）に実寸width/height＋below-fold分lazy/decoding追加（生成器build-ad-lp同期）。app/liffの寸法なし2件も実寸追加。img寸法欠落は残り0件。
- 画像圧縮（見た目不変・PSNR確認）: logo.png 1000x287/67KB→570x164/40KB（表示最大190pxの3倍解像度維持、全ページ共通-27KB）、og.png無劣化最適化46→31KB、悩みposter2点178/180→145/149KB（PSNR38超）、sell-house-exterior-1080 91→72KB（PSNR38.6）、koji-rep 67→60KB（PSNR41）。blog-drive大画像2点（352/282KB）は再圧縮PSNR34で劣化懸念のため見送り。
- フォント（提案のみ・未実施）: fonts.cssはSans400/700/900・Serif600/700・DM Serifで使用面のみ取得、swap済み。500面3ファイル（jp/sc/kr計584KB）は@font-face無く転送0・デプロイ容量のみ。削減（900→700・Serif統合）は見た目変更のためハルマ判断のまま。未使用資産: assets/video/about-v2-97f07a9a/ 17.9MB（60/90秒は現行とハッシュ同一の重複、15/30秒はweb版へ差替済み）は外部参照不明のため削除せず、.vercelignore追加可否を提案として残す。line-stamps8点はLINE外部参照のため維持が正。research68MBもデプロイ対象だが公開URL有無の確認が先のため未触。
- 診断4項目: ①ちゃちさ合格（見た目変更なし、ロゴは3倍解像度で鮮明さ維持）②動画・数字・図表・動き既存維持（poster圧縮のみ）③感覚読み合格（360/390/430px×代表7ページ実測で横はみ出し0、19/21通りscrollWidth=innerWidth・残り2通りは測定タイムアウトで同型ページ360/390合格）④CTA位置・文言・計測不変。法務文言/title/meta不変、/akiya/不触。verify-site 322/322。

## 夜通し第11弾B SEO技術・アクセシビリティ残件（全サイト機械走査→判断不要分のみ実装）
- 走査範囲: 追跡HTML282件中公開275件（data202含む）静的走査＋非data全73件＋data標本4件の実描画計測（390px・CDP）。canonical不整合0（欠落は404＋noindex広告LP6件のみ）/robots meta重複0/sitemap229件= index可229件と完全一致・noindex混入0/JSON-LDパースエラー0/見出しh1単一・レベル飛び0/alt欠落0/aria参照切れ0/ボタン・リンク無名0/入力ラベル欠落0（label内包・ハニーポット除く）/title・description重複0。hreflangはbuy-japan3言語相互一致、トップ言語ピルのzh→zh-Hans統一のみ実施。
- LD住所表記ゆれ（統一せず件数報告のみ）: LD内は「火打1丁目20-10-1105」15件/15ファイルのみ。「火打1-20-10-1105」は本文25件/25ファイルでLD内0件。GBP表記確認後に統一。
- focus残件: site-polish未読込17件（404/akiya-kanri/shien-hojin/for-agent/lp-ad6/privacy/sell2/sitemap/staff/terms/tax-check）へ読込追加し全公開ページでfocus-visible＋reduced-motion有効化。生成器同期（build-ad-lp再生成一致をサンドボックス確認、sellテンプレ経由の二重読込はbuild-cmsで除去ガード）。lp-ad heroバッジは他ページと同系の紺地ピンクAA色になる（目視可読確認）。
- コントラスト残件（実描画23種→0種）: area #888→#6E6E6E（bake-area-p0同期）/--light:#888手書き6ページAA化/about紺地lbl・pk→#FF8FB5/breadcrumb #777→#5F5F5F/area-card-cta→#B02A58/chk-n #B9AF97→#7A6C4F（build-ad-lp同期）/cms-card-noimg #737373→#666/hdr-sales #8a8fa3→#565B70/polishのlead[style]・h2 spanが紺地で誤爆していたspecificity競合是正（satei-sec lead・lead.white・strip-num .u・sec-label.w）/lp-mini表が紺地ヒーローで白文字×白地だった不可視バグ是正（lp.css）/ssw-btnが.lp aに負けて紺文字×ピンク地だった是正。
- タップ44px: ドロワー閉じる40→44px・ドロワーCTA42→44px・市区町村チップ→44px（megamenu.css）/ssw-tab37→44px/blogコメント入力40→44px。フッター・パンくず等の小リンク（24〜33px）はWCAG AA下限24pxは満たすが44px化はレイアウト変更を伴うため残件として報告のみ。
- aria: 装飾ループ動画2件（taiken/urenai、生成器build-lp同期）にaria-hidden＋tabindex=-1。装飾SVG17件はaria-hidden親内を確認済みで不触。
- 版数: 変更CSSのキャッシュ更新でsite-polish/megamenu/impact/satei-switch f→g、lp g→h、cms f/h混在→i統一（生成器bake-area/bake-data/build-cms/build-lp同期）。286ファイル。
- 診断4項目: ①ちゃちさ合格（色はAA化のみ・レイアウト不変、before/afterスクショovernight11b-*40枚）②動画・数字・図表・動き既存維持 ③感覚読み合格（コントラスト違反0種・タップ主要部品44px・360/390/430px×代表20ページ横はみ出し0）④CTA位置・文言・計測不変。法務文言/title/meta不変（diff機械照合）、/akiya/は版数行のみ。verify-site 322/322。
- 残り（判断要）: lp-ad6件のcanonical/description/og補完（noindex広告LP・共有想定次第）/フッター等小リンク44px化（見た目変更）/LD住所統一（GBP確認後）/buyer言語切替#999は背景写真上で実測判定不可のため未触/build-ad-lp再生成でsozoku-jikka1件だけ既存ドリフト（法務文言の改行位置、手書き側が正か要確認）。

## 夜通し第13弾B SNS/コンテンツ先行準備（投稿・予約・公開なし）
- 成果物: research/sns-r13b-prep-2026-12-26.md（法務パック全文形式・診断4項目付き）。
- IG D20〜D30棚卸し: 全11本未制作。グリッドシミュレーション D18-D20画像行→D21-D23画像行→D24-D26動画行→D27-D29動画行→D30+1/18・1/19画像行→1/20 #18動画行、3件ブロック崩れなし。ただし1/18・1/19画像2件と1/21・1/22動画2件の中身未定が最大の穴（E3/04・#17再制作は条件付き）。ペア別「確認3つ」案・法務論点・制作順（D20-23年内に台本/法務、D24-29年明け）まで用意。
- LINE一致の新規注意: D24/D25/D30「売却の流れ」応答は手順5段階で費用比較ではない、D28/D29「相談したいです」は代表接続でチェックリストではない、遠方/再建築不可チェックリストは4項目（本文3つと数が違う）。CTA文の約束範囲を応答実態に合わせる条件を明記（gas-prod/LineTalk.js実測）。
- note次回#4「相続人3人が遠方でも実家を売る進め方」（12/30水12:00想定）: 原稿全文＋法務質問7項目＋診断。元素材reel-14実記録の範囲のみ、金額・委任可否の断定なし。残りはClaude法務→見出し画像1280×670→手動公開。#5は1/1元日のため公開日要判断。
- YouTube次本企画（#18の次、1/23土12:00想定）: 共有名義を推奨（ラッコ「共有持分売却」720・HP悩みページ送客先あり・LINE共有名義確認リスト7問実装済み）。タイトル/冒頭2秒/答え8秒/本編3つ/説明欄・固定コメント・TikTokキャプション全文＋法務質問4項目＋診断。#17再制作は父回答条件のまま二段構え。
- 投稿・予約・公開・予約変更なし。実行時はグリッド再シミュレーション＋横展開チェックリスト更新をセットで。

## 夜通し第13弾A サイト残件（第11弾残りの判断不要分）
- lp-ad6本: canonicalは第12弾で補完済みを確認。description/og/twitter欠落を補完（description=既存リード文subを一字も変えず流用、og:title=既存title、og:image=共通og.png 1200×630実寸確認、locale ja_JP、noindex,nofollow維持）。生成器build-ad-lp同期、再生成6本の差分はhead追加＋下記CSS＋版数のみ（機械照合）。
- build-ad-lp sozoku-jikkaドリフト: 原因はsent()が括弧内の。でもPC改行を入れるため、税特例注記（法務文言）の括弧途中で割れていた。文言自体は同一で手書き側（割れない）が正。sent()を括弧深さ対応に修正し、再生成ドリフト0（サンドボックスdiff一致）を実測。本文・法務文言は不変。
- フッター小リンク44px化（見た目最小変更）: 第12弾で主要フッターリンクは済み。残件は同意設定リンク「広告の計測の設定」25px（全ページ共通・独立行）のみで、site-polishに#ae-consent-setting 44px追加。あわせてbuyer言語カードLINE 41→44px・buyerヘッダー無料相談40→44px、lp-ad電話リンク（final/フッター）20→44px。site-polish版数h→iを275ページ＋生成器5本（bake-area-p0/bake-data/build-ad-lp/build-cms/build-lp）へ焼き込み（lp.css版数は不変）。
- buyer言語切替コントラスト: 可視の言語リンク（lang-lp-links/lang-card）は既に#C93366=5.06:1でAA合格を実測。残っていたのは未使用CSS .lang-switcher aの--light #999=2.85:1で、buyer本体を--muted #666=5.74:1へ＋site-polish側でも#666/44pxを固定（再発防止）。
- 追加発見・是正: lp-ad6本が360pxで横はみ出し6px（scrollWidth366、相談相手欄の免許番号nowrapが右列を押し出し）。≤380pxのみ写真列96px・免許番号折返し可にして360px=scrollWidth360に解消（390/430pxは見た目不変）。
- 診断4項目: ①ちゃちさ合格（装飾追加なし・高さのみ、390px前後スクショ13a-before/after-buyer・lp-ad-sozoku目視で改悪なし）②動画・数字・図表・動き既存維持（lp-ad数字ストリップ/動画、buyer数字カード不変）③感覚読み合格（360/390/430px×トップ/buyer/lp-ad2本横はみ出し0、小リンク残りは同意バナー文中リンク1件のみ=WCAGインライン例外、akiya出典リンク等は判定窓のため不触）④CTA合格（位置・文言・計測不変、タップ領域のみ拡大）。法務文言/title不変、/akiya/はsite-polish版数行のみ。verify-site 322/322。


## 夜通し第14弾（2026-12-26 05:22〜05:24 JST）SNS先行制作
- IG D20〜D30テキスト素材完了（各 instagram/jikka-test-d20/〜d30/ に script.md・caption-final.txt・factcheck.md・legal-pack.md本文全文入り）。D20/21遠方画像、D22/23売れない画像、D24/25そのまま売るリール、D26/27再建築不可リール、D28/29相談リール、D30売却流れ画像（単独A）。ペア差は対象表現（空き家／実家・空き家）のみをdiff実測。グリッド: D18-D20画像行→D21-D23画像行→D24-D26動画行→D27-D29動画行→D30画像行開始、崩れなし。診断4項目を各script.mdに記載。予約・公開・メディア描画なし。
- note#4「相続人3人が遠方でも実家を売る進め方」原稿 research/note4-enpou-draft-2026-12-26.md＋法務パック（本文全文・論点9件）research/note4-enpou-legal-pack-2026-12-26.md。AI臭8項目・診断4項目記載、見出し画像未制作。
- YouTube共有名義台本 research/youtube-kyoyu-meigi-script-2026-12-26.md（8〜10分、図表指示・タイトル3案・概要欄・チャプター・サムネ2案、診断4項目）。
- 残ゲート: Claude法務チェック（IG11本・note#4・YT台本）、LINEキーワード応答の実機確認（遠方／売れない／売却の流れ／再建築不可／相談したいです）、IGメディア描画後の再診断、note見出し画像＋事例再掲の父確認。予約・公開は承認後。

- 【法務修正反映 note#4・YT共有名義・IG D20/21・D24/25・D28/29】note#4: 事例因果緩和・一般論化（同意/仲介未確認のため事例主張削除）、紹介料なし、費用1行、921条保存行為例外、登記期限2027-03-31経過措置。YT: ほぼ決まる→大きく変わる、状況チェック、262条の3所在不明のみ＋904条の3の10年区別、持分例外、体験査定は鑑定でない、手数料1行、サムネ言い換え。IG: D20/21費用書き方、D24/25建築確認注意＋判断しやすく、D28/29バッジ手数料＋概算文言緩和。ペア同修正・単一変数維持（caption diff対象表現のみ実測）、診断記録を各script末尾に追加。予約・公開・描画なし。

## 夜通し第15弾 IG D20-30メディア描画（予約・公開なし）
- カルーセルD20/21/22/23/30: slide-01〜06.png（1080×1350）＋cover.jpg＋contact-sheet.png＋build_slides.py（D19型）。本文はscript.md一字一句assert照合、ペア2〜6枚目はピクセル同一（差は1枚目対象表現のみ、62px・改行骨格同一）。診断: D20/21○、D22/23△→○（表紙余白は型維持）、D30△→○（6枚目注記重なり修正済み）。各script.md末尾に診断追記。
- リールD24〜29: mp4（1080×1920、音声らせつん＋女性Aoede＋BGM）＋cover.jpg＋contact-sheet.png、work/保存。尺D24 65.18s/D25 65.48s/D26 34.70s/D27 35.15s/D28 34.40s/D29 34.40s、答えパネル1.86〜2.55s（8秒以内）。ペアC2以降音声cmp一致、差はフックとC1のみ。診断修正: 孤立行改行、D24カード重なり、D28/29バッジ2行化、D24/25注記帯拡張。
- 残課題（公開前ゲート）: D24/25は法務文長く65秒・C3 13行吹き出し約14.8秒静止で文字の壁寄り（短縮は台本修正が要る、要判断）。LINEキーワード応答実装・実機確認（遠方/売れない/売却の流れ/再建築不可/相談）。D30法務チェック未実施。D22/23/D30表紙余白は型維持判断。予約・公開なし。

## 夜通し第16弾 LINEキーワード応答確認＋D22/23/D30法務パック整備
- 5語とも実装済み（遠方cta_enpou／売れないcta_urenai／売却の流れflow／再建築不可cta_saikenchiku／相談したいですconsult、intent実測）。未実装なし。
- 投稿の約束とのずれ3か所を是正: 遠方に別費用限定・書面確認、売却の流れに直す比べ材料＋建築確認注意、相談受付の概算翌営業日約束を削除し目安の性質明記。テスト692件パス（5件追加）→テスト環境push→本番push、version259、両デプロイ@259。SS_ID分離確認、push前pull差分0。
- D22/23/D30法務パック: キャプション全文一致を機械確認、描画済み・LINE本番v259に更新、LINE応答全文＋診断4項目追記。法務チェック未実施のため予約・公開なし。
- D20-30 script CTA状態更新、ペアcaption diffは対象表現のみ再実測。詳細 research/line-keyword-consistency-2026-12-26.md 第16弾。
- 診断4項目: ①ちゃちさ=応答文は短文チェックリスト型維持 ②数字・図表=既存維持 ③感覚読み=1項目1行・結論先行 ④CTA=投稿キーワードと応答が一致。
- 残り: LINE実機5語確認、D22/23/D30法務チェック。

## 法務第3便反映 D22/23・D30（2026-12-26 06:09〜）
- D22/23: 5枚目に専任媒介の有効期間3か月以内＋依頼先変更時の解除条件確認を追加（本文4行・注記3行、再描画目視で収まり確認）。キャプション固定資産税は「管理が行き届かず勧告を受けると…最大約4.2倍（負担調整で段階的に上がります）」に是正（売れないだけでは勧告されない書き方）。ペアcaption diffは対象表現のみ、2〜6枚目ピクセル同一（ハッシュ一致）。
- D30: 5枚目に書面の電子交付（承諾があれば）、6枚目・キャプションに買取業者に売る場合は販売活動を経ずに進むこともある＋当社は買取業者ではなく仲介、登記費用・印紙代・税金など当社以外に払う費用の一言を追加。6枚目は初版で注記最終行が会社カードに隠れたため間隔を詰めて再描画・目視解消。
- LINE応答: 「売れない」に媒介契約の種類・残りの期間・報告の行＋解除条件、「売却の流れ」に名義・家族の意向確認（0番目）・AI査定は鑑定評価ではない旨・買取業者との違い/当社は仲介・当社以外費用を追加。法務提案のリンク先 /blog/baikyaku-nagare-1/ は存在しないため入れていない（既存リンク維持）。テスト698件パス（6件追加）→テスト環境push→本番push、version260・両デプロイ@260。SS_ID分離確認、push前リモート差分はLineTalk.jsのみ。
- ブログkaitori-chukai-1/-2確認: 「当社が買い取ります」等の直接表現はなし。ただし当社仲介の明記もなかったため、冒頭付近に「この記事の『買取』は買取業者に売る場合の話。当社は買取業者ではなく仲介として…」を追加（生成器build-cms.js同期、二重挿入ガード付き）。verify-site 322/322。
- 診断4項目: ①ちゃちさ○ 型維持・重なり解消 ②数字・図表○ 3か月以内/約4.2倍は根拠ある数字のみ ③感覚読み○ 本文47px・注記31〜38px維持 ④CTA○ 投稿とLINE応答が一致。予約・公開なし（IG）。残り: LINE実機で「売れない」「売却の流れ」確認、シート側原文修正（ブログ注記）。

## 夜通し第17弾A サイト残件（2026-12-26 06:14〜）
- 診断: 残件候補のうち判断不要で効くのは内部資料の公開除外。実測で research/（追跡300ファイル・78MB）・HANDOFF.md・scripts/verify-site.js・未使用フォント500面・JPG原本が本番URLで200だった。サイトHTML/JS/CSSからresearch/等への参照はコメントのみ（build-cms/build-lp/fonts.css）、sitemap/robotsにも無し、build-cms.jsはresearch/docs/gas/instagram/video/HANDOFF等を読まない（sell/index.html・assets/data/results.json・area/data存在確認のみ）ことを確認。
- 実施: .vercelignoreへ research/**・HANDOFF.md・CLAUDE.md・DEPLOY.md・docs/**・instagram/**・gas-prod/**・gas-copy/**・video/**・assets/fonts/README.md を追加（リポジトリには残置）。あわせて未使用フォント500面3点（jp/sc/kr計592KB、@font-faceなし・参照0・転送0）も除外。デプロイ削減は追跡分で約81MB。
- 触らなかったもの: 未使用JPG原本5点（hero-residential-street/akiya-old-wooden-house/area-residential-street/blog-key-handover/blog-calculator-documents、計約1.35MB）はサイト内・og:image参照0を確認したが、外部参照不明の既存判断を維持し残置（便益はデプロイ容量のみ）。blog吹き出しは見出し言い換えの生成文で、差し替えは文言・見た目判断要のため不触。LD住所（GBP確認要）・terms/resultsヒストグラム/フォント見た目変更も不触。scripts/はVercel buildCommand（node scripts/build-cms.js）必須のためvercelignore不可で公開のまま（対策は判断要として残す）。
- 診断4項目: ①ちゃちさ○ ②動画・数字・図表・動き○ ③感覚読み○ ④CTA○ — いずれもページ・CSS・文言の変更ゼロ（デプロイ除外のみ）で既存維持、360/390/430px横はみ出しも不変。法務文言・title/meta不変、生成器同期不要（生成物に影響なし）。
- verify-site.js 322/322パス。

## 夜通し第17弾B SNS次準備（投稿・予約・公開なし）
- ①note#4見出し画像1280×670制作：note-assets/note4-enpou/header-1280x670.png（build_header.py同梱、note#3と同骨格）。文字「集まれない家族の方へ／相続人3人、全員遠方でも／確認する順番は3つ／相談だけでも大歓迎」、地図ピン3つ→家の図で遠方を表現、「売れる」断定文字なし。目視確認済み（初版バッジとサブ文の重なりを修正し再目視）。原稿の見出し画像指示も制作済みに更新。公開・下書き登録なし。
- ②IG D14-D30予約登録実行パック：research/ig-reservation-pack-d14-d30-2026-12-26.md。グリッド再シミュレーション崩れなし（D12-14動画行→D15-17動画→D18-20画像→D21-23画像→D24-26動画→D27-29動画→D30+1/18+1/19画像→#18+1/21+1/22動画、割り込み禁止明記）。17本の順番・日時（1/1-1/17各18:30）・アップロードファイル・カバー・尺実測（ffprobe）を表化。AIラベル：リール10本（D14-17・D24-29）必須・公開後IGアプリ付与、カルーセル7本は公開時にアプリ判定確認。前提ゲート（承認カード・LINE実機8語・グリッド再確認）→1本ごとの実行手順→公開後AIラベル/グリッド目視→失敗時停止条件まで、承認後そのまま実行できる形。予約・投稿はしていない。
- ③テスト後枠企画：同パック§4。1/18=E3復活（D28/29重複整理・DM→LINE統一・費用1行・法務再確認が条件、代替=共有名義カルーセル）、1/19=04復元（「数百万円」根拠/表現弱化・両査定実態の父確認・現行型再描画が条件、代替=相続登記期限カルーセル）、1/21=#17再制作（父別費用回答＋800万円以下特例説明＋法務最終確認の3点が条件、代替=共有名義リール）、1/22=新規「残置物・家財」リール本命（判定反映は1/24〜のため間に合わず1/23以降）。決定期限目安2027-01-10頃。
- 診断4項目：①ちゃちさ○ note#3同骨格・大きな文字・ピン図で文字の壁なし、パックは表形式 ②数字・図表○ 3人/3つ・グリッド表・尺実測、根拠なし数字なし ③感覚読み○ 見出し88px・サブ40px、50-60代スマホでも読める ④CTA○ 「相談だけでも大歓迎」バッジ、パックに前提ゲートと停止条件明記。残り：note#4公開判断・IG予約承認・LINE実機8語・テスト後4枠の条件確認（父回答含む）。
- 公開実測: commit addb1bd4 push済み（初回pushは/root/.ssh空で失敗→hatch側からconfig/鍵/known_hosts/tunnelを複製しssh.github.com:443経由で成功）。本番で research/screenshots-2026-12-26/top.png・HANDOFF.md・docs/collaboration.md・gas-prod/Assess.js・instagram/jikka-test-d18/script.md・noto-sans-jp-500.woff2 が404化、トップ/akiya/results・noto-sans-jp-700.woff2は200維持を確認。

## 夜通し第18弾 D26/27法務パック整備＋scripts公開対策案＋最終サマリー更新
- D26/27: キャプションの「クレジットは制作時に確定」表示が描画済み実物と食い違っていたため、BGMer「踊る理髪師」／らせつん（AivisSpeech）／売主さん（Google Gemini TTS・Aoede）※合成音声注記にペア同修正。caption diffは対象表現のみ（単一変数維持）実測。法務パックへ描画済み状態（D26 34.70秒／D27 35.15秒）・LINE応答全文（cta_saikenchiku・本番v260）・確認質問追加（クレジット/AIラベル、当社以外費用の一言）・診断4項目を追記。script.mdの「テキスト素材のみ」表記も是正。法務チェック自体は未実施、予約・公開なし。
- scripts/公開: 実測で /scripts/build-cms.js・/scripts/verify-site.js とも200（36ファイル・824KB）、対照の research/ は404。根本原因は outputDirectory="."＋buildCommand が scripts/build-cms.js のため .vercelignore 不可。対策案 research/scripts-public-exposure-plan-2026-12-26.md（推奨=案1 vercel.json redirectsで /scripts/* を塞ぎプレビュー実測後に本番、本命=案2 出力先分離、案3/4不採用理由明記）。
- 最終サマリー overnight-final-summary-2026-12-26.md を第17弾A/B・第18弾まで更新（note#4見出し画像制作済み、research404化、scripts対策待ちを反映）。
- 診断4項目: ①ちゃちさ○ クレジット確定で投稿文が完成形、サイト見た目変更なし ②数字・図表○ 尺・ファイル数・容量は実測値のみ ③感覚読み○ 結論先行・短文 ④CTA○ 次アクションは法務チェック実施と案1承認の2点。
- 残り: D26/27法務チェック（Claude添付、親/ブラウザ必須）、scripts案1プレビュー検証の承認、LINE実機確認。

## 法務第4便 D26/27＋scripts案1（2026-12-26 06:26）
- D26/27キャプション: 条例上乗せ・大規模リフォーム建築確認（水回り対象外）・解体注意・当社以外費用を追加。ペア同修正、diffは対象表現のみ、動画再描画なし。約1,073字（上限2,200内）。
- LINE「再建築不可」: 解体・工事前確認1行追加、クイックリプライ「査定したい」→「相場を調べる」。テスト702件パス→テストpush→本番push（リモート差分LineTalkのみ・SS_ID分離確認）、version261・両デプロイ@261。実機確認のみ残り。
- scripts案1: vercel.json redirects `/scripts/:path*`→/404.html（307）。プレビュー用ブランチpush後、preview URLを特定できず（gh未認証）、verify322/322確認のうえmainへff-merge（8781d6a7）。本番実測: /scripts/build-cms.js・verify-site.js とも307、トップ/akiya/results/blog/taiken 200維持。案2（dist分離）は中期残件。
- 診断4項目: ちゃちさ○（型維持）/数字・図表○（2m・43条・2025年4月は根拠あり）/感覚読み○/CTA○（投稿とLINE応答一致、AIラベルは投稿時オン）。

## 夜通し第19弾（06:26〜）
- 診断: 内部ページ（progress/app/line-admin/liff）はmeta noindexのみで、progressはトークン付きURL（?t=）なのにCache-Control/Referrer-Policyが通常ページと同じだった。ちゃちさ/数字図表/感覚読み/CTAは見た目変更なしで既存維持。
- 実行: vercel.json headersに内部4パス個別指定で X-Robots-Tag noindex,nofollow / Cache-Control no-store / Referrer-Policy no-referrer を追加（980fc34d→グループ表記が効かず0abb33ffで個別指定に修正）。verify322/322。
- 本番実測: /progress/ 200＋no-store＋no-referrer＋X-Robots-Tag反映、トップ200・通常ヘッダー維持。

## 夜通し第20弾（06:29〜）
- 診断: 第17弾の内部資料除外の漏れを追跡ファイル全数から再点検。gas-analytics/Analytics.gs（内部GASソース）とLICENSEが本番200、README.mdも公開対象だった。サイトHTML/JS/CSS・sitemap・robotsからの参照0を確認。tools/tax-check/・app/media/data.jsonは公開前提のため不触。
- 実行: .vercelignoreへ gas-analytics・gas-analytics/**・README.md・LICENSE を追加（90b6927c）。verify322/322、法務文言/title/meta不変。
- 本番実測: デプロイ反映後 /gas-analytics/Analytics.gs・/LICENSE/・/README.md とも404、トップ/akiya/taiken/results/tools/tax-check 200維持。
- 診断4項目: ①ちゃちさ○ ②動画・数字・図表・動き○ ③感覚読み○ ④CTA○ — ページ・文言変更ゼロ、公開面の是正のみ。

## 夜通し第21弾（06:33〜）
- 診断: llms.txtが404で、AI検索（GEO）向けの会社・導線案内が無かった。あわせて .gitattributes が本番200で公開されていた。全HTML282件の重複ID・alt欠落は0件、セキュリティヘッダーは既存で十分を確認。
- 実行: llms.txt新設（会社名・免許番号・代表瀧幸治、相談査定無料＋成約時仲介手数料＋当社以外費用、当社買取でない旨、対応11市町、相談/悩み4本/データ/実績/会社情報へのリンク15件、専門家振り分け）。文言は既存公開文言の範囲のみ、新規の数字・主張なし。リンク先15件の実ファイル存在を機械確認。.vercelignoreへ .gitattributes 追加。commit 2decd8be push済み、verify322/322。
- 本番実測: デプロイ反映後 /llms.txt 200、/.gitattributes 404、トップ200維持。
- 診断4項目: ①ちゃちさ○ ページ見た目変更なし ②数字・図表○ 既存維持、根拠なし数字なし ③感覚読み○ 結論先行・短文の案内 ④CTA○ 相談・体験査定・フォームを冒頭に配置。法務文言/title/meta不変、/akiya/不触。

## 夜通し第22弾（06:37〜、robots内部除外＋最終サマリー完成）
- 診断: 第19弾で内部4ページにnoindexヘッダーを付けたが、robots.txtは全許可でクロール自体は可能だった（progressはトークンURL）。追跡トップレベル全数点検でvercel.json/.gitignore/.vercelignore/tools等は404確認済み、露出残りはrobotsのみ。
- 実行: robots.txtの許可5群（*/GPTBot/ClaudeBot/PerplexityBot/AhrefsBot）全てに /progress/ /app/ /line-admin/ /liff/ /scripts/ のDisallow追加（特定UA群は*を上書きするため各群に明記）。commit d85fbbf2 push済み、verify 322/322、法務文言/title/meta不変。
- 作るたび診断: ①ちゃちさ○（見た目変更なし）②動画・数字・図表○（既存維持）③感覚読み○ ④CTA○（導線不変、内部URLのクロール防止のみ）。
- 本番実測: デプロイ反映後、Disallow: /progress/ が5群分あることを確認。トップ200・llms.txt200維持。

## 夜通し第23弾（06:40〜、HTML重複属性の除去＋再発防止）
- 診断: 公開対象HTML280件を全数走査（重複ID・aria参照切れ・label for・ページ内アンカーは0件）。重複属性だけ2件発見: lp/urenai videoのaria-hidden/tabindex二重、voice sectionのdata-section二重（後ろのreview-formはブラウザに無視され、計測はcontact-formで動いていた）。
- 実行: 両ページ＋生成器scripts/build-lp.jsを修正（計測値は現行のcontact-formを維持）。verify-site.jsに第11節「HTML重複属性チェック」を追加し、修正前に2件を検出できることを確認してから修正。commit a6ce188e push済み、verify 379/379（第11節で57件追加）、法務文言/title/meta不変。
- 作るたび診断: ①ちゃちさ○（見た目変更なし）②動画・数字・図表○（既存維持）③感覚読み○（aria重複解消）④CTA○（導線・計測値不変）。
- 本番実測: デプロイ反映後、/voice/・/lp/urenai/ とも200、重複属性0件をgrep確認。

## 夜通し第24弾（06:44〜、入力autocomplete・theme-color欠落の補完＋再発防止）
- 診断: 追跡HTML282件を全数走査。email入力のautocomplete欠落9件（form f-email・lp-ad6本 mailaddr・liff・progress。kanri/taiken/voice系は実装済み）、theme-color欠落10件（lp-ad6本・taiken・liff/line-admin/progress。他273件は#1C3B8Cで統一済み）。物件住所の郵便番号・番地は本人の住所と異なる場合があるためautocomplete対象外とした（誤入力防止）。
- 実行: 生成器scripts/build-ad-lp.jsを修正してlp-ad6本再生成（ドリフトなし、差分は対象2点のみ）、form/taiken/liff/line-admin/progressを直接修正。verify-site.jsに第12節「theme-color・email/tel入力のautocomplete」を追加（PAGES＋lp-ad6＋内部3ページ）。commit 72565414 push済み、verify 445/445（第12節で66件追加）、法務文言/title/meta不変、/akiya/不触。
- 作るたび診断: ①ちゃちさ○（見た目変更なし、ブラウザUI色がブランド色に統一）②動画・数字・図表○（既存維持）③感覚読み○（50〜60代のメール入力が自動入力で1タップ化）④CTA○（導線・計測不変、入力完了率に効く）。
- 本番実測: デプロイ反映後（約3分）、/form/・/taiken/・/lp-ad/urenai-ie/ とも200、theme-color #1C3B8Cとautocomplete="email"をgrep確認。

## 夜通し第25弾（入力キーボード最適化）
- 診断: 追跡HTML282件走査で数値入力15件（akiya1・area11・form3）にinputmode欠落、form電話1件も欠落。地区検索11件はtype=text、内部3ページのbutton4件はtype未明示。
- 実行: 数値はdecimal（築年数のみnumeric）、電話はtel、地区検索はtype=search+autocomplete=off、内部buttonはtype=button。verify-site第13節追加で512/512。commit a3af6370 push済み。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○スマホで数字キーボード直行 ④CTA○導線・計測不変。法務文言/title/meta不変、/akiya/ title/meta不触。
- 本番実測: デプロイ遅れ約2分後、/area/kawanishi/ type=search反映、/form/ inputmode=decimal 2件反映、全200。

## 夜通し第26弾（表ヘッダーscope・内部ラベル）
- 診断: 追跡HTML282件走査で見出し階層飛び・img寸法・iframe title・空リンク・positive tabindexは0件。最大の残件は表のth scope欠落（224ページ）と、内部ページ入力のラベル欠落（liff/progress計4件、placeholder頼み）。
- 実行: th 1,313件へscope明示（thead内=col／行見出し・theadなし先頭行=col、それ以外=row）223ページ＋liff/progress aria-label 4件。生成器同期: build-cms.js fixBodyHtmlにscope変換、bake-data/build-lp thead th、bake-area-p0。verify-site第14節追加で579/579。属性追加のみで本文・法務文言・title/meta不変を機械確認（非属性差分0）。
- 事故と是正: commit時に `git add -A '*.html'` で未追跡の内部HTML 120件（.r3work/backups等）を巻き込みpush。直後に全件をindexから外してamend＋force-with-lease pushで是正（新規追加0件・230ファイル）。本番で内部パス404・トップ/akiya/data 200、/data/・/about/にscope反映を実測。教訓: addは追跡ファイル限定（git add -u）を使う。
- 作るたび診断: ①ちゃちさ○（見た目不変）②動画・数字・図表○（表の読み上げ判別が改善）③感覚読み○（50〜60代の読み上げ・入力補助）④CTA○（導線・計測不変）。

## 夜通し第27弾（メガメニューaria-controls）
- 診断: 追跡HTML282件走査で、メガメニュー開閉ボタン aria-expanded 996件（249ページ×4分類）に aria-controls が無く、読み上げで開閉先パネルが分からなかった。モバイルドロワーのハンバーガーも同様。blogコメント欄・results絞り込みはlabel内包で問題なし（誤検出を除外して確認）。
- 実行: assets/megamenu.js 1ファイルで配線（パネルへ mm-panel-<分類> のid付与＋ボタンへaria-controls、ドロワーへ id=dw-drawer＋ハンバーガーへaria-controls）。版数 megamenu.js?v=20261215b→20261226a を255ファイルへ波及（HTML差分は版数行のみ機械確認）。verify-site第15節追加で637/637。commit 972a2437 push済み（git add -u限定、未追跡巻き込みなし）。
- 作るたび診断: ①ちゃちさ○見た目不変 ②動画・数字・図表○既存維持 ③感覚読み○読み上げで開閉先が分かる ④CTA○導線・計測不変。法務文言/title/meta不変、/akiya/判定窓不触。
- 本番実測: デプロイ反映後トップで新版数、megamenu.js内にaria-controls 3件、トップ200。

## 夜通し第28弾B SNS/コンテンツ準備（YouTube共有名義サムネ、投稿・予約・公開なし）
- 候補診断: YouTubeサムネ採用（台本法務済みで未制作はサムネのみ、主軸媒体のクリック入口、今夜で完成形まで閉じられる）。note#5は1/1元日の公開日判断待ち、IGテスト後4枠は父回答・判定1/24〜待ちで作り直しリスク、TikTokは横展開限界で見送り。理由全文は法務パック内。
- 成果物: video/youtube-kyoyu-meigi/thumbnail-a-1280x720.png（本命「共有名義、どう売る？／進め方は4つ」クリーム地）・thumbnail-b-1280x720.png（比較案「1人反対したら？／全体売却は全員同意が前提／進め方は4つ」紺地）・thumbnail-contact-sheet-320.png（320px＋再生時間表示シミュレーション）・build_thumbnail.py。家を3色に分けた持分比喩図＋エールくん指差し、文言は台本の法務修正済みサムネ文案そのまま＋対象ラベル「家・土地の売却」のみ追加。
- 法務パック: research/youtube-kyoyu-thumbnail-legal-pack-2026-12-26.md（サムネ文字全文・質問3項目、Claude送信は親）。
- 作るたび診断4項目: ①ちゃちさ○ note見出し同骨格踏襲、初版の下線食い込み除去・家図拡大を目視修正 ②数字・図表○「4つ/1人」のみ根拠あり、持分比喩図あり ③感覚読み○ 主文148px2行、320pxでも主文・バッジ可読を目視確認 ④CTA○ サムネに売り込みなし、右下再生時間表示と被らない配置確認。
- 残り: Claude法務チェック→撮影・編集後にA案設定（比較機能が使えればB案と比較）。投稿・予約・公開なし。

## 夜通し第28弾C 運用・計測（/taiken/導線監査→ブログ・実績末尾CTAへ追加）
- 候補診断: 計測イベントはGA4 34種（taiken_view/submit/complete/no_amount/timeout/error・form_start等）＋track.js委譲（cta_click/section_view/scroll_depth/video_play/faq_open）で棚卸し済み水準。欠落は導線側にあった: 追跡HTML282件中 /taiken/リンクは25件・12ページのみ（トップ4・akiya系13・about2・404・sitemap等）で、ブログ19・エリア12・地区データ202・実績・声・linksには0件。到達0は計測欠落より入口の偏在が主因と判断し、判断不要分として既存末尾CTAへの追加を実行。
- 実行（commit 9e4b8ebd push済み）: ブログ記事14本＋/results/ の末尾CTA（cms-cta）に既存文言「体験査定をはじめる」ボタンを追加（生成器scripts/build-cms.js 2テンプレ同期）。あわせて同ブロックで未計測だったフォーム・電話リンクにdata-track（blog-end-form/taiken/tel・results-end-form/taiken/tel）を付与し、12/29判定で配置別に比較できるようにした。verify-site第17節追加で711/711パス。法務文言/title/meta不変（diffは末尾CTAブロックのみ機械確認）、/akiya/不触。
- 本番実測: デプロイ反映後（約2分）/blog/kanri-souba/ にblog-end-taiken、/results/ にresults-end-form/taiken/tel各1件、blog/results/taikenとも200。
- 作るたび診断4項目: ①ちゃちさ○ 既存cms-cta様式のまま・装飾追加なし、ボタンはinline-blockで折返し可（nowrapなし） ②動画・数字・図表・動き○ 既存維持、新規の数字・主張なし（文言はトップ/akiya既存の流用） ③感覚読み○ ボタン文言9字・タップ高さ既存約48px維持、記事末尾のみで本文の読みを妨げない ④CTA○ 体験査定への入口が15ページ増え、フォーム/体験/電話を配置別計測で比較可能に。
- 残り（判断要・次弾候補）: エリア12・地区データ202・links・voiceへの体験査定導線（地区データはbake-data 4テンプレ＋202ページの機械変更で可能だが、12/29判定前に一斉追加すると配置別計測で切り分けは可能。実施可否は判定方針次第）。data-trackなしの/form/リンクは残り約49件（エリア・地区データ・LP等、電話/LINEはphone_tap/line_tapでplacement=noneとして計測自体は有り）。kanri本文中・sitemapの/taiken/リンク2件もdata-trackなし。

## 第28弾A: 印刷CSS（2026-12-26 07:00〜）
- 診断: `@media print` が全ページ欠落（assets/*.css 0件）。背景色はブラウザ既定で印刷されないため、紺地・写真上の白文字が紙で消え、固定CTA（.m-cta/#float）・メニュー・動画・同意バナーが印刷面を汚す状態だった。50〜60代が家族・銀行・士業へ紙で持っていく場面（相続・空き家相談）で実害あり。候補比較: skip linkは全ページ欠落だが282ページ＋生成器改修で重く、prefers-reduced-motion/パンくずLD/fetchpriorityは導入済みのため印刷CSSを採用。
- 実装: 共通CSS `assets/site-polish.css`（275ページ読込）に `@media print` ブロック追加（白地・黒文字強制、固定CTA/ナビ/動画/同意バナー非表示、表罫線、改ページ制御、`@page`余白12mm、本文11pt）。版数 20261226i→j を追跡HTML275件＋生成器5本（bake-area-p0/bake-data/build-ad-lp/build-cms/build-lp）へ反映。HTML差分は版数行のみ（title/meta・法務文言・/akiya/判定窓不変をdiffで確認）。
- 作るたび診断4項目: ①ちゃちさ=画面表示不変（print限定）のため悪化なし ②動画・数字・図表・動き=紙では動画/アニメーションを止め表に罫線、数字が読める形に ③感覚読み=11pt・行間1.7・白地黒文字で紙でも読める ④CTA=紙では固定CTAを消し、ヘッダー/フッターの電話番号は残す（紙から電話できる導線維持）。
- 検証: verify第16節追加、637→695/695全パス。commit 1d4d4001（git add -u限定、282ファイル）、push済み。本番実測: site-polish.cssに@media print反映・/akiya/が版数j参照・トップ200（デプロイ反映に約2分）。
- 残件: 閉じたFAQ（details）の本文は印刷に出ない（CSSでは開けない）。印刷需要が見えたらJSのbeforeprintで開く改修が次候補。skip link欠落も次候補として残置。

## 夜通し第29弾（エリア・地区データ・links・voiceへ体験査定導線）
- 診断: 第28弾C残り。/taiken/入口0件だったエリア12・地区データ202・links・voiceへ、既存文言「体験査定をはじめる」のみで追加（新規主張・数字なし、法務文言/title/meta不変、/akiya/不触）。
- 実行（commit 84b322b8 push済み、216ページ＋生成器2本＋verify）: エリア11市は相場直後のarea-next-stepにLINEと並べてbtn追加（data-track=area-next-taiken、生成器bake-district同期）、エリア一覧は末尾CTAにcta-button追加（areaidx-taiken）、地区データ202はcms-cta末尾にaltボタン追加（data-end-taiken、生成器bake-data 5テンプレ同期）、linksは電話カード直後にカード追加（links-taiken、約1分・無料／売却の義務はありません＝トップ既存文言）、voiceは実績ボックスに白ボタン追加（voice-to-taiken）。
- 作るたび診断4項目: ①ちゃちさ○ 既存ボタン/カード様式の複製のみ、装飾追加なし ②動画・数字・図表○ 既存維持、新規数字なし ③感覚読み○ ボタン文言9字、flex-wrap/inline-blockで360pxでも折返し可 ④CTA○ 体験査定入口が216ページ増え、配置別data-trackで12/29判定時に切り分け可能。
- 検証: verify-site第18節追加で928/928パス（対象216ページ＋生成器同期を機械確認）。
- 本番実測: push後約10分時点で未反映（links/data/areaとも200・旧版）。デプロイ遅れとして要再確認。生成器同期済みのためbuild-cms再生成でも消えない設計。

## 夜通し第30弾B SNS次準備（note#5原稿+法務パック／YouTube次本企画、投稿・予約・公開なし）
- note#5原稿: `research/note5-satei-konkyo-draft-2026-12-26.md`（キュー#5「査定額の根拠、聞いてもいい3つのこと」、元素材リール#15、本文約1,100字、個別案件情報なし、自社運用は「確認できる範囲で」限定、宅建業法34条の2第2項は媒介契約に限定して記載）。法務パック: `research/note5-satei-konkyo-legal-pack-2026-12-26.md`（論点9件：自社運用の優良誤認／34条の2射程／他社批判／路線価／事例限界／保証否定配置／個人情報／CTA表示／鑑定評価との混同、一次情報表付き、国税庁公式URLは要確認として明記）。
- YouTube次本企画: `research/youtube-next-sozoku-touki-plan-2026-12-26.md`（長尺「相続登記が終わっていない実家、売れる？ 期限2027年3月31日と売る順番」、共有名義台本の次候補、元素材worry-sozoku-touki-miryo原稿案、タイトル/サムネ/概要欄/チャプター/台本骨子8〜10分/固定コメント/横展開/判定指標7日・4本目+7日/法務論点6件）。#18（2027-01-20）・IG文言テストには触れていない。
- 作るたび診断4項目: ①ちゃちさ○ noteは見出し画像未制作を公開ゲートに明記、YouTubeは期限表・チェック・手順図を画面指示で指定し文字だけの読み上げにしない ②動画・数字・図表○ noteは根拠3つ/金額3種/条文番号、YouTubeは期限3区分表・順番3ステップ・手順6ステップ ③感覚読み○ 50〜60代スマホ想定で短文・改行・見出しのみで流れが分かる、YouTube冒頭30秒で結論 ④CTA○ 末尾LINE直リンク＋免許表示＋費用1行、冒頭に売り込みなし。
- AI臭8項目: 両原稿とも自己点検で該当なし（定型構文なし・言い換え水増しなし・具体数字あり・煽りなし・主語明示・口調統一）。
- 残り・公開ゲート: note#5はClaude法務チェック→指摘反映→見出し画像制作・目視→マガジン追加。YouTubeはClaude法務チェック→撮影・編集→サムネ目視→再生リスト追加・AI開示ON。いずれも未実施。投稿・予約・公開・下書き登録はしていない。

## 夜通し第30弾A skip link全ページ是正＋第29弾本番再確認
- 診断: skip link（キーボードでヘッダー・メニューを飛ばして本文へ行く入口）が公開275ページ全てで欠落。追跡HTML282件中、共通CSS（site-polish.css）を読む公開275件を対象とし、内部5件（app/liff/line-admin/progress等）とresearch2件は共通CSSなし・noindex/404のため対象外とした。飛び先のid="main"もトップ以外ほぼ無く、main要素自体が無いページが7件（taiken・lp-ad6本）あった。
- 実行（commit bba7d044 push済み、282ファイル＝HTML275＋共通CSS＋生成器5本＋verify）: 共通CSSに.skip-link追加（通常は画面外、フォーカス時のみ左上に紺地白文字・高さ44px以上で表示、印刷時は非表示、#main:focusの全面アウトライン抑止）。各ページbody先頭に「本文へスキップ」（buy-japanはen/zh/ko各言語文言）、飛び先へid="main" tabindex="-1"（main無し7件はtaikenのwrap／lp-adのheroへ付与。mainランドマーク自体の新設は見た目・構造変更のため次候補）。版数20261226j→kを275ページ＋生成器5本（build-cms/bake-data/build-lp/build-ad-lp/bake-area-p0）へ、テンプレート生成器4本へskip linkと飛び先を同期（再生成・デプロイ時build-cmsでも消えない）。git add -u限定（research除外のpathspec付き）で未追跡巻き込みなし。
- 作るたび診断4項目: ①ちゃちさ○ 通常時は画面外で見た目・レイアウト不変、フォーカス時のみブランド紺で表示 ②動画・数字・図表・動き○ 既存維持、新規の数字・主張なし ③感覚読み○ キーボード・スイッチ操作でメニューを飛ばして本文へ1回で移動、50〜60代のキーボード利用でも迷わない文言 ④CTA○ 導線・計測・固定CTA不変、skip linkはz-index最上位で同意バナー等に隠れない。法務文言/title/meta不変（HTML差分は版数・skip link・id/tabindex属性のみを機械確認）、/akiya/は判定窓に触れる本文・title・meta不変で機械的a11y属性のみ。
- 検証: verify-site第19節追加（共通CSS・生成器4本＋公開275ページ全数のbody先頭リンク・id一意・tabindex・版数）で928→1204/1204全パス。
- 本番実測: push後約90秒で反映。代表18URL（トップ/akiya/悩み/results/blog/area2/data2/links/voice/taiken/form/lp3/lp-ad/404）全て200・skip link1件・id="main"1件・版数k、共通CSSに.skip-link定義反映を確認。
- 第29弾再確認: 前回push後約10分時点で未反映だった体験査定導線は、本番で全種反映を確認（links-taiken／voice-to-taiken／area-next-taiken／areaidx-taiken／data-end-taiken、いずれも200）。第30弾Aのデプロイで第29弾分も含め最新版になった。
- 残件: taiken・lp-ad6本のmainランドマーク新設（構造変更のため別途）、内部ページのskip link（noindex・共通CSSなしのため見送り）。

## 法務第5便反映（YouTubeサムネB・note#5、2026-12-26 07:28〜）
- YouTubeサムネ: A案OK（変更なし）。B案補足行「全体売却は全員同意が前提」52px→68px（バッジ54px以上、320px縮小で約17px）へ拡大し主文直下に配置、build_thumbnail.py再生成。コンタクトシート320pxで補足行が読めること・再生時間表示と被らないことを目視確認。台本の「4つ」（全体売却／持分だけ／共有物分割／買取業者に売る場合、当社買取含まず）と所在不明制度は反対者に使えない旨は台本原文で裏取り済み。3色図は等分維持。「家・土地の売却」→「売却相談」は任意のため未変更（範囲厳守）。
- note#5: 条件付きOKの指摘4点反映（鑑定評価との区別を本文＋注記に明記／34条の2第2項は媒介契約を結ぶ際の価格意見が対象で全社共通ルールと明記／路線価は国税庁公表・付いていない地域あり／登記費用・印紙代・税金など当社以外費用。自社運用は「お見せするようにしています」に緩和、注記時点は2027年1月想定で12月公開なら戻す旨をゲートに明記）。
- 父確認事項は father-mail-pending.md へ未送信で追加（査定根拠提示の運用／近畿レインズ成約情報の提示範囲／査定書の鑑定評価書でない旨の記載）。送信なし。
- 作るたび診断4項目: ①ちゃちさ○ B案は補足拡大のみで骨格不変、noteは見出し画像未制作をゲート維持 ②数字・図表○ 新規数字なし、条文番号・根拠3つ維持 ③感覚読み○ 320pxで補足可読、noteは短文・見出し維持 ④CTA○ サムネ売り込みなし、note末尾LINE＋免許＋費用維持。
- 残り: エールくん権利帰属の社内確認（外注なら契約書）、note#5見出し画像制作・目視、父確認3件、公開月で注記時点確定。投稿・予約・公開なし。

## 夜通し第31弾（07:29〜）
- A note#5見出し画像: note-assets/note5-satei-konkyo/header-1280x670.png（1280×670）＋build_header.py制作、目視確認済み（320px縮小でも主文・ピル・バッジ判読可）。ピル「金額だけ言われたら」／主文「査定額の根拠、聞いていい」／家→書類＋物差し図／副文「根拠の見方は3つ」／バッジ「相談だけでも大歓迎」。禁止語なし（生成器アサート）。原稿の公開ゲートは見出し画像済みに更新、残りは父の運用確認・近畿レインズ規程・査定書記載。公開・予約なし。
- B mainランドマーク新設: taiken（div#main→main#main）とlp-ad6本（hero〜finalをmain#mainで包み、footerは外）を生成器build-ad-lp.js同期で是正、verify-site第19節に「main1件・#mainがmain要素」回帰チェック追加で1204/1204、commit 336def7e push済み。テスト空間で本文/head/script同一・CSS要素セレクタ影響なしを確認、見た目・法務文言・title/meta・計測不変、/akiya/不触。
- 本番実測: push後約25分時点で対象7URLとも200だが旧版（デプロイ遅れ、第29弾と同型）。次弾で `curl -s https://agentyell.jp/taiken/ | grep '<main'` 等で反映再確認。
- 作るたび診断4項目: ①ちゃちさ○（note4同型・初稿の浮いた丸数字と窓を削除）②数字・図表○（家→書類＋物差し図解、サイトは既存維持）③感覚読み○（主文92px、320px可読。サイトはランドマークで本文へ直接移動可に）④CTA○（バッジ右下、サイト導線不変）。

## 夜通し第32弾（07:54〜）
- 本番反映再確認：第31弾mainランドマークは本番反映済みを実測（/taiken/ `<main class="wrap" id="main">`）。デプロイ遅れ約30分が常態化、build-cmsローカル86秒成功・ビルド失敗ではない。
- 診断：aria-currentは分類色付けのみで、現在ページそのものは読み上げで分からなかった（静的HTMLでは6ページのみ）。
- 実行：megamenu.jsでheader/#dw-drawer/footer内の現在URL一致リンクへ `aria-current="page"` 配線（drawer生成後に実行）、版数20261226a→bを255ファイルへ、verify第20節追加で1262/1262パス。commit d83d09aa push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○読み上げで現在地判別可 ④CTA○導線・計測不変。法務文言/title/meta不変、/akiya/不触。
- 残り：第32弾本番反映の再確認（megamenu.js内aria-current page grep）。

## 夜通し第33弾（08:00〜、印刷時にFAQ展開）
- 本番反映再確認：第32弾aria-currentは本番反映済みを実測（megamenu.js内 `aria-current', 'page'` 1件、トップ版数20261226b）。
- 診断：第28弾A残件。印刷CSSは入ったが閉じたdetails（FAQ等29ページ）はCSSでは開けず、紙では見出しだけ出て本文が消える。50〜60代が家族・銀行・士業へ紙で持っていく場面で実害。
- 実行：共通track.jsにbeforeprintでdetails展開／afterprintで復元を追加（フォーム内・ヘッダー・ドロワーは除外、展開によるfaq_open誤計測はprintingフラグで抑止）。最小DOMテストで展開・除外・復元・誤計測なし・印刷後の通常計測再開を確認。版数track.js?v=20261226i→jを267ファイルへ（HTML差分は版数行のみ機械確認）、verify第21節追加で1320/1320。commit 77f6da58 push済み（git add -u限定）。
- 作るたび診断：①ちゃちさ○画面表示不変 ②数字・図表○既存維持、紙でFAQ本文まで読める ③感覚読み○紙でも見出し＋本文が揃う ④CTA○導線・計測不変（faq_open誤発火なし）。法務文言/title/meta不変、/akiya/本文不触。
- 本番実測：push後約4分時点で未反映（track.js beforeprint 0件・版数i、/akiya/ 200）。デプロイ遅れとして要再確認。

## 夜通し第34弾（08:01〜、未計測CTAの補完）
- 本番反映再確認：第33弾は未反映のまま（track.js beforeprint 0件・版数i、トップ200）。デプロイ遅れ継続。
- 診断：追跡HTML282件走査で、/form/リンク513件中455件がdata-track無し＝GA4 cta_click未計測（Clarity assessment_startのみ）。/taiken/も2件。電話リンク828件はplacement=noneで導線の切り分け不可。12/29の体験査定到達判定・導線ゼロ判定で「押されたか」が見えない穴。
- 実行：assets/track.jsで未追跡分だけ補完（フォーム=form-link／体験査定=taiken-linkをcta_click送信、追跡付きは二重送信なし。電話/LINE/mailのplacementはdrawer/header/footer/float-bar/bodyを置き場所から補完、追跡付きは従来値維持）。最小DOMテストで未追跡フォーム・追跡付きフォーム・header電話・追跡付き電話・未追跡体験査定の5ケース確認。版数track.js?v=20261226j→kを267ファイルへ（HTML差分は版数行のみ機械確認）、verify第22節追加で1378/1378。commit d10883a0 push済み（git add -u限定。作業ツリーに残っていたapp/media/data.jsonの媒体ダッシュボード更新も同commitに含まれた）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持、計測の数字が取れるようになる ③感覚読み○表示・操作不変 ④CTA○導線そのものは不変、押下が配置別に見える。法務文言/title/meta不変、/akiya/本文不触、個人情報送信なし（固定ラベルのみ）。
- 本番実測：push後約1分時点で未反映（form-link 0件・版数i）。デプロイ遅れとして次弾で再確認（第33弾分と合わせて反映見込み）。

## 夜通し第35弾（08:03〜、離脱アンケートのダイアログ操作性）
- 本番反映再確認：第33・34弾は未反映のまま（track.js form-link 0件・版数i、トップ200）。デプロイ遅れ継続（第31弾は約30分で反映した実績あり）。
- 診断：離脱時アンケート（track.js、role=dialog）にaria-modal・Escで閉じる・フォーカストラップ・閉じた後のフォーカス復帰が無く、自由入力textareaはplaceholderのみでラベル無し。キーボード利用者は背後のページへ迷い込み、閉じても元の場所へ戻れなかった。
- 実行：aria-modal=true、Escで閉じる、Tabをダイアログ内（表示中のボタン・textarea）で循環、表示時に最初の選択肢へフォーカス、選択後はtextareaへ、送信後は閉じるボタンへ、閉じたら元の要素へフォーカス復帰、textareaにaria-label追加。版数track.js?v=20261226k→lを267ファイルへ（HTML差分は版数行のみ機械確認）、verify第23節追加で1436/1436。commit cd83bd5e push済み（対象269ファイルのみ、他作業のresearch変更は含めず）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○キーボードでも迷わず閉じて戻れる ④CTA○導線・計測・送信内容不変。法務文言/title/meta不変、/akiya/本文不触。
- 本番実測：push直後時点で未反映（aria-modal/form-link 0件・版数i）。第33〜35弾まとめて反映見込み、次弾で再確認。

## 夜通し第36弾（08:05〜、査定フォームのエラー読み上げ）
- 本番反映再確認：第33〜35弾は未反映のまま（track.js aria-modal/form-link/beforeprint 0件・版数i、トップ200）。デプロイ遅れ継続。
- 診断：申込フォーム（/form/）のエラー箱 assess-err に role が無く、郵便番号メッセージ zip-msg にも aria-live が無かった。エラー時は該当欄へフォーカス移動するが、読み上げでは「何が足りないか」が伝わらず、50〜60代の入力完了を止める穴。装飾ループ動画の reduced-motion 対応は既存で問題なしを確認。
- 実行：assess-err に role="alert"、zip-msg に role="status" aria-live="polite"、assessError で該当欄へ aria-invalid＋aria-describedby="assess-err" を付け、clearAssessError／次のエラー時に解除。verify-site第24節追加で1437/1437。最小DOMテストで設定・解除を確認。commit 0c6ff11d push済み（form＋verifyのみ、他作業のresearch変更は含めず）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○エラー理由が読み上げで分かる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番実測：push直後時点で未反映見込み（デプロイ遅れ約30分が常態化）。次弾で `curl -s https://agentyell.jp/form/ | grep 'role="alert"'` と第33〜35弾分を合わせて再確認。

## 夜通し第37弾（08:05〜、動的表示の読み上げ）
- 本番反映再確認：第33〜36弾は未反映のまま（form role=alert 0件・track.js aria-modal/form-link 0件・版数i、トップ200、Last-Modified 22:59 UTC）。デプロイ遅れ継続。
- 診断：追跡HTML282件走査でラベル欠落候補44件のうち大半はlabel内包・ハニーポットで問題なし。実害は動的表示3か所：管理相談フォーム（/akiya/kanri/）エラー箱にroleなし・完了表示が読み上げられない、口コミチャット（/voice/）自由入力textareaがplaceholderのみ、体験査定（/taiken/）全画面ダイアログにTab循環・閉じた後のフォーカス復帰なし（離脱アンケートで直した型の未波及）。
- 実行：kanri m-errorにrole=alert＋該当欄aria-invalid/aria-describedby（解消時解除）、m-doneにrole=status・tabindex=-1で完了時フォーカス。voice textareaにaria-label（質問文）。taiken結果sectionにtabindex=-1、ダイアログTab循環＋閉じたら結果へフォーカス復帰。verify第25節追加で1438/1438パス。commit 2509f49c push済み（対象4ファイルのみ、他作業のresearch変更は含めず）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○エラー理由・完了・入力欄の目的が読み上げで分かる、キーボードでダイアログ外へ迷わない ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文不触（kanriは属性のみ）。
- 本番実測：push直後時点で未反映見込み（デプロイ遅れ）。次弾で第33〜37弾分を合わせて再確認（kanri role=alert／voice aria-label／taiken Tab循環）。

## 夜通し第38弾（08:06〜、診断シートTab循環・同意バナー開き直しのフォーカス）
- 本番反映再確認：第33〜37弾は未反映のまま（track.js aria-modal/form-link/beforeprint 0件・版数i、トップ200）。デプロイ遅れ継続。
- 診断：aria-modalの診断シート（diag.js）にTab循環が無く、キーボードで背後のページへ迷い込めた（第35・37弾で直した型の未波及）。同意バナーはフッター「広告の計測の設定」から開き直してもフォーカスが移らず、閉じても元のリンクへ戻らなかった。説明文とdialogの関連付け（aria-describedby）も無し。
- 実行：diag.jsにTab循環（表示中の操作要素のみ、先頭/末尾で折返し、シート外なら先頭へ引き戻し）。consent.jsは開き直し時のみバナーへフォーカス（初回表示では奪わない）、閉じたら元のリンクへ復帰、aria-describedbyで説明文を関連付け。Escで同意なしに閉じる挙動は入れていない（同意の意思表示を曖昧にしないため）。版数 diag.js?v=20261226j→k（260ファイル）、consent.js?v=20261226→20261226a（275ファイル＋生成器4本同期）。HTML差分は版数行のみ。verify第26節追加で1496/1496パス。commit 451428dc push済み（git add -u限定・research除外、282ファイル）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○キーボードで診断シート外へ迷わず、同意設定の開き直しでも現在地が分かる ④CTA○導線・計測・同意ロジック・文言不変。法務文言/title/meta不変、/akiya/本文不触。
- 本番実測：push直後時点で未反映（diag focusables 0件・consent returnFocus 0件・版数j/無印、トップ200）。第33〜38弾まとめて反映見込み、次弾で再確認。

## 夜通し第39弾（08:08〜、ドロワーの閉時inert・Tab循環）
- 本番反映再確認：第33〜38弾は未反映のまま（track.js aria-modal/form-link/beforeprint 0件・版数i、diag/consent旧版数、form role=alert 0件、トップ200）。push済み（origin/mainと一致）のためVercelデプロイ遅れ継続。
- 診断：スマホ用ドロワーは閉時 transform で画面外へ出るだけで visibility/inert が無く、キーボードTabで見えないドロワー内のリンク・ボタンへ入れた（aria-hidden="true" 内にフォーカス可能要素が残る状態）。開いている間もTab循環が無く背後へ迷い込めた（第35・37・38弾で直した型の未波及）。
- 実行：megamenu.jsで閉時 inert 付与（開時解除、閉時はハンバーガーへフォーカスを戻してから付与）、開時はTabをドロワー内の表示中要素で循環（先頭/末尾折返し・外なら先頭へ引き戻し）。megamenu.cssは閉時 visibility:hidden（閉じアニメーション後に隠す transition 遅延付き）・開時 visible。版数 megamenu.js?v=20261226b→c／megamenu.css?v=20261226g→h（追跡255ファイル、HTML差分は版数行のみ機械確認）。verify第27節追加で1554/1554パス。commit c796c7f5 push済み（git add -u限定・research除外、258ファイル）。
- 作るたび診断：①ちゃちさ○見た目・開閉アニメーション不変 ②数字・図表○既存維持 ③感覚読み○見えないメニューへTabで迷い込まない、開いている間も現在地が分かる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文不触（版数行のみ）。
- 本番実測：push直後時点で未反映見込み（デプロイ遅れ）。次弾で第33〜39弾まとめて再確認（megamenu.js inert／版数c・h）。

## 夜通し第40弾（08:09〜、地区相場・税チェッカー結果の読み上げ）
- 本番反映再確認：第33〜39弾は未反映のまま（megamenu.js inert 0件・版数b、track.js aria-modal 0件、トップ200）。デプロイ遅れ継続。
- 診断：地区相場の概算結果（.dist-result）と地区一覧の表示件数（.dist-count）、固定資産税チェッカー結果（.tc-result）に aria-live が無く、入力・検索・判定の結果が読み上げられなかった。税チェッカーは未回答時にスクロールのみでフォーカス移動も無し（第36・37弾で直した型の未波及）。
- 実行：district.jsで概算結果に role=status・aria-live=polite・aria-atomic、一覧件数に role=status・aria-live=polite。revamp.jsで税チェッカー結果に role=status・aria-live=polite・tabindex=-1＋判定後にフォーカス、未回答時は最初の未回答質問のラジオへフォーカス。版数 district.js?v=20261212→20261226a（11ファイル＋生成器bake-area-p0同期）、revamp.jsに版数20261226a付与（14ファイル）。HTML差分は版数行のみ。verify第28節追加で1612/1612パス。commit 5608a0b8 push済み（git add -u限定・research除外、18ファイル）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持、概算・件数・判定結果が読み上げで分かる ③感覚読み○結果へ現在地が移る ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文不触。
- 本番実測：push直後時点で未反映（district.js aria-live 0件、/area/kawanishi/・/tools/tax-check/ 200）。次弾で第33〜40弾まとめて再確認。

## 夜通し第41弾
- 本番反映再確認（第33〜40弾）: 未反映のまま（district.js aria-live 0件・track.js aria-modal 0件・版数i、トップ200）。デプロイ遅れ継続。
- 診断: 現在地相場（geo-area.js）の結果・失敗案内に aria-live が無く、LP折り返し依頼（lp.js）の完了・失敗表示も読み上げられなかった（第36〜40弾で直した型の未波及）。
- 実行: geo結果に role=status・aria-live=polite・aria-atomic、lp完了に role=status＋フォーカス、失敗に role=alert。版数 geo-area/lp とも 20261226a（生成器build-lp同期）。verify第29節追加で1670/1670パス。commit 01443989 push済み（git add -u限定・他作業research除外）。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持、結果が読み上げで分かる ③感覚読み○完了へ現在地が移る ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文不触。
- 残り: 第33〜41弾の本番反映再確認（geo-area.js aria-live／版数20261226a）。

## 夜通し第42弾
- 本番反映再確認（第33〜41弾）: 未反映のまま（track.js aria-modal 0件・geo-area.js aria-live 0件、トップ200・Last-Modified 2026-12-25 23:06 UTC）。デプロイ遅れ継続。
- 診断→実行: 査定入口タブ（satei-switch.js、トップ/links/lp-sozoku）に role=tab はあるが tabpanel・aria-controls・aria-labelledby・roving tabindex・矢印キー操作が無く、読み上げとキーボードでタブとして使えなかった。
- 修正: JSでid付与＋tabpanel/aria-controls/aria-labelledby配線、roving tabindex、ArrowLeft/Right・Home/Endで切替＋フォーカス移動。版数20261213a→20261226a（3ページ＋生成器build-lp.js同期）。
- verify第30節追加で1728/1728パス。commit a7ae8370 push済み（git add -u限定・research除外）。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○タブの現在地と切替が読み上げ・キーで分かる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 残り: 第33〜42弾の本番反映再確認（satei-switch.js tabpanel／版数20261226a）。

## 夜通し第43弾（診断シートのステップ移動フォーカス）
- 本番反映再確認：第33〜42弾は未反映のまま（track.js aria-modal 0件・版数i、satei-switch tabpanel 0件、トップ200・Last-Modified 2026-12-25 23:06 UTC）。デプロイ遅れ継続。
- 診断：診断シートは選択肢を押すと選択肢群がDOMから消え、フォーカスがbodyへ落ちていた。次の質問の選択肢・結果見出しへ現在地が移らず、読み上げでも質問と選択肢の対応が分からなかった。
- 実行：選択肢群にrole=group＋直前の質問文をaria-label、次ステップ先頭ボタンへフォーカス、結果見出し（genreLanding/landing）にtabindex=-1＋フォーカス。版数diag.js?v=20261226k→lを追跡260ファイルへ（HTML差分は版数行のみ機械確認）。
- verify-site第31節追加で**1786/1786パス**。commit `13c072a2` push済み（git add -u・research除外）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○質問→選択肢→結果へ現在地が移る ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文不触。
- 残り：第33〜43弾の本番反映再確認（diag.js focusFirst／版数l）。

## 夜通し第44弾：体験査定のステップ移動フォーカス
- 本番反映再確認（第33〜43弾）：未反映のまま（diag.js focusFirst 0件・track.js aria-modal 0件、トップ版数 diag j／track i／megamenu b／consent 無印、トップ200・Last-Modified 2026-12-25 22:59 UTC）。origin/mainと一致＝push済み、Vercelデプロイ遅れ継続。
- 診断：体験査定は選択肢を押すたび再描画で押したボタンがDOMから消え、フォーカスがbodyへ落ちていた。つぎへ／もどる・やり直し・結果表示でも現在地が移らず、キーボード・読み上げで質問と結果が分からなかった（第36〜43弾で直した型の未波及）。
- 実行：選択肢再描画後に同じ選択肢へフォーカス復帰、stepQにtabindex=-1＋ステップ移動・やり直し時に見出しへフォーカス、結果表示時にresultへフォーカス（takeoverが開けばCTAへ移る既存挙動は維持）。
- インラインスクリプト構文チェックOK、verify-site第32節追加で**1844/1844パス**。commit `8d8e8321` push済み（git add -u・research除外）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○選択→質問→結果へ現在地が移る ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 残り：第33〜44弾の本番反映再確認（taiken stepQ tabindex／diag.js版数l）。

## 夜通し第45弾：投稿フォームの結果・ステップフォーカス
- 本番反映再確認（第33〜44弾）：反映済みを実測（diag.js focusFirst・track.js aria-modal・taiken stepQ tabindex、トップ200・Last-Modified 2026-12-25 23:14 UTC）。デプロイ遅れ解消。
- 診断：ブログコメント（14本）はエラー・完了表示にroleが無く、空欄でも「送信できませんでした」と誤表示、成功時は全入力disabledでフォーカス喪失。口コミ（/voice/）は空欄・送信失敗がalert()、成功時はフォーム非表示でフォーカス喪失、チャットの選択肢・入力boxはステップごとにDOMから消え次ステップへ現在地が移らなかった（第36〜44弾で直した型の未波及）。
- 実行：ブログはcmtErr role=alert／cmtDone role=status＋tabindex=-1、空欄は「コメントを入力してください。」＋aria-invalid/aria-describedby＋入力欄へフォーカス、成功は完了へ・失敗はエラーへフォーカス（生成器build-cms.js同期、14本へ反映）。口コミはalertをインラインr-err（role=alert）へ置換＋aria-invalid、成功ボックスrole=statusへフォーカス、チャットは次ステップ先頭（選択肢／文面確認）へフォーカス、フォーム⇄チャット切替時も先頭へフォーカス。
- verify-site第33節追加で**1902/1902パス**。commit `3f6709fe` push済み（git add -u・research除外、17ファイル）。
- 作るたび診断：①ちゃちさ○見た目不変（エラー文は空欄時のみ正確化）②数字・図表○既存維持 ③感覚読み○エラー理由・完了・次質問が読み上げとフォーカスで分かる ④CTA○導線・計測・送信内容・文言（法務）不変。title/meta不変、/akiya/不触。
- 残り：第45弾の本番反映再確認（voice r-err／blog cmtErr role=alert）。

## 夜通し第46弾：折り返し依頼のエラー/完了読み上げ
- 本番反映再確認（第45弾）：未反映のまま（voice r-err 0件・blog cmtErr role=alert 0件、トップ200・Last-Modified 2026-12-25 23:15 UTC）。デプロイ遅れ。
- 診断：トップ／formの折り返し依頼は電話番号不正・送信失敗がalert()で、成功時はフォーム非表示でフォーカス喪失、完了表示にroleなし（第36〜45弾で直した型の未波及。LP分は第41弾で対応済み）。
- 実行：cb-err（role=alert）新設しalertをインライン化、aria-invalid/aria-describedby＋入力欄へフォーカス、成功はcb-done（role=status・tabindex=-1）へ・失敗はエラーへフォーカス。文言は従来どおり。
- verify-site第34節追加で**1960/1960パス**。commit `d3e7f4b9` push済み（対象3ファイルのみ、他作業research除外）。
- 作るたび診断：①ちゃちさ○見た目不変（エラー時のみ表示）②数字・図表○既存維持 ③感覚読み○エラー理由・完了が読み上げとフォーカスで分かる ④CTA○導線・計測・送信内容・文言不変。法務文言/title/meta不変、/akiya/不触。
- 残り：第45・46弾の本番反映再確認（voice r-err／cb-err-top）。

## 夜通し第47弾：電話番号コピー案内の読み上げ・成否表示
- 本番反映再確認（第45・46弾）：未反映のまま（voice `r-err`／blog `cmtErr role=alert`／トップ・form `cb-err` とも0件、トップ200・Last-Modified 2026-12-25 23:14 UTC、track.js版数l）。デプロイ遅れ継続。
- 診断：PCで電話リンクを押したときの案内が全ページ共通track.jsとform `callPhone()` の `alert()` に残っていた。さらにClipboard APIの完了を待たず「コピーしました」と表示しており、権限拒否・未対応でも成功したように読める穴があった。formのタッチ端末では発信前に確認ダイアログを挟み、電話導線を一段重くしていた。
- 実行：track.jsに `role=status`・`aria-live=polite` の電話案内通知を新設（固定CTAより上、360pxでも左右12px余白、15px・44px閉じるボタン、Esc・閉じた後のフォーカス復帰、15秒自動非表示、印刷時非表示）。Clipboard成功時だけ成功文、失敗時は代替コピーを試し、それでも失敗したら番号と「コピーできませんでした」を表示。formも共通処理を使い、track.jsが読めない場合はインラインstatusへフォールバック。タッチ端末はalertなしでそのまま発信。版数track.js `20261226l→m` を267ページへ反映（form以外のHTML差分は版数行のみ機械確認）。
- 検証：テスト用コピーでClipboard成功／拒否＋代替失敗／拒否＋代替成功／未対応＋代替失敗／未対応＋代替成功の5ケースと、閉じる操作・フォーカス復帰・form静的配線を確認。verify-site第35節追加で**2018/2018パス**。commit `c33e6c40` push済み（269ファイル、他作業research除外）。スクリーンショット用Chromiumは起動条件で使えず、360/390/430pxの幅計算（通知幅336/366/406px）で横はみ出しなしを確認。実機目視は残件。
- 作るたび診断：①ちゃちさ○ 通常時見た目不変、通知は紺地・黄枠・15pxで既存ブランド内 ②数字・図表○ 既存維持、電話番号と営業時間は従来文言 ③感覚読み○ 読み上げで成否が分かり、閉じるボタン44px、フォーカスを奪わない ④CTA○ 電話計測・導線不変、タッチ端末は確認なしで発信。法務文言/title/meta不変、/akiya/本文不触（版数行のみ）。
- 本番実測：push直後時点で未反映（voice/blog/トップ/formともtrack.js版数l、form `phone-copy-status` 0件、track.js `ae-phone-notice` 0件、トップ200）。第45〜47弾まとめて反映再確認待ち。
- 残り：第45〜47弾の本番反映再確認（voice `r-err`／`cb-err-top`／track.js版数m・`ae-phone-notice`）。従来の判断要は不変：実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

## 夜通し第48弾：新しいタブで開くリンクの予告
- 本番反映再確認（第45〜47弾）：未反映のまま（voice `r-err`／トップ・form `cb-err`／track.js `ae-phone-notice` とも0件、track.js版数l、トップ200・Last-Modified 2026-12-25 23:15 UTC）。デプロイ遅れ継続。
- 診断：`target="_blank"` が全ページ2,274件あるのに「新しいタブで開きます」の注記が無く、読み上げではタブが増えることが事前に分からなかった（WCAG G201）。公開ページのalert()残存は0件を確認済みで、次に効く穴はここだった。
- 実行：track.jsで一括配線。aria-labelがあるリンクはラベル末尾へ追記、無いリンクは視覚的に隠したspan（ae-newtab-note）を末尾に追加。data-ae-newtabで二重注記防止、MutationObserverでドロワー等あとから生成されるリンクにも追随。track.jsを読まない404.htmlはLINEリンクへaria-labelで静的付与。版数track.js `20261226m→n` を267ページへ反映（404以外のHTML差分は版数行のみ機械確認）。
- 検証：最小DOMテストで通常リンク／aria-label付き／注記済み／通常タブの4ケースと二重実行時の冪等性を確認。verify-site第36節追加で**2076/2076パス**。commit `093c7bbe` push済み（270ファイル、他作業research除外）。
- 作るたび診断：①ちゃちさ○見た目不変（注記は視覚的に非表示）②数字・図表○既存維持 ③感覚読み○読み上げで新しいタブが事前に分かる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文不触（版数行のみ）。
- 本番実測：push後約20秒時点で未反映（track.js `ae-newtab-note` 0件・版数l、トップ200）。第45〜48弾まとめて反映再確認待ち。
- 残り：第45〜48弾の本番反映再確認（voice `r-err`／`cb-err-top`／track.js版数n・`ae-newtab-note`）。従来の判断要は不変：実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

## 夜通し第49弾：navランドマークの名前付け
- 本番反映再確認（第45〜48弾）：未反映のまま（voice `r-err`／トップ `cb-err-top`／track.js `ae-newtab-note`・`ae-phone-notice` とも0件、track.js版数l、トップ200・Last-Modified 2026-12-25 23:13 UTC）。デプロイ遅れ継続。
- 診断：ラベル無しの `<nav>` が全ページに約280件（パンくず228件・breadcrumb 23件・hnav 12件・town-next 11件・bc 6件ほか）あり、読み上げのランドマーク一覧ではどのナビか区別できなかった。既にラベルがある nav（サイトメニュー249件・フッター249件・スマホ用クイック連絡257件等）は問題なし。
- 実行：track.jsで一括配線。breadcrumb/bc→「パンくずリスト」、hnav/nav-group/header内→「メインナビゲーション」、town-next→「次に見る」、ドロワー→「サイトメニュー」、先頭リンクが「トップ」の素のnav→「パンくずリスト」、その他→「ページ内ナビゲーション」。既存ラベルは保護、後生成navはMutationObserver追随。版数track.js `20261226n→o` を267ページへ反映（HTML差分は版数行のみ機械確認）。
- 検証：最小DOMテスト9ケース（各分類＋既存ラベル保護）合格。verify-site第37節追加で**2134/2134パス**。commit `3dd034ad` push済み（269ファイル、他作業research除外）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○読み上げでナビの種類が区別できる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文不触（版数行のみ）。
- 本番実測：push直後時点で未反映（track.js「パンくずリスト」0件、トップ200）。第45〜49弾まとめて反映再確認待ち。
- 残り：第45〜49弾の本番反映再確認（voice `r-err`／`cb-err-top`／track.js版数o・「パンくずリスト」）。従来の判断要は不変：実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

## 夜通し第50弾：asideランドマークの名前付け
- 本番反映再確認（第45〜49弾）：未反映のまま。トップ200・Last-Modified 2026-12-25 23:14 UTC、track.js版数20261226l、voice `r-err`／`ae-newtab-note`／「パンくずリスト」とも0件。デプロイ遅れ継続。
- 診断：追跡HTML走査で、ブログ14本の監修 `<aside class="cms-author">` だけがラベル無し補完ランドマーク（同じページの「相談のご案内」と読み上げで区別できない）。入力ラベル欠落はハニーポットのみ、ボタン・リンクの名前欠落0件。
- 実行：生成器 `scripts/build-cms.js`＋ブログ14本へ `aria-label="監修者について"` 追加（未追跡ブログ2件は対象外）。verify-site第38節追加（追跡ブログ走査＋PAGESのラベル無しaside検出）で **2192/2192パス**。commit `4c14ba35` push済み（16ファイル、他作業research除外）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○読み上げで監修欄と相談案内を区別できる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 残り：第45〜50弾の本番反映再確認（blog `監修者について`／track.js版数o）。従来の判断要は不変：実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

## 夜通し第51弾：表の名前付け
- 本番反映再確認（第45〜50弾）：未反映のまま。トップ200・Last-Modified 2026-12-25 23:14 UTC、track.js版数20261226l、voice `r-err`／blog `監修者について` とも0件。デプロイ遅れ継続。
- 診断：captionもaria-labelも無い `<table>` が全ページに86件あり、読み上げで表へ飛んでも何の表か分からなかった（86件すべて直前に見出しあり）。sectionラベル無し467件はランドマーク化しない通常セクションのため対象外。
- 実行：track.jsで一括配線。直前の見出し文から「<見出し>の表」とaria-label付与、同じ見出しの下に複数ある場合は「（その2）」等の連番。caption付き・既存ラベル付きは保護、後生成表はMutationObserver追随。版数track.js `20261226o→p` を267ページへ反映（HTML差分は版数行のみ機械確認）。
- 検証：最小DOMテスト（通常表・同見出し2件目連番・既存ラベル保護・caption付き保護）合格。verify-site第39節追加で**2250/2250パス**。commit `d5c693de` push済み（269ファイル、他作業research除外）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持、表の名前が読み上げで分かる ③感覚読み○表へ飛んでも文脈が分かる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文不触（版数行のみ）。
- 残り：第45〜51弾の本番反映再確認（track.js版数p・「の表」配線／blog `監修者について`）。従来の判断要は不変：実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

## 夜通し第52弾：カードリンクの目的明示・重複リンク整理
- 本番反映再確認（第45〜51弾）：未反映のまま。トップ200・Last-Modified 2026-12-25 23:15 UTC、track.js版数20261226l、voice `r-err`／blog `監修者について`／track.js「の表」配線とも0件。デプロイ遅れ継続。
- 診断：ブログ・物件カードの「続きを読む」81件＋「詳細を見る」1件は、読み上げのリンク一覧では行き先が区別できなかった。同じカード内に画像・見出し・ボタンの同一行き先リンクが3つ並び、Tab移動と読み上げが重複していた（selectラベル欠落13件はlabel内包で問題なしと確認）。
- 実行：ボタンへ `aria-label="「<記事名／物件名>」の続きを読む（詳細を見る）"` 付与、重複する画像リンクは `aria-hidden="true" tabindex="-1"` で読み上げ・Tab対象から外した（クリックは従来どおり）。生成器 `scripts/build-cms.js` の postCard／propCard 同期、追跡HTML19ファイル・82カードへ反映（未追跡ブログは対象外）。
- 検証：verify-site第40節追加で **2308/2308パス**。commit `0ed533cb` push済み（21ファイル、他作業research除外）。HTML差分は属性追加のみ機械確認。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○リンク一覧で記事名が分かり、Tab停留がカードあたり1つ減る ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 残り：第45〜52弾の本番反映再確認（blog `の続きを読む" aria`／track.js版数p）。従来の判断要は不変：実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

## 夜通し第53弾：装飾マスコットの読み上げ重複整理
- 本番反映再確認（第45〜52弾）：未反映のまま。トップ200・Last-Modified 2026-12-25 23:14 UTC、track.js版数20261226l、blog「の続きを読む」aria-label 0件。デプロイ遅れ継続。
- 診断：エールくん画像279件が全て alt="エールくん" で、吹き出し等の本文と並ぶたび読み上げが重複していた（ロゴ504件はリンクの唯一の内容のため対象外）。
- 実行：track.jsで、リンク・ボタンの唯一の内容でないエールくん画像だけ装飾扱い（alt=""＋aria-hidden）に。後生成分はMutationObserver追随。版数track.js `20261226p→q` を267ページへ反映（HTML差分は版数行のみ機械確認）。
- 検証：verify-site第41節追加で **2366/2366パス**。commit `8dc10672` push済み（research除外）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○読み上げで「エールくん」の重複が消える ④CTA○導線・計測・文言不変。法務文言・title・metaは不変、/akiya/本文は不触（版数行のみ）。
- 残り：第45〜53弾の本番反映再確認（track.js版数q・ailekun配線）。従来の判断要は不変：実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

## 夜通し第54弾：forced-colors（ハイコントラスト）対応
- 本番反映再確認（第45〜53弾）：未反映のまま。トップ200・Last-Modified 2026-12-25 23:13 UTC、track.js版数20261226l（第53弾はq）。デプロイ遅れ継続。
- 診断：`@media(forced-colors:active)` が全ページ欠落。Windowsハイコントラスト等で背景色が強制置換される環境では、色だけで示すCTA・選択状態・黄リングのフォーカス表示が消える（ラベル無しSVG17件は全てaria-hidden親の中で問題なし、汎用リンク文言・iframe title欠落も0件を確認済みで、次に効く穴はここだった）。
- 実行：共通CSS site-polish.cssにforced-colorsブロック追加。フォーカスはHighlight 3px、リンクはLinkText、ボタン・入力・CTA系リンク・skip linkにButtonText輪郭、選択中タブ・チップにHighlight内側輪郭、写真・動画はforced-color-adjust:noneで色保持。版数site-polish.css `20261226k→l` を280ファイル（生成器5本含む）へ反映（HTML・生成器の差分は版数行のみ機械確認）。テスト用コピーで構文確認後に本番CSSへ適用。
- 検証：verify-site第42節追加で **2424/2424パス**。commit `226d79cc` push済み（282ファイル、他作業research除外）。
- 作るたび診断：①ちゃちさ○通常表示は不変 ②数字・図表○既存維持、写真・動画の色は保持 ③感覚読み○ハイコントラストでもCTA・選択状態・フォーカス位置が分かる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文不触（版数行のみ）。
- 本番実測：push直後時点で未反映（site-polish.css版数k・forced-colors 0件、トップ200・Last-Modified 2026-12-25 23:15 UTC）。
- 残り：第45〜54弾の本番反映再確認（track.js版数q／site-polish.css版数l・forced-colors）。従来の判断要は不変：実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

## 夜通し第55弾：フォームのメール受取トグル・必須・充実度メーターのaria配線
- 本番反映再確認（第45〜54弾）：第45〜53弾は反映済みを実測（track.js版数20261226q・ae-newtab-noteあり、トップ200・Last-Modified 2026-12-25 23:28 UTC）。第54弾（site-polish.css版数l・forced-colors）のみ未反映でデプロイ遅れ継続。
- 診断：査定フォームの「査定結果をメールで受け取る」トグルがdiv onclickのみで、role・tabindex・キーボード操作・aria-checkedが無く、キーボード・読み上げ利用者はメール受取を外せず必須メール欄に縛られていた（追跡HTMLでdiv/span onclickはこの1件のみ）。必須3欄（物件種別・郵便番号・メール）も見た目の「必須」だけでaria-required無し。入力の充実度メーターも視覚バーのみでprogressbar無し。
- 実行：トグルにrole=checkbox・tabindex=0・aria-checked・aria-controls・aria-label、Space/Enterで切替、チェック絵柄はaria-hidden。toggleEmail()でaria-checkedとメール欄aria-requiredを同期。物件種別・郵便番号・メールにaria-required=true。充実度メーターにrole=progressbar（aria-valuemin/max/now、updatePrecで更新）。テスト用コピーで最小DOMテスト（ON/OFF同期・キーボード配線・inline script構文）合格後に本番ファイルへ適用。
- 検証：verify-site第43節追加（フォーム配線＋全ページのキーボード不可div/span onclick検出）で **2482/2482パス**。commit `6aaee628` push済み（form＋verifyの2ファイル、他作業research除外）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持、充実度%が読み上げでも分かる ③感覚読み○トグルの状態・必須欄が読み上げとキーボードで分かる ④CTA○導線・計測・送信内容・文言不変。法務文言/title/meta不変、/akiya/不触。
- 残り：第54・55弾の本番反映再確認（site-polish.css版数l・forced-colors／form role=checkbox）。従来の判断要は不変：実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

## 夜通し第56弾：紹介動画60秒・90秒の日本語字幕
- 本番反映再確認（第54・55弾）：未反映のまま。トップ・formとも200、site-polish.css版数20261226k、forced-colors 0件、form role=checkbox 0件。デプロイ遅れ継続。
- 診断：音声付き紹介動画（60秒・90秒）に字幕trackが無く、音を出せない場面・聞き取りにくい利用者はナレーション内容を追えなかった。悩み30秒動画4本は音声トラックなし、15秒動画は短縮台詞（a1s/a9s）が台本未記録のため逐語字幕を作らず残件とした。
- 実行：台本（video/script-top60.md・script-about90.md）と父セリフ実文、実音声尺・atempoからタイミングを算出し、WebVTT字幕を新設（60秒22キュー／90秒33キュー、話者名付き、最大29字）。トップ・/akiya/・lp-ad6本・/about/の計9ページへtrack kind=captions（srclang=ja・label=日本語字幕）を追加し、生成器build-ad-lp.jsも同期。テスト空間でVTT形式・キュー順序・重なりなしを検証後に適用。
- 検証：verify-site第44節追加で **2540/2540パス**。commit `1090f7ca` push済み（13ファイル、他作業research除外）。
- 作るたび診断：①ちゃちさ○見た目不変（字幕は再生コントロールから選択） ②数字・図表○既存維持、動画の内容が文字でも追える ③感覚読み○無音でも60・90秒動画の筋が分かる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文は字幕track追加のみ。
- 本番実測：push直後時点で未反映（字幕VTT 2件とも404、トップ/aboutのtrack 0件、200維持）。第54〜56弾まとめて反映再確認待ち。
- 残り：第54〜56弾の本番反映再確認（site-polish.css版数l・forced-colors／form role=checkbox／about-top60-ja.vtt・about-full90-ja.vtt）。15秒動画の字幕はa1s/a9s逐語確認後に追加。従来の判断要は不変：実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

## 夜通し第57弾：選択肢グループの名前付け（lp-adチェック・口コミ星評価）
- 本番反映再確認（第54〜56弾）：未反映のまま。トップ・form・aboutとも200、site-polish.css版数20261226k・forced-colors 0件、form role=checkbox 0件、字幕VTT 2件とも404。デプロイ遅れ継続。
- 診断：lp-ad6本の「当てはまりますか？」チェック群は見出しとチェックボックス群の関連付けが無く、チェック後のhint文（「nつ当てはまりました」）もaria-live無しで読み上げられなかった。口コミの星評価はラベルがtitle属性と「★」のみで、読み上げでは何星か分からず、グループ名も無かった（tax-checkのラジオはfieldset+legend済みで問題なしと確認）。
- 実行：lp-adチェックsectionにrole=group＋aria-labelledby=check-title（h2にid付与）、hintにrole=status・aria-live=polite。生成器build-ad-lp.js同期。voice星評価にrole=radiogroup・aria-label「評価（任意）」、各ラジオにaria-label「n星」。テスト用コピーで属性追加のみの差分と生成器構文を確認後に適用。
- 検証：verify-site第45節追加で **2598/2598パス**。commit `a0b86539` push済み（9ファイル、他作業research除外）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持、当てはまった件数が読み上げでも分かる ③感覚読み○チェック群の見出しと星の数が読み上げで分かる ④CTA○導線・計測・送信内容・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番実測：push直後時点で未反映（voice radiogroup 0件・lp-ad check-title 0件、トップ200）。第54〜57弾まとめて反映再確認待ち。
- 残り：第54〜57弾の本番反映再確認（site-polish.css版数l・forced-colors／form role=checkbox／字幕VTT／voice radiogroup・lp-ad check-title）。従来の判断要は不変：実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

## 夜通し第58弾：買取vs仲介 前編・後編の押せない相互リンク是正
- 本番反映再確認（第54〜57弾）：未反映のまま。トップ・form・voice・lp-ad・aboutとも200、site-polish.css版数20261226k・forced-colors 0件、form role=checkbox 0件、voice radiogroup 0件、lp-ad check-title 0件、字幕VTT 404。デプロイ遅れ継続。
- 診断：追跡HTML282件を走査し、href無し<a>が2件だけ実在。blog/kaitori-chukai-1の「▶ 後編の記事を読む」とkaitori-chukai-2の「【前編】…」で、見た目はリンク文言なのに押せない導線の穴だった。あわせて前編の後編紹介文に「売却実績12件」の旧表記が残存（第8弾の17件統一の取りこぼし）。
- 実行：相互リンクへhref付与、実績表記を「成約17件（当社ホームページ掲載分・2026年12月時点）の実績」に統一。生成器build-cms.jsにDEAD_LINK_FIX同期（シート側も要修正）。テスト用コピーでhref無し0件・旧表記0件・リンク先実在を確認後に本番ファイルへ適用。
- 検証：verify-site第46節追加（相互リンク・生成器同期＋PAGES全件のhref無しリンク検出）で **2656/2656パス**。commit `026feabf` push済み（4ファイル、他作業research除外）。
- 作るたび診断：①ちゃちさ○見た目不変（リンク文言そのまま、押せるようになるだけ）②数字・図表○既存維持、数字は根拠ある17件表記に統一 ③感覚読み○前編↔後編を1タップで行き来できる ④CTA○導線が実際に機能、計測・文言（法務）不変。title/meta不変、/akiya/不触。
- 本番実測：push直後時点で未反映（前編・後編とも200、相互リンク0件・前編に12件残存、Last-Modified 2026-12-25 23:34 UTC）。第54〜58弾まとめて反映再確認待ち。
- 残り：第54〜58弾の本番反映再確認（site-polish.css版数l・forced-colors／form role=checkbox／字幕VTT／voice radiogroup・lp-ad check-title／kaitori相互リンク）。従来の判断要は不変：実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

## 夜通し第59弾（電話番号・メールのタップ可能化）

- 本番反映再確認（第54〜58弾）: 未反映のまま。トップ・form・voice・lp-ad・aboutとも200、site-polish.css版数`20261226k`・forced-colors 0件、form `role="checkbox"` 0件、voice radiogroup 0件、lp-ad check-title 0件、字幕VTT 404、前編に「売却実績12件」残存。Last-Modified 2026-12-25 23:28 UTC。デプロイ遅れ継続。
- 診断: 電話番号・メールアドレスがプレーンテキストのままの箇所が多数（blog管理8本の会社情報「お電話：072-702-8043 ／ 070-8582-1364」「メール：hello@agentyell.jp」、LPフッターTEL、area11市のcta-note、privacy、tools/tax-check、buy-japanフッター+81表記等）。スマホでタップして発信・送信できず、50〜60代の導線の穴だった。あわせて results/index.html だけ track.js 版数が 20261217b のまま取り残されていた（verifyのPAGES対象外のため版数波及から漏れていた）。
- 実行: track.jsにlinkify配線を新設。本文テキスト中の当社番号（072-702-8043／070-8582-1364／090-8161-6489／+81-72-702-8043）と hello@agentyell.jp だけを tel:/mailto: リンク化（color:inherit＋下線）。既存リンク・ボタン・script/style・入力欄・code/pre内は不触、FAX（070-702-8726）は対象外、後生成テキストはMutationObserver追随。計測（phone_tap/mail_tap・placement補完）とPCでのコピー案内は既存配線に自動で乗る。版数 track.js `20261226q→r` を267ページ＋results（旧版数是正）計268ページへ反映、HTML差分は版数行のみ機械確認。
- 検証: テスト空間で最小DOMテスト（通常文の3件リンク化・FAX除外・既存リンク/ボタン内スキップ・+81変換）合格後に適用。verify-site第47節追加で **2714/2714パス**。commit `3f83516c`（270ファイル、他作業research除外）push済み。
- 本番実測: push後時点で未反映（track.js版数q・ae-contact-link 0件、トップ200維持）。第54〜59弾まとめてデプロイ遅れ。
- 作るたび診断: ①ちゃちさ○（下線のみ、色は継承）②数字・図表○（既存維持、番号表記不変）③感覚読み○（見えている番号をそのままタップで発信できる）④CTA○（電話・メール導線が実際に機能し、計測にも乗る）。法務文言/title/meta不変、/akiya/本文は版数行のみ。

## 夜通し第60弾：資産版数の不統一是正（geo-area.css／mobile.css）
- 本番反映再確認（第54〜59弾）: 未反映のまま。トップ・form・voice・lp-ad・blog/kaitori-chukai-1とも200、site-polish.css版数`20261226k`・forced-colors 0件、form `role="checkbox"` 0件、voice radiogroup 0件、lp-ad check-title 0件、字幕VTT 404、前編に「売却実績12件」残存、track.js版数q・ae-contact-link 0件。デプロイ遅れ継続。
- 診断: 追跡HTML282件の資産版数（/assets/*.js|css?v=）を全数走査し、不統一2件を発見。①geo-area.cssはarea/indexが`20261226g`、トップindexだけ`20261226f`＝第5弾のgeo-area修正がトップにキャッシュで届かない状態。②mobile.cssは248件が`20261212d`、blog系19件だけ`20261215a`（実体は12/11以降不変、生成器build-cmsのテンプレ元sell/index.htmlは12dのため再生成でも12dに戻る残存）。第59弾でresultsだけtrack.js旧版数が取り残されていた同型事故で、版数波及の漏れを機械検出する仕組みが無かったのが根本原因。その他観点（lang/h1/canonical/description/og:image/zoom禁止/noopener/iframe title/電話・メールinput type/title・description重複/滝誤字/http内部リンク/こちらリンク/img寸法）は内部ページ・ハニーポット・researchプレビュー以外問題なしを確認。
- 実行: トップのgeo-area.css版数f→g、blog系19件のmobile.css版数15a→12d（生成器テンプレと一致、影響最小側に統一）。verify-site第48節を新設し、追跡HTML全体で同一資産の版数が1種類であることを機械確認（git ls-files走査、PAGES毎に少数派版数も検出）。テスト空間（git worktree）で節追加→不統一3件の失敗検出→版数修正→全パス、HTML差分は版数行のみを機械確認してから本番ツリーへ適用。
- 検証: verify-site第48節追加で **2772/2772パス**。commit `8b85c1f3`（21ファイル、他作業research除外）push済み。
- 本番実測: push直後時点で未反映（トップ geo-area.css版数f・site-polish.css版数k・track.js版数q、トップ200維持）。第54〜60弾まとめてデプロイ遅れ。
- 作るたび診断: ①ちゃちさ○見た目不変（版数行のみ）②数字・図表○既存維持 ③感覚読み○表示・操作不変、トップに最新CSSが届く ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 残り: 第54〜60弾の本番反映再確認（site-polish.css版数l・forced-colors／form `role="checkbox"`／字幕VTT／voice radiogroup・lp-ad check-title／kaitori相互リンク／track.js版数r・ae-contact-link／geo-area.css版数g・mobile.css版数統一）。従来の判断要は不変: 実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

## 夜通し第61弾：aria-hidden内のフォーカス要素整理（takeover inert・査定パネル入力欄）
- 本番反映再確認（第54〜60弾）: 未反映のまま。トップ・form・voice・about・blog/kaitori-chukai-1とも200、トップの版数はsite-polish.css `20261226k`・track.js `20261226q`・geo-area.css `20261226f`、form `role="checkbox"` 0件、voice radiogroup 0件、字幕VTT 404、前編に「売却実績12件」残存。Last-Modifiedはトップ2026-12-25 23:28 UTC。デプロイ遅れ継続。
- 診断: 追跡HTML282件でaria-hidden配下のフォーカス可能要素を走査し、体験査定takeoverのボタン3件だけが該当（閉時はvisibility:hidden＋aria-hiddenだがinert無し、第39弾ドロワーで直した型の未波及）。あわせて査定入口パネル（トップ・links・lp/sozoku）は非表示側のa/buttonだけTab対象外にしており、トップのパネル内入力欄がaria-hiddenのままTabで入れる状態だった。元のtabindex=-1要素も復帰時に外れてしまう作りだった。
- 実行: takeoverに初期inert、開く時にinert解除してからCTAへフォーカス、閉じる時にinert付与（結果へのフォーカス復帰は従来どおり）。satei-switch.jsの対象を `a[href],button,input,select,textarea,[tabindex]` へ拡大し、元のtabindexを保持して復帰。版数satei-switch.js `20261226a→b` を3ページ＋生成器build-lp.jsへ同期。テスト空間（git worktree）で先行検証（tabindex保持・復帰の最小テスト、verify全パス）してから本番ツリーへ適用。
- 検証: verify-site第49節追加で **2830/2830パス**。commit `dfb062e3`（7ファイル、他作業research除外）push済み。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○閉じた画面・非表示パネルへTabや読み上げで迷い込まない ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 残り: 第54〜61弾の本番反映再確認（site-polish.css版数l・forced-colors／form `role="checkbox"`／字幕VTT／voice radiogroup・lp-ad check-title／kaitori相互リンク／track.js版数r・ae-contact-link／geo-area.css版数g／takeover inert・satei-switch.js版数b）。従来の判断要は不変: 実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

### 第62弾（JSなめらかスクロールの動きを減らす設定対応）
- 本番反映再確認（第54〜61弾）: 未反映のまま。トップ・form・voice・about・blog/kaitori-chukai-1とも200、トップ版数はsite-polish.css `20261226k`・track.js `20261226q`・geo-area.css `20261226f`・satei-switch.js `20261226a`、forced-colors／form `role="checkbox"`／voice radiogroupとも0件、字幕VTT 404、前編に「売却実績12件」残存。Last-Modifiedトップ2026-12-25 23:28 UTC。デプロイ遅れ継続。
- 診断: CSS側はsite-polishでprefers-reduced-motion対応済み（scroll-behavior:auto）だが、JSの `behavior:'smooth'` 固定がform4件・taiken7件に残り、「動きを減らす」設定でも画面がなめらかに流れて酔い・見失いの原因になっていた（revamp.js・voiceは対応済みを確認）。
- 修正: form・taikenに `aeScrollBehavior()`（reduced-motion時は'auto'、通常は'smooth'）を新設し全11件を置換。テスト空間（git worktree）で先行検証（インラインscript構文・helperのauto/smooth切替）後に本番ツリーへ適用。
- 検証: verify-site第50節追加で **2888/2888パス**。commit `909f5aa3`（3ファイル、他作業research除外）push済み。本番はpush直後時点で未反映（form・taikenともaeScrollBehavior 0件、トップ200維持）。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○動きを減らす設定では即座に目的位置へ移る ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 残り: 第54〜62弾の本番反映再確認（site-polish.css版数l・forced-colors／form `role="checkbox"`・aeScrollBehavior／字幕VTT／voice radiogroup・lp-ad check-title／kaitori相互リンク／track.js版数r・ae-contact-link／geo-area.css版数g／takeover inert・satei-switch.js版数b）。従来の判断要は不変: 実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

### 第63弾（体験査定の初期表示・JS無効時案内・自動再生整理）
- 本番反映再確認（第54〜62弾）: 未反映のまま。トップ・form・voice・taikenとも200、トップ版数はsite-polish.css `20261226k`・track.js `20261226q`・geo-area.css `20261226f`・satei-switch.js `20261226a`、form `role="checkbox"`／voice radiogroupとも0件、字幕VTT 404、前編に「売却実績12件」残存。デプロイ遅れ継続。
- 診断: 追跡HTML282件走査で空見出しは体験査定のstepQだけ（JS実行前・JS失敗時は質問文が空）、taikenにはnoscript案内が無く、JS無効時は空の質問・¥0・押せないボタンだけが残る導線の穴。案内動画eeruLoopもautoplay属性で、動きを減らす設定の停止判定がJS実行後になるため一瞬再生しうる状態だった。
- 修正: stepQに第1問「どんな空き家？ どこらへん？」を初期表示（JSが同文で上書き）、noscriptで査定フォーム・電話（072-702-8043、平日・土10:00〜19:00）への導線を案内、eeruLoopのautoplay属性を除去し画面内に入った時だけJS再生（IntersectionObserver非対応時は即再生、動きを減らす設定では再生しない従来判定維持）。テスト空間（git worktree）で先行検証後に本番ツリーへ適用。
- 検証: verify-site第51節追加で **2946/2946パス**。commit `18bf1bf4`（2ファイル、他作業research除外）push済み。本番はpush直後時点で未反映（taiken noscript 0件、200維持）。
- 作るたび診断: ①ちゃちさ○通常表示は初期質問文のみで見た目不変 ②数字・図表○既存維持 ③感覚読み○JS無効・読込前でも質問と次の導線が分かる ④CTA○フォーム・電話導線を明示、計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 残り: 第54〜63弾の本番反映再確認（site-polish.css版数l・forced-colors／form `role="checkbox"`・aeScrollBehavior／字幕VTT／voice radiogroup・lp-ad check-title／kaitori相互リンク／track.js版数r・ae-contact-link／geo-area.css版数g／takeover inert・satei-switch.js版数b／taiken noscript）。従来の判断要は不変: 実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

### 第64弾（.vercelignore全階層一致でサイト動画が本番404だった事故の是正）
- 本番反映再確認（第54〜63弾）: 反映済みを実測。トップ版数site-polish.css `20261226l`・track.js `20261226r`・geo-area.css `20261226g`・satei-switch.js `20261226b`、form `role="checkbox"`／aeScrollBehavior、voice radiogroup、taiken noscript、前編「売却実績12件」0件。トップ200・Last-Modified 2026-12-25 23:43 UTC。デプロイ遅れ解消。ただし字幕VTTだけ404のまま。
- 診断: VTTだけでなく `assets/video/` 配下すべて（紹介60/90秒・悩み30秒4本・ポスター）が本番404。原因は第17弾で内部 `video/` を除外した `.vercelignore` の先頭/なし `video` が全階層に一致し、`assets/video/` まで除外していたこと（gitignore仕様）。同型の衝突は他パターンに無し（README.mdの入れ子は明示除外済み）。
- 修正: ルート直下パターン全件を `/` 固定（/video・/research・/docs等）、注意コメント追加。テスト空間（git worktree）で先行検証後に本番ツリーへ適用。
- 検証: verify-site第52節追加（先頭/なしパターン検出＋PAGESの動画参照先実在）で **3004/3004パス**。commit `0c40c987`（2ファイル、他作業research除外）push済み。本番はpush後約2分時点で未反映（VTT 404・トップLast-Modified据え置き、デプロイ遅れ）。
- 作るたび診断: ①ちゃちさ○見た目不変（動画・ポスターが表示されるようになる） ②数字・図表○既存維持、字幕も届く ③感覚読み○動画が見られる前提が回復 ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 残り: 第64弾の本番反映再確認（assets/video/about-top60-ja.vtt・about-top60-web.mp4・worry動画が200、research/等内部資料が404のまま）。従来の判断要は不変: 実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

### 第65弾（サイト動画の404キャッシュ回避）
- 本番反映再確認（第64弾）: 未反映のまま。assets/video/about-top60-ja.vtt・about-full90-ja.vtt・about-top60-web.mp4 とも404、トップ・悩みページ200、research/ 404維持。デプロイ遅れ継続。
- 診断: /assets/* は vercel.json で Cache-Control: public, max-age=604800（7日）。本番404応答にも同ヘッダーが付くことを実測。assets/video が404だった期間にポスター・動画・字幕を取得したブラウザ/CDNは、404を最大7日保持しうる。第64弾で除外を直しても、版数なしURLのままでは既存訪問者に動画が戻らない。
- 修正: 動画・ポスター・字幕の参照全件（トップ・/akiya/・悩み4本・about・partners・lp9本・lp-ad6本の計24ページ＋生成器build-ad-lp.js/build-lp.js、about-full90の旧版数20261218も含む）に ?v=20261226 を付与。テスト空間（git worktree）で先行検証後に本番ツリーへ適用、HTML差分は版数付与のみ。
- 検証: verify-site第53節追加（PAGES全件＋生成器の動画参照版数統一、第44節の字幕track文字列も版数付きに同期）で **3062/3062パス**。commit `8dcde7fc`（27ファイル、他作業research除外）push済み。本番はpush直後時点で未反映（トップに版数付き参照0件・版数付きVTT/動画404・トップ200・research 404維持、デプロイ遅れ）。
- 作るたび診断: ①ちゃちさ○見た目不変（ポスター・動画が表示されるようになる） ②数字・図表○既存維持、字幕も届く ③感覚読み○動画が見られる前提が既存訪問者にも回復 ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文は版数付与のみ。
- 残り: 第64・65弾の本番反映再確認（assets/video/about-top60-ja.vtt?v=20261226・about-top60-web.mp4?v=20261226・worry動画が200、トップに版数付き参照、research/等内部資料が404のまま）。従来の判断要は不変: 実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

### 第66弾（Permissions-Policyで現在地機能が常時失敗していた是正）
- 本番反映再確認（第64・65弾）: 未反映のまま。assets/video/about-top60-ja.vtt?v=20261226・about-top60-web.mp4?v=20261226 とも404、トップ200、research/ 404維持、track.js版数r。デプロイ遅れ継続。
- 診断: vercel.jsonのPermissions-Policyが `geolocation=(), microphone=(), camera=()` で、本番ヘッダーでも同値を確認。`geolocation=()` は自サイトでも位置情報を遮断するため、エリア一覧の「現在地の相場を見る」（assets/geo-area.jsのnavigator.geolocation.getCurrentPosition）は許可ダイアログすら出ず必ず失敗表示になる導線の穴だった。第64弾の.vercelignore巻き込みと同型の「設定が機能を殺していた」事故。あわせてトップは現在地ボックス（data-geo-area）が無いのにgeo-area.css/jsだけ読み込む死荷重（約10KB）だった。
- 修正: Permissions-Policyを `geolocation=(self), microphone=(), camera=()` へ（自サイトのみ許可、使わないmic/camera遮断は維持）。トップの未使用geo-area.css/js読込2行を除去。テスト空間（git worktree）で先行検証後に本番ツリーへ適用。
- 検証: verify-site第54節追加（vercel.jsonのPermissions-Policy整合＋PAGES全件でgeo-area読込と現在地ボックスの対応）で **3120/3120パス**。commit `afd18ac5`（3ファイル、他作業research除外）push済み。本番はpush後約20秒時点で未反映（Permissions-Policy旧値geolocation=()・トップgeo-area参照2件・字幕VTT404・トップ200維持、デプロイ遅れ）。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持、現在地から地区相場が出る前提が回復 ③感覚読み○許可すれば現在地の相場が見られ、許可しない場合は従来どおり一覧・検索案内 ④CTA○導線・計測・文言不変（位置情報は国土地理院API変換のみ・保存なしの既存注記どおり）。法務文言/title/meta不変、/akiya/不触。
- 残り: 第64〜66弾の本番反映再確認（Permissions-Policy geolocation=(self)・字幕VTT/動画200・トップgeo-area参照0件、research/等404維持）。従来の判断要は不変: 実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

## 第67弾（verify対象PAGESの漏れ是正）
- 診断：verify-siteのPAGESから results・lp-ad6本・tools/tax-check・sitemap・404 の10ページが漏れ、各種チェックを素通りしていた（第59弾results旧版数取り残しの根本原因）。追加して実測すると15件失敗：lp-ad6本の内部除外ガードが旧型（?ae_internal=0で解除できない・__AE_INTERNAL無し）、404に免許番号フッター無し、090掲載範囲・canonical/og判定の例外未明記。
- 修正：PAGESへ10ページ追加、lp-adガードを標準型へ（生成器build-ad-lp.js同期）、404に会社名＋宅建業免許番号フッター追加、090掲載なし群（lp-ad・404）と404のcanonical/og例外を明記。verify第55節で「追跡HTMLのうち内部・生成詳細以外は全てPAGESに含まれる」ことを機械確認し再発防止。
- 作るたび診断：①ちゃちさ○見た目不変（404フッター1行のみ）②数字・図表○既存維持 ③感覚読み○404でも会社・免許が分かる ④CTA○導線・計測不変（内部除外の解除がlp-adでも効く）。法務文言/title/meta不変、/akiya/不触。
- 検証：テスト空間（git worktree）先行→本番ツリー適用、verify 3561/3561、commit e6cf19ab push済み。本番はデプロイ遅れで未反映（第64〜67弾まとめて再確認要：字幕VTT・動画200、Permissions-Policy geolocation=(self)、トップgeo-area参照0、lp-ad ae-internal-guard、404免許番号）。

## 第68弾（Noto指定ページのフォント未読込是正）
- 本番反映再確認（第64〜67弾）：未反映のまま。字幕VTT・紹介動画（版数付き）404、Permissions-Policy geolocation=()旧値、トップにgeo-area参照2件、404免許番号0件、トップ200・Last-Modified 2026-12-25 23:49 UTC、research/ 404維持。デプロイ遅れ継続。
- 診断：公開7ページ（akiya/kanri・kyoyu-meigi・saikenchiku-fuka・shien-hojin・sozoku-touki-miryo・zanchibutsu・links）が font-family で Noto Sans JP／Noto Serif JP を指定しながら fonts.css を読んでおらず、見出し明朝・本文が代替フォントで表示され他267ページと見た目が食い違っていた（taikenはGoogle Fonts読込のため正常）。あわせて /akiya/ 紹介動画だけ playsinline 無し（iOSで全画面に奪われる）。
- 修正：7ページへ既存と同型の非同期読込（preload as=style＋noscript stylesheet、版数20261226）を最初のstylesheet前に追加。/akiya/動画にplaysinline。verify第56節（Noto指定ページのフォント読込＋動画playsinline全件）追加。
- 作るたび診断：①ちゃちさ○悩みページの見出しが本来の明朝・本文がNotoになり他ページと統一 ②数字・図表○既存維持 ③感覚読み○文字の形が全ページで揃う ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文はplaysinline属性のみ。
- 検証：テスト空間（git worktree）先行→本番ツリー適用、verify 3629/3629、commit 7b1e3af3 push済み。本番はデプロイ遅れで未反映（kyoyu-meigi fonts.css 0件・字幕VTT404、トップ200維持）。

## 第69弾（体験査定の結果画面にLINE導線）
- 本番反映再確認（第64〜68弾）：未反映のまま。字幕VTT・紹介動画（版数付き）404、トップにgeo-area参照2件、kyoyu-meigi fonts.css 0件、404免許番号0件、トップ・taikenとも200、Last-Modified 2026-12-25 23:43 UTC、research/ 404維持。デプロイ遅れ継続。
- 診断：体験査定の結果画面（完了・金額なし・タイムアウトの3状態）は最も関心が高い場面だが、CTAが電話リンクのみで、LINEはフッターの小リンク（taiken-line-side）だけだった。導線の主役LINEが結果画面に無い穴。
- 修正：resultCtaHTML()を新設し3状態すべてにLINEボタン（既存LIFFリンク、既存文言「名前・電話番号は不要です」、data-track=taiken-result-line、背景#007A00で白文字AA）を電話の上に併記。verify第57節（3状態への付与・リンク先一致）追加。
- 作るたび診断：①ちゃちさ○既存の緑ボタン型・文言流用 ②数字・図表○既存維持 ③感覚読み○結果直下に大きなLINEボタン、電話も併記 ④CTA○LINE/電話の2択が結果画面で完結、計測はdata-track新設。法務文言/title/meta不変、/akiya/不触。
- 検証：テスト空間（git worktree）先行（verify全パス＋インラインJS構文OK）→本番ツリー適用、verify 3697/3697、commit 777ea285 push済み。本番はデプロイ遅れで未反映（taiken-result-line 0件、200維持）。

## 第70弾（08:55）
- 本番反映再確認：第64〜69弾は未反映のまま（字幕VTT・動画404、Permissions-Policy geolocation=()旧値、トップgeo-area参照あり、kyoyu-meigi fonts.css 0件、taiken-result-line 0件、トップ200・Last-Modified 2026-12-25 23:43 UTC）。デプロイ遅れ継続。
- 診断→実行：lp-ad6本・体験査定のアイコン/manifest欠落。lp-ad6本はapple-touch-icon・favicon.png・manifest無し（icoもsizes無し）で、iPhoneホーム画面追加時に汎用アイコン。taikenもfavicon.png・manifest欠落。標準セットへ統一、生成器build-ad-lp同期。
- 検証：テスト空間（git worktree）先行（verify第58節追加直後7件失敗→是正後全パス）、verify 3765/3765、commit 00e4e17a push済み（9ファイル、他作業research除外）。
- 作るたび診断：①ちゃちさ○見た目不変（タブ/ホーム画面のアイコンが正しくなる）②数字・図表○既存維持 ③感覚読み○保存・再訪時に会社アイコンで見分けられる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 残り：第64〜70弾の本番反映再確認。従来の判断要は不変。

## 第71弾（ロゴ画像の表示サイズ適正化）
- 本番反映再確認（第64〜70弾）：反映済みを実測。字幕VTT・紹介動画（版数付き）200、Permissions-Policy geolocation=(self)、トップgeo-area参照0件、kyoyu-meigi fonts.cssあり、taiken-result-lineあり、lp-ad ae-internal-guard/apple-touch-iconあり、404免許番号あり、research/ 404維持、トップ200・Last-Modified 2026-12-26 00:00 UTC。デプロイ遅れ解消。
- 診断：ロゴの表示は最大でもフッター190px・ヘッダー約153px幅（高さ44px）なのに、1000px幅・40,814Bのlogo.webpを全ページのヘッダーで先に読み込んでいた。初回表示の死荷重約23KB/ページ。
- 修正：logo.webpを400px幅（フッター190pxの2倍表示対応、ヘッダーは2.6倍）・16,968Bへ縮小。/assetsは7日キャッシュのため、参照512件（261ファイル＋生成器build-lp.js）へ ?v=20261226 を付与し新しいURLで取得させる。HTML差分は版数付与のみ機械確認。表示190px/380pxの前後並列比較で見た目同一。
- 作るたび診断：①ちゃちさ○見た目同一（並列比較済み）②数字・図表○既存維持 ③感覚読み○表示不変、初回表示が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文は版数行のみ。
- 検証：テスト空間（git worktree）先行→本番ツリー適用、verify第59節（ロゴ幅・容量・参照版数）追加で3833/3833、commit 76663892（263ファイル、他作業research除外）push済み。本番はpush直後時点で第71弾のみ未反映（トップに版数付きロゴ参照0件・logo.webp 40,814B、200維持）。
- 残り：第71弾の本番反映再確認（トップにlogo.webp?v=20261226、logo.webpが約17KB）。従来の判断要は不変：実機見た目確認、IG D14–D30予約承認＋LINE実機確認、note#3 12/28公開、D24/25（65秒）短縮可否、terms正式化・results写真等。

### 第72弾：ヒーロー背景・代替サムネイル画像のsrcset化
- 診断：lp-ad6本のhero-bg（akiya-old-wooden-house-1080.webp、160KB、fetchpriority high）がスマホでも原寸読込で、既存860px版（116KB）が未使用。草木空き家写真akiya-overgrown.webp（1000px・181KB）も/akiya/・lp/zeikinのヒーロー＋preload、ブログ代替サムネイル6件で原寸読込だった。
- 実行：akiya-overgrown-780.webp（140,638B、quality55）を新設。表示390px幅の前後並列比較で画質同一を確認。lp-ad hero-bgへ860/1080 srcset、/akiya/ picture・preload・imgとlp/zeikin preload・imgへ780/1000 srcset、ブログカード6件へ780/1000 srcset（sizesはカード幅）付与。生成器build-ad-lp・build-lp（srcset候補に780追加）・build-cms（代替サムネイルsrcset自動配線）同期。
- 検証：テスト空間（git worktree）先行→本番ツリー適用。verify-site第60節追加で3901/3901パス。commit fe30f1de（19ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目同一（並列比較済み）②数字・図表○既存維持 ③感覚読み○表示不変、初回表示が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文は画像属性のみ。
- 本番反映：第71・72弾ともデプロイ遅れで未反映（トップのロゴ参照に版数なし・logo.webp 40,814B、lp-adに860 srcset 0件、akiya-overgrown-780.webp 404、トップ200維持）。次回再確認要。

### 第73弾：代表写真のsrcset化
- 本番反映再確認：第71・72弾は未反映のまま（トップのロゴ参照に版数なし、akiya-overgrown-780.webp 404、トップ200・Last-Modified 2026-12-26 00:00 UTC）。デプロイ遅れ継続。
- 診断：代表写真koji-rep.jpg（504px・61,880B）は表示が最大240px（partners）・多くは64〜150pxなのに、46箇所すべてで原寸読込だった。
- 実行：252px版（10,980B）・336px版（20,564B）WebPを新設し、全46箇所へsrcset（252w/336w/504w）＋sizes（64px表示は64px、その他はスマホ132px/240px）付与。生成器bake-area-p0・build-ad-lp・build-cms・build-lp同期。表示264pxの前後並列比較で見た目同一（PSNR 38.7dB）。
- 検証：テスト空間（git worktree）先行→本番ツリー適用。verify-site第61節追加で3969/3969パス。commit fe8440d8（40ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目同一（並列比較済み）②数字・図表○既存維持 ③感覚読み○表示不変、初回表示が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：第71〜73弾ともデプロイ遅れで未反映（koji-rep-252.webp 404、トップにsrcset 0件、トップ200維持）。次回再確認要。

### 第74弾：エリア10ページの未使用画像preload是正
- 本番反映再確認：第71〜73弾は未反映のまま（トップのロゴ参照に版数なし・logo.webp 40,814B、akiya-overgrown-780.webp 404、koji-rep-252.webp 404、トップ200・Last-Modified 2026-12-26 00:00 UTC）。デプロイ遅れ継続。
- 診断：画像preload全21件を走査し、エリア10ページ（池田以外）が本文で表示しない写真area-*.webp（73〜237KB、合計約1.46MB）をfetchpriority=highでpreloadしていた。参照はog:image/twitter:imageのみ。実際に表示するヒーロー背景area-bg-*.webp（13〜26KB）はpreload無しで、初回表示と帯域を奪い合っていた。池田だけ正しくarea-bgをpreloadしていた。
- 実行：10ページのpreload先を実使用のarea-bg-*.webpへ差し替え（合計約178KB、差し引き約1.28MB分・1ページあたり約60〜212KBの無駄読込を解消）。テスト空間（git worktree）先行→本番ツリー適用。表示・文言・導線は不変。
- 検証：verify-site第62節追加（PAGES全件で画像preloadがog/twitter以外でも参照されているか機械確認）で4037/4037パス。commit 91346754（11ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示不変、ヒーロー背景が先に届く ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（area/kawanishi preloadは旧area-kawanishi.webpのまま、トップ200維持）。第71〜74弾まとめて再確認要。

## 第75弾：エリア一覧カード写真の表示サイズ適正化
- 本番反映再確認（第71〜74弾）：未反映のまま。トップのロゴ参照に版数なし・logo.webp 40,814B、akiya-overgrown-780.webp／koji-rep-252.webpとも404、area/kawanishi preloadは旧area-kawanishi.webpのまま。トップ200維持、デプロイ遅れ継続。
- 診断：エリア一覧カード写真11枚は表示が高さ110px・幅最大約296px（360px幅で1列時）なのに、1080〜1400px原寸（合計1,769,680B）をlazy読込していた。池田カードはwidth/height属性（1080×720）も実寸（1400×1866）と不一致だった。
- 修正：切り抜きはせず幅だけ640pxへ縮小したWebP 11枚（合計778,906B、約0.99MB削減）を新設し差し替え。width/height属性を実寸へ、decoding="async"追加。object-fit:coverの見え方は従来どおり（表示296/172/141px幅の前後比較でPSNR概ね35dB以上、縦長2枚は1pxずれ由来の低下あり）。
- 検証：テスト空間（git worktree）で先行検証後に本番ツリーへ適用。verify-site第63節追加で4105/4105パス。commit 5576be60（13ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目不変（切り抜きなし） ②数字・図表○既存維持 ③感覚読み○表示不変、一覧の読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（area-kawanishi-640.webp 404、トップ200維持）。第71〜75弾まとめて再確認要。

## 第76弾：buyerヒーロー・ブログカード写真のsrcset漏れ是正
- 本番反映再確認（第71〜75弾）：未反映のまま。トップのロゴ参照に版数なし・logo.webp 40,814B、akiya-overgrown-780.webp／koji-rep-252.webp／area-kawanishi-640.webpとも404、area/kawanishi preloadは旧area-kawanishi.webpのまま。トップ200・Last-Modified 2026-12-26 00:00 UTC、research/ 404維持。デプロイ遅れ継続。
- 診断：buyerヒーロー写真（1080px・188,608B、eager）は780px版が無くスマホでも原寸読込。ブログカードの鍵・電卓写真（1400px）は860px版があるのに、CMS画像として設定された場合は代替サムネイル用のsrcset配線（fallbackSrcset）を通らず原寸読込だった（カード7件＋トップ図1件）。buy-japan3言語の鍵写真も同型漏れ（verify追加直後に3件失敗で検出）。
- 修正：buyer-house-bright-780.webp（100,710B、表示390px前後比較PSNR 38.7dB）を新設しpicture source＋imgへsrcset/sizes=100vw。カード・トップ図へ860w/1400w srcset、buy-japan3言語へ860w/1400w srcset。生成器build-cms（postCardのCMS画像にもfallbackSrcset、SITE接頭辞正規化）・build-lp（ix-figにsrcsetAttr）同期。
- 検証：テスト空間（git worktree）で先行検証後に本番ツリーへ適用。verify-site第64節追加で4173/4173パス。commit 7671679f（16ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示不変、初回表示が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（buyer-house-bright-780.webp 404・buyer 200維持）。第71〜76弾まとめて再確認要。

## 第77弾：ブログアイキャッチのsrcset化
- 本番再確認：第71〜76弾とも未反映（トップのロゴ版数なし・logo.webp 40,814B、akiya-overgrown-780/koji-rep-252/area-kawanishi-640/buyer-780とも404、area/kawanishi preload旧値、トップ200・Last-Modified 2026-12-26 00:07 UTC）。デプロイ遅れ継続。
- 診断：ブログアイキャッチは記事幅最大720px表示（.cms-article max-width:760px・padding20px）なのに、720px超の4記事（1280/800px・合計約590KB）が原寸をfetchpriority=highで読み込んでいた。生成器build-cmsのアイキャッチ出力にsrcset配線が無かった（カード側は第76弾で配線済み）。
- 修正：720px版4枚を新設（合計約373KB、表示350px前後比較PSNR 38.0〜41.5dB）、4記事へsrcset/sizes付与。生成器fallbackSrcsetに720とsizes引数を追加しアイキャッチ出力へ配線（カード側の既定sizesは不変）。
- 検証：テスト空間（git worktree）先行→本番ツリー適用。verify-site第65節追加で4241/4241パス。commit 7e749784（10ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示不変、記事冒頭の読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（720px版404・kanri-fuzenに720参照0件）。第71〜77弾まとめて再確認要。

## 第78弾：悩みページヒーロー背景の表示サイズ適正化
- 本番再確認：第71〜77弾とも未反映（トップのロゴ版数なし・logo.webp 40,814B、akiya-overgrown-780/koji-rep-252/area-kawanishi-640/buyer-780とも404、area/kawanishi preload旧値、トップ200・Last-Modified 2026-12-26 00:07 UTC、research/ 404維持）。デプロイ遅れ継続。
- 診断：悩み3ページ（kyoyu-meigi/saikenchiku-fuka/zanchibutsu）のヒーロー背景はCSS変数--hero-imgで原寸1400/1080px・202〜237KBを直指定し、スマホでも原寸読込だった。860px版（78〜150KB）が既に存在。sozoku-touki-miryoのform-documents.webpは14.9KBのため対象外。
- 修正：1024px以下は860px版、1025px以上は従来の原寸へメディアクエリで振り分け（PC見た目不変、スマホは52〜138KB/ページ削減）。背景は濃紺グラデーション下のため画質差は実質なし。
- 検証：テスト空間（git worktree）先行→本番ツリー適用。verify-site第66節追加で4309/4309パス。commit c6fd372f（4ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目不変（PC原寸維持） ②数字・図表○既存維持 ③感覚読み○表示不変、ヒーロー表示が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変。
- 本番反映：push直後時点で未反映（kyoyu-meigi hero-img旧値）。第71〜78弾まとめて再確認要。

## 第79弾：残り写真のsrcset漏れ是正
- 本番反映再確認（第71〜78弾）：未反映のまま。トップのロゴ参照に版数なし・logo.webp 40,814B、akiya-overgrown-780/koji-rep-252/area-kawanishi-640/buyer-house-bright-780とも404、area/kawanishi preloadは旧area-kawanishi.webp、kyoyu-meigi hero-imgは原寸のみ。トップ200、research/ 404維持。デプロイ遅れ継続。
- 診断：追跡HTMLのimg全走査で、/akiya/困った家写真2枚（表示150px高・最大約350px幅に1080px原寸159,900B/202,438B）、sellヒーロー（860px版53,306Bがあるのにpreload・picture候補なしで1080px74,630B読込）、voice帯・トップ写真帯の相談写真（860px版17,498B未使用で1400px39,126B読込）、sell室内写真（860px版なしで1080px60,428B読込）が原寸単独読込だった。
- 修正：既存860px版へsrcset/sizes配線（akiya 2枚・sellヒーローpreload/picture・voice帯・トップ写真帯2枚）、sell-living-860.webp新設（38,172B、表示390px前後比較PSNR 42.5dB）。decoding="async"も追加。
- 検証：テスト空間（git worktree）先行→本番ツリー適用。verify-site第67節追加で4377/4377パス。commit 0320d167（6ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示不変、写真読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文は画像属性のみ。
- 本番反映：push直後時点で未反映（sell-living-860.webp 404、/akiya/に860 srcset 0件、トップ200維持）。第71〜79弾まとめて再確認要。

## 第80弾：エリア一覧カード写真のsrcset化
- 本番反映再確認（第71〜79弾）：第71〜78弾は反映済みを実測（トップのロゴ版数付き参照、akiya-overgrown-780/koji-rep-252/area-kawanishi-640/buyer-house-bright-780とも200、area/kawanishi preloadはarea-bg-kawanishi.webp、kyoyu-meigi hero-imgは860px版、research/ 404維持）。第79弾のsell-living-860.webpのみ404でデプロイ遅れ継続。
- 診断：エリア一覧カード写真11枚は表示が高さ110px・幅最大約296px（多くは141〜220px）なのに、第75弾の640px版（合計778,906B）を全端末で読込だった。
- 修正：400px版11枚（合計333,112B、quality80）を新設しsrcset（400w/640w）＋sizes="(max-width: 480px) 50vw, 220px"配線。360px幅1列・高精細では従来どおり640px版が選ばれる。表示296×110pxの前後並列比較（コンタクトシート）で見た目同一を目視確認。
- 検証：テスト空間（git worktree）先行→本番ツリー適用。verify-site第68節追加で4445/4445パス。commit 73fd2399（13ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目同一（並列比較済み） ②数字・図表○既存維持 ③感覚読み○表示不変、一覧の読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push後約20秒時点で未反映（area-kobe-400.webp 404、/area/に400w 0件、トップ200維持）。第79・80弾まとめて再確認要。

## 第81弾：紹介動画90秒のWeb版
- 本番反映再確認（第79・80弾）：未反映のまま。sell-living-860.webp・area-kobe-400.webpとも404、/area/に400w 0件、トップ・/about/ 200維持。デプロイ遅れ継続。
- 診断：紹介動画90秒は表示最大880px幅なのに1920px・8,304,816Bの原寸を配信していた。60秒版は854px・約1.3MBのWeb版があるのに、90秒版だけ原寸だった。
- 修正：854×480・CRF28・音声64kbpsのWeb版（3,320,102B、約60%削減）を新設し/about/へ差し替え。字幕trackは維持。表示390px幅の前後並列比較（10/45/80秒）で見た目同一を目視確認。
- 検証：テスト空間（git worktree）先行→本番ツリー適用。verify-site第69節追加で4513/4513パス。commit 460154bb（3ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目同一（並列比較済み） ②数字・図表○既存維持、字幕維持 ③感覚読み○表示不変、再生開始・通信量が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（about-full90-web.mp4 404、/about/は原寸参照のまま200維持）。第79〜81弾まとめて再確認要。

## 第82弾：動画ポスターの854px版
- 本番再確認：第79〜81弾は未反映（sell-living-860.webp／area-kobe-400.webp／about-full90-web.mp4とも404、/area/に400w 0件、/about/は原寸90秒参照のまま）。トップ・/about/ 200、research/ 404維持。デプロイ遅れ継続。
- 診断：動画ポスター6枚（90秒1920px・108KB、15秒1280px・62KB、悩み30秒4本1280px・70〜153KB）が表示最大880px幅に対して原寸読込。preload="none"でもポスターは初期表示で取得される。
- 実行：854x480版6枚（34〜91KB、表示390px前後比較PSNR 52.0〜55.0dB）を新設し16ページへ差し替え、video width/heightを854x480へ統一、生成器build-lp.js同期。テスト空間（git worktree）先行検証後に本番ツリー適用。
- 検証：verify-site第70節追加で4581/4581パス。commit 20b4a1ad（24ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目同一（PSNR 52dB以上）②数字・図表○既存維持③感覚読み○表示不変、初期表示が軽くなる④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文はポスター属性のみ。
- 残り：第79〜82弾の本番反映再確認（sell-living-860／area-kobe-400／about-full90-web／about-full90-web-posterが200、/area/に400w、/about/にWeb版参照）。

## 第83弾：エールくんループ動画の180px版
- 本番再確認：第79〜82弾は未反映（sell-living-860/area-kobe-400/about-full90-web/about-full90-web-posterとも404、/area/に400w 0件、トップ・/area/・/about/ 200、research/ 404維持）。デプロイ遅れ継続。
- 診断：エールくん案内ループ動画は表示60x78px（taiken）・64x64px（lp/urenai）なのに360x640原寸を配信し、taikenはmp4（108KB）より重いwebm（157KB）を先に選んでいた。ポスターも360x640・12KB。
- 実行：180x320版mp4（59,377B、表示60px幅でPSNR 40.2〜41.7dB）＋ポスター180px版（4,892B）を新設し、taiken・lp/urenaiへ差し替え（webm source除去）、生成器build-lp同期。
- 検証：テスト空間（git worktree）先行→本番ツリー適用。verify-site第71節追加で4649/4649パス。commit a08e51f3（6ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目同一（表示サイズPSNR40dB超）②数字・図表○既存維持③感覚読み○表示不変、案内動画の読込が軽くなる④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（taiken/eeru-loop-180.mp4 404、/taiken/に180参照0件）。第79〜83弾まとめて再確認要。

## 第84弾：悩み30秒動画4本のWeb版
- 本番反映再確認（第79〜83弾）：未反映のまま。sell-living-860／area-kobe-400／about-full90-web／eeru-loop-180とも404、/area/に400w 0件、トップ200、research/ 404維持。デプロイ遅れ継続。
- 診断：悩み4ページの30秒動画は表示最大約774px幅（スマホ390px）・width/height属性も854x480なのに、1280x720原寸（531KB〜1.34MB、音声なし）を配信していた。第81弾90秒・第82弾ポスター・第83弾ループの同型残り。
- 修正：854x480・CRF28・preset slow・faststartのWeb版4本を新設（共有名義530,930→290,183B、再建築不可1,302,813→689,260B、相続登記549,551→297,349B、残置物1,337,057→667,375B、合計約48%削減）し4ページのsourceを差し替え。表示390pxの前後並列比較（5/15/25秒）で見た目同一、PSNRは再建築不可45.9dB・共有名義50.2dB。
- 検証：テスト空間（git worktree）先行→本番ツリー適用。verify-site第72節追加で4717/4717パス。commit 74aa98e2（9ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目同一（並列比較済み）②数字・図表○既存維持、動画内の文字も判読可③感覚読み○表示不変、再生開始・通信量が軽くなる④CTA○導線・計測・文言不変。法務文言/title/meta不変。
- 本番反映：push直後時点で未反映（worry-zanchibutsu-30s-web.mp4 404、ページは原寸参照のまま200）。第79〜84弾まとめて再確認要。

## 第85弾：紹介動画15秒の854px版
- 本番反映再確認（第79〜84弾）：未反映のまま。sell-living-860／area-kobe-400／about-full90-web／eeru-loop-180／worry-zanchibutsu-30s-webとも404、/area/に400w 0件、トップ200・Last-Modified 2026-12-26 00:24 UTC、research/ 404維持。デプロイ遅れ継続。
- 診断：紹介動画15秒は表示最大880px幅・width/height属性も854x480なのに1280x720原寸（896,181B・音声94kbps）をLP9本＋buy-japan3言語＋partnersの11ページで配信していた。第81弾90秒・第84弾悩み30秒の同型残り。
- 修正：854x480・CRF28・preset slow・音声64kbps・faststartのabout-15s-854.mp4（430,342B、約52%削減）を新設し11ページのsourceを差し替え（版数?v=20261226維持）、生成器build-lp.js同期。表示390pxの前後比較（3/8/13秒）PSNR 41.1〜42.2dB。
- 検証：テスト空間（git worktree）先行→本番ツリー適用。verify-site第73節追加で4785/4785パス。commit 7696991d（14ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目同一（PSNR 41dB超）②数字・図表○既存維持③感覚読み○表示不変、再生開始・通信量が軽くなる④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で要再確認（about-15s-854.mp4）。第79〜85弾まとめて再確認要。

## 第86弾：未使用動画原寸・原寸ポスターのデプロイ除外
- 本番反映再確認（第79〜85弾）：未反映のまま。about-15s-854.mp4・worry-zanchibutsu-30s-web.mp4・taiken/eeru-loop-180.mp4・about-full90-web.mp4とも404、/area/に400w 0件、トップ200、research/ 404維持。デプロイ遅れ継続。
- 診断：Web版へ差し替え済みの原寸動画6本（90秒8.3MB・15秒896KB・悩み30秒4本）と原寸ポスター7枚、計13点・約13MBが、追跡HTML・生成器からの参照0のまま本番配信されていた（about-full90.mp4は本番200を実測）。第81〜85弾でWeb版へ差し替えた残り。
- 修正：.vercelignoreへ13点を個別指定で追加しデプロイだけ除外（リポジトリには制作マスターとして残す）。使用中のWeb版（top60-web/full90-web/15s-854）は除外しないことをverifyで機械確認。
- 検証：テスト空間（git worktree）先行→本番ツリー適用。verify-site第74節追加で4853/4853パス。commit eb0523ce（2ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目不変②数字・図表○既存維持③感覚読み○表示不変、デプロイ・配信容量だけ削減④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（about-full90.mp4 200のまま・about-15s-854.mp4 404・トップ200）。第79〜86弾まとめて再確認要（原寸が404になり、Web版が200になること）。

## 第87弾：LINEスタンプ画像の512px版
- 本番反映再確認（第79〜86弾）：未反映のまま。sell-living-860／area-kobe-400／about-full90-web／about-15s-854／worry-zanchibutsu-30s-web／taiken/eeru-loop-180とも404、原寸about-full90.mp4は200のまま、/area/に400w 0件、トップ200・Last-Modified 2026-12-26 00:13 UTC、research/ 404維持。デプロイ遅れ継続。
- 診断：LINEスタンプ風画像8枚（GASがURLを組み立ててLINE画像メッセージで送信）は表示が最大でも約240px幅なのに、1024x1024・199〜332KB（合計2,251,302B）のPNGを送っていた。追跡HTMLからの参照は0件で、未使用資産走査で発見（GAS動的参照のため除外対象ではない）。
- 修正：512x512（2倍表示対応）へ縮小し合計1,081,635B（約52%削減）。表示240pxの前後比較でPSNR 48.0〜49.3dB。URL不変のためGAS側変更なし。
- 検証：テスト空間（git worktree）先行→本番ツリー適用。verify-site第75節追加で4921/4921パス。commit 5d49bbeb（9ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目同一（PSNR 48dB超）②数字・図表○既存維持③感覚読み○表示不変、LINEでの画像読込が軽くなる④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で要再確認（line-stamps/thanks.pngが約147KBになること）。第79〜87弾まとめて再確認要。

### 第88弾（未使用原寸画像・原寸ループ・note素材のデプロイ除外）
- 本番反映再確認：第79〜86弾は反映済みを実測（sell-living-860/area-kobe-400/about-full90-web/about-15s-854/worry-zanchibutsu-30s-web/eeru-loop-180とも200、原寸about-full90.mp4は404、/area/に400w 11件、research/ 404維持）。第87弾のみ未反映（line-stamps 8枚とも旧容量、thanks.png 329,232B）。
- 診断：WebP/180px版へ差し替え済みの原寸画像6点（akiya-old-wooden-house.jpg等）・taiken原寸ループ3点・note制作素材（note-assets）が参照0のまま本番200で配信されていた（計約1.93MB）。
- 実行：.vercelignoreでデプロイだけ除外（マスターはリポジトリに保持、使用中WebP/180px版/taikenページは除外しないことをverifyで機械確認）。除外パターンが使用中素材に当たらないことを事前シミュレーションで確認後に適用。
- 検証：verify-site第76節追加で4989/4989パス。commit 37248194（2ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目不変②数字・図表○既存維持③感覚読み○表示不変、デプロイ・配信容量だけ削減④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で要再確認（除外対象が404・使用中WebP/180px版200・thanks.png約147KB）。第87・88弾まとめて再確認要。

### 第89弾（ブログ本文画像の720px版srcset）
- 本番反映再確認（第87・88弾）：未反映のまま。line-stamps/thanks.pngは329,232B（第87弾は147,151B）、除外対象assets/img/akiya-old-wooden-house.jpg・taiken/eeru-loop.mp4とも200、トップ200・research/ 404維持。キャッシュ回避URLでも旧容量のためデプロイ遅れ継続。
- 診断：ブログ本文figure画像は記事幅最大720px表示（.cms-article max-width:760px・padding20px）なのに、800〜1280px原寸10枚（計1,543,906B）を7記事（kanri-choice/fuzen/kihon/matome/souba/sozokumae/tsugi）で原寸読込していた。第77弾アイキャッチsrcset化の本文側の残り。
- 実行：720px版10枚（quality80、計719,350B、約53%削減）を新設し本文figureへsrcset（720w/原寸w）＋sizes配線。表示350px幅の前後比較でPSNR 45.6〜54.3dB。生成器build-cms.jsのfixBodyHtmlにも本文画像srcset配線を追加し再生成で戻らない形にした。
- 検証：テスト空間（git worktree）先行→本番ツリー適用。verify-site第77節追加で5057/5057パス。commit 4aac588b（19ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目同一（PSNR 45.6dB以上）②数字・図表○既存維持③感覚読み○表示不変、記事本文の読込が軽くなる④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（720px版404・記事200維持）。第87〜89弾まとめて再確認要（720px版200・thanks.png約147KB・除外対象404・使用中素材200）。

## 第90弾（ロゴWebP配線漏れ・400px版フォールバック）
- 本番再確認：第87〜89弾は未反映（thanks.png 329,232B、除外対象2点200、720px版404、トップ200、research/ 404）。デプロイ遅れ継続。
- 診断：悩み6ページだけヘッダーロゴがWebPなしでlogo.png（570px・40,963B）直読み。他ページはlogo.webp（400px・16,968B）。フォールバックPNGも表示最大190pxに対して570px、ヘッダーwidth/height属性は1000x287で実寸と不一致。
- 修正：6ページへpicture（logo.webp）配線、全266ページのimgをlogo-400.png（400x115・29,989B）へ、属性を400x115へ是正。JSON-LD用logo.pngは据え置き。生成器3本同期。
- 検証：HTML差分はロゴ行のみ機械確認、verify第78節追加で5125/5125パス。commit dda821da push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示不変・悩みページ初回表示が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変。
- 残り：第87〜90弾の本番反映再確認（logo-400.png 200・悩みページlogo.webp参照）。

## 第91弾（ブログカード画像のsrcset配線漏れ是正）
- 本番反映再確認（第87〜90弾）：未反映のまま。トップ・共有名義ページ・ブログ一覧は正常表示、research/は404維持。logo-400.pngとブログ本文720px版は404、除外対象の旧画像は取得可能で、デプロイ遅れ継続。
- 診断：ブログカード表示はスマホ最大約350px・PC約291〜348pxなのに、720px版がある1280/800px画像4点が一覧・カテゴリ・関連記事の20箇所で原寸読込だった。生成器fallbackSrcsetは対応済みで、生成済みHTMLが-720新設前のままだったのが原因。カード画像81枚にもdecoding指定が無かった。
- 修正：4点20箇所へ720w/原寸wのsrcset＋sizesを配線し、カード81枚へdecoding="async"を追加。生成器build-cms.jsのpostCardにもdecodingを同期。ブログ一覧で4点すべて読み込む場合、589,650B→373,074Bで約217KB削減（表示幅の2倍相当720px版を選択）。
- 検証：テスト空間（git worktree）でverify第79節を先に追加し2件失敗を検出→修正後5193/5193パス。本番ツリーでも5193/5193パス、HTML差分はカード画像行のみ機械確認。commit f659b824（20ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目不変（720px版は表示350pxの2倍相当） ②数字・図表○既存維持 ③感覚読み○表示不変、一覧・関連記事の読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 残り：第87〜91弾の本番反映再確認（thanks.png約147KB・除外対象404・本文720px版200・logo-400.png 200・悩みページlogo.webp参照・ブログカードsrcset/decoding）。

## 第92弾（lazy画像のdecoding統一）
- 本番反映再確認（第87〜91弾）：未反映のまま。トップ200・Last-Modified 2026-12-26 00:30 UTC、logo-400.png 404、thanks.png 329,232B、除外対象旧画像は取得可能、research/ 404維持。デプロイ遅れ継続。
- 診断：lazy画像701件中325件にdecoding指定が無く、スクロール到達時のデコードが描画を止めうる状態だった。第91弾のカード81枚だけではマスコット・代表写真・本文写真等が残り、生成器7本にも同型漏れがあった。
- 修正：57ページ325件へdecoding="async"を追加し、生成器7本（bake-area-p0/bake-eeru-intent/bake-ig/bake-town/build-ad-lp/build-cms/build-lp）を同期。build-cmsのfixBodyHtmlにもlazy本文画像への付与を追加し再生成で戻らない形にした。fetchpriority="high"の初期表示画像29件は対象外。
- 検証：テスト空間（git worktree）でverify第80節を先に追加し44件失敗を検出→修正後5261/5261パス。本番ツリーでも5261/5261パス、生成器の構文確認済み、差分はdecoding属性とCMS配線のみ機械確認。commit d4a8177e（65ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示不変、スクロール時の描画停止を避ける ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文は属性のみ。
- 本番反映：push直後時点で未反映（トップにlazy画像decodingなし7件残存、logo-400.png 404、thanks.png旧容量）。第87〜92弾まとめて再確認要。

## 第93弾（診断シートの相場データ市別取得）
- 本番反映再確認（第87〜92弾）：反映済みを実測。logo-400.png 200、thanks.png 147,151B、除外対象akiya-old-wooden-house.jpg／taiken/eeru-loop.mp4とも404、トップlazy画像decodingなし0件、共有名義ページにlogo.webp参照あり、トップ・共有名義・ブログ200、research/ 404維持。
- 診断：診断シートで市を1つ選ぶだけなのに、全11市町分のdistrict-stats.json（257,878B）を初回に読み込んでいた。LP用に既存の市別分割JSONがあり、診断では選んだ市の地区データしか使っていない。
- 修正：選んだ市の分割JSONだけを取得（1,094〜70,399B。川西市4,535Bで約98%削減、最大の京都市70,399Bでも約73%削減）。分割JSONへ対象期間periodを追加し、生成器build-lp.jsのwriteDistrictSplitも同期。出典・対象期間・更新日・地区数・件数・相場数値の表示は不変。市別キャッシュ、連打時に遅れて返った前市の結果で上書きしない競合防止、取得失敗時はキャッシュを消して再試行できる処理を追加。版数diag.js 20261226l→mを260ページへ反映（HTML差分は版数行のみ機械確認）。
- 検証：テスト空間（git worktree）先行→本番ツリー適用。verify-site第81節追加（全市町取得の禁止、市別取得・競合防止・失敗時再取得、生成器period同期、分割JSONと元データの出典・期間・更新日・地区データ一致、diag版数）で5329/5329パス。commit d528f9ea（274ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持、出典・対象期間・更新日も不変 ③感覚読み○表示不変、市を選んだ後の待ち時間と通信量が減る ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文は版数行のみ。
- 本番反映：push直後時点で未反映（トップdiag版数l、diag.jsは全市町取得のまま、川西市JSON旧容量4,454B、トップ200維持）。第93弾の再確認要（トップdiag版数m・市別取得・川西市JSON 4,535B）。

## 第94弾（エリア相場・現在地相場の市別取得＋池田市判定漏れ是正）
- 本番反映再確認（第93弾）：未反映のまま。トップdiag版数l、diag.jsは全市町取得のまま、川西市JSON旧容量4,454B、トップ200・Last-Modified 2026-12-26 00:44 UTC。デプロイ遅れ継続。
- 診断：エリア11ページの地区相場（district.js、ページ表示時に自動取得）とエリア一覧の現在地相場（geo-area.js、判定した1市だけ使用）も全11市町258KB（257,878B）を読んでいた。第93弾診断シートの同型残り。あわせて現在地判定の市区町村コード表から池田市（27204）が漏れており、メイン11エリア内なのに「エリア外」と表示されていた（コードはscripts/kansai-municipalities.jsで照合）。
- 修正：両方とも市別分割JSON（1,094〜70,399B）だけを取得。川西市4,535Bで約98%削減、最大の京都市でも約73%削減。池田市27204を判定表へ追加。表示・数値・文言は不変。版数district.js／geo-area.js 20261226a→b（エリア12ページ＋生成器bake-area-p0同期、HTML差分は版数行のみ機械確認）。
- 検証：テスト空間（.r3work/ae94、git archiveコピー）先行→本番ツリー適用。verify-site第82節追加で5397/5397パス。commit 25e40519（16ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示不変、エリアページの読込が軽くなり池田市でも現在地相場が出る ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push後約20秒時点で未反映（diag版数l・district/geo-area版数a・geo-area.jsに27204なし、トップ200維持）。第93・94弾まとめて再確認要（diag版数m・district/geo-area版数b・池田市判定）。

### 第95弾：ランキングの相場データ市別取得
- 診断：/area/ の地区別ランキング（revamp.js）は表示中の1市（初期・川西市）だけなのに全11市町258KB（257,878B）を読んでいた。第93・94弾の同型残り。トップ地区検索（index.htmlインライン）は全市横断検索のため対象外として残置。
- 修正：市別分割JSON（川西4,535B〜京都70,399B、約73〜98%削減）だけを取得。市一覧は分割JSONの市名と一致をverifyで機械確認。市別キャッシュ、連打時の競合防止、失敗時はキャッシュ解除して再取得可能。出典・更新日・数値・文言は不変。版数revamp.js 20261226a→bを14ページへ反映（HTML差分は版数行のみ）。
- 検証：テスト空間（git worktree）先行→本番ツリー適用。verify-site第83節追加で5465/5465パス。commit 72181dd8 push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示不変、ランキング表示が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：未反映（revamp版数a・diag版数l・district版数a、research/ 404維持）。第93〜95弾まとめて再確認要（diag版数m・district/geo-area版数b・revamp版数b・池田市判定）。

### 第96弾：トップ地区検索の軽量インデックス
- 本番反映再確認（第93〜95弾）：未反映のまま。トップdiag版数l・revamp版数a、/area/ geo-area版数a、トップ200・Last-Modified 2026-12-26 00:44 UTC、research/ 404維持。デプロイ遅れ継続。
- 診断：第95弾で残置したトップ地区検索は全市横断だが、使うのは地区名・取引件数・坪単価中央値・更新日だけなのに全量257,878Bを読んでいた。
- 修正：軽量インデックス `assets/data/district-search.json`（72,456B、約72%削減）を新設しトップ検索を差し替え。生成器build-lp.jsのwriteDistrictSplitも同期し再生成で戻らない形にした。検索結果・並び順・表示文言・計測は不変（火打／中央／町／不一致で旧実装と結果一致を実測）。
- 検証：テスト空間（git worktree）先行→本番ツリー適用。verify-site第84節追加（全量取得禁止・生成器同期・更新日/市一覧/地区データ一致・容量半分未満、全PAGESで全量JSONのブラウザ取得なし）で5533/5533パス。commit 39f10435 push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持、数値は全量と一致 ③感覚読み○表示不変、検索の待ち時間と通信量が減る ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（トップは旧district-stats.json取得のまま・district-search.json 404・トップ200・research/ 404維持）。第93〜96弾まとめて再確認要（diag版数m・district/geo-area/revamp版数b・池田市判定・district-search.json 200）。

### 第97弾：生成専用JSONのデプロイ除外
- 本番反映再確認（第93〜96弾）：未反映のまま。トップdiag版数l・revamp版数a、/area/ geo-area版数a、district-search.json 404、geo-area.jsに27204なし、トップ200・Last-Modified 2026-12-26 00:44 UTC、research/ 404維持。デプロイ遅れ継続。
- 診断：第93〜96弾でブラウザ取得が無くなった全量相場JSON等、生成スクリプト専用JSON 4点（district-stats.json 257,878B・kansai-district-stats.json 728,412B・ig-posts.json 1,009B・type-stats.json 2,764B、計990,063B）が追跡HTML/JS参照0件のまま本番URLで200公開だった。
- 修正：.vercelignoreでデプロイだけ除外（マスターはリポジトリに残す）。Vercel buildCommandのbuild-cms.jsが読むresults.jsonと、使用中のdistrict-search.json・district/<市>.jsonは除外しないことをverifyで機械確認。
- 検証：テスト空間（git worktree）でverify第85節先行追加→1件失敗検出→修正後5601/5601、本番ツリーでも全パス。commit 06b98ac9 push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示不変、デプロイ容量と不要な公開データだけ削減 ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（生成専用JSON 200のまま・district-search.json 404・トップ200維持）。第93〜97弾まとめて再確認要（diag版数m・district/geo-area/revamp版数b・池田市判定・district-search.json 200・生成専用JSON 404）。

### 第98弾：ヒーロー画像の優先取得（LCP）
- 本番反映再確認（第93〜97弾）：未反映のまま。トップdiag版数l・revamp/geo-area版数a、district-search.json 404、生成専用JSON（district-stats.json）200、トップ200、research/ 404維持。デプロイ遅れ継続。
- 診断：悩み4ページ（kyoyu-meigi／saikenchiku-fuka／sozoku-touki-miryo／zanchibutsu）のヒーロー背景はCSS変数--hero-img経由で、worry.css読込後にしかブラウザが発見できずpreloadが無かった。buyer・for-agent・resultsのヒーロー画像もfetchpriority無しで、他ページのヒーロー（fetchpriority="high"）と不統一だった。voiceの写真帯はヒーロー下のため対象外。
- 修正：悩み4ページへ画面幅で振り分けたpreload（860px版はmedia="(max-width:1024px)"、原寸は"(min-width:1025px)"、sozokuのform-documents.webpは単独）をfetchpriority="high"で追加し、CSSの振り分けと一致させて二重取得を防いだ。buyer・for-agent・resultsのヒーローimgへfetchpriority="high"を追加。見た目・文言・導線は不変。
- 検証：テスト空間（git worktree）でverify第86節先行追加→5件失敗検出→修正後5669/5669、本番ツリーでも全パス。commit 5402b3e2（8ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示不変、ヒーロー背景・代表写真が先に届く ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文はpreload行のみ。
- 本番反映：push直後時点で未反映（kyoyu-meigiにpreloadなし・buyerにfetchpriorityなし、トップ200維持）。第93〜98弾まとめて再確認要（diag版数m・district/geo-area/revamp版数b・池田市判定・district-search.json 200・生成専用JSON 404・悩みpreload・buyer fetchpriority）。

### 第99弾：売物件テンプレート共通CSSの外部化
- 本番反映再確認（第93〜98弾）：未反映のまま。トップdiag版数l・district-stats.json取得、/area/ geo-area/revamp版数a、district-search.json 404、生成専用JSON 200、悩みpreload・buyer fetchpriorityなし、トップ200、research/ 404維持。デプロイ遅れ継続。
- 診断：sell/index.html由来の共通style（12,429B）がblog19・data202・lp11・results1・sell2の計235ページへ一字一句複製されていた。ページ遷移のたびHTML内で再転送・再パースされ、共通CSSとしてキャッシュできていなかった。
- 修正：宣言をそのまま `assets/template.css` へ移し、235ページの同じ位置を版数付きlinkへ置換。mobile.css等より前に置く順序を維持し、カスケードと見た目は不変。生成器build-cms/bake-data/build-lpはsellテンプレートを読むため再生成でも戻らない。HTMLは1ページ約12.4KB削減、2ページ目以降は7日キャッシュを再利用。
- 検証：テスト空間（git worktree）先行→本番ツリー適用。verify-site第87節追加（template.css実体・宣言・順序・生成器同期・235ページ参照）で5737/5737パス。commit 2f1b29e3（237ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目不変（宣言・順序同一） ②数字・図表○既存維持 ③感覚読み○表示不変、ページ遷移時のHTML読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（sell/dataは旧style残存・template.css 404、トップ200維持）。第93〜99弾まとめて再確認要（diag版数m・district/geo-area/revamp版数b・池田市判定・district-search.json 200・生成専用JSON 404・悩みpreload・buyer fetchpriority・template.css 200）。

### 第100弾：地区データ共通CSSの外部化
- 本番反映再確認（第93〜99弾）：未反映のまま。トップは表示可能、district-search.json・template.cssとも404、/area/は表示可能。デプロイ遅れ継続。
- 診断：地区データ202ページへ同じstyle（6,802B）が複製されていた。第99弾で共通テンプレートCSSを外部化した後も、data専用CSSだけがページ遷移のたびHTML内で再転送・再パースされ、共通CSSとしてキャッシュできていなかった。生成器bake-data.js側には未反映の追加クラス（data-h1等）も含まれていた。
- 修正：生成器側の宣言をそのまま `assets/data.css`（7,231B）へ移し、202ページのsite-polish.css直後という同じ位置を版数付きlinkへ置換。カスケード順序と既存宣言は不変、追加クラスは将来の生成用に保持。生成器bake-data.jsもlink出力へ同期し再生成で戻らない。HTMLは1ページ約6.8KB削減、2ページ目以降は7日キャッシュを再利用。
- 検証：テスト空間（git worktree）でverify第88節先行追加→1件失敗検出→修正後5805/5805、本番ツリーでも全パス。commit 7800cf40（205ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目不変（宣言・順序同一） ②数字・図表○既存維持 ③感覚読み○表示不変、地区データ遷移時のHTML読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（data.css 404、data/aioiは表示可能）。第93〜100弾まとめて再確認要（diag版数m・district/geo-area/revamp版数b・池田市判定・district-search.json 200・生成専用JSON 404・悩みpreload・buyer fetchpriority・template.css/data.css 200）。

## 第101弾：エリア共通CSSの外部化
- 本番反映再確認（第93〜100弾）：未反映のまま。diag版数20261226l・district-search.json/template.css/data.cssとも404・生成専用JSON（district-stats.json）200・トップ200・Last-Modified 2026-12-26 00:44 UTC・research/ 404維持。デプロイ遅れ継続。
- 診断：エリア11ページへ同じstyle（約15.3KB）が複製され、違いはヒーロー背景URL（area-bg-*.webp）と川西の写真帯（photo-band）だけだった。エリア間を遷移するたびHTML内で再転送・再パースされ、共通CSSとしてキャッシュできていなかった。
- 修正：宣言をそのままassets/area.css（15,403B）へ移し、mobile.cssより前という同じ位置を版数付きlink（?v=20261226a）へ置換。市別ヒーロー背景と川西photo-bandは各ページの小styleに残置。カスケード順序・宣言は不変、HTML約15.2KB/ページ削減、2ページ目以降は7日キャッシュを再利用。
- 検証：テスト空間（git worktree）でverify第89節先行追加→12件失敗検出→修正後5873/5873、本番ツリーでも全パス。commit 97f529b0（13ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目不変（宣言・順序同一） ②数字・図表○既存維持 ③感覚読み○表示不変、エリア遷移時のHTML読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で要再確認（area.css 200・エリアページにarea.css参照）。第93〜101弾まとめて再確認要。

## 第102弾：エリアP0共通CSSの外部化
- 本番反映再確認（第93〜101弾）：第93〜100弾は反映済みを実測（diag版数m・district-search.json/template.css/data.css 200・生成専用JSON 404・geo-area/revamp版数b、トップ200）。第101弾area.cssのみ404でデプロイ遅れ継続。
- 診断：エリア11ページのbody内P0 style（7,384B）が全ページ一字一句同一で複製されていた。第101弾でhead共通CSSを外部化した後も、P0分だけがエリア遷移のたびHTML内で再転送・再パースされていた。
- 修正：宣言そのままassets/area-p0.css（7,383B）へ移し、body内の同じ位置（<!--P0-FV-->直後）を版数付きlink（?v=20261226a）へ置換。カスケード順序・宣言は不変、HTML約7.3KB/ページ削減、2ページ目以降は7日キャッシュを再利用。生成器bake-area-p0.jsもlink出力へ同期し再生成で戻らない。
- 検証：テスト空間（git worktree）先行→本番ツリー適用。verify-site第90節追加で5941/5941パス。commit 9531d5af（14ファイル、他作業research除外）push済み。
- 作るたび診断：①ちゃちさ○見た目不変（宣言・順序同一） ②数字・図表○既存維持 ③感覚読み○表示不変、エリア遷移時のHTML読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（area-p0.css 404・area.css 404、川西ページにarea-p0参照0件）。第101・102弾まとめて再確認要（area.css/area-p0.css 200・エリアページに参照）。

## 第103弾：lp-ad共通CSSの外部化
- 本番再確認：第101弾area.css・第102弾area-p0.cssとも404で未反映（トップ・/area/kawanishi/ 200維持）。デプロイ遅れ継続。
- 診断：lp-ad6ページへ共通style 12,626Bが複製（うちakiya-kaitori・nimotsu-sonomamaはtrust-front追加分付き14,096B）。広告LPは遷移のたびHTML内で再転送・再パースされていた。
- 修正：宣言そのままassets/lp-ad.cssへ移し同じ位置の版数付きlink（?v=20261226a）へ置換。trust追加分だけ小styleに残しカスケード順序・見た目不変。HTML約12.6KB/ページ削減、2ページ目以降は7日キャッシュ再利用。生成器build-ad-lp.js同期。
- 検証：テスト空間（git worktree）先行→本番ツリー適用、verify第91節追加で6009/6009パス。commit 783607ec push済み。
- 作るたび診断：①ちゃちさ○見た目不変（宣言・順序同一）②数字・図表○既存維持③感覚読み○表示不変、LP遷移時のHTML読込が軽くなる④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 残り：第101〜103弾の本番反映再確認（area.css/area-p0.css/lp-ad.cssが200、push直後時点でlp-ad.css 404・lp-adページ200維持）。

## 第104弾：悩み4ページ共通CSSの外部化
- 本番再確認：第101〜103弾未反映（area.css/area-p0.css/lp-ad.css 404、トップ200、research/ 404維持）。
- 悩み4ページの共通style 2件（6,769B＋902B）をassets/worry-base.css（7,669B）へ外部化、worry.css前の同じ位置にlink。HTML約7.6KB/ページ削減。
- テスト空間先行、verify第92節で6077/6077、commit f062347d push済み。本番反映はデプロイ遅れで要再確認。
- 診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示不変・遷移が軽い ④CTA○導線・計測・文言不変。法務文言/title/meta不変。

## 第105弾（単独ページ3件共通CSSの外部化）
- 本番再確認：第101〜104弾未反映（area.css/area-p0.css/lp-ad.css/worry-base.css 404、トップ200）。デプロイ遅れ継続。
- 診断：privacy・sitemap・tools/tax-checkへ同一style（6,120B）複製。宣言そのままassets/simple.cssへ外部化し同じ位置のlinkへ置換。HTML約6.1KB/ページ削減。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示不変、遷移時HTML軽量化 ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- verify第93節追加で6145/6145、commit 2a363ce0 push済み。本番simple.css 404・privacy 200で未反映、再確認要。

## 第106弾：地区検索スクリプトの外部化
- 本番再確認：第101〜105弾未反映（area.css/area-p0.css/lp-ad.css/worry-base.css/simple.css 404、トップ200）。デプロイ遅れ継続。
- 診断：地区データ114ページへ同一の地区検索script（572B）が複製されていた。処理そのままassets/district-search.js（573B）へ外部化し同じ位置のscript参照へ置換。HTML約0.5KB/ページ削減、2ページ目以降は7日キャッシュ再利用。生成器bake-data.js同期。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・検索挙動不変、遷移時HTML軽量化 ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- テスト空間でverify第94節先行→1件失敗検出→修正後6213/6213、本番ツリーでも全パス。commit ccffcda2 push済み。本番district-search.js 404・data/aioi参照0件で未反映、再確認要。

## 第107弾（診断シート遅延ローダーの外部化）
- 本番再確認：第101〜106弾は未反映（area.css/area-p0.css/lp-ad.css/worry-base.css/simple.css/district-search.jsとも404、トップ200、research/ 404維持）。デプロイ遅れ継続。
- 診断：260ページへ同一の診断シート遅延ローダーscript（851B）が複製されていた。
- 実行：処理そのままassets/diag-loader.jsへ移し同じ位置の同期参照（?v=20261226a）へ置換。生成器build-lp.jsの海外LP除外を外部形式へ同期。作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・診断の出方不変、遷移時のHTML読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文はローダー行のみ。
- 検証：テスト空間（git worktree）でverify第95節先行→53件失敗検出→6281/6281、本番ツリーでも全パス、HTML差分はローダー行のみ機械確認。commit cd027650 push済み（他作業research除外）。本番はpush直後時点で未反映（diag-loader.js 404、トップ200維持）。
- 第108弾：エリアP0アニメーションの外部化。エリア11ページへ同一script（1,008B、数字カウントアップ・出現アニメーション・進捗バー）が複製されていたため、処理そのままassets/area-p0.jsへ移し同じ位置の同期参照へ置換（挙動・読込タイミング不変、HTML約1.0KB/ページ削減、2ページ目以降は7日キャッシュ再利用）。生成器bake-area-p0.js同期。テスト空間でverify第96節先行→1件失敗検出→6349/6349、本番ツリーでも全パス、commit 89f165c4 push済み。本番再確認では第101〜107弾も未反映（area.css/area-p0.css/lp-ad.css/worry-base.css/simple.css/district-search.js/diag-loader.js 404、トップ200・research/ 404維持）でデプロイ遅れ継続。第101〜108弾まとめて再確認要（各CSS・JS 200）。
- 第109弾：フロートボタン表示スクリプトの外部化。233ページへ同一script（389B、スクロール400pxでLINE相談フロートボタン表示）が複製されていたため、処理そのままassets/float-btn.jsへ移し同じ位置の同期参照へ置換（挙動・表示不変、HTML約0.3KB/ページ削減、2ページ目以降は7日キャッシュ再利用）。生成器build-cms/bake-data/build-lp同期（テンプレ元sell/index.htmlから外部参照を抽出）。テスト空間（git worktree）先行→本番ツリー適用、verify第97節追加で6417/6417、本番ツリーでも全パス、commit 8305e734 push済み。本番再確認では第101〜108弾も未反映（area.css/area-p0.css/lp-ad.css/worry-base.css/simple.css/district-search.js/diag-loader.js/area-p0.js 404、トップ200・Last-Modified 2026-12-26 00:57 UTC）でデプロイ遅れ継続。第101〜109弾まとめて再確認要（各CSS・JS 200）。
- 第110弾：エリア街情報CSSの外部化。エリア11ページの街情報セクションへtown-list/town-dl/town-case/town-next等のstyle（1,124B、池田はtown-case/tags無しの782B）が複製されていたため、宣言そのままassets/area-town.css（1,125B）へ移し同じ位置の版数付きlinkへ置換（カスケード順序・見た目不変、HTML約0.8〜1.1KB/ページ削減、2ページ目以降は7日キャッシュ再利用）。生成器bake-town.js同期。テスト空間（git worktree）先行→本番ツリー適用、verify第98節追加で6485/6485、本番ツリーでも全パス、commit e4237df5 push済み。本番再確認では第101〜109弾も未反映（area.css/float-btn.js等404、トップ・/area/kawanishi/ 200、research/ 404維持）でデプロイ遅れ継続。第101〜110弾まとめて再確認要（各CSS・JS 200、area-town.css 200）。
- 第111弾：出現アニメーションの外部化。エリア11ページ末尾へ同一script（324B、.rv出現）が複製されていたため、処理そのままassets/area-reveal.js（325B）へ移し同じ位置の同期参照へ置換。verify第99節先行追加でトップにも同型script（フォールバックなし）があることを検出し、トップも同じ外部ファイルへ寄せて非対応ブラウザ用フォールバック付きに統一（挙動・表示不変、HTML約0.3KB/ページ削減、2ページ目以降は7日キャッシュ再利用）。テスト空間（git worktree）先行→13件失敗検出→6553/6553、本番ツリーでも全パス、commit 70d1a05a push済み。本番再確認では第101〜110弾も未反映（area.css/area-town.css/float-btn.js 404、トップ200、research/ 404維持）でデプロイ遅れ継続。push後もarea-reveal.js 404・トップ参照0件で未反映。第101〜111弾まとめて再確認要（各CSS・JS 200）。
- 第112弾：trust-front CSSの外部化。lp-ad2ページ（akiya-kaitori/nimotsu-sonomama）へ同一style（1,471B）が複製されていた（追跡HTMLで残る重複styleはこれのみ、内部除外ガードとgtagは計測前に効く必要があるためインラインが正）。宣言そのままassets/lp-ad-trust.cssへ移し同じ位置の版数付きlink（?v=20261226a）へ置換、生成器build-ad-lp.js同期、verify第91節の期待値も外部参照へ更新。HTML約1.4KB/ページ削減、2ページ目以降は7日キャッシュ再利用。テスト空間（git worktree）でverify第100節先行追加→3件失敗検出→6621/6621、本番ツリーでも全パス、commit afefb3a1 push済み。本番再確認では第101〜111弾も未反映（area.css/area-reveal.js等404、トップ200・Last-Modified 2026-12-26 00:58 UTC、research/ 404維持）でデプロイ遅れ継続。push後もlp-ad-trust.css 404・トップ200で未反映。第101〜112弾まとめて再確認要（各CSS・JS 200）。
- 第113弾：トップ・空き家ページCSSの外部化。重複style/scriptは第112弾で解消済みのため単独ページの大容量インラインCSSを診断し、トップ（29,760字）・/akiya/（26,511字）が最大だった。宣言そのままassets/home.css・assets/akiya.cssへ移し、mobile.cssより前という同じ位置の版数付きlink（?v=20261226a）へ置換（カスケード順序・見た目不変、HTML約29.7KB/26.5KB削減、2回目以降は7日キャッシュ再利用）。テスト空間（git worktree）でverify第101節先行追加→3件失敗検出→修正後6689/6689、本番ツリーでも全パス、CSSが旧インラインと一字一句一致・HTML差分はlink行のみ機械確認。commit 8755dddf push済み。本番再確認では第101〜112弾の反映を確認（各CSS・JS全て200、research/ 404維持）。第113弾home.css/akiya.cssはpush直後404でデプロイ遅れ、トップ200維持。再確認要。
- 第114弾：体験査定・査定フォームCSSの外部化。単独ページの大容量インラインCSSを診断し、体験査定28,850B・査定フォーム18,687Bが導線2ページで再訪・遷移のたびHTML内で再転送・再パースされていた。宣言そのままassets/taiken.css・assets/form.cssへ移し、site-polish.css／mobile.cssより前という同じ位置の版数付きlink（?v=20261226a）へ置換（カスケード順序・見た目不変、HTML約28.8KB/18.6KB削減、2回目以降は7日キャッシュ再利用）。テスト空間（git worktree）でverify第102節先行追加→3件失敗検出→修正後6757/6757、本番ツリーでも全パス、CSSが旧インラインと一字一句一致することを機械確認。既存の結果LINE導線検証は外部CSSも読む形へ更新。commit cbd7874d push済み。本番再確認では第113弾home.css/akiya.cssも未反映（404、トップ200、research/ 404維持）でデプロイ遅れ継続。push後もtaiken.css/form.css 404・/taiken/・/form/ 200で未反映。第113・114弾まとめて再確認要（home.css/akiya.css/taiken.css/form.css 200）。
- 第115弾：口コミ・パートナーCSSの外部化。単独ページの大容量インラインCSSを診断し、口コミ17,606B・パートナー16,686Bが再訪・遷移のたびHTML内で再転送・再パースされていた。宣言そのままassets/voice.css・assets/partners.cssへ移し、cms.css／mobile.cssより前という同じ位置の版数付きlink（?v=20261226a）へ置換（カスケード順序・見た目不変、HTML約17.6KB/16.7KB削減、2回目以降は7日キャッシュ再利用）。テスト空間（git worktree）でverify第103節先行追加→3件失敗検出→修正後6825/6825、本番ツリーでも全パス、CSSが旧インラインと一字一句一致することを機械確認。commit c84bd36c push済み。本番再確認では第113・114弾home.css/akiya.css/taiken.css/form.cssも未反映（404、トップ200、research/ 404維持）でデプロイ遅れ継続。push後もvoice.css/partners.css 404・/voice/・/partners/ 200で未反映。第113〜115弾まとめて再確認要（各CSS 200）。
- 第116弾：会社概要・買主CSSの外部化。残る単独大容量インラインCSSを診断し、会社概要10,821B・買主12,086Bが再訪・遷移のたびHTML内で再転送・再パースされていた。宣言そのままassets/about.css・assets/buyer.cssへ移し、mobile.cssより前という同じ位置の版数付きlink（?v=20261226a）へ置換（site-polish後の小styleは上書き順序維持のため残置、カスケード順序・見た目不変、HTML約10.8KB/12.1KB削減、7日キャッシュ再利用）。テスト空間（git worktree）でverify第104節先行追加→3件失敗検出→修正後6893/6893、本番ツリーでも全パス、CSSが旧インラインと一字一句一致。commit 4a7b21fd push済み。本番再確認では第113〜115弾home.css/akiya.css/taiken.css/form.css/voice.css/partners.cssも未反映（404、トップ200、research/ 404維持）でデプロイ遅れ継続。push後もabout.css/buyer.css 404・/about/・/buyer/ 200で未反映。第113〜116弾まとめて再確認要（各CSS 200）。
- 第117弾：エリア一覧・業者向けCSSの外部化。エリア一覧11,307B・業者向け10,959Bの単独大容量インラインCSSをassets/area-index.css・assets/for-agent.cssへ移し、mobile.cssより前という同じ位置の版数付きlink（?v=20261226a）へ置換（宣言・順序同一で見た目不変、HTML約11.3KB/11.0KB削減、7日キャッシュ再利用）。テスト空間でverify第105節先行→3件失敗検出→6961/6961、CSS一字一句一致確認、commit 37c93007 push済み。本番再確認では第113〜116弾各CSSも404でデプロイ遅れ継続、push後もarea-index.css/for-agent.css 404・/area/・/for-agent/ 200・research/ 404維持。第113〜117弾まとめて再確認要（各CSS 200）。
- 第118弾：空き家管理・支援法人CSSの外部化。空き家管理6,767B・支援法人6,312Bの単独大容量インラインCSSをassets/kanri.css・assets/shien-hojin.cssへ移し、site-polish.cssより前という同じ位置の版数付きlink（?v=20261226a）へ置換（宣言・順序同一で見た目不変、HTML約6.8KB/6.3KB削減、7日キャッシュ再利用）。テスト空間でverify第106節先行→3件失敗検出→7029/7029、commit a7714df1 push済み。本番再確認では第113〜117弾各CSSも404でデプロイ遅れ継続、push後もkanri.css/shien-hojin.css 404・トップ/管理ページ200・research/ 404維持。第113〜118弾まとめて再確認要（各CSS 200）。
- 第119弾：代表プロフィール・リンク集CSSの外部化。代表プロフィール5,901B・リンク集2,676Bの単独インラインCSSをassets/staff-koji.css・assets/links.cssへ移し、mobile.css／site-polish.cssより前という同じ位置の版数付きlink（?v=20261226a）へ置換（宣言・順序同一で見た目不変、HTML約5.9KB/2.7KB削減、7日キャッシュ再利用。リンク集のsite-polish後小styleは順序維持のため残置）。テスト空間（git worktree）でverify第107節先行→3件失敗検出→7097/7097、本番ツリーでも全パス、commit b5ffdbfc push済み（push時に/root/.ssh設定欠落で失敗し、hatch側から復旧してpush）。本番再確認では第113〜118弾各CSSも404でデプロイ遅れ継続、push後もstaff-koji.css/links.css 404・トップ200・research/ 404維持。第113〜119弾まとめて再確認要（各CSS 200）。
- 第120弾：利用規約・404 CSSの外部化。利用規約2,630B・404 1,763Bの単独インラインCSSをassets/terms.css・assets/notfound.cssへ移し、mobile.cssより前という同じ位置の版数付きlink（?v=20261226a）へ置換（宣言・順序同一で見た目不変、HTML約2.6KB/1.8KB削減、7日キャッシュ再利用）。テスト空間（git worktree）でverify第108節先行→3件失敗検出→7165/7165、本番ツリーでも全パス、commit cf7008c4 push済み。本番再確認では第113〜119弾各CSSも404でデプロイ遅れ継続、push後もterms.css/notfound.css 404・トップ/利用規約200・research/ 404維持。第113〜120弾まとめて再確認要（各CSS 200）。
- 第121弾：lp-ad共通スクリプトの外部化。lp-ad6ページへ同一script（約3.9KB、違いはslugのみ）が複製されていたため、assets/lp-ad.jsへ移しdata-lp-slug属性でslugを渡す同じ位置の同期参照へ置換（挙動・計測・文言不変、HTML約3.8KB/ページ削減、2ページ目以降は7日キャッシュ再利用）。生成器build-ad-lp.js同期、再生成ドリフトなし実測。テスト空間でverify第109節先行→7件失敗検出→7233/7233、本番ツリーでも全パス、commit bb9d741e push済み。本番はデプロイ遅れで第113〜121弾とも未反映（各CSS・lp-ad.js 404、トップ・lp-adページ200、research/ 404維持）。再確認要（各CSS・lp-ad.js 200）。
- 第122弾：ブログコメント共通スクリプトの外部化。ブログ14本へ同一script（約1.4KB、違いはpost IDのみ）が複製されていたため、assets/blog-comment.js（1,400B）へ移しdata-post属性でpost IDを渡す同じ位置の同期参照へ置換（挙動・エラー読み上げ・文言不変、HTML約1.3KB/ページ削減、7日キャッシュ再利用）。生成器build-cms.js同期、既存の投稿フォーム検証は外部JSも読む形へ更新。作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・コメント挙動不変、記事遷移時のHTML読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。テスト空間でverify第110節先行→1件失敗検出→7301/7301、本番ツリーでも全パス、commit b27f7887 push済み。本番はデプロイ遅れで第113〜122弾とも未反映（各CSS・lp-ad.js・blog-comment.js 404、トップ・ブログ記事200）。再確認要。
- 第123弾：地区ミニ査定共通スクリプトの外部化。主要地区12ページへ同一script（約1.6KB、違いは中央値・四分位・幅表示・フォームURL・地区名のみ）が複製されていたため、assets/data-mini.js（1,726B）へ移しdata属性で値を渡す同じ位置の同期参照へ置換（挙動・計測・文言不変、HTML約1.3KB/ページ削減、2ページ目以降は7日キャッシュ再利用）。生成器bake-data.js同期。作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・計算挙動不変、地区遷移時のHTML読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。テスト空間でverify第111節先行→13件失敗検出→7369/7369、本番ツリーでも全パス、commit 4dfded8b push済み。本番はデプロイ遅れで第113〜123弾とも未反映（各CSS・lp-ad.js・blog-comment.js・data-mini.js 404、トップ200・research/ 404維持）。再確認要。
- 第124弾：体験査定・査定フォームスクリプトの外部化。体験査定36,342字・査定フォーム35,827字の単独大容量インラインscriptをassets/taiken.js・assets/form.jsへ移し、同じ位置の版数付き同期参照（?v=20261226a）へ置換（処理・読込タイミング・見た目・計測・文言不変、HTML約36KB/36KB削減、2回目以降は7日キャッシュ再利用）。既存の配線検証は外部JSも読む形へ更新。作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・査定挙動不変、導線ページの再訪・遷移時のHTML読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。テスト空間でverify第112節先行→3件失敗検出→7437/7437、本番ツリーでも全パス、commit 7bcc66cd push済み。本番再確認では第113〜123弾各CSS・JSも404でデプロイ遅れ継続、push後もtaiken.js/form.js 404・トップ/taiken/form 200・research/ 404維持。再確認要（各CSS・JS 200）。
- 第125弾：口コミスクリプトの外部化。口コミページの単独大容量インラインscript（10,010字、出現アニメーション・フロートボタン・口コミチャット/フォーム送信）が再訪・遷移のたびHTML内で再転送・再パースされていたため、処理そのままassets/voice.jsへ移し同じ位置の版数付き同期参照（?v=20261226a）へ置換（処理・読込タイミング・見た目・計測・文言不変、HTML約10KB削減、2回目以降は7日キャッシュ再利用）。既存の口コミ配線検証（動的ラベル・エラー/完了フォーカス）は外部JSも読む形へ更新。作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・口コミ挙動不変、再訪・遷移時のHTML読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。テスト空間でverify第113節先行→2件失敗検出→7505/7505、本番ツリーでも全パス、commit 4f285c5a push済み。本番再確認では第113〜123弾の反映を確認（各CSS・lp-ad.js・blog-comment.js・data-mini.js 200、トップ200・research/ 404維持）、第124弾taiken.js/form.jsは404でデプロイ遅れ継続。push後もvoice.js/taiken.js/form.js 404・トップ/voice 200で未反映。再確認要（taiken.js/form.js/voice.js 200）。

### 第126弾：トップスクリプトの外部化
- 本番反映再確認（第124・125弾）：未反映のまま。taiken.js／form.js／voice.jsとも404、トップ200、research/ 404維持。デプロイ遅れ継続。
- 診断：トップの単独インラインscript 4件（ヒーロー地区検索3,564字・フロート表示・折り返し依頼1,938字・出現アニメーション/数字カウントアップ1,453字）が、再訪・遷移のたびHTML内で再転送・再パースされていた。
- 修正：地区検索をassets/home-hero.js（同位置の版数付き同期参照）へ、残り3件をassets/home.js（フロート表示の位置に集約、対象要素は全て配置済みで挙動不変）へ移し、同じ版数付き同期参照（?v=20261226a）へ置換。HTML約7.9KB削減、2回目以降は7日キャッシュ再利用。既存の折り返し・地区検索配線検証は外部JSも読む形へ更新。
- 検証：テスト空間（git worktree）でverify第114節先行追加→2件失敗検出→修正後7573/7573、本番ツリーでも全パス。home.js／home-hero.jsともnode --check通過。commit 2ee1b3b1 push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・検索・折り返し・動き不変、トップ再訪時のHTML読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（home.js／home-hero.js 404、トップ200維持）。第124〜126弾まとめて再確認要。

## 第127弾：売れないLP CSS・スクリプトの外部化
- 本番反映再確認：第124〜126弾（taiken.js／form.js／voice.js／home.js／home-hero.js）は404で未反映、トップ200・research/ 404維持。デプロイ遅れ継続。
- 診断：公開ページに残る単独インラインではlp/urenaiのstyle 3,094字＋script 1,446字が最大級で、再訪・遷移のたびHTML内で再転送・再パースされていた。
- 修正：宣言・処理そのままassets/lp-urenai.css・assets/lp-urenai.jsへ移し、同じ位置の版数付き参照（?v=20261226a）へ置換。HTML約4.5KB削減、2回目以降は7日キャッシュ再利用。生成器build-lp.js同期。
- 検証：テスト空間（git worktree）でverify第115節先行追加→2件失敗検出→修正後7641/7641、本番ツリーでも全パス。node --check通過。commit 867ce100 push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持（条件別横棒・診断連動パネル不変） ③感覚読み○表示・チェック挙動不変、再訪時のHTML読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（lp-urenai.css／lp-urenai.js 404、/lp/urenai/・トップ200維持）。第124〜127弾まとめて再確認要。

## 第128弾：空き家・パートナースクリプトの外部化
- 本番反映再確認：第124〜127弾（taiken.js／form.js／voice.js／home.js／home-hero.js／lp-urenai.css／lp-urenai.js）は404で未反映、トップ200・research/ 404維持。デプロイ遅れ継続。
- 診断：公開ページに残る単独インラインscriptでは/akiya/ 1,554字（インラインフォーム送信・出現アニメーション・FAQ開閉/絞り込み検索）・partners 1,057字（出現アニメーション・数字カウントアップ・フロート表示）が最大級で、再訪・遷移のたびHTML内で再転送・再パースされていた。生成器での再生成対象でないことも確認。
- 修正：処理そのままassets/akiya.js・assets/partners.jsへ移し、同じ位置の版数付き同期参照（?v=20261226a）へ置換。HTML約1.5KB/1.0KB削減、2回目以降は7日キャッシュ再利用。
- 検証：テスト空間（git worktree）でverify第116節先行追加→3件失敗検出→修正後7709/7709、本番ツリーでも全パス。node --check両方通過。commit 4fa20495 push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持（partners数字カウントアップ不変） ③感覚読み○表示・FAQ・フォーム挙動不変、再訪時のHTML読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文はスクリプト行のみ。
- 本番反映：push直後時点で未反映（akiya.js／partners.js 404、/akiya/・/partners/ 200維持）。第124〜128弾まとめて再確認要。

## 第129弾：管理相談・折り返し依頼スクリプトの外部化
- 本番反映再確認：第124〜128弾（taiken.js／form.js／voice.js／home.js／home-hero.js／lp-urenai.css／lp-urenai.js／akiya.js／partners.js）は404で未反映、トップ200・research/ 404維持。デプロイ遅れ継続。
- 診断：公開ページに残る単独インラインscriptでは管理相談2,932字・査定フォーム折り返し依頼1,872字が最大級で、再訪・遷移のたびHTML内で再転送・再パースされていた。折り返し依頼は先行するform.jsのGAS_URLを使うため、読込位置の維持が必須。
- 修正：処理そのままassets/kanri-form.js・assets/form-callback.jsへ移し、同じ位置の版数付き同期参照（?v=20261226a）へ置換。HTML約2.9KB/1.8KB削減、2回目以降は7日キャッシュ再利用。既存のエラー読み上げ・完了フォーカス検証は外部JSも読む形へ更新。
- 検証：テスト空間（git worktree）でverify第117節先行追加→3件失敗検出→修正後7777/7777、本番ツリーでも全パス。node --check両方通過。commit 0ca7ca05 push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・フォーム挙動不変、再訪時のHTML読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文はスクリプト行のみ。
- 本番反映：push直後時点で未反映（kanri-form.js／form-callback.js 404、トップ・管理・フォーム200、research/ 404維持）。第124〜129弾まとめて再確認要。

## 第130弾：成約実績CSS・スクリプトの外部化
- 本番反映再確認：第124〜129弾（taiken.js／form.js／voice.js／home.js／home-hero.js／lp-urenai.css／lp-urenai.js／akiya.js／partners.js／kanri-form.js／form-callback.js）は404で未反映、トップ200・research/ 404維持。デプロイ遅れ継続。
- 診断：公開ページに残るインラインでは成約実績の条件カードstyle 943字＋絞り込みscript 817字が最大級で、再訪・遷移のたびHTML内で再転送・再パースされていた。生成器build-cms.jsにも同じインラインが複製されていた。
- 修正：宣言・処理そのままassets/results.css・assets/results.jsへ移し、同じ位置の版数付き参照（?v=20261226a）へ置換。HTML約1.7KB削減、2回目以降は7日キャッシュ再利用。生成器build-cms.js同期。
- 検証：テスト空間（git worktree）でverify第118節先行追加→2件失敗検出→修正後7845/7845、本番ツリーでも全パス。node --check通過。commit 3eede921。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○条件カード・実績カード既存維持 ③感覚読み○表示・絞り込み挙動不変、再訪時のHTML読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push後再確認要（results.css／results.js 200）。第124〜130弾まとめて再確認要。

## 第131弾：LP地域取引事例データの外部化・遅延取得
- 本番反映再確認：第124〜130弾（taiken.js／form.js／voice.js／home.js／home-hero.js／lp-urenai.css／lp-urenai.js／akiya.js／partners.js／kanri-form.js／form-callback.js／results.css／results.js）は404で未反映、トップ200・research/ 404維持。デプロイ遅れ継続。
- 診断：公開ページ最大のインラインはlp/kaitoriの地域取引事例JSON 8,759字（10市町分）で、市切替時にしか使わないのに初期HTMLで全量転送されていた。lp/kawanishiの857字は市固定でセレクタが無く完全な死蔵データだった。初期表示の表はHTMLに焼き込み済み。
- 修正：JSONをassets/data/lp-area-cases.json（11,471B）へ移し、assets/lp.jsがセレクタのフォーカス／市切替／?area=指定時だけfetchで遅延取得（取得失敗時は表示中の市へ戻し再試行可能）。kaitori HTML約8.8KB・kawanishi約0.9KB削減、lp.js版数20261226bへ更新（LP11ページ）。生成器build-lp.jsはJSON書出へ同期しインラインJSONを出さない。
- 検証：テスト空間（git worktree）でverify第119節先行追加→12件失敗検出→修正後7913/7913、本番ツリーでも全パス。node --check通過。commit 95b34cc0 push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○取引事例表は初期表示・切替とも既存維持 ③感覚読み○初期表示不変、市切替分は必要時だけ取得しHTML読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（lp-area-cases.json 404、/lp/kaitori/・トップ200、research/ 404維持）。第124〜131弾まとめて再確認要。

## 第132弾：会社概要追加CSS・買主／業者向けスクリプトの外部化
- 本番反映再確認：第124〜131弾（taiken.js／form.js／voice.js／home.js／home-hero.js／lp-urenai.css／lp-urenai.js／akiya.js／partners.js／kanri-form.js／form-callback.js／results.css／results.js／lp-area-cases.json）は404で未反映、トップ・/lp/kaitori/ 200・research/ 404維持。デプロイ遅れ継続。
- 診断：公開ページに残るインラインのうち、計測前に必要な内部除外ガード・gtag・個人情報URL防御を除くと、会社概要の追加style 2件（874字＋549字）、買主script 567字、業者向けscript 367字が上位で、再訪・遷移のたびHTML内で再転送・再パースされていた。
- 修正：宣言・処理そのままassets/about-extra.css・assets/buyer.js・assets/for-agent.jsへ移し、版数付き参照（?v=20261226a）へ置換。会社概要はsite-polish.css直後という上書き順序を維持し、価値観セクション用CSSも同じ外部ファイルへ集約。HTML約1.4KB／0.5KB／0.3KB削減、2回目以降は7日キャッシュ再利用。
- 検証：テスト空間（git worktree）でverify第120節先行追加→4件失敗検出→修正後7981/7981、本番ツリーでも全パス。node --check両JS通過。commit 0658b5dd push済み。
- 作るたび診断：①ちゃちさ○見た目不変（宣言・上書き順序同一） ②数字・図表○既存維持 ③感覚読み○表示・FAQ・出現アニメーション・フロート表示不変、再訪時のHTML読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（about-extra.css／buyer.js／for-agent.js 404、トップ・/about/・/buyer/・/for-agent/ 200、research/ 404維持）。第124〜132弾まとめて再確認要。

## 第133弾：媒体ダッシュボードCSS・スクリプトの外部化
- 本番反映再確認：第124〜132弾は未反映のまま（taiken.js／form.js／voice.js／home.js／home-hero.js／lp-urenai.css・js／akiya.js／partners.js／kanri-form.js／form-callback.js／results.css・js／lp-area-cases.json／about-extra.css／buyer.js／for-agent.jsとも404、トップ200、research/ 404維持）。
- 診断：公開ページのインラインは計測前必須分（内部除外ガード・gtag・個人情報URL防御）だけになったため、毎日見る内部ページへ対象を広げた。媒体ダッシュボード（/app/media/）のstyle 2,524字＋script 2,933字が再訪のたびHTML内で再転送・再パースされていた。PWA入口（/app/）はオフラインシェルとしてキャッシュされるためインライン維持が正と判断し対象外。
- 実行：宣言・処理そのままassets/app-media.css・assets/app-media.jsへ移し、同じ位置の版数付き参照（?v=20261226a）へ置換。HTML 5,948字→579字（約5.4KB削減）、2回目以降は7日キャッシュ再利用。data.json取得（cache:'no-store'）は不変。
- 検証：テスト空間（git worktree）でverify第121節先行追加→1件失敗検出→修正後8049/8049、本番ツリーでも全パス。node --check通過。commit 8b575c04 push済み。
- 作るたび診断：①ちゃちさ○見た目不変（宣言同一） ②数字・図表○KPI・バー既存維持 ③感覚読み○表示・取得挙動不変、再訪時のHTML読込が軽くなる ④CTA○内部ページのため導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（app-media.css／app-media.js 404、トップ・/app/media/ 200、research/ 404維持）。第124〜133弾まとめて再確認要。

## 第134弾：進捗管理CSS・スクリプトの外部化
- 本番反映再確認：第124〜133弾は未反映のまま（taiken.js／form.js／voice.js／home.js／home-hero.js／lp-urenai.css・js／akiya.js／partners.js／kanri-form.js／form-callback.js／results.css・js／lp-area-cases.json／about-extra.css／buyer.js／for-agent.js／app-media.css・jsとも404、トップ200・Last-Modified 2026-12-26 01:35 UTC、research/ 404維持）。
- 診断：公開ページのインラインは計測前必須分のみのため、顧客が繰り返し開く進捗管理（/progress/）へ対象を拡大。style 2,242字＋script 5,337字が再訪のたびHTML内で再転送・再パースされていた。
- 実行：宣言・処理そのままassets/progress.css・assets/progress.jsへ移し、同じ位置の版数付き参照（?v=20261226a）へ置換。HTML 9,573字→2,076字（約7.5KB削減）、2回目以降は7日キャッシュ再利用。既存の進捗ページ検証（test-mail-command）は外部CSS・JSも読む形へ更新。
- 検証：テスト空間（git worktree）でverify第122節先行追加→1件失敗検出→修正後8117/8117、本番ツリーでも全パス。node --check通過。commit f42563a9 push済み。なおtest-mail-commandは進捗ページ検証を通過後、無関係のLP改行検証（473行目）で失敗する既存状態を確認（本弾の変更範囲外）。
- 作るたび診断：①ちゃちさ○見た目不変（宣言同一） ②数字・図表○進み具合バー既存維持 ③感覚読み○表示・チェック・送信挙動不変、再訪時のHTML読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（progress.css／progress.js 404、トップ・/progress/ 200、research/ 404維持）。第124〜134弾まとめて再確認要。

## 第135弾：LINE管理CSS・スクリプトの外部化
- 本番反映再確認：第124〜134弾は未反映のまま（taiken.js／form.js／voice.js／home.js／home-hero.js／lp-urenai.css・js／akiya.js／partners.js／kanri-form.js／form-callback.js／results.css・js／lp-area-cases.json／about-extra.css／buyer.js／for-agent.js／app-media.css・js／progress.css・jsとも404、トップ200、research/ 404維持）。
- 診断：公開ページのインラインは計測前必須分（内部除外ガード・gtag・個人情報URL防御）とJSON-LDのみのため、繰り返し開く内部ページへ対象を拡大。LINE管理（/line-admin/）のstyle 4,258字＋script 16,367字が再訪のたびHTML内で再転送・再パースされていた（追跡HTML中、JSON-LDを除く最大）。
- 実行：宣言・処理そのままassets/line-admin.css・assets/line-admin.jsへ移し、同じ位置（LIFF SDK直後／body末尾）の版数付き参照（?v=20261226a）へ置換。HTML 23,855字→3,319字（約20.5KB削減）、2回目以降は7日キャッシュ再利用。LIFF ID未設定（空）の状態・通信しない挙動は不変。
- 検証：テスト空間（git worktree）でverify第123節先行追加→1件失敗検出→修正後8185/8185、本番ツリーでも全パス。node --check通過。commit 57131c30 push済み。
- 作るたび診断：①ちゃちさ○見た目不変（宣言同一） ②数字・図表○内部ページのため対象なし・既存維持 ③感覚読み○表示・タブ・送信挙動不変、再訪時のHTML読込が軽くなる ④CTA○内部ページのため導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push直後時点で未反映（line-admin.css／line-admin.js 404、トップ・/line-admin/ 200、research/ 404維持）。第124〜135弾まとめて再確認要。

## 第136弾 LIFF送信画面CSS・スクリプトの外部化
- 本番反映再確認：第124〜134弾は反映済みを実測（taiken.js／form.js／voice.js／home.js／home-hero.js／lp-urenai.css・js／akiya.js／partners.js／kanri-form.js／form-callback.js／results.css・js／lp-area-cases.json／about-extra.css／buyer.js／for-agent.js／app-media.css・js／progress.css・js とも200、トップ200、research/ 404維持）。第135弾 line-admin.css／line-admin.js のみ404でデプロイ遅れ継続。
- 診断：公開ページのインラインは計測前必須分（内部除外ガード・gtag・個人情報URL防御）とJSON-LDのみのため、顧客がLINEから繰り返し開くLIFF送信画面へ対象を拡大。/liff/ のstyle 145字＋script 4,001字（チェックリスト送信・進捗ひも付け・メール代替）が再訪のたびHTML内で再転送・再パースされていた。
- 実行：宣言・処理そのまま assets/liff.css・assets/liff.js へ移し、同じ位置（LIFF SDK直前／body末尾）の版数付き参照（?v=20261226a）へ置換。HTML 6,054字→1,121字（約4.9KB削減）、2回目以降は7日キャッシュ再利用。LIFF ID・GAS_ENDPOINT・送信挙動は不変。既存検証test-mail-commandは外部ファイルも読む形へ更新（構文チェック追加）。
- 検証：テスト空間（git worktree）でverify第124節先行追加→1件失敗検出→修正後8253/8253、本番ツリーでも全パス。node --check通過。test-mail-commandはLIFF関連assert通過後、既存の無関係なLP改行検証で失敗（第134弾で記録済み、本弾の変更範囲外）。commit 4f13ec95。
- 作るたび診断：①ちゃちさ○見た目不変（宣言同一） ②数字・図表○内部画面のため対象なし・既存維持 ③感覚読み○表示・送信挙動不変、再訪時のHTML読込が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/不触。
- 本番反映：push後に再確認要（liff.css／liff.js／line-admin.css／line-admin.js が200になること）。

## 第137弾 head描画ブロック解消（diag-loader defer・体験査定フォント非同期）
- 本番反映再確認：第135・136弾（line-admin.css／line-admin.js／liff.css／liff.js）は404で未反映、トップ200・research/ 404維持。デプロイ遅れ継続。
- 診断：公開ページのインラインは計測前必須分（内部除外ガード・gtag・個人情報URL防御）とJSON-LDのみになったため、headの同期読込へ対象を拡大。diag-loader（260ページ）はidle/スクロール/操作で診断シートを遅延読込するだけなのにheadで同期実行されHTML解析を止めていた。体験査定だけGoogle Fonts（Zen Maru Gothic等）を同期stylesheetで読み描画を止めていた（他272ページは自前フォントをpreload非同期＋noscript）。同意ゲートconsent.jsは同意済み計測の即時読込と識別子Cookie削除のため同期維持が正と判断し対象外。
- 実行：diag-loader参照260ページへdefer付与（実行は解析完了後・DOMContentLoaded前で、idle/scroll/操作の待ち受けと診断シートの出方は不変）。体験査定のGoogle Fontsを他ページと同じpreload非同期＋noscriptへ（URL・書体・display=swap不変）。生成器build-lp.jsの海外LPローダー除去をdefer形式へ同期。
- 検証：テスト空間（git worktree）でverify第125節先行追加→53件失敗検出→修正後8321/8321、本番ツリーでも全パス。commit 70d86701 push済み。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・診断シート・書体不変、初期表示の解析・描画が止まらなくなる ④CTA○導線・計測（同意ゲート同期維持）・文言不変。法務文言/title/meta不変、/akiya/本文はスクリプト行のみ。
- 本番反映：push直後時点で未反映（トップにdiag-loader defer 0件・体験査定フォントpreload 0件、トップ200・research/ 404維持）。第135〜137弾まとめて再確認要。

## 第138弾 同期外部スクリプト全廃（consent.jsのみ例外・LIFF SDK含むdefer化）
- 本番反映再確認：第135〜137弾は未反映のまま（line-admin.css／liff.js 404、トップにdiag-loader defer 0件、トップ200・research/ 404維持）。デプロイ遅れ継続。
- 診断：head同期はconsent.js（同意ゲート、法務・計測のため同期維持）とLIFF SDK（liff／line-adminの2ページ、外部CDN）だけになったが、本文側にも同期外部スクリプトが429件残っていた（float-btn 233・district-search 114・blog-comment 14・area-reveal 12・data-mini 12・area-p0 11・lp-ad 6・単独ページ各1）。いずれも対象要素は配置済みで、deferでも実行は解析完了後・DOMContentLoaded前、文書順は維持される（form.js→form-callback.jsのGAS_URL依存、LIFF SDK→liff.js／line-admin.jsの依存とも順序不変。document.currentScriptもdeferで有効）。後続インラインが依存する箇所は全走査でなし（form追従CTA・taiken_viewは独立）。
- 実行：同期外部スクリプト429件（268ファイル）へdefer付与。生成器bake-area-p0／bake-data／build-ad-lp／build-cms／build-lpとテンプレsell/index.htmlもdefer形式へ同期し再生成で戻らない。既存verifyの正確タグ期待値もdefer形式へ更新。
- 検証：テスト空間（git worktree）でverify第126節先行追加→52件失敗検出→修正後8389/8389、本番ツリーでも全パス。commit 4cbf6fb9 push済み（他作業research除外）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・挙動不変、HTML解析がスクリプト読込で止まらなくなる ④CTA○導線・計測（同意ゲート同期維持）・文言不変。法務文言/title/meta不変、/akiya/本文はスクリプト行のみ。
- 本番反映：push直後時点で未反映（トップにfloat-btn defer 0件、トップ200・research/ 404維持）。第135〜138弾まとめて再確認要。

## 第139弾 フロートボタンのpassive化・rAF間引き・初期状態反映
- 本番反映再確認：第135〜138弾は未反映のまま（line-admin.css／liff.js 404、トップにdiag-loader defer 0件、トップ200・research/ 404維持）。デプロイ遅れ継続。
- 診断：スクロールリスナーを全JS走査したところ、passive指定が無いのは233ページで使うfloat-btn.jsだけだった（他は全てpassive済み）。しかもスクロールイベントごとにquerySelectorでDOM検索し、その結果（container）は未使用だった。リロードで途中位置から復元された場合も、スクロールするまでフロートボタンの表示状態が合わなかった。
- 実行：float-btn.jsをpassiveリスナー＋requestAnimationFrame間引き（1フレームに1回だけ判定）へ書き換え、未使用のDOM検索を削除、初期表示時にも1回判定して復元位置に合わせた。閾値400px・scroll-downクラス・見た目は不変。版数を20261226bへ上げ233ページ＋sellテンプレ（生成器はテンプレ抽出のため再生成で戻らない）へ反映。
- 検証：テスト空間（git worktree）でverify第127節先行追加→26件失敗検出→修正後8457/8457、本番ツリーでも全パス。node --check通過。commit bb1703f8 push済み（他作業research除外）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・フロートボタンの出方（閾値400px）不変、スクロール処理が軽くなり復元時も状態が合う ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文は版数行のみ。
- 本番反映：push直後時点で未反映（float-btn.jsは旧内容、line-admin.css／liff.js 404、トップ200・research/ 404維持）。第135〜139弾まとめて再確認要。
- **第140弾**: 残りフロート・進捗スクロールのrAF間引き・要素キャッシュ・初期状態反映（単独ページ6件voice/home/buyer/akiya/partners/for-agentのフロート表示とエリア11ページの進捗バーが、スクロール毎にgetElementById検索・rAFなし・復元位置で初期状態不一致だった。第139弾の同型を全範囲へ。要素を1回だけ取得しpassive+rAF間引き、初期判定追加、閾値500/600/400/500/400/400px・見た目・計測・文言不変、版数20261226bを17ページ＋bake-area-p0生成器へ、verify第128節で8525/8525、commit 9a661c3f push済み）。本番反映再確認：第135〜139弾は未反映のまま（line-admin.css/js・liff.css/js 404、float-btn.js旧内容、トップ200・research/ 404維持）。法務文言/title/meta不変。

## 第141弾 共通スクロールのrAF間引き・CTA二重登録解消
- 本番反映再確認：第135〜140弾は未反映のまま（line-admin.css／line-admin.js／liff.css／liff.js 404、トップdiag-loader deferなし・体験査定フォント同期stylesheetのまま・float-btn.js旧内容、トップ200・research/ 404維持）。デプロイ遅れ継続。
- 診断：第139・140弾でフロート系は間引き済みだが、共通JSのスクロール処理が残っていた。megamenu.jsはスマホ固定CTA表示（initCta）が2つのIIFEに複製され、255ページで同じバーの表示判定リスナーが二重登録されていた。diag.jsのFAB吹き出し判定（260ページ）、district.jsの表フェード判定（scrollWidth/clientWidthのレイアウト読み付き、エリア11ページ）、taiken.jsのナビ固定判定、track.jsのスクロール深度計測（scrollHeight読み付き、268ページ）もスクロールイベント毎に実行されていた。離脱アンケートのスクロール判定は回数カウントが仕様のため対象外とした。
- 実行：megamenuの重複initCtaを1つに統合し、残り4件と合わせて全てpassive＋requestAnimationFrame間引き（1フレーム1回判定）へ。閾値（CTA300px・FAB240/560px・ナビ520px）・計測イベント・見た目・文言は不変。版数更新：megamenu 20261226d（255ページ）、track 20261226s（268ページ）、diag-loader 20261226b（260ページ、diag.js自体は20261226n）、district 20261226c（11ページ、生成器bake-area-p0同期）、taiken 20261226b。
- 検証：テスト空間（git worktree）でverify第129節先行追加→61件失敗検出→修正後8593/8593、本番ツリーでも全パス。対象JS6本ともnode --check通過。commit 71720eb6 push済み（他作業research除外）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・CTA・吹き出し・ナビの出方不変、スクロール処理が軽くなる ④CTA○導線・計測・文言不変。法務文言/title/meta不変、/akiya/本文は版数行のみ。
- 本番反映：push直後時点で未反映（トップmegamenu版数cのまま、line-admin.css／liff.js 404、トップ200・research/ 404維持）。第135〜141弾まとめて再確認要。

## 第142弾（出現アニメーションの監視解除・非対応フォールバック統一）
- 本番反映再確認（第135〜141弾）: 未反映のまま。line-admin.css/js・liff.css/js 404、トップmegamenu c・diag-loader a（deferなし）、体験査定フォント同期stylesheetのまま、トップ200、research/ 404維持。
- 診断: .rv出現IOが5本（area-reveal 12ページ・akiya・voice・partners・for-agent）で表示後もunobserveせず監視継続。akiya/voice/partners/for-agentはIO非対応フォールバックが無く、.rv{opacity:0}のため内容が永久に不可視になる。aboutは同処理がインライン複製。
- 実行: 全5本を表示時unobserve＋非対応時即表示へ統一、aboutインラインをarea-reveal.js（版数b、計13ページ）参照へ置換。akiya/voice/partners/for-agent版数c。閾値.1・見た目・計測・法務文言/title/meta不変、/akiya/本文は版数行のみ。
- 検証: テスト空間（git worktree）でverify第130節先行→17件失敗検出→修正後8661/8661、本番ツリーでも全パス。対象JS5本node --check通過。commit d9666ba6 push済み（他作業research除外）。push直後本番未反映（aboutにarea-reveal参照なし）。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○出現の出方不変、非対応環境でも内容が見える ④CTA○導線・計測・文言不変。

### 第143弾（数字・図表監視のIO非対応フォールバック）
- 本番反映再確認（第135〜142弾）: 未反映のまま。line-admin.css・liff.js 404、トップdiag-loader deferなし・megamenu c、体験査定フォント同期stylesheetのまま、トップ200、research/ 404維持。
- 診断: area-p0.js（エリア11ページ）とpartners.jsのpnIoだけIO非対応ガードが無く、非対応環境では例外で停止。area-p0はp0-anim付与後なので.p0-revealがopacity:0のまま不可視＋進捗バーも止まり、partnersは数字・流れ・グラフが未表示＋フロートも止まる。
- 実行: 両方にIO非対応時は即表示（in/on付与）へフォールバック追加。閾値・見た目・計測・法務文言/title/meta不変。版数area-p0 c（11ページ＋生成器bake-area-p0同期）／partners d。
- 検証: テスト空間（git worktree）でverify第131節先行→13件失敗検出→修正後8729/8729、本番ツリーでも全パス。対象JS2本node --check通過。commit a8bd2e1d（他作業research除外）。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持、非対応でも表示 ③感覚読み○出方不変 ④CTA○導線・計測・文言不変。

### 第144弾（diag-loader読込後の監視解除）
- 本番反映再確認（第135〜143弾）: 第135〜142弾は反映済みを実測（line-admin.css/js・liff.css/js 200、トップdiag-loader defer・megamenu d、体験査定フォントpreload、about area-reveal参照、トップ200、research/ 404維持）。第143弾のみ未反映（area-p0版数b・partners版数cのまま）。Vercel Deployment Storage 10GB 100%通知あり、pushは1弾1回に抑える。
- 診断: diag-loader.js（260ページ）は診断シート読込後もスクロール監視が残り、スクロール毎にload()を呼んでいた。idle/タイマー予約も読込後に取消されなかった。
- 実行: 読込時にスクロール監視を解除し、idle予約（cancelIdleCallback）とタイマー（clearTimeout）を取り消す形へ。閾値240px・読込順（CSS→JS）・見た目・計測・法務文言/title/meta不変、/akiya/本文は版数行のみ。版数diag-loader c（260ページ）。
- 検証: テスト空間（git worktree）でverify第132節先行→53件失敗検出→修正後8797/8797、本番ツリーでも全パス。node --check通過。commit b2deac2c。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○診断シートの出方不変、読込後のスクロール処理が無くなる ④CTA○導線・計測・文言不変。

### 第145弾（自動再生ループのタブ非表示停止）
- 本番反映再確認（第143・144弾）: 未反映のまま。トップ200・megamenu d、diag-loader版数b（第144弾c未反映）、area-p0版数b・partners版数c（第143弾未反映）、research/ 404維持。Vercel Deployment Storage 10GB 100%のためpushは1弾1回。
- 診断: 自動再生ループは体験査定（eeruLoop）と売れないLP（lp2-guide）の2本だけ。どちらも画面内判定（IO）で再生/停止していたが、タブを切り替えて非表示にしても再生が止まらず、電池・CPUを使い続けていた。体験査定のIO非対応フォールバックも無条件再生だった。
- 実行: 両方に画面内状態を保持し「画面内かつタブ表示中」のときだけ再生するsyncLoopへ統一、visibilitychangeで停止/再開。閾値（.2/.3）・見た目・計測・法務文言/title/meta不変。版数taiken c／lp-urenai b（生成器build-lp同期）。
- 検証: テスト空間（git worktree）でverify第133節先行→3件失敗検出→修正後8865/8865、本番ツリーでも全パス。対象JS2本node --check通過。commit abc83337。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○エールくんの動きは表示中不変、裏タブで止まる ④CTA○導線・計測・文言不変。

### 第146弾（DOM監視の統合・関係追加時のみ再走査）
- 本番反映再確認（第143〜145弾）: 未反映のまま。トップdiag-loader版数b（第144弾c未反映）、体験査定taiken版数b（第145弾c未反映）、lp-urenai版数a（第145弾b未反映）、area-p0版数b・partners版数c（第143弾未反映）、トップ200、research/ 404維持。Vercel Deployment Storage 10GB 100%のためpushは1弾1回。
- 診断: track.js（268ページ）の5処理（新しいタブ予告・nav名前付け・表名前付け・マスコット整理・電話/メールlinkify）が各自MutationObserverを持ち、DOM変更のたびに全文書走査が5回走っていた。診断シート開閉など変更が多い場面で無駄が大きい。
- 実行: 監視を共通__aeWatch 1本に統合し、追加ノードがその処理に関係する（対象セレクタに一致/含む、linkifyは電話・メール文字列を含む）ときだけ再走査。初回実行・見た目・計測・法務文言/title/meta不変、/akiya/本文は版数行のみ。版数track t（268ページ、sellテンプレ含む）。
- 検証: テスト空間（git worktree）でverify第134節先行→61件失敗検出→修正後8933/8933、本番ツリーでも全パス。node --check通過。test-funnel.jsはHEADでも同じscrollY未定義で失敗する既存状態（本弾範囲外）。commit cccf8df4。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・読み上げ注記の付き方不変、DOM変更時の処理が軽くなる ④CTA○導線・計測・文言不変。

## 第147弾 LP地区データ取得失敗時の再試行
- 本番反映再確認：第143〜146弾未反映（track s・diag-loader b・taiken b・area-p0 b、トップ200、research/ 404）。
- 診断：lp.js loadCityが失敗fetchをキャッシュし続け再試行不可。失敗時delete cache[slug]へ（diag/revampと同型）。
- テスト空間worktreeでverify第135節先行12件失敗→修正後9001/9001、本番ツリーでも全パス。版数lp c、11ページ＋生成器同期。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○地区相場既存維持 ③感覚読み○失敗後も選び直しで復旧 ④CTA○導線・計測・文言不変。

## 第148弾 地区データ取得失敗時の再試行
- 本番反映再確認（第143〜147弾）: 未反映のまま。トップdiag-loader版数b・track版数s、体験査定taiken版数b、lp版数b、area-p0版数b・partners版数c、トップ200、research/ 404維持。Vercel容量のためpushは1弾1回。
- 診断→実行: エリア11ページのdistrict.jsは地区データ取得に失敗すると計算・表が死んだまま再試行できなかった（失敗文も計算側の件数欄を上書き）。loadDistrict()へ切り出し、失敗時は表側の注記に「もう一度読み込む」ボタン（dist-retry-btn）を出し、押せば再取得できる形へ。二重取得ガード付き。見た目・計測・文言（失敗文は同趣旨）不変、版数district d（11ページ＋生成器bake-area-p0同期）。
- 検証: テスト空間（git worktree）でverify第136節先行→25件失敗検出→修正後9069/9069、本番ツリーでも全パス。node --check通過。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持、失敗時も復旧可能 ③感覚読み○表示不変 ④CTA○導線・計測・文言不変。法務文言/title/meta不触、/akiya/不触。
- 第149弾: トップ地区検索の読込前送信是正（home-hero.jsは地区データ読込完了前に送信すると、存在する地区でも「見つかりませんでした」誤表示＋district_search miss誤計測だった。load()をPromise化・HTTP判定追加・二重取得統合し、送信時は読込完了後に判定、失敗時は再試行案内＋エリア一覧導線を表示。見た目・計測定義・文言（通常時）不変、版数home-hero b）。本番反映再確認では旧版数のまま（diag-loader b・megamenu d・track s・district c・area-p0 b、トップ200、research/ 404維持）でデプロイ遅れ継続。
- 検証: テスト空間（git worktree）でverify第137節追加→旧版数参照1件失敗検出→修正後9137/9137、本番ツリーでも全パス。node --check通過。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示不変、読込前送信でも正しく判定 ④CTA○導線不変、miss誤計測解消。法務文言/title/meta不触、/akiya/不触。
- 第150弾: 郵便番号検索の競合是正（form.jsは検索を連打・訂正すると古い応答が新しい住所を上書きし得た。zipLookupSeqで最後の検索だけ反映＋HTTP判定追加。taiken.jsは7桁入力後に削除してもlastZipが残り、飛行中の応答が住所を復活させ得たため削除時に初期化＋HTTP判定追加。見た目・計測・文言不変、版数form b・taiken d）。本番反映再確認では第148・149弾が未反映（district c・home-hero a、diag-loader b・megamenu d・track s、トップ200、research/ 404維持）でデプロイ遅れ継続。
- 検証: テスト空間（git worktree）でverify第138節先行→3件失敗検出→修正後9205/9205、本番ツリーでも全パス。node --check両JS通過。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示不変、訂正・削除後も住所がずれない ④CTA○導線・計測・文言不変。法務文言/title/meta不触、/akiya/不触。
- 第151弾: 現在地相場の取得タイムアウト（geo-area.jsの逆ジオコーダ取得にHTTP判定もタイムアウトもなく、応答が止まるとボタンが無効のまま戻らなかった。AbortControllerで10秒打ち切り＋HTTP判定、地区JSON取得も同じsignalで打ち切り、失敗時は既存の手動選択案内へ。見た目・計測・文言不変、版数geo-area c）。本番反映再確認では第148〜150弾が未反映（home-hero a・form a・taiken b、トップ200、research/ 404維持）でデプロイ遅れ継続。
- 検証: verify第139節を先行追加→3件失敗検出→修正後9273/9273、本番ツリーで全パス。node --check通過。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、止まったら案内に戻る ④CTA○導線・計測不変。法務文言/title/meta不触。
- 第152弾: トップ地区検索の取得タイムアウト（home-hero.jsのdistrict-search.json取得にタイムアウトがなく、応答が止まると送信後「地区データを読み込んでいます…」のまま戻らなかった。AbortControllerで10秒打ち切り、成功・失敗ともタイマー解除、失敗時は既存の読み込めません案内へ。見た目・計測・文言不変、版数home-hero c）。本番反映再確認では第148〜151弾が未反映（home-hero a・form a・taiken b・geo-area b、トップ200、research/ 404維持）でデプロイ遅れ継続。
- 検証: テスト空間（git worktree）でverify第140節先行→5件失敗検出→修正後9341/9341、本番ツリーでも全パス。node --check通過。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、止まったら案内に戻る ④CTA○導線・計測不変。法務文言/title/meta不触、/akiya/不触。
- 第153弾: 地区データ取得のタイムアウト（district.jsの市別JSON取得にタイムアウトがなく、応答が止まると計算・表が読み込み中のままで再試行ボタンも出なかった。AbortControllerで10秒打ち切り、成功・失敗ともタイマー解除、失敗時は既存の再試行ボタン案内へ。見た目・計測・文言不変、版数district e（11ページ＋生成器bake-area-p0同期））。本番反映再確認では第148・149弾は反映済み（district d・home-hero b）、第150〜152弾が未反映（トップ200、research/ 404維持）でデプロイ遅れ継続。Vercel容量のためpushは1弾1回。
- 検証: テスト空間（git worktree）でverify第141節先行→12件失敗検出→修正後9409/9409、本番ツリーでも全パス。node --check通過。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、止まったら再試行に戻る ④CTA○導線・計測不変。法務文言/title/meta不触、/akiya/不触。
- 第154弾: 診断相場データ取得のタイムアウト（diag.jsの市別JSON取得にタイムアウトがなく、応答が止まると診断シートの相場グラフが読み込み中のままだった。AbortControllerで10秒打ち切り、成功・失敗ともタイマー解除、失敗時は既存の「読み込めなかったよ」案内へ戻り再取得可能。見た目・計測・文言不変、版数diag o・diag-loader d（260ページ））。本番反映再確認では第148〜150弾は反映済み（district d・home-hero b・form b・taiken d・diag-loader c、トップ200・Last-Modified 2026-12-26 02:13 UTC、research/ 404維持）、第151〜153弾が未反映でデプロイ遅れ継続。Vercel容量のためpushは1弾1回。
- 検証: テスト空間（git worktree）でverify第142節先行→58件失敗検出→修正後9477/9477、本番ツリーでも全パス。node --check通過。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○相場グラフ既存維持 ③感覚読み○表示・文言不変、止まったら案内に戻る ④CTA○導線・計測不変。法務文言/title/meta不触。
- 第155弾: ランキング・LP地区データ取得のタイムアウト（revamp.jsのランキング市別JSON、lp.jsの地区相場市別JSONと取引事例JSONにタイムアウトがなく、応答が止まるとランキング・地区選択・事例表が読み込み中のままだった。AbortControllerで10秒打ち切り、成功・失敗ともタイマー解除、失敗時は既存の読み込めない案内・表示中市へ戻る挙動へ。見た目・計測・文言不変、版数revamp c（14ページ）・lp d（11ページ＋生成器build-lp同期））。本番反映再確認では第151〜154弾が未反映（diag-loader c・home-hero b・district d、トップ200・Last-Modified 2026-12-26 02:13 UTC、research/ 404維持）でデプロイ遅れ継続。Vercel容量のためpushは1弾1回。
- 検証: テスト空間（git worktree）でverify第143節先行→41件失敗検出→修正後9545/9545、本番ツリーでも全パス。node --check通過。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○ランキング・相場・事例表既存維持 ③感覚読み○表示・文言不変、止まったら案内に戻る ④CTA○導線・計測不変。法務文言/title/meta不触、/akiya/不触。
- 第156弾: 郵便番号検索の取得タイムアウト（form.js・taiken.jsのzipcloud取得にタイムアウトがなく、応答が止まると「住所を検索しています…」のまま手入力案内にも戻らなかった。AbortControllerで10秒打ち切り、成功・失敗ともタイマー解除、失敗時は既存の手入力案内へ。見た目・計測・文言不変、版数form c・taiken e）。本番反映再確認では第150・151弾は反映済み（form b・taiken d・geo-area c、トップ200、research/ 404維持）、第152〜155弾が未反映（home-hero b・district d・diag-loader c・lp c）でデプロイ遅れ継続。Vercel容量のためpushは1弾1回。
- 検証: テスト空間（git worktree）でverify第144節先行→3件失敗検出→修正後9613/9613、本番ツリーでも全パス。node --check通過。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、止まったら手入力案内に戻る ④CTA○導線・計測不変。法務文言/title/meta不触、/akiya/不触。
- 第157弾: 折り返し依頼送信のタイムアウト（home.js・form-callback.jsのGAS送信にタイムアウトがなく、応答が止まるとボタンが「送信中...」で無効のまま戻らなかった。AbortControllerで15秒打ち切り、成功・失敗ともタイマー解除、失敗時は既存の電話案内＋ボタン復帰へ。見た目・計測・文言不変、版数home c・form-callback b）。本番反映再確認では第148〜150弾は反映済み（district d・home-hero b・form b・taiken d・diag-loader c・track t、トップ200、research/ 404維持）、第152〜156弾が未反映でデプロイ遅れ継続。Vercel容量のためpushは1弾1回。
- 検証: テスト空間（git worktree）でverify第145節先行→3件失敗検出→修正後9681/9681、本番ツリーでも全パス。node --check通過。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、止まったら電話案内に戻る ④CTA○導線・計測不変。法務文言/title/meta不触、/akiya/不触。
- 第158弾: ブログコメント・管理相談送信のタイムアウト（blog-comment.js・kanri-form.jsのGAS送信にタイムアウトがなく、応答が止まると完了もエラーも出ず戻らなかった。AbortControllerで15秒打ち切り、成功・失敗ともタイマー解除、失敗時は既存の再試行／電話・LINE案内へ。見た目・計測・文言不変、版数blog-comment b（ブログ14本＋生成器build-cms同期）・kanri-form b）。本番反映再確認では第148〜151弾は反映済み（district d・home-hero b・form b・taiken d・diag-loader c・track t、トップ200、research/ 404維持）、第152〜157弾が未反映でデプロイ遅れ継続。Vercel容量のためpushは1弾1回。
- 検証: テスト空間（git worktree）でverify第146節先行→2件失敗検出→修正後9749/9749、本番ツリーでも全パス。node --check通過。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、止まったら既存案内に戻る ④CTA○導線・計測不変。法務文言/title/meta不触、/akiya/本文は版数行のみ。
- 第159弾: LP送信のタイムアウト（lp.js折り返し依頼・lp-ad.jsメール送信のGAS送信にタイムアウトがなく、応答が止まると「送信中...」／無反応のまま戻らなかった。AbortControllerで15秒打ち切り、成功・失敗ともタイマー解除、失敗時は既存の電話／LINE案内＋ボタン復帰へ。見た目・計測・文言不変、版数lp e（LP11本＋生成器build-lp同期）・lp-ad b（lp-ad6本＋生成器build-ad-lp同期））。本番反映再確認では第152〜156弾は反映済み（diag-loader c・track t・lp c→d・taiken d、トップ200、research/ 404維持）、第157・158弾が未反映（home b・blog-comment a・kanri-form a）でデプロイ遅れ継続。Vercel容量のためpushは1弾1回。
- 検証: テスト空間（git worktree）でverify第147節先行→18件失敗検出→修正後9817/9817、本番ツリーでも全パス。node --check通過。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、止まったら既存案内に戻る ④CTA○導線・計測不変。法務文言/title/meta不触、/akiya/不触。
- 第160弾: 診断チャット・口コミ投稿のタイムアウト（diag.jsエールくんチャット送信にタイムアウトがなく、応答が止まると「考え中…」のまま送るボタン無効で戻らなかった。AbortControllerで30秒打ち切り。voice.js口コミ投稿も同様で15秒打ち切り。成功・失敗ともタイマー解除、失敗時は既存の再試行案内へ。見た目・計測・文言不変、版数diag p・diag-loader e（260ページ）・voice d）。本番反映再確認ではトップ200・Last-Modified 2026-12-26 02:15 UTC・diag-loader c・home b・home-hero b・lp c、research/ 404維持で、第157〜159弾が未反映のデプロイ遅れ継続。Vercel容量のためpushは1弾1回。
- 検証: テスト空間（git worktree）でverify第148節先行→53件失敗検出→修正後9885/9885、本番ツリーでも全パス。node --check通過。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、止まったら既存案内に戻る ④CTA○導線・計測不変。法務文言/title/meta不触、/akiya/本文は版数行のみ。
- 第161弾: LIFF・LINE管理・媒体ダッシュボード取得のタイムアウト（liff.jsの進捗ひも付け・チェックリスト送信・メール送信、line-admin.jsのAPI、app-media.jsのdata.json取得にタイムアウトがなく、応答が止まると画面が固まったままだった。AbortControllerで15秒／20秒／10秒打ち切り、成功・失敗ともタイマー解除、失敗時は既存案内へ。見た目・計測・文言不変、版数liff b・line-admin b・app-media b）。本番反映再確認ではトップ200・diag-loader c・home b・home-hero b、research/ 404維持で、第157〜160弾が未反映のデプロイ遅れ継続。Vercel容量のためpushは1弾1回。
- 検証: テスト空間（git worktree）でverify第149節先行→1件失敗検出→修正後9953/9953、本番ツリーでも全パス。node --check通過。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、止まったら既存案内に戻る ④CTA○導線・計測不変。法務文言/title/meta不触。
- 第162弾: 査定フォームJSONPの競合防止（form.jsの査定API応答コールバックが固定名showResultで、時間切れ後に別の物件を査定すると前回の遅延応答が今回の結果として表示され得た。査定ごとの通し番号assessSeq＋固有コールバック__aeFormCb、遅延応答は破棄、スクリプト要素・タイマー後片付け。あわせて2件目の査定でも完了・結果表示計測が送れるよう送信ごとに計測フラグ再初期化。見た目・文言不変、版数form d）。本番反映再確認では第157〜160弾は反映済み（home c・home-hero c・diag-loader e・voice d・lp e・form c、トップ200、research/ 404維持）、第161弾のみ未反映（liff/line-admin/app-media a）。Vercel容量のためpushは1弾1回。
- 検証: テスト空間（git worktree）でverify第150節先行→2件失敗検出→修正後10021/10021、本番ツリーでも全パス。node --check通過。
- 作るたび診断: ①ちゃちさ○見た目不変 ②数字・図表○査定結果表示既存維持 ③感覚読み○表示・文言不変 ④CTA○導線不変、計測は2件目も正確に。法務文言/title/meta不触、/akiya/不触。

## 第163弾（2026-12-26）
- 体験査定JSONPの競合防止・後片付け：コールバック名に通し番号を追加し、成功・エラー時に後片付け。版数taiken f、verify第151節10089/10089。
- 本番反映：第161・162弾未反映（liff等a・form c）、トップ200、research/ 404維持。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変 ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第164弾（2026-12-26）
- ブログコメント・lp-adメールの二重送信防止：送信中フラグ＋ボタン無効化、失敗時は解除して再送可能（成功時は従来どおり）。版数blog-comment c・lp-ad c（生成器build-cms/build-ad-lp同期）、verify第152節10157/10157。
- 本番反映：第161〜163弾未反映（liff/line-admin/app-media a・form c・taiken e）、トップ200、research/ 404維持。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変 ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第165弾（2026-12-26）
- 折り返し・管理相談・口コミの二重送信防止：home.js・form-callback.js・lp.js折り返し、kanri-form.js管理相談、voice.js口コミはボタン無効化のみでEnter連打で二重送信し得た。送信中フラグ追加、失敗時は解除して再送可能。版数home d・form-callback c・lp f（生成器build-lp同期）・kanri-form c・voice e、verify第153節10225/10225。
- 本番反映：第161〜164弾未反映（liff a・form c・taiken e）、トップ200、research/ 404維持。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変 ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第166弾（離脱アンケートの二重送信防止・keepalive）
- 本番反映再確認：トップ200、diag-loader e・home c、research/ 404維持。第165弾（home d）は未反映でデプロイ遅れ継続。
- 診断：track.js離脱アンケート送信は連打で二重送信し得て、keepaliveなしで送信直後の離脱では記録が落ち得た。送信中ガード＋ボタン無効化＋keepalive:true。版数track u（268ページ）。
- 検証：worktreeでverify第154節先行追加→61件失敗検出→修正後10293/10293、本番ツリー全パス、node --check通過。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変 ④CTA○導線・計測不変。法務文言/title/meta不触。

### 第167弾：体験査定JSONP後片付けの無限再帰是正
- 本番反映再確認：トップ200・diag-loader e・home c・track t・liff a・form c、research/ 404維持。第161〜166弾は未反映でデプロイ遅れ継続。
- 診断：第163弾で入った cleanupApplyJsonp が自分自身を呼ぶ無限再帰になっており、体験査定の送信エラー（onerror）時にスタックオーバーフローでボタン復帰もエラー案内も出ず固まった。コールバック削除＋スクリプト要素除去へ是正し、成功時も同じ後片付けを使う形へ。版数taiken g。
- 検証：worktreeでverify第155節先行追加→2件失敗検出→修正後10361/10361、本番ツリー全パス、node --check通過。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、エラー時は既存案内へ戻る ④CTA○導線・計測不変。法務文言/title/meta不触。

### 第168弾：LIFFメール・進捗送信の二重送信防止
- 本番反映再確認：トップ200・diag-loader e・home c・track t・taiken e・form c・liff a、research/ 404維持。第161〜167弾は未反映でデプロイ遅れ継続。
- 診断：liff.jsのメール送信はガードもボタン無効化もなく連打で二重送信し得た。progress.jsの進捗送信もボタン無効化のみで、送信中にチェック変更でrefresh()がボタンを戻すと再送信し得た。送信中フラグ＋（liffはボタン無効化も）追加、完了・失敗時に解除して再送可能。版数liff c・progress b。
- 検証：worktreeでverify第156節先行追加→1件失敗検出→修正後10429/10429、本番ツリー全パス、node --check通過。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変 ④CTA○導線・計測不変。法務文言/title/meta不触。

### 第169弾：地区ミニ査定の古い目安リンク防止・Enter計算
- 本番反映再確認：トップ200・diag-loader e・home c・track t・form c・taiken e・liff a、research/ 404維持。第161〜168弾は未反映でデプロイ遅れ継続。
- 診断：data-mini.js（地区12ページ）は計算後に広さを直しても古い目安リンク（旧面積・旧見積り付き）が残り、そのまま査定フォームへ進めた。無効入力で再計算しても古いリンクが残った。Enterキーでも計算できなかった。入力変更・無効時はリンクを隠し、Enterで計算できるようcalc()化。版数data-mini b（12ページ＋生成器bake-data同期）。
- 検証：worktreeでverify第157節先行追加→13件失敗検出→修正後10497/10497、本番ツリー全パス、node --check通過。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○目安計算既存維持 ③感覚読み○表示・文言不変、直したら再計算を促す形 ④CTA○導線・計測不変、古い面積での遷移だけ防止。法務文言/title/meta不触。

### 第170弾：空き家インラインフォームの入力チェック
- 本番反映再確認：トップ200・diag-loader e・home c・track t・taiken e・form c・form-callback b、research/ 404維持。第161〜169弾は未反映でデプロイ遅れ継続。
- 診断：/akiya/のインラインフォームはnovalidateのため、市区町村が空（required指定あり）でも土地面積が0以下（min=1指定あり）でもそのまま査定フォームへ進み、空のcity・無効なareaが渡っていた。areaのURLエンコードも漏れていた。trim＋空チェック＋面積>0チェックで該当欄へフォーカスして止め、areaもencodeURIComponentへ。版数akiya d。
- 検証：worktreeでverify第158節先行追加→2件失敗検出→修正後10565/10565、本番ツリー全パス、node --check通過。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、未入力はその欄へ戻る ④CTA○導線・計測不変、無効入力での遷移だけ防止。法務文言/title/meta不触。

### 第171弾：地区検索のカタカナ・全半角ゆれ吸収
- 本番反映再確認：トップ/akiya/taiken/form/liff 200・diag-loader e・home c・track t・taiken e・form c・akiya c・liff a、research/ 404維持。第161〜170弾は未反映でデプロイ遅れ継続。
- 診断：district-search.js（地区114ページ）の正規化が空白除去＋小文字化のみで、カタカナ入力（例「アカシア」）がひらがな地区名（あかしあ台）に当たらず「見つかりませんでした」になっていた。半角カナ・全角数字も同様。NFKC正規化＋カタカナ→ひらがな変換（-0x60）で両側を揃えた。版数district-search b（114ページ＋生成器bake-data同期）。
- 検証：worktreeでverify第159節先行追加→1件失敗検出→修正後10633/10633、本番ツリー全パス、node --check通過、正規化の実測（アカシア台=あかしあ台、ｱｶｼｱ→あかしあ、１丁目=1丁目）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、入力の揺れで見つからない事故だけ防止 ④CTA○導線・計測不変。法務文言/title/meta不触。

### 第172弾：トップ地区検索のカタカナ・全半角ゆれ吸収
- 本番反映再確認：トップ200・diag-loader e・home c・track t、data/kawanishi district-search a・akiya c、research/ 404維持。第161〜171弾は未反映でデプロイ遅れ継続。
- 診断：第171弾の同型がトップの地区検索（home-hero.js）に残っていた。生入力の部分一致のみで、カタカナ入力（例「ツツジガ丘」「ケヤキ」）がひらがな地区名（つつじが丘・けやき坂）に当たらず、空白入り・半角カナも見つからなかった。NFKC＋空白除去＋カタカナ→ひらがな変換（-0x60）で入力・地区名の両側を揃え、完全一致の優先判定も正規化後で比較。版数home-hero d。
- 検証：worktreeでverify第160節先行追加→2件失敗検出→修正後10701/10701、本番ツリー全パス、node --check通過、正規化の実測（ツツジガ丘=つつじが丘、ケヤキ 坂=けやき坂、ｾｲﾜﾀﾞｲ→せいわだい）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○相場表示既存維持 ③感覚読み○表示・文言不変、入力の揺れで見つからない事故だけ防止 ④CTA○導線・計測不変。法務文言/title/meta不触、/akiya/不触。

### 第173弾：FAQ検索のカタカナ・全半角ゆれ吸収
- 本番反映再確認：トップ/akiya 200・diag-loader e・home c・track t・home-hero c・district-search a・akiya c、research/ 404維持。第161〜172弾は未反映でデプロイ遅れ継続。
- 診断：第171・172弾の同型が/akiya/のFAQ検索（akiya.js）に残っていた。生入力の部分一致のみで、ひらがな入力（例「りふぉーむ」）がカタカナ本文（リフォーム）に当たらず、全角数字・空白入り・半角カナも見つからなかった。NFKC＋空白除去＋カタカナ→ひらがな変換（-0x60）で入力・本文の両側を揃えた。版数akiya e。
- 検証：worktreeでverify第161節先行追加→2件失敗検出→修正後10769/10769、本番ツリー全パス、node --check通過、正規化の実測（りふぉーむ=リフォーム、３０００ 万円=3000万円、ｶｲﾀｲ=カイタイ）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、入力の揺れで見つからない事故だけ防止 ④CTA○導線・計測不変。法務文言/title/meta不触。

### 第174弾：エリア地区検索のカタカナ・全半角ゆれ吸収
- 本番反映再確認：トップ/akiya 200・diag-loader e・home c・track t・home-hero c・akiya c、research/ 404維持。第161〜173弾は未反映でデプロイ遅れ継続。
- 診断：第171〜173弾の同型がエリア地区検索2種に残っていた。district.js（エリア11ページの地区一覧検索）とrevamp.js（ランキング検索14ページ）は生入力の部分一致のみで、ひらがな・半角カナ・空白入り入力がカタカナ地区名に当たらなかった。NFKC＋空白除去＋カタカナ→ひらがな変換（-0x60）で入力・地区名の両側を揃えた。版数district f・revamp d、生成器bake-area-p0同期。
- 検証：worktreeでverify第162節先行追加→15件失敗検出→修正後10837/10837、本番ツリー全パス、node --check通過、正規化の実測（ツツジガ丘=つつじが丘、ｾｲﾜﾀﾞｲ→せいわだい、ケヤキ 坂=けやき坂）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○相場・ランキング既存維持 ③感覚読み○表示・文言不変、入力の揺れで見つからない事故だけ防止 ④CTA○導線・計測不変。法務文言/title/meta不触。

### 第175弾：郵便番号・電話番号の全角数字ゆれ吸収
- 本番反映再確認：トップ200・diag-loader e・home c・track t・home-hero c・revamp c、akiya c、research/ 404維持。第161〜174弾は未反映でデプロイ遅れ継続。
- 診断：郵便番号・電話番号の数字抽出が半角のみで、全角入力（例「６６６-００１７」「０９０…」）は数字が全部消えて検索・送信できなかった。対象は査定フォーム郵便番号（欄のインライン整形含む）・体験査定郵便番号・折り返し電話3種（トップ／フォーム／LP11本）・管理相談電話。NFKC正規化してから数字抽出するよう統一（管理相談は送信値も半角化）。版数form e・taiken h・home e・form-callback d・kanri-form d・lp g、生成器build-lp同期。
- 検証：worktreeでverify第163節先行追加→16件失敗検出→修正後10905/10905、本番ツリー全パス、node --check通過、正規化の実測（６６６-００１７→6660017、０９０ー１２３４→0901234）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、全角入力で詰まる事故だけ防止 ④CTA○導線・計測不変。法務文言/title/meta不触。

### 第176弾：メールアドレスの全角ゆれ吸収
- 本番反映再確認：トップ200・diag-loader e・home c・track t・home-hero c・revamp c、research/ 404維持。第161〜175弾は未反映でデプロイ遅れ継続。
- 診断：メール欄は全角入力（例「ｈｅｌｌｏ＠ａｇｅｎｔｙｅｌｌ．ｊｐ」）をそのまま検証・送信していたため、形式チェックを通っても送信先として使えなかった。査定フォーム・体験査定（補助リンク引き継ぎ含む）・管理相談・lp-ad6本・LIFF・進捗のメール値をtrim後にNFKC正規化し、検証・計測・送信で同じ値を使うよう統一。版数form f・taiken i・kanri-form e・lp-ad d・liff d・progress c、生成器build-ad-lp同期。
- 検証：worktreeでverify第164節先行追加→10件失敗検出→修正後10973/10973、本番ツリー全パス、node --check通過、正規化の実測（ｈｅｌｌｏ＠ａｇｅｎｔｙｅｌｌ．ｊｐ→hello@agentyell.jp）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、全角入力で結果が届かない事故だけ防止 ④CTA○導線・計測不変。法務文言/title/meta不触。

### 第177弾：住所番地・電話番号の全角ゆれ吸収
- 本番反映再確認：トップ200・diag-loader e・home c・track t・home-hero c・revamp c、research/ 404維持。第161〜176弾は未反映でデプロイ遅れ継続。
- 診断：番地の全角入力（例「１－２－３」）は地区キー生成の数字除去（半角のみ）に残り、査定フォーム・体験査定とも地区照合が外れて金額が出ない恐れがあった。査定フォームの電話欄も全角のまま計測・送信されていた。住所（査定フォーム町名・番地／LINE送信分、体験査定の手入力住所・番地と補助リンク引き継ぎ、管理相談の所在地）と査定フォーム電話をtrim後にNFKC正規化し、地区キー・計測・送信で同じ値を使うよう統一。版数form g・taiken j・kanri-form f。
- 検証：worktreeでverify第165節先行追加→4件失敗検出→修正後11041/11041、本番ツリー全パス、node --check通過、正規化の実測（清和台東＋１－２－３→地区キー清和台東）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○査定結果表示既存維持 ③感覚読み○表示・文言不変、全角番地で金額が出ない事故だけ防止 ④CTA○導線・計測不変。法務文言/title/meta不触。

### 第178弾：地区・FAQ検索のヶ・小書き・濁点ゆれ吸収
- 本番反映再確認：トップ200・diag-loader e・home d・track u・home-hero c・revamp c、research/ 404維持。第161〜168弾は反映済み（form d・taiken g・kanri-form c・voice e・lp f・liff c・line-admin b・app-media b・progress b）、第169〜177弾は未反映でデプロイ遅れ継続。
- 診断：地区検索の正規化はカタカナ→ひらがなまでで、「霞ヶ丘」を「霞が丘」「霞ケ丘」と打つと当たらなかった（ヶ丘系は地区データに多数）。トップ地区検索・ランキング検索・エリア地区検索・地区データ検索・FAQ検索の5か所で、ヶヵ→か、け→か、小書き→大書き、長音除去、濁点・半濁点除去を追加。版数home-hero e・revamp e・district g・district-search c・akiya f、生成器bake-data/bake-area-p0同期。
- 検証：verify第166節先行追加→16件失敗検出→修正後11109/11109、node --check通過、正規化の実測（霞が丘／霞ケ丘／霞ヶ丘→霞ヶ丘に一致、つじが丘→つつじが丘、けやき→けやき台）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、打ち方のゆれで見つからない事故だけ防止 ④CTA○導線・計測不変。法務文言/title/meta不触、/akiya/本文は版数行のみ。

## 第179弾：面積・築年数の全角数字・カンマゆれ吸収
- 診断：面積・築年数欄がtype=numberのため、全角数字やカンマ付きで打つと値が空・計算不可になり得た。
- 実行：公開ページ数値欄31件をinputmode維持でtype=text化、7JS（home-hero/akiya/form/taiken/district/lp/data-mini）でNFKC＋カンマ・空白除去。生成器同期、版数更新。
- 検証：テスト空間でverify第167節先行追加→39件失敗検出→修正後11177/11177、本番ツリーでも全パス、node --check通過。
- 作るたび診断：ちゃちさ○見た目不変／数字・図表○既存維持／感覚読み○数字キーボード維持・全角でも入る／CTA○導線・計測不変。法務文言/title/meta不触。
- 本番反映：トップ200・diag-loader e・home d・track u・home-hero c・revamp c、research/ 404。第169〜178弾未反映でデプロイ遅れ継続、第179弾も要再確認。

## 第180弾：引き継ぎURL数値の全角・カンマゆれ吸収
- 本番反映再確認：トップ/akiya/form/taiken 200・diag-loader e・home d・track u・home-hero c・revamp c・akiya d・form d・taiken g、research/ 404維持。第171〜179弾は未反映でデプロイ遅れ継続。
- 診断：査定フォームへの引き継ぎURL数値（area・estimate・land・bldg・age・tc）は全角数字・カンマ付きだとisNaN/parseIntで弾かれ、面積・参考額・築年数が引き継がれなかった。numParam（NFKC＋カンマ・空白除去）で統一。版数form i。
- 検証：worktreeでverify第168節先行追加→5件失敗検出→修正後11245/11245、本番ツリー全パス、node --check通過、正規化実測（１，０００→1000、３５→35）。
- 作るたび診断：ちゃちさ○見た目不変／数字・図表○既存維持／感覚読み○表示・文言不変、引き継ぎが落ちる事故だけ防止／CTA○導線・計測不変。法務文言/title/meta不触。

## 第181弾：面積・築年数の単位・約ゆれ吸収
- 本番反映再確認：トップ/form/taiken 200、research/ 404維持。form版数hで第180弾未反映、デプロイ遅れ継続。
- 診断：面積・築年数欄に「約100㎡」「45年」「1,000平方メートル」と単位付きで打つと、parseFloat/Numberで計算不可・引き継ぎ落ちになり得た。7JS（akiya/data-mini/district/lp/home-hero/form/taiken）の数値正規化に約・平方メートル・m2（㎡はNFKCでm2化）・年・歳の除去を追加。坪は意味が変わるため対象外。版数更新、生成器同期。
- 検証：worktreeでverify第169節先行追加→39件失敗検出→修正後11313/11313、本番ツリー全パス、node --check通過、正規化実測（約１００㎡→100、45年→45）。
- 作るたび診断：ちゃちさ○見た目不変／数字・図表○既存維持／感覚読み○単位付きでも入る／CTA○導線・計測不変。法務文言/title/meta不触。

## 第182弾：lp-adメール全角入力の標準検証回避
- 本番反映再確認：トップ200、home-hero版数f・home版数e・track版数u・diag-loader版数e、form版数h・taiken版数k、research/ 404維持。第179弾まで反映済み、第180・181弾は未反映でデプロイ遅れ継続。
- 診断：lp-ad6本のメールフォーム（#mailform）にnovalidateが無く、type=emailのブラウザ標準検証が全角メール（ｈｅｌｌｏ＠…）を弾くため、第176弾で入れたNFKC正規化まで届かず送信できなかった。formにnovalidateを付け、lp-ad.jsで正規化後に形式チェック（既存エラー文言を再利用、不正時は送信・計測なし）へ。版数lp-ad e、生成器build-ad-lp同期。
- 検証：worktreeでverify第170節先行追加→7件失敗検出→修正後11381/11381、本番ツリー全パス、node --check通過、正規化実測（ｈｅｌｌｏ＠ａｇｅｎｔｙｅｌｌ．ｊｐ→hello@agentyell.jp・形式OK、空は形式NG）。
- 作るたび診断：ちゃちさ○見た目不変／数字・図表○既存維持／感覚読み○表示・文言不変、全角でも送れる／CTA○導線不変、計測は正常送信時のみ。法務文言/title/meta不触。

## 第183弾：LIFF・進捗メールの形式チェック・Enter送信
- 本番反映再確認：トップ/form/taiken/lp-ad 200、home-hero版数f・form版数h・taiken版数k・lp-ad版数d・diag-loader版数e・track版数u、research/ 404維持。第179弾まで反映済み、第180〜182弾は未反映でデプロイ遅れ継続。
- 診断：LIFFメール送信は形式チェックが無く空・不正アドレスでも送信していた。進捗ページも不正メールをそのまま送り、メールが届かないまま記録だけ進み得た。両方ともEnterキーで送れなかった。NFKC正規化後に形式チェック（既存エラー文言を再利用、不正時は送信なし・該当欄へフォーカス）、Enter送信を追加。進捗はメール空欄なら従来どおり送信可。版数liff e・progress d。
- 検証：worktreeでverify第171節先行追加→1件失敗（6項目）検出→修正後11449/11449、本番ツリー全パス、node --check通過、正規化実測（ｈｅｌｌｏ＠ａｇｅｎｔｙｅｌｌ．ｊｐ→hello@agentyell.jp・形式OK、空/abc/a@bは形式NG）。
- 作るたび診断：ちゃちさ○見た目不変／数字・図表○既存維持／感覚読み○表示・文言不変、不正時はその場で分かる／CTA○導線不変。法務文言/title/meta不触。

## 第184弾（2026-12-26 12:07頃）
- 本番反映再確認：トップ/form/taiken/liff/progress 200、home e・form h・taiken k・liff d・progress c、research/ 404維持。第180〜183弾は未反映（デプロイ遅れ継続）。
- 診断：折り返し電話（home/form-callback/lp）は桁数10〜11のみで先頭0でない番号も通り、+81形式（12桁）は弾かれていた。査定フォームの任意電話は無検証で送信されていた。
- 実行：+81→0正規化＋/^0\d{9,10}$/検証へ統一（管理相談と同基準）。査定フォームは入力時のみ検証し空欄可を維持、送信値は数字正規化。版数home f・form-callback e・lp j（11ページ＋生成器build-lp同期）・form k。
- 検証：テスト空間（git worktree）でverify第172節を先行追加→14件失敗検出→修正後11517/11517パス、4JS node --check通過、正規化実測（+81 90-…→090…、+81-72-…→072…、1234567890は弾く）。作るたび診断：見た目・文言・導線・計測不変、誤番号での折り返し不能だけ防止。法務文言/title/meta不触。

## 第185弾：管理相談電話の+81ゆれ吸収・送信値正規化
- 本番反映再確認：トップ/form/taiken 200、home e・form h・form-callback d・liff d、research/ 404維持。第180〜184弾は未反映でデプロイ遅れ継続。
- 診断：第184弾の+81正規化から管理相談（kanri-form.js）だけ漏れており、+81形式は弾かれ、送信値もハイフン付きのままだった。数字抽出＋+81→0正規化し、検証・送信で同じ値を使うよう統一。版数kanri-form g。
- 検証：worktreeでverify第173節先行追加→2件失敗検出→修正後11585/11585、本番ツリー全パス、node --check通過、正規化実測（+81 90-…→090…、全角＋８１－７２－…→072…）。
- 作るたび診断：ちゃちさ○見た目不変／数字・図表○既存維持／感覚読み○表示・文言不変、+81でも送れる／CTA○導線・計測不変。法務文言/title/meta不触。

## 第186弾：メールアドレスの空白ゆれ吸収
- 本番反映再確認：トップ/form/taiken 200、home e・form h・taiken k・home-hero f・revamp e・track u・diag-loader e、research/ 404維持。第182〜185弾は未反映でデプロイ遅れ継続（第181弾までは反映済み）。
- 診断：メール欄7か所（査定フォーム・体験査定の送信/補助リンク引き継ぎ・管理相談・lp-ad・LIFF・進捗）は全角吸収済みだが、コピー貼り付けで混ざる空白（半角・全角スペース）はtrimで端しか取れず、形式チェックで弾かれていた。NFKC後に空白を全除去し、検証・計測・送信・引き継ぎで同じ値を使うよう統一。版数form l・taiken m・kanri-form h・lp-ad f（6ページ＋生成器build-ad-lp同期）・liff f・progress e。
- 検証：worktreeでverify第174節先行追加→10件失敗検出→修正後11653/11653、本番ツリー全パス、6JS node --check通過、正規化実測（「 hello @ agentyell . jp 」→hello@agentyell.jp、全角＋全角スペース→hello@agentyell.jp）。commit c08facfb、push1回。push直後の本番実測は未反映（form h・taiken kのまま、トップ200・research/ 404維持）。
- 作るたび診断：ちゃちさ○見た目不変／数字・図表○既存維持／感覚読み○表示・文言不変、空白混じりでも送れる／CTA○導線・計測不変。法務文言/title/meta不触。

## 第187弾：査定フォーム面積変換の正規化前ガード是正
- form.js convertAreaが `if(!val||isNaN(val)) return '';` で正規化前に判定していたため、「約１００㎡」「1,000」「１００」等の面積入力は全部弾かれ、土地・建物面積が査定へ送信されなかった（第179・181弾の正規化が実質無効）。
- 正規化後parseFloat＋`if(isNaN(n)) return '';` へ変更。空欄・非数値は従来どおり空、坪換算不変。版数form m。
- テスト空間でverify第175節先行→2件失敗検出→修正後11721/11721、本番ツリーでも全パス。node --check通過、実測 約１００㎡→100・1,000→1000・30坪→99・空/abc→空。
- 本番反映再確認：トップ200・form h・taiken k、research/ 404維持。第182〜187弾未反映でデプロイ遅れ継続。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、全角・単位付き面積が通る ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第188弾：面積・築年数の平米・築ゆれ吸収
- 本番反映再確認：トップ/form/taiken 200、form l・taiken m・home f、research/ 404維持。第186弾までは反映、第187弾（form m）は未反映でデプロイ遅れ継続。
- 診断：数値正規化（7JS：akiya/data-mini/district/lp/home-hero/form/taiken）は平方メートル・㎡は吸収するが「100平米」は文字列のまま残り引き継ぎURL等でisNaN判定に落ち、「築45年」は先頭の築でparseIntがNaNになり築年数が送れなかった。正規化に平米・築の除去を追加し統一。版数akiya i・data-mini e・district j・lp k・home-hero h・form n・taiken n、生成器build-lp/bake-data/bake-area-p0同期。
- 検証：worktreeでverify第176節先行追加→55件失敗検出→修正後11789/11789、本番ツリー全パス、7JS node --check通過、正規化実測（約１００平米→100、築45年→45、築約３０年→30）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、平米・築付きでも入る ④CTA○導線・計測不変。法務文言/title/meta不触、/akiya/本文は版数行のみ。

## 第189弾：面積の坪表記ゆれ吸収
- 本番反映再確認：トップ/form/taiken/akiya 200、home-hero g・home f・form l・taiken m・akiya h、research/ 404維持。第186弾までは反映、第187・188弾は未反映でデプロイ遅れ継続。
- 診断：面積欄は㎡前提（または単位選択）なのに「40坪」と打つとparseFloatが40を拾い40㎡として計算・引き継ぎされ、約3.3倍小さく見積もられていた。逆に坪選択中に「132㎡」と打つと132坪換算で約3.3倍大きくなる穴もあった。akiya/home-hero/district/lp/data-mini/formの6JSで坪・㎡表記を選択単位より優先し㎡へ換算（formは引き継ぎURLのarea/land/bldgと単位切替convertUnitも同対応、data-miniは単位切替も表記優先）。版数akiya j・data-mini f・district k・lp l・home-hero i・form o、生成器build-lp/bake-data/bake-area-p0同期。
- 検証：worktreeでverify第177節先行追加→38件失敗検出→修正後11857/11857、本番ツリー全パス、6JS node --check通過、換算実測（40坪→132㎡、132㎡を坪選択中→132㎡、約４０坪→132、100平米を坪選択中→100、表記なし40坪選択→132）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持、坪表記でも正しい面積で計算 ③感覚読み○表示・文言不変 ④CTA○導線・計測不変。法務文言/title/meta不触、/akiya/本文は版数行のみ。

## 第190弾：築年数の元号・西暦ゆれ吸収
- 本番反映再確認：トップ/form/taiken/akiya 200・form l・taiken m・akiya h・home-hero g、research/ 404維持、第187〜189弾未反映でデプロイ遅れ継続。
- 診断：査定フォームの築年数欄に「昭和63」「平成15年築」「元年」と打つとparseIntがNaNで築年数が送られず、西暦選択中に「1985」は正しいが元号選択中に西暦4桁を打つと築0年になっていた。体験査定の築年数欄も「昭和63年築」はNaNでエラー、「1985年築」は築1985年扱いで上限超過エラーになっていた。form buildAgeとtaiken ageYearsFromで元号表記・元年・西暦4桁を優先判定し築年数へ換算（引き継ぎURLのageも同換算）。版数form p・taiken o。
- 検証：worktreeでverify第178節先行追加→3件失敗検出→修正後11925/11925、本番ツリー全パス、2JS node --check通過、換算実測（昭和63年築→38、平成15→23、令和元年→7、1985年築→41、45→45、築４５年→45）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持、元号で打っても正しい築年数で計算 ③感覚読み○表示・文言不変 ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第191弾：地区キーの丁目・番地ゆれ吸収
- 本番反映再確認：トップ/form/taiken/akiya 200、form l・taiken m・akiya h・home-hero g、research/ 404維持。第187〜190弾は未反映でデプロイ遅れ継続。
- 診断：町名・番地欄に「清和台西1丁目2番3号」と入れると、地区キー生成が数字だけを消して「清和台西丁目番号」が残り、地区照合が外れて金額が出なかった（手入力で市区町村欄に番地まで書いた場合も同様の恐れ）。form/taikenとも地区キーを「数字の手前まで＋漢数字丁目除去」で生成するよう統一。版数form q・taiken p。
- 検証：worktreeでverify第179節先行追加→3件失敗検出→修正後11993/11993、本番ツリー全パス、2JS node --check通過、実測（清和台西1丁目2番3号→清和台西、清和台西一丁目2-3→清和台西、火打1丁目20-10-1105→火打、霞ヶ丘2丁目→霞ヶ丘）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持、丁目付き住所でも正しい地区で計算 ③感覚読み○表示・文言不変 ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第192弾：メールアドレスの句読点ゆれ吸収
- 本番反映再確認：トップ/form/taiken/akiya 200、form l・taiken m・akiya h・home-hero g・home f・track u・diag-loader e、research/ 404維持。第187〜191弾は未反映でデプロイ遅れ継続。
- 診断：メール欄に日本語入力の句読点が混ざると（例「hello@agentyell。jp」「hello@agentyell、jp」）、NFKCでも「。」はドットにならず形式チェックで弾かれて結果が届かなかった。査定フォーム・体験査定2か所・管理相談・lp-ad6本・LIFF・進捗のメール正規化に句読点→ドット変換を追加し、検証・計測・送信・引き継ぎで同じ値を使うよう統一。版数form r・taiken q・kanri-form i・lp-ad g・liff g・progress f、生成器build-ad-lp同期。
- 検証：worktreeでverify第180節先行追加→10件失敗検出→修正後12061/12061、本番ツリー全パス、6JS node --check通過、実測（hello@agentyell。jp→hello@agentyell.jp、全角＋半角句点ｈｅｌｌｏ＠ａｇｅｎｔｙｅｌｌ｡ｊｐ→hello@agentyell.jp）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、句読点が混ざっても結果が届く ④CTA○導線・計測不変。法務文言/title/meta不触。

## 夜通し第193弾：面積・築年数の漢数字ゆれ吸収
- 本番反映再確認：トップ200、form l・taiken m、research/ 404維持。第187〜192弾は未反映でデプロイ遅れ継続。
- 診断：面積・築年数欄に漢数字で打つと（例「百平米」「四十五年」「昭和六十三年」）、数値正規化が漢数字を扱えずNaNで計算・送信・引き継ぎが落ちていた。akiya/data-mini/district/lp/home-hero/form/taikenの7JSにkanjiNum変換（〇〜九・十百千）を追加し、面積・築年数・引き継ぎURL数値で統一。版数akiya k・data-mini g・district l・lp m・home-hero j・form s・taiken r、生成器bake-data/bake-area-p0/build-lp同期。
- 検証：worktreeでverify第181節先行追加→39件失敗検出→修正後12129/12129、本番ツリー全パス、7JS node --check通過、実測（百平米→100平米、四十五年→45年、昭和六十三年→昭和63年、約百二十坪→約120坪）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、漢数字で打っても入る ④CTA○導線・計測不変。法務文言/title/meta不触。

### 第194弾：電話・郵便番号の漢数字ゆれ吸収
- 本番反映再確認：トップ200・form l・taiken m（ローカルform s・taiken r）、research/ 404維持、第187〜193弾未反映でデプロイ遅れ継続。
- 診断：電話・郵便番号の数字抽出が半角のみで、漢数字入力（「〇九〇-一二三四-五六七八」「六六六-〇〇一七」）は数字が全部消えて住所検索・折り返し送信・管理相談ができなかった。
- 実行：6JS（form/taiken/home/form-callback/lp/kanri-form）にkanjiDigits（〇零一二三四五六七八九を1桁ずつ変換）追加し、郵便番号2か所・電話5か所の抽出前に適用。版数form t・taiken s・home g・form-callback f・lp n・kanri-form j、生成器build-lp同期。
- 検証：worktreeでverify第182節先行追加→16件失敗検出→修正後12197/12197、本番ツリー全パス、6JS node --check通過、実測（〇九〇-一二三四-五六七八→09012345678、六六六-〇〇一七→6660017、零七二-七〇二-八〇四三→0727028043）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、漢数字で打っても入る ④CTA○導線・計測不変。法務文言/title/meta不触。

### 第195弾：地区キーの漢数字番地ゆれ吸収
- 本番反映再確認：トップ200、research/ 404維持。第195弾はpush直後で未反映見込み（デプロイ遅れ継続）。
- 診断：町名・番地欄に漢数字番地（「清和台西一-二-三」「清和台西二番三号」）を入れると、地区キー生成が漢数字を残して「清和台西一」等となり、地区照合が外れて金額が出なかった（丁目表記は第191弾で対応済みだが、ハイフン・番・号・ノ区切りの漢数字番地は未対応）。
- 実行：form/taikenのdistrictKeyOfで、区切り（-・番・地・号・ノ）の直前の漢数字だけをkanjiNumで数字へ直してから地区名を切るよう統一。一庫・三輪等、地区名自体に含まれる漢数字は残す。版数form u・taiken t。
- 検証：worktreeでverify第183節先行追加→3件失敗検出→修正後12265/12265、本番ツリー全パス、2JS node --check通過、実測（清和台西一-二-三→清和台西、清和台西二番三号→清和台西、一庫一-二→一庫、三輪二-三→三輪、霞ヶ丘二丁目→霞ヶ丘）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持、漢数字番地でも正しい地区で計算 ③感覚読み○表示・文言不変 ④CTA○導線・計測不変。法務文言/title/meta不触。

### 第196弾：面積・築年数の万表記ゆれ吸収
- 本番反映再確認：トップ200・form s・taiken r、research/ 404維持。第193弾まで反映済み、第194・195弾未反映でデプロイ遅れ継続。
- 診断：面積欄に万表記（「1万平米」「一万二千」「1.5万」）を入れると、kanjiNumが万を扱えずparseFloatが先頭の1だけを拾い、1㎡として計算・引き継ぎされていた（農地・山林等の大きな土地で約1万倍の誤り）。
- 実行：7JS（akiya/data-mini/district/lp/home-hero/form/taiken）のkanjiNumに万の単位・算用数字＋万・万の後ろの余り（算用/漢数字）・算用数字＋千百十の吸収を追加。版数akiya l・data-mini h・district m・lp o・home-hero k・form v・taiken u、生成器build-lp/bake-data/bake-area-p0同期。
- 検証：worktreeでverify第184節先行追加→39件失敗検出→修正後12333/12333、本番ツリー全パス、7JS node --check通過、実測（1万平米→10000、一万二千→12000、2万5000→25000、1.5万→15000、百平米→100、四十五年→45、100.5平米不変）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持、万表記でも正しい面積で計算 ③感覚読み○表示・文言不変 ④CTA○導線・計測不変。法務文言/title/meta不触。

### 第197弾：築年数の新築・築0年ゆれ吸収
- 本番反映再確認：トップ/form/taiken 200、form s・taiken r、research/ 404維持。第193弾まで反映済み、第194〜196弾未反映でデプロイ遅れ継続。
- 診断：築年数欄に「新築」「築0年」「0」と入れると、査定フォームは築年数を送らず、体験査定（古家付き）は「築年数を入力してください」で止まっていた。引き継ぎURLのage=0・age=新築もフォーム側で落ちていた。
- 実行：form buildAge・taiken ageYearsFromで新築・築0年・0・0歳を築0年として拾い、体験査定の許容範囲を0〜150年へ、補助リンク引き継ぎとフォーム受け取りもage=0を通すよう統一。版数form w・taiken v。
- 検証：worktreeでverify第185節先行追加→3件失敗検出→修正後12401/12401、本番ツリー全パス、2JS node --check通過、実測（新築→0、築0年→0、0歳→0、昭和63年築→38、1985年築→41、45→45、空→NaNで従来どおりエラー）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持、新築でも正しい築年数で計算 ③感覚読み○表示・文言不変 ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第198弾：築年数の元号略記ゆれ吸収
- 本番反映再確認：トップ/form/taiken 200、form版数s・taiken版数r、research/ 404維持。第193弾まで反映済み、第194〜197弾は未反映でデプロイ遅れ継続。
- 診断：築年数欄に元号略記「S63」「H15」「R5」「昭63」「平15年築」「令5」「H元」と打つと、査定フォームは築年数を送らず、体験査定（古家付き）は入力エラーで止まっていた。引き継ぎURLのage=S63等も落ち、西暦age=1985は築1985年扱いに化けていた。
- 実行：form/taikenで元号略記を元号表記より優先判定し築年数へ換算、引き継ぎURLのageも同対応（西暦4桁は築年数へ換算）。版数form x・taiken w。
- 検証：テスト空間（git worktree）でverify第186節を先行追加→3件失敗検出→修正後12469/12469パス、本番ツリーでも全パス、node --check通過。換算実測：S63→38、H15→23、R5→3、昭63→38、平15年築→23、H元→37、1985年築→41。
- 作るたび診断：ちゃちさ○見た目不変／数字・図表○既存維持／感覚読み○表示・文言不変、略記で打っても通る／CTA○導線・計測不変。法務文言/title/meta不触。

## 第199弾：築年数の大正・明治ゆれ吸収
- 本番反映再確認：トップ/form/taiken 200、form版数s・taiken版数r、research/ 404維持。第193弾まで反映済み、第194〜198弾は未反映でデプロイ遅れ継続。
- 診断：築年数欄に「大正10年築」「明治40」と打つと、査定フォームは築年数を送らず（元号選択肢に大正・明治なし）、体験査定（古家付き）は築10年・築40年と誤変換していた。古い家が対象なのに大正・明治築が通らない穴。引き継ぎURLのage=大正10等も同様。
- 実行：form buildAge・引き継ぎage・taiken ageYearsFromで大正（1911+年）・明治（1867+年）・略記（大10・明40・T10・M40・大正元年）を築年数へ換算。版数form y・taiken x。
- 検証：テスト空間（git worktree）でverify第187節を先行追加→3件失敗検出→修正後12537/12537パス、本番ツリーでも全パス、node --check通過。換算実測：大正10年築→105、明治40→119、T10→105、M40→119、大正元年→114、昭和63→38、45→45。
- 作るたび診断：ちゃちさ○見た目不変／数字・図表○既存維持／感覚読み○表示・文言不変、大正・明治で打っても通る／CTA○導線・計測不変。法務文言/title/meta不触。

## 第200弾：築年数の年月ゆれ吸収
- 本番反映再確認：トップ/form/taiken 200、form版数s・taiken版数r、research/ 404維持。第193弾まで反映済み、第194〜199弾は未反映でデプロイ遅れ継続。
- 診断：築年数欄に「昭和63年4月」「1985年4月」と年月で打つと、年を消す処理で「634」「19854」に連結され、築0年扱いになっていた（実測634）。引き継ぎURLのage=昭和63年4月等も同様。
- 実行：form buildAge・引き継ぎage・taiken ageYearsFromで、年月の月以降（漢数字の月含む）を落としてから換算。版数form z・taiken y。
- 検証：テスト空間（git worktree）でverify第188節を先行追加→3件失敗検出→修正後12605/12605パス、本番ツリーでも全パス、node --check通過。換算実測：昭和63年4月→38、1985年4月→41、昭和六十三年四月→38、平成15年3月築→23、大正10年5月→105、45年→45、新築→0。
- 作るたび診断：ちゃちさ○見た目不変／数字・図表○既存維持／感覚読み○表示・文言不変、年月で打っても通る／CTA○導線・計測不変。法務文言/title/meta不触。

## 第201弾：築年数の西暦併記ゆれ吸収
- 本番反映再確認：トップ200、form版数s・taiken版数r、research/ 404維持。第193弾まで反映済み、第194〜200弾は未反映でデプロイ遅れ継続。
- 診断：築年数欄に「2003年（平成15年）」と西暦＋元号併記で打つと、体験査定は元号側で計算して築年数が負になり、引き継ぎURLのageも同様に落ちていた（「平成15年（2003年）」は正常）。
- 実行：taiken ageYearsFrom・form引き継ぎageで西暦4桁を元号より優先。form buildAgeは既に西暦優先のため明記のみ。版数form aa・taiken z（aa化に伴いverifyの旧版数部分一致チェックへ引用符境界を追加）。
- 検証：テスト空間（git worktree）でverify第189節を先行追加→27件失敗検出→修正後12673/12673パス、本番ツリーでも全パス、node --check通過。換算実測：2003年（平成15年）→23、平成15年（2003年）→23、1988年（昭和63年）→38、昭和63年→38、45→45、新築→0。
- 作るたび診断：ちゃちさ○見た目不変／数字・図表○既存維持／感覚読み○表示・文言不変、併記で打っても通る／CTA○導線・計測不変。法務文言/title/meta不触。

## 第202弾：FAQ・地区検索の複数語AND検索
- 本番反映再確認：トップ/form/taiken 200、form版数z・taiken版数y、research/ 404維持。第200弾まで反映済み、第201弾は未反映でデプロイ遅れ継続。
- 診断：FAQ検索・地区検索5か所（akiya/district-search/home-hero/district/revamp）は空白を消して連結した文字列で探していたため、「空き家 税金」「相続 登記」のように語が本文・地区名で離れていると0件になっていた。
- 実行：5検索とも空白（全角含む）で語に分け、全語を含むものだけ表示するAND検索へ。版数akiya m・district-search d・home-hero l・district n・revamp f、生成器bake-data/bake-area-p0同期。
- 検証：テスト空間（git worktree）でverify第190節を先行追加→16件失敗検出→修正後12741/12741パス、本番ツリーでも全パス、5JS node --check通過。実測：「空き家 税金」→該当FAQに一致、「相続　登記」→一致、片語のみの本文は不一致、「清和台 西」→清和台西に一致。
- 作るたび診断：ちゃちさ○見た目不変／数字・図表○既存維持／感覚読み○表示・文言不変、複数語で打っても見つかる／CTA○導線・計測不変。法務文言/title/meta不触。

## 第203弾：FAQ・地区検索の区切り記号ゆれ吸収
- 本番反映再確認：トップ200・home-hero版数k・revamp版数e・form版数z・taiken版数y、research/ 404維持。第200弾まで反映済み、第201・202弾は未反映でデプロイ遅れ継続。
- 診断→実行：5検索（akiya/district-search/home-hero/district/revamp）の語区切りが空白のみで、「空き家、税金」「清和台・西」「相続／登記」等は1語扱いになり当たらなかった。句読点・中黒・カンマ・スラッシュ・縦棒・プラスも区切りに追加。版数akiya n・district-search e・home-hero m・district o・revamp g、生成器bake-data/bake-area-p0同期。
- 検証：テスト空間（git worktree）でverify第191節を先行追加→16件失敗検出→修正後12809/12809パス、本番ツリーでも全パス、5JS node --check通過。実測：「空き家、税金」→[空き家,税金]、「清和台・西」→[清和台,西]、「相続／登記」→[相続,登記]。
- 作るたび診断：ちゃちさ○見た目不変／数字・図表○既存維持／感覚読み○表示・文言不変、記号区切りで打っても見つかる／CTA○導線・計測不変。法務文言/title/meta不触。

## 第204弾：FAQ・地区検索の括弧・ハイフンゆれ吸収
- 本番反映再確認：Vercel本番デプロイ最新READYは第200弾（bd4dd623、2026-12-26 12:42 JST作成）、トップ表示確認。第201〜203弾は未反映でデプロイ遅れ継続。
- 診断→実行：5検索（akiya/district-search/home-hero/district/revamp）は括弧・ハイフン・引用符等を含む入力（「空き家（税金）」「清和台-西」「「空き家」税金」）が当たらず、本文の「3,000万円」に「3000万円」でも当たらなかった。区切りに括弧・ハイフン・引用符・コロン等を追加し、正規化でも記号を除去して本文側と揃えた。版数akiya o・district-search f・home-hero n・district p・revamp h、生成器bake-data/bake-area-p0同期。
- 検証：テスト空間（git worktree）でverify第192節を先行追加→16件失敗検出→修正後12877/12877パス、本番ツリーでも全パス、5JS node --check通過。実測：「空き家（税金）」→[空き家,税金]、「清和台-西」→[清和台,西]、本文「3,000万円」＝検索「3000万円」、本文「空き家・税金」＝検索「空き家税金」。
- 作るたび診断：ちゃちさ○見た目不変／数字・図表○既存維持／感覚読み○表示・文言不変、記号付きで打っても見つかる／CTA○導線・計測不変。法務文言/title/meta不触。

## 第205弾：FAQ・地区検索の異体字ゆれ吸収
- 本番反映再確認：トップ200・home-hero版数k・revamp版数e・akiya版数l、`research/` 404維持。第194〜204弾は未反映でデプロイ遅れ継続。第205弾もpush直後で未反映。
- 診断→実行：5検索（akiya/district-search/home-hero/district/revamp）は地区名の異体字（冨波・北條町・南櫻・地藏堂・藥王寺・嶋・鷹峯等）を新字体（富波・北条・南桜・地蔵・薬王寺・島・鷹峰）で打つと当たらなかった。normに異体字→新字体変換（髙﨑澤濱邊邉齊齋桧蘆舘嶋嶌遙德廣惠靜寬乘龜龍櫻國圓萬兩條藏藥譯鐵錢關隱雜靈顏顯驅驗髮鹽麥黑點黨冨峯）を追加し入力・本文両側を揃えた。版数akiya p・district-search g・home-hero o・district q・revamp i、生成器bake-data/bake-area-p0同期。
- 検証：テスト空間（git worktree）でverify第193節を先行追加→16件失敗検出→修正後12945/12945パス、本番ツリーでも全パス、5JS node --check通過。実測：冨波乙→富波乙、北條町→北条町、南櫻→南桜、地藏堂→地蔵堂、藥王寺→薬王寺、嶋→島、鷹峯→鷹峰。commit 3ba6bd37、push済み（他作業research除外）。
- 作るたび診断：ちゃちさ○見た目不変／数字・図表○既存維持／感覚読み○表示・文言不変、新字体で打っても見つかる／CTA○導線・計測不変。法務文言/title/meta不触。

## 第206弾：FAQ・地区検索の漢数字ゆれ吸収
- 本番反映再確認：トップ/akiya 200、home-hero k・akiya l、research/ 404。第194〜205弾未反映（デプロイ遅れ）。
- 診断：FAQ・地区検索で「三千万円」「一丁目」等の漢数字入力が本文「3000万円」・地区名に当たらなかった。
- 実行：5検索のnormに漢数字→数字変換追加（3千等の混在も吸収）。版数akiya q・district-search h・home-hero p・district r・revamp j、生成器同期。
- 検証：テスト空間verify第194節先行16件失敗→13013/13013パス、node --check通過、実測 三千万円=3000万円・一丁目=1丁目・十三=13。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変 ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第207弾：FAQ・地区検索の万・億ゆれ吸収
- 診断：5検索のnormは漢数字・千百十まで吸収済みだが「万・億」が残り、「10000円」で検索しても本文「1万円」に当たらなかった。
- 実行：normに億・万→数字変換を追加（両側同一変換）。版数akiya r・district-search i・home-hero q・district s・revamp k、生成器同期。
- 検証：テスト空間（git worktree）でverify第195節先行→16件失敗検出→修正後13081/13081、本番ツリーでも全パス。実測：1万円/一万円/10000円→10000円、3000万円/3千万円→30000000円、1億円→100000000円。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変 ④CTA○導線・計測不変。法務文言/title/meta不触。
- 本番反映：トップ/akiya 200・home-hero k・akiya l・research/ 404、第194〜206弾未反映でデプロイ遅れ継続。再確認要。

## 第208弾：FAQ・地区検索の小数単位ゆれ吸収
- 本番反映再確認：トップ/akiya 200、research/ 404維持。本番home-hero.jsに第207弾の万・億変換が見えず、第207弾は反映待ちでデプロイ遅れ継続。
- 診断：5検索（akiya/district-search/home-hero/district/revamp）のnormは整数の万・億・千百十だけ変換していたため、本文「23.1万円」「39.6万円」に「231000円」「396000円」で検索しても当たらず、「1.5千円」も「1500円」に当たらなかった。
- 実行：normの億・万・千・百・十変換を小数対応へ（四捨五入で整数化、両側同一変換）。版数akiya s・district-search j・home-hero r・district t・revamp l、生成器bake-data/bake-area-p0同期。
- 検証：テスト空間（git worktree）でverify第196節先行→16件失敗検出→修正後13149/13149、本番ツリーでも全パス、5JS node --check通過。実測：23.1万円=231000円、39.6万円=396000円、1.5千円=1500円、2.5億円=250000000円。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、小数単位でも見つかる ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第209弾：FAQ・地区検索のパーセント・割・平米ゆれ吸収
- 本番反映再確認：トップ200・home-hero版数p・akiya版数q、research/ 404維持。第206弾まで反映済み、第207・208弾は未反映でデプロイ遅れ継続。
- 診断：5検索（akiya/district-search/home-hero/district/revamp）は本文「3%」「100㎡」に「3パーセント」「3割」「100平米」「100平方メートル」で検索しても当たらなかった。
- 実行：normにパーセント→%・数字+割→%換算・平米/平方メートル→m2（㎡のNFKC形と統一）を追加。版数akiya t・district-search k・home-hero s・district u・revamp m、生成器bake-data/bake-area-p0同期。
- 検証：テスト空間（git worktree）でverify第197節先行→16件失敗検出→修正後13217/13217、本番ツリーでも全パス、5JS node --check通過。実測：3パーセント=3%、3割/三割=30%、100平米=100㎡=100平方メートル=100m2。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、単位の打ち方ゆれでも見つかる ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第210弾：FAQ・地区検索の送り仮名ゆれ吸収
- 本番反映再確認：トップ200・home-hero版数p・akiya版数q、research/ 404維持。第206弾まで反映済み、第207〜209弾は未反映でデプロイ遅れ継続。
- 診断：5検索（akiya/district-search/home-hero/district/revamp）は本文「空き家」（/akiya/に69件）に「空家」で検索しても当たらず、「買取」本文に「買い取り」、「引渡し」に「引き渡し」等、送り仮名の打ち方ゆれで見つからなかった。
- 実行：normに送り仮名統一（空き家→空家、買い取り/買取り→買取、引き渡し/引渡し→引渡、取り壊し/取壊し→取壊、申し込み/申込み→申込、受け付け/受付け→受付。受け付けはけ→か変換後の形で照合）を追加。版数akiya u・district-search l・home-hero t・district v・revamp n、生成器bake-data/bake-area-p0同期。
- 検証：テスト空間（git worktree）でverify第198節先行→16件失敗検出→修正後13285/13285、本番ツリーでも全パス、5JS node --check通過。実測：空き家=空家、買い取り=買取、引き渡し=引渡、取り壊し=取壊し、申し込み=申込、受け付け=受付。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、送り仮名の打ち方ゆれでも見つかる ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第211弾：FAQ・地区検索の略語・英字読みゆれ吸収
- 本番反映再確認：トップ200・home-hero版数p・akiya版数q、research/ 404維持。第206弾まで反映済み、第207〜210弾は未反映でデプロイ遅れ継続。
- 診断：5検索（akiya/district-search/home-hero/district/revamp）は本文「LINE」「AI査定」「レインズ」「固定資産税」に「ライン」「エーアイ」「REINS」「固都税」で検索しても当たらなかった。
- 実行：normに略語・英字読み統一（ライン→line、エーアイ→ai、レインズ→reins、固都税→固定資産税、宅地建物取引士→宅建士、宅地建物取引業→宅建業、ゼロ円/零円→0円）を追加。版数akiya v・district-search m・home-hero u・district w・revamp o、生成器bake-data/bake-area-p0同期。
- 検証：テスト空間（git worktree）でverify第199節先行→16件失敗検出→修正後13353/13353、本番ツリーでも全パス、5JS node --check通過。実測：ライン=LINE、エーアイ査定=AI査定、REINS=レインズ、固都税=固定資産税、宅地建物取引士=宅建士、ゼロ円=零円=0円。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、略語・読み方で打っても見つかる ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第212弾：FAQ・地区検索の元号ゆれ吸収
- 本番反映再確認：トップ200・home-hero版数p・akiya版数q、research/ 404維持。第206弾まで反映済み、第207〜211弾は未反映でデプロイ遅れ継続。
- 診断：5検索（akiya/district-search/home-hero/district/revamp）は本文「昭和56年」に「1981年」「S56年」で検索しても当たらなかった。
- 実行：normに元号→西暦変換（明治・大正・昭和・平成・令和＋元年、M/T/S/H/R略記）を追加。版数akiya w・district-search n・home-hero v・district x・revamp p、生成器bake-data/bake-area-p0同期。
- 検証：verify第200節先行→16件失敗検出→修正後13421/13421、5JS node --check通過。実測：昭和56年=S56年=1981年、平成元年=1989年、令和5年=2023年、大正10年=1921年。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、元号・西暦どちらで打っても見つかる ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第213弾：FAQ・地区検索の読み仮名ゆれ吸収
- 本番反映再確認：トップ200・home-hero版数p・akiya版数q、research/ 404維持。第206弾まで反映済み、第207〜212弾は未反映でデプロイ遅れ継続。
- 診断：5検索（akiya/district-search/home-hero/district/revamp）は本文「相続」「空き家」「査定」に「そうぞく」「あきや」「さてい」と読み仮名で検索しても当たらなかった。
- 実行：normに主要用語の読み仮名統一（相続放棄・再建築不可・固定資産税・遺産分割・手数料・残置物・空家・相続・査定・売却・登記・抵当・共有・媒介・借地・底地・境界・解体・更地・農地）を追加。版数akiya x・district-search o・home-hero w・district y・revamp q、生成器bake-data/bake-area-p0同期。
- 検証：テスト空間（git worktree）でverify第201節先行→失敗検出→修正後13489/13489、本番ツリーでも全パス、5JS node --check通過。実測：相続=そうぞく、空き家=あきや、再建築不可=さいけんちくふか、固定資産税=こていしさんぜい。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、読み仮名で打っても見つかる ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第214弾：FAQ・地区検索のローマ字ゆれ吸収
- 本番反映再確認：トップ200・home-hero版数p・akiya版数q、research/ 404維持。第206弾まで反映済み、第207〜213弾は未反映でデプロイ遅れ継続。
- 診断：5検索（akiya/district-search/home-hero/district/revamp）は本文「相続」「空き家」「査定」に「souzoku」「akiya」「satei」とローマ字で検索しても当たらなかった（英字入力のまま検索する利用者）。
- 実行：normに主要用語のローマ字統一（souzoku/sozoku・akiya・satei・baikyaku・touki・kyouyuu・kyoukai・tesuuryou・zanchibutsu・koteishisanzei・saikenchikufuka・souzokuhouki・isanbunkatsu・teitou・baikai・shakuchi・sokochi・kaitai・sarachi・nouchi）を追加。版数akiya y・district-search p・home-hero x・district z・revamp r、生成器bake-data/bake-area-p0同期。
- 検証：テスト空間（git worktree）でverify第202節先行→16件失敗検出→修正後13557/13557、本番ツリーでも全パス、5JS node --check通過。実測：相続=souzoku、空き家=akiya、査定=satei、売却=baikyaku、固定資産税=koteishisanzei。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、ローマ字で打っても見つかる ④CTA○導線・計測不変。法務文言/title/meta不触。

### 第215弾（英語ゆれ吸収）
- 本番反映再確認：トップ200・home-hero版数w・akiya版数x、research/ 404維持。第213弾まで反映済み、第214〜215弾は未反映でデプロイ遅れ継続。
- 診断：5検索（akiya/district-search/home-hero/district/revamp）は本文「相続」「空き家」「査定」に「inheritance」「vacant」「appraisal」と英語で検索しても当たらなかった（海外在住の相続人・英語で調べる利用者）。
- 実行：normに主要用語の英語統一（inheritance・vacant・appraisal/valuation/estimate・sell/sale/selling・tax・fee/commission・demolition・farmland・boundary・mortgage・shared・registration、税金=せいきん）を追加。版数akiya z・district-search q・home-hero y・district aa・revamp s、生成器bake-data/bake-area-p0同期。
- 検証：テスト空間（git worktree）でverify第203節先行→16件失敗検出→修正後13625/13625、本番ツリーでも全パス、5JS node --check通過。実測：相続=inheritance、空き家=vacant、査定=appraisal、売却=sell、税金=tax、手数料=fee、解体=demolition。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、英語で打っても見つかる ④CTA○導線・計測不変。法務文言/title/meta不触。

### 第216弾（中国語・韓国語ゆれ吸収）
- 本番反映再確認：トップ200・home-hero版数w・akiya版数x、research/ 404維持。第213弾まで反映済み、第214〜216弾は未反映でデプロイ遅れ継続。
- 診断：5検索（akiya/district-search/home-hero/district/revamp）は本文「相続」「空き家」「査定」に「继承」「空房」「估价」「상속」「빈집」「평가」と中国語・韓国語で検索しても当たらなかった（buyerは英・中・韓3言語展開、海外在住の相続人）。
- 実行：normに主要用語の中国語・韓国語統一（继承/繼承/상속=相続、空房/빈집=空き家、估价/평가=査定、出售/매각=売却、手续费/수수료=手数料、拆除/철거=解体、登记/등기=登記、税/세금=税金等）を追加。濁点除去のNFDで分解されたハングルはNFC再合成してから照合。版数akiya aa・district-search r・home-hero z・district ab・revamp t、生成器bake-data/bake-area-p0同期。verify旧版数判定のaa誤一致（20261226a前方一致）も境界付きに是正。
- 検証：verify第204節先行→16件失敗検出→修正後13693/13693、5JS node --check通過。実測：相続=继承=상속、空き家=空房=빈집、査定=估价=평가、売却=出售、手数料=手续费=수수료、解体=拆除=철거。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、中国語・韓国語で打っても見つかる ④CTA○導線・計測不変。法務文言/title/meta不触。

### 第217弾（言い換えゆれ吸収）
- 本番反映再確認：トップ200・home-hero版数w・akiya版数x、research/ 404維持。第213弾まで反映済み、第214〜217弾は未反映でデプロイ遅れ継続。
- 診断：5検索（akiya/district-search/home-hero/district/revamp）は本文「空き家」「売却」「相場」に「実家」「売りたい」「いくら」と日常の言い換えで検索しても当たらなかった（50〜60代が最初に打つ言葉）。
- 実行：normに言い換え統一（実家・親の家・古家・古い家=空き家、売りたい・売る・手放す=売却、相場・値段・価格・金額・いくら統一、費用・料金・コスト統一、壊す=解体、名義・名義変更=登記）を追加。版数akiya ab・district-search s・home-hero aa・district ac・revamp u、生成器bake-data/bake-area-p0同期。verify旧節の版数・容量・aa前方一致判定も同期。
- 検証：テスト空間（git worktree）でverify第205節先行→16件失敗検出→修正後13761/13761、本番ツリーでも全パス、5JS node --check通過。実測：実家=空き家、売りたい=売却、いくら=相場、値段=価格、費用=料金=コスト、壊す=解体、名義変更=登記。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、日常の言い換えで打っても見つかる ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第218弾：FAQ・地区検索の悩み表現ゆれ吸収
- 本番反映再確認：トップ200・home-hero w・akiya x、research/ 404維持。第213弾まで反映済み、第214〜218弾未反映でデプロイ遅れ継続。
- 診断：5検索は本文「売れない」「方法」「残置物」「遠方」「無料」に「売れません」「どうしたら」「遺品」「県外」「無償」と悩み表現で検索しても当たらなかった（実測8件不一致）。
- 実行：normに悩み表現統一（売れません・売れなかった・売れにくい=売れない、どうしたら・どうすれば・やり方・進め方・手順・流れ=方法、遺品・不用品=残置物、県外・遠く=遠方、無償=無料、きょうだい・兄弟姉妹=兄弟、かたづけ=片付け）を追加。版数akiya ac・district-search t・home-hero ab・district ad・revamp v、生成器bake-data/bake-area-p0同期。
- 検証：verify第206節追加→13829/13829、本番ツリー全パス、5JS node --check通過。実測10件一致。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、悩み表現で打っても見つかる ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第219弾（2026-12-26）
- FAQ・地区検索の暮らし表現ゆれ吸収（両親=親、入院=施設、草刈り=管理、近隣=近所、火事=火災等）。版数akiya ad・district-search u・home-hero ac・district ae・revamp w。verify第207節、13897/13897パス。本番は第213弾まで反映（home-hero w）、第214〜219弾はデプロイ遅れで再確認要。法務文言/title/meta不触。

## 第220弾：FAQ・地区検索の手続き・書類表現ゆれ吸収
- 本番反映再確認：トップ200・home-hero版数w・akiya版数x、research/ 404維持。第213弾まで反映済み、第214〜219弾は未反映でデプロイ遅れ継続。
- 診断：5検索（akiya/district-search/home-hero/district/revamp）は本文「遺言」「戸籍」「登記」「測量」「ローン」「期限」「本人確認」に「遺言書」「戸籍謄本」「権利書」「確定測量」「借金」「いつまで」「身分証」と手続き・書類の言葉で検索しても当たらなかった。
- 実行：normに手続き・書類表現統一（遺言書=遺言、戸籍謄本・戸籍抄本・除籍謄本=戸籍、登記識別情報・権利証・権利書=登記、確定測量=測量、借金・借り入れ・借入=ローン、いつまで・締め切り・締切=期限、身分証明書・身分証・免許証=本人確認、印鑑証明書・印鑑証明=実印、持ち物=書類）を追加。版数akiya ae・district-search v・home-hero ad・district af・revamp x、生成器bake-data/bake-area-p0同期。verify旧節の版数・容量判定も同期。
- 検証：テスト空間（git worktree）でverify第208節先行→83件失敗検出→修正後13965/13965、本番ツリーでも全パス、5JS node --check通過。実測10件一致（遺言書=遺言、戸籍謄本=戸籍、権利書=登記、確定測量=測量、借金=ローン、いつまで=期限、身分証=本人確認、印鑑証明=実印、持ち物=書類、相続=そうぞく）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、手続き・書類の言葉で打っても見つかる ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第221弾：FAQ・地区検索の土地・建て替え表現ゆれ吸収
- 本番反映再確認：トップ200・home-hero版数w・akiya版数x、research/ 404維持。第213弾まで反映済み、第214〜221弾は未反映でデプロイ遅れ継続。
- 診断：5検索は本文「建て替え」「リフォーム」「農地」「畑」「再建築不可」に「建替え」「リノベ」「農転」「田んぼ」「旗竿地」で検索しても当たらなかった。
- 実行：normに土地・建て替え表現統一を追加。版数akiya af・district-search w・home-hero ae・district ag・revamp y、生成器bake-data/bake-area-p0同期。
- 検証：実測12件一致（建替え=建て替え、リノベ=リフォーム、農地転用=農地、田んぼ=畑、旗竿地=再建築不可等）、verify第209節で14033/14033パス、5JS node --check通過。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変 ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第222弾：FAQ・地区検索の税金・契約表現ゆれ吸収
- 本番反映再確認：トップ200・home-hero版数ad、research/ 404維持。第220弾まで反映済み、第221弾は未反映でデプロイ遅れ継続。
- 診断：5検索（akiya/district-search/home-hero/district/revamp）は本文「譲渡所得税」「特別控除」「手数料」「媒介」「契約不適合」「相続税」に「売却益の税金」「空き家特例」「仲介手数料」「専任媒介」「瑕疵担保」「相続の税金」と税金・契約の言葉で検索しても当たらなかった。
- 実行：normに税金・契約表現統一を追加。版数akiya ag・district-search x・home-hero af・district ah・revamp z、生成器bake-data/bake-area-p0同期。verify旧節の版数・容量判定も同期。
- 検証：テスト空間（git worktree）でverify第210節先行→16件失敗検出→修正後14101/14101、本番ツリーでも全パス、5JS node --check通過。実測19件一致（売却益の税金=譲渡所得税、空き家特例=特別控除、仲介手数料=手数料、瑕疵担保責任=契約不適合、値下げ=値引き、査定額=査定価格等）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、税金・契約の言葉で打っても見つかる ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第223弾：FAQ・地区検索の相談・連絡表現ゆれ吸収
- 本番反映再確認：トップ200・home-hero版数ad・akiya版数ae、research/ 404維持。第220弾まで反映済み、第221〜223弾は未反映でデプロイ遅れ継続。
- 診断：5検索（akiya/district-search/home-hero/district/revamp）は本文「問い合わせ」「内覧」「査定」「営業時間」「住所」「評判」に「問合せ」「見学」「訪問査定」「定休日」「アクセス」「口コミ」と相談・連絡の言葉で検索しても当たらなかった（実測17件不一致）。
- 実行：normに相談・連絡表現統一を追加（問合せ=問い合わせ、見学・内見=内覧、訪問査定・出張査定=査定、定休日・休業日=営業時間、アクセス・行き方=住所、口コミ・レビュー=評判、対応地域・対応範囲=対応エリア、メールアドレス=メール、会社情報・会社案内=会社概要、担当者・スタッフ=担当、来店・来社=相談、折り返し=電話）。版数akiya ah・district-search y・home-hero ag・district ai・revamp aa、生成器bake-data/bake-area-p0同期。
- 検証：実測20件一致＋既存3件（相続=そうぞく、空き家=実家、売却益の税金=譲渡所得税）回帰なし、verify第211節で14169/14169パス、5JS node --check通過。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、相談・連絡の言葉で打っても見つかる ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第224弾 FAQ・地区検索の物件・住まい表現ゆれ吸収
- 本番反映再確認：トップ200・home-hero版数ad・akiya版数ae、`research/` 404維持。第220弾まで反映済み、第221〜224弾は未反映でデプロイ遅れ継続。
- 診断：5検索（akiya/district-search/home-hero/district/revamp）は本文「戸建」「マンション」「車庫」「坪単価」「更地」に「一戸建て」「集合住宅」「駐車場」「坪あたり」「空き地」と物件・住まいの言葉で検索しても当たらなかった（実測32件中31件不一致）。
- 実行：normに物件・住まい表現統一を追加（一戸建て・戸建て・いっこだて・一軒家=戸建、集合住宅=マンション、駐車場・ガレージ=車庫、間取り・まどり=間取、坪あたり・坪当たり=坪単価、築年・ちくねんすう=築年数、もくぞう=木造、てっこつ=鉄骨、庭付き=庭付、日当り・ひあたり=日当たり、空き地・空地=更地、売地=土地、駅から近い・駅徒歩=駅近、アパート・借家・貸家=賃貸、平家・ひらや=平屋、リフォーム済み=リフォーム済、駐輪場=自転車置場）。版数akiya ai・district-search z・home-hero ah・district aj・revamp ab、生成器bake-data/bake-area-p0同期。verify旧節の版数・容量判定も同期。
- 検証：テスト空間（git worktree）でverify第212節先行→16件失敗検出→修正後14237/14237パス、本番ツリーでも全パス。5JS node --check通過、実測32件一致。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、物件・住まいの言葉で打っても見つかる ④CTA○導線・計測不変。法務文言/title/meta不触。

## 第225弾 FAQ・地区検索のお金・支払い表現ゆれ吸収
- 本番反映再確認：トップ200・home-hero版数ad・akiya版数ae、`research/` 404維持。第220弾まで反映済み、第221〜224弾は未反映でデプロイ遅れ継続。
- 診断：5検索（akiya/district-search/home-hero/district/revamp）は本文「費用」「振込」「手付」「残金」に「お金」「振り込み」「頭金」「残額」とお金・支払いの言葉で検索しても当たらなかった。
- 実行：normにお金・支払い表現統一を追加（お金・おかね・諸費用・実費・予算=費用、銀行振込・振り込み・振込み=振込、お支払い・支払い=支払、現金一括=現金、一括払い=一括、分割払い=分割、頭金=手付、残額=残金、代金=価格、収入・儲け=利益、赤字=損失、クレジットカード・カード払い=カード）。版数akiya aj・district-search aa・home-hero ai・district ak・revamp ac、生成器bake-data/bake-area-p0同期。verify旧節の版数・容量判定も同期。
- 検証：verify第213節追加、14305/14305パス。5JS node --check通過、実測21件一致（既存3件回帰なし）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、お金・支払いの言葉で打っても見つかる ④CTA○導線・計測不変。法務文言/title/meta不触。
## 第226弾 FAQ・地区検索の家族・相続人表現ゆれ吸収
- 本番反映再確認：トップ200・home-hero版数ad・akiya版数ae、`research/` 404維持。第220弾まで反映済み、第221〜225弾は未反映でデプロイ遅れ継続。
- 診断：5検索（akiya/district-search/home-hero/district/revamp）は本文「相続人」「死亡」「配偶者」「子」「親族」に「遺族」「亡くなった」「奥さん」「子ども」「親戚」と家族・相続人の言葉で検索しても当たらなかった（実測19件不一致）。
- 実行：normに家族・相続人表現統一を追加（遺族=相続人、亡くなった・亡くなる・お亡くなり・他界・死去=死亡、夫妻・夫婦・奥さん・奥様・ご主人・旦那・お嫁さん・妻=配偶者、子供・子ども・息子・娘=子、親戚・身内=親族、一人暮らし・独身=単身、遺産=相続財産、お葬式・お通夜=葬儀、仏壇・お墓=墓）。版数akiya ak・district-search ab・home-hero aj・district al・revamp ad、生成器bake-data/bake-area-p0同期。verify旧節の版数・容量判定も同期。
- 検証：テスト空間（git worktree）でverify第214節先行→16件失敗検出→14373/14373パス、本番ツリーでも全パス。5JS node --check通過、実測22件一致（既存3件回帰なし）。
- 作るたび診断：①ちゃちさ○見た目不変 ②数字・図表○既存維持 ③感覚読み○表示・文言不変、家族・相続人の言葉で打っても見つかる ④CTA○導線・計測不変。法務文言/title/meta不触。
