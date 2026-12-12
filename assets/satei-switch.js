/* 査定入口2パターン切替: スワイプ位置とタブ表示を同期するだけ。
   JSがなくても scroll-snap でスワイプ切替はできる。 */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-ssw]').forEach(function (root) {
    var track = root.querySelector('.ssw-track');
    var tabs = Array.prototype.slice.call(root.querySelectorAll('.ssw-tab'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('.ssw-panel'));
    var dots = Array.prototype.slice.call(root.querySelectorAll('.ssw-dot'));
    if (!track || tabs.length !== panels.length) return;
    var current = -1;
    function setActive(i) {
      if (i === current) return;
      current = i;
      tabs.forEach(function (t, j) { t.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
      dots.forEach(function (d, j) { d.classList.toggle('on', j === i); });
      panels.forEach(function (p, j) {
        p.setAttribute('aria-hidden', j === i ? 'false' : 'true');
        p.querySelectorAll('a,button').forEach(function (el) {
          if (j === i) el.removeAttribute('tabindex'); else el.setAttribute('tabindex', '-1');
        });
      });
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () {
        track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
        setActive(i);
      });
    });
    var ticking = false;
    track.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
        setActive(Math.max(0, Math.min(panels.length - 1, i)));
      });
    }, { passive: true });
    setActive(0);
  });
})();
