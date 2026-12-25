# 夜通し第2弾 監査A：内部リンク孤立＋構造化データ＋OGP（2026-12-26）

対象: `~/workspace/agentyell` の git 追跡 HTML 全件。**修正は一切していない（一覧化のみ）。** 法務文言・title・meta 内容は未変更。

## 方法・定義

- 追跡ファイル: git index を読み取り専用で解析（追跡 809 件中 HTML **282 件**）。未追跡 HTML は対象外。
- 期待URL: `vercel.json` の `cleanUrls:true` + `trailingSlash:true` 前提。`foo/index.html`→`/foo/`、`index.html`→`/`、`404.html`→`/404.html`、その他 `foo.html`→`/foo/`。
- index判定: `<meta name=robots>` に `noindex` があれば noindex、無ければ index可（明示 index 28件／robots無し 203件／noindex 51件）。
- 被リンク: 静的 HTML 内の `<a href>` のみ集計（内部リンク 16,249本、外部 2,533本）。JS生成リンク・フォーム遷移・広告/LINE等の外部流入は数えていない。自己リンク除外、被リンク数は「リンク元ページ数（distinct）」。
- sitemap: `sitemap.xml`（index）→ `sitemap-main.xml` 61件 + `sitemap-districts.xml` 168件 = **229件**。
- JSON-LD: 全 `<script type=application/ld+json>` を JSON パースし、型ごとの必須級フィールド（Article: headline/author/datePublished/image、FAQPage: mainEntity の name/acceptedAnswer.text、BreadcrumbList: position/name/item と連番・末尾=自ページ、Organization等: name/url、Dataset: name/description/url 等）と、内部URLの実在・自己URL一致を検証。
- OGP: `og:title/description/image/url/type` の有無・空、og:url と期待URLの一致、og:image の絶対URL化とファイル実在。

## サマリ（機械集計）

| 項目 | 結果 |
|---|---|
| 追跡HTML | 282（data 202 / blog 19 / area 12 / lp 11 / akiya 7 / lp-ad 6 / その他 25） |
| index可 / noindex | 231 / 51 |
| sitemap登録 | 229（main 61 + districts 168）、重複 0、実ファイル無し 0、noindex混入 0 |
| index可でsitemap未登録 | **2**（research の2件のみ） |
| 被リンク0のindex可ページ（孤立） | **2**（同上 research 2件） |
| トップから到達不能（BFS） | 17（index可 2 + noindex 15）。到達可能な265件は全て深さ2以内 |
| 内部リンク切れ（ページ宛て） | **0**（リダイレクト旧URL宛て 0、http/www混在 0、末尾スラッシュ無し 0、.html宛て 0） |
| canonical | 有 268 / **欠落 14** / 複数 0 / 期待URL不一致 0 / 重複 0（全て https://agentyell.jp 形式） |
| OGP 5項目 | 各項目とも有 268 / **欠落 14**（同一14件）。og:url不一致 0、og:image相対URL 0、画像ファイル欠落 0 |
| title / meta description | title欠落 0・index可で重複 0。description欠落 **12**・重複 0 |
| JSON-LD | 有 266ページ（計497ブロック）/ 無 **16**。**パースエラー 0** |

## 優先度つき所見（直すかは親判断。安全に直せる候補に◎）

### P1
1. **research の2件が index可・孤立・sitemap未登録・canonical/OGP/JSON-LD全欠落**。`.vercelignore` の除外対象でもないため本番公開状態。
   - `research/case-round6-preview.html`（title「第6回 HP反映プレビュー（未公開）」、descriptionも欠落）→ ◎ `noindex,nofollow` 付与、またはデプロイ除外／削除が安全側。
   - `research/caremanager-jikka-card-2026-12-15.html`（ケアマネ向け相談カード。配布用なら意図的公開の可能性）→ 意図確認のうえ、公開継続なら ◎ canonical+OGP補完、配布限定なら ◎ noindex。
2. ◎ **`tools/tax-check/index.html` のJSON-LD自己URL誤り**: WebPage `url` と BreadcrumbList 末尾 `item` がどちらも `https://agentyell.jp/privacy/`（コピペ残り）。自ページ `/tools/tax-check/` への2か所置換のみで直る。被リンク元249ページの主要ページなので影響は相対的に大きい。

### P2
3. ◎ **`taiken/index.html` にJSON-LD無し**。index可・sitemap登録・被リンク7元の主要導線で、JSON-LD無しは research 2件を除くとここだけ。WebPage+BreadcrumbList の追加候補（FAQは表示内容と一致する場合のみ）。
4. ◎ **blog Article 14件で publisher Organization に `url` 欠落**（下記一覧）。あわせて同一ページ内で `@id=https://agentyell.jp/#business` が2回定義され、author.worksFor（name=合同会社エージェントエール、url有）と publisher（name=AGEnt-YeLL エージェントエール、url無・logo有）で name が食い違う。テンプレート側で publisher に url 追加＋name統一が安全。

### P3（大半は意図的と推定。確認のみ）
5. canonical/OGP欠落14件は、上記 research 2件を除く12件が全て noindex（404・app×2・liff・line-admin・lp-ad×6・progress）。検索面の問題なし。ただし **lp-ad 6件は description も欠落**しており、LINE/SNS共有時の見え方は無指定。広告LPの共有想定があるなら ◎ OGP+description補完、無ければ現状維持で可。404/app/liff/line-admin/progress は補完不要と判断。
6. `partners/index.html` は index可・sitemap登録だが被リンク元が `for-agent/index.html` の1件のみ（index可で被リンク1はここだけ）。◎ フッター等の導線追加候補。
7. Dataset の入れ子 `isBasedOn`（国交省データ）202件は name/url のみで description 欠落。トップ側Dataset（202件）は name/description/url/creator/dateModified/isBasedOn 全て有。入れ子はリッチリザルト対象でないと推定され、202件一括変更の価値は低い（生成器を触る機会があれば）。
8. ◎ `staff/koji/index.html`: hasCredential.recognizedBy の Organization に `url` 欠落（1件のみ、軽微）。
9. 意図確認のみ（エラー扱いしない）: `terms/index.html` は noindex だが被リンク元248ページ、`lp/satei/index.html` は noindex だが被リンク元12ページ（area系から）。sitemapからは正しく除外済み。data の noindex 33市区町村は index可ページから各4〜9元の被リンクがあり canonical/OGP/JSON-LD完備（小規模地区の意図的noindexと整合）。
10. 参考（範囲外）: og:image:width/height 有は34件のみ、twitter:card 有は34件のみ。OGP本体が有るため X 等はOGPへフォールバックする。必須ではない。

