/* GA4 イベント計測（電話・メール・LINEタップ）: 全ページ共通の委譲リスナー
 * Metaピクセル設置時（head で fbq が定義されている場合のみ）は、電話・LINEタップを
 * Meta の Contact イベントとしても送る。GA4 側の既存イベントは変更しない。 */
(function () {
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="tel:"],a[href^="mailto:"],a[href*="liff.line.me"],a[href*="line.me"]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('tel:') === 0) {
      if (typeof gtag === 'function') gtag('event', 'phone_tap', { page: location.pathname });
      if (typeof fbq === 'function') fbq('track', 'Contact', { content_name: 'phone', content_category: location.pathname });
    } else if (href.indexOf('mailto:') === 0) {
      if (typeof gtag === 'function') gtag('event', 'mail_tap', { page: location.pathname });
    } else {
      if (typeof gtag === 'function') gtag('event', 'line_tap', { page: location.pathname });
      if (typeof fbq === 'function') fbq('track', 'Contact', { content_name: 'line', content_category: location.pathname });
    }
  }, true);
})();
