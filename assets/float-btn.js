// Float Button: Show/Hide on Scroll
(function () {
  var ticking = false;
  function update() {
    ticking = false;
    document.body.classList.toggle('scroll-down', window.scrollY >= 400);
  }
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }, { passive: true });
  update();
})();
