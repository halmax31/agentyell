# HANDOFF — 引き継ぎボード

Claude Code と BERGER（Muse）の共有ボード。作業したら必ずここを更新する。
書式: 1項目1行、日付と担当を付ける。

## 現在の状態

- Phase 11 まで完了（デザイン統一・信頼性情報の整合性修正）。main が本番。
- 連携フロー整備中: ブランチ `berger/collab-flow` に CLAUDE.md / HANDOFF.md / docs/collaboration.md を追加（2026-12-03, BERGER）。ハルマの確認後に main へマージ予定。

## 進行中

- 2026-12-30: 生成器ドリフト修正（BERGER、commit 21d5c576 push済）。再生成差分236件を分類し、破損4種を生成元で修正：float-btn消失231件（旧版数固定regex→版数/defer非依存＋フォールバック、build-cms/bake-data/build-lp）、hreflang rel=" deferalternate"破損3件、神崎郡市川町の地名分割破損（fixPlaceSplit）、site-polish二重読み（data/lp）＋sell詳細の欠落、CMS_OUT=_preview内包コピー不能。verify-site 245節に再発防止チェック追加、テストworktreeで再生成＋verify 16281/16281。生成HTMLは本番上書きせず（Vercelビルドで再生成される）。残差分は意図的/要判断：未コミット公開ブログ2件（nini-baikyaku・sozoku-fudosan-zeikin＋blog/c/sell、API公開済み・repo未収録）、data202件のinline→class化、blog証拠カードdata属性追加、voice口コミdealラベル、sozoku-tokurei本文のシート/静的乖離、sitemap lastmod更新。未コミットのbuild-cms案内図hunkは他者作業として未変更（verify失敗1件はそのhunkが原因）。

- 2026-12-29: 相場データ四半期検知2026Q2差分を反映（BERGER）。GAS再集計（集計2026-12-28）で京都市 深草キトロ町消滅・西陣学区n10→9、関西183市区町村・6,360地区・52,819件へ。district/kansai/type JSON＋area/data/LP/トップ等の数字・時点を外科的に更新（build-cms再生成はfloat-btn消失・hreflang/地名破損等の生成器ドリフトがあるため生成HTMLは不採用）。verify-site 16280/16280。残: 生成器ドリフト修正は別途。

- 2026-12-26: 強化提案1「信頼」（BERGER）。父台帳の口コミ依頼5件を次便1番目・最優先に確定しコピペ文面・記録返信・リマインド条件を明記（送信は定期便経由、未送信）。成約17件の期間監査：公開API実測で相談日・引渡日・売出開始日とも無く、期間表示は追加0件（捏造回避）。同じ5件の記録確認を父項目に束ねた。/results/末尾にGoogle口コミ導線ボタンを追加し本番反映・実測済み（commit 6bf5c45、verify 312/312、生成元build-cms同期）。法務パック research/trust-legal-pack-2026-12-26.md（Claude確認は親側）。残: 父の送信・返信、記録が取れた事例の期間表示。

- 2026-12-23: 他社事例第11回#131〜135（BERGER）。ファクト一次確認＋内部法務セカンドチェック（#131可・#132〜135条件付き可、修正反映）後、/akiya/ FAQ最小追加をテストworktreeで実装（verify 297/297、FAQ28件）。内部キット research/case11-internal-kit-2026-12-23.md、父リスト未送信3件追加。Claude法務チェック済み・法務修正反映して本番反映完了（commit 6f61930、FAQ28件・本番実測正常、verify 302/302）。残: 父確認（#131請求方針・#132あっせん先実名）。

- 2026-12-21: 他社事例第10回#118〜122実装（BERGER）。ファクト一次確認＋Claude法務（条件付き可・指摘反映）後、#118リースバック比較／#119再建築不可・接道／#120成年後見・処分許可のFAQ3件を/akiya/可視＋JSON-LDへ追加、#118〜122内部キット research/case10-internal-kit-2026-12-21.md 作成。運用開始は父確認後（father-mail-pending追加候補5件）。verify-site 297/297。残: 本番表示確認、父確認、#120改正法施行時のFAQ見直し。

- 2026-12-21: 他社事例第10回#118〜122実装（BERGER）。ファクト一次確認＋Claude法務（条件付き可・指摘反映）後、#118リースバック比較／#119再建築不可・接道／#120成年後見・処分許可のFAQ3件を/akiya/可視＋JSON-LDへ追加、#118〜122内部キット research/case10-internal-kit-2026-12-21.md 作成。運用開始は父確認後（father-mail-pending追加候補5件）。verify-site 297/297。残: 本番表示確認、父確認、#120改正法施行時のFAQ見直し。

- 2026-12-17: 同意ゲート案A+実装（BERGER）。Meta Pixel＋Clarityは同意があるまで読み込まない共通 assets/consent.js（ver=1、localStorage {consent,ver,at}、12か月・版変更で聞き直し、フッター「広告の計測の設定」で撤回可、不同意・撤回で _fbp/_fbc/_clck/_clsk 削除、同意前イベント後送りなし）を計測270ページへ一括置換（scripts/bake-consent-gate.js、生成元build-ad-lp同期、bake-meta-pixel廃止）。privacy §7に送信先表（Google/Microsoft/Meta・送信情報・目的・送信先利用・タイミング）と撤回方法、国土地理院送信（番地まで）を追記、査定フォームにも注記。GASは国土地理院へ送る住所を番地までに切り取る stripToBanchi_ をテスト→本番@247反映。提供記録ひな形 research/consent-provision-record-2026-12-17.md。verify-site 297/297、同意前後スタブDOMテスト11件パス。残: GA4設定（シグナル/データ共有/Google広告リンク）の管理画面確認、実機バナー視覚確認。

