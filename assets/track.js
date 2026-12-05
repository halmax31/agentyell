/* GA4 イベント計測（電話・メールタップ）: 全ページ共通の委譲リスナー */
(function () {
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="tel:"],a[href^="mailto:"]') : null;
    if (!a || typeof gtag !== 'function') return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('tel:') === 0) gtag('event', 'phone_tap', { page: location.pathname });
    else gtag('event', 'mail_tap', { page: location.pathname });
  }, true);
})();
