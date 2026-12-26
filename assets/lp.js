function kanjiDigits(s){var m={'〇':'0','零':'0','一':'1','二':'2','三':'3','四':'4','五':'5','六':'6','七':'7','八':'8','九':'9'};return String(s).replace(/[〇零一二三四五六七八九]/g,function(ch){return m[ch]})}/*電話・郵便番号の漢数字ゆれ（「〇九〇…」「六六六-〇〇一七」等）を1桁ずつ数字へ*/
function kanjiNum(s){var d='〇一二三四五六七八九',u={'十':10,'百':100,'千':1000,'万':10000};function kv(m){var n=0,c=0;for(var i=0;i<m.length;i++){var ch=m[i];if(u[ch]){n+=(c||1)*u[ch];c=0}else c=d.indexOf(ch)}return n+c}return String(s).replace(/(\d)([千百十])/g,function(m,a,b){return d[+a]+b}).replace(/(\d+(?:\.\d+)?)万(\d{1,4}(?![\d千百十])|[〇一二三四五六七八九十百千]+)?/g,function(m,a,b){return String(parseFloat(a)*10000+(b?(/^\d+$/.test(b)?parseInt(b,10):kv(b)):0))}).replace(/[〇一二三四五六七八九十百千万]+(\d{1,4}(?!\d))?/g,function(m,b){return String(kv(b?m.slice(0,m.length-b.length):m)+(b?parseInt(b,10):0))})}/*万表記ゆれ（「1万平米」「一万二千」等）・漢数字ゆれを数字へ*/
/* 集客用LP（/lp/<slug>/）のクライアント処理 — scripts/build-lp.js とセット
 *  0. 動的LPパラメータ ?area=<11エリアのスラッグ>&creative=001（2026-12-12）
 *     area は許可リスト外を無視し、見出し上に「○○市の方へ」を textContent で差し込み、
 *     地区相場・取引事例ウィジェットの市を初期選択する。creative は3桁数字のみ計測用に保持。
 *     パラメータなし／不正値では表示・挙動とも従来と完全一致。canonical/noindex は不変。
 *  1. GA4 lp_cta（lp / position / kind）… data-lp-cta を持つ要素のクリックで送る
 *     ※ phone_tap / mail_tap は assets/track.js、assess_complete はフォーム側、callback_submit は下の折り返し送信で発火
 *  2. 折り返し依頼（電話番号だけ）… トップページと同じ GAS 受け口（type:'callback'）
 *  3. 地区相場ウィジェット … /assets/data/district/<市>.json を、選ばれた市の分だけ読む
 *  4. 地域の取引事例の市切り替え … ページに焼き込んだ JSON から描画
 */