- 2026-12-17: 川西市ページ（/area/kawanishi/）の中央値定義文を地区ページ現行定義（㎡単価・新しい取引ほど重く・土地付き建物の建物価値推定差し引き・極端な面積除外）へ是正（BERGER）。対象は出典注記の定義文1行のみ、テストworktree先行・verify-site 246/246・モバイル360-430px静的確認。詳細 research/kawanishi-definition-fix-2026-12-17.md。残: 同ページ780行目の別定義文と他エリア10ページの旧定義文は範囲外で残置（揃えるか要判断）、実機視覚確認。

- 2026-12-16: 同型バグ精査B（HP生成器・査定・顧客DB・LP・AI査定、BERGER）。AI査定の地区突合が先頭2文字部分一致で別地区単価になっていた実害（清和台西→清和台東等、模擬で74%）を完全一致優先・曖昧は市レベルへ修正し本番API test=1実測（清和台西80,808円/㎡）。buy-japan track.js二重読み込み除去（生成元build-lp同期）、査定書事例の別地区混入、実績タグ否定形、フォーム地区名4文字切り詰め、bake-data単体実行の成約バッジ脱落、顧客DBへのサンプル取込、郡名付き市名の事例突合を修正。テストscripts/test-latent-sweep-b.js 53件・verify-site 246/246・生成器再実行ドリフト差分0。詳細 research/latent-sweep-b-2026-12-16.md。残: test-funnel.js既存失敗（scrollY未定義）、会社情報.js死にコードの同型残置。

- 2026-12-15: 法務チェック公開HP分を反映（BERGER）。地区データ（bake-data生成元1か所→183市区町村＋府県6＋地区12再生成）: 中央値定義を重み付き・建物推定差し引き・面積除外込みに差し替え、出典URL可視化、計算機注記「単純計算・査定額ではない」、マンション成約併記注記（清和台西）、対応地域文を相談導線直前へ、本文「相場データ」→「取引価格のデータ」、清和台title「土地の取引価格（坪単価）比較」、件数5未満は価格レンジ非表示（表・帯・desc・計算機幅）。/akiya/#cost: 500万円例に特例適用なし明記、800万円以下特例文差し替え、無料範囲に交通費、買取説明差し替え、鍵書面約束・貴重品対応を追記。/partners/: 同意なし報告なし追加、成約17件の定義文（設立2023年2月・掲載同意分・関西各地、裏取り済み）。privacy利用目的に近況案内追加。verify-site 246/246。残: 実機視覚確認、戸建成約併記ページの注記文言（マンション用文言のため未適用）。

- 2026-12-15: 他社事例#44実装（BERGER）。/akiya/ 5ステップ後・成約実績前に「相談から売却まで、お金と段取り」セクション追加（無料範囲／残置物・解体等は別見積り・事前説明と了承／鍵預かり・写真報告・貴重品連絡・事例掲載は同意制／仲介手数料上限速算式と500万23.1万・1,000万39.6万・2,000万72.6万の計算例＋800万円以下33万円特例注記、断定・保証なし）。akiyaは手書き静的（build-cmsはAKIYARESULTSマーカー内のみ生成）のため生成元同期不要。テストコピー先行・モバイル360-430px静的確認・verify-site 246/246。残: Claude法務チェック（親側）、実機視覚確認。

- 2026-12-15: 潜在不具合HP部門4件修正（BERGER）。①lp/kawanishi FV電話CTAのis-primary除去をbuild-lp生成元へ同期 ②bake-town「次に見る」の素/form/リンク再追加を生成元から削除 ③/results/ description短縮版をbuild-cms生成元へ同期 ⑤cms.css版なし212件（data202・lp8・sell/voice）に?v=20261215b付与＋bake-data/build-lp生成元同期。テストworktreeで再現→修正→再生成（LP日本語8本差分ゼロ・bake-data冪等）→verify-site 246/246。範囲外として残置: buy-japan track.js版戻り、bake-data単体実行時の成約バッジ脱落（実績データなし時）。

- 2026-12-15: 他社事例第3回採用4件実装（BERGER）。#28紹介元ページ/partners/公開、#26ケアマネ向けA4資料、#29 AI検索/MEOチェックリスト、#30年2回便りキット作成。verify-site 246/246。残: Claude法務チェック（research/case-round3-legal-pack-2026-12-15.md）、GBP操作・口コミリンク照合（Taki/父）、1枚資料の配布許可確認、便り初回選定。

- 2026-12-13: 実装2+3 診断型入口＋空き家前実家相談（BERGER）。HP案内図/空き家ページ・悩みLP4本（生成元build-ad-lp/ad-lp-data）・LINE（LiffLp/LineTalk）に「煽りなし・次にやること1つ」「まだ住んでいる実家相談OK・残置物は分ける段取りから」を最小反映。sozoku/akiya LPに空き家前チェック項目追加しGAS itemAdviceとキー一致接続。テスト（verify-site 236/236・LINE単体651件・gas-copy隔離push確認）→本番GAS@201（両デプロイメント）→サイトde66211 push・本番表示確認済み。法務：処分代行と読める表現は回避（段取り相談まで）、保証・煽り表現なし。

