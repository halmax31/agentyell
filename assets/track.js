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
  var phoneNotice = null;
  var phoneNoticeText = null;
  var phoneNoticeTimer = null;
  var phoneNoticeTrigger = null;
  function schedulePhoneNoticeHide() {
    if (phoneNoticeTimer) clearTimeout(phoneNoticeTimer);
    phoneNoticeTimer = setTimeout(function () { hidePhoneNotice(false); }, 15000);
  }
  function hidePhoneNotice(returnFocus) {
    if (!phoneNotice) return;
    if (phoneNoticeTimer) clearTimeout(phoneNoticeTimer);
    phoneNoticeTimer = null;
    phoneNotice.hidden = true;
    if (returnFocus && phoneNoticeTrigger && phoneNoticeTrigger.focus) phoneNoticeTrigger.focus({ preventScroll: true });
  }
  function ensurePhoneNotice() {
    if (phoneNotice || !document.body) return phoneNotice;
    var existing = document.getElementById('ae-phone-notice');
    if (existing) {
      phoneNotice = existing;
      phoneNoticeText = document.getElementById('ae-phone-notice-text');
      return phoneNotice;
    }
    var style = document.createElement('style');
    style.id = 'ae-phone-notice-style';
    style.textContent = '#ae-phone-notice{position:fixed;left:50%;bottom:calc(96px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:1300;display:flex;align-items:flex-start;gap:8px;width:min(520px,calc(100vw - 24px));box-sizing:border-box;padding:14px 10px 14px 16px;background:#0F2660;color:#fff;border:2px solid #FFD166;border-radius:14px;box-shadow:0 12px 32px rgba(7,29,77,.32);font:600 15px/1.65 -apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans JP",sans-serif}' +
      '#ae-phone-notice[hidden]{display:none!important}' +
      '#ae-phone-notice-text{flex:1;white-space:pre-line;overflow-wrap:anywhere}' +
      '#ae-phone-notice button{flex:none;width:44px;height:44px;margin:0;padding:0;background:transparent;color:#fff;border:1px solid rgba(255,255,255,.65);border-radius:10px;font-size:24px;line-height:1;cursor:pointer}' +
      '@media(min-width:821px){#ae-phone-notice{bottom:24px}}' +
      '@media print{#ae-phone-notice{display:none!important}}';
    document.head.appendChild(style);
    phoneNotice = document.createElement('div');
    phoneNotice.id = 'ae-phone-notice';
    phoneNotice.setAttribute('role', 'status');
    phoneNotice.setAttribute('aria-live', 'polite');
    phoneNotice.setAttribute('aria-atomic', 'true');
    phoneNotice.hidden = true;
    phoneNoticeText = document.createElement('span');
    phoneNoticeText.id = 'ae-phone-notice-text';
    var close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', '電話番号の案内を閉じる');
    close.textContent = '×';
    close.addEventListener('click', function () { hidePhoneNotice(true); });
    phoneNotice.appendChild(phoneNoticeText);
    phoneNotice.appendChild(close);
    phoneNotice.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') hidePhoneNotice(true);
    });
    phoneNotice.addEventListener('mouseenter', function () {
      if (phoneNoticeTimer) clearTimeout(phoneNoticeTimer);
    });
    phoneNotice.addEventListener('mouseleave', schedulePhoneNoticeHide);
    phoneNotice.addEventListener('focusin', function () {
      if (phoneNoticeTimer) clearTimeout(phoneNoticeTimer);
    });
    phoneNotice.addEventListener('focusout', function (e) {
      if (!phoneNotice.contains(e.relatedTarget)) schedulePhoneNoticeHide();
    });
    document.body.appendChild(phoneNotice);
    return phoneNotice;
  }
  function showPhoneNotice(message, trigger) {
    if (!ensurePhoneNotice()) return;
    phoneNoticeTrigger = trigger || document.activeElement;
    phoneNotice.hidden = false;
    phoneNoticeText.textContent = '';
    setTimeout(function () { phoneNoticeText.textContent = message; }, 30);
    schedulePhoneNoticeHide();
  }
  function fallbackCopy(digits) {
    var ta = document.createElement('textarea');
    ta.value = digits;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
    var copied = false;
    try { copied = document.execCommand('copy'); } catch (err) {}
    ta.remove();
    return copied;
  }
  function copyPhoneNotice(digits, successMessage, failureMessage, trigger) {
    function done(copied) {
      showPhoneNotice(copied ? successMessage : failureMessage, trigger);
      if (trigger && trigger.focus && (!document.activeElement || document.activeElement === document.body)) {
        trigger.focus({ preventScroll: true });
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        var p = navigator.clipboard.writeText(digits);
        if (p && p.then) {
          p.then(function () { done(true); }, function () { done(fallbackCopy(digits)); });
          return;
        }
        done(true);
      } catch (err) {
        done(fallbackCopy(digits));
      }
      return;
    }
    done(fallbackCopy(digits));
  }
  window.__aeCopyPhoneNotice = copyPhoneNotice;
  if (document.body) ensurePhoneNotice();
  else document.addEventListener('DOMContentLoaded', ensurePhoneNotice);
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="tel:"],a[href^="mailto:"],a[href*="liff.line.me"],a[href*="line.me"],a[href*="lin.ee"]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var placement = a.getAttribute('data-track') || '';
    if (!placement) {
      // data-track無し（電話828件等）は置き場所から補う。placement=noneのままでは
      // どの導線が押されたか切り分けられないため。個人情報は含まない固定ラベルのみ。
      if (a.closest && a.closest('#dw-drawer')) placement = 'drawer';
      else if (a.closest && a.closest('header')) placement = 'header';
      else if (a.closest && a.closest('footer')) placement = 'footer';
      else if (a.closest && a.closest('.m-cta, #float, .float-cta')) placement = 'float-bar';
      else placement = 'body';
    }
    if (href.indexOf('tel:') === 0) {
      if (typeof gtag === 'function') gtag('event', 'phone_tap', Object.assign({ page: location.pathname, placement: placement }, window.__aeAttr ? window.__aeAttr() : {}));
      if (typeof fbq === 'function') fbq('track', 'Contact', { content_name: 'phone', content_category: location.pathname });
      var isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
      if (!isTouch) {
        // PC等（タッチ非対応）：tel:遷移は発信できず何も起きないため、番号をコピーして案内する
        var digits = href.slice(4).replace(/\D/g, '');
        if (e.preventDefault) e.preventDefault();
        copyPhoneNotice(
          digits,
          '電話番号 ' + fmtTel(digits) + ' をコピーしました。\nお使いの電話からおかけください（平日・土 10:00〜19:00）。',
          '電話番号 ' + fmtTel(digits) + ' へおかけください（平日・土 10:00〜19:00）。\nコピーできませんでした。',
          a
        );
      }
    } else if (href.indexOf('mailto:') === 0) {
      if (typeof gtag === 'function') gtag('event', 'mail_tap', Object.assign({ page: location.pathname, placement: placement }, window.__aeAttr ? window.__aeAttr() : {}));
    } else {
      if (typeof gtag === 'function') gtag('event', 'line_tap', Object.assign({ page: location.pathname, placement: placement }, window.__aeAttr ? window.__aeAttr() : {}));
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
    if (window.__aeAttr) { var at = window.__aeAttr(); for (var ak in at) p[ak] = at[ak]; }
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
    } else {
      // data-track無しのフォーム/体験査定リンク（455件/2件）は従来GA4未計測だった。
      // 既存の追跡付きリンクと二重送信しないよう、data-trackが無い場合だけ補う。
      var ia = e.target.closest('a[href^="/form/"],a[href^="/taiken/"]');
      if (ia) {
        var ih = ia.getAttribute('href') || '';
        var iname = ih.indexOf('/taiken/') === 0 ? 'taiken-link' : 'form-link';
        clarityEvent(iname);
        ga('cta_click', { track: iname });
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
  var marks = [25, 50, 75, 100], hit = {}, depthTicking = false;
  function onScroll() {
    depthTicking = false;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    if (max <= 0) return;
    var pct = Math.min(100, Math.round((window.scrollY / max) * 100));
    marks.forEach(function (m) {
      if (pct >= m && !hit[m]) { hit[m] = true; ga('scroll_depth', { percent: m }); }
    });
    if (hit[100]) window.removeEventListener('scroll', queueDepth);
  }
  function queueDepth() {
    if (depthTicking) return;
    depthTicking = true;
    requestAnimationFrame(onScroll);
  }
  window.addEventListener('scroll', queueDepth, { passive: true });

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
  var printing = false;
  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (printing || !d || d.tagName !== 'DETAILS' || !d.open || d.__ayOpened) return;
    d.__ayOpened = true;
    var all = document.querySelectorAll('details');
    var idx = Array.prototype.indexOf.call(all, d);
    ga('faq_open', { faq_index: idx });
  }, true);

  // 印刷時は閉じたFAQ等も紙に出す（家族・銀行・士業へ持っていく場面）。
  // フォーム内・ヘッダー・ドロワーの details は対象外。印刷後に元へ戻し、
  // 展開による faq_open 誤計測は printing フラグで抑止する。
  var printOpened = [];
  window.addEventListener('beforeprint', function () {
    printing = true;
    printOpened = [];
    document.querySelectorAll('details:not([open])').forEach(function (d) {
      if (d.closest('form, header, #dw-drawer')) return;
      d.open = true;
      printOpened.push(d);
    });
  });
  window.addEventListener('afterprint', function () {
    printOpened.forEach(function (d) { d.open = false; });
    printOpened = [];
    setTimeout(function () { printing = false; }, 0);
  });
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

