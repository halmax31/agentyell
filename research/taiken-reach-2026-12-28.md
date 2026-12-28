# 体験査定 到達施策（無料分）2026-12-28

判定2026-12-29朝を前に、到達ゼロ継続への無料施策。文面は既存公開文の再利用のみ
（「体験査定」「約1分・無料／売却の義務はありません」）。法務待ちの
トップ冒頭「しつこい営業はしません」前倒しは未公開のまま（ローカル差分として残置）。

## 原因仮説
入口216ページはほぼ末尾CTAで、スマホ固定バーの主ボタンは263ページ中254ページが
「案内図」（/#needs）だった。常時見える場所が体験査定でなかった。

## 実施
- スマホ固定バー主ボタン 案内図→体験査定（bar-taiken）: 売主向け254ページ。
  buyer / for-agent / sell は案内図維持。生成器 build-cms / bake-data / build-lp 同期
  （LPは data-kind=taiken）。
- メガメニュー「売る・相談する」先頭に体験査定（menu-taiken）249ページ
  （テンプレ元 sell/index.html 含むため再生成でも維持）。
- モバイルドロワーCTA AI査定(/form/)→体験査定(/taiken/)（drawer-taiken）、
  megamenu.js 版数 20261228e。フォームはメニュー内・各CTAから到達可のまま。
- /links/ 主役パネルを体験査定へ入替（links-taiken）、無料AI査定はカードへ降格（両方残置）。
- sitemap-main.xml /taiken/ lastmod 2026-12-28。
- verify-site 244追加（bar/menu件数・bar-guide残存・生成器同期）。16279/16279パス。

## 判定（2026-12-29朝）
bar-taiken / menu-taiken / drawer-taiken の cta_click と /taiken/ 到達
（taiken_view）で測る。実到達0継続なら、母数（検索・SNS流入）側が主因として
エスカレーション（広告・GBP口コミ等の判断は別途）。