- 2026-12-13: 案内図カード/LP CTA計測の点検＋不足補完（BERGER）。トップ案内図6枚は既に data-track=guide-sozoku/akiya/urenai/area/fee/about 付きで本番配信済み・track.js委譲で cta_click(track=guide-*)＋Clarity送信をスタブDOMテストで実証（カード別クリック率は cta_click×track÷トップ表示で算出可。GA4管理画面で見るにはカスタムディメンション track 登録が引き続き必要＝research/ga4-custom-dimensions-register.py、ハルマ作業）。LP CTAは data-lp-cta→lp_cta(lp/position/kind) が全11LPに有ったが、スマホ固定バー（電話/LINE/案内図）が lp_cta から漏れていたため日本語LP8本＋生成元 build-lp.js の MCTA_HTML に data-lp-cta=bar/data-kind=phone|line|guide を追加（data-track=bar-* は系列維持のため併存）。urenai末尾「無料AI査定」リンクの未計測も data-lp-cta=links/kind=assess で補完。属性追加のみ・見た目変更なし。テスト空間スタブDOM 5/5→verify-site 236/236。

- 2026-12-12: 投稿別漏斗計測を実装（BERGER）。プロフィール遷移→リンククリック→LINE追加→査定開始を投稿別に集計する形に。穴4件を修正：①LINE follow（友だち追加）がwebhookで捨てられ未記録→「LINE漏斗ログ」シートに line_follow/unfollow/line_assess_start/complete を記録（IDはハッシュのみ）②utm_content（投稿ID）が無く投稿別に割れない→track.jsが流入UTMをfirst-touch保持し cta/links/line_tap等に attr_* 付与＋投稿別着地 funnel_landing ③/links/内部リンクの固定utm_source=instagram上書き→流入UTM引き継ぎ ④LINE査定開始が未記録→開始ログ追加。計測シートに「投稿別漏斗日次」「投稿インサイト入力」タブ追加（日次ループ相乗り、IGプロフィール遷移は入力タブ転記方式）。scripts/utm-link.js（投稿別リンク生成）・scripts/test-funnel.js（23件）新設。テスト空間→gas-copy push→本番GAS@158/@159、verify-site 236/236。限界：プロフィールリンク経由とLINE追加は投稿別に割れない（全体実測＋line_tapで読む）。残：GA4カスタムディメンション attr_* 登録（ハルマ作業、register.py追加済み）、投稿別リンクの実運用、日次ループへのIG転記追加。詳細 research/funnel-measurement-2026-12-12.md。

- 2026-12-12: 旧HPお客様の声5件移行の受け皿を実装（BERGER）。Wayback旧/voice/にOT様・L様・川西市のK様・寺田モータース様・門真市の西岡様の5件を確認。地域・年代・評価が無い旧形式でも承認済み本文があればAPI掲載でき、表示名は旧表記そのまま。LINE口コミ返信は承認済み件数をシートから動的表示（0件時は従来の正直文言）。テストシート旧形式5件→テストGAS@36 API 5件→テストビルド/voice/5名表示、LINE単体429件パス、本番GAS@156/@157反映。⚠️残: Wayback詳細5件の原文・店舗返信をブラウザでクリック取得し、本番シート投入→build-cms→/voice/・LINE実測。原文未取得のため本番シート・公開ページへ声本文は未投入（要約の転載禁止）。

- 2026-12-12: 種別別総額データ集計＋エリアページ種別カード実数化（BERGER）。GASに種別統計（土地/戸建（土地と建物）/マンション（中古マンション等）の総額中央値・四分位・件数、市別）を追加：週次取得（buildAssessCacheFromAPI）時に生レコードから集計し「種別統計キャッシュ」シート保存、?api=typeStats 公開、初回は ?api=typeStatsBuild（6日クールダウン付き）で即時集計。集計条件は直近3年分・土地/戸建は面積20〜2,000㎡未満・マンションは専有10〜500㎡未満・重複除外。サイト側は scripts/update-type-stats.js → assets/data/type-stats.json → bake-area-p0.js が全11エリアページに種別カード3枚（中央値・真ん中半分・実取引件数・出典/期間/条件明記、30件未満は参考値表記）を焼き込み。実数例: 川西市 戸建490件・中央値約1,900万円／マンション142件・約2,100万円（2024Q1〜2026Q2）。テストGASはREINFOLIB_API_KEY未登録のため取得実行は本番のみ（コード・API・エラー処理はテストで確認、集計ロジックはローカル単体検証）。verify-site 236/236。四半期更新時は update-district-stats.js とあわせて update-type-stats.js も実行すること。

- 2026-12-12: 川西本命クエリ（順位2〜4・クリック0）title/スニペット具体化（BERGER）。トップtitleを川西先頭＋52地区相場・成約実績17件（掲載分）に、スニペット冒頭へ52地区・523件実取引／相談だけ・無料AI査定・売却義務なしを前倒し（関西対応は後段保持）。/area/kawanishi/はtitle維持でスニペットの無料・相談だけを前倒し＋市内成約事例明記。トップから川西への文脈リンク2点具体化。数字は本文裏付け・新規主張なし。テスト空間verify 236/236→本番verify・IndexNow・実測。

- 2026-12-12: 自律改善第2弾（BERGER、Taki就寝中）。①bake-area-p0冪等性欠陥修正（CLOSING挿入の改行蓄積をstripで畳み、蓄積空行55行掃除、2回実行差分ゼロ確認）。②コラム一覧に意図別入口（エールくん案内＋まず読む3本＋困りごと3カード、build-cms生成・実在slugのみ・記事が消えれば自動で出ない）、サムネイル欠落4件を既存イメージ素材で補完（altにイメージ写真明記）。あわせて関連記事カードの見出しタグ不具合（map(postCard)のindex混入で<1>等）を修正。③査定フォームに結果表示例（架空明記）と結果直下の手残り目安レンジ（価格レンジから仲介手数料法定上限のみ差引、解体・登記・税金別途＋800万円以下特例注記）。④FAQ3問追加（近所に知られず／売却後の不具合／共有者同意、条件付き・弁護士/司法書士誘導）をトップ・/akiya/共通で可視FAQとJSON-LD一致。⑤トップFV地区入力下にメイン11市・町チップ（/area/<市>/#calc）。cms.cssに?v=20261212。verify-site 232/232。残・次回候補: 写真添付（GAS受け口設計要）、文字サイズ切替、固定バー文言切替、実機視覚確認。

