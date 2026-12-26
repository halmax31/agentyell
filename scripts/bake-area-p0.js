// エリアページP0テンプレート焼き込み（冪等）
// 視線ルート: FV約束+数字3+バッジ+担当者小カード → 悩み6 → 種別カード3 → 読み解き3
//   → (既存:地区相場計算・単価表) → 仲介vs買取 → 費用 → 流れ → 担当者
//   → (既存FAQ・街について・公的情報) → 会社情報 → (既存最終CTA)
// 数字は district-stats.json（地区別土地単価）と type-stats.json（種別別総額）から自動計算。
// 種別総額は国交省データの実集計（scripts/update-type-stats.js）。件数・期間・出典を必ず併記し、捏造しない。
// 法務: 断定なし・専門家誘導型。使い方: node scripts/bake-area-p0.js [root]
const fs = require('fs');
const path = require('path');
const ROOT = process.argv[2] || path.join(__dirname, '..');
const stats = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/district-stats.json'), 'utf8'));
const typeStatsPath = path.join(ROOT, 'assets/data/type-stats.json');
const typeStats = fs.existsSync(typeStatsPath) ? JSON.parse(fs.readFileSync(typeStatsPath, 'utf8')) : null;
// 総額（円）→ 万円表記。実数を丸めすぎないよう小数第2位まで保持する
const man = v => Number((v / 10000).toFixed(2)).toLocaleString('ja-JP');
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
.p0-num span{font-size:13.5px;color:#555}
.p0-badges{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}
.p0-badges span{border:1px solid #1C3B8C;color:#1C3B8C;border-radius:999px;padding:5px 12px;font-size:13.5px;font-weight:700;background:#fff}
.p0-person{display:flex;gap:14px;align-items:center;border:1px solid #e3e6ee;border-radius:14px;padding:14px;background:#fff;margin:16px 0}
.p0-person img{width:64px;height:64px;object-fit:cover;border-radius:50%;flex:none}
.p0-person p{margin:0;font-size:14.5px;line-height:1.75}
.p0-cta{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 4px}
.p0-cta a{flex:1 1 150px;text-align:center;padding:14px 10px;border-radius:12px;font-weight:800;text-decoration:none;font-size:15px}
.p0-cta .a1{background:#C93366;color:#fff}.p0-cta .a2{background:#007A00;color:#fff}.p0-cta .a3{background:#fff;color:#1C3B8C;border:2px solid #1C3B8C}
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
.p0-note{font-size:13.5px;color:#666;line-height:1.8}
.p0-steps{counter-reset:p0s;margin:16px 0;padding:0;list-style:none}
.p0-steps li{position:relative;padding:0 0 20px 46px;font-size:15px;line-height:1.85}
.p0-steps li::before{counter-increment:p0s;content:counter(p0s);position:absolute;left:0;top:0;width:32px;height:32px;border-radius:50%;background:#1C3B8C;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center}
.p0-needs{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:18px 0}
.p0-need{display:block;border:1px solid #e3e6ee;border-top:4px solid #1C3B8C;border-radius:14px;padding:16px 14px;background:#fff;text-decoration:none;color:#1F2430}
.p0-need:nth-child(2){border-top-color:#C93366}.p0-need:nth-child(3){border-top-color:#007A00}
.p0-need small{display:block;font-size:13.5px;font-weight:800;color:#6E6E6E;letter-spacing:.08em}
.p0-need b{display:block;font-size:16.5px;margin:4px 0 8px;color:#0F2660}
.p0-need .ans{display:block;font-size:14px;line-height:1.75;color:#444}
.p0-need .ans strong{color:#1C3B8C;font-size:17px}
.p0-need .go{display:block;margin-top:10px;font-size:13.5px;font-weight:800;color:#C93366}
@media(max-width:640px){.p0-check{grid-template-columns:1fr}.p0-cards{grid-template-columns:1fr}.p0-nums{grid-template-columns:repeat(3,1fr);gap:8px}.p0-needs{grid-template-columns:1fr}}
.p0-nav{padding:10px 0 4px}.p0-nav .wrap{max-width:880px;margin:0 auto;padding:0 20px}
.p0-chips{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 12px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.p0-chips::-webkit-scrollbar{display:none}
.p0-chips a{flex:none;min-height:44px;display:flex;align-items:center;padding:10px 18px;border:1.5px solid #1C3B8C;border-radius:999px;color:#1C3B8C;font-weight:700;font-size:14.5px;text-decoration:none;background:#fff}
#market,#district-table,#p0-compare,#p0-cost,#flow,#faq,#calc{scroll-margin-top:84px}
.p0-eeru{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 0 20px;color:#fff;font-weight:800;font-size:16.5px}
.p0-eeru img{width:46px;height:46px;border-radius:50%;background:#fff;object-fit:contain;flex:none}

.p0-hook{font-size:clamp(24px,5.2vw,36px);line-height:1.35;margin:0 0 10px;color:#0F2660}
.p0-hook em{font-style:normal;color:#C93366}
.p0-bars{margin:20px 0 6px;display:grid;gap:12px}
.p0-bar{display:grid;grid-template-columns:7.5em 1fr auto;align-items:center;gap:10px;font-size:13.5px}
.p0-bar .nm{font-weight:700;color:#0F2660;line-height:1.35}
.p0-bar .nm small{display:block;font-weight:400;color:#6E6E6E;font-size:11.5px}
.p0-bar .track{height:20px;background:#eef1f8;border-radius:999px;overflow:hidden}
.p0-bar .fill{display:block;height:100%;width:var(--w);border-radius:999px;background:linear-gradient(90deg,#1C3B8C,#3b6fe0);transition:width 1.1s cubic-bezier(.22,1,.36,1)}
.p0-bar.mid .fill{background:linear-gradient(90deg,#C93366,#ff7aa8)}
.p0-bar.lo .fill{background:linear-gradient(90deg,#9db4e4,#c3d2f2)}
.p0-bar .val{font-weight:800;color:#1C3B8C;white-space:nowrap;font-size:14.5px}
.p0-anim .p0-bar .fill{width:0}
.p0-anim .in .p0-bar .fill,.p0-anim .p0-bars.in .fill{width:var(--w)}
.p0-rank{display:grid;gap:10px;margin:16px 0}
.p0-rank .p0-bar{grid-template-columns:2em 7.5em 1fr auto}
.p0-rank .rk{font-weight:900;color:#C93366;font-size:17px;text-align:center}
.p0-insights{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:16px 0}
.p0-insight{border:1px solid #e3e6ee;border-radius:14px;padding:16px 14px;background:#fff}
.p0-insight b{display:block;font-size:clamp(22px,4.6vw,32px);color:#C93366;line-height:1.15}
.p0-insight span{font-size:13.5px;line-height:1.7;color:#444;display:block;margin-top:6px}
.p0-reveal{transition:opacity .7s ease,transform .7s ease}
.p0-anim .p0-reveal{opacity:0;transform:translateY(22px)}
.p0-anim .p0-reveal.in{opacity:1;transform:none}
.p0-progress{position:fixed;top:0;left:0;height:3px;width:0;background:#C93366;z-index:999;pointer-events:none}
@media(max-width:640px){.p0-insights{grid-template-columns:1fr}.p0-bar{grid-template-columns:6em 1fr auto}.p0-rank .p0-bar{grid-template-columns:1.6em 6em 1fr auto}}
@media(prefers-reduced-motion:reduce){.p0-reveal,.p0-bar .fill{transition:none}.p0-anim .p0-reveal{opacity:1;transform:none}.p0-anim .p0-bar .fill{width:var(--w)}}

.p0-guide{display:flex;align-items:center;gap:12px;margin:0 0 16px}
.p0-guide img{width:56px;height:56px;object-fit:contain;flex:none;animation:p0bob 2.6s ease-in-out infinite}
.p0-guide .bub{position:relative;background:#fff7fa;border:1.5px solid #f6c3d8;border-radius:16px;padding:10px 16px;font-weight:700;font-size:15px;line-height:1.6;color:#0F2660}
.p0-guide .bub::before{content:"";position:absolute;left:-8px;top:50%;width:14px;height:14px;background:#fff7fa;border-left:1.5px solid #f6c3d8;border-bottom:1.5px solid #f6c3d8;transform:translateY(-50%) rotate(45deg)}
@keyframes p0bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@media(prefers-reduced-motion:reduce){.p0-guide img{animation:none}}
</style>`;

function eeru(text) {
  return `<div class="p0-guide"><img src="/assets/img/ailekun.webp" alt="エールくん" width="56" height="56" loading="lazy" decoding="async"><p class="bub" style="margin:0">${text}</p></div>`;
}
function cta(city, pos) {
  // 査定フォームボタンは置かない（2026-12-12 Taki意見「査定導線を最小限に」で本番ページから撤去済み。
  // 生成器が古いままだと再生成で復活するため、ここを本番表示に同期する）
  return `<div class="p0-cta">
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
  const rel = ds.filter(d => d.n >= 5);
  const pool = rel.length >= 2 ? rel : ds;
  const hiR = pool.reduce((a, d) => d.median > a.median ? d : a);
  const loR = pool.reduce((a, d) => d.median < a.median ? d : a);
  const ratio = loR.median > 0 ? hiR.median / loR.median : 1;
  const ratioJ = ratio >= 10 ? Math.round(ratio) : Math.round(ratio * 10) / 10;
  const rank = [...pool].sort((a, b) => b.median - a.median).slice(0, 5);
  const barW = v => Math.max(4, Math.round(Math.sqrt(v / hiR.median) * 100)); // 平方根スケール（開きが大きい市でもバーが見える）
  // 坪単価表示：1万円/坪未満は「約0万円」にならないよう円単位の実数で出す（カウントアップ対象外）
  const tsuboVal = (tsubo) => tsubo >= 10000
    ? `<span data-count="${Math.round(tsubo / 10000)}">約${fmt(tsubo / 10000)}</span>万円/坪`
    : `約${fmt(tsubo)}円/坪`;

  // 極端な倍率（100倍超）は見出しに出さない（2026-12-15 audit P0。不信感につながるため）。
  // 数字自体は insight ボックス（約○倍）に残す。
  const hook = ratio > 100
    ? `${city}の土地、地区で<em>価格が大きく</em>違います。`
    : `${city}の土地、地区で<em>約${ratioJ}倍</em>違います。`;
  // 伊丹のリードはSEO順位対策で個別調整済み（f6d0e5d）。再生成で戻らないよう保持する
  const lead = slug === 'itami'
    ? `同じ${city}でも、地区が違えば価格は別物。空き家・相続した実家の査定も、地区の相場を根拠に無料でお伝えします。売却義務はありません（実取引${fmt(total)}件・${updatedJ}時点）。`
    : `同じ${city}でも、地区が違えば価格は別物。あなたの地区はどこらへんか、まず感覚で見てください（実取引${fmt(total)}件・${updatedJ}時点）。`;
  const bgImg = fs.existsSync(path.join(ROOT, 'assets/img', `area-bg-${slug}.webp`)) ? `/assets/img/area-bg-${slug}.webp` : '/assets/img/area-bg-residential-street.webp';
  const fv = `<!--P0-FV-->${CSS}<div class="p0-progress" aria-hidden="true"></div><section class="p0-sec p0-reveal" data-section="p0-fv" style="background-image:linear-gradient(rgba(255,253,250,.92),rgba(255,253,250,.97)),url('${bgImg}');background-size:cover;background-position:center"><div class="wrap">
${eeru(`ぼく、エールくん。${city}で“自分の家はいくら？”を知りたい人へ。まず地区の相場を感覚でつかもう。`)}
<h2 class="p0-hook">${hook}</h2>
<p class="p0-note">※商業地と山間部など条件の違う地区を含む、両極の開きです。多くの地区はこの間に入ります。</p>
<p class="p0-lead">${lead}</p>
<div class="p0-bars" role="img" aria-label="${city}の地区別土地単価。高い地区${hiR.name}は1坪約${fmt(hiR.tsubo)}円、真ん中は約${fmt(tsubo)}円、安い地区${loR.name}は約${fmt(loR.tsubo)}円">
<div class="p0-bar"><span class="nm">${hiR.name}<small>高い地区・${hiR.n}件</small></span><span class="track"><span class="fill" style="--w:100%"></span></span><span class="val">${tsuboVal(hiR.tsubo)}</span></div>
<div class="p0-bar mid"><span class="nm">${city}の真ん中<small>${ds.length}地区の中央</small></span><span class="track"><span class="fill" style="--w:${barW(med)}%"></span></span><span class="val">${tsuboVal(tsubo)}</span></div>
<div class="p0-bar lo"><span class="nm">${loR.name}<small>安い地区・${loR.n}件</small></span><span class="track"><span class="fill" style="--w:${barW(loR.median)}%"></span></span><span class="val">${tsuboVal(loR.tsubo)}</span></div>
</div>
<p class="p0-note">土地の実取引中央値（国土交通省「不動産情報ライブラリ」）。地区の真ん中は地区中央値の中央です。バーの幅は見やすさのため調整しています。個別物件の価格を保証するものではありません。</p>
<div class="p0-needs">
<a class="p0-need" href="#calc" data-track="p0-need-price"><small>知りたいこと 1</small><b>自分の家はいくら？</b><span class="ans">30坪なら土地だけで<strong>約${fmt(tsubo*30/10000)}万円</strong>が真ん中の目安。</span><span class="go">地区を選んで計算する →</span></a>
<a class="p0-need" href="#p0-compare" data-track="p0-need-sell"><small>知りたいこと 2</small><b>そもそも売れる？</b><span class="ans">取引は<strong>${fmt(total)}件</strong>。古い家・荷物そのままでも進められる場合があります。</span><span class="go">仲介と買取を比べる →</span></a>
<a class="p0-need" href="#p0-cost" data-track="p0-need-cost"><small>知りたいこと 3</small><b>費用はいくら？</b><span class="ans">1,000万円で売れたら手数料上限<strong>39.6万円</strong>。売れなければ0円。</span><span class="go">費用の内訳を見る →</span></a>
</div>
<div class="p0-badges"><span>宅地建物取引士が直接対応</span><span>売却義務なし</span><span>荷物・名義そのままで相談可</span></div>
<div class="p0-person"><img src="/assets/img/koji-rep.jpg" srcset="/assets/img/koji-rep-252.webp 252w, /assets/img/koji-rep-336.webp 336w, /assets/img/koji-rep.jpg 504w" sizes="64px" alt="代表 瀧幸治" width="64" height="64" loading="lazy" decoding="async">
<p><b>代表・宅地建物取引士　瀧幸治</b><br>売らなくても大丈夫です。まずは価格だけ知って、売る・貸す・持ち続けるを一緒に考えましょう。</p></div>
${cta(city, 'fv')}
</div></section>
<script>(function(){if(window.__p0anim)return;window.__p0anim=1;var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;document.documentElement.classList.add('p0-anim');
function count(el){var t=+el.getAttribute('data-count');if(rm||!t)return;var st=null;function step(ts){if(!st)st=ts;var k=Math.min(1,(ts-st)/1100);k=1-Math.pow(1-k,3);el.textContent='約'+Math.round(t*k).toLocaleString('ja-JP');if(k<1)requestAnimationFrame(step)}requestAnimationFrame(step)}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');e.target.querySelectorAll('[data-count]').forEach(count);io.unobserve(e.target)}})},{threshold:.18});
document.querySelectorAll('.p0-reveal,.p0-bars,.p0-rank,.p0-insights').forEach(function(el){io.observe(el)});
var bar=document.querySelector('.p0-progress');addEventListener('scroll',function(){var h=document.documentElement;var m=h.scrollHeight-h.clientHeight;bar.style.width=(m>0?h.scrollTop/m*100:0)+'%'},{passive:true});})();</script><!--/P0-FV-->`;

  // チップ目次6個（FV直下）。簡易計算入口はFVのニーズカード1（#calc）が担う
  const nav = `<!--P0-NAV--><nav class="p0-nav" aria-label="このページの目次"><div class="wrap">
<div class="p0-chips"><a href="#market">相場</a><a href="#district-table">地区表</a><a href="#p0-compare">売り方</a><a href="#p0-cost">費用</a><a href="#flow">流れ</a><a href="#faq">FAQ</a></div>
</div></nav><!--/P0-NAV-->`;

  const worry = `<!--P0-WORRY--><section class="p0-sec p0-reveal" data-section="p0-worry"><div class="wrap">
${eeru('こんな家でも大丈夫。まずは見てみて')}
<h2 class="p0-h2">こんな状態でも、相談から始められます</h2>
<div class="p0-check">
<div>相続した実家が空き家のままになっている</div>
<div>相続登記がまだ終わっていない</div>
<div>家財や荷物が残ったままで片付けられない</div>
<div>遠方に住んでいて現地へ行けない</div>
<div>近所に知られずに進めたい</div>
<div>解体すべきか、そのまま売れるか分からない</div>
</div>
<p class="p0-lead">当てはまれば、そのままの状態で相談できます。</p>
</div></section><!--/P0-WORRY-->`;

  const rankRows = rank.map((d, i) => `<div class="p0-bar"><span class="rk">${i + 1}</span><span class="nm">${d.name}<small>${d.n}件</small></span><span class="track"><span class="fill" style="--w:${barW(d.median)}%"></span></span><span class="val">${tsuboVal(d.tsubo)}</span></div>`).join('\n');
  // 種別カード（戸建・マンション・土地の総額中央値）。データが無い種別は出さない
  const tc = typeStats && typeStats.cities[slug];
  const typeCard = (label, s) => s && s.n >= 3 ? `<div class="p0-card"><h3>${label}</h3><b>中央値 約${man(s.median)}万円</b><p>真ん中半分は約${man(s.q25)}〜${man(s.q75)}万円<br>実取引${fmt(s.n)}件${s.n < 30 ? '（件数が少ないため参考値）' : ''}</p></div>` : '';
  const typeCards = tc ? `
<h2 class="p0-h2" style="margin-top:34px">${city}で実際に売れた総額（種別別）</h2>
<p class="p0-lead">土地の単価だけでなく、家そのものがいくらで売れたか。種別ごとの総額の真ん中です。</p>
<div class="p0-cards">
${typeCard('戸建（土地と建物）', tc.house)}
${typeCard('マンション（中古マンション等）', tc.mansion)}
${typeCard('土地のみ', tc.land)}
</div>
<p class="p0-note">出典：国土交通省「不動産情報ライブラリ」不動産取引価格情報（${typeStats.periodFrom.year}年第${typeStats.periodFrom.quarter}四半期〜${typeStats.periodTo.year}年第${typeStats.periodTo.quarter}四半期の取引を集計、${typeStats.updated.replace(/(\d+)-(\d+)-(\d+)/, (_, y, m, d) => `${y}年${+m}月${+d}日`)}時点）。土地・戸建は面積20㎡以上2,000㎡未満、マンションは専有面積10㎡以上500㎡未満の取引が対象です。新築・築年数・広さ・地区で価格は大きく変わるため、個別物件の価格を保証するものではありません。</p>` : '';
  const cards = `<!--P0-CARDS--><section class="p0-sec p0-reveal" id="market" data-section="p0-cards"><div class="wrap">
${eeru('高い地区はどこかな？ランキングだよ')}
<h2 class="p0-h2">${city}で土地が高い地区ベスト5</h2>
<p class="p0-lead">取引5件以上の地区から、土地単価の高い順です。あなたの地区と比べてみてください。</p>
<div class="p0-rank">
${rankRows}
</div>
<p class="p0-note">出典：国土交通省「不動産情報ライブラリ」不動産取引価格情報（${updatedJ}時点、${ds.length}地区・${fmt(total)}件）。バーの幅は見やすさのため調整しています。戸建ては土地＋建物の状態、マンションは棟ごとに変わるため、個別に査定します。</p>
${typeCards}
<h2 class="p0-h2" style="margin-top:34px">数字で見る、${city}の3つの事実</h2>
<div class="p0-insights">
<div class="p0-insight"><b>約${ratioJ}倍</b><span>高い地区（${hiR.name}）と安い地区（${loR.name}）の土地単価の開き。市全体の平均より、地区の数字が大事です。</span></div>
<div class="p0-insight"><b>${fmt(total)}件</b><span>確認できた土地取引の件数。動いている地区かどうかは、件数でも分かります。</span></div>
<div class="p0-insight"><b>${small}地区</b><span>取引5件未満で参考値の地区。件数が少ないと1件で中央値が動くため、幅を持って見てください。</span></div>
</div>
<p class="p0-lead">相場は出発点です。接道・形状・建物の状態・名義で実際の価格は変わります。数字を見たうえで、個別の査定で確認するのが確実です。</p>
</div></section><!--/P0-CARDS-->`;

  const mid = `<!--P0-MID--><section class="p0-sec p0-reveal" id="p0-compare" data-section="p0-compare"><div class="wrap">
${eeru('売り方は2つ。どっちが合うかな？')}
<h2 class="p0-h2">仲介と買取、どちらが合うか</h2>

<table class="p0-table"><tr><th scope="col"></th><th scope="col">仲介（市場で買主を探す）</th><th scope="col">買取（業者が直接買う）</th></tr>
<tr><th scope="row">価格の傾向</th><td>市場価格に近づく場合があります</td><td>業者の再販売を前提とするため、仲介より低くなる傾向があります</td></tr>
<tr><th scope="row">期間の目安</th><td>販売開始から数か月かかる場合があります</td><td>条件が合えば短期間で進む場合があります</td></tr>
<tr><th scope="row">片付け・内覧</th><td>内覧対応や片付けが必要になる場合があります</td><td>現況のまま相談できる場合があります</td></tr>
<tr><th scope="row">費用</th><td>契約成立時に仲介手数料が発生します</td><td>仲介手数料は発生しません</td></tr></table>
<p class="p0-note">当社で買取できるかどうかは物件ごとに異なります。まずは状況を伺い、両方の選択肢を比べてご提案します。</p>
</div></section>
<section class="p0-sec p0-reveal" id="p0-cost" data-section="p0-cost"><div class="wrap">
${eeru('費用は上限が決まってるよ')}
<h2 class="p0-h2">売却にかかる費用</h2>
<p class="p0-lead">主な費用は仲介手数料。上限は法律で決まっています。</p>
<table class="p0-table"><tr><th scope="col">売買価格</th><th scope="col">仲介手数料の上限</th></tr>
<tr><td>200万円以下</td><td>価格の5%＋消費税</td></tr>
<tr><td>200万円超〜400万円以下</td><td>価格の4%＋2万円＋消費税</td></tr>
<tr><td>400万円超</td><td>価格の3%＋6万円＋消費税</td></tr></table>
<ul class="p0-list">
<li>仲介手数料は、売買契約が成立したときに発生するのが一般的です。</li>
<li>その他、登記費用・測量費用・解体や片付けの費用がかかる場合があります。必要なものは査定時に整理してお伝えします。</li>
<li>譲渡所得税などの税金は、保有期間や特例の適用で変わります。個別の税額は税理士または税務署への確認をおすすめします。</li>
</ul>
</div></section>
<section class="p0-sec p0-reveal" id="flow" data-section="p0-flow"><div class="wrap">
${eeru('流れは5つだけ。急がなくて大丈夫')}
<h2 class="p0-h2">相談から売却までの流れ</h2>
<ol class="p0-steps">
<li><b>相談</b>（電話・LINE・フォーム）— 状況を伺います。価格だけ知りたい、でも大丈夫です。</li>
<li><b>査定</b> — 地区の相場データと物件の状態から、根拠とあわせて価格の目安をお伝えします。</li>
<li><b>家族で話し合う</b> — 期間は自由です。急かすことはありません。</li>
<li><b>売り方を決める</b> — 仲介・買取・持ち続ける、の中から合う方法を選びます。</li>
<li><b>契約・引渡し</b> — 必要な書類や手続きは、登記は司法書士など専門家をご紹介します。</li>
</ol>
${cta(city, 'flow')}
</div></section>
<section class="p0-sec p0-reveal" data-section="p0-staff"><div class="wrap">
${eeru('最後に、担当する人を紹介するね')}
<h2 class="p0-h2">対応するのは、代表の瀧幸治です</h2>
<div class="p0-person"><img src="/assets/img/koji-rep.jpg" srcset="/assets/img/koji-rep-252.webp 252w, /assets/img/koji-rep-336.webp 336w, /assets/img/koji-rep.jpg 504w" sizes="64px" alt="代表 瀧幸治" width="64" height="64" loading="lazy" decoding="async">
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
<tr><th scope="row">会社名</th><td>合同会社エージェントエール（AGEnt-YeLL）</td></tr>
<tr><th scope="row">所在地</th><td>〒666-0017 兵庫県川西市火打1-20-10-1105</td></tr>
<tr><th scope="row">電話</th><td><a href="tel:0727028043">072-702-8043</a>（月〜土 10:00〜19:00、日曜・祝日定休）</td></tr>
<tr><th scope="row">免許</th><td>宅地建物取引業 兵庫県知事免許（1）第300618号</td></tr>
<tr><th scope="row">代表</th><td>瀧幸治（宅地建物取引士）</td></tr>
</table>
</div></section><!--/P0-COMPANY-->`;

  // 締めの決め台詞（最終CTA内・1回のみ、常時表示しない）
  const closing = `<!--P0-CLOSING--><p class="p0-eeru"><img src="/assets/img/ailekun.webp" alt="エールくん" width="46" height="46" loading="lazy" decoding="async"><span>諦めるのはまだ早いよ！</span></p><!--/P0-CLOSING-->`;

  return { fv, nav, worry, cards, mid, company, closing };
}

function strip(html, tag) {
  if (tag === 'CLOSING') {
    // CLOSINGは挿入時に後ろへ '\n    ' を足すため、除去時に前後の空白行ごと畳まないと
    // 再実行のたびに空行が1行ずつ増える（過去に蓄積した空行もここで掃除する）
    return html.replace(/(?:[ \t]*\n)+([ \t]*)<!--P0-CLOSING-->[\s\S]*?<!--\/P0-CLOSING-->(?:\n[ \t]*)?/g, '\n$1');
  }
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
  html = html.replace(/revamp\.css\?v=[0-9a-z]+/g, 'revamp.css?v=20261226f');
  // site-polish（2026-12-26 夜通し続き）: focus-visible・reduced-motion・AA色をareaへ波及。
  // 旧色は担当Yでinline直接AA化済みのため、ここは共通指定の波及が目的。冪等に1行だけ入れる。
  if (/site-polish\.css/.test(html)) html = html.replace(/site-polish\.css\?v=[0-9a-z]+/g, 'site-polish.css?v=20261226l');
  else html = html.replace(/(<link rel="stylesheet" href="\/assets\/megamenu\.css\?v=[0-9a-z]+">)/, '$1\n<link rel="stylesheet" href="/assets/site-polish.css?v=20261226l">');
  html = html.replace(/district\.js\?v=[0-9a-z]+/g, 'district.js?v=20261226a');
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
{
  const idx = path.join(ROOT, 'area', 'index.html');
  if (fs.existsSync(idx)) {
    let h = fs.readFileSync(idx, 'utf8');
    if (/site-polish\.css/.test(h)) h = h.replace(/site-polish\.css\?v=[0-9a-z]+/g, 'site-polish.css?v=20261226l');
    else h = h.replace(/(<link rel="stylesheet" href="\/assets\/megamenu\.css\?v=[0-9a-z]+">)/, '$1\n<link rel="stylesheet" href="/assets/site-polish.css?v=20261226l">');
    fs.writeFileSync(idx, h);
  }
}
console.log('done:', done.join(','));