/* 投稿別漏斗計測（2026-12-12）: プロフィール遷移→リンククリック→LINE追加→査定開始
 * 流入UTM（utm_source/medium/campaign/content）をセッション内 first-touch で保持し、
 * cta_click / links_click / line_tap 等に attr_* として付ける。utm_content=投稿ID
 * （例 reel-07 / post-08）が投稿別集計のキー。プロフィールリンク経由は投稿IDが
 * 付かないため attr_post=none になる（投稿別はストーリーのリンクスタンプ・
 * コメント欄リンク等、投稿ごとに貼れる場所で utm_content を付けて初めて分かれる）。
 * 送るのは媒体名・投稿IDだけ。個人情報・入力値は送らない。
 * 内部除外端末では GA4 自体が無効化されているため、ここでも送信は発生しない
 * （gtag は dataLayer に積むだけで ga-disable により送信されない。既存計測と同じ扱い）。
 * /links/ では内部リンクのUTMを流入UTMで上書きし、TikTok/YouTube流入が
 * 従来の固定値 utm_source=instagram に化けるのを防ぐ（流入UTMが無い場合は従来値のまま）。 */
(function () {
  function clean(v) {
    v = String(v || '').toLowerCase();
    return /^[a-z0-9][a-z0-9_-]{0,39}$/.test(v) ? v : '';
  }
  var attr = null;
  try {
    var q = new URLSearchParams(location.search);
    var cur = {
      source: clean(q.get('utm_source')), medium: clean(q.get('utm_medium')),
      campaign: clean(q.get('utm_campaign')), post: clean(q.get('utm_content'))
    };
    var stored = null;
    try { stored = JSON.parse(sessionStorage.getItem('ae_attr') || 'null'); } catch (e) {}
    if (cur.source || cur.post) {
      attr = cur;
      try { sessionStorage.setItem('ae_attr', JSON.stringify(attr)); } catch (e) {}
    } else if (stored && (stored.source || stored.post)) {
      attr = stored;
    } else {
      // UTMなし着地（noteプロフィール・IG bio等の素リンク）は参照元ホストで補う。
      // これが無いと /links/ の固定値 utm_source=instagram に全媒体が化ける（2027-01-01連携点検）。
      var refMap = [
        [/(^|\.)note\.com$/, 'note', 'referral'],
        [/(^|\.)instagram\.com$/, 'instagram', 'profile'],
        [/(^|\.)tiktok\.com$/, 'tiktok', 'profile'],
        [/(^|\.)youtube\.com$/, 'youtube', 'referral'],
        [/(^|\.)facebook\.com$/, 'facebook', 'referral'],
        [/(^|\.)google\.[a-z.]+$/, 'google', 'referral']
      ];
      var host = '';
      try { host = new URL(document.referrer).hostname.toLowerCase(); } catch (e) {}
      for (var i = 0; i < refMap.length; i++) {
        if (refMap[i][0].test(host)) {
          attr = { source: refMap[i][1], medium: refMap[i][2], campaign: 'links', post: '' };
          try { sessionStorage.setItem('ae_attr', JSON.stringify(attr)); } catch (e) {}
          break;
        }
      }
    }
  } catch (e) {}
  window.__aeAttr = function () {
    if (!attr || (!attr.source && !attr.post)) return {};
    return {
      attr_source: attr.source || 'none', attr_medium: attr.medium || 'none',
      attr_campaign: attr.campaign || 'none', attr_post: attr.post || 'none'
    };
  };
  if (!attr || (!attr.source && !attr.post)) return;

  // Clarity録画の絞り込み用タグ（媒体名・投稿IDのみ）
  try {
    if (typeof window.clarity === 'function') {
      if (attr.source) window.clarity('set', 'attr_source', attr.source);
      if (attr.post) window.clarity('set', 'attr_post', attr.post);
    }
  } catch (e) {}

  // 投稿別リンクからの着地（セッション×投稿で1回だけ）
  try {
    if (attr.post && typeof gtag === 'function') {
      var key = 'ae_funnel_landing_' + attr.post;
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        var p = window.__aeAttr(); p.page = location.pathname;
        gtag('event', 'funnel_landing', p);
      }
    }
  } catch (e) {}

  // /links/ の内部リンクへ流入UTMを引き継ぐ（固定instagram上書きの是正）
  if (location.pathname === '/links/' || location.pathname === '/links') {
    document.querySelectorAll('a[href^="/"]').forEach(function (a) {
      try {
        var u = new URL(a.getAttribute('href'), location.origin);
        if (attr.source) u.searchParams.set('utm_source', attr.source);
        if (attr.medium) u.searchParams.set('utm_medium', attr.medium);
        if (attr.campaign) u.searchParams.set('utm_campaign', attr.campaign);
        if (attr.post) u.searchParams.set('utm_content', attr.post);
        a.setAttribute('href', u.pathname + u.search + u.hash);
      } catch (e) {}
    });
  }
})();

