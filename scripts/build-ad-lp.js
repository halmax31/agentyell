#!/usr/bin/env node
// 広告専用LP生成: 1悩み1ページ / メニューなし / 出口はLINE・メール・電話 / noindex
// デザイン型 (2026-12-13刷新):
//   建築家事務所HP = 全面写真・明朝の大見出し(ジャンプ率)・縦書きアクセント・
//     番号セクション・細い罫・大きな余白・日本語小ラベル（英語ラベルは使わない）
//   大手LP(キリン等) = FVで数字を大きく・1画面1メッセージ・スクロールで物語・
//     高齢層向けに文字とボタンは大きく・動きは控えめなフェードのみ
// データ: scripts/ad-lp-data.json を編集して node scripts/build-ad-lp.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'ad-lp-data.json'), 'utf8'));
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// 改行位置: PCと携帯で読みやすい切れ目を分ける。
// brk=文節の切れ目に<wbr>（ブラウザが幅で選ぶ）/ head=見出しは携帯だけ読点で改行 / sent=本文はPCだけ文ごとに改行
const brk = s => esc(s).replace(/([、。？！・／｜])/g, '$1<wbr>');
const head = s => esc(s).replace(/、/g, '、<br class="br-sp">').replace(/。/g, '。<br class="br-sp">');
// 括弧内の。では改行しない（sozoku-jikka税特例の注記が括弧途中で割れるドリフト防止・2026-12-26）
const sent = s => { let depth = 0, out = ''; for (const ch of esc(s)) { if (ch === '（' || ch === '(') depth++; if (ch === '）' || ch === ')') depth = Math.max(0, depth - 1); out += ch; if (ch === '。' && depth === 0) out += '<br class="br-pc"><wbr>'; } return out; };
const LINE = 'https://lin.ee/lTGIkc2', MAIL = 'mailto:hello@agentyell.jp';
// hero小ラベルは日本語のみ（データ側の英語eyebrowを表示時に日本語化）
const EYEBROW_JP = { 'Inherited House': '相続した実家', 'Vacant House': '空き家', 'Hard To Sell': '売れない家',
  'Tax Concerns': '税金の不安', 'Direct Buy': '空き家買取', 'Belongings Left Behind': '荷物が残った家' };
const HANDOVER = JSON.parse(fs.readFileSync(path.join(__dirname, 'lp-handover-config.json'), 'utf8'));

