// エリアページP0テンプレート焼き込み（冪等）
// 視線ルート: FV約束+数字3+バッジ+担当者小カード → 悩み6 → 種別カード3 → 読み解き3
//   → (既存:地区相場計算・単価表) → 仲介vs買取 → 費用 → 流れ → 担当者
//   → (既存FAQ・街について・公的情報) → 会社情報 → (既存最終CTA)
// 数字は district-stats.json から自動計算。戸建/マンション総額は元データに無いため捏造せず個別査定案内。
// 法務: 断定なし・専門家誘導型。使い方: node scripts/bake-area-p0.js [root]
const fs = require('fs');
const path = require('path');
const ROOT = process.argv[2] || path.join(__dirname, '..');
const stats = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/district-stats.json'), 'utf8'));
const fmt = n => Math.round(n).toLocaleString('ja-JP');
const median = a => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const LINE = 'https://liff.line.me/1645278921-kWRPP32q/?accountId=181zlaqz';
const updatedJ = stats.updated.replace(/(\d+)-(\d+)-(\d+)/, (_, y, m, d) => `${y}年${+m}月${+d}日`);

const CSS = `<style>
.p0-sec{padding:44px 0}.p0-sec .wrap{max-width:880px;margin:0 auto;padding:0 20px}
.p0-h2{font-size:clamp(20px,3.4vw,27px);line-height:1.45;margin:0 0 8px}
.p0-lead{font-size:15.5px;line-height:1.9;margin:0 0 18px}
.p0-nums{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:18px 0}
.p0-num{border:1px solid #e3e6ee;border-radius:14px;padding:16px 10px;text-align:center;background:#fff}
.p0-num b{display:block;font-size:clamp(19px,4.6vw,28px);color:#1C3B8C;line-height:1.2}
.p0-num span{font-size:12.5px;color:#555}
.p0-badges{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}
.p0-badges span{border:1px solid #1C3B8C;color:#1C3B8C;border-radius:999px;padding:5px 12px;font-size:13px;font-weight:700;background:#fff}
.p0-person{display:flex;gap:14px;align-items:center;border:1px solid #e3e6ee;border-radius:14px;padding:14px;background:#fff;margin:16px 0}
.p0-person img{width:64px;height:64px;object-fit:cover;border-radius:50%;flex:none}
.p0-person p{margin:0;font-size:14.5px;line-height:1.75}
.p0-cta{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 4px}
.p0-cta a{flex:1 1 150px;text-align:center;padding:14px 10px;border-radius:12px;font-weight:800;text-decoration:none;font-size:15px}
.p0-cta .a1{background:#E84080;color:#fff}.p0-cta .a2{background:#06C755;color:#fff}.p0-cta .a3{background:#fff;color:#1C3B8C;border:2px solid #1C3B8C}
.p0-check{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:16px 0}
.p0-check div{border:1px solid #e3e6ee;border-radius:12px;padding:13px 15px;font-size:14.5px;line-height:1.65;background:#fff}
.p0-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:16px 0}
.p0-card{border:1px solid #e3e6ee;border-radius:14px;padding:18px 14px;background:#fff}
.p0-card h3{margin:0 0 8px;font-size:16px}.p0-card b{font-size:clamp(17px,3.6vw,23px);color:#1C3B8C}
.p0-card p{font-size:13.5px;line-height:1.75;margin:8px 0 0;color:#444}
.p0-list{margin:14px 0;padding:0;list-style:none}
.p0-list li{padding:13px 2px;border-bottom:1px solid #eceef4;font-size:15px;line-height:1.85}
.p0-table{width:100%;border-collapse:collapse;font-size:14px;margin:14px 0;background:#fff}
.p0-table th,.p0-table td{border:1px solid #e3e6ee;padding:10px;text-align:left;line-height:1.65;vertical-align:top;color:#1F2430}
.p0-table th{background:#eef1f8;color:var(--navy-d,#0F2660)}
.p0-note{font-size:13px;color:#666;line-height:1.8}
.p0-steps{counter-reset:p0s;margin:16px 0;padding:0;list-style:none}
.p0-steps li{position:relative;padding:0 0 20px 46px;font-size:15px;line-height:1.85}
.p0-steps li::before{counter-increment:p0s;content:counter(p0s);position:absolute;left:0;top:0;width:32px;height:32px;border-radius:50%;background:#1C3B8C;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center}
.p0-needs{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:18px 0}
.p0-need{display:block;border:1px solid #e3e6ee;border-top:4px solid #1C3B8C;border-radius:14px;padding:16px 14px;background:#fff;text-decoration:none;color:#1F2430}
.p0-need:nth-child(2){border-top-color:#E84080}.p0-need:nth-child(3){border-top-color:#06C755}
.p0-need small{display:block;font-size:12px;font-weight:800;color:#888;letter-spacing:.08em}
.p0-need b{display:block;font-size:16.5px;margin:4px 0 8px;color:#0F2660}
.p0-need .ans{display:block;font-size:14px;line-height:1.75;color:#444}
.p0-need .ans strong{color:#1C3B8C;font-size:17px}
.p0-need .go{display:block;margin-top:10px;font-size:13.5px;font-weight:800;color:#E84080}
@media(max-width:640px){.p0-check{grid-template-columns:1fr}.p0-cards{grid-template-columns:1fr}.p0-nums{grid-template-columns:repeat(3,1fr);gap:8px}.p0-needs{grid-template-columns:1fr}}
.p0-nav{padding:10px 0 4px}.p0-nav .wrap{max-width:880px;margin:0 auto;padding:0 20px}
.p0-chips{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 12px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.p0-chips::-webkit-scrollbar{display:none}
.p0-chips a{flex:none;min-height:44px;display:flex;align-items:center;padding:10px 18px;border:1.5px solid #1C3B8C;border-radius:999px;color:#1C3B8C;font-weight:700;font-size:14.5px;text-decoration:none;background:#fff}
#market,#district-table,#p0-compare,#p0-cost,#flow,#faq,#calc{scroll-margin-top:84px}
.p0-eeru{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 0 20px;color:#fff;font-weight:800;font-size:16.5px}
.p0-eeru img{width:46px;height:46px;border-radius:50%;background:#fff;object-fit:contain;flex:none}
</style>`;

