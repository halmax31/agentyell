/* 同意ゲート（2026-12-17 法務チェック案A+）
 * Meta Pixel と Microsoft Clarity は、本人の同意があるまで読み込まない。
 * GA4 は設定条件（GoogleシグナルOFF等）のもとで従来どおり即時読み込み（各ページ側）。
 * 同意状態は localStorage 'ae_consent' に {consent, ver, at} を保存。
 * 12か月経過・版（ver）変更で聞き直す。フッターの「広告の計測の設定」からいつでも変更・撤回できる。
 * 同意なし・撤回時は _fbp/_fbc/_clck/_clsk を削除する。
 * 同意前のイベントはキューに積まず、同意後に後送りもしない（fbq/clarity自体を定義しない）。 */
(function () {
  'use strict';
  var VER = 1;
  var KEY = 'ae_consent';
  var MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000; // 12か月
  var CLARITY_ID = 'x9e7w60u34';
  var PIXEL_ID = '1350679777120300';
  var COOKIES = ['_fbp', '_fbc', '_clck', '_clsk'];
  var loaded = false;

  function isInternal() {
    if (window.__AE_INTERNAL) return true;
    try { return localStorage.getItem('ae_internal') === '1'; } catch (e) { return false; }
  }
  function isPreview() { return /\.vercel\.app$/.test(location.hostname); }

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var v = JSON.parse(raw);
      if (!v || typeof v.consent !== 'boolean' || v.ver !== VER || !v.at) return null;
      if (Date.now() - v.at > MAX_AGE_MS) return null; // 期限切れ＝聞き直し（同意するまで読み込まない）
      return v;
    } catch (e) { return null; }
  }
  function save(consent) {
    try { localStorage.setItem(KEY, JSON.stringify({ consent: consent, ver: VER, at: Date.now() })); } catch (e) {}
  }

  function deleteCookies() {
    var host = location.hostname;
    var domains = ['', host, '.' + host];
    // agentyell.jp のサブドメインでも親ドメイン側を消す
    var parts = host.split('.');
    if (parts.length > 2) domains.push('.' + parts.slice(-2).join('.'));
    COOKIES.forEach(function (name) {
      domains.forEach(function (d) {
        document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '') + '; SameSite=Lax';
      });
    });
  }

  function loadTrackers() {
    if (loaded || isInternal() || isPreview()) return;
    loaded = true;
    // Microsoft Clarity
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY_ID);
    // Meta Pixel
    window.__META_PIXEL_ID__ = PIXEL_ID;
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
    // 同意後に読み込んだ場合、track.js の Clarityタグ付けをこのページ分だけ追いつかせる
    try { document.dispatchEvent(new CustomEvent('ae-consent-granted')); } catch (e) {}
  }

  /* ---------- バナー ---------- */
  var banner = null;
  var returnFocus = null; // フッターから開き直したときだけ、閉じたら元のリンクへ戻す
  function closeBanner() {
    if (!banner) return;
    banner.remove(); banner = null;
    document.documentElement.style.removeProperty('--ae-consent-h');
    if (returnFocus && returnFocus.focus) returnFocus.focus();
    returnFocus = null;
  }
  function choose(consent) {
    save(consent);
    closeBanner();
    if (consent) loadTrackers();
    else deleteCookies(); // 撤回・不同意：識別子Cookieを削除（読み込み済みページは次回表示から停止）
  }
  function showBanner(fromEl) {
    if (banner || isInternal()) return;
    returnFocus = fromEl || null;
    banner = document.createElement('div');
    banner.id = 'ae-consent-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', '広告の計測への同意のお願い');
    banner.setAttribute('aria-describedby', 'ae-consent-text');
    banner.tabIndex = -1;
    // 見た目だけ圧縮（2026-12-26、2027-01-01再圧縮: 広告着地でSTEP1と次へボタンが隠れた）。文言・同意ロジックは不変。
    // ボタンは44px（タップ下限）維持。本文13pxのまま余白だけ詰め、高さをCSS変数で公開して
    // 体験査定の「つぎへ」固定バーがバナーの上に乗れるようにする。
    banner.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#fff;color:#222;' +
      'border-top:2px solid #2b6cb0;box-shadow:0 -4px 20px rgba(0,0,0,.18);' +
      'padding:7px 10px calc(7px + env(safe-area-inset-bottom));' +
      'font-size:13px;line-height:1.4;box-sizing:border-box';
    banner.innerHTML =
      '<div style="max-width:760px;margin:0 auto">' +
      '<p id="ae-consent-text" style="margin:0 0 5px">サイトの使いやすさの改善と広告の効果測定のため、閲覧したページや操作の情報を、' +
      'Microsoft（Clarity）とMeta（Facebook・Instagramの運営会社）へ送ってもよろしいですか。送信先は米国です。' +
      'お名前・住所・電話番号などは送りません。同意しなくても、査定や相談などすべての機能をご利用いただけます。' +
      '詳しくは<a href="/privacy/#s7" style="color:#2b6cb0;text-decoration:underline">プライバシーポリシー</a>をご覧ください。</p>' +
      '<div style="display:flex;gap:8px">' +
      '<button type="button" id="ae-consent-yes" style="flex:1;min-height:44px;font-size:15px;font-weight:700;' +
      'border-radius:10px;border:2px solid #2b6cb0;background:#2b6cb0;color:#fff;cursor:pointer">同意する</button>' +
      '<button type="button" id="ae-consent-no" style="flex:1;min-height:44px;font-size:15px;font-weight:700;' +
      'border-radius:10px;border:2px solid #2b6cb0;background:#fff;color:#2b6cb0;cursor:pointer">同意しない</button>' +
      '</div></div>';
    document.body.appendChild(banner);
    var syncH = function () {
      if (banner) document.documentElement.style.setProperty('--ae-consent-h', banner.offsetHeight + 'px');
    };
    syncH();
    if (window.ResizeObserver) new ResizeObserver(syncH).observe(banner);
    window.addEventListener('resize', syncH);
    document.getElementById('ae-consent-yes').addEventListener('click', function () { choose(true); });
    document.getElementById('ae-consent-no').addEventListener('click', function () { choose(false); });
    // 初回表示ではフォーカスを奪わない。フッターから開き直したときだけバナーへ移す
    if (returnFocus) banner.focus();
  }

  /* ---------- フッター「広告の計測の設定」リンク ---------- */
  function addFooterLink() {
    if (document.getElementById('ae-consent-setting')) return;
    var wrap = document.createElement('p');
    wrap.style.cssText = 'text-align:center;margin:10px 0;font-size:14px';
    var a = document.createElement('a');
    a.id = 'ae-consent-setting';
    a.href = '#';
    a.textContent = '広告の計測の設定';
    a.style.cssText = 'color:inherit;text-decoration:underline;opacity:.85';
    a.addEventListener('click', function (e) { e.preventDefault(); showBanner(a); });
    wrap.appendChild(a);
    var footer = document.querySelector('footer');
    if (footer) footer.appendChild(wrap);
    else document.body.appendChild(wrap);
  }

  // 同意済みなら即時読み込み（head配置でも遅らせない）。バナーとフッターリンクはDOM完成後。
  var state = isInternal() ? null : read();
  if (!isInternal()) {
    if (state && state.consent) loadTrackers();
    else deleteCookies(); // 未同意・不同意・期限切れ：過去の識別子Cookieを残さない
  }
  function initDom() {
    if (isInternal()) return; // 内部除外端末は計測もバナーも出さない
    if (!state) showBanner(); // 未回答（初回・期限切れ・版変更）のときだけ聞く
    addFooterLink();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDom);
  else initDom();
})();