- 2026-12-12: HP文言2件（BERGER、Taki指示）。①/results/ 見出しを「売れないと言われた家にも、理由がある。」へ（title/OG/desc・build-cms.js生成元同期、サブ文も重複回避で調整）。②「最大6倍」表現を全点検し正確化：勧告前提・土地部分は最大約6倍、家全体では数倍（最大約4倍強）になる場合がある、の型へ統一（akiya/・index・tools/tax-check・lp/zeikin・lp/sozoku・blog/zeikin-6bai他カード・assets/revamp.js・build-cms.js・build-lp.js）。ブログ本文/タイトル/概要はシート生成のため build-cms.js の TITLE_FIX/SUMMARY_FIX/DESC_FIX/fixBodyHtml(TAX6_FIX) で吸収済み（シート側の直接修正は不要だが、直せば上書きは無害）。引用・「6倍の誤解を解く」文脈（kanri-fuzen）は意図的に残置。エリアページの6倍系（1.6/2.6/736倍）は土地単価の話で対象外。テスト空間で build-cms 再生成し旧文言が戻らないことを確認。verify-site 232/232。
- 2026-12-12: P0是正一括（BERGER、Taki就寝中自律改善）。LP旧数字10市町・2,115地区→11市町・2,144地区（build-lp再生成、地区セレクタに池田市追加）、トップ取引17,808→18,058件・出典2026年12月12日時点、form冒頭を対応エリア表現に統一、トップ実績「成約実績17件（掲載分）・うち訳あり5件」、/akiya/固定資産税を勧告で特例が外れる場合に最大約6倍へ正確化＋煽り・断定を条件付き化、池田og/twitter/preloadのarea-ikeda.webp 404解消（既存画像参照・カードaltをイメージ写真に）、areaランキング静的焼き込みを取引5件以上に統一（bake-district、revamp.jsセレクタに池田追加）、カウントアップ初期値0→実数（index・area全ページ、bake-districtで再生成時も維持）。P1: 倍率フック緩和注記＋バー幅注記＋猪名川約0万円→円実数（bake-area-p0）、エールくん案内をform/area一覧/支援法人に追加（決め台詞は増やさず）、/akiya/に成約実績カード3件（build-cms生成・声0件維持）、専門家「連携」→「紹介」は実態確認できる範囲（akiya・bake-area-p0）のみ。verify-site 232/232。残・要確認: about宅建士番号（実番号不明）、他ページの専門家「連携」表記の実態、areas APIに池田市が無く街セクション未生成。

- 2026-12-12: 対応エリア表現の是正＋時間外バナー削除（BERGER、Taki指示）。「川西だけ」と誤解されないよう、標準表現を「拠点は兵庫県川西市。対応は兵庫・大阪・京都を中心に、奈良・滋賀・和歌山など関西の物件もまずはご相談ください。メインエリアは11市・町」に統一（トップtitle/hero/帯/エリア節、/area/冒頭・FAQ、/about/、/akiya/、/form/、/links/、全78ページフッター、geo-area.js、build-cms.js生成元）。トップの地区数countup 2115→2144・10市→11市町も是正。「父（瀧幸治）が連絡します」時間外バナー（track.js）を削除。verify-site 232/232。

- 2026-12-11: SEO/AIO改善4件（BERGER）。エリア5市（大阪・伊丹・神戸・宝塚・川西）title数値型・地区相場の読み方セクション・FAQ6問・内部リンク追加、「格安」タグ全エリア除去＋bake-town恒久除外、京都/寝屋川JSON-LD府県是正。/akiya/ title地名先頭化。旧detailNNNN記事23件を内容一致コラムへ308（従来は形式不一致で404、AI概要引用14件含む）。コラム末尾エリア導線をbuild-cms自動追加。verify 218/218、Gemini法務チェック問題なし（Claude確認は未実施）。残: 相続土地国庫帰属・住所変更登記義務化コラム新規化で転送先差し替え、/akiya/カニバリ監視。

- 2026-12-11: Ahrefs Site Audit指摘修正（BERGER）。メタディスクリプション120字未満51件→全index対象ページ120字以上に（静的ページ書き換え＋build-cms DESC_FIX全12記事＋一覧リード文＋bake-data市別desc＋build-lp。エリアページの「○○市本拠地」表記は事実と異なるため川西市拠点＋市別地区数に是正）。ブログ本文のwww/contactリダイレクト先リンク10件→build-cmsで正規URLへ統一。OG URL不一致1件（/tools/tax-check/が/privacy/を指していた）修正。構造化データ: schema.orgに無いPrefecture型→AdministrativeArea、containedIn→containedInPlace、hasCredential文字列→オブジェクト、Person areaServed→workLocation、availableLanguage→contactPoint、空ItemList削除、Offer businessFunction削除、Article image欠落補完、Dataset isBasedOnオブジェクト化。内部リンク補強: シリーズ前後ナビ、地区ページ相互リンク、/results/から販売中物件リンク。IndexNow実装（ルートにキーファイル、scripts/indexnow.jsでサイトマップ全URL送信）。verify-site 218/218。残: シート側の説明文・本文リンクの直接修正（生成側で吸収中）、Ahrefs再クロールで確認。

