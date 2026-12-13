#!/usr/bin/env node
// 広告専用LP生成: 1悩み1ページ / メニューなし / 出口はLINE・メールのみ / noindex
// 型: 野村=2分岐と一覧逃がし、三井=選択肢比較表、夢の空家相談=悩み自己判定、
//     GEEZ=チェックリスト+比較表+期限表、すまいValue=FV即行動(煽り・反復は借りない)
// データ: scripts/ad-lp-data.json を編集して node scripts/build-ad-lp.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'ad-lp-data.json'), 'utf8'));
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LINE = 'https://lin.ee/lTGIkc2', MAIL = 'mailto:hello@agentyell.jp';

function page(d) {
  const checks = d.checklist.map(c => `<label class="chk"><input type="checkbox"><span>${esc(c)}</span></label>`).join('');
  const timeline = d.timeline.map(t => `<div class="tl"><b>${esc(t.when)}</b><p>${esc(t.what)}</p></div>`).join('');
  const compare = d.compare.map(c => `<div class="cmp"><h3>${esc(c.name)}</h3><ul>${c.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul></div>`).join('');
  const faq = d.faq.map(f => `<details open><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
  const cta = pos => `<div class="cta">
    <a class="btn line" data-cta="line-${pos}" href="${LINE}">LINEで相談する</a>
    <a class="btn mail" data-cta="mail-${pos}" href="${MAIL}?subject=${encodeURIComponent(d.mailSubject)}">メールで相談する</a>
    <p class="note">相談だけでもOKです。しつこい営業はしません。</p></div>`;
  return `<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>${esc(d.title)}｜合同会社エージェントエール</title>
<link rel="icon" href="/favicon.ico?v=20261212">
<script>try{var q=new URLSearchParams(location.search);if(q.get('ae_internal')==='1')localStorage.setItem('ae_internal','1');if(localStorage.getItem('ae_internal')==='1')window['ga-disable-G-1JHXRYR3V4']=true;}catch(e){}</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-1JHXRYR3V4"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-1JHXRYR3V4');
(function(){var q=new URLSearchParams(location.search);gtag('event','lp_variant',{lp_slug:'${d.slug}',creative:q.get('creative')||'',utm_source:q.get('utm_source')||'',utm_medium:q.get('utm_medium')||'',utm_campaign:q.get('utm_campaign')||''});})();</script>
<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','1350679777120300');fbq('track','PageView');</script>
<style>
:root{--navy:#1C3B8C;--pink:#E84080;--cream:#FFFBF5;--pinkbg:#FFF1F6}
*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Noto Sans JP',sans-serif;background:var(--cream);color:#1a1a2e;line-height:1.7;font-size:17px}
.wrap{max-width:640px;margin:0 auto;padding:0 20px 110px}
.hero{background:linear-gradient(160deg,#FFF6E8,#FFE3EE);padding:36px 20px 28px;text-align:center}
.hero img{width:110px}.hero h1{font-size:30px;line-height:1.4;color:var(--navy);margin:12px 0}
.hero .sub{font-size:18px}.badge{display:inline-block;background:var(--pink);color:#fff;font-weight:bold;padding:4px 14px;border-radius:999px}
section{margin:36px 0}h2{font-size:23px;color:var(--navy);border-left:6px solid var(--pink);padding-left:10px;margin-bottom:16px}
.chk{display:flex;gap:10px;background:#fff;border:2px solid #F3D9E4;border-radius:14px;padding:14px;margin:10px 0;font-size:18px;cursor:pointer}
.chk input{width:24px;height:24px;accent-color:var(--pink)}
.tl{background:#fff;border-radius:14px;padding:16px;margin:10px 0;border-top:6px solid var(--navy)}.tl b{font-size:22px;color:var(--pink)}
.cmp{background:#fff;border-radius:14px;padding:18px;margin:12px 0}.cmp h3{color:var(--navy)}.cmp li{margin-left:20px}
.trust{display:flex;gap:16px;background:var(--pinkbg);border-radius:16px;padding:18px;align-items:center}
.trust img{width:92px;height:92px;object-fit:cover;border-radius:50%}
details{background:#fff;border-radius:12px;padding:14px 16px;margin:10px 0}summary{font-weight:bold;cursor:pointer}
.cta{text-align:center;margin:28px 0}.btn{display:block;max-width:420px;margin:12px auto;padding:18px;border-radius:999px;font-size:20px;font-weight:bold;text-decoration:none;color:#fff}
.btn.line{background:#06C755}.btn.mail{background:var(--navy)}.note{font-size:14px;color:#5a5a6a}
.bar{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #eee;display:flex;gap:10px;padding:10px 14px calc(10px + env(safe-area-inset-bottom))}
.bar a{flex:1;text-align:center;padding:14px;border-radius:999px;color:#fff;font-weight:bold;text-decoration:none;font-size:17px}
.bar .l{background:#06C755}.bar .m{background:var(--navy)}
footer{font-size:13px;color:#5a5a6a;text-align:center;padding:20px}
@media(max-width:430px){.hero h1{font-size:26px}body{font-size:16px}}
</style></head><body>
<header class="hero"><span class="badge">${esc(d.badge)}</span><br>
<img src="/assets/img/ailekun.webp" alt="エールくん">
<h1>${esc(d.headline)}</h1><p class="sub">${esc(d.sub)}</p></header>
<div class="wrap">
${cta('fv')}
<section><h2>当てはまりますか？</h2>${checks}<p class="note" id="hint">1つでも当てはまれば、相談する価値があります。</p></section>
<section><h2>${esc(d.timelineTitle)}</h2>${timeline}</section>
<section><h2>売り方を比べると</h2>${compare}</section>
<section><div class="trust"><img src="/assets/img/koji-rep.jpg" alt="代表 瀧幸治">
<div><b>代表の瀧幸治が一貫担当</b><p>兵庫県知事免許（1）第300618号／成約実績17件。知識はAI、成約数は大手、経験は老舗に敵いません。分からないことは、一緒に考えます。</p></div></div></section>
<section><h2>よくある質問</h2>${faq}</section>
${cta('end')}
</div>
<footer>合同会社エージェントエール｜兵庫県川西市火打1-20-10-1105｜月〜土 10:00–19:00</footer>
<nav class="bar"><a class="l" data-cta="line-bar" href="${LINE}">LINEで相談</a><a class="m" data-cta="mail-bar" href="${MAIL}?subject=${encodeURIComponent(d.mailSubject)}">メールで相談</a></nav>
<script>
document.querySelectorAll('[data-cta]').forEach(function(a){a.addEventListener('click',function(){
  gtag('event','cta_click',{lp_slug:'${d.slug}',cta:a.dataset.cta});
  if(window.fbq)fbq('track','Contact',{lp_slug:'${d.slug}',cta:a.dataset.cta});});});
var boxes=document.querySelectorAll('.chk input'),hint=document.getElementById('hint');
boxes.forEach(function(b){b.addEventListener('change',function(){var n=[].filter.call(boxes,function(x){return x.checked}).length;
  hint.textContent=n? n+'つ当てはまりました。LINEで「${esc(d.keyword)}」と送ると、チェックリストが届きます。':'1つでも当てはまれば、相談する価値があります。';
  gtag('event','lp_check',{lp_slug:'${d.slug}',count:n});});});
</script></body></html>`;
}
for (const d of data) {
  const dir = path.join(root, 'lp-ad', d.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(d));
  console.log('generated lp-ad/' + d.slug);
}
