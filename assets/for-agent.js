const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting)x.target.classList.add('on')}),{threshold:.1});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
window.addEventListener('scroll',()=>{document.getElementById('float').classList.toggle('show',scrollY>400);},{passive:true});
// data-track 計測は assets/track.js の委譲リスナーに一本化（2026-12-11）
