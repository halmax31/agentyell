if('IntersectionObserver' in window){const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('on');io.unobserve(x.target);}}),{threshold:.1});document.querySelectorAll('.rv').forEach(el=>io.observe(el));}else{document.querySelectorAll('.rv').forEach(el=>el.classList.add('on'));}
const pnReduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const pnIo=('IntersectionObserver' in window)?new IntersectionObserver(e=>e.forEach(x=>{if(!x.isIntersecting)return;x.target.classList.add('on');pnIo.unobserve(x.target);
 if(x.target.id==='pn-nums'&&!pnReduce)x.target.querySelectorAll('[data-count]').forEach(el=>{const to=+el.dataset.count,t0=performance.now();
  const f=t=>{const p=Math.min((t-t0)/900,1);el.textContent=Math.round(to*(1-Math.pow(1-p,3))).toLocaleString('ja-JP');if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)});}),{threshold:.05,rootMargin:'0px 0px 140px 0px'}):null;
['pn-nums','pn-flow','pn-chart'].forEach(id=>{const el=document.getElementById(id);if(!el)return;if(pnIo)pnIo.observe(el);else el.classList.add('on')});
(function(){var el=document.getElementById('float');if(!el)return;var ticking=false;function update(){ticking=false;el.classList.toggle('show',scrollY>400);}window.addEventListener('scroll',function(){if(ticking)return;ticking=true;requestAnimationFrame(update);},{passive:true});update();})();
// data-track 計測は assets/track.js の委譲リスナーに一本化（2026-12-11）
