const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting)x.target.classList.add('on')}),{threshold:.1});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
(function(){var el=document.getElementById('float');if(!el)return;var ticking=false;function update(){ticking=false;el.classList.toggle('show',scrollY>400);}window.addEventListener('scroll',function(){if(ticking)return;ticking=true;requestAnimationFrame(update);},{passive:true});update();})();
// data-track 計測は assets/track.js の委譲リスナーに一本化（2026-12-11）
