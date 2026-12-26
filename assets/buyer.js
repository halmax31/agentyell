// Floating buttons show on scroll
window.addEventListener('scroll', () => {
  const floatButtons = document.getElementById('float-buttons');
  if (window.scrollY > 400) {
    floatButtons.classList.add('show');
  } else {
    floatButtons.classList.remove('show');
  }
}, { passive: true });

// FAQ accordion
document.querySelectorAll('.faq-item').forEach(item => {
  const question = item.querySelector('.faq-q');
  question.addEventListener('click', () => {
    item.classList.toggle('open');
  });
});

// data-track 計測は assets/track.js の委譲リスナーに一本化（2026-12-11）