- 2026-12-11: GSC穴埋め（BERGER）。現行サイトマップは実は77URL（index→main55+districts22）・/blog/ noindexは12/4解除済み・/results/は内部リンク/サイトマップ済みで、GSC表示（22ページ・未発見・noindex）は旧クロール時点の情報。実穴を修正: main/districts間の地区詳細12件重複を解消、/sitemap/ をサイトマップ追加、静的URLとindexのlastmodを2026-12-11に更新、旧URLリダイレクト16件追加（bknsitemap.xml→sitemap.xml、/blog/detail/*・/column/*→/blog/、/bkn/*・/selling/*→/sell/等）。verify-site 218/218。残: GSCでサイトマップ再送信＋/blog/・/results/のインデックス登録リクエスト、旧bknsitemap.xmlの送信削除（ブラウザ作業）。404の個別URL一覧が取れれば追加対応。

- 2026-12-11: エールくんチャット本番化準備（BERGER、公開はまだ）。診断シートに「ただ話したい」接続を実装したが公開スイッチ二重OFF（HP diag.js CHAT_ENABLED=false＋GASプロパティ EERU_CHAT_ENABLED 未設定）で表示・応答とも無効。テストGAS検証済み（境界固定文・セッション上限・disabled実HTTP、モック18件、Gemini言い換え境界）。プライバシー記載案 research/eeru-chat-privacy-draft-2026-12-11.md、本番手順 research/eeru-chat-prod-staging/README.md。残: リーガルチェック結果反映→ポリシー反映→本番GAS反映＋GEMINI_API_KEY設定→HPフラグON→GASプロパティON。

- 2026-12-11: 声0件との文言ズレ修正（BERGER、Taki指示）。メガメニュー「お客様の声」の説明「成約者・相談者のありのままの感想」→「ご感想の投稿を受け付けています」へ全73ページ一括（テンプレート元 sell/index.html 含むためCMS/LP/地区ページ再生成でも戻らない。隣に「成約実績」項目が既にあるため改名はせず説明のみ是正）。/voice/ ヒーロー・audバー「ご紹介しています」→掲載許可前提の文言に。ブログ証拠ブロック見出し「成約実績・お客様の声」→「成約実績」（build-cms.js生成側＋記事12本）。ブログ kaitori-chukai-2 本文「豊富な実績を積み重ねています」→「成約実績を…公開しています（掲載分17件）」（build-cms.js fixBodyHtml で件数を自動計算して置換、シート直接編集なし）。DEPLOY.md の旧「4,587万円は許諾済み」記載を2026-12-11削除の経緯に訂正。

- 2026-12-11: /links/ 各ボタンに用途説明（「何ができるか」1行・素人の言葉・<wbr>意味区切り改行）を実装し本番反映（BERGER、Taki決定「links採用。それぞれの用途を説明してあげよう」）。links/index.html は手書き静的ページで build-cms 生成対象外（CMSマーカーなし）のため再生成で戻らない。data-track 11件維持。あわせて verify-site の090掲載チェックに links/ を除外追加（単独ページでヘッダー/フッターなし・電話は072のみが正。従来の誤検知1件が解消し 218/218 全パス）。残: IGプロフィールリンクを /links/ に変更（ブラウザ作業）、TikTok/YouTube/note のプロフィールリンク寄せは各設定確認のうえ判断。

- 2026-12-11: 計測最大活用（BERGER）。data-track送信ハンドラが6ページだけだった穴を track.js 委譲に一本化（bar/drawer/hamburger/float等が全ページでGA4 cta_click＋Clarity送信）。新規: sns_click/section_view/scroll_depth/video_play/faq_open/district_search（入力値は送らない）/district_calc/geo_locate/offhours_banner_close、phone/line placement、diag close/restart/result、Clarityタグ（utm_source/offhours/diag_q*/form_last_field等）。集計GASに31イベント＋CTA別/診断ステップ/フォーム項目/導線配置タブ追加（テスト→本番push済み）。⚠️残: GA4カスタムディメンション登録（track/diag_step/field/last_field/placement/network/result/section、ハルマ作業。未登録でもイベント総数は計測シートに出る）。詳細 research/measurement-events-2026-12-11.md。

- 2026-12-11: 口コミ・お客様の声トラックC（BERGER）。承認済み口コミ0件（API実測）、投稿→承認→自動掲載＋成約紐付けの仕組みは既存で完備。/voice/ に「声の数より成約の事実で」→/results/ 誘導＋投稿導線、/results/ 末尾（build-cms.js生成側）に成約者向け口コミお願いブロックを追加。依頼文テンプレート（対面/LINE・メール/手紙/相談のみ/Googleマップ）と運用チェックリストを research/voice-request-templates-2026-12-11.md に用意（送信なし）。テストビルド＋verify-site 213/214（既知の内部リンク誤検知のみ）。⚠️残：固定表示の声2件＋4,587万円事例の実在・掲載許可確認（監査H3未解消、幸治・ハルマ確認待ち。確認まで新規の声は足さない）。未承認口コミの有無は hello@ ログイン要で未確認。

- 2026-12-11: フッターに公式SNSアイコン行（LINE/Instagram/Facebook/note/TikTok/YouTube、ワンステップ導線）を全54ページ＋生成ページに実装し本番反映（BERGER、main eb4abf5）。会社概要の会社情報表に「公式SNS」行追加、トップJSON-LD sameAs拡張。インラインスタイル方式（キャッシュ対策）。verify-site 213/214（従来どおり）、本番トップで配信確認済み。実機視覚確認は未実施。

