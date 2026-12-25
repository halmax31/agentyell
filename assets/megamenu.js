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
      /* 開閉ボタンとパネルを aria-controls で結ぶ（読み上げで開閉先が分かる） */
      var panel = g.querySelector('.mm-panel');
      if (panel) {
        if (!panel.id) panel.id = 'mm-panel-' + (g.getAttribute('data-mm') || 'menu');
        btn.setAttribute('aria-controls', panel.id);
      }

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

  /* スマホ固定CTAバー：FVでは隠し、300pxスクロール後に表示 */
  function initCta() {
    var bar = document.querySelector('.m-cta');
    if (!bar) return;
    document.documentElement.classList.add('cta-js');
    function onScroll() { bar.classList.toggle('show', window.scrollY > 300); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); initCta(); });
  } else {
    init();
    initCta();
  }
})();

/* ============================================================
 * モバイル用ハンバーガー＋ドロワー（1100px未満・全ページ共通）
 * - ボタンはヘッダー内へ、ドロワーとオーバーレイは body 直下へ JS が生成する
 * - ドロワーの中身は、そのページのメガメニュー（.mm-nav の4分類）を変換して流用する
 *   （.mm-nav が無いページでは下記の標準リンク構成を使う）
 * - 表示・非表示は megamenu.css の @media (max-width: 1099.98px) が担う
 */
