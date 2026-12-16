# 同型バグ精査B（HP生成器・査定・顧客DB・LP・AI査定）2026-12-16

背景: 営業メール誤通知（部分文字列誤反応＋宛先判定漏れ＋表示重複）と同型の観点で精査。
手順: latent_bug_sweep スキル。テストは scripts/test-latent-sweep-b.js（53件）。

## 点検範囲
- HP生成器: scripts/bake-*.js / build-lp.js / build-ad-lp.js / result-tags.js（再生成ドリフト実測）
- 査定: form/index.html → gas Assess/statistics/additions/Comps/Kasatei、assets/district.js（ミニ査定）
- 顧客DB: gas CustomerDb.js（同期・突合・サンプル混入）、公開ページ/JSONへの個人情報漏れ走査
- LP: build-lp/build-ad-lp、assets/lp.js・diag.js、lp/・lp-ad/ 生成物（スクリプト二重・id重複・CTA判定）
- 見ていない: GAS通知/LINE/メール系（分担A）、build-cms.js 全文（生成物ドリフトはLP/地区系のみ実測）、
  実顧客データの中身、モバイル実機（静的確認のみ）

## 発見と修正
### 実害あり
1. AI査定の地区突合が先頭2文字の部分一致（statistics.js quickAssessFromStats）。
   清和台西→清和台東（単価95,302円/㎡で査定）、加茂→下加茂、花屋敷→南花屋敷。
   地区統計で模擬すると事例5件以上の1,430地区中1,058地区（74%）が別地区の単価だった。
   → 完全一致優先・前方一致は一意な場合だけ・曖昧（清和台）は市区町村レベルへ。
   本番実測（test=1）: 清和台西 80,808円/㎡、清和台東 95,302円/㎡、清和台は市レベル（523件）。
2. buy-japan LP 3言語で track.js 二重読み込み（計測二重）＋不要な diag/megamenu 読み込み。
   → build-lp pageIntl と生成物3ページから除去。track.js は1回だけ。
3. 査定書の取引事例が先頭2文字部分一致（additions.js txSampleRows_）で別地区事例が混入。
   → 同地区優先、不足時のみ先頭3文字共有の近隣地区（地区名は表に表示）。

### 実害の芽
4. 成約実績タグの否定形誤反応（result-tags.js）: 「相続ではない」「告知事項なし」等にタグ付与、
   「現況確認済み」に現況渡しタグ。→ 否定後置チェック＋現況渡しは渡し方を示す語に限定。
5. フォーム地区名4文字切り詰め（東畦野山手→東畦野山）＋市名分割の先頭「市」誤反応（市川市等）。
   → 切り詰め廃止、都道府県除去後に2文字以上の市名で分割。
6. bake-data 単体実行（実績データなし）で市ページの「成約実績あり」バッジ脱落（12-15残置分）。
   → 既存バッジを引き継ぐ。再生成ドリフト: bake-data/build-ad-lp/bake-district とも差分0を確認。
7. 顧客DB同期がサンプル・内部案件を取り込む。→ 厳密判定（latest@等の実顧客は巻き込まない）で除外。
8. 仮査定の近隣事例で郡名付き市名（川辺郡猪名川町）が突合できず事例0件になり得る。→ 市名正規化。

### 様子見
- 会社情報.js getTransactionSamples は呼び出し元なし（死にコード）。同型の2文字部分一致が残るが未使用。
- test-funnel.js は HEAD でも scrollY 未定義で失敗（既存）。track.js 側かテスト側の手当てが別途必要。
- 査定フォーム再送信時に assess_complete 計測が初回のみ（__assessTracked）。表示・送信への影響なし。

## 反映
- GAS: gas-copy/gas-prod 両方に同一パッチ。分担Aの本番デプロイ（@239/@240）に含まれ、
  clasp pull で本番HEAD＝gas-prod 全ファイル一致を確認。公開査定APIは test=1 で実測済み。
  gas-copy は分担A使用中のため push せず、ローカルvmテスト（両ディレクトリ）で検証。
- HP: form・buy-japan 3ページ・生成元3本をコミット。verify-site 246/246。
  モバイル幅はスクリプト除去のみでレイアウト変更なし（静的確認）。
