// Floating buttons show on scroll
(function(){var el=document.getElementById('float-buttons');if(!el)return;var ticking=false;function update(){ticking=false;el.classList.toggle('show',scrollY>400);}window.addEventListener('scroll',function(){if(ticking)return;ticking=true;requestAnimationFrame(update);},{passive:true});update();})();

// FAQ accordion
document.querySelectorAll('.faq-item').forEach(item => {
  const question = item.querySelector('.faq-q');
  question.addEventListener('click', () => {
    item.classList.toggle('open');
  });
});

// data-track 計測は assets/track.js の委譲リスナーに一本化（2026-12-11）
