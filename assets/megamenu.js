/* AGEnt-YeLL メガメニュー（PCヘッダー）の操作まわり
 * - パネルの表示自体は CSS（:hover / :focus-within / .mm-open）が担う
 * - ここでは aria-expanded の同期、クリックでの開閉固定、Escで閉じる、
 *   外側クリックで閉じる、現在地の分類へのアクティブ色付けを行う
 */
(function () {
  'use strict';

  function init() {
    var nav = document.querySelector('.mm-nav');
    if (!nav) return;

    /* 現在地の分類にアクティブ色 */
    var path = location.pathname;
    var rules = [
      ['sell', ['/form/', '/akiya/', '/tools/', '/voice/', '/results/']],
      ['market', ['/area/']],
      ['buy', ['/buyer/', '/sell/']],
      ['know', ['/blog/', '/about/', '/for-agent/', '/staff/']]
    ];
    rules.forEach(function (rule) {
      var hit = rule[1].some(function (p) { return path.indexOf(p) === 0; });
      if (!hit) return;
      var g = nav.querySelector('[data-mm="' + rule[0] + '"]');
      if (!g) return;
      var btn = g.querySelector('.mm-top');
      if (btn) {
        btn.classList.add('mm-active');
        btn.setAttribute('aria-current', 'true');
      }
    });

    var groups = Array.prototype.slice.call(nav.querySelectorAll('.mm-group'));

    function setExpanded(g, val) {
      var b = g.querySelector('.mm-top');
      if (b) b.setAttribute('aria-expanded', val ? 'true' : 'false');
    }
    function closeAll(except) {
      groups.forEach(function (g) {
        if (g === except) return;
        g.classList.remove('mm-open');
        setExpanded(g, false);
      });
    }

    groups.forEach(function (g) {
      var btn = g.querySelector('.mm-top');
      if (!btn) return;

      /* クリックで開閉を固定（タッチPC・キーボード操作向け） */
      btn.addEventListener('click', function () {
        var open = g.classList.contains('mm-open');
        closeAll(g);
        g.classList.toggle('mm-open', !open);
        setExpanded(g, !open);
      });
      /* ホバー／フォーカスでも aria-expanded を見た目に合わせる */
      g.addEventListener('mouseenter', function () { setExpanded(g, true); });
      g.addEventListener('mouseleave', function () {
        if (!g.classList.contains('mm-open')) setExpanded(g, false);
      });
      g.addEventListener('focusin', function () { setExpanded(g, true); });
      g.addEventListener('focusout', function (e) {
        if (!g.contains(e.relatedTarget) && !g.classList.contains('mm-open')) {
          setExpanded(g, false);
        }
      });
    });

    /* メニュー外クリックで閉じる */
    document.addEventListener('click', function (e) {
      if (!nav.contains(e.target)) closeAll(null);
    });

    /* Escで閉じて、開いていた分類ボタンへフォーカスを戻す */
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' && e.keyCode !== 27) return;
      var ae = document.activeElement;
      var g = ae && ae.closest ? ae.closest('.mm-group') : null;
      var anyOpen = groups.some(function (x) {
        return x.classList.contains('mm-open');
      });
      closeAll(null);
      groups.forEach(function (x) { setExpanded(x, false); });
      if (g) {
        var b = g.querySelector('.mm-top');
        if (b) b.focus();
      } else if (anyOpen) {
        var first = nav.querySelector('.mm-top');
        if (first) first.focus();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
