# 計測イベント辞書（2026-12-11 計測最大活用）

Taki指示「計測ツールを最大限活用してデータいっぱい取ろう」対応。
原則：**入力値・個人情報はイベントに一切入れない**（地区名・面積・座標・氏名・電話番号などは送らない。送るのは導線名・区分・到達だけ）。

## 見つかった最大の穴（修正済み）

`data-track` 属性は全ページに付いていたが、送信ハンドラは6ページ（トップ/akiya/buyer/for-agent/voice/links）のインライン実装だけだった。
下部バー（bar-*）・ドロワー（drawer-*）・ハンバーガー・フロート等のクリックは、大半のページで GA4 にも Clarity にも送られていなかった。
→ `assets/track.js` の委譲リスナーに一本化し、6ページのインライン実装は撤去（二重送信防止）。
動的に生成される要素（診断シート・ドロワー・地区検索結果のボタン）も委譲で拾える。

## GA4 イベント一覧

### 新規・拡張（2026-12-11）
| イベント | パラメータ | 意味 |
|---|---|---|
| `cta_click` | track, page | data-track 付き導線のクリック（bar-form / drawer-line / hero-* / float-* / header-* 等すべて）。diag-* は除外（diag イベント側） |
| `sns_click` | network, page | フッター等のSNS外部リンク（instagram/facebook/note/tiktok/youtube 等、ドメイン判定） |
| `section_view` | section, page | data-section 付きセクション到達（1回だけ） |
| `scroll_depth` | percent(25/50/75/100), page | スクロール到達 |
| `video_play` | video（ファイル名）, page | 紹介動画の再生開始 |
| `faq_open` | faq_index, page | details（FAQ等）の展開。見出し文は送らない |
| `district_search` | result(focus/hit/miss), via(input/suggest/submit), page | トップFV地区名検索。**入力した地区名は送らない** |
| `district_calc` | city（市スラッグ）, action(select/estimate/table_search), page | エリアページの簡易計算・地区一覧検索。地区名・面積は送らない |
| `geo_locate` | result(click/hit/city_only/out_of_area/fail), page | 現在地相場。座標・市区町村名は送らない |
| `offhours_banner_close` | page | 営業時間外バナーを閉じた |
| `phone_tap`/`line_tap`/`mail_tap` | page, **placement**（追加） | どの配置の電話/LINEか（bar-tel / drawer-line / none 等） |
| `diag` | diag_step, page | 診断シート。従来 open/q1-*/q2-*/q3-*/result-CTA に加え **close-q1/q2/q3/result**（どこまで進んで閉じたか）・**restart**・**result-price/talk/learn**（結果表示）を追加 |

### 既存（変更なし）
`form_start` / `address_complete` / `form_field_focus` / `form_field_complete` / `form_section_view` /
`form_submit_click` / `form_submit` / `form_submit_error` / `form_email_toggle` / `form_escape_click` /
`form_abandon`（last_field, completed_fields）/ `assess_complete` / `assess_result_view` /
`callback_submit` / `lp_cta` / `lp_district_select` / `lp_quiz_complete` /
`offhours_banner_view` / `offhours_cta_click` / `links_click`（links-* は cta_click と併送して系列維持）

※ akiya/for-agent の旧 `click`（event_category=cta）イベントは `cta_click` に統合して終了。

## Clarity（カスタムイベント／タグ）
- イベント：data-track 名そのまま（bar-form 等、全ページ）／ diag-*（例 diag-open / diag-q1-sozoku / diag-close-q2 / diag-result-price）／
  sns-<network> ／ district-search-hit/miss ／ district-select/estimate ／ geo-hit 等 ／
  offhours-banner-view, offhours-cta-line/form ／ form-start, form-submit, form-submit-error,
  form-section-view-<section>, form-abandon, assess-complete ／ video-play
- カスタムタグ（録画の絞り込み用）：`utm_source`（流入媒体）／ `offhours=yes`（時間外訪問）／
  `diag_q1/q2/q3`（診断の回答区分）／ `form_started=yes`, `form_last_field`（最後に触れた項目）, `form_completed=yes`
- 取得側は既存の日次ループのまま（API上限10/日に変更なし）

## 日次ループで見える形（計測シート 1fWd-lce…）
GAS `dailyAnalytics`（毎朝6:30）に以下を追加済み（テスト→本番 push 済み）：
- `GA4イベント日次`：対象イベントを8→31に拡張（上記すべてを日×イベントで0埋め）
- `CTA別日次`：日×track（どの導線が押されたか）
- `診断ステップ日次`：日×diag_step（開→Q1→Q2→Q3→結果→CTA のファネル＋途中close）
- `フォーム項目日次`：項目別 focus/complete と abandon の last_field（どこで止まったか）
- `導線配置日次`：phone/line の placement、sns network、district_search result、section_view section
- `概要`：form_start / form_abandon / diag / cta_click / district_search / sns_click / offhours_banner_view の昨日・7日・28日を追加

### ⚠️ GA4管理画面での登録が要るもの（ハルマ作業・未登録でも他は動く）
内訳タブ（CTA別・診断ステップ・フォーム項目・導線配置）は、カスタムディメンション（イベントスコープ）登録後に自動で埋まる。登録するパラメータ：
`track` / `diag_step` / `field` / `last_field` / `placement` / `network` / `result` / `section`
（+ 既存の未登録分 `lp` / `position` / `kind`）
未登録の間は該当タブがヘッダーのみ（GAS側でエラーは握って継続）。イベント総数は登録なしでも `GA4イベント日次` に出る。

## 日次ループの読み方（提案）
1. 概要で form_start→assess_complete の転換と form_abandon を見る
2. フォーム項目日次で「focus は多いのに complete が少ない項目」＝詰まり
3. 診断ステップ日次で open→result の歩留まりと close の山
4. CTA別日次で bar / drawer / hero / float のどれが実際に押されているか
5. district_search の miss 率が高い＝対応地区データの不足 or 入力案内の弱さ
6. Clarity録画はタグ（form_last_field / diag_q1 / offhours）で絞って見る
