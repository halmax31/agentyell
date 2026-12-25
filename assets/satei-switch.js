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
    var uid = 'ssw' + Math.random().toString(36).slice(2, 8);
    tabs.forEach(function (t, j) {
      if (!t.id) t.id = uid + '-tab-' + j;
      if (!panels[j].id) panels[j].id = uid + '-panel-' + j;
      t.setAttribute('aria-controls', panels[j].id);
      panels[j].setAttribute('role', 'tabpanel');
      panels[j].setAttribute('aria-labelledby', t.id);
    });
    var current = -1;
    function setActive(i) {
      if (i === current) return;
      current = i;
      tabs.forEach(function (t, j) {
        t.setAttribute('aria-selected', j === i ? 'true' : 'false');
        t.setAttribute('tabindex', j === i ? '0' : '-1');
      });
      dots.forEach(function (d, j) { d.classList.toggle('on', j === i); });
      panels.forEach(function (p, j) {
        p.setAttribute('aria-hidden', j === i ? 'false' : 'true');
        /* 非表示パネル内の入力欄・選択欄もTabで入らないよう全フォーカス要素を外す。
           元のtabindexは復帰用に保持する（-1指定の要素を勝手に戻さない）。 */
        p.querySelectorAll('a[href],button,input,select,textarea,[tabindex]').forEach(function (el) {
          if (j === i) {
            if (el.dataset.aeTab === undefined) return;
            if (el.dataset.aeTab === '') el.removeAttribute('tabindex');
            else el.setAttribute('tabindex', el.dataset.aeTab);
            delete el.dataset.aeTab;
          } else {
            if (el.dataset.aeTab === undefined) el.dataset.aeTab = el.getAttribute('tabindex') || '';
            el.setAttribute('tabindex', '-1');
          }
        });
      });
    }
    function go(i, focus) {
      i = Math.max(0, Math.min(panels.length - 1, i));
      track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
      setActive(i);
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { go(i, false); });
      tab.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); go((i + 1) % tabs.length, true); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); go((i - 1 + tabs.length) % tabs.length, true); }
        else if (e.key === 'Home') { e.preventDefault(); go(0, true); }
        else if (e.key === 'End') { e.preventDefault(); go(tabs.length - 1, true); }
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
