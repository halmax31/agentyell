(function(){
 var boxes=[].slice.call(document.querySelectorAll('.lp2-check-in[data-name]'));
 var panel=document.getElementById('ur-result');
 function render(){
  var sel=boxes.filter(function(b){return b.checked;});
  if(!sel.length){panel.className='ur-result';panel.innerHTML='';return;}
  var items=sel.map(function(b){
   return '<li><span>'+b.dataset.name+' <b>'+b.dataset.n+'</b>件</span><a href="'+b.dataset.href+'">成約例を見る</a></li>';
  }).join('');
  panel.innerHTML='<p class="ur-result-h">当てはまる条件 <b>'+sel.length+'</b>つ。当社で成約した例があります</p>'
   +'<ul>'+items+'</ul>'
   +'<p style="margin-top:10px">件数は成約実績17件の内訳で、1件に複数の条件が重なる場合はそれぞれに数えています。下のLINEで、そのまま相談できます。</p>';
  panel.className='ur-result is-on';
 }
 boxes.forEach(function(b){b.addEventListener('change',render);});
 var bars=document.querySelector('.ur-bars');
 var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(bars&&!reduce&&'IntersectionObserver' in window){
  bars.classList.add('pre');
  new IntersectionObserver(function(es,io){es.forEach(function(e){
   if(e.isIntersecting){bars.classList.add('is-in');io.disconnect();}
  });},{threshold:.25}).observe(bars);
 }
 var v=document.querySelector('.lp2-guide video');
 if(v&&!reduce&&'IntersectionObserver' in window){
  var inView=false;
  var syncLoop=function(){ if(inView&&!document.hidden){v.play().catch(function(){});}else{v.pause();} };
  document.addEventListener('visibilitychange',syncLoop);
  new IntersectionObserver(function(es){es.forEach(function(e){ inView=e.isIntersecting; syncLoop(); });},{threshold:.3}).observe(v);
 }
})();