- 2026-12-10: トップのヒーロー直下に「他社との違いは？ 正直に言います」セクションを追加し本番反映（BERGER、ブランチ `berger/honest-section`）。ブランドポリシー（research/brand-voice-2026-12-10.md）の正直文面を、広告風ポップアップではなく静かな独立セクションとして配置（ハルマ決定）。既存 `.rv` のスクロールフェードを流用、エールくん小カットイン（assets/img/ailekun.webp、264px・7KB）、末尾に控えめなLINE相談／AI査定リンク。index.html の静的領域（CMS:TOPRESULTS マーカーの手前）への追加のため build-cms の再生成でも消えない。verify-site 213/214（従来どおり）。実機での視覚確認は未実施（次回目視時に確認）。

- 2026-12-10: スマホ用ハンバーガー＋ドロワーを全ページ共通で実装し本番反映済み（BERGER、ブランチ `berger/mobile-hamburger-drawer`、main afdcc2d）。仕組みは共有アセット方式：megamenu.js が各ページの .mm-nav（4分類）を変換してドロワーをDOM生成し（無いページは標準リンク構成）、megamenu.css の @media (max-width:1099.98px) で表示。ドロワー上部に電話/LINE/AI査定CTA。あわせて /akiya/・/about/ でスマホ時に電話番号が消える問題も修正。PC表示は無変更。検証：jsdomスモークテストで静的67ページ＋テストビルド生成ページ全種別OK、verify-site 213/214（従来どおり）、本番5ページで配信確認済み。実機での視覚確認は未実施（次回目視時に確認）。

- 2026-12-08: LP流入打開として /lp/norikae/ への内部導線3点を新設し本番反映済み（BERGER、ブランチ `berger/lp-internal-links`、main ebe0790）。トップお悩みチェック＋成約実績ストリップ（build-cms.js 生成側にも同期）＋/akiya/ お悩み別リンク。実施前は norikae へのサイト内リンクが0件だった。verify-site 213/214（従来どおり）、本番表示確認済み。詳細は research/daily-fix-log.md の 2026-12-08 08:35 項。残：外部掲載（別ライン調査中）と広告開始はハルマ判断待ち。

- 2026-12-08: SEO112項目の中・低バッチを実装（BERGER、ブランチ `berger/seo-mid-low`）。フォント自前ホスト化＋subset化（assets/fonts/、Google Fonts依存を全廃、詳細 research/seo-font-selfhost-2026-12-08.md）、重い写真4点のWebP再圧縮、新95 lazy追加・新96 ヒーローfetchpriority/preload（静的＋LP生成側＋外国人LP）、新76/77 見出し階層統一（生成カードのh2化・buyer lang-card h4→h3）、新78 `<main>` 化17ページ、新81 akiya FAQPage追加、新82/83 事業者スキーマ@id統一（#business）＋RealEstateAgent統一、新84 物件詳細にRealEstateListing+Offer、新51 カテゴリページ本文、新63 物件詳細・地区データに関連ページ導線、新64 ブログ目次自動生成、新16 フッター導線（成約実績・地区別データ）、新7 HTMLサイトマップ /sitemap/ 新設、新106 12.5px→13px、新111 404電話CTA、新112 <a hreflang>誤用削除。構造化データ静的検証24ブロック全て妥当（research/rich-results-static-check-2026-12-08.md）。verify-site 213/214（既知の誤検知のみ）。残: CWV公式値・Rich Results実機確認・Ahrefs結果（いずれもログイン/クォータ制約）、blog画像の寸法属性（Drive画像の寸法取得不可）、新67 blogタイトル圧縮・新75 h1文言（文言判断のため保留）。

- 2026-12-07: コラム全記事の末尾に監修者ブロック（瀧幸治・代表/宅建士・免許番号＋/staff/koji/ へのリンク）を追加（BERGER、ブランチ `berger/author-block`、e16f08d ベース）。生成側（build-cms.js の blogPost ＋ cms.css）のみの変更で、記事HTMLは次回ビルドで反映される。verify-site 209/210（既知の誤検知1件のみ）。GitHub SSH 復旧待ちで push 未実施。

## 次にやること

- 【LP】GA4 でカスタムイベント `lp_cta`（パラメータ lp / position / kind）と `lp_district_select` をカスタムディメンション登録する（ハルマ作業）。
- 【LP・要判断】「訳あり件数」の集計定義：現行は従来定義（note内キーワード7種＝6件）に据え置き中。result-tags.js の広い条件タグ（調整区域・無道路地・築古など）で集計し直すと16件になる。切替はハルマの判断待ち（2026-12-06, BERGER）。

- Instagram @agentyell リニューアル: プロフィール刷新・旧投稿アーカイブ・リール週3本体制（計画は BERGER 側で保持。サイト側の受け皿が必要になったらここに起票する）

## 注意・ブロッカー

- Supabase プロジェクトが無料枠の自動停止で止まることがある（2026-11-15、11-30 に発生）。フォームが動かないときはまずプロジェクトの状態を確認。復旧はハルマ本人のみ可能。

## 完了ログ

