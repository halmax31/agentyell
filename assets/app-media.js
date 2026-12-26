function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function chip(label,v){var c='none';if(v.indexOf('公開')===0)c='ok';else if(v.indexOf('予約')===0)c='res';else if(v.indexOf('要確認')===0||v.indexOf('未公開')===0)c='warn';else if(v==='未'||v==='未投稿')c='todo';return '<span class="chip '+c+'">'+label+' '+esc(v)+'</span>'}
(function(){var c=('AbortController' in window)?new AbortController():null;var t=c?setTimeout(function(){c.abort()},10000):null;return fetch('/app/media/data.json',{cache:'no-store',signal:c?c.signal:undefined}).then(function(r){if(t)clearTimeout(t);return r},function(e){if(t)clearTimeout(t);throw e})})().then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
document.getElementById('updated').textContent='更新 '+d.updated;
var h='';
// 1画面目: 大きな数字だけ
h+='<h2>数字</h2><div class="kpis">';
(d.metrics?d.metrics.cards:[]).forEach(function(m){
  var num=m.headline.replace(/（.*?）/g,'').trim();
  h+='<div class="kpi"><div class="name">'+esc(m.name)+'</div><div class="num">'+esc(num)+'</div><div class="sub">'+m.lines.map(esc).join('<br>')+'</div></div>';
});
h+='</div>';
// 要確認は warn だけ先に、infoは折りたたみ内
var warns=d.alerts.filter(function(a){return a.level!=='info'});
if(warns.length){h+='<h2>⚠️ 要確認</h2><div class="alert">'+warns.map(function(a){return '<div>'+esc(a.text)+'</div>'}).join('')+'</div>'}
// 進み具合
var w=d.wordingTest,n=d.note;
h+='<h2>進み具合</h2><div class="card"><div class="big">文言テスト '+w.done+'/'+w.total+'本</div><div class="bar"><i style="width:'+Math.round(w.done/w.total*100)+'%"></i></div><div class="sub">'+esc(w.note)+'</div></div>';
h+='<div class="card"><div class="big">note 公開'+n.published+'本</div><div class="bar"><i style="width:'+Math.round(n.published/(n.published+n.scheduled)*100)+'%"></i></div><div class="sub">'+esc(n.note)+'</div></div>';
// 媒体は2列小カード
h+='<h2>媒体</h2><div class="media">';
d.media.forEach(function(m){h+='<div class="m"><div class="name">'+m.icon+' '+esc(m.name)+'</div><div class="head">'+esc(m.headline)+'</div><div class="sub">'+m.lines.map(esc).join('<br>')+'</div></div>'});
h+='</div>';
// 詳細は折りたたみ
h+='<h2>詳細</h2>';
h+='<details><summary>直近の予定</summary><div class="inner">'+d.schedule.map(function(s){return '<div class="row"><div class="date">'+esc(s.date)+'</div><div>'+s.items.map(esc).join('<br>')+'</div></div>'}).join('')+'</div></details>';
h+='<details><summary>横展開</summary><div class="inner cross">'+d.crossMedia.map(function(r){return '<div class="row"><div class="t">'+esc(r.title)+'</div><div class="dots">'+chip('IG',r.ig)+chip('FB',r.fb)+chip('YT',r.yt)+chip('TT',r.tt)+chip('note',r.note)+'</div></div>'}).join('')+'</div></details>';
h+='<details><summary>お知らせ・判定</summary><div class="inner">'
 +d.alerts.filter(function(a){return a.level==='info'}).map(function(a){return '<div class="row"><div>'+esc(a.text)+'</div></div>'}).join('')
 +'<div class="row"><div><b>'+esc(d.pdca.label)+'</b><br>'+d.pdca.lines.map(esc).join('<br>')+'</div></div></div></details>';
document.getElementById('main').innerHTML=h;
}).catch(function(){document.getElementById('main').innerHTML='<div class="err">読み込めませんでした。再読み込みしてね。</div>'});