/* 離脱時アンケート（2026-12-14）: エールくんが一言だけ聞く。30日に1回まで、閉じたら出さない。
* 広告LP・LIFF・進捗・フォーム・体験査定では出さない（流れを邪魔しない）。
* /taiken/ は査定導線そのもの。結果→入力画面へのスクロール戻しで発火し
* 入力画面を覆ったため除外（2026-12-31）。LINE/電話タップ済みも出さない。
* 回答はコメント受付（記事ID=exit-survey:パス）へ。個人情報は聞かない。 */
(function () {
var path = location.pathname;
if (/^\/(lp-ad|liff|progress|form|taiken)\//.test(path)) return;
var KEY = 'ae_exit_survey_at';
try {
var last = parseInt(localStorage.getItem(KEY) || '0', 10);
if (Date.now() - last < 30 * 24 * 3600 * 1000) return;
} catch (e) {}
var started = Date.now(), shown = false, acted = false, maxScroll = 0, lastY = scrollY, upFast = 0;
document.addEventListener('click', function (e) {
var a = e.target && e.target.closest? e.target.closest('a[href^="tel:"],a[href*="line.me"],a[href*="lin.ee"]'): null;
if (a) acted = true;
}, true);
function show() {
if (shown || acted || Date.now() - started < 20000) return;
shown = true;
try { localStorage.setItem(KEY, String(Date.now()));} catch (e) {}
var css = document.createElement('style');
css.textContent = '.ae-exit{position:fixed;inset:0;background:rgba(2,8,32,.55);z-index:900;display:flex;align-items:flex-end;justify-content:center;padding:16px}'
+ '.ae-exit-card{background:#fff;border-radius:20px;max-width:520px;width:100%;padding:22px;box-sizing:border-box;max-height:88vh;overflow:auto}'
+ '.ae-exit-head{display:flex;gap:12px;align-items:flex-start}.ae-exit-head img{width:52px;height:52px;object-fit:contain;flex:none}'
+ '.ae-exit-q{background:#faf6ef;border:1.5px solid #e5ddd0;border-radius:4px 16px 16px 16px;padding:12px 16px;font-size:16px;line-height:1.8}'
+ '.ae-exit-opts{display:flex;flex-wrap:wrap;gap:9px;margin:16px 0 0}'
+ '.ae-exit-opt{background:#fff;border:2px solid #1c3b8c;color:#1c3b8c;font-weight:700;font-size:15px;padding:10px 16px;border-radius:999px;cursor:pointer;font-family:inherit}'
+ '.ae-exit-opt:hover{background:#1c3b8c;color:#fff}'
+ '.ae-exit textarea{width:100%;box-sizing:border-box;border:1.5px solid #e5ddd0;border-radius:12px;padding:12px;font-size:16px;font-family:inherit;margin-top:14px}'
+ '.ae-exit-send{margin-top:12px;background:#C93366;color:#fff;border:none;padding:12px 28px;border-radius:999px;font-size:15px;font-weight:700;cursor:pointer;font-family:inherit}'
+ '.ae-exit-close{margin:12px 0 0;background:none;border:none;color:#777;font-size:14px;text-decoration:underline;cursor:pointer;font-family:inherit;padding:8px 2px}';
document.head.appendChild(css);
var wrap = document.createElement('div');
wrap.className = 'ae-exit'; wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', '離脱時アンケート');
wrap.innerHTML = '<div class="ae-exit-card"><div class="ae-exit-head"><img src="/assets/img/ailekun.webp" alt="エールくん">'
+ '<div class="ae-exit-q">帰る前に一言だけ聞かせて。探してた情報は見つかった？</div></div>'
+ '<div class="ae-exit-opts"></div><div class="ae-exit-free" style="display:none">'
+ '<textarea rows="2" maxlength="300" aria-label="理由や気になったこと（任意・個人情報は書かないでください）" placeholder="よければ一言（任意・個人情報は書かないでね）"></textarea>'
+ '<button type="button" class="ae-exit-send">送る</button></div>'
+ '<button type="button" class="ae-exit-close">閉じる</button></div>';
document.body.appendChild(wrap);
var answer = '';
var opts = ['見つかった', '見つからなかった', 'まだ迷ってる', '相談するか考え中', '家族と相談してから', 'ただ見てただけ', 'その他'];
var box = wrap.querySelector('.ae-exit-opts');
opts.forEach(function (o) {
var b = document.createElement('button'); b.type = 'button'; b.className = 'ae-exit-opt'; b.textContent = o;
b.onclick = function () {
answer = o; box.style.display = 'none';
wrap.querySelector('.ae-exit-q').textContent = 'ありがとう。よければ一言だけ、理由や気になったことを教えてね。';
wrap.querySelector('.ae-exit-free').style.display = '';
var ta = wrap.querySelector('textarea'); if (ta) ta.focus();
};
box.appendChild(b);
});
var prevFocus = document.activeElement;
function close() {
document.removeEventListener('keydown', onKey, true);
wrap.remove();
if (prevFocus && prevFocus.focus) { try { prevFocus.focus(); } catch (e) {} }
}
function onKey(e) {
if (e.key === 'Escape') { e.preventDefault(); close(); return; }
if (e.key !== 'Tab') return;
// ダイアログ表示中はフォーカスを中にとどめる（キーボード利用者が背後へ迷い込まない）
var els = Array.prototype.filter.call(
wrap.querySelectorAll('button, textarea'),
function (el) { return el.offsetParent !== null; });
if (!els.length) return;
var first = els[0], last = els[els.length - 1];
if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}
document.addEventListener('keydown', onKey, true);
wrap.querySelector('.ae-exit-close').onclick = close;
wrap.addEventListener('click', function (e) { if (e.target === wrap) close();});
var firstOpt = wrap.querySelector('.ae-exit-opt');
if (firstOpt) firstOpt.focus();
var exitSending = false;
wrap.querySelector('.ae-exit-send').onclick = function () {
if (exitSending) return;
exitSending = true;
wrap.querySelector('.ae-exit-send').disabled = true;
var free = wrap.querySelector('textarea').value.trim();
var text = '' + answer + (free? '／' + free: '');
try {
fetch('https://script.google.com/macros/s/AKfycbznHcSClJjF6sqtZpcuzamX5Az1TSvjYMVKP4UPSVOqK7FEQK6VFmyNT2Z_EHiW8JG0/exec', {
method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8'},
body: JSON.stringify({ type: 'comment', post: 'exit-survey:' + path, name: '離脱アンケート', text: text, website: '', elapsed: Date.now() - started})
}).catch(function () {});
} catch (e) {}
if (typeof gtag === 'function') gtag('event', 'exit_survey', { page: path, answer: answer});
if (typeof window.clarity === 'function') window.clarity('event', 'exit-survey');
wrap.querySelector('.ae-exit-q').textContent = 'ありがとう！参考にするね。';
wrap.querySelector('.ae-exit-free').style.display = 'none';
wrap.querySelector('.ae-exit-close').focus();
setTimeout(close, 1200);
};
}
// PC: 画面上へマウスが抜けたら（閉じる・アドレスバー方向）
document.addEventListener('mouseout', function (e) {
if (!e.relatedTarget && e.clientY < 8) show();
});
// スマホ: 下まで読んだあと一気に上へ戻ったら
window.addEventListener('scroll', function () {
var y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
if (h > 0) maxScroll = Math.max(maxScroll, y / h);
if (y < lastY - 60) upFast++; else if (y > lastY) upFast = 0;
lastY = y;
if (maxScroll > 0.6 && upFast >= 3 && y < innerHeight) show();
}, { passive: true});
})();

/* Clarityカスタムタグ/イベント（2026-12-17 ハルマ承認）
 * 録画を「ページ種別・市区町村・地区・流入元」で絞り、LINE/査定/電話/問い合わせ
 * タップをイベントで追えるようにする。identifyは使わない。個人情報は送らない
 * （city/districtはURLスラッグ、sourceはutm_sourceの媒体名のみ）。
 * 内部アクセス（ae_internal）時はClarity自体が読み込まれないが、ここでも明示ガード。
 * Clarityは同意ゲート（assets/consent.js）で同意後に読み込まれる。同意前は
 * スタブ自体が無く何もしない（イベントの後送りもしない）。同意したページでは
 * 'ae-consent-granted' でタグ付けだけ追いつく。 */
var __aeClarityTagsDone = false;
function __aeClarityTags() {
  if (__aeClarityTagsDone) return;
  try {
    if (window.__AE_INTERNAL) return;
    try { if (localStorage.getItem('ae_internal') === '1') return; } catch (e) {}
    if (typeof window.clarity !== 'function') return;
    __aeClarityTagsDone = true;
    var path = location.pathname || '/';
    var pageType = 'other';
    if (path === '/' || path === '/index.html') pageType = 'top';
    else if (path.indexOf('/data/') === 0) pageType = 'district';
    else if (path.indexOf('/lp/') === 0 || path.indexOf('/lp-ad/') === 0) pageType = 'lp';
    else if (path.indexOf('/blog/') === 0) pageType = 'column';
    else if (path.indexOf('/area/') === 0) pageType = 'area';
    window.clarity('set', 'page_type', pageType);
    var m = path.match(/^\/(?:data|area)\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?\//);
    if (m) {
      window.clarity('set', 'city', m[1]);
      if (pageType === 'district' && m[2]) window.clarity('set', 'district', m[2]);
    }
    var src = '';
    try { src = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase(); } catch (e) {}
    if (/^[a-z0-9][a-z0-9_-]{0,39}$/.test(src)) window.clarity('set', 'source', src);

    document.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest || typeof window.clarity !== 'function') return;
      var a = e.target.closest('a[href]');
      var track = e.target.closest('[data-track]');
      var trackName = track ? (track.getAttribute('data-track') || '') : '';
      var href = a ? (a.getAttribute('href') || '') : '';
      var name = '';
      if (href.indexOf('tel:') === 0) name = 'phone_tap';
      else if (href.indexOf('line.me') > -1 || href.indexOf('lin.ee') > -1) name = 'line_tap';
      else if (href.indexOf('mailto:') === 0 || trackName === 'cta-callback') name = 'contact_tap';
      else if (/^\/(form|lp\/satei)(\/|$|\?)/.test(href) || trackName === 'cta-primary' || trackName === 'hero-form') name = 'assessment_start';
      if (name) window.clarity('event', name);
    }, true);
  } catch (e) {}
}
__aeClarityTags();
document.addEventListener('ae-consent-granted', __aeClarityTags);

