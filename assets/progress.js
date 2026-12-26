var GAS='https://script.google.com/macros/s/AKfycbznHcSClJjF6sqtZpcuzamX5Az1TSvjYMVKP4UPSVOqK7FEQK6VFmyNT2Z_EHiW8JG0/exec';
var token=new URLSearchParams(location.search).get('t')||'';
var list=document.getElementById('list'),send=document.getElementById('send'),msg=document.getElementById('msg');
function post(body,retry){var c=('AbortController' in window)?new AbortController():null;
var timer=c?setTimeout(function(){c.abort();},12000):null;
return fetch(GAS,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(body),signal:c?c.signal:undefined})
.then(function(r){if(timer)clearTimeout(timer);return r.json();})
.catch(function(e){if(timer)clearTimeout(timer);if(!retry)return post(body,true);throw e;});}
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;');}
function refresh(){
var all=list.querySelectorAll('input'),checked=list.querySelectorAll('input:checked'),
fresh=list.querySelectorAll('input:checked:not(:disabled)');
document.getElementById('fill').style.width=(all.length?checked.length/all.length*100:0)+'%';
document.getElementById('count').textContent='進み具合 '+checked.length+' / '+all.length+' つ'
+(fresh.length?'（新しくチェック '+fresh.length+' つ）':'');
var taxEl=document.getElementById('taxdate');send.disabled=!fresh.length&&!(taxEl&&taxEl.value);
var lb=document.getElementById('linebtn');
lb.disabled=!fresh.length;lb.classList.toggle('on',!!fresh.length);
lb.textContent=fresh.length?'LINEで進捗を送る（新しく'+fresh.length+'つ・おすすめ）':'チェックするとLINEで送れるよ';
send.textContent=fresh.length?'進捗をまとめて送る（新しく'+fresh.length+'つ）':'チェックして進捗をまとめて送る';
[].forEach.call(all,function(b){b.closest('label').classList.toggle('picked',b.checked&&!b.disabled);});
}
function consultBtns(){
var verbs=[['SOUDAN','相談したい','このまま送信するだけで、担当から返信します',false],
['SHIRYO','次の資料がほしい','手順と期限をまとめたメールが自動で届きます',false],
['DENWA','電話で相談したい','電話番号を書いて送信してください',false]];
document.getElementById('consultbtns').innerHTML=verbs.map(function(v){
var body='【AY-CMD '+token+' '+v[0]+'】\n※このまま送信ください（上の行は消さないでください）\n\n'
+(v[0]==='SOUDAN'?'相談したいです。\n\nお名前：\n今の状況（一言でOK）：'
:v[0]==='DENWA'?'電話で相談したいです。\n\nお名前：\n電話番号：\nつながりやすい時間帯：'
:v[0]==='SHIRYO'?'次の資料をください。':'今後の案内は不要です。');
return '<a class="btn" href="mailto:hello@agentyell.jp?subject='
+encodeURIComponent('Re: エールくんから：進捗管理')+'&body='+encodeURIComponent(body)+'">'
+v[1]+'<small>'+v[2]+'</small></a>';}).join('');
var stopBody='【AY-CMD '+token+' STOP】\n※このまま送信ください（上の行は消さないでください）\n\n今後の案内は不要です。';
document.getElementById('stoplink').href='mailto:hello@agentyell.jp?subject='+encodeURIComponent('Re: エールくんから：進捗管理')+'&body='+encodeURIComponent(stopBody);
document.getElementById('consult').hidden=false;
}
var LIFF_PROGRESS='https://liff.line.me/2013154328-0TpJdzv3/?progress_token='+encodeURIComponent(token);
var inLine=/Line\//.test(navigator.userAgent)||new URLSearchParams(location.search).get('via')==='line';
post({type:'progress_get',token:token}).then(function(j){
if(!j||!j.ok){list.innerHTML='<p>'+(j&&j.error==='stopped'?'案内を停止しているよ。また必要になったら相談してね。':j&&j.error==='expired'?'リンクの有効期限が切れているよ。もう一度チェックリストを受け取ってね。':'リンクが見つからなかったよ。メールやLINEのリンクから開いてね。')+'</p>';return;}
document.querySelector('h1').textContent=j.title;
list.innerHTML=j.lines.map(function(s,i){
var done=j.done.indexOf(i+1)>=0;
var ttl=(s&&s.title)?s.title:s, dsc=(s&&s.desc)?s.desc:'';
return '<label class="'+(done?'done':'')+'"><input type="checkbox" value="'+(i+1)+'"'
+(done?' checked disabled':'')+'><span class="txt"><b>'+esc(ttl)+'</b>'
+(dsc?'<small>'+esc(dsc)+'</small>':'')+'</span>'
+(done?'<span class="badge">できたね</span>':'')+'</label>';}).join('');
if(!j.hasEmail)document.getElementById('mailbox').hidden=false;
if(j.slug==='zeikin-fuan'){document.getElementById('taxbox').hidden=false;
if(j.taxKind)document.getElementById('taxkind').value=j.taxKind;
if(j.taxDate)document.getElementById('taxdate').value=j.taxDate;}
list.addEventListener('change',refresh);document.getElementById('taxdate').addEventListener('change',refresh);refresh();consultBtns();
}).catch(function(){list.innerHTML='<p>読み込みに時間がかかっているよ。</p><button type="button" onclick="location.reload()">もう一度読み込む</button>';});
var sending=false;
function submit(viaLine){
if(sending)return;
var email=document.getElementById('email').value.trim().normalize('NFKC').replace(/\s/g,'').replace(/[。、]/g,'.'); // 句読点ゆれ（「agentyell。jp」等）はドットへ
if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){msg.textContent='メールアドレスの形式を確認してください。';document.getElementById('email').focus();return;}
sending=true;
var lb=document.getElementById('linebtn');
send.disabled=true;lb.disabled=true;msg.textContent='送っているよ…';
var done=[].map.call(list.querySelectorAll('input:checked'),function(b){return parseInt(b.value,10);});
post({type:'progress_update',token:token,done:done,email:email,tax_kind:(document.getElementById('taxkind')||{}).value||'',tax_date:(document.getElementById('taxdate')||{}).value||''})
.then(function(j){
if(j&&j.ok){
[].forEach.call(list.querySelectorAll('input:checked:not(:disabled)'),function(b){
b.disabled=true;var l=b.closest('label');l.classList.remove('picked');l.classList.add('done');
l.insertAdjacentHTML('beforeend','<span class="badge">できたね</span>');});
if(viaLine&&!j.linePushed){msg.textContent='記録したよ。LINEを開いて成功を伝えるね…';location.href=LIFF_PROGRESS;return;}
msg.textContent=j.linePushed?'送信、成功したよ。LINEにも成功を伝えたよ。相談だけでもOKだよ。'
:(j.hasEmail?'記録したよ。進捗メールも送ったよ。相談だけでもOKだよ。':'記録したよ。相談だけでもOKだよ。');
}else msg.textContent='送れなかったよ。もう一度押してね。';
sending=false;refresh();})
.catch(function(){msg.textContent='送れなかったよ。もう一度押してね。';sending=false;refresh();});
}
document.getElementById('email').addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();if(!send.disabled)submit(false);}});
send.onclick=function(){submit(false);};
document.getElementById('linebtn').onclick=function(){submit(true);};
