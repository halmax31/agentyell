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
    if (href.indexOf('tel:') === 0) {
      if (typeof gtag === 'function') gtag('event', 'phone_tap', { page: location.pathname });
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
      if (typeof gtag === 'function') gtag('event', 'mail_tap', { page: location.pathname });
    } else {
      if (typeof gtag === 'function') gtag('event', 'line_tap', { page: location.pathname });
      if (typeof fbq === 'function') fbq('track', 'Contact', { content_name: 'line', content_category: location.pathname });
    }
  }, true);
})();

/* 営業時間外の受け皿バナー（全ページ共通・track.js 経由で生成ページにも自動適用）
 * 営業時間 10:00〜19:00／日曜・祝日定休（日本時間で判定。端末のタイムゾーンに依存しない）。
 * 時間外だけ、ヘッダー直下に「LINE/フォームで送っておけば翌営業日に連絡します」の
 * 約束＋誘導を表示する。時間内は何も出さない。閉じたらそのセッション中は再表示しない。
 * 祝日は国民の祝日法の規則（固定日・ハッピーマンデー・春分/秋分・振替休日・国民の休日）
 * から計算する。年末年始など会社独自の休業は含まない。 */
(function () {
  var OPEN_H = 10, CLOSE_H = 19;
  function jstNow() { return new Date(Date.now() + 9 * 60 * 60 * 1000); } // UTC getter で JST として読む
  function key(y, m, d) { return y + '-' + m + '-' + d; }
  function nthMonday(y, m, n) { // m:1-12
    var first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
    return 1 + ((8 - first) % 7) + (n - 1) * 7;
  }
  function equinoxDay(y, spring) { // 1980〜2099 で有効な近似式
    var base = spring ? 20.8431 : 23.2488;
    return Math.floor(base + 0.242194 * (y - 1980) - Math.floor((y - 1980) / 4));
  }
  var holidayCache = {};
  function holidays(y) {
    if (holidayCache[y]) return holidayCache[y];
    var set = {};
    [[1,1],[2,11],[2,23],[4,29],[5,3],[5,4],[5,5],[8,11],[11,3],[11,23]].forEach(function (md) { set[key(y, md[0], md[1])] = true; });
    set[key(y, 1, nthMonday(y, 1, 2))] = true;   // 成人の日
    set[key(y, 7, nthMonday(y, 7, 3))] = true;   // 海の日
    set[key(y, 9, nthMonday(y, 9, 3))] = true;   // 敬老の日
    set[key(y, 10, nthMonday(y, 10, 2))] = true; // スポーツの日
    set[key(y, 3, equinoxDay(y, true))] = true;  // 春分の日
    set[key(y, 9, equinoxDay(y, false))] = true; // 秋分の日
    // 振替休日：祝日が日曜なら、直後の祝日でない日
    Object.keys(set).slice().forEach(function (k) {
      var p = k.split('-'), dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
      if (dt.getUTCDay() === 0) {
        var sub = new Date(dt.getTime());
        do { sub = new Date(sub.getTime() + 86400000); } while (set[key(sub.getUTCFullYear(), sub.getUTCMonth() + 1, sub.getUTCDate())]);
        if (sub.getUTCFullYear() === y) set[key(y, sub.getUTCMonth() + 1, sub.getUTCDate())] = true;
      }
    });
    // 国民の休日：前後が祝日の平日
    for (var t = Date.UTC(y, 0, 2); t < Date.UTC(y, 11, 31); t += 86400000) {
      var d = new Date(t), k2 = key(y, d.getUTCMonth() + 1, d.getUTCDate());
      if (set[k2] || d.getUTCDay() === 0) continue;
      var prev = new Date(t - 86400000), next = new Date(t + 86400000);
      var pk = key(prev.getUTCFullYear(), prev.getUTCMonth() + 1, prev.getUTCDate());
      var nk = key(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate());
      var prevSet = prev.getUTCFullYear() === y ? set : holidays(prev.getUTCFullYear());
      var nextSet = next.getUTCFullYear() === y ? set : holidays(next.getUTCFullYear());
      if (prevSet[pk] && nextSet[nk]) set[k2] = true;
    }
    holidayCache[y] = set;
    return set;
  }
  function isHolidayDate(dt) { // dt は UTC getter で JST 日付として読める Date
    return !!holidays(dt.getUTCFullYear())[key(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate())];
  }
  function isBusinessDay(dt) { return dt.getUTCDay() !== 0 && !isHolidayDate(dt); }
  function isOpenAt(nowJst) {
    if (!isBusinessDay(nowJst)) return false;
    var h = nowJst.getUTCHours();
    return h >= OPEN_H && h < CLOSE_H;
  }
  function nextBusinessDay(nowJst) {
    var d = new Date(Date.UTC(nowJst.getUTCFullYear(), nowJst.getUTCMonth(), nowJst.getUTCDate()));
    if (isBusinessDay(d) && nowJst.getUTCHours() < OPEN_H) return d; // 今日の開店前
    do { d = new Date(d.getTime() + 86400000); } while (!isBusinessDay(d));
    return d;
  }
  // テスト・確認用に判定関数を公開（表示には影響しない）
  window.__ayOffHours = { isOpenAt: isOpenAt, isHolidayDate: isHolidayDate, nextBusinessDay: nextBusinessDay };

  var lang = (document.documentElement.getAttribute('lang') || 'ja').toLowerCase();
  if (lang.indexOf('ja') !== 0) return; // 外国人向けLP等には出さない
  var now = jstNow();
  if (isOpenAt(now)) return;
  try { if (sessionStorage.getItem('ay-offhours-dismissed') === '1') return; } catch (e) {}

  var next = nextBusinessDay(now);
  var wd = ['日', '月', '火', '水', '木', '金', '土'][next.getUTCDay()];
  var nextLabel = (next.getUTCMonth() + 1) + '月' + next.getUTCDate() + '日（' + wd + '）';
  var onForm = location.pathname.indexOf('/form/') === 0;

  var style = document.createElement('style');
  style.textContent =
    '.ay-offhours{background:#0f2456;color:#fff;padding:14px 5%;font-size:14px;line-height:1.7}' +
    '.ay-offhours-in{max-width:1000px;margin:0 auto;display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;justify-content:center;text-align:center}' +
    '.ay-offhours p{margin:0}' +
    '.ay-offhours b{color:#ffd166}' +
    '.ay-offhours-btns{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}' +
    '.ay-offhours a{display:inline-flex;align-items:center;min-height:44px;padding:9px 18px;border-radius:999px;font-weight:700;text-decoration:none;font-size:14px}' +
    '.ay-offhours .ay-oh-line{background:#06c755;color:#fff}' +
    '.ay-offhours .ay-oh-form{background:#fff;color:#0f2456}' +
    '.ay-offhours-close{background:none;border:0;color:rgba(255,255,255,.75);font-size:18px;cursor:pointer;padding:6px;line-height:1}';
  document.head.appendChild(style);

  var bar = document.createElement('div');
  bar.className = 'ay-offhours';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', '営業時間外のご案内');
  bar.innerHTML =
    '<div class="ay-offhours-in">' +
    '<p>今は<b>営業時間外</b>です（営業時間 10:00〜19:00／日曜・祝日定休）。' +
    (onForm
      ? 'このまま送信しておいていただければ、<b>次回営業日 ' + nextLabel + '</b>に担当の瀧幸治からご連絡します。'
      : 'LINEや査定フォームで送っておいていただければ、<b>次回営業日 ' + nextLabel + '</b>に担当の瀧幸治からご連絡します。') +
    '</p>' +
    '<div class="ay-offhours-btns">' +
    '<a class="ay-oh-line" href="https://lin.ee/lTGIkc2" target="_blank" rel="noopener" data-ay-oh="line">LINEで送っておく</a>' +
    (onForm ? '' : '<a class="ay-oh-form" href="/form/" data-ay-oh="form">無料AI査定フォーム</a>') +
    '</div>' +
    '<button type="button" class="ay-offhours-close" aria-label="この案内を閉じる">×</button>' +
    '</div>';

  var hdr = document.querySelector('.hdr');
  if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(bar, hdr.nextSibling);
  else if (document.body) document.body.insertBefore(bar, document.body.firstChild);

  if (typeof gtag === 'function') gtag('event', 'offhours_banner_view', { page: location.pathname });
  bar.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('[data-ay-oh]') : null;
    if (a && typeof gtag === 'function') gtag('event', 'offhours_cta_click', { page: location.pathname, cta: a.getAttribute('data-ay-oh') });
    if (e.target && e.target.closest && e.target.closest('.ay-offhours-close')) {
      bar.remove();
      try { sessionStorage.setItem('ay-offhours-dismissed', '1'); } catch (err) {}
    }
  });
})();