(function () {
  'use strict';
  var LP = (document.body && document.body.getAttribute('data-lp')) || '';
  var GAS_URL = 'https://script.google.com/macros/s/AKfycbznHcSClJjF6sqtZpcuzamX5Az1TSvjYMVKP4UPSVOqK7FEQK6VFmyNT2Z_EHiW8JG0/exec';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var yen = function (n) { return Math.round(n).toLocaleString('ja-JP'); };
  var man = function (y) { return Math.round(y / 10000).toLocaleString('ja-JP') + '万円'; };

  // ---------- 0. 診断（エールくん）からの流入 ?from=shindan1〜4 ----------
  // GA4 diag_lp_view で診断→LP到達を計測し、LINEリンクには診断で選んだ
  // 課題をメッセージ下書きとして引き継ぐ（送信は本人が押す。自動送信なし）
  var SHINDAN = {
    shindan1: '親が亡くなって、実家が残った',
    shindan2: '空き家になって、管理が大変',
    shindan3: '売れるか分からない家がある',
    shindan4: '売ったら税金が心配'
  };
  var FROM = '';
  try { FROM = new URLSearchParams(location.search).get('from') || ''; } catch (e) {}
  if (SHINDAN[FROM]) {
    var dq2 = '', dq3 = '', dcode = '';
    try { var dsp = new URLSearchParams(location.search); dq2 = dsp.get('q2') || ''; dq3 = dsp.get('q3') || ''; dcode = (dsp.get('ds') || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 12); } catch (e) {}
    if (typeof gtag === 'function') gtag('event', 'diag_lp_view', { lp: LP, from: FROM, diag_q2: dq2, diag_q3: dq3, diag_code: dcode, page: location.pathname });
    if (typeof window.clarity === 'function') { window.clarity('event', 'diag-lp-view'); window.clarity('set', 'diag_from', FROM); }
    var lineText = '診断で「' + SHINDAN[FROM] + '」を選びました' + (dcode ? '（診断コード：' + dcode + '）' : '') + '。相談したいです。';
    var lineHref = 'https://line.me/R/oaMessage/@181zlaqz/?' + encodeURIComponent(lineText);
    Array.prototype.forEach.call(document.querySelectorAll('a[href*="liff.line.me"],a[href*="lin.ee"]'), function (a) {
      a.setAttribute('href', lineHref);
    });
    var main = document.querySelector('main');
    if (main) {
      var banner = document.createElement('p');
      banner.className = 'lp-diag-banner';
      banner.textContent = '診断で「' + SHINDAN[FROM] + '」を選んだ方へ。そのまま読み進めてください。LINEで相談するときは、選んだ内容が引き継がれます。';
      banner.style.cssText = 'margin:0;padding:12px 5%;background:#fff7e6;color:#5b4a1f;font-size:14px;line-height:1.7;text-align:center';
      main.insertBefore(banner, main.firstChild);
    }
  }

  // ---------- 0b. 動的LPパラメータ ?area=&creative= ----------
  var LP_AREAS = { kawanishi: '川西市', inagawa: '猪名川町', takarazuka: '宝塚市', itami: '伊丹市',
    amagasaki: '尼崎市', kobe: '神戸市', osaka: '大阪市', nishinomiya: '西宮市',
    neyagawa: '寝屋川市', kyoto: '京都市', ikeda: '池田市' };
  var AREA = '', CREATIVE = '';
  try {
    var vsp = new URLSearchParams(location.search);
    var va = vsp.get('area') || '';
    // 市特化LP（/lp/kawanishi/）では他市の差し込みをしない（本文と食い違うため）
    if (Object.prototype.hasOwnProperty.call(LP_AREAS, va) && !(LP_AREAS[LP] && va !== LP)) AREA = va;
    var vc = vsp.get('creative') || '';
    if (/^[0-9]{3}$/.test(vc)) CREATIVE = vc;
  } catch (e) {}
  if (AREA || CREATIVE) {
    if (typeof gtag === 'function') gtag('event', 'lp_variant', { lp: LP, area: AREA, creative: CREATIVE, page: location.pathname });
    if (typeof window.clarity === 'function') { window.clarity('set', 'lp_area', AREA); window.clarity('set', 'lp_creative', CREATIVE); }
    // 査定フォームへ引き継ぐ（計測の紐付け用。表示は変えない）
    Array.prototype.forEach.call(document.querySelectorAll('a[href^="/form/"]'), function (a) {
      try {
        var u = new URL(a.getAttribute('href'), location.origin);
        if (AREA && !u.searchParams.get('area')) u.searchParams.set('area', AREA);
        if (CREATIVE && !u.searchParams.get('creative')) u.searchParams.set('creative', CREATIVE);
        a.setAttribute('href', u.pathname + u.search);
      } catch (e) {}
    });
  }
  if (AREA && LP.indexOf('buy-japan') !== 0) {
    var h1 = document.querySelector('.lp-h1');
    if (h1 && h1.parentNode) {
      var areaLine = document.createElement('p');
      areaLine.className = 'lp-area-line';
      areaLine.textContent = LP_AREAS[AREA] + 'の方へ';
      h1.parentNode.insertBefore(areaLine, h1);
    }
    // 地区相場ウィジェットの市を初期選択（下の初期化がこの値を読む）
    Array.prototype.forEach.call(document.querySelectorAll('.lp-dist-city'), function (sel) {
      if (sel.tagName === 'SELECT' && sel.querySelector('option[value="' + AREA + '"]')) sel.value = AREA;
    });
  }

  // ---------- 1. lp_cta ----------
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-lp-cta]') : null;
    if (!el) return;
    var params = { lp: LP, position: el.getAttribute('data-lp-cta'), kind: el.getAttribute('data-kind') };
    if (SHINDAN[FROM]) params.from = FROM;
    if (AREA) params.area = AREA;
    if (CREATIVE) params.creative = CREATIVE;
    if (typeof gtag === 'function') gtag('event', 'lp_cta', params);
    if (typeof window.clarity === 'function') window.clarity('event', 'lp_cta_' + params.kind + '_' + params.position);
  }, true);

  // ---------- 2. 折り返し依頼 ----------
  var loaded = Date.now();
  Array.prototype.forEach.call(document.querySelectorAll('form[data-lp-cb]'), function (form) {
    var box = form.closest('.lp-cb');
    var sending = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault(); if(sending)return;
      var telEl = form.querySelector('input[type="tel"]');
      var hp = form.querySelector('.lp-hp input');
      var tel = kanjiDigits((telEl.value || '').normalize('NFKC')).replace(/[^0-9]/g, '').replace(/^81(?=\d{9,10}$)/,'0');
      if (!/^0\d{9,10}$/.test(tel)) { telEl.focus(); telEl.setCustomValidity('電話番号を正しく入力してください。'); telEl.reportValidity(); telEl.setCustomValidity(''); return; }
      sending=true; var btn = form.querySelector('button');
      btn.disabled = true; btn.textContent = '送信中...';
      var controller = ('AbortController' in window) ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, 15000) : null;
      fetch(GAS_URL, { method: 'POST', mode: 'no-cors', signal: controller ? controller.signal : undefined, headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ type: 'callback', phone: tel, page: 'lp-' + LP, website: hp ? hp.value : '', elapsed: Date.now() - loaded }) })
        .then(function () {
          clearTimeout(timer);
          form.style.display = 'none';
          var done = box && box.querySelector('.lp-cb-done'); if (done) { done.setAttribute('role', 'status'); done.hidden = false; done.setAttribute('tabindex', '-1'); done.focus({ preventScroll: true }); }
          if (typeof gtag === 'function') gtag('event', 'callback_submit', { page: location.pathname });
          if (typeof fbq === 'function') fbq('track', 'Lead', { content_name: 'callback', content_category: 'lp-' + LP });
        })
        .catch(function () {
          clearTimeout(timer); sending=false;
          btn.disabled = false; btn.textContent = '折り返しを依頼する';
          var note = box && box.querySelector('.lp-cb-note');
          if (note) { note.setAttribute('role', 'alert'); note.textContent = '送信できませんでした。お手数ですが、お電話（072-702-8043）でご連絡ください。'; }
        });
    });
  });

  // ---------- 3. 地区相場 ----------
  var cache = {};
  function loadCity(slug) {
    if (cache[slug]) return cache[slug];
    var controller = ('AbortController' in window) ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 10000) : null;
    cache[slug] = fetch('/assets/data/district/' + encodeURIComponent(slug) + '.json', controller ? { signal: controller.signal } : undefined).then(function (r) {
      clearTimeout(timer);
      if (!r.ok) throw new Error('HTTP ' + r.status); return r.json();
    }).catch(function (err) { clearTimeout(timer); delete cache[slug]; throw err; }); // 失敗をキャッシュせず、選び直せば再取得できる
    return cache[slug];
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-lp-dist]'), function (root) {
    var citySel = root.querySelector('.lp-dist-city');
    var nameSel = root.querySelector('.lp-dist-name');
    var areaIn = root.querySelector('.lp-dist-area');
    var card = root.querySelector('.lp-dist-card');
    var stat = root.querySelector('.lp-dist-static');
    var go = root.querySelector('.lp-dist-go a');
    var current = null;
    function fillNames(slug) {
      nameSel.innerHTML = '<option value="">読み込み中…</option>';
      loadCity(slug).then(function (c) {
        current = c;
        var opts = c.districts.slice().sort(function (a, b) { return a.name.localeCompare(b.name, 'ja'); })
          .map(function (d) { return '<option value="' + esc(d.name) + '">' + esc(d.name) + '（' + d.n + '件）</option>'; });
        nameSel.innerHTML = '<option value="">地区を選んでください（' + c.districts.length + '地区）</option>' + opts.join('');
      }).catch(function () {
        nameSel.innerHTML = '<option value="">地区データを読み込めませんでした</option>';
      });
    }
    function show() {
      if (!current) return;
      var d = null;
      for (var i = 0; i < current.districts.length; i++) if (current.districts[i].name === nameSel.value) d = current.districts[i];
      if (!d) { card.hidden = true; if (stat) stat.hidden = false; return; }
      if (stat) stat.hidden = true;
      card.hidden = false;
      card.querySelector('.lp-dist-title').textContent = current.city + ' ' + d.name;
      card.querySelector('.v-median').textContent = yen(d.median) + '円/㎡';
      card.querySelector('.v-tsubo').textContent = yen(d.tsubo) + '円/坪';
      card.querySelector('.v-range').textContent = yen(d.q25) + '〜' + yen(d.q75) + '円/㎡';
      card.querySelector('.v-n').textContent = d.n + '件';
      card.querySelector('.lp-dist-warn').hidden = d.n >= 5;
      var est = card.querySelector('.lp-dist-est');
      var rawArea = areaIn ? kanjiNum(String(areaIn.value).normalize('NFKC')) : ''; var area = areaIn ? parseFloat(rawArea.replace(/[,、\s]|約|平方メートル|平米|m2|築|年|歳/g,'')) * (/坪/.test(rawArea) ? 3.306 : 1) : NaN; /*坪表記は選択単位より優先し㎡へ換算*/
      var href = '/form/?district=' + encodeURIComponent(d.name);
      if (area > 0) {
        est.hidden = false;
        est.innerHTML = '土地' + esc(area) + '㎡の場合、地区の中央値で計算すると <b>約' + man(d.median * area) + '</b>。中央の約半数は ' +
          man(d.q25 * area) + '〜' + man(d.q75 * area) + ' の幅に入ります（土地の参考価格。建物の状態・道路・形などで実際の価格は変わります）。';
        href += '&area=' + encodeURIComponent(area) + '&estimate=' + Math.round(d.median * area);
      } else { est.hidden = true; }
      if (go) go.setAttribute('href', href);
    }
    var slug = citySel ? citySel.value : root.getAttribute('data-city');
    fillNames(slug);
    if (citySel && citySel.tagName === 'SELECT') citySel.addEventListener('change', function () { card.hidden = true; if (stat) stat.hidden = true; current = null; fillNames(citySel.value); });
    nameSel.addEventListener('change', function () {
      show();
      if (nameSel.value && typeof gtag === 'function') gtag('event', 'lp_district_select', { lp: LP });
    });
    if (areaIn) areaIn.addEventListener('input', show);
  });

  // ---------- 5. 数字のカウントアップ＋スクロールでふわり ----------
  // HTMLには最終値が書いてあるので、JSが動かなくても数字は読める（装飾は上乗せだけ）
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-countup'));
    if (!isFinite(target) || reduceMotion) return;
    var dur = 1100, t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var v = Math.round(target * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString('ja-JP');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var revealTargets = [];
  if (!reduceMotion) {
    Array.prototype.forEach.call(document.querySelectorAll('.lp-sec > .lp-in'), function (box) {
      Array.prototype.forEach.call(box.children, function (el, i) {
        if (el.classList.contains('lp-fig-hero')) return;
        el.classList.add('lp-rv');
        el.style.transitionDelay = (i % 4) * 60 + 'ms';
        revealTargets.push(el);
      });
    });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('on');
        io.unobserve(en.target);
      });
    }, { threshold: 0.1 });
    revealTargets.forEach(function (el) { io.observe(el); });
    var ioNum = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        countUp(en.target);
        ioNum.unobserve(en.target);
      });
    }, { threshold: 0.4 });
    Array.prototype.forEach.call(document.querySelectorAll('[data-countup]'), function (el) { ioNum.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('on'); });
  }

  // ---------- 6. YESアンケート（/lp/norikae/ の原因チェック。回答はページ内だけで完結し、送信しない） ----------
  Array.prototype.forEach.call(document.querySelectorAll('[data-lp-quiz]'), function (root) {
    var items = Array.prototype.slice.call(root.querySelectorAll('[data-quiz-item]'));
    var countEl = root.querySelector('[data-quiz-count]');
    var msgEl = root.querySelector('[data-quiz-msg]');
    var fired = false;
    var MSG_YES = '個、当てはまりました。当てはまる項目がある場合、売れない原因は家そのものではなく、価格設定や売り方の側にある可能性があります。原因の診断は無料です。うちに相談してみたら？';
    var MSG_ZERO = '当てはまる項目はありませんでした。今の販売が順調に進んでいるサインかもしれません。それでも、売出価格と地区相場の位置関係だけは、この下のデータで答え合わせできます。';
    function update() {
      var yes = 0, answered = 0;
      items.forEach(function (it) {
        if (it.getAttribute('data-answered')) answered++;
        if (it.getAttribute('data-answered') === 'yes') yes++;
      });
      if (countEl) countEl.textContent = answered ? '（回答 ' + answered + ' / ' + items.length + ' 項目・「はい」は ' + yes + ' 個です）' : '';
      if (msgEl && answered === items.length) {
        msgEl.textContent = yes ? yes + MSG_YES : MSG_ZERO;
        if (!fired) {
          fired = true;
          if (typeof gtag === 'function') gtag('event', 'lp_quiz_complete', { lp: LP, yes_count: yes });
          if (typeof window.clarity === 'function') window.clarity('event', 'lp_quiz_complete');
        }
      }
    }
    items.forEach(function (item) {
      var note = item.querySelector('.lp-quiz-note');
      Array.prototype.forEach.call(item.querySelectorAll('[data-quiz-a]'), function (btn) {
        btn.addEventListener('click', function () {
          item.setAttribute('data-answered', btn.getAttribute('data-quiz-a'));
          item.classList.add('is-answered');
          Array.prototype.forEach.call(item.querySelectorAll('[data-quiz-a]'), function (b) {
            var on = b === btn;
            b.classList.toggle('is-sel', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          if (note) note.hidden = false;
          update();
        });
      });
    });
  });

  // ---------- 7. 当てはまる？チェック（/lp/sozoku/。押した反応をその場で返す。回答はページ内だけで完結し、送信しない） ----------
  Array.prototype.forEach.call(document.querySelectorAll('.lp2-checks'), function (list) {
    var boxes = Array.prototype.slice.call(list.querySelectorAll('.lp2-check-in'));
    var sec = list.closest ? list.closest('section') : null;
    var hint = sec ? sec.querySelector('.lp2-check-hint') : null;
    if (!boxes.length || !hint) return;
    hint.setAttribute('aria-live', 'polite');
    var fired = false;
    function update() {
      var n = boxes.filter(function (b) { return b.checked; }).length;
      hint.textContent = n
        ? n + '個当てはまりました。1つでも当てはまれば、そのままで相談OKです。この下の相談ボタンからどうぞ。'
        : '当てはまるものにチェックしてみてください。';
      if (n && !fired) {
        fired = true;
        if (typeof gtag === 'function') gtag('event', 'lp_check', { lp: LP, check_count: n });
        if (typeof window.clarity === 'function') window.clarity('event', 'lp_check');
      }
    }
    boxes.forEach(function (b) { b.addEventListener('change', update); });
  });

  // ---------- 4. 地域の取引事例（初期表示は焼き込み済み。市切替時だけ外部JSONを遅延取得） ----------
  Array.prototype.forEach.call(document.querySelectorAll('[data-lp-ac]'), function (root) {
    var sel = root.querySelector('.lp-ac-city');
    if (!sel) return;
    var tbody = root.querySelector('tbody');
    var data = null, loading = null, shown = sel.value;
    function render() {
      var c = data && data[sel.value]; if (!c) return;
      tbody.innerHTML = c.items.map(function (x) {
        return '<tr><td>' + esc(x.district) + '</td><td class="num">' + Number(x.priceMan).toLocaleString('ja-JP') + '万円</td><td class="num">' +
          (x.area ? Number(x.area).toLocaleString('ja-JP') + '㎡' : '—') + '</td><td>' + (x.builtYear ? x.builtYear + '年' : '—') + (x.structure ? '・' + esc(x.structure) : '') +
          '</td><td>' + esc((x.tags || []).join('・')) + '</td><td>' + esc(x.period || '') + '</td></tr>';
      }).join('');
      shown = sel.value;
    }
    function ensure() {
      if (data) return Promise.resolve();
      if (!loading) {
        var controller = ('AbortController' in window) ? new AbortController() : null;
        var timer = controller ? setTimeout(function () { controller.abort(); }, 10000) : null;
        loading = fetch('/assets/data/lp-area-cases.json?v=20261226a', controller ? { signal: controller.signal } : undefined)
          .then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error(r.status); return r.json(); })
          .then(function (d) { data = d; })
          .catch(function () { clearTimeout(timer); loading = null; sel.value = shown; });
      }
      return loading;
    }
    sel.addEventListener('focus', ensure);
    sel.addEventListener('change', function () { ensure().then(render); });
    // ?area= 指定時は取引事例の市も初期選択する（許可リスト済みの AREA のみ）
    if (AREA && sel.querySelector('option[value="' + AREA + '"]') && sel.value !== AREA) {
      sel.value = AREA;
      ensure().then(render);
    }
  });
})();
