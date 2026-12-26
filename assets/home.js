function kanjiDigits(s){var m={'〇':'0','零':'0','一':'1','二':'2','三':'3','四':'4','五':'5','六':'6','七':'7','八':'8','九':'9'};return String(s).replace(/[〇零一二三四五六七八九]/g,function(ch){return m[ch]})}/*電話・郵便番号の漢数字ゆれ（「〇九〇…」「六六六-〇〇一七」等）を1桁ずつ数字へ*/
// ✅ 改善版：スクロール600px で表示 + transform アニメーション
(function(){var el=document.getElementById('float');if(!el)return;var ticking=false;function update(){ticking=false;el.classList.toggle('show',scrollY>600);}window.addEventListener('scroll',function(){if(ticking)return;ticking=true;requestAnimationFrame(update);},{passive:true});update();})();
// data-track 計測は assets/track.js の委譲リスナーに一本化（2026-12-11）

// 電話番号だけコールバック（berger/hp-ig-contact）
// GAS受け口（type:'callback'）の対応が入るまでは、送信してもサーバー側に記録されない。
// そのため電話CTA（tel:）を必ず併記している。GAS対応後に有効化される前提の実装。
(function(){
  var GAS_URL='https://script.google.com/macros/s/AKfycbznHcSClJjF6sqtZpcuzamX5Az1TSvjYMVKP4UPSVOqK7FEQK6VFmyNT2Z_EHiW8JG0/exec';
  var loaded=Date.now();
  var form=document.getElementById('cb-form-top');
  if(!form)return;
  var sending=false;
  form.addEventListener('submit',function(e){
    e.preventDefault();if(sending)return;
    var tel=kanjiDigits((document.getElementById('cb-tel-top').value||'').normalize('NFKC')).replace(/[^0-9]/g,'').replace(/^81(?=\d{9,10}$)/,'0');
    var telEl=document.getElementById('cb-tel-top'),errEl=document.getElementById('cb-err-top');
    if(!/^0\d{9,10}$/.test(tel)){errEl.textContent='電話番号を正しく入力してください。';errEl.hidden=false;telEl.setAttribute('aria-invalid','true');telEl.setAttribute('aria-describedby','cb-err-top');telEl.focus();return;}
    errEl.hidden=true;telEl.removeAttribute('aria-invalid');telEl.removeAttribute('aria-describedby');
    sending=true;var btn=form.querySelector('button');
    btn.disabled=true;btn.textContent='送信中...';
    var controller=('AbortController' in window)?new AbortController():null;
    var timer=controller?setTimeout(function(){controller.abort()},15000):null;
    fetch(GAS_URL,{method:'POST',mode:'no-cors',signal:controller?controller.signal:undefined,headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify({type:'callback',phone:tel,page:'top',
        website:(document.getElementById('cb-website-top')||{}).value||'',elapsed:Date.now()-loaded})})
    .then(function(){clearTimeout(timer);
      form.style.display='none';
      var doneEl=document.getElementById('cb-done-top');doneEl.hidden=false;doneEl.focus({preventScroll:true});
      if(typeof window.clarity==='function')window.clarity('event','callback-top');
      if(typeof gtag==='function')gtag('event','callback_submit',{page:location.pathname});
    })
    .catch(function(){clearTimeout(timer);sending=false;
      errEl.textContent='送信できませんでした。お手数ですが、お電話（072-702-8043）でご連絡ください。';errEl.hidden=false;errEl.focus({preventScroll:true});
      btn.disabled=false;btn.textContent='折り返しを依頼する';
    });
  });
})();
(function(){
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var targets=document.querySelectorAll('.trs-item,.trs-voice,.honest-rep,.guide-flow,.ssw,.qc,.trust-video');
  if(reduced||!('IntersectionObserver' in window)){targets.forEach(function(el){el.classList.add('on')});}
  else{
    targets.forEach(function(el){el.classList.add('rv2')});
    var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io2.unobserve(e.target)}})},{threshold:.12});
    targets.forEach(function(el){io2.observe(el)});
  }
  // 数字カウントアップ（実データの数字のみ。表示値は元のテキストに戻す）
  var nums=document.querySelectorAll('.hero-nums b,.trs-badge b,.trs-nums b');
  function count(el){
    var orig=el.textContent,m=orig.replace(/,/g,'').match(/^(\D*)([0-9]+(?:\.[0-9]+)?)(\D*)$/);
    if(!m||reduced)return;
    var end=parseFloat(m[2]);if(isNaN(end))return;
    var t0=null,dur=900;
    function step(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/dur),v=Math.round(end*(1-Math.pow(1-k,3)));
      el.textContent=m[1]+v.toLocaleString('ja-JP')+m[3];if(k<1)requestAnimationFrame(step);else el.textContent=orig;}
    requestAnimationFrame(step);
  }
  if('IntersectionObserver' in window){
    var io3=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){count(e.target);io3.unobserve(e.target)}})},{threshold:.4});
    nums.forEach(function(el){io3.observe(el)});
  }
})();