function cta(city, pos) {
  return `<div class="p0-cta">
<a class="a1" href="/form/" data-track="p0-${pos}-form">価格だけ知りたい</a>
<a class="a2" href="${LINE}" target="_blank" rel="noopener" data-track="p0-${pos}-line">LINEで相談</a>
<a class="a3" href="tel:0727028043" data-track="p0-${pos}-tel">電話 072-702-8043</a>
</div><p class="p0-note">相談・査定は無料で、売却の義務はありません。売るかどうかは、価格を知ってから決められます。</p>`;
}

function blocks(slug) {
  const c = stats.cities[slug];
  const city = c.city, ds = c.districts;
  const total = ds.reduce((s, d) => s + d.n, 0);
  const med = median(ds.map(d => d.median));
  const tsubo = med * 3.30579;
  const hi = ds.reduce((a, d) => d.median > a.median ? d : a);
  const lo = ds.reduce((a, d) => d.median < a.median ? d : a);
  const small = ds.filter(d => d.n < 5).length;

  const fv = `<!--P0-FV-->${CSS}<section class="p0-sec" data-section="p0-fv"><div class="wrap">
<h2 class="p0-h2">${city}の家、売らなくても大丈夫です。まずは価格だけ知ってください。</h2>
<p class="p0-lead">国土交通省の実取引データをもとに、${city}の相場を地区ごとにまとめました（${updatedJ}時点）。数字を見てから、売る・貸す・持ち続けるを一緒に考えましょう。</p>
<div class="p0-needs">
<a class="p0-need" href="#calc" data-track="p0-need-price"><small>知りたいこと 1</small><b>自分の家はいくら？</b><span class="ans">${city}の土地は<strong>1坪 約${fmt(tsubo)}円</strong>が真ん中の水準。30坪なら土地だけで約${fmt(tsubo*30/10000)}万円が目安です（地区で大きく変わります）。</span><span class="go">地区を選んで計算する →</span></a>
<a class="p0-need" href="#p0-compare" data-track="p0-need-sell"><small>知りたいこと 2</small><b>そもそも売れる？</b><span class="ans">${city}では<strong>${fmt(total)}件</strong>の土地取引を確認しています。古い家・荷物そのままでも、売り方次第で進められる場合があります。</span><span class="go">仲介と買取を比べる →</span></a>
<a class="p0-need" href="#p0-cost" data-track="p0-need-cost"><small>知りたいこと 3</small><b>費用はいくらかかる？</b><span class="ans">主な費用は仲介手数料で上限があります。例えば<strong>1,000万円で売れたら上限39.6万円</strong>（税込）。売れなければ手数料は発生しません。</span><span class="go">費用の内訳を見る →</span></a>
</div>
<div class="p0-badges"><span>宅地建物取引士が直接対応</span><span>売却義務なし</span><span>荷物・名義そのままで相談可</span></div>
<div class="p0-person"><img src="/assets/img/koji-rep.jpg" alt="代表 瀧幸治" width="64" height="64" loading="lazy">
<p><b>代表・宅地建物取引士　瀧幸治</b><br>川西市火打の事務所で、一人で対応しています。分からないことは、分からないままにしません。</p></div>
${cta(city, 'fv')}
</div></section><!--/P0-FV-->`;

  // チップ目次6個（FV直下）。簡易計算入口はFVのニーズカード1（#calc）が担う
  const nav = `<!--P0-NAV--><nav class="p0-nav" aria-label="このページの目次"><div class="wrap">
<div class="p0-chips"><a href="#market">相場</a><a href="#district-table">地区表</a><a href="#p0-compare">売り方</a><a href="#p0-cost">費用</a><a href="#flow">流れ</a><a href="#faq">FAQ</a></div>
</div></nav><!--/P0-NAV-->`;

  const worry = `<!--P0-WORRY--><section class="p0-sec" data-section="p0-worry"><div class="wrap">
<h2 class="p0-h2">こんな状態でも、相談から始められます</h2>
<div class="p0-check">
<div>相続した実家が空き家のままになっている</div>
<div>相続登記がまだ終わっていない</div>
<div>家財や荷物が残ったままで片付けられない</div>
<div>遠方に住んでいて現地へ行けない</div>
<div>近所に知られずに進めたい</div>
<div>解体すべきか、そのまま売れるか分からない</div>
</div>
<p class="p0-lead">当てはまるものがあれば、その状態のままご相談ください。進め方は物件ごとに異なりますので、状況を伺ってから選択肢を整理します。</p>
</div></section><!--/P0-WORRY-->`;

  const cards = `<!--P0-CARDS--><section class="p0-sec" id="market" data-section="p0-cards"><div class="wrap">
<h2 class="p0-h2">${city}の相場、種別ごとに見る</h2>
<div class="p0-cards">
<div class="p0-card"><h3>土地</h3><b>約${fmt(tsubo)}円/坪</b><p>地区中央値の真ん中（${ds.length}地区・${fmt(total)}件の土地取引から集計）。地区により${fmt(lo.median)}円/㎡（${lo.name}）から${fmt(hi.median)}円/㎡（${hi.name}）まで幅があります。</p></div>
<div class="p0-card"><h3>戸建て</h3><b>土地＋建物で個別に</b><p>戸建ては土地の水準に建物の状態・築年数が加わります。地区の土地相場を土台に、建物を見て査定します。</p></div>
<div class="p0-card"><h3>マンション</h3><b>棟ごとに個別に</b><p>マンションは棟・階数・向きで価格が変わるため、地区の土地データでは表せません。棟名を伺って査定します。</p></div>
</div>
<p class="p0-note">出典：国土交通省「不動産情報ライブラリ」不動産取引価格情報（${updatedJ}時点）。中央値は取引を安い順に並べた真ん中の値で、個別物件の価格を保証するものではありません。</p>
<h2 class="p0-h2" style="margin-top:34px">${city}で売る前に知っておきたい3つのこと</h2>
<ul class="p0-list">
<li><b>地区で水準が大きく違います。</b>最も高い${hi.name}（${fmt(hi.median)}円/㎡・${hi.n}件）と最も低い${lo.name}（${fmt(lo.median)}円/㎡・${lo.n}件）では開きがあるため、市全体の平均よりお住まいの地区の数字を見ることが大切です。</li>
<li><b>件数の少ない地区は参考値です。</b>${city}では取引が5件未満の地区が${small}地区あります。件数が少ないと1件の取引で中央値が動くため、幅を持って見てください。</li>
<li><b>相場は出発点です。</b>接道・形状・建物の状態・名義の状況で実際の価格は変わります。数字を見たうえで、個別の査定で確認するのが確実です。</li>
</ul>
</div></section><!--/P0-CARDS-->`;

  const mid = `<!--P0-MID--><section class="p0-sec" id="p0-compare" data-section="p0-compare"><div class="wrap">
<h2 class="p0-h2">仲介と買取、どちらが合うか</h2>
<p class="p0-lead">一般的な違いは次のとおりです。どちらが合うかは、期限と物件の状態で変わります。</p>
<table class="p0-table"><tr><th></th><th>仲介（市場で買主を探す）</th><th>買取（業者が直接買う）</th></tr>
<tr><th>価格の傾向</th><td>市場価格に近づく場合があります</td><td>業者の再販売を前提とするため、仲介より低くなる傾向があります</td></tr>
<tr><th>期間の目安</th><td>販売開始から数か月かかる場合があります</td><td>条件が合えば短期間で進む場合があります</td></tr>
<tr><th>片付け・内覧</th><td>内覧対応や片付けが必要になる場合があります</td><td>現況のまま相談できる場合があります</td></tr>
<tr><th>費用</th><td>契約成立時に仲介手数料が発生します</td><td>仲介手数料は発生しません</td></tr></table>
<p class="p0-note">当社で買取できるかどうかは物件ごとに異なります。まずは状況を伺い、両方の選択肢を比べてご提案します。</p>
</div></section>
<section class="p0-sec" id="p0-cost" data-section="p0-cost"><div class="wrap">
<h2 class="p0-h2">売却にかかる費用</h2>
<p class="p0-lead">主な費用は仲介手数料です。法律で上限が決まっており、売買価格（税抜）に応じて次の計算になります。</p>
<table class="p0-table"><tr><th>売買価格</th><th>仲介手数料の上限</th></tr>
<tr><td>200万円以下</td><td>価格の5%＋消費税</td></tr>
<tr><td>200万円超〜400万円以下</td><td>価格の4%＋2万円＋消費税</td></tr>
<tr><td>400万円超</td><td>価格の3%＋6万円＋消費税</td></tr></table>
<ul class="p0-list">
<li>仲介手数料は、売買契約が成立したときに発生するのが一般的です。</li>
<li>その他、登記費用・測量費用・解体や片付けの費用がかかる場合があります。必要なものは査定時に整理してお伝えします。</li>
<li>譲渡所得税などの税金は、保有期間や特例の適用で変わります。個別の税額は税理士または税務署への確認をおすすめします。</li>
</ul>
</div></section>
<section class="p0-sec" id="flow" data-section="p0-flow"><div class="wrap">
<h2 class="p0-h2">相談から売却までの流れ</h2>
<ol class="p0-steps">
<li><b>相談</b>（電話・LINE・フォーム）— 状況を伺います。価格だけ知りたい、でも大丈夫です。</li>
<li><b>査定</b> — 地区の相場データと物件の状態から、根拠とあわせて価格の目安をお伝えします。</li>
<li><b>家族で話し合う</b> — 期間は自由です。急かすことはありません。</li>
<li><b>売り方を決める</b> — 仲介・買取・持ち続ける、の中から合う方法を選びます。</li>
<li><b>契約・引渡し</b> — 必要な書類や手続きは、登記は司法書士など専門家と連携して進めます。</li>
</ol>
${cta(city, 'flow')}
</div></section>
<section class="p0-sec" data-section="p0-staff"><div class="wrap">
<h2 class="p0-h2">対応するのは、代表の瀧幸治です</h2>
<div class="p0-person"><img src="/assets/img/koji-rep.jpg" alt="代表 瀧幸治" width="64" height="64" loading="lazy">
<p><b>瀧幸治（代表・宅地建物取引士）</b><br>知識はAI、大手ほどの成約数はありません。だからこそ、一件ずつ根拠を示して、納得してから進めていただけるよう心がけています。分からないことは調べ直してからお答えします。</p></div>
<ul class="p0-list">
<li>最初から最後まで、担当が変わることはありません。</li>
<li>売らない選択も含めて、選択肢を整理してお伝えします。</li>
<li>登記は司法書士、税金は税理士、紛争は弁護士へ。専門外のことは専門家をご紹介できます。</li>
</ul>
</div></section><!--/P0-MID-->`;

  const company = `<!--P0-COMPANY--><section class="p0-sec" data-section="p0-company"><div class="wrap">
<h2 class="p0-h2">会社情報</h2>
<table class="p0-table">
<tr><th>会社名</th><td>合同会社エージェントエール（AGEnt-YeLL）</td></tr>
<tr><th>所在地</th><td>〒666-0017 兵庫県川西市火打1-20-10-1105</td></tr>
<tr><th>電話</th><td><a href="tel:0727028043">072-702-8043</a>（月〜土 10:00〜19:00、日曜・祝日定休）</td></tr>
<tr><th>免許</th><td>宅地建物取引業 兵庫県知事免許（1）第300618号</td></tr>
<tr><th>代表</th><td>瀧幸治（宅地建物取引士）</td></tr>
</table>
</div></section><!--/P0-COMPANY-->`;

  // 締めの決め台詞（最終CTA内・1回のみ、常時表示しない）
  const closing = `<!--P0-CLOSING--><p class="p0-eeru"><img src="/assets/img/ailekun.webp" alt="エールくん" width="46" height="46" loading="lazy"><span>諦めるのはまだ早いよ！</span></p><!--/P0-CLOSING-->`;

  return { fv, nav, worry, cards, mid, company, closing };
}

