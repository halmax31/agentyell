# HP・note・LINE・IG・GBP 連携点検（2027-01-01）

ハルマ指示「HP・note・LINE・IG・GBP連携合わせて。弱い所直して。」
方法：リポジトリ内リンク全数集計＋公開URLへのcurl実測（ログイン画面操作なし）。

## 実測（2027-01-01夜）

- 主要リンクは全て200：HPトップ／taiken／lin.ee/lTGIkc2（→page.line.me/181zlaqz）／LIFF／note.com/agentyell／note#4／IG @agentyell／GBP口コミ g.page/r/CRshGtYBdqaQECE/review（→Googleマップ該当店舗）／YouTube／FB／TikTok。
- HP内分布（tracked html/js）：LINE LIFF 721件・lin.ee 296件、note 251件（249ファイル）、IG 263件、YouTube 251件、FB 251件。フッターSNSは249ページに揃っている。
- GBP（Googleマップ）への可視リンクは voice／results の口コミ導線のみ。会社概要に地図リンクなし。sameAsには口コミURL入り（トップのみ）。
- note#4公開記事の導線は agentyell.jp/links/（UTMなし）と lin.ee。noteプロフィールも /links/ 素リンク。
- /links/ の内部リンクは utm_source=instagram 固定。流入UTMがあれば track.js が上書きするが、UTMなし着地（noteプロフィール・IG bio素リンク等）は全媒体が instagram に化けていた。
- 悩みページ6本（kanri／kyoyu-meigi／saikenchiku-fuka／shien-hojin／sozoku-touki-miryo／zanchibutsu）にSNSリンクなし（LINE・電話・体験査定はあり）。
- LINEリッチメニューv3のリンク先は /about/ のみ（他5セルはテキスト送信）。定義ファイルで確認、管理画面は未確認。
- IG bioリンクは12/29監査でUTMなし・公式サイト重複2本。12/30準備書では「UTM付与済み」扱いだが公開側では未確認（connector未使用）。

## 直したもの（本番反映）

1. **計測の化け是正**：assets/track.js に参照元ホスト補完を追加。UTMなし着地でも note／instagram／tiktok／youtube／facebook／google を判定し、/links/ 内部リンクと attr_* に正しい媒体を付ける。links/index.html の track.js 版数を 20270101a に更新。他ページは次回版数更新時に追随（キャッシュ7日のため）。
2. **会社概要→GBP**：about/index.html の所在地に「Googleマップで見る」リンク追加（data-track=about-gmap）。
3. **悩みページ6本**：フッターに公式SNS（Instagram／note／YouTube）1行追加。
- 390pxスクリーンショットで /links/・/about/ の崩れなし確認。track.js 構文チェック済み、参照元判定の単体確認済み（偽装ホストは不一致）。

## 直せなかったものと理由／次の一手

- **GBP口コミ0件**：最大の弱点だが獲得は成約・相談完了時の依頼運用のみ（過去客再依頼不可確定済み）。HP側導線（voice／results／about地図）は揃えた。次：成約後メール＋フォロー運用の実施、GBP投稿4本（準備済み・法務後公開）、旧プロフィール統合判断。
- **IG bioリンクUTM・重複**：公開側未確認。次：IG connector／アプリで現行リンク3本を実測し、12/29確定案（profile／profile_top／profile_taiken）になっているか照合。投稿・予約は変更しない。
- **note記事末尾UTM**：#4は /links/ 素リンク。参照元補完で計測は救えるが、記事別判定には末尾UTM（note-04-end等、台帳あり）が必要。次：アル投稿分（#6以降）で台帳どおり付与、既存記事の編集はアル／ハルマ判断。
- **LINEあいさつA週切替**：認証コード取得不可で停止中。再試行しない（既定）。
- **LINEリッチメニュー実機確認**：管理画面ログインが必要なため未確認。次：ログイン可能なタイミングで v3 の6セル動作確認。
- **note#6公開**：ハルマ判断待ち。勝手に公開しない（既定）。
