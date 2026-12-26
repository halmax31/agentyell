var LP_SLUG=document.currentScript.dataset.lpSlug;
document.querySelectorAll('[data-cta]').forEach(function(a){a.addEventListener('click',function(){
  gtag('event','cta_click',{lp_slug:LP_SLUG,cta:a.dataset.cta,track:'adlp-'+LP_SLUG+'-'+a.dataset.cta});
  if(window.fbq)fbq('track','Contact',{lp_slug:LP_SLUG,cta:a.dataset.cta});});});
var boxes=document.querySelectorAll('.chk input'),hint=document.getElementById('hint'),hnum=document.getElementById('hint-num');
boxes.forEach(function(b){b.addEventListener('change',function(){var n=[].filter.call(boxes,function(x){return x.checked}).length;
  hnum.textContent=n;
  hint.textContent=n? n+'つ当てはまりました。全部やらなくて大丈夫。次にやること1つだけ、チェックリストで渡すね。':'当てはまるものに印を付けてね。次にやること1つだけ整理するよ。相談の義務はないよ。';
  var eb=document.getElementById('exitbox');eb.classList.toggle('show',n>0);
  if(n)document.getElementById('exitmsg').textContent=n+'つ当てはまったね。次にやること1つから始めよう。チェックリストはLINEがおすすめだよ。';
  gtag('event','lp_check',{lp_slug:LP_SLUG,count:n});});});
var LIFF_ID='2013154328-0TpJdzv3',GAS_EP='https://script.google.com/macros/s/AKfycbznHcSClJjF6sqtZpcuzamX5Az1TSvjYMVKP4UPSVOqK7FEQK6VFmyNT2Z_EHiW8JG0/exec';
function checkedItems(){return [].filter.call(boxes,function(x){return x.checked}).map(function(x){return x.closest('.chk').querySelector('.chk-t').textContent});}
function taxParams(){var k=document.getElementById('taxkind'),dt=document.getElementById('taxdate');
  return (k&&dt&&dt.value)?'&tax_kind='+encodeURIComponent(k.value)+'&tax_date='+encodeURIComponent(dt.value):'';}
function refreshHandover(){var items=checkedItems(),n=items.length;
  if(LIFF_ID){document.querySelectorAll('a[data-cta^="line-"]').forEach(function(a){
    a.href=(a.id==='final-line'&&!n)?'https://lin.ee/lTGIkc2':'https://liff.line.me/'+LIFF_ID+'/?lp='+LP_SLUG+'&n='+n+'&items='+encodeURIComponent(items.join('|'))+taxParams();});}}
boxes.forEach(function(b){b.addEventListener('change',refreshHandover);});
['taxkind','taxdate'].forEach(function(id){var el=document.getElementById(id);if(el)el.addEventListener('change',refreshHandover);});
refreshHandover();
if(GAS_EP){var mf=document.getElementById('mailform');var mailSending=false;
  mf.addEventListener('submit',function(ev){ev.preventDefault();if(mailSending)return;var mail=document.getElementById('mailaddr').value.trim().normalize('NFKC').replace(/\s/g,'').replace(/[。、]/g,'.');/*句読点ゆれ（「agentyell。jp」等）はドットへ*/if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)){document.getElementById('mailmsg').textContent='送れなかった…アドレスを確認してね。';return;}mailSending=true;var mbtn=mf.querySelector('button[type="submit"],button');if(mbtn)mbtn.disabled=true;
    var controller=('AbortController' in window)?new AbortController():null;
    var timer=controller?setTimeout(function(){controller.abort();},15000):null;
    fetch(GAS_EP,{method:'POST',signal:controller?controller.signal:undefined,headers:{'Content-Type':'text/plain'},body:JSON.stringify({type:'lp_mail',email:mail,hp:document.getElementById('mailhp').value,lp_slug:LP_SLUG,count:checkedItems().length,items:checkedItems(),tax_kind:(document.getElementById('taxkind')||{}).value||'',tax_date:(document.getElementById('taxdate')||{}).value||''})})
    .then(function(r){return r.json()}).then(function(j){clearTimeout(timer);mailSending=false;if(mbtn&&!j.ok)mbtn.disabled=false;var mm=document.getElementById('mailmsg');if(j.ok){mm.innerHTML='送ったよ！メールを見てね <svg class="ae-ic" style="width:20px;height:20px;vertical-align:-.14em;flex:none;color:#C93366" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.2 5.2 5 2.8M17.8 5.2 19 2.8"/><path d="M12 3.5c4.1 0 7 3.2 7 8 0 5-3.1 9.5-7 9.5S5 16.5 5 11.5c0-4.8 2.9-8 7-8z"/><circle cx="9.2" cy="10.2" r="1.7"/><circle cx="14.8" cy="10.2" r="1.7"/><path d="m12 12.6-1.1 1.7h2.2z"/><path d="M5.8 13.5c.8 2.7 1.9 4.7 3.4 6.2M18.2 13.5c-.8 2.7-1.9 4.7-3.4 6.2"/></svg>';}else{mm.textContent='送れなかった…アドレスを確認してね。';}})
    .catch(function(){clearTimeout(timer);mailSending=false;if(mbtn)mbtn.disabled=false;document.getElementById('mailmsg').textContent='送れなかった…LINEでも相談できるよ。';});
    gtag('event','lp_mail_submit',{lp_slug:LP_SLUG});});}
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12});
  document.querySelectorAll('.reveal').forEach(function(el){io.observe(el);});
}else{document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('in');});}