function strip(html, tag) {
  return html.replace(new RegExp(`<!--P0-${tag}-->[\\s\\S]*?<!--/P0-${tag}-->`, 'g'), '');
}

let done = [];
for (const slug of Object.keys(stats.cities)) {
  const file = path.join(ROOT, 'area', slug, 'index.html');
  if (!fs.existsSync(file)) { console.log('skip(no file)', slug); continue; }
  let html = fs.readFileSync(file, 'utf8');
  for (const t of ['FV', 'NAV', 'WORRY', 'CARDS', 'MID', 'COMPANY', 'CLOSING']) html = strip(html, t);
  // FVの最初の画像と「公的データ・無料」の帯は出さない（2026-12-12 Taki指示）
  html = html.replace(/<picture class="hero-bg"[\s\S]*?<\/picture>/g, '');
  html = html.replace(/<figure class="photo-band">[\s\S]*?<\/figure>/g, '');
  html = html.replace(/<!-- STRIP SECTION -->[\s\S]*?<section class="strip">[\s\S]*?<\/section>/g, '');
  const b = blocks(slug);
  html = html.replace('<section class="table-sec" data-section="district-data"',
    '<section class="table-sec" id="district-table" data-section="district-data"');
  html = html.replace('<section class="faq-sec" data-section="faq">',
    '<section class="faq-sec" id="faq" data-section="faq">');
  html = html.replace('表の中を上下にスクロールできます ↓', '表は上下・左右にスクロールできます ↕ ↔');
  html = html.replace(/revamp\.css\?v=[0-9a-z]+/g, 'revamp.css?v=20261212b');
  html = html.replace(/district\.js\?v=[0-9a-z]+/g, 'district.js?v=20261212');
  // FV+悩み: heroセクション直後（strip/photo-bandの前ではなく calc-sec の前に入れ、視線を一直線に）
  const calcIdx = html.indexOf('<section class="calc-sec"');
  const tableIdx = html.indexOf('<section class="table-sec"');
  if (calcIdx < 0 || tableIdx < 0) { console.log('skip(no anchor)', slug); continue; }
  html = html.slice(0, calcIdx) + b.fv + b.nav + b.worry + b.cards + html.slice(calcIdx);
  // MID: 単価表セクションの直後 = 次の <section の前
  const t2 = html.indexOf('<section class="table-sec"');
  const nextSec = html.indexOf('<section', t2 + 10);
  html = html.slice(0, nextSec) + b.mid + html.slice(nextSec);
  // COMPANY: 最終CTA（cta-h2 を含む section）の前
  const ctaH = html.lastIndexOf('cta-h2');
  const ctaSec = html.lastIndexOf('<section', ctaH);
  html = html.slice(0, ctaSec) + b.company + html.slice(ctaSec);
  // CLOSING: 最終CTAのボタン直前（締めに1回のみ）
  const btnIdx = html.indexOf('<div class="cta-btns">', ctaSec);
  if (btnIdx >= 0) html = html.slice(0, btnIdx) + b.closing + '\n    ' + html.slice(btnIdx);
  fs.writeFileSync(file, html);
  done.push(slug);
}
console.log('done:', done.join(','));
