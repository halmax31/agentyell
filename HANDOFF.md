# HANDOFF — 引き継ぎボード

Claude Code と BERGER（Muse）の共有ボード。作業したら必ずここを更新する。
書式: 1項目1行、日付と担当を付ける。

## 現在の状態

- Phase 11 まで完了（デザイン統一・信頼性情報の整合性修正）。main が本番。
- 連携フロー整備中: ブランチ `berger/collab-flow` に CLAUDE.md / HANDOFF.md / docs/collaboration.md を追加（2026-12-03, BERGER）。ハルマの確認後に main へマージ予定。

## 進行中

- （なし）

## 次にやること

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