(function () {
  'use strict';

  var LINE_HREF = 'https://liff.line.me/1645278921-kWRPP32q/?accountId=181zlaqz';

  /* .mm-nav が無いページ用の標準リンク構成（メガメニューと同一の中身） */
  var FALLBACK = [
    { title: '売る・相談する', items: [
      { href: '/form/', label: 'AI査定' },
      { href: '/akiya/', label: '空き家・相続の売却' },
      { href: '/tools/tax-check/', label: '固定資産税チェッカー' },
      { href: '/voice/', label: 'お客様の声' },
      { href: '/results/', label: '成約実績' }
    ] },
    { title: '相場を知る', items: [
      { href: '/area/#ranking', label: '坪単価ランキング' },
      { href: '/area/', label: '対応エリア一覧を見る' }
    ] },
    { title: '買う', items: [
      { href: '/buyer/', label: '買いたい方へ' },
      { href: '/sell/', label: '売物件一覧' }
    ] },
    { title: '知る・会社', items: [
      { href: '/blog/', label: 'コラム' },
      { href: '/about/', label: '会社概要' },
      { href: '/for-agent/', label: '業者の方へ' }
    ] }
  ];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function link(href, cls, label) {
    var a = el('a', cls, label);
    a.setAttribute('href', href);
    return a;
  }

  /* .mm-nav の4分類をドロワー用データに変換する */
  function groupsFromMegamenu() {
    var nav = document.querySelector('.mm-nav');
    if (!nav) return null;
    var groups = [];
    Array.prototype.forEach.call(nav.querySelectorAll('.mm-group'), function (g) {
      var top = g.querySelector('.mm-top');
      var panel = g.querySelector('.mm-panel');
      if (!top || !panel) return;
      var items = [];
      Array.prototype.forEach.call(panel.children, function (node) {
        if (node.classList.contains('mm-item')) {
          var ti = node.querySelector('.mm-ti');
          items.push({ href: node.getAttribute('href'), label: ti ? ti.textContent.trim() : node.textContent.trim() });
        } else if (node.classList.contains('mm-sec')) {
          items.push({ sub: node.textContent.trim() });
        } else if (node.classList.contains('mm-cities')) {
          var cities = [];
          Array.prototype.forEach.call(node.querySelectorAll('a'), function (a) {
            cities.push({ href: a.getAttribute('href'), label: a.textContent.trim() });
          });
          if (cities.length) items.push({ cities: cities });
        } else if (node.tagName === 'A') {
          items.push({ href: node.getAttribute('href'), label: node.textContent.trim() });
        }
      });
      if (items.length) groups.push({ title: top.textContent.trim(), items: items });
    });
    return groups.length ? groups : null;
  }

  function buildDrawer(groups) {
    var overlay = el('div', 'dw-overlay');
    overlay.setAttribute('aria-hidden', 'true');

    var drawer = el('nav', 'dw-drawer');
    drawer.id = 'dw-drawer';
    drawer.setAttribute('aria-label', 'サイトメニュー');
    drawer.setAttribute('aria-hidden', 'true');
    /* 閉じている間は画面外にあるだけだとTabで中へ入れてしまうため inert で外す */
    drawer.setAttribute('inert', '');

    var head = el('div', 'dw-head');
    head.appendChild(el('span', null, 'メニュー'));
    var closeBtn = el('button', 'dw-close');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'メニューを閉じる');
    closeBtn.innerHTML = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
    head.appendChild(closeBtn);
    drawer.appendChild(head);

    var body = el('div', 'dw-body');

    /* 連絡CTA（電話／LINE／AI査定） */
    var cta = el('div', 'dw-cta');
    var telA = link('tel:0727028043', 'dw-tel', '電話する');
    telA.setAttribute('data-track', 'drawer-tel');
    cta.appendChild(telA);
    var lineA = link(LINE_HREF, 'dw-line', 'LINE相談');
    lineA.setAttribute('target', '_blank');
    lineA.setAttribute('rel', 'noopener');
    lineA.setAttribute('data-track', 'drawer-line');
    cta.appendChild(lineA);
    var formA = link('/form/', 'dw-satei', 'AI査定');
    formA.setAttribute('data-track', 'drawer-form');
    cta.appendChild(formA);
    body.appendChild(cta);

    /* 最初に見えるのは4分類だけ。中身は開いたときに見せる（リンク自体は残す） */
    groups.forEach(function (g) {
      var sec = el('details', 'dw-group');
      sec.appendChild(el('summary', null, g.title));
      g.items.forEach(function (it) {
        if (it.sub) {
          sec.appendChild(el('div', 'dw-sub', it.sub));
        } else if (it.cities) {
          var grid = el('div', 'dw-cities');
          it.cities.forEach(function (c) { var ca = link(c.href, null, c.label); ca.setAttribute('data-track', 'drawer-link'); grid.appendChild(ca); });
          sec.appendChild(grid);
        } else if (it.href) {
          var la = link(it.href, 'dw-link', it.label); la.setAttribute('data-track', 'drawer-link'); sec.appendChild(la);
        }
      });
      body.appendChild(sec);
    });

    /* 営業番号・多言語は一般のお客さまの目に入らないよう「その他」に畳む */
    var more = el('details', 'dw-more');
    more.appendChild(el('summary', null, 'その他（業者の方・言語）'));
    var sales = link('tel:09081616489', 'dw-sales', '営業電話はコチラ 090-8161-6489');
    sales.setAttribute('data-track', 'drawer-sales');
    more.appendChild(sales);
    [['/lp/buy-japan/', 'English'], ['/lp/buy-japan/zh/', '简体中文'], ['/lp/buy-japan/ko/', '한국어']].forEach(function (l) {
      var la = link(l[0], 'dw-lang', l[1]);
      la.setAttribute('data-track', 'drawer-lang');
      more.appendChild(la);
    });
    body.appendChild(more);

    drawer.appendChild(body);
    return { overlay: overlay, drawer: drawer, closeBtn: closeBtn };
  }

  function init() {
    if (document.querySelector('.dw-btn')) return;
    var header = document.querySelector('header') || document.querySelector('.hdr');
    if (!header) return;

    var btn = el('button', 'dw-btn');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'メニューを開く');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'dw-drawer');
    btn.setAttribute('data-track', 'hamburger');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 6h17M3.5 12h17M3.5 18h17" stroke="#1C3B8C" stroke-width="2.2" stroke-linecap="round"/></svg>';

    var host = header.querySelector('.hdr-inner') ||
      header.querySelector('.header-inner') ||
      header.querySelector('.ix-head-in') ||
      header.querySelector('.hdr-right') ||
      header.querySelector('.nav-group') ||
      header;
    host.appendChild(btn);

    var parts = buildDrawer(groupsFromMegamenu() || FALLBACK);
    document.body.appendChild(parts.overlay);
    document.body.appendChild(parts.drawer);

    /* 現在ページそのものへのリンクに aria-current=page（読み上げで現在地が分かる） */
    document.querySelectorAll('header a[href], #dw-drawer a[href], footer a[href]').forEach(function (a) {
      try {
        var u = new URL(a.getAttribute('href'), location.href);
        if (u.origin === location.origin && u.pathname === location.pathname && !a.hasAttribute('aria-current')) {
          a.setAttribute('aria-current', 'page');
        }
      } catch (e) {}
    });

    var open = false;
    function setOpen(val) {
      open = val;
      parts.drawer.classList.toggle('dw-open', val);
      parts.overlay.classList.toggle('dw-open', val);
      parts.drawer.setAttribute('aria-hidden', val ? 'false' : 'true');
      btn.setAttribute('aria-expanded', val ? 'true' : 'false');
      document.documentElement.classList.toggle('dw-lock', val);
      if (val) {
        parts.drawer.removeAttribute('inert');
        parts.closeBtn.focus();
      } else {
        btn.focus();
        parts.drawer.setAttribute('inert', '');
      }
    }

    btn.addEventListener('click', function () { setOpen(!open); });
    parts.closeBtn.addEventListener('click', function () { setOpen(false); });
    parts.overlay.addEventListener('click', function () { setOpen(false); });
    parts.drawer.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a') : null;
      if (a) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (!open) return;
      if (e.key === 'Escape' || e.keyCode === 27) { setOpen(false); return; }
      /* 開いている間はTabをドロワー内で循環させる（背後へ迷い込ませない） */
      if (e.key !== 'Tab') return;
      var focusables = Array.prototype.filter.call(
        parts.drawer.querySelectorAll('a[href], button, summary, [tabindex]'),
        function (n) { return n.offsetParent !== null || n === document.activeElement; }
      );
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (focusables.indexOf(document.activeElement) === -1) { e.preventDefault(); first.focus(); }
    });
    if (window.matchMedia) {
      var mq = window.matchMedia('(min-width: 1100px)');
      var onChange = function (e) { if (e.matches && open) setOpen(false); };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  /* スマホ固定CTAバー：FVでは隠し、300pxスクロール後に表示 */
  function initCta() {
    var bar = document.querySelector('.m-cta');
    if (!bar) return;
    document.documentElement.classList.add('cta-js');
    function onScroll() { bar.classList.toggle('show', window.scrollY > 300); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); initCta(); });
  } else {
    init();
    initCta();
  }
})();
