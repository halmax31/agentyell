# 素材制作E 引き継ぎ 2026-12-26（新規素材のみ・ページHTML未編集）

## 1. 圧縮・最適解
- `assets/video/about-top60-web.mp4` 1.3MB / 62s / 854x480 CRF34・音声48k・faststart（元5.5MB）。poster `about-top60-web-poster.jpg` 35KB。コンタクトシート目視：テロップ読める、モバイル幅なら十分。ただし480pなのでPC大画面では甘い。
- `assets/video/about-15s-web.mp4` 876KB / 15.1s / 1280x720 CRF26・音声96k（未使用about-15s 1.1MBを最適化）。poster 61KB。
- **推奨（悩み4本）**: about-top60使い回しをやめ、テーマ別30秒（下記）を各ページへ。会社紹介を残すなら about-15s-web（軽い・720p）。top60-webはトップ等の長尺枠用。

## 2. テーマ別30秒動画（制作可否＝可、4本完成）
実素材写真（form-documents / akiya-overgrown / akiya-interior）＋エールくん（ailekun.webp円形バッジ、上下に揺れる）＋大文字テロップ6カット×5秒、Ken Burns・進捗バー・無音。1280x720/15fps/30s。数字・実績の捏造なし（接道2m・相続登記3年は「原則」表記）。法務最終確認は組込前にClaude相談推奨。
- `assets/video/worry-kyoyu-meigi-30s.mp4` 約0.52MB ＋poster
- `assets/video/worry-saikenchiku-fuka-30s.mp4` 約1.3MB ＋poster
- `assets/video/worry-sozoku-touki-miryo-30s.mp4` 約0.54MB ＋poster
- `assets/video/worry-zanchibutsu-30s.mp4` 約1.3MB ＋poster
組込案（次担当）: `<video controls preload="none" poster="...-poster.jpg" playsinline>`、autoplayしない（音声なしでも読む時間確保）。見出し直下、CTA前再掲はしない（1ページ1本）。

## 3. results用 条件別イメージ（生成写真は使わない）
成約物件の証拠代替は不可のため、写真風生成は不採用。代わりに図解カード4枚を生成（PIL描画、1200x800 WebP 約21〜25KB、「※イメージ図（実物件の写真ではありません）」焼き込み済み）:
- `assets/img/results-condition-saikenchiku.webp` / `-kyoyu.webp` / `-zanchibutsu.webp` / `-sozoku-miryo.webp`
使い方: 条件タグ横のアイコン的補助のみ。事例カードの物件写真枠には入れない（誤認防止）。実写が揃うまでの暫定。
写真風が必要な場合のプロンプト案（雰囲気用・事例と紐付けない前提＋「イメージ写真」明示必須）: 「日本の古い木造住宅の外観、狭い路地、午前の光、人物なし、文字なし、16:9」等。景表法上、成約事例・価格と同一カードに置くと実物件と誤認されるため不可。

## 診断
- ちゃちさ: テーマ動画は写真＋太字テロップ＋エールくんで文字の壁なし。results図解はシンプルだが「図」と分かる作りで誤認なし。凝ったイラスト化は実写入手が優先。
- 動き: Ken Burns＋テロップ出現＋エールくん揺れ＋進捗バー。無音でも内容が伝わる。
- 感覚読み: 主テロップ52〜64px（720p基準）、1カット1メッセージ、50〜60代スマホ前提。
- 残課題: 音声（らせつん）付けは未実施。付けるなら台本=テロップ文面そのまま、各5秒枠に収まる読み上げ速度で要検証。
