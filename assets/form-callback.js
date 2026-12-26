function kanjiDigits(s){var m={'〇':'0','零':'0','一':'1','二':'2','三':'3','四':'4','五':'5','六':'6','七':'7','八':'8','九':'9'};return String(s).replace(/[〇零一二三四五六七八九]/g,function(ch){return m[ch]})}/*電話・郵便番号の漢数字ゆれ（「〇九〇…」「六六六-〇〇一七」等）を1桁ずつ数字へ*/
// 電話番号だけコールバック（berger/hp-ig-contact）
// GAS受け口（type:'callback'）の対応が入るまでは、送信してもサーバー側に記録されない。
// そのため電話CTA（tel:）を必ず併記している。GAS対応後に有効化される前提の実装。
(function(){
  var loaded=Date.now();
  var form=document.getElementById('cb-form-form');
  if(!form)return;
  var sending=false;
  form.addEventListener('submit',function(e){
    e.preventDefault();if(sending)return;
    var tel=kanjiDigits((document.getElementById('cb-tel-form').value||'').normalize('NFKC')).replace(/[^0-9]/g,'').replace(/^81(?=\d{9,10}$)/,'0');
    var telEl=document.getElementById('cb-tel-form'),errEl=document.getElementById('cb-err-form');
    if(!/^0\d{9,10}$/.test(tel)){errEl.textContent='電話番号を正しく入力してください。';errEl.hidden=false;telEl.setAttribute('aria-invalid','true');telEl.setAttribute('aria-describedby','cb-err-form');telEl.focus();return;}
    errEl.hidden=true;telEl.removeAttribute('aria-invalid');telEl.removeAttribute('aria-describedby');
    sending=true;var btn=form.querySelector('button');
    btn.disabled=true;btn.textContent='送信中...';
    var controller=('AbortController' in window)?new AbortController():null;
    var timer=controller?setTimeout(function(){controller.abort()},15000):null;
    fetch(GAS_URL,{method:'POST',mode:'no-cors',signal:controller?controller.signal:undefined,headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify({type:'callback',phone:tel,page:'form',
        website:(document.getElementById('cb-website-form')||{}).value||'',elapsed:Date.now()-loaded})})
    .then(function(){clearTimeout(timer);
      form.style.display='none';
      var doneEl=document.getElementById('cb-done-form');doneEl.hidden=false;doneEl.focus({preventScroll:true});
      if(typeof window.clarity==='function')window.clarity('event','callback-form');
      if(typeof gtag==='function')gtag('event','callback_submit',{page:location.pathname});
      if(typeof fbq==='function')fbq('track','Lead',{content_name:'callback',content_category:location.pathname});
    })
    .catch(function(){clearTimeout(timer);sending=false;
      errEl.textContent='送信できませんでした。お手数ですが、お電話（072-702-8043）でご連絡ください。';errEl.hidden=false;errEl.focus({preventScroll:true});
      btn.disabled=false;btn.textContent='折り返しを依頼する';
    });
  });
})();