## 詳細

### 1. sitemap / index・noindex

- index可 231 件中 sitemap登録 229 件、未登録 2 件（research 2件）。noindex 51 件は全て sitemap 未登録で正しい。sitemap側の重複・実ファイル無しは0。
- 内訳: data 202件（ハブ1+府県6+市区町村/地区195）= index可169（ハブはmain、府県+市区町村162はdistricts 168件と一致）/ noindex 33。lp 11件 = index可7（全てsitemap有）/ noindex 4（baikyaku-zeikin・kawanishi・satei・sozoku）。lp-ad 6件は全て noindex,nofollow。
- noindex全51件: 404、app×2、data 33市区町村、liff、line-admin、links、lp-ad×6、lp×4、progress、terms。

### 2. 内部リンク孤立・リンク切れ

- 被リンク0のindex可: research 2件のみ。被リンク1のindex可: partners のみ。被リンクが noindex ページのみの index可: 0件。
- トップ起点BFS到達不能17件 = research 2件（index可）+ 404・app×2（相互リンクのみの閉じた2件）・liff・line-admin・lp-ad×6・lp の baikyaku-zeikin/kawanishi/sozoku・progress（noindex 15件）。広告LP・管理系は外部流入前提と推定。
- 内部リンク切れ0、旧URL（vercel.json redirects の source）宛てリンク0、形式ゆれ（http/www/末尾スラッシュ無し/.html）0。リンク衛生は良好。
- index可→noindex へのリンクは terms（215元）・lp/satei（12元）・data noindex市区町村（各4〜9元）・links（1元）。noindex,follow 前提なら問題なし。

### 3. canonical

- 欠落14件（不一致・複数・重複は0）:
- `404.html`
- `app/index.html`
- `app/media/index.html`
- `liff/index.html`
- `line-admin/index.html`
- `lp-ad/akiya-hochi/index.html`
- `lp-ad/akiya-kaitori/index.html`
- `lp-ad/nimotsu-sonomama/index.html`
- `lp-ad/sozoku-jikka/index.html`
- `lp-ad/urenai-ie/index.html`
- `lp-ad/zeikin-fuan/index.html`
- `progress/index.html`
- `research/caremanager-jikka-card-2026-12-15.html`
- `research/case-round6-preview.html`

### 4. OGP

- og:title/description/image/url/type は各268件有・14件欠落で、欠落集合は canonical欠落14件と完全一致（全項目同時欠落）。og:type 内訳: website 253 / article 14 / profile 1（staff/koji）/ 欠落14。og:image は共通 `/assets/og.png` 243件＋個別画像25件、全て絶対URL・ファイル実在。og:title≠title は9件、og:description≠meta description は3件（意図的な書き分けの可能性があり、内容は未判定）。

### 5. JSON-LD

- 266ページ・497ブロック、パースエラー0。型の出現: ListItem 976 / Dataset 404（トップ202+入れ子202）/ BreadcrumbList 265 / Organization 232 / Question・Answer 各133 / FAQPage 18ページ / RealEstateAgent 16 / Person 16 / Article 14 / WebPage 6 ほか。
- BreadcrumbList 265件: position連番は全て正常、末尾item≠自ページは tools/tax-check の1件のみ。FAQPage 18ページ・133問: name/acceptedAnswer.text 欠落0。Article 14件: headline/author/datePublished/dateModified/image/mainEntityOfPage 全て有、日付形式正常。Dataset トップ202件: 必須級フィールド完備。JSON-LD内の内部URL・画像URLの実在欠落0。
- 必須級欠落: blog 14件の publisher Organization url（下記）、staff/koji の recognizedBy Organization url 1件、Dataset入れ子 description 202件（P3-7）。@type/@context欠落0。
- ld_issues 検出ページ（15件）:
  - `blog/jusho-henko-touki-gimuka/index.html`: #2 Organization $.publisher: url欠落
  - `blog/kaitori-chukai-1/index.html`: #2 Organization $.publisher: url欠落
  - `blog/kaitori-chukai-2/index.html`: #2 Organization $.publisher: url欠落
  - `blog/kanri-choice/index.html`: #2 Organization $.publisher: url欠落
  - `blog/kanri-fuzen/index.html`: #2 Organization $.publisher: url欠落
  - `blog/kanri-keiyaku/index.html`: #2 Organization $.publisher: url欠落
  - `blog/kanri-kihon/index.html`: #2 Organization $.publisher: url欠落
  - `blog/kanri-matome/index.html`: #2 Organization $.publisher: url欠落
  - `blog/kanri-souba/index.html`: #2 Organization $.publisher: url欠落
  - `blog/kanri-sozokumae/index.html`: #2 Organization $.publisher: url欠落
  - `blog/kanri-tsugi/index.html`: #2 Organization $.publisher: url欠落
  - `blog/souzoku-tochi-kokko-kizoku/index.html`: #2 Organization $.publisher: url欠落
  - `blog/sozoku-tokurei/index.html`: #2 Organization $.publisher: url欠落
  - `blog/zeikin-6bai/index.html`: #2 Organization $.publisher: url欠落
  - `staff/koji/index.html`: #1 Organization $.hasCredential[0].recognizedBy: url欠落