function page(d) {
  const front = !!d.trustFront; // いいとこ取り: B信頼・許可前倒しを本編に統合
  const measureSlug = d.slug;
  const checks = d.checklist.map((c, i) =>
    `<label class="chk"><input type="checkbox"><span class="box" aria-hidden="true"></span><span class="chk-t">${brk(c)}</span><span class="chk-n">0${i + 1}</span></label>`).join('');
  const timeline = d.timeline.map((t, i) =>
    `<div class="tl"><div class="tl-when">${esc(t.when)}</div><div class="tl-body"><span class="tl-step">${esc(d.timelineLabel||'期限')} 0${i + 1}</span><p>${sent(t.what)}</p></div></div>`).join('');
  const compare = d.compare.map((c, i) =>
    `<div class="cmp cmp-${i}"><h3>${head(c.name)}</h3><ul>${c.points.map(p => `<li>${brk(p)}</li>`).join('')}</ul></div>`).join('');
  const faq = d.faq.map(f =>
    `<details open><summary>${brk(f.q)}<span class="plus" aria-hidden="true">+</span></summary><p>${sent(f.a)}</p></details>`).join('');
  const sec = (num, guide, title, body) => `<section class="sec reveal" ${num==='01'?'id="check" role="group" aria-labelledby="check-title"':''}>
    <div class="sec-head"><span class="sec-num">${num}</span><div><h2${num==='01'?' id="check-title"':''}>${head(title)}</h2></div></div>
    <div class="sec-guide"><img src="/assets/img/ailekun.webp" alt="エールくん" width="44" height="44" loading="lazy" decoding="async"><p>${esc(guide)}</p></div>${body}</section>`;
  return `<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#1C3B8C">
<meta name="robots" content="noindex,nofollow">
<link rel="canonical" href="https://agentyell.jp/lp-ad/${d.slug}/">
<title>${esc(d.title)}｜合同会社エージェントエール</title>
<meta name="description" content="${esc(d.sub)}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://agentyell.jp/lp-ad/${d.slug}/">
<meta property="og:title" content="${esc(d.title)}｜合同会社エージェントエール">
<meta property="og:description" content="${esc(d.sub)}">
<meta property="og:image" content="https://agentyell.jp/assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ja_JP">
<meta property="og:site_name" content="AGEnt-YeLL エージェントエール">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(d.title)}｜合同会社エージェントエール">
<meta name="twitter:description" content="${esc(d.sub)}">
<meta name="twitter:image" content="https://agentyell.jp/assets/og.png">
<link rel="icon" href="/favicon.ico?v=20261212" sizes="16x16 32x32 48x48">
<link rel="icon" href="/assets/favicon.png?v=20261212" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png?v=20261212" sizes="180x180">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" as="style" href="/assets/fonts/fonts.css?v=20261226" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link href="/assets/fonts/fonts.css?v=20261226" rel="stylesheet"></noscript>
<script id="ae-internal-guard">/*内部除外: ?ae_internal=1 で自社端末を計測対象外に(解除は=0)*/try{var _q=new URLSearchParams(location.search);if(_q.get('ae_internal')==='1')localStorage.setItem('ae_internal','1');if(_q.get('ae_internal')==='0')localStorage.removeItem('ae_internal');if(localStorage.getItem('ae_internal')==='1'){window.__AE_INTERNAL=true;window['ga-disable-G-1JHXRYR3V4']=true;}}catch(e){}</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-1JHXRYR3V4"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-1JHXRYR3V4');
(function(){var q=new URLSearchParams(location.search);gtag('event','lp_variant',{lp_slug:'${measureSlug}',creative:q.get('creative')||'',utm_source:q.get('utm_source')||'',utm_medium:q.get('utm_medium')||'',utm_campaign:q.get('utm_campaign')||''});})();</script>
<script src="/assets/consent.js?v=20261226a"></script>
<link rel="stylesheet" href="/assets/lp-ad.css?v=20261226a">${front?`<style>/* trust-front (integrated) */.fronttrust{background:#fff;border-bottom:1px solid var(--line)}.fronttrust-in{max-width:720px;margin:0 auto;padding:26px 22px;display:grid;grid-template-columns:84px 1fr;gap:18px;align-items:center}.fronttrust img{width:84px;height:84px;object-fit:cover;object-position:center 18%;border-radius:50%}.fronttrust .who2{font-size:14px;color:var(--mut);line-height:1.7}.fronttrust .who2 b{color:var(--ink);font-size:17px}.fronttrust .perm{font-family:'Noto Serif JP',serif;font-size:clamp(19px,5vw,23px);line-height:1.65;color:var(--ink);margin-top:4px}.front-perms{max-width:720px;margin:0 auto;padding:0 22px 24px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.front-perms p{background:#FBEAF1;padding:14px 12px;font-size:14px;font-weight:700;line-height:1.65;text-align:center;color:var(--ink)}.sendex{background:#FBF7F0;border:1px solid var(--line);padding:16px 18px;margin-top:18px;font-size:15px;line-height:1.8}.sendex b{display:block;color:var(--ink)}.flow3{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px}.flow3 p{border-top:3px solid var(--pink);padding-top:10px;font-size:14px;line-height:1.65}.flow3 b{display:block;color:var(--ink)}@media(max-width:430px){.fronttrust-in{grid-template-columns:68px 1fr;padding:22px 20px;gap:14px}.fronttrust img{width:68px;height:68px}.front-perms{grid-template-columns:1fr;padding:0 20px 20px}.front-perms p{text-align:left}.flow3{grid-template-columns:1fr}}</style>`:''}<link rel="stylesheet" href="/assets/site-polish.css?v=20261226l">
</head><body>
<a class="skip-link" href="#main">本文へスキップ</a>
<main id="main" tabindex="-1">
<header class="hero">
  <img class="hero-bg" src="/assets/img/akiya-old-wooden-house-1080.webp" srcset="/assets/img/akiya-old-wooden-house-860.webp 860w, /assets/img/akiya-old-wooden-house-1080.webp 1080w" sizes="100vw" alt="" width="1080" height="1620" fetchpriority="high">
  <div class="hero-top">
    <div class="brand">AGEnt-YeLL</div>
    <span class="hero-badge">${esc(d.badge)}</span>
  </div>
  <p class="hero-v" aria-hidden="true">売る前に、まず整理を。</p>
  <div class="hero-in">
    <span class="eyebrow">${esc(EYEBROW_JP[d.eyebrow] || '空き家・相続の相談')}</span>
    <h1>${head(d.headline)}</h1>
    <p class="sub">${sent(d.sub)}</p>
    <div class="hero-rule" aria-hidden="true"></div>
  </div>
</header>
<div class="stats" aria-label="実績">
  <div class="stat"><b>17<i>件</i></b><span>成約実績</span></div>
  <div class="stat"><b>1<i>人</i></b><span>代表が一貫担当</span></div>
  <div class="stat"><b>0<i>円</i></b><span>相談・査定</span></div>
</div>
${front?`<section class="fronttrust" aria-label="相談相手と安心材料"><div class="fronttrust-in"><img src="/assets/img/koji-rep.jpg" srcset="/assets/img/koji-rep-252.webp 252w, /assets/img/koji-rep-336.webp 336w, /assets/img/koji-rep.jpg 504w" sizes="(max-width: 640px) 132px, 240px" alt="代表 瀧幸治" width="504" height="672" loading="lazy" decoding="async"><div><p class="who2"><b>代表　瀧幸治</b>（宅地建物取引士）<br><span class="nb">川西拠点・相談から成約まで一貫担当</span><span class="nb">｜兵庫県知事免許（1）第300618号</span></p><p class="perm">${sent(d.trustFront.permission)}</p></div></div><div class="front-perms"><p>売らなくてもいい</p><p>電話は希望したときだけ</p><p>${brk(d.trustFront.unfinished)}</p></div></section>`:''}<div class="wrap">
${sec('01', '当てはまるものだけで大丈夫だよ', '当てはまりますか？', `${checks}
  <div class="hintbox"><div class="hint-num" id="hint-num">0</div><p id="hint" role="status" aria-live="polite">当てはまるものに印を付けてね。次にやること1つだけ整理するよ。相談の義務はないよ。</p></div>
  <div class="exitbox" id="exitbox" aria-live="polite">
    <div class="exit-head"><img src="/assets/img/ailekun.webp" alt="エールくん" width="264" height="264" loading="lazy" decoding="async">
    <p class="exit-bubble" id="exitmsg">当てはまったね。次にやること1つから始めよう。チェックリストはLINEがおすすめだよ。</p></div>
${front?`<div class="sendex"><b>LINEで送るのは、これだけで大丈夫です</b>${sent(d.trustFront.sendExample)}<div class="flow3"><p><b>1. LINEで送る</b>市区町村と希望だけ</p><p><b>2. 順番を返す</b>次にやること1つを整理</p><p><b>3. 家族で判断</b>売る・売らないは後で</p></div></div>`:''}${d.taxDate?`<div class="taxdate"><p>税金の期限や、取得した時期が分かれば教えてね（任意）<small>分かれば期限に合わせて案内するよ。分からなければ空欄のままでOK。</small></p><div class="row"><select id="taxkind" aria-label="日付の種類"><option value="deadline">いつまで（期限）</option><option value="acquired">いつ取ったか（取得時期）</option></select><input type="date" id="taxdate" aria-label="税金の期限または取得時期"></div></div>`:''}
        <a class="btn line" data-cta="line-check" href="${LINE}"><span>確認してLINEで受け取る</span><span class="arr" aria-hidden="true">→</span></a>
    <div class="qrbox"><img src="https://qr-official.line.me/gs/M_181zlaqz_GW.png?oat_content=qr" alt="公式LINE QRコード" width="180" height="180" loading="lazy" decoding="async"><p>パソコンの方は、スマホで読み取るとLINEで友だち追加できます。<br>チェック結果は上のLINEボタンか、下のメールで受け取ってください。</p></div>
    <p class="exit-or">LINEが開けない人はメールでどうぞ</p>
    <form id="mailform">
      <input type="email" id="mailaddr" autocomplete="email" required placeholder="メールアドレス（you@example.jp）" aria-label="メールアドレス">
      <input type="text" id="mailhp" tabindex="-1" autocomplete="off" style="display:none">
      <button type="submit" class="btn mail" style="border:0;cursor:pointer;width:100%"><span>メールで受け取る</span><span class="arr" aria-hidden="true">→</span></button>
      <p id="mailmsg"></p>
    </form>
    <p class="note">相談だけでもOKです。しつこい営業はしません。</p>
  </div>`)}
${sec('02', d.timelineTitle + 'を見よう', esc(d.timelineTitle), timeline)}
${sec('03', '売り方、比べてみよう', '売り方を比べると', compare)}
${sec('04', '迷っていても大丈夫だよ', 'まだ迷っていても大丈夫です', `<div class="reassure"><video controls preload="none" poster="/assets/video/about-top60-web-poster.jpg?v=20261226" playsinline src="/assets/video/about-top60-web.mp4?v=20261226" width="854" height="480" aria-label="代表紹介動画（約60秒）"><track kind="captions" src="/assets/video/about-top60-ja.vtt?v=20261226" srclang="ja" label="日本語字幕"></video><div class="reassure-points"><p><b>売る・売らないは後でいい</b><span>まずは期限と選択肢を整理します。</span></p><p><b>相談だけでも歓迎</b><span>話を聞いてから決めてください。</span></p><p><b>しつこい営業はしません</b><span>代表が1件ずつ向き合います。</span></p></div></div>`)}
${sec('05', '相談相手を紹介するね', '相談相手について', `<div class="trust">
  <div class="trust-ph"><img src="/assets/img/koji-rep.jpg" srcset="/assets/img/koji-rep-252.webp 252w, /assets/img/koji-rep-336.webp 336w, /assets/img/koji-rep.jpg 504w" sizes="(max-width: 640px) 132px, 240px" alt="代表 瀧幸治" width="504" height="672" loading="lazy" decoding="async"></div>
  <div><blockquote>「分からないことは、<br>一緒に考えていきましょう」</blockquote>
  <p class="who"><b>代表　瀧幸治</b>（宅地建物取引士）<br><span class="nb">兵庫県知事免許（1）第300618号</span><br>知識はAI、成約数は大手、経験は老舗に敵いません。<br class="br-pc">だからこそ、1件ずつ丁寧に向き合います。</p></div></div>`)}
${sec('06', '気になる質問に答えるね', 'よくある質問', faq)}
</div>
<section class="final reveal">
  <span class="eyebrow">ご相談</span>
  <h2>少し安心できましたか？</h2>
  <p>よければ、相談だけでもどうぞ。<br class="br-pc">売る・売らないは、話を聞いてからで大丈夫です。</p>
  <img class="eeru" src="/assets/img/ailekun.webp" alt="エールくん" width="264" height="264" loading="lazy" decoding="async">
  <a class="btn line" id="final-line" data-cta="line-final" href="${LINE}"><span>LINEで相談する</span><span class="arr" aria-hidden="true">→</span></a>
  <a class="btn mail" href="#check"><span>当てはまるものを確認する</span><span class="arr" aria-hidden="true">↑</span></a>
  <p class="final-tel">電話でもどうぞ <a href="tel:0727028043">072-702-8043</a><span>受付 月〜土 10:00〜19:00（日曜・祝日休み）</span></p>
</section>
</main>
<footer><span class="brand">AGEnt-YeLL</span><br><span class="nb">合同会社エージェントエール</span>｜<span class="nb">兵庫県川西市火打1-20-10-1105</span><br><span class="nb">営業時間 月〜土 10:00〜19:00</span>（日曜・祝日休み）<br>電話 <a class="nb" href="tel:0727028043">072-702-8043</a></footer>
<script>
document.querySelectorAll('[data-cta]').forEach(function(a){a.addEventListener('click',function(){
  gtag('event','cta_click',{lp_slug:'${measureSlug}',cta:a.dataset.cta,track:'adlp-${measureSlug}-'+a.dataset.cta});
  if(window.fbq)fbq('track','Contact',{lp_slug:'${measureSlug}',cta:a.dataset.cta});});});
var boxes=document.querySelectorAll('.chk input'),hint=document.getElementById('hint'),hnum=document.getElementById('hint-num');
boxes.forEach(function(b){b.addEventListener('change',function(){var n=[].filter.call(boxes,function(x){return x.checked}).length;
  hnum.textContent=n;
  hint.textContent=n? n+'つ当てはまりました。全部やらなくて大丈夫。次にやること1つだけ、チェックリストで渡すね。':'当てはまるものに印を付けてね。次にやること1つだけ整理するよ。相談の義務はないよ。';
  var eb=document.getElementById('exitbox');eb.classList.toggle('show',n>0);
  if(n)document.getElementById('exitmsg').textContent=n+'つ当てはまったね。次にやること1つから始めよう。チェックリストはLINEがおすすめだよ。';
  gtag('event','lp_check',{lp_slug:'${measureSlug}',count:n});});});
var LIFF_ID='${HANDOVER.liffId}',GAS_EP='${HANDOVER.gasEndpoint}';
function checkedItems(){return [].filter.call(boxes,function(x){return x.checked}).map(function(x){return x.closest('.chk').querySelector('.chk-t').textContent});}
function taxParams(){var k=document.getElementById('taxkind'),dt=document.getElementById('taxdate');
  return (k&&dt&&dt.value)?'&tax_kind='+encodeURIComponent(k.value)+'&tax_date='+encodeURIComponent(dt.value):'';}
function refreshHandover(){var items=checkedItems(),n=items.length;
  if(LIFF_ID){document.querySelectorAll('a[data-cta^="line-"]').forEach(function(a){
    a.href=(a.id==='final-line'&&!n)?'${LINE}':'https://liff.line.me/'+LIFF_ID+'/?lp=${d.slug}&n='+n+'&items='+encodeURIComponent(items.join('|'))+taxParams();});}}
boxes.forEach(function(b){b.addEventListener('change',refreshHandover);});
['taxkind','taxdate'].forEach(function(id){var el=document.getElementById(id);if(el)el.addEventListener('change',refreshHandover);});
refreshHandover();
if(GAS_EP){var mf=document.getElementById('mailform');
  mf.addEventListener('submit',function(ev){ev.preventDefault();
    fetch(GAS_EP,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({type:'lp_mail',email:document.getElementById('mailaddr').value,hp:document.getElementById('mailhp').value,lp_slug:'${d.slug}',count:checkedItems().length,items:checkedItems(),tax_kind:(document.getElementById('taxkind')||{}).value||'',tax_date:(document.getElementById('taxdate')||{}).value||''})})
    .then(function(r){return r.json()}).then(function(j){var mm=document.getElementById('mailmsg');if(j.ok){mm.innerHTML='送ったよ！メールを見てね <svg class="ae-ic" style="width:20px;height:20px;vertical-align:-.14em;flex:none;color:#C93366" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.2 5.2 5 2.8M17.8 5.2 19 2.8"/><path d="M12 3.5c4.1 0 7 3.2 7 8 0 5-3.1 9.5-7 9.5S5 16.5 5 11.5c0-4.8 2.9-8 7-8z"/><circle cx="9.2" cy="10.2" r="1.7"/><circle cx="14.8" cy="10.2" r="1.7"/><path d="m12 12.6-1.1 1.7h2.2z"/><path d="M5.8 13.5c.8 2.7 1.9 4.7 3.4 6.2M18.2 13.5c-.8 2.7-1.9 4.7-3.4 6.2"/></svg>';}else{mm.textContent='送れなかった…アドレスを確認してね。';}})
    .catch(function(){document.getElementById('mailmsg').textContent='送れなかった…LINEでも相談できるよ。';});
    gtag('event','lp_mail_submit',{lp_slug:'${measureSlug}'});});}
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12});
  document.querySelectorAll('.reveal').forEach(function(el){io.observe(el);});
}else{document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('in');});}
</script></body></html>`;
}
for (const d of data) {
  const dir = path.join(root, 'lp-ad', d.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(d));
  console.log('generated lp-ad/' + d.slug);
}