- 2026-12-07: /area/ の猪名川町・寝屋川市カード写真を差し替え（BERGER、ブランチ `berger/area-photo-fix`）。旧写真は猪名川町分が合掌造り集落（五箇山系）、寝屋川市分が山間の渓流沿い集落で、実際の町と合っていなかった。差し替え後は実在の町の写真（Wikimedia Commons）：猪名川町＝松尾台の広場と街並み（Maaa / Panoramio、CC BY-SA 3.0）、寝屋川市＝寝屋川沿いの遊歩道と寝屋川市駅前のビル街（DVMG / Panoramio、CC BY 3.0）。いずれも1080×720 WebP化（トリミング）。/area/ のalt2件を内容に合わせて更新し、フッターに写真クレジットを追加（/area/ は両方、各エリアページは自市分のみ＝verify-site の他地名混入チェック対応）。verify-site 213/214（既知の誤検知のみ）。
- 2026-12-07: SEO基礎整備（BERGER、main 7c33720）。①画像alt：/area/ のエリアカード10件に内容altを設定、コラム本文画像4件は build-cms.js の fixBodyHtml にalt補完（既知Drive IDマップ＋見出し/タイトルfallback）を実装し生成・スナップショット両方に反映。ヒーロー背景15件は aria-hidden の装飾画像のため alt="" を維持（非装飾の未設定は0件に）②エリア10ページに可視FAQと完全一致するFAQPage JSON-LD（各4問）を追加。テストビルド＋verify-site 213/214（既知の誤検知のみ）、本番反映を実測確認済み。

- 2026-12-07: トップページのPageSpeed LCP対策を main にマージ（BERGER、7b3d1e7）。LCP要素はヒーロー画像ではなくH1テキストだった（Lighthouse実測で特定）。主因は (1) Google Fonts CSS（183KB）がレンダリングブロック (2) impact.css の heroUp アニメーションが opacity:0 開始でH1の初回ペイントが遅延。対策: fonts CSS を preload+onload で非ブロック化（noscript併記）＋ fonts.gstatic.com preconnect 追加、@keyframes heroUp から opacity 除去（transformのみ、全 hero-photo ページに波及）、ヒーロー画像 preload 追加。計測（同一環境A/B）: ローカル LCP 11.6s→1.5-1.6s、本番 LCP 11.1s→2.0-2.2s。verify-site 213/214（ベースライン一致）。PSI API は当日クォータ上限で再計測不可だったため、公式値の再確認は後日 PSI で。残課題: フォント subset が約30ファイル・合計約500KB（ self-host＋subset化が本命だが別途判断）、トップページ index.html に Meta ピクセル未設置（他35ページにはあり。要確認）。
- 2026-12-07: Clarity録画のデッドクリック・離脱対策を main にマージ（BERGER、587c665）。①/voice/ 口コミカードの★（表示専用で無反応＋カードのホバー演出でクリックを誘発）を口コミ投稿フォームへのリンクに変更（build-cms.js の生成テンプレートも）②/form/ 住所が郵便番号検索でしか入力できず検索失敗・郵便番号不明だと行き止まりだった問題に手入力モードを追加（失敗時も自動表示）③/form/ 査定の検証エラーを alert のみから該当欄のピンク枠＋メッセージ＋スクロールに変更 ④主要ラベルに for 追加（verify-site の必須数チェック正規表現も属性許容に追随）。テストビルド・本番とも verify-site 213/214（既知の誤検知1件のみ）、本番HTMLで反映確認済み。
- 2026-12-06: LP6本のデザインを作り直し（BERGER、Phase 40）。オーナー指示「硬くておもんない。もっと派手に」「他社のテンプレLPではできないことをやる」。先にベンチマーク調査（~/workspace/agentyell/research/lp-benchmark-2026-12-06.md：LP設計原則＋実例5件＝ワケガイ広告LP／AlbaLink札幌／カチタス／空き家パス／ラクウル）を実施し、構造・手法のみ移植。①FVをLPごとに差別化（写真フルブリード＋特大見出し＝買取・売れない・相続・川西／巨大「6倍」タイポグラフィ＝税金／濃紺＋数字＋地区相場ウィジェット＝相場）②FVに実データの数字バンド新設（statBand：成約件数・訳あり件数・2,115地区など全て自動計算、0件は出さない。lp.jsでカウントアップ）③スクロールフェード（lp.js、prefers-reduced-motion対応、JSなしでも表示）④CTA拡大・事例カード強化・セクション番号装飾。数字の定義・訳あり集計（6件）・計測（lp_cta等）・文言は不変。verify-site 145/146 維持。
- 2026-12-06: LP6本を main へマージ（BERGER）。パッチ（claude/lp-6）取り込み＋欠陥対策：①LP全本に既存プールの写真を配置（新規外部写真なし）②GAS ?api=results に builtYear/listPriceMan/aiPriceMan を追加（公開用v100/管理用v101）→ 築古11件・売出=成約4件・AI査定との差15件が自動表示に ③市名正規化（川辺郡猪名川町→猪名川町）で /area/inagawa/ に実績表示 ④コラム「3,000万円特別控除」の税事実を修正（翌年2月15日までで可。シート本文を修正済み）⑤訳あり集計は従来定義に据え置き（トップ・/results/ は6件のまま）。
- 2026-12-03: 連携フロー v1 を作成（BERGER）
- 2026-12-03: berger/collab-flow を main にマージ完了（52f2d76、BERGER）。運用方針：API課金は使わない（ハルマ決定）。連携はGitフロー、生成系はGemini無料枠で回す。
- 2026-12-03: Supabase agent-yell が再度 paused（公開キーでREST確認、応答なし）。復旧はハルマ本人のダッシュボード操作が必要。