- JSON-LD無し16件:
- `404.html`
- `app/index.html`
- `app/media/index.html`
- `liff/index.html`
- `line-admin/index.html`
- `links/index.html`
- `lp-ad/akiya-hochi/index.html`
- `lp-ad/akiya-kaitori/index.html`
- `lp-ad/nimotsu-sonomama/index.html`
- `lp-ad/sozoku-jikka/index.html`
- `lp-ad/urenai-ie/index.html`
- `lp-ad/zeikin-fuan/index.html`
- `progress/index.html`
- `research/caremanager-jikka-card-2026-12-15.html`
- `research/case-round6-preview.html`
- `taiken/index.html`

### 6. title / description（参考集計のみ、内容未変更）
- title欠落0、index可でのtitle重複0・description重複0。description欠落12件:
- `app/index.html`
- `app/media/index.html`
- `liff/index.html`
- `line-admin/index.html`
- `lp-ad/akiya-hochi/index.html`
- `lp-ad/akiya-kaitori/index.html`
- `lp-ad/nimotsu-sonomama/index.html`
- `lp-ad/sozoku-jikka/index.html`
- `lp-ad/urenai-ie/index.html`
- `lp-ad/zeikin-fuan/index.html`
- `progress/index.html`
- `research/case-round6-preview.html`

## 付録A: 何らかのフラグが立つページ（要確認集合）

| ファイル | index | sitemap | 被リンク元 | canonical | OGP欠落 | JSON-LD | 備考 |
|---|---|---|---|---|---|---|---|
| `404.html` | noindex | 無 | 0 | 欠落 | 5 | 0 | canonical欠落, OGP5欠落, LD無し |
| `app/index.html` | noindex | 無 | 1 | 欠落 | 5 | 0 | canonical欠落, OGP5欠落, LD無し |
| `app/media/index.html` | noindex | 無 | 1 | 欠落 | 5 | 0 | canonical欠落, OGP5欠落, LD無し |
| `blog/jusho-henko-touki-gimuka/index.html` | index可 | 有 | 6 | 有 | 0 | 2 | LD必須欠落 |
| `blog/kaitori-chukai-1/index.html` | index可 | 有 | 14 | 有 | 0 | 2 | LD必須欠落 |
| `blog/kaitori-chukai-2/index.html` | index可 | 有 | 10 | 有 | 0 | 2 | LD必須欠落 |
| `blog/kanri-choice/index.html` | index可 | 有 | 3 | 有 | 0 | 2 | LD必須欠落 |
| `blog/kanri-fuzen/index.html` | index可 | 有 | 4 | 有 | 0 | 2 | LD必須欠落 |
| `blog/kanri-keiyaku/index.html` | index可 | 有 | 9 | 有 | 0 | 2 | LD必須欠落 |
| `blog/kanri-kihon/index.html` | index可 | 有 | 4 | 有 | 0 | 2 | LD必須欠落 |
| `blog/kanri-matome/index.html` | index可 | 有 | 11 | 有 | 0 | 2 | LD必須欠落 |
| `blog/kanri-souba/index.html` | index可 | 有 | 7 | 有 | 0 | 2 | LD必須欠落 |
| `blog/kanri-sozokumae/index.html` | index可 | 有 | 9 | 有 | 0 | 2 | LD必須欠落 |
| `blog/kanri-tsugi/index.html` | index可 | 有 | 9 | 有 | 0 | 2 | LD必須欠落 |
| `blog/souzoku-tochi-kokko-kizoku/index.html` | index可 | 有 | 6 | 有 | 0 | 2 | LD必須欠落 |
| `blog/sozoku-tokurei/index.html` | index可 | 有 | 7 | 有 | 0 | 2 | LD必須欠落 |
| `blog/zeikin-6bai/index.html` | index可 | 有 | 9 | 有 | 0 | 2 | LD必須欠落 |
| `liff/index.html` | noindex | 無 | 0 | 欠落 | 5 | 0 | canonical欠落, OGP5欠落, LD無し |
| `line-admin/index.html` | noindex | 無 | 0 | 欠落 | 5 | 0 | canonical欠落, OGP5欠落, LD無し |
| `links/index.html` | noindex | 無 | 1 | 有 | 0 | 0 | LD無し |
| `lp-ad/akiya-hochi/index.html` | noindex | 無 | 0 | 欠落 | 5 | 0 | canonical欠落, OGP5欠落, LD無し |
| `lp-ad/akiya-kaitori/index.html` | noindex | 無 | 0 | 欠落 | 5 | 0 | canonical欠落, OGP5欠落, LD無し |
| `lp-ad/nimotsu-sonomama/index.html` | noindex | 無 | 0 | 欠落 | 5 | 0 | canonical欠落, OGP5欠落, LD無し |
| `lp-ad/sozoku-jikka/index.html` | noindex | 無 | 0 | 欠落 | 5 | 0 | canonical欠落, OGP5欠落, LD無し |
| `lp-ad/urenai-ie/index.html` | noindex | 無 | 0 | 欠落 | 5 | 0 | canonical欠落, OGP5欠落, LD無し |
| `lp-ad/zeikin-fuan/index.html` | noindex | 無 | 0 | 欠落 | 5 | 0 | canonical欠落, OGP5欠落, LD無し |
| `partners/index.html` | index可 | 有 | 1 | 有 | 0 | 1 | 被リンク1 |
| `progress/index.html` | noindex | 無 | 0 | 欠落 | 5 | 0 | canonical欠落, OGP5欠落, LD無し |
| `research/caremanager-jikka-card-2026-12-15.html` | index可 | 無 | 0 | 欠落 | 5 | 0 | 孤立index可, sitemap未登録, canonical欠落, OGP5欠落, LD無し |
| `research/case-round6-preview.html` | index可 | 無 | 0 | 欠落 | 5 | 0 | 孤立index可, sitemap未登録, canonical欠落, OGP5欠落, LD無し |
| `staff/koji/index.html` | index可 | 有 | 248 | 有 | 0 | 2 | LD必須欠落 |
| `taiken/index.html` | index可 | 有 | 7 | 有 | 0 | 0 | LD無し |
| `tools/tax-check/index.html` | index可 | 有 | 249 | 有 | 0 | 1 | LD自己URL誤り(/privacy/) |

