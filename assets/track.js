/* GA4 イベント計測（電話・メール・LINEタップ）: 全ページ共通の委譲リスナー
 * Metaピクセル設置時（head で fbq が定義されている場合のみ）は、電話・LINEタップを
 * Meta の Contact イベントとしても送る。GA4 側の既存イベントは変更しない。
 * PC（タッチ非対応）では tel: リンクが発信できず無反応になるため、番号をコピーして
 * 案内する（/form/ の callPhone() と同じ扱い。録画で /about/・/staff/koji/ の
 * PCクリック後に連絡先を手動コピーする動きが確認されたため全ページに適用）。 */
(function () {
  function fmtTel(digits) {
    if (digits.length === 10) return digits.slice(0, 3) + '-' + digits.slice(3, 6) + '-' + digits.slice(6);
    if (digits.length === 11) return digits.slice(0, 3) + '-' + digits.slice(3, 7) + '-' + digits.slice(7);
    return digits;
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="tel:"],a[href^="mailto:"],a[href*="liff.line.me"],a[href*="line.me"],a[href*="lin.ee"]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var placement = a.getAttribute('data-track') || 'none';
    if (href.indexOf('tel:') === 0) {
      if (typeof gtag === 'function') gtag('event', 'phone_tap', { page: location.pathname, placement: placement });
      if (typeof fbq === 'function') fbq('track', 'Contact', { content_name: 'phone', content_category: location.pathname });
      var isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
      if (!isTouch) {
        // PC等（タッチ非対応）：tel:遷移は発信できず何も起きないため、番号をコピーして案内する
        var digits = href.slice(4).replace(/\D/g, '');
        try { if (navigator.clipboard && navigator.clipboard.writeText) { var p = navigator.clipboard.writeText(digits); if (p && p.catch) p.catch(function () {}); } } catch (err) {}
        if (e.preventDefault) e.preventDefault();
        alert('電話番号 ' + fmtTel(digits) + ' をコピーしました。\nお使いの電話からおかけください（平日・土 10:00〜19:00）。');
      }
    } else if (href.indexOf('mailto:') === 0) {
      if (typeof gtag === 'function') gtag('event', 'mail_tap', { page: location.pathname, placement: placement });
    } else {
      if (typeof gtag === 'function') gtag('event', 'line_tap', { page: location.pathname, placement: placement });
      if (typeof fbq === 'function') fbq('track', 'Contact', { content_name: 'line', content_category: location.pathname });
    }
  }, true);
})();

/* 全ページ共通の追加計測（2026-12-11 計測最大活用）
 * 背景: data-track 属性は全ページに付いているのに、送信ハンドラは6ページの
 * インライン実装だけだった（下部バー bar-*・ドロワー drawer-*・ハンバーガー・
 * フロート等が大半のページで未送信）。ここで委譲リスナーに一本化する。
 * 送るのは「どの導線が押されたか」だけ。入力値・個人情報は一切送らない。
 * - cta_click: data-track 付き要素のクリック（track=属性値）。Clarityにも同名イベント
 *   ※ diag-* は diag.js が diag イベント＋Clarityで送るためここでは除外
 *   ※ links-* は従来の links_click も併送して系列を切らさない
 * - sns_click: フッター等のSNS外部リンク（network 判定はドメインのみ）
 * - section_view: data-section 付きセクションへの到達（1回だけ）
 * - scroll_depth: 25/50/75/100% 到達（各1回）
 * - video_play / faq_open: 紹介動画の再生開始・details（FAQ等）の展開 */
(function () {
  function ga(name, params) {
    if (typeof gtag !== 'function') return;
    var p = { page: location.pathname };
    if (params) for (var k in params) p[k] = params[k];
    gtag('event', name, p);
  }
  function clarityEvent(name) {
    if (typeof window.clarity === 'function') window.clarity('event', name);
  }

  // 流入元タグ（Clarity録画の絞り込み用。utm_source は媒体名のみで個人情報ではない）
  try {
    var utm = new URLSearchParams(location.search).get('utm_source');
    if (utm && typeof window.clarity === 'function') window.clarity('set', 'utm_source', utm.slice(0, 40));
  } catch (e) {}

  var SNS = [
    ['instagram.com', 'instagram'], ['facebook.com', 'facebook'],
    ['tiktok.com', 'tiktok'], ['youtube.com', 'youtube'], ['youtu.be', 'youtube'],
    ['note.com', 'note'], ['threads.net', 'threads'], ['x.com', 'x'], ['twitter.com', 'x']
  ];

  document.addEventListener('click', function (e) {
    if (!e.target || !e.target.closest) return;
    var t = e.target.closest('[data-track]');
    if (t) {
      var name = t.getAttribute('data-track');
      if (name && name.indexOf('diag-') !== 0) {
        clarityEvent(name);
        ga('cta_click', { track: name });
        if (name.indexOf('links-') === 0) ga('links_click', { track: name });
      }
    }
    var a = e.target.closest('a[href^="http"]');
    if (a) {
      var href = a.getAttribute('href') || '';
      for (var i = 0; i < SNS.length; i++) {
        if (href.indexOf('//' + SNS[i][0]) > -1 || href.indexOf('.' + SNS[i][0]) > -1) {
          ga('sns_click', { network: SNS[i][1] });
          if (!t) clarityEvent('sns-' + SNS[i][1]);
          break;
        }
      }
    }
  });

  // セクション到達
  if ('IntersectionObserver' in window) {
    var seenSec = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var sec = en.target.getAttribute('data-section');
        if (sec && !seenSec[sec]) {
          seenSec[sec] = true;
          ga('section_view', { section: sec });
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.25 });
    document.querySelectorAll('[data-section]').forEach(function (el) { io.observe(el); });
  }

  // スクロール深度
  var marks = [25, 50, 75, 100], hit = {};
  function onScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    if (max <= 0) return;
    var pct = Math.min(100, Math.round((window.scrollY / max) * 100));
    marks.forEach(function (m) {
      if (pct >= m && !hit[m]) { hit[m] = true; ga('scroll_depth', { percent: m }); }
    });
    if (hit[100]) window.removeEventListener('scroll', onScroll);
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  // 動画再生（ファイル名のみ。クエリは付けない）
  document.addEventListener('play', function (e) {
    var v = e.target;
    if (!v || v.tagName !== 'VIDEO' || v.__ayPlayed) return;
    v.__ayPlayed = true;
    var src = (v.currentSrc || v.getAttribute('src') || '').split('?')[0];
    ga('video_play', { video: src.split('/').pop() || 'video' });
    clarityEvent('video-play');
  }, true);

  // FAQ等の details 展開（見出しテキストは送らない。位置だけ）
  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (!d || d.tagName !== 'DETAILS' || !d.open || d.__ayOpened) return;
    d.__ayOpened = true;
    var all = document.querySelectorAll('details');
    var idx = Array.prototype.indexOf.call(all, d);
    ga('faq_open', { faq_index: idx });
  }, true);
})();
/* エールくん診断からの着地計測（回答コードのみ。個人情報なし） */
(function () {
  try {
    var p = new URLSearchParams(location.search);
    if (p.get('diag') === '1' && typeof gtag === 'function') {
      gtag('event', 'diag_landing', { diag_q1: p.get('q1') || '', diag_q2: p.get('q2') || '', diag_q3: p.get('q3') || '', diag_code: (p.get('ds') || '').slice(0, 12), page: location.pathname });
    }
  } catch (e) {}
})();
