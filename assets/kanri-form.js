function kanjiDigits(s){var m={'〇':'0','零':'0','一':'1','二':'2','三':'3','四':'4','五':'5','六':'6','七':'7','八':'8','九':'9'};return String(s).replace(/[〇零一二三四五六七八九]/g,function(ch){return m[ch]})}/*電話・郵便番号の漢数字ゆれ（「〇九〇…」「六六六-〇〇一七」等）を1桁ずつ数字へ*/
(function(){
  var loaded=Date.now();
  var form=document.getElementById('management-form');
  if(!form)return;
  var sending=false;
  function showError(msg,id){var e=document.getElementById('m-error');e.textContent=msg;e.hidden=false;form.querySelectorAll('[aria-invalid]').forEach(function(x){x.removeAttribute('aria-invalid');x.removeAttribute('aria-describedby');});var el=document.getElementById(id);if(el){el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby','m-error');el.focus();}}
  form.addEventListener('submit',function(ev){
    ev.preventDefault();if(sending)return;
    var location=document.getElementById('m-location').value.trim().normalize('NFKC');
    var condition=document.getElementById('m-condition').value;
    var services=Array.prototype.map.call(form.querySelectorAll('input[name="services"]:checked'),function(x){return x.value;});
    var email=document.getElementById('m-email').value.trim().normalize('NFKC').replace(/\s/g,'').replace(/[。、]/g,'.'); // 句読点ゆれ（「agentyell。jp」等）はドットへ
    var tel=kanjiDigits(document.getElementById('m-tel').value.trim().normalize('NFKC')).replace(/[^0-9]/g,'').replace(/^81(?=\d{9,10}$)/,'0');
    if(!location)return showError('物件所在地を入力してください。市区町村・町名だけでも大丈夫です。','m-location');
    if(!condition)return showError('現在の状態を選択してください。分からない場合は「その他・分からない」で大丈夫です。','m-condition');
    if(!services.length)return showError('希望する管理内容を1つ以上選んでください。「まだ決めていない・相談だけ」でも大丈夫です。','m-location');
    if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return showError('メールアドレスの形式を確認してください。','m-email');
    if(tel&&!/^0\d{9,10}$/.test(tel))return showError('電話番号の形式を確認してください。','m-tel');
    if(!email&&!tel)return showError('連絡先として、メールアドレスか電話番号のどちらかを入力してください。','m-email');
    document.getElementById('m-error').hidden=true;form.querySelectorAll('[aria-invalid]').forEach(function(x){x.removeAttribute('aria-invalid');x.removeAttribute('aria-describedby');});
    sending=true;var btn=document.getElementById('m-submit');btn.disabled=true;btn.textContent='送信中…';
    var controller=('AbortController' in window)?new AbortController():null;
    var timer=controller?setTimeout(function(){controller.abort()},15000):null;
    fetch('https://script.google.com/macros/s/AKfycbznHcSClJjF6sqtZpcuzamX5Az1TSvjYMVKP4UPSVOqK7FEQK6VFmyNT2Z_EHiW8JG0/exec',{
      method:'POST',mode:'no-cors',signal:controller?controller.signal:undefined,headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify({type:'management_inquiry',location:location,condition:condition,services:services,
        name:document.getElementById('m-name').value.trim(),email:email,tel:tel,
        preferred:document.getElementById('m-preferred').value,note:document.getElementById('m-note').value.trim(),
        website:document.getElementById('m-website').value||'',elapsed:Date.now()-loaded})
    }).then(function(){clearTimeout(timer);
      form.hidden=true;var done=document.getElementById('m-done');done.hidden=false;done.focus();
      if(typeof gtag==='function')gtag('event','management_consult_submit',{page:location.pathname});
      if(typeof window.clarity==='function')window.clarity('event','management-consult-submit');
    }).catch(function(){clearTimeout(timer);sending=false;
      btn.disabled=false;btn.textContent='相談内容を送る（申込ではありません）';
      showError('送信できませんでした。お手数ですが、お電話（072-702-8043）またはLINEでご相談ください。','m-submit');
    });
  });
})();