## 付録B: 全282件インベントリ

| ファイル | URL | index | sitemap | 被リンク元 | canonical | OGP欠落数 | LD数 | LD型（重複除く） |
|---|---|---|---|---|---|---|---|---|
| `404.html` | `/404.html` | noindex | 無 | 0 | 欠落 | 5 | 0 | - |
| `about/index.html` | `/about/` | index可 | 有 | 263 | OK | 0 | 1 | AdministrativeArea, BreadcrumbList, EducationalOccupationalCredential, ListItem, OpeningHoursSpecification, Person, PostalAddress, RealEstateAgent |
| `akiya/index.html` | `/akiya/` | index可 | 有 | 258 | OK | 0 | 2 | Answer, BreadcrumbList, FAQPage, ListItem, Question |
| `akiya/kanri/index.html` | `/akiya/kanri/` | index可 | 有 | 5 | OK | 0 | 1 | Answer, BreadcrumbList, FAQPage, ListItem, Question |
| `akiya/kyoyu-meigi/index.html` | `/akiya/kyoyu-meigi/` | index可 | 有 | 4 | OK | 0 | 1 | Answer, BreadcrumbList, FAQPage, ListItem, Question |
| `akiya/saikenchiku-fuka/index.html` | `/akiya/saikenchiku-fuka/` | index可 | 有 | 2 | OK | 0 | 1 | Answer, BreadcrumbList, FAQPage, ListItem, Question |
| `akiya/shien-hojin/index.html` | `/akiya/shien-hojin/` | index可 | 有 | 3 | OK | 0 | 1 | Answer, BreadcrumbList, FAQPage, ListItem, Question |
| `akiya/sozoku-touki-miryo/index.html` | `/akiya/sozoku-touki-miryo/` | index可 | 有 | 4 | OK | 0 | 1 | Answer, BreadcrumbList, FAQPage, ListItem, Question |
| `akiya/zanchibutsu/index.html` | `/akiya/zanchibutsu/` | index可 | 有 | 4 | OK | 0 | 1 | Answer, BreadcrumbList, FAQPage, ListItem, Question |
| `app/index.html` | `/app/` | noindex | 無 | 1 | 欠落 | 5 | 0 | - |
| `app/media/index.html` | `/app/media/` | noindex | 無 | 1 | 欠落 | 5 | 0 | - |
| `area/amagasaki/index.html` | `/area/amagasaki/` | index可 | 有 | 249 | OK | 0 | 2 | AdministrativeArea, Answer, BreadcrumbList, City, FAQPage, ListItem, OpeningHoursSpecification, PostalAddress, Question, RealEstateAgent |
| `area/ikeda/index.html` | `/area/ikeda/` | index可 | 有 | 248 | OK | 0 | 2 | AdministrativeArea, Answer, BreadcrumbList, City, FAQPage, ListItem, OpeningHoursSpecification, PostalAddress, Question, RealEstateAgent |
| `area/inagawa/index.html` | `/area/inagawa/` | index可 | 有 | 249 | OK | 0 | 2 | AdministrativeArea, Answer, BreadcrumbList, City, FAQPage, ListItem, OpeningHoursSpecification, PostalAddress, Question, RealEstateAgent |
| `area/index.html` | `/area/` | index可 | 有 | 257 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `area/itami/index.html` | `/area/itami/` | index可 | 有 | 249 | OK | 0 | 2 | AdministrativeArea, Answer, BreadcrumbList, City, FAQPage, ListItem, OpeningHoursSpecification, PostalAddress, Question, RealEstateAgent |
| `area/kawanishi/index.html` | `/area/kawanishi/` | index可 | 有 | 250 | OK | 0 | 2 | AdministrativeArea, Answer, BreadcrumbList, City, FAQPage, ListItem, OpeningHoursSpecification, PostalAddress, Question, RealEstateAgent |
| `area/kobe/index.html` | `/area/kobe/` | index可 | 有 | 249 | OK | 0 | 2 | AdministrativeArea, Answer, BreadcrumbList, City, FAQPage, ListItem, OpeningHoursSpecification, PostalAddress, Question, RealEstateAgent |
| `area/kyoto/index.html` | `/area/kyoto/` | index可 | 有 | 249 | OK | 0 | 2 | AdministrativeArea, Answer, BreadcrumbList, City, FAQPage, ListItem, OpeningHoursSpecification, PostalAddress, Question, RealEstateAgent |
| `area/neyagawa/index.html` | `/area/neyagawa/` | index可 | 有 | 248 | OK | 0 | 2 | AdministrativeArea, Answer, BreadcrumbList, City, FAQPage, ListItem, OpeningHoursSpecification, PostalAddress, Question, RealEstateAgent |
| `area/nishinomiya/index.html` | `/area/nishinomiya/` | index可 | 有 | 249 | OK | 0 | 2 | AdministrativeArea, Answer, BreadcrumbList, City, FAQPage, ListItem, OpeningHoursSpecification, PostalAddress, Question, RealEstateAgent |
| `area/osaka/index.html` | `/area/osaka/` | index可 | 有 | 249 | OK | 0 | 2 | AdministrativeArea, Answer, BreadcrumbList, City, FAQPage, ListItem, OpeningHoursSpecification, PostalAddress, Question, RealEstateAgent |
| `area/takarazuka/index.html` | `/area/takarazuka/` | index可 | 有 | 249 | OK | 0 | 2 | AdministrativeArea, Answer, BreadcrumbList, City, FAQPage, ListItem, OpeningHoursSpecification, PostalAddress, Question, RealEstateAgent |
| `blog/area/kawanishi/index.html` | `/blog/area/kawanishi/` | index可 | 有 | 20 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `blog/c/akiya/index.html` | `/blog/c/akiya/` | index可 | 有 | 10 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `blog/c/soudan/index.html` | `/blog/c/soudan/` | index可 | 有 | 12 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `blog/c/tax/index.html` | `/blog/c/tax/` | index可 | 有 | 9 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `blog/index.html` | `/blog/` | index可 | 有 | 249 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `blog/jusho-henko-touki-gimuka/index.html` | `/blog/jusho-henko-touki-gimuka/` | index可 | 有 | 6 | OK | 0 | 2 | Article, BreadcrumbList, ImageObject, ListItem, Organization, Person |
| `blog/kaitori-chukai-1/index.html` | `/blog/kaitori-chukai-1/` | index可 | 有 | 14 | OK | 0 | 2 | Article, BreadcrumbList, ImageObject, ListItem, Organization, Person |
| `blog/kaitori-chukai-2/index.html` | `/blog/kaitori-chukai-2/` | index可 | 有 | 10 | OK | 0 | 2 | Article, BreadcrumbList, ImageObject, ListItem, Organization, Person |
| `blog/kanri-choice/index.html` | `/blog/kanri-choice/` | index可 | 有 | 3 | OK | 0 | 2 | Article, BreadcrumbList, ImageObject, ListItem, Organization, Person |
| `blog/kanri-fuzen/index.html` | `/blog/kanri-fuzen/` | index可 | 有 | 4 | OK | 0 | 2 | Article, BreadcrumbList, ImageObject, ListItem, Organization, Person |
| `blog/kanri-keiyaku/index.html` | `/blog/kanri-keiyaku/` | index可 | 有 | 9 | OK | 0 | 2 | Article, BreadcrumbList, ImageObject, ListItem, Organization, Person |
| `blog/kanri-kihon/index.html` | `/blog/kanri-kihon/` | index可 | 有 | 4 | OK | 0 | 2 | Article, BreadcrumbList, ImageObject, ListItem, Organization, Person |
| `blog/kanri-matome/index.html` | `/blog/kanri-matome/` | index可 | 有 | 11 | OK | 0 | 2 | Article, BreadcrumbList, ImageObject, ListItem, Organization, Person |
| `blog/kanri-souba/index.html` | `/blog/kanri-souba/` | index可 | 有 | 7 | OK | 0 | 2 | Article, BreadcrumbList, ImageObject, ListItem, Organization, Person |
| `blog/kanri-sozokumae/index.html` | `/blog/kanri-sozokumae/` | index可 | 有 | 9 | OK | 0 | 2 | Article, BreadcrumbList, ImageObject, ListItem, Organization, Person |
| `blog/kanri-tsugi/index.html` | `/blog/kanri-tsugi/` | index可 | 有 | 9 | OK | 0 | 2 | Article, BreadcrumbList, ImageObject, ListItem, Organization, Person |
| `blog/souzoku-tochi-kokko-kizoku/index.html` | `/blog/souzoku-tochi-kokko-kizoku/` | index可 | 有 | 6 | OK | 0 | 2 | Article, BreadcrumbList, ImageObject, ListItem, Organization, Person |
| `blog/sozoku-tokurei/index.html` | `/blog/sozoku-tokurei/` | index可 | 有 | 7 | OK | 0 | 2 | Article, BreadcrumbList, ImageObject, ListItem, Organization, Person |
| `blog/zeikin-6bai/index.html` | `/blog/zeikin-6bai/` | index可 | 有 | 9 | OK | 0 | 2 | Article, BreadcrumbList, ImageObject, ListItem, Organization, Person |
| `buyer/index.html` | `/buyer/` | index可 | 有 | 248 | OK | 0 | 2 | BreadcrumbList, ContactPoint, ListItem, PostalAddress, RealEstateAgent |
| `data/aioi/index.html` | `/data/aioi/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/aisho/index.html` | `/data/aisho/` | index可 | 有 | 8 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/akashi/index.html` | `/data/akashi/` | index可 | 有 | 9 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/ako/index.html` | `/data/ako/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/amagasaki/index.html` | `/data/amagasaki/` | index可 | 有 | 11 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/amagasaki/osho-nishimachi/index.html` | `/data/amagasaki/osho-nishimachi/` | index可 | 有 | 13 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/ando/index.html` | `/data/ando/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/arida/index.html` | `/data/arida/` | index可 | 有 | 9 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/aridagawa/index.html` | `/data/aridagawa/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/asago/index.html` | `/data/asago/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/ashiya/index.html` | `/data/ashiya/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/asuka/index.html` | `/data/asuka/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/awaji/index.html` | `/data/awaji/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/ayabe/index.html` | `/data/ayabe/` | index可 | 有 | 9 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/chihayaakasaka/index.html` | `/data/chihayaakasaka/` | noindex | 無 | 6 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/daito/index.html` | `/data/daito/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/fujiidera/index.html` | `/data/fujiidera/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/fukuchiyama/index.html` | `/data/fukuchiyama/` | index可 | 有 | 7 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/fukusaki/index.html` | `/data/fukusaki/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/gobo/index.html` | `/data/gobo/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/gojo/index.html` | `/data/gojo/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/gose/index.html` | `/data/gose/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/habikino/index.html` | `/data/habikino/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/hannan/index.html` | `/data/hannan/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/harima/index.html` | `/data/harima/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/hashimoto/index.html` | `/data/hashimoto/` | index可 | 有 | 8 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/heguri/index.html` | `/data/heguri/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/hidaka/index.html` | `/data/hidaka/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/hidakagawa/index.html` | `/data/hidakagawa/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/higashiomi/index.html` | `/data/higashiomi/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/higashiosaka/index.html` | `/data/higashiosaka/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/higashiyoshino/index.html` | `/data/higashiyoshino/` | noindex | 無 | 6 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/hikone/index.html` | `/data/hikone/` | index可 | 有 | 7 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/himeji/index.html` | `/data/himeji/` | index可 | 有 | 7 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/hino/index.html` | `/data/hino/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/hirakata/index.html` | `/data/hirakata/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/hirogawa/index.html` | `/data/hirogawa/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/ibaraki/index.html` | `/data/ibaraki/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/ide/index.html` | `/data/ide/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/ikaruga/index.html` | `/data/ikaruga/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/ikeda/index.html` | `/data/ikeda/` | index可 | 有 | 11 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/ikoma/index.html` | `/data/ikoma/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/inagawa/index.html` | `/data/inagawa/` | index可 | 有 | 12 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/inami/index.html` | `/data/inami/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/index.html` | `/data/` | index可 | 有 | 249 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/innami/index.html` | `/data/innami/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/itami/index.html` | `/data/itami/` | index可 | 有 | 12 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/iwade/index.html` | `/data/iwade/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/izumi/index.html` | `/data/izumi/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/izumiotsu/index.html` | `/data/izumiotsu/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/izumisano/index.html` | `/data/izumisano/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/joyo/index.html` | `/data/joyo/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kadoma/index.html` | `/data/kadoma/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kainan/index.html` | `/data/kainan/` | index可 | 有 | 7 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kaizuka/index.html` | `/data/kaizuka/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kakogawa/index.html` | `/data/kakogawa/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kameoka/index.html` | `/data/kameoka/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kami/index.html` | `/data/kami/` | noindex | 無 | 7 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kamigori/index.html` | `/data/kamigori/` | index可 | 有 | 9 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kamikawa/index.html` | `/data/kamikawa/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kamitonda/index.html` | `/data/kamitonda/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kanan/index.html` | `/data/kanan/` | noindex | 無 | 7 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kanmaki/index.html` | `/data/kanmaki/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kasai/index.html` | `/data/kasai/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kashiba/index.html` | `/data/kashiba/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kashihara/index.html` | `/data/kashihara/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kashiwara/index.html` | `/data/kashiwara/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/katano/index.html` | `/data/katano/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kato/index.html` | `/data/kato/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/katsuragi-wakayama/index.html` | `/data/katsuragi-wakayama/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/katsuragi/index.html` | `/data/katsuragi/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kawachinagano/index.html` | `/data/kawachinagano/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kawai/index.html` | `/data/kawai/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kawanishi-nara/index.html` | `/data/kawanishi-nara/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kawanishi/higashi-tada/index.html` | `/data/kawanishi/higashi-tada/` | index可 | 有 | 13 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kawanishi/hiuchi/index.html` | `/data/kawanishi/hiuchi/` | index可 | 有 | 14 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kawanishi/index.html` | `/data/kawanishi/` | index可 | 有 | 36 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kawanishi/kamo/index.html` | `/data/kawanishi/kamo/` | index可 | 有 | 13 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kawanishi/kushiro/index.html` | `/data/kawanishi/kushiro/` | index可 | 有 | 13 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kawanishi/minami-hanayashiki/index.html` | `/data/kawanishi/minami-hanayashiki/` | index可 | 有 | 14 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kawanishi/nishitada/index.html` | `/data/kawanishi/nishitada/` | index可 | 有 | 14 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kawanishi/seiwadai-higashi/index.html` | `/data/kawanishi/seiwadai-higashi/` | index可 | 有 | 13 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kawanishi/seiwadai-nishi/index.html` | `/data/kawanishi/seiwadai-nishi/` | index可 | 有 | 30 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kawanishi/tadain/index.html` | `/data/kawanishi/tadain/` | index可 | 有 | 14 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kimino/index.html` | `/data/kimino/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kinokawa/index.html` | `/data/kinokawa/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kishiwada/index.html` | `/data/kishiwada/` | index可 | 有 | 8 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kizugawa/index.html` | `/data/kizugawa/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kobe/index.html` | `/data/kobe/` | index可 | 有 | 8 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/koka/index.html` | `/data/koka/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/konan/index.html` | `/data/konan/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/koryo/index.html` | `/data/koryo/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kozagawa/index.html` | `/data/kozagawa/` | noindex | 無 | 7 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kudoyama/index.html` | `/data/kudoyama/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kumatori/index.html` | `/data/kumatori/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kumiyama/index.html` | `/data/kumiyama/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kusatsu/index.html` | `/data/kusatsu/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kushimoto/index.html` | `/data/kushimoto/` | index可 | 有 | 6 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kyotamba/index.html` | `/data/kyotamba/` | index可 | 有 | 7 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kyotanabe/index.html` | `/data/kyotanabe/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kyotango/index.html` | `/data/kyotango/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kyoto/higashiyama-fukuine-kakinomotocho/index.html` | `/data/kyoto/higashiyama-fukuine-kakinomotocho/` | index可 | 有 | 13 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/kyoto/index.html` | `/data/kyoto/` | index可 | 有 | 9 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/maibara/index.html` | `/data/maibara/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/maizuru/index.html` | `/data/maizuru/` | index可 | 有 | 8 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/matsubara/index.html` | `/data/matsubara/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/mihama/index.html` | `/data/mihama/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/miki/index.html` | `/data/miki/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/minabe/index.html` | `/data/minabe/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/minamiawaji/index.html` | `/data/minamiawaji/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/minamiyamashiro/index.html` | `/data/minamiyamashiro/` | noindex | 無 | 8 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/minoh/index.html` | `/data/minoh/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/misaki/index.html` | `/data/misaki/` | index可 | 有 | 9 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/mitsue/index.html` | `/data/mitsue/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/miyake/index.html` | `/data/miyake/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/miyazu/index.html` | `/data/miyazu/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/moriguchi/index.html` | `/data/moriguchi/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/moriyama/index.html` | `/data/moriyama/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/muko/index.html` | `/data/muko/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/nachikatsuura/index.html` | `/data/nachikatsuura/` | index可 | 有 | 9 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/nagahama/index.html` | `/data/nagahama/` | index可 | 有 | 8 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/nagaokakyo/index.html` | `/data/nagaokakyo/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/nantan/index.html` | `/data/nantan/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/nara/index.html` | `/data/nara/` | index可 | 有 | 6 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/neyagawa/index.html` | `/data/neyagawa/` | index可 | 有 | 12 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/nishinomiya/index.html` | `/data/nishinomiya/` | index可 | 有 | 12 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/nishiwaki/index.html` | `/data/nishiwaki/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/nose/index.html` | `/data/nose/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/oji/index.html` | `/data/oji/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/omihachiman/index.html` | `/data/omihachiman/` | index可 | 有 | 9 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/ono/index.html` | `/data/ono/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/osaka/ikuno-tsuruhashi/index.html` | `/data/osaka/ikuno-tsuruhashi/` | index可 | 有 | 14 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/osaka/index.html` | `/data/osaka/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/osakasayama/index.html` | `/data/osakasayama/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/otsu/index.html` | `/data/otsu/` | index可 | 有 | 6 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/oyamazaki/index.html` | `/data/oyamazaki/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/oyodo/index.html` | `/data/oyodo/` | index可 | 有 | 9 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/pref/hyogo/index.html` | `/data/pref/hyogo/` | index可 | 有 | 46 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/pref/kyoto/index.html` | `/data/pref/kyoto/` | index可 | 有 | 30 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/pref/nara/index.html` | `/data/pref/nara/` | index可 | 有 | 36 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/pref/osaka/index.html` | `/data/pref/osaka/` | index可 | 有 | 49 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/pref/shiga/index.html` | `/data/pref/shiga/` | index可 | 有 | 24 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/pref/wakayama/index.html` | `/data/pref/wakayama/` | index可 | 有 | 34 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/ritto/index.html` | `/data/ritto/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/ryuo/index.html` | `/data/ryuo/` | noindex | 無 | 9 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/sakai/index.html` | `/data/sakai/` | index可 | 有 | 7 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/sakurai/index.html` | `/data/sakurai/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/sanda/index.html` | `/data/sanda/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/sango/index.html` | `/data/sango/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/sayo/index.html` | `/data/sayo/` | noindex | 無 | 8 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/seika/index.html` | `/data/seika/` | index可 | 有 | 9 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/sennan/index.html` | `/data/sennan/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/settsu/index.html` | `/data/settsu/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/shijonawate/index.html` | `/data/shijonawate/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/shimamoto/index.html` | `/data/shimamoto/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/shimoichi/index.html` | `/data/shimoichi/` | noindex | 無 | 8 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/shingu/index.html` | `/data/shingu/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/shinonsen/index.html` | `/data/shinonsen/` | noindex | 無 | 6 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/shirahama/index.html` | `/data/shirahama/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/shiso/index.html` | `/data/shiso/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/suita/index.html` | `/data/suita/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/sumoto/index.html` | `/data/sumoto/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/susami/index.html` | `/data/susami/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/tadaoka/index.html` | `/data/tadaoka/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/taga/index.html` | `/data/taga/` | noindex | 無 | 6 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/taiji/index.html` | `/data/taiji/` | noindex | 無 | 8 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/taishi-hyogo/index.html` | `/data/taishi-hyogo/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/taishi-osaka/index.html` | `/data/taishi-osaka/` | index可 | 有 | 8 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/tajiri/index.html` | `/data/tajiri/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/taka/index.html` | `/data/taka/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/takaishi/index.html` | `/data/takaishi/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/takarazuka/index.html` | `/data/takarazuka/` | index可 | 有 | 12 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/takasago/index.html` | `/data/takasago/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/takashima/index.html` | `/data/takashima/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/takatori/index.html` | `/data/takatori/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/takatsuki/index.html` | `/data/takatsuki/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/tamba/index.html` | `/data/tamba/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/tambasasayama/index.html` | `/data/tambasasayama/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/tanabe/index.html` | `/data/tanabe/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/tatsuno/index.html` | `/data/tatsuno/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/tawaramoto/index.html` | `/data/tawaramoto/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/tenkawa/index.html` | `/data/tenkawa/` | noindex | 無 | 7 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/tenri/index.html` | `/data/tenri/` | index可 | 有 | 9 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/tondabayashi/index.html` | `/data/tondabayashi/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/toyonaka/index.html` | `/data/toyonaka/` | index可 | 有 | 9 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/toyono/index.html` | `/data/toyono/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/toyooka/index.html` | `/data/toyooka/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/toyosato/index.html` | `/data/toyosato/` | index可 | 有 | 7 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/uda/index.html` | `/data/uda/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/uji/index.html` | `/data/uji/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/ujitawara/index.html` | `/data/ujitawara/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/wakayama/index.html` | `/data/wakayama/` | index可 | 有 | 6 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/wazuka/index.html` | `/data/wazuka/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/yabu/index.html` | `/data/yabu/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/yamatokoriyama/index.html` | `/data/yamatokoriyama/` | index可 | 有 | 8 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/yamatotakada/index.html` | `/data/yamatotakada/` | index可 | 有 | 7 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/yao/index.html` | `/data/yao/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/yasu/index.html` | `/data/yasu/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/yawata/index.html` | `/data/yawata/` | index可 | 有 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/yosano/index.html` | `/data/yosano/` | index可 | 有 | 6 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/yuasa/index.html` | `/data/yuasa/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `data/yura/index.html` | `/data/yura/` | noindex | 無 | 10 | OK | 0 | 2 | BreadcrumbList, Dataset, ListItem, Organization |
| `for-agent/index.html` | `/for-agent/` | index可 | 有 | 248 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `form/index.html` | `/form/` | index可 | 有 | 254 | OK | 0 | 1 | BreadcrumbList, ListItem, WebPage |
| `index.html` | `/` | index可 | 有 | 268 | OK | 0 | 1 | AdministrativeArea, GeoCoordinates, OpeningHoursSpecification, PostalAddress, RealEstateAgent |
| `liff/index.html` | `/liff/` | noindex | 無 | 0 | 欠落 | 5 | 0 | - |
| `line-admin/index.html` | `/line-admin/` | noindex | 無 | 0 | 欠落 | 5 | 0 | - |
| `links/index.html` | `/links/` | noindex | 無 | 1 | OK | 0 | 0 | - |
| `lp-ad/akiya-hochi/index.html` | `/lp-ad/akiya-hochi/` | noindex | 無 | 0 | 欠落 | 5 | 0 | - |
| `lp-ad/akiya-kaitori/index.html` | `/lp-ad/akiya-kaitori/` | noindex | 無 | 0 | 欠落 | 5 | 0 | - |
| `lp-ad/nimotsu-sonomama/index.html` | `/lp-ad/nimotsu-sonomama/` | noindex | 無 | 0 | 欠落 | 5 | 0 | - |
| `lp-ad/sozoku-jikka/index.html` | `/lp-ad/sozoku-jikka/` | noindex | 無 | 0 | 欠落 | 5 | 0 | - |
| `lp-ad/urenai-ie/index.html` | `/lp-ad/urenai-ie/` | noindex | 無 | 0 | 欠落 | 5 | 0 | - |
| `lp-ad/zeikin-fuan/index.html` | `/lp-ad/zeikin-fuan/` | noindex | 無 | 0 | 欠落 | 5 | 0 | - |
| `lp/baikyaku-zeikin/index.html` | `/lp/baikyaku-zeikin/` | noindex | 無 | 0 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `lp/buy-japan/index.html` | `/lp/buy-japan/` | index可 | 有 | 4 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `lp/buy-japan/ko/index.html` | `/lp/buy-japan/ko/` | index可 | 有 | 4 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `lp/buy-japan/zh/index.html` | `/lp/buy-japan/zh/` | index可 | 有 | 4 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `lp/kaitori/index.html` | `/lp/kaitori/` | index可 | 有 | 4 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `lp/kawanishi/index.html` | `/lp/kawanishi/` | noindex | 無 | 0 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `lp/norikae/index.html` | `/lp/norikae/` | index可 | 有 | 3 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `lp/satei/index.html` | `/lp/satei/` | noindex | 無 | 12 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `lp/sozoku/index.html` | `/lp/sozoku/` | noindex | 無 | 0 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `lp/urenai/index.html` | `/lp/urenai/` | index可 | 有 | 208 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `lp/zeikin/index.html` | `/lp/zeikin/` | index可 | 有 | 6 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `partners/index.html` | `/partners/` | index可 | 有 | 1 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `privacy/index.html` | `/privacy/` | index可 | 有 | 264 | OK | 0 | 1 | BreadcrumbList, ListItem, WebPage |
| `progress/index.html` | `/progress/` | noindex | 無 | 0 | 欠落 | 5 | 0 | - |
| `research/caremanager-jikka-card-2026-12-15.html` | `/research/caremanager-jikka-card-2026-12-15/` | index可 | 無 | 0 | 欠落 | 5 | 0 | - |
| `research/case-round6-preview.html` | `/research/case-round6-preview/` | index可 | 無 | 0 | 欠落 | 5 | 0 | - |
| `results/index.html` | `/results/` | index可 | 有 | 259 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `sell/K-001/index.html` | `/sell/K-001/` | index可 | 有 | 2 | OK | 0 | 2 | BreadcrumbList, ListItem, Offer, RealEstateAgent, RealEstateListing |
| `sell/index.html` | `/sell/` | index可 | 有 | 248 | OK | 0 | 1 | BreadcrumbList, ListItem |
| `sitemap/index.html` | `/sitemap/` | index可 | 有 | 248 | OK | 0 | 1 | BreadcrumbList, ListItem, WebPage |
| `staff/koji/index.html` | `/staff/koji/` | index可 | 有 | 248 | OK | 0 | 2 | AdministrativeArea, BreadcrumbList, EducationalOccupationalCredential, ListItem, Organization, Person, WebPage |
| `taiken/index.html` | `/taiken/` | index可 | 有 | 7 | OK | 0 | 0 | - |
| `terms/index.html` | `/terms/` | noindex | 無 | 248 | OK | 0 | 1 | BreadcrumbList, ListItem, WebPage |
| `tools/tax-check/index.html` | `/tools/tax-check/` | index可 | 有 | 249 | OK | 0 | 1 | BreadcrumbList, ListItem, WebPage |
| `voice/index.html` | `/voice/` | index可 | 有 | 257 | OK | 0 | 1 | BreadcrumbList, GeoCoordinates, ListItem, OpeningHoursSpecification, PostalAddress, RealEstateAgent |

---
生成: 機械集計スクリプト（読み取り専用）。本番URLへの実アクセス検証は未実施（ローカル追跡ファイル基準）。JS生成リンクは被リンクに含まない。
