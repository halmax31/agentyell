# フォント自前ホスト化＋subset化（2026-12-08・SEO112中バッチ）

## 実施内容
- Google Fonts（css2 API）への外部依存を廃止し、`assets/fonts/` に自前ホストへ移行。
- 収録フォント: Noto Sans JP（400/500/700/900）、Noto Serif JP（600/700）、DM Serif Display（400）、
  Noto Sans SC（400/500/700/900、中国語LP用）、Noto Sans KR（400/500/700/900、韓国語LP用）。
- CSS: `assets/fonts/fonts.css`（日）/ `fonts-zh.css` / `fonts-ko.css`。全て `font-display: swap`。

## subset の作り方
- サイト全体（全HTML＋assets/data のJSON＋assets/*.js＋scripts/*.js）から使用文字を抽出
  （日本語コーパス 2,288字・うち漢字1,610字。中国語/韓国語コーパス各1,465字）。
- Google Fonts の TTF を取得し `pyftsubset --flavor=woff2 --layout-features=* --desubroutinize` で subset 化。
- 再生成手順は `assets/fonts/README.md` に記載。

## 効果（実測）
- 従来: トップページの Noto Sans JP 400 だけでも Google 配信は subset 40ファイル/約476KB、
  css2 の CSS 自体が約669KB（非圧縮）。外部オリジンへの接続（DNS/TLS）も毎回発生。
- 移行後: ウェイトあたり Sans 約258KB / Serif 約345KB / SC 約168KB / KR 約156KB（woff2）を自ドメインから配信。
  ブラウザは使用ウェイトのみ取得し、同一オリジンのため接続コストなし。合計ホスト量 約3.0MB。

## 注意
- コーパス外の漢字（将来CMSで追加される記事・物件名など）は、その字だけシステムフォントへ
  フォールバックする。実害は小さいが、新規コンテンツ追加時は必要に応じて再生成する。
- フォントファイルはサイトの静的アセットとしてコミット済み（再生成は手動）。
