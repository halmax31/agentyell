# 自前ホストフォント

Google Fonts（Noto Sans JP / Noto Serif JP / DM Serif Display / Noto Sans SC / Noto Sans KR）を、
サイト内で実際に使う文字だけに subset 化して自前ホストしている（SEO内部対策・表示速度改善、2026-12-08）。

- `fonts.css` — 日本語ページ用（Sans JP 400/500/700/900、Serif JP 600/700、DM Serif Display 400）
- `fonts-zh.css` — 中国語LP用（Noto Sans SC 400/500/700/900）
- `fonts-ko.css` — 韓国語LP用（Noto Sans KR 400/500/700/900）
- 生成方法: css2 API（旧UA）で各 weight のフルTTFを取得し、サイト内全テキスト
  （HTML・assets/data のJSON・生成スクリプトのテンプレート文字列）から抽出した
  使用文字セットで `pyftsubset --flavor=woff2` した。

注意: 新しいコラム記事などでコーパス外の漢字を使うと、その字だけフォールバックフォントで
表示される。文字を追加したい場合はコーパスを再抽出して subset を作り直すこと。
手順の詳細は `research/seo-font-selfhost-2026-12-08.md`（BERGER側 research フォルダ）。
