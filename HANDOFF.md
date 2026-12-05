# HANDOFF — 引き継ぎボード

Claude Code と BERGER（Muse）の共有ボード。作業したら必ずここを更新する。
書式: 1項目1行、日付と担当を付ける。

## 現在の状態

- Phase 11 まで完了（デザイン統一・信頼性情報の整合性修正）。main が本番。
- 連携フロー整備中: ブランチ `berger/collab-flow` に CLAUDE.md / HANDOFF.md / docs/collaboration.md を追加（2026-12-03, BERGER）。ハルマの確認後に main へマージ予定。

## 進行中

- （なし）

## 次にやること

- 【LP】ブランチ `claude/lp-6` をハルマ確認のうえ main へマージ（/lp/ 6本・記事→LP導線・/results/ のタグ判定共通化）。
- 【LP・GAS側】`?api=results` に 建築年 `builtYear`・売出価格 `listPriceMan`・AI査定額 `aiPriceMan` を追加すると、LP の「築古◯件」「値下げなしで成約」「AI査定と成約価格の差」が自動で表示される（今は該当表示を出していない）。
- 【LP】GA4 でカスタムイベント `lp_cta`（パラメータ lp / position / kind）と `lp_district_select` をカスタムディメンション登録する。

- Instagram @agentyell リニューアル: プロフィール刷新・旧投稿アーカイブ・リール週3本体制（計画は BERGER 側で保持。サイト側の受け皿が必要になったらここに起票する）

## 注意・ブロッカー

- Supabase プロジェクトが無料枠の自動停止で止まることがある（2026-11-15、11-30 に発生）。フォームが動かないときはまずプロジェクトの状態を確認。復旧はハルマ本人のみ可能。

## 完了ログ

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

