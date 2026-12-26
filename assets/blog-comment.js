(function(){var t0=Date.now();var post=document.currentScript.dataset.post;var f=document.getElementById('cmtForm');if(!f)return;var sending=false;
f.addEventListener('submit',function(ev){ev.preventDefault();if(sending)return;
  var name=document.getElementById('cmtName').value.trim();
  var text=document.getElementById('cmtText').value.trim();
  var web=document.getElementById('cmtWebsite').value;
  var err=document.getElementById('cmtErr'),ta=document.getElementById('cmtText'),done=document.getElementById('cmtDone');
  if(!text){err.textContent='コメントを入力してください。';err.hidden=false;ta.setAttribute('aria-invalid','true');ta.setAttribute('aria-describedby','cmtErr');ta.focus();return;}
  sending=true;var btn=f.querySelector('button[type="submit"],button');if(btn)btn.disabled=true;
  ta.removeAttribute('aria-invalid');ta.removeAttribute('aria-describedby');err.hidden=true;
  var controller=('AbortController' in window)?new AbortController():null;
  var timer=controller?setTimeout(function(){controller.abort()},15000):null;
  fetch('https://script.google.com/macros/s/AKfycbznHcSClJjF6sqtZpcuzamX5Az1TSvjYMVKP4UPSVOqK7FEQK6VFmyNT2Z_EHiW8JG0/exec',{method:'POST',mode:'no-cors',signal:controller?controller.signal:undefined,headers:{'Content-Type':'text/plain'},body:JSON.stringify({type:'comment',post:post,name:name,text:text,website:web,elapsed:Date.now()-t0})})
  .then(function(){clearTimeout(timer);f.querySelectorAll('input,textarea,button').forEach(function(el){el.disabled=true;});done.hidden=false;err.hidden=true;done.focus();})
  .catch(function(){clearTimeout(timer);sending=false;if(btn)btn.disabled=false;err.textContent='送信できませんでした。少し時間をおいてもう一度お試しください。';err.hidden=false;err.focus();});
});})();
