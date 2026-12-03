# CLAUDE.md — agentyell.jp

合同会社エージェントエールの公式サイト（静的HTML）。兵庫・大阪・奈良の「売れない」空き家・相続物件・狭小地の売却専門。

## 作業前に必ず読むもの

1. `HANDOFF.md` — 現在の状態・進行中の作業・次にやることの引き継ぎボード
2. `docs/collaboration.md` — Claude Code と BERGER（Muse）の連携ルール
3. `DEPLOY.md` — デプロイ手順

## 連携ルール（要約）

- 作業を始める前に `git pull` し、`HANDOFF.md` の「進行中」を確認する。相手が触っている領域には入らない。
- 作業が終わったら `HANDOFF.md` を更新する（やったこと・状態・次のアクション）。これをしない作業は「終わっていない」扱い。
- コミットメッセージは従来どおり `Phase N: 内容` の形式を踏襲する（BERGER側は `Phase N (BERGER): 内容` とし、誰の作業か分かるようにする）。
- 本番（main）へ直接入れるのは小さな修正のみ。大きめの変更はブランチを切る。
- 秘密情報（APIキー等）は絶対にコミットしない。Supabaseの公開キーのみ例外（公開前提の設計）。

## サイト構成メモ

- フォームは Supabase（プロジェクト: jbjpuqjggecagfntuuzy）の `silent_assessments` / `assessment_inquiries` テーブルへ `supaInsert()` で書き込む。
- ホスティングは Vercel（`vercel.json`）。