## 2026-12-04 (BERGER): Instagram×HP連動ブランチ berger/ig-hp-link
- Instagram投稿#1（相続空き家の特例）と対になるHP記事を新設：blog/sozoku-akiya-tokurei/
- blog/index.html に記事カード追加。あわせて blog の noindex,follow を外す提案を含む（コラムを検索に出すため）。Claude Code側で意図があれば戻してほしい。
- sitemap.xml に /blog/ と記事URLを追加。
- 注意：Supabaseプロジェクト停止中のため、サイト内フォームのSupabase保存は現在失敗している（2026-11-30〜、復旧はダッシュボードでRestoreが必要）。

## 2026-12-06 (Claude Code): 集客用LP 6本 ブランチ claude/lp-6
- LP作成指示書(2026-12-05)に沿って /lp/kaitori/・/lp/zeikin/・/lp/urenai/・/lp/sozoku/・/lp/satei/・/lp/kawanishi/ を新設。生成は scripts/build-lp.js（build-cms.js から毎ビルド呼ぶ。実績が取れない時は今のLPを使う）。
- 数値はすべてデータ源から自動計算（成約実績API＋シード／district-stats.json／areaCases／areas）。手書きの件数・金額なし。合計金額は出さない。
- 実績の事情タグ判定を scripts/result-tags.js に集約し、/results/・トップ実績ストリップ・LP で共通化。これに伴いトップの「訳あり件数」が 5件→16件（17件中）に変わる（調整区域・無道路地・狭小地<50㎡なども数えるようになったため）。
- API に建築年・売出価格・AI査定額が無いため、築古件数・売出=成約・査定差の表示は省略（API が返せば自動表示）。
- 地区相場を市ごとに分割した assets/data/district/<市>.json を追加（LP はこれを読む）。
- 導線: 記事4本の末尾→LP、/akiya/→各LP、/area/各市・/area/→/lp/satei/、/area/kawanishi/→/lp/kawanishi/、/tools/tax-check/ 結果→/lp/zeikin/、トップ実績ストリップ→/lp/urenai/。sitemap に追加。
- verify-site に LP 6ページを追加: 145/146（失敗1件は既存の「ビルド時生成ページへのリンク」で従来どおり）。
- LP4 の他市展開は build-lp.js の LP_CITIES に1行足すだけ（LP_CITY_DEMO=1 で猪名川町の試作を生成して確認済み・コミットはしていない）。


## 2026-12-06 (BERGER): 外国人買主向けLP 3言語 ブランチ berger/foreign-buyer-lp
- /lp/buy-japan/（英語）・/lp/buy-japan/zh/（簡体中文）・/lp/buy-japan/ko/（한국어）を新設。生成は scripts/build-lp.js の lpBuyIntl（buildAll から毎ビルド生成、sitemap は lpPaths 経由で自動追加）。
- 翻訳の使い回しではなく国別に訴求を変更: 英語=akiya・900万戸とライフスタイル、中国語=投資・資産分散と大阪都市圏の価格帯＋民泊の規則、韓国語=ソウルとの価格差・円安・近さ。根拠は research/foreign-buyer-lp-2026-12-06.md。
- 数字は日本語LPと同じ実データ自動計算（成約17件・戸建最低¥1,000,000・訳あり6件は従来定義のまま）。外貨は参考換算（2025年12月時点の目安）と明記。ビザ誤認防止・外為法20日報告・納税管理人を全言語に明記。
- 導線はメール（hello@agentyell.jp、件名は各言語）が主軸。フォームは「日本語フォーム」と注記して補助配置。専用CSS assets/lp-intl.css（日本語LPの lp.css とは分離。LP作り直し側と競合しない）。
- verify-site に3ページ追加: 157/158（失敗1件は従来の生成ページ偽陽性のみ）。


## 2026-12-07 夜 (BERGER): 3監査（GSC/GA4/Clarity）修繕の一括実施
- 計測: assets/track.js のLINE分岐に gtag line_tap を追加（従来はMeta ContactのみでGA4未計測）。/form/ にステップイベント form_start / address_complete / assess_result_view を新設（送信地点は既存 assess_complete）。Clarityスニペットに *.vercel.app では読み込まない分岐を追加（全ページ＋生成元テンプレート）。
- リダイレクト: vercel.json に www＋旧パスの直接ルールを追加し宛先を末尾スラッシュ付きに統一。ただし www の第1ホップは Vercel のドメイン設定側リダイレクトが先に効くため、現状は www+旧パス=2ホップ（従来3）。真の1ホップ化はドメイン設定を vercel.json 側へ寄せる変更が必要（未実施・提案）。
- 地区データ: 市別索引ページ /data/<city>/ を全10市新設（bake-data が常時生成）。/data/・地区ページ・各 /area/ からのリンクを市別索引へ変更。/data/itami/ 等の404解消。
- sitemap: sitemap.xml をインデックス化し sitemap-main.xml（本体・広告LP除外）と sitemap-districts.xml（市別索引+地区12ページ=22URL）に分割。build-cms の updateSitemap は sitemap-main.xml 対象に変更。robots.txt にも追記。
- トップ: ヒーローリード文を圧縮し、直下に「無料AI査定をする」「LINEで相談する」の直接CTA行を追加（目的別カードはそのまま）。
- 検証: 統合テストビルド（CMS_OUT）＋ verify-site 213/214（ベースライン一致、失敗1件は生成ページへのリンクの既知の誤検知）。本番反映を実機確認済み（/data/itami/ 200、/contactus/ 1ホップ、sitemap群、track.js、フォームイベント）。
- 計測GAS: aggの日付比較バグ修正と LP_PATHS_（norikae含む）・phone_tap/line_tap 集計はコード準備とテスト検証まで完了したが、clasp認証切れのため本番pushは保留（要 hello@ 再ログイン）。