/* DOM監視の共通化（2026-12-26 夜通し第146弾）
 * 下の5処理（新しいタブ予告・nav名前付け・表名前付け・マスコット整理・
 * 電話/メールlinkify）が各自MutationObserverを持ち、DOM変更のたびに
 * 全文書走査が5回走っていた。監視を1本に統合し、追加ノードがその処理に
 * 関係するときだけ再走査する。初回実行・見た目・計測・文言は不変。 */
var __aeWatchers = [];
var __aeWatchQueued = null;
function __aeWatch(fn, selector, textPattern) {
  __aeWatchers.push({ fn: fn, selector: selector || '', textPattern: textPattern || null });
  if (__aeWatchers.length > 1) return;
  if (typeof MutationObserver !== 'function' || !document.documentElement) return;
  new MutationObserver(function (records) {
    var due = [];
    for (var i = 0; i < __aeWatchers.length; i++) {
      var w = __aeWatchers[i];
      if (__aeWatchQueued && __aeWatchQueued.indexOf(w) > -1) continue;
      var hit = false;
      for (var r = 0; r < records.length && !hit; r++) {
        var added = records[r].addedNodes;
        for (var a = 0; a < added.length; a++) {
          var n = added[a];
          if (w.selector && n.nodeType === 1 && ((n.matches && n.matches(w.selector)) || (n.querySelector && n.querySelector(w.selector)))) { hit = true; break; }
          if (w.textPattern && n.textContent && w.textPattern.test(n.textContent)) { hit = true; break; }
        }
      }
      if (hit) due.push(w);
    }
    if (!due.length) return;
    if (!__aeWatchQueued) {
      __aeWatchQueued = due;
      setTimeout(function () {
        var run = __aeWatchQueued;
        __aeWatchQueued = null;
        run.forEach(function (w) { w.fn(); });
      }, 0);
    } else {
      due.forEach(function (w) { if (__aeWatchQueued.indexOf(w) === -1) __aeWatchQueued.push(w); });
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
}

/* 新しいタブで開くリンクの予告（2026-12-26 夜通し第48弾）
 * target="_blank" が全ページで2,274件あるのに「新しいタブで開きます」の
 * 注記が無く、読み上げではタブが増えることが事前に分からなかった
 * （WCAG G201）。見た目は変えず、読み上げ用の注記だけを付ける。
 * aria-label があるリンクはラベル末尾へ追記（内容はラベルに上書きされるため）、
 * 無いリンクは視覚的に隠した span を末尾に追加する。
 * ドロワー等あとから生成されるリンクにも MutationObserver で追随する。 */
(function () {
  var NOTE = '（新しいタブで開きます）';
  var annotating = false;
  function annotate(root) {
    if (annotating || !root || !root.querySelectorAll) return;
    annotating = true;
    try {
      var links = root.querySelectorAll('a[target="_blank"]');
      for (var i = 0; i < links.length; i++) {
        var a = links[i];
        if (a.getAttribute('data-ae-newtab')) continue;
        a.setAttribute('data-ae-newtab', '1');
        var label = a.getAttribute('aria-label');
        if (label) {
          if (label.indexOf('新しいタブ') === -1) a.setAttribute('aria-label', label + NOTE);
          continue;
        }
        if ((a.textContent || '').indexOf('新しいタブ') > -1) continue;
        var span = document.createElement('span');
        span.className = 'ae-newtab-note';
        span.setAttribute('style', 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0');
        span.textContent = NOTE;
        a.appendChild(span);
      }
    } catch (e) {}
    annotating = false;
  }
  function run() { annotate(document); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  __aeWatch(run, 'a[target="_blank"]');
})();

/* navランドマークの名前付け（2026-12-26 夜通し第49弾）
 * ラベル無しの <nav> が全ページに約280件（パンくず228件・breadcrumb 23件・
 * hnav 12件・town-next 11件ほか）あり、読み上げのランドマーク一覧では
 * どのナビか区別できなかった。見た目は変えず aria-label だけを付ける。
 * 既にラベルがある nav には触らない。ドロワー等あとから生成される
 * nav にも MutationObserver で追随する。 */
(function () {
  var labeling = false;
  function labelFor(nav) {
    var cls = ' ' + (nav.className || '') + ' ';
    if (cls.indexOf(' breadcrumb ') > -1 || cls.indexOf(' bc ') > -1) return 'パンくずリスト';
    if (cls.indexOf(' hnav ') > -1 || cls.indexOf(' nav-group ') > -1) return 'メインナビゲーション';
    if (cls.indexOf(' town-next ') > -1) return '次に見る';
    if (cls.indexOf(' dw-drawer ') > -1) return 'サイトメニュー';
    var node = nav.parentNode;
    while (node) {
      if (node.tagName === 'HEADER') return 'メインナビゲーション';
      node = node.parentNode;
    }
    var first = nav.querySelector ? nav.querySelector('a') : null;
    if (first && (first.textContent || '').replace(/\s+/g, '') === 'トップ') return 'パンくずリスト';
    return 'ページ内ナビゲーション';
  }
  function labelNavs(root) {
    if (labeling || !root || !root.querySelectorAll) return;
    labeling = true;
    try {
      var navs = root.querySelectorAll('nav');
      for (var i = 0; i < navs.length; i++) {
        var nav = navs[i];
        if (nav.getAttribute('aria-label') || nav.getAttribute('aria-labelledby')) continue;
        nav.setAttribute('aria-label', labelFor(nav));
      }
    } catch (e) {}
    labeling = false;
  }
  function run() { labelNavs(document); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  __aeWatch(run, 'nav');
})();

/* 表の名前付け（2026-12-26 夜通し第51弾）
 * caption も aria-label も無い <table> が全ページに86件あり、読み上げで
 * 表へ飛んでも何の表か分からなかった。直前の見出し文から
 * 「<見出し>の表」と aria-label だけを付ける（見た目は不変）。
 * caption・既存ラベルがある表には触らない。あとから生成される表にも
 * MutationObserver で追随する。同じ見出しの下に複数ある場合は連番を付ける。 */
(function () {
  var labeling = false;
  function labelTables() {
    if (labeling || !document.querySelectorAll) return;
    labeling = true;
    try {
      var nodes = document.querySelectorAll('h1,h2,h3,h4,h5,h6,table');
      var heading = '';
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        if (el.tagName !== 'TABLE') {
          var text = (el.textContent || '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
          if (text) heading = text;
          continue;
        }
        if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')) continue;
        if (el.querySelector && el.querySelector('caption')) continue;
        if (!heading) continue;
        var base = heading + 'の表';
        var count = 1;
        var tables = document.querySelectorAll('table');
        for (var j = 0; j < tables.length; j++) {
          var existing = tables[j].getAttribute('aria-label') || '';
          if (existing === base || existing.indexOf(base + '（その') === 0) count++;
        }
        el.setAttribute('aria-label', count > 1 ? base + '（その' + count + '）' : base);
      }
    } catch (e) {}
    labeling = false;
  }
  function run() { labelTables(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  __aeWatch(run, 'table,h1,h2,h3,h4,h5,h6');
})();

/* 装飾マスコットの読み上げ重複整理（2026-12-26 夜通し第53弾）
 * エールくん画像279件が全て alt="エールくん" で、吹き出し等の本文と
 * 並ぶたび読み上げが重複していた。リンク・ボタンの唯一の内容でない
 * ものだけ装飾扱い（alt=""）にする。見た目は不変。 */
(function () {
  function tidy() {
    try {
      var imgs = document.querySelectorAll('img[src$="/ailekun.webp"][alt="エールくん"]');
      for (var i = 0; i < imgs.length; i++) {
        var img = imgs[i];
        var host = img.closest ? img.closest('a,button') : null;
        if (host && !(host.textContent || '').replace(/\s+/g, '')) continue;
        img.setAttribute('alt', '');
        img.setAttribute('aria-hidden', 'true');
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tidy);
  else tidy();
  __aeWatch(tidy, 'img[src$="/ailekun.webp"]');
})();

/* 電話番号・メールのタップ可能化（2026-12-26 夜通し第59弾）
 * 電話番号・メールアドレスがプレーンテキストのままの箇所が多数あり
 * （blog管理8本の会社情報・LPフッター・areaのcta-note・privacy等）、
 * スマホでタップして発信・送信できなかった。既にリンクになっている
 * もの・ボタン・スクリプト等の中は触らず、本文テキスト中の
 * 当社番号・メールだけを tel:/mailto: リンクにする。
 * 計測（phone_tap/mail_tap）とPCでのコピー案内は既存配線に乗る。
 * FAX番号（070-702-8726）は対象外。 */
(function () {
  var HREF = {
    '072-702-8043': 'tel:0727028043',
    '070-8582-1364': 'tel:07085821364',
    '090-8161-6489': 'tel:09081616489',
    '+81-72-702-8043': 'tel:+81727028043',
    'hello@agentyell.jp': 'mailto:hello@agentyell.jp'
  };
  var PATTERN = /(072-702-8043|070-8582-1364|090-8161-6489|\+81-72-702-8043|hello@agentyell\.jp)/g;
  var SKIP = 'a,button,script,style,textarea,select,option,code,pre,[contenteditable]';
  var busy = false;
  function linkify() {
    if (busy || !document.createTreeWalker || !document.body) return;
    busy = true;
    try {
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var nodes = [];
      var node;
      while ((node = walker.nextNode())) {
        if (!PATTERN.test(node.nodeValue || '')) continue;
        PATTERN.lastIndex = 0;
        var parent = node.parentNode;
        if (!parent || (parent.closest && parent.closest(SKIP))) continue;
        nodes.push(node);
      }
      for (var i = 0; i < nodes.length; i++) {
        var text = nodes[i];
        var frag = document.createDocumentFragment();
        var parts = (text.nodeValue || '').split(PATTERN);
        for (var j = 0; j < parts.length; j++) {
          var part = parts[j];
          if (!part) continue;
          if (HREF[part]) {
            var a = document.createElement('a');
            a.href = HREF[part];
            a.className = 'ae-contact-link';
            a.setAttribute('style', 'color:inherit;text-decoration:underline;text-underline-offset:2px');
            a.textContent = part;
            frag.appendChild(a);
          } else {
            frag.appendChild(document.createTextNode(part));
          }
        }
        text.parentNode.replaceChild(frag, text);
      }
    } catch (e) {}
    busy = false;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', linkify);
  else linkify();
  __aeWatch(linkify, '', new RegExp(PATTERN.source));
})();

/* 相談CTA固定バー（2027-01-01 Clarity365日419件: 会社概要・担当者・悩みページを見て
   戻る/離脱する動きが複数。信頼確認の後に相談へ戻る導線を常時出す）。
   対象は信頼確認・悩み・購入希望ページのみ。体験査定・フォームでは出さない。
   同意バナー表示中はその上に乗る（--ae-consent-h）。 */
(function () {
  var p = location.pathname;
  var TARGETS = ['/about/', '/staff/koji/', '/akiya/', '/buyer/'];
  var hit = TARGETS.some(function (t) { return p === t || p.indexOf(t) === 0; });
  if (!hit || document.getElementById('ae-cta-bar')) return;
  function build() {
    if (!document.body || document.getElementById('ae-cta-bar')) return;
    var style = document.createElement('style');
    style.textContent =
      '#ae-cta-bar{position:fixed;left:0;right:0;bottom:var(--ae-consent-h,0px);z-index:1200;display:flex;gap:8px;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:rgba(255,255,255,.96);border-top:1px solid #E0DDD5;box-shadow:0 -6px 20px rgba(15,38,96,.14);box-sizing:border-box}' +
      '#ae-cta-bar a{flex:1;display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:999px;font-weight:900;font-size:15.5px;text-decoration:none;font-family:"Zen Maru Gothic",sans-serif}' +
      '#ae-cta-bar .ae-cta-line{background:#06C755;color:#fff}' +
      '#ae-cta-bar .ae-cta-taiken{background:#0F4A3A;color:#fff}' +
      'body{padding-bottom:84px}' +
      '@media print{#ae-cta-bar{display:none!important}}';
    document.head.appendChild(style);
    var bar = document.createElement('div');
    bar.id = 'ae-cta-bar';
    bar.setAttribute('aria-label', '相談の入口');
    bar.innerHTML =
      '<a class="ae-cta-line" href="https://liff.line.me/1645278921-kWRPP32q/?accountId=181zlaqz" target="_blank" rel="noopener" data-track="cta-bar-line">LINEで一言だけ相談</a>' +
      '<a class="ae-cta-taiken" href="/taiken/" data-track="cta-bar-taiken">1分でためし査定</a>';
    document.body.appendChild(bar);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
