/* エールくん診断シート：入口ボタン＋ボトムシート（3問診断）
 * - 勝手に出てくるポップアップにはしない。ボタンから開く形のみ
 * - シートは画面7割まで（diag.css）。✕・外側タップ・Escで閉じる
 * - Know（知りたい）/ Do（話したい）で着地を分ける
 * - 海外向けLP（/lp/buy-japan/）では出さない */
(function () {
  'use strict';
  if (location.pathname.indexOf('/lp/buy-japan/') === 0) return;
  if (document.querySelector('.diag-entry')) return;

  var ICON = '/assets/img/ailekun.webp';
  var LINE_URL = 'https://lin.ee/lTGIkc2';
  /* エールくん自由入力チャット公開スイッチ（2026-12-11 準備・未公開）
   * 公開手順: (1)本番GASにEeruChat.js反映＋スクリプトプロパティ
   *   GEMINI_API_KEY / EERU_CHAT_ENABLED=1 設定 (2)CHAT_ENDPOINTに本番GAS URL
   *   (3)CHAT_ENABLED=true (4)プライバシーポリシー反映＋リーガルチェック完了後 */
  var CHAT_ENABLED = false;
  var CHAT_ENDPOINT = '';

  function track(name) {
    if (typeof gtag === 'function') gtag('event', 'diag', { diag_step: name, page: location.pathname });
    if (typeof window.clarity === 'function') window.clarity('event', name.indexOf('diag-') === 0 ? name : 'diag-' + name);
  }
  function clarityTag(key, value) {
    if (typeof window.clarity === 'function') window.clarity('set', key, value);
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  /* ---------- 入口ボタン ---------- */
  var entry = el('div', 'diag-entry');
  var entryBtn = el('button');
  entryBtn.type = 'button';
  entryBtn.setAttribute('data-track', 'diag-open');
  var entryImg = el('img'); entryImg.src = ICON; entryImg.alt = ''; entryImg.loading = 'lazy';
  var entryTx = el('span', '', '見るページがわからない方はこちら');
  entryTx.appendChild(el('small', '', 'エールくんが3つ質問して、ぴったりのページを案内するよ'));
  entryBtn.appendChild(entryImg); entryBtn.appendChild(entryTx);
  entry.appendChild(entryBtn);

  var needs = document.getElementById('needs');
  var main = document.querySelector('main');
  if (needs && needs.parentNode) needs.parentNode.insertBefore(entry, needs);
  else if (main) main.appendChild(entry);
  else return;

  /* ---------- シート ---------- */
  var overlay = el('div', 'diag-overlay');
  var sheet = el('div', 'diag-sheet');
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', 'エールくんに聞いてみる');
  var head = el('div', 'diag-sheet-head');
  head.appendChild(el('div', 'diag-grab'));
  var titleRow = el('div', 'diag-sheet-title');
  titleRow.appendChild(el('span', '', 'エールくんに聞いてみる'));
  var closeBtn = el('button', 'diag-close', '✕');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', '閉じる');
  closeBtn.setAttribute('data-track', 'diag-close');
  titleRow.appendChild(closeBtn);
  head.appendChild(titleRow);
  var body = el('div', 'diag-body');
  sheet.appendChild(head); sheet.appendChild(body);
  document.body.appendChild(overlay);
  document.body.appendChild(sheet);

  var started = false;
  var answers = {};
  var lastFocus = null;

  function open() {
    lastFocus = document.activeElement;
    overlay.classList.add('open');
    sheet.classList.add('open');
    document.body.style.overflow = 'hidden';
    track('open');
    if (!started) { started = true; q1(); }
    closeBtn.focus();
  }
  function close() {
    if (sheet.classList.contains('open')) {
      track('close-' + (answers.q3 ? 'result' : answers.q2 ? 'q3' : answers.q1 ? 'q2' : 'q1'));
    }
    overlay.classList.remove('open');
    sheet.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  entryBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sheet.classList.contains('open')) close();
  });

  function scrollDown() { body.scrollTop = body.scrollHeight; }
  function bubble(text, me) {
    var row = el('div', 'diag-row' + (me ? ' me' : ''));
    if (!me) {
      var img = el('img', 'diag-avatar');
      img.src = ICON; img.alt = 'エールくん';
      row.appendChild(img);
    }
    row.appendChild(el('div', 'diag-bubble', text));
    body.appendChild(row);
    scrollDown();
  }
  function choices(list) {
    var wrap = el('div', 'diag-opts');
    list.forEach(function (c) {
      var b = el('button', '', c.label);
      b.type = 'button';
      b.setAttribute('data-track', c.track);
      b.addEventListener('click', function () {
        track(c.track);
        bubble(c.label, true);
        wrap.remove();
        setTimeout(c.next, 350);
      });
      wrap.appendChild(b);
    });
    body.appendChild(wrap);
    scrollDown();
  }
  function restartBtn() {
    var b = el('button', 'diag-restart', '最初から話す');
    b.type = 'button';
    b.setAttribute('data-track', 'diag-restart');
    b.addEventListener('click', function () {
      track('restart');
      body.innerHTML = '';
      answers = {};
      q1();
    });
    body.appendChild(b);
    scrollDown();
  }
  function result(title, desc, ctaLabel, ctaHref, ctaTrack, ctaCls, subLabel, subHref, subTrack, nextText, closing) {
    var card = el('div', 'diag-result');
    card.appendChild(el('h3', '', title));
    card.appendChild(el('p', '', desc));
    var a = el('a', 'diag-cta' + (ctaCls ? ' ' + ctaCls : ''), ctaLabel);
    a.href = ctaHref;
    a.setAttribute('data-track', ctaTrack);
    if (ctaHref.indexOf('http') === 0) { a.target = '_blank'; a.rel = 'noopener'; }
    a.addEventListener('click', function () { track(ctaTrack); });
    card.appendChild(a);
    if (subLabel) {
      var s = el('a', 'diag-sub', subLabel);
      s.href = subHref;
      s.setAttribute('data-track', subTrack);
      s.addEventListener('click', function () { track(subTrack); });
      card.appendChild(s);
    }
    if (nextText) {
      var nx = el('p', 'diag-next');
      nx.appendChild(el('strong', '', '次はこれ'));
      nx.appendChild(document.createTextNode(nextText));
      card.appendChild(nx);
    }
    body.appendChild(card);
    if (closing) bubble(closing);
    restartBtn();
  }

  var Q2_FLAVOR = {
    empty: '空き家のまま置いておくのも、心配だよね。',
    lived: '家族が住んでると、タイミングも大事だよね。',
    far: '遠くて見に行けないと、心配だよね。'
  };
  /* 診断→課題別LP接続（2026-12-12）：?from=shindan1〜4 で流入を計測し、
   * LP側（assets/lp.js）がLINEリンクに診断の文脈を引き継ぐ */
  var LEARN = {
    sozoku: { href: '/lp/sozoku/?from=shindan1', from: 'shindan1', title: '相続した実家を売るなら', desc: '期限や手順、遠方でも進める方法を\nまとめてあるよ。' },
    akiya: { href: '/lp/zeikin/?from=shindan2', from: 'shindan2', title: '空き家を持ち続けるコスト', desc: '税金や管理のこと、売り方の考え方を\nまとめてあるよ。' },
    urenai: { href: '/lp/urenai/?from=shindan3', from: 'shindan3', title: '売れるか分からない家', desc: '断られた家でも進められた例と\n考え方をまとめてあるよ。' },
    zeikin: { href: '/lp/baikyaku-zeikin/?from=shindan4', from: 'shindan4', title: '売ったときの税金のこと', desc: '税金がかかる仕組みと特例の概要を\nまとめてあるよ。' }
  };
  var Q1_LABEL = {
    sozoku: '親が亡くなって、実家が残った',
    akiya: '空き家になって、管理が大変',
    urenai: '売れるか分からない家がある',
    zeikin: '売ったら税金が心配'
  };
  /* LINE文脈引き継ぎ：公式アカウントへのメッセージ入力欄に診断内容を下書きする
   * （送信は本人が押す。自動送信はしない） */
  function lineContextUrl() {
    var label = Q1_LABEL[answers.q1];
    if (!label) return LINE_URL;
    var text = '診断で「' + label + '」を選びました。相談したいです。';
    return 'https://line.me/R/oaMessage/@181zlaqz/?' + encodeURIComponent(text);
  }

  function q1() {
    bubble('エールくんだよ、今日は何話す？\nいま困ってること、近いものを選んでね。');
    var opts = [
      { label: '親が亡くなって、実家が残った', track: 'diag-q1-sozoku', next: function () { answers.q1 = 'sozoku'; clarityTag('diag_q1', 'sozoku'); q2(); } },
      { label: '空き家になって、管理が大変', track: 'diag-q1-akiya', next: function () { answers.q1 = 'akiya'; clarityTag('diag_q1', 'akiya'); q2(); } },
      { label: '売れるか分からない家がある', track: 'diag-q1-urenai', next: function () { answers.q1 = 'urenai'; clarityTag('diag_q1', 'urenai'); q2(); } },
      { label: '売ったら税金が心配', track: 'diag-q1-zeikin', next: function () { answers.q1 = 'zeikin'; clarityTag('diag_q1', 'zeikin'); q2(); } }
    ];
    if (CHAT_ENABLED && CHAT_ENDPOINT) {
      opts.push({ label: 'ただ話したい（エールくんと雑談）', track: 'diag-q1-chat', next: function () { answers.q1 = 'chat'; clarityTag('diag_q1', 'chat'); startChat(); } });
    }
    choices(opts);
  }
  function q2() {
    bubble('そっか、教えてくれてありがとう。\nその家、いまはどんな状態？');
    choices([
      { label: '誰も住んでいない', track: 'diag-q2-empty', next: function () { answers.q2 = 'empty'; clarityTag('diag_q2', 'empty'); q3(); } },
      { label: '家族が住んでいる', track: 'diag-q2-lived', next: function () { answers.q2 = 'lived'; clarityTag('diag_q2', 'lived'); q3(); } },
      { label: '遠くて、見に行けない', track: 'diag-q2-far', next: function () { answers.q2 = 'far'; clarityTag('diag_q2', 'far'); q3(); } }
    ]);
  }
  function q3() {
    bubble('ありがとう。\nいま一番知りたいのは、どっち？');
    choices([
      { label: 'まず、いくらくらいか知りたい', track: 'diag-q3-price', next: function () { answers.q3 = 'price'; clarityTag('diag_q3', 'price'); landing('price'); } },
      { label: '人に話を聞いてほしい', track: 'diag-q3-talk', next: function () { answers.q3 = 'talk'; clarityTag('diag_q3', 'talk'); landing('talk'); } },
      { label: '税金や手順を、先に知りたい', track: 'diag-q3-learn', next: function () { answers.q3 = 'learn'; clarityTag('diag_q3', 'learn'); landing('learn'); } }
    ]);
  }

  /* ---------- 自由入力チャット（CHAT_ENABLED時のみ到達） ---------- */
  var chatHistory = [];
  var chatSession = 'd' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  function startChat() {
    track('chat-open');
    bubble('いいよ、話そう！\n相場の見方や売却の手順、空き家の管理のこと、雑談でも大歓迎だよ。');
    var note = el('p', 'diag-chat-note');
    note.appendChild(document.createTextNode('本チャットは、AIマスコット「エールくん」が回答する自動応答です。代表本人や有資格者による回答ではありません。お名前・ご住所・電話番号・マイナンバーなどの個人情報は入力しないでください。入力内容は回答生成のためGoogleのAIサービスに送信されます。会話内容は、品質改善と不適切な回答の確認のため記録され、6か月程度で削除されます。詳しくは'));
    var pp = el('a', '', 'プライバシーポリシー');
    pp.href = '/privacy/'; pp.target = '_blank'; pp.rel = 'noopener';
    note.appendChild(pp);
    note.appendChild(document.createTextNode('をご確認ください。'));
    body.appendChild(note);
    var row = el('div', 'diag-chat-row');
    var input = el('textarea', 'diag-chat-input');
    input.maxLength = 500;
    input.rows = 2;
    input.placeholder = 'エールくんに話しかけてみて（500文字まで）';
    input.setAttribute('aria-label', 'エールくんへのメッセージ');
    var send = el('button', 'diag-chat-send', '送る');
    send.type = 'button';
    send.setAttribute('data-track', 'diag-chat-send');
    row.appendChild(input); row.appendChild(send);
    body.appendChild(row);
    scrollDown();
    input.focus();
    function submit() {
      var text = input.value.trim();
      if (!text || send.disabled) return;
      send.disabled = true;
      input.value = '';
      bubble(text, true);
      track('chat-send');
      var wait = el('div', 'diag-row');
      var img = el('img', 'diag-avatar'); img.src = ICON; img.alt = 'エールくん';
      wait.appendChild(img);
      wait.appendChild(el('div', 'diag-bubble', '考え中…'));
      body.appendChild(wait); scrollDown();
      fetch(CHAT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ type: 'eeru_chat', text: text, session_id: chatSession, history: chatHistory.slice(-6) })
      }).then(function (r) { return r.json(); }).then(function (d) {
        wait.remove();
        var reply = (d && d.reply) || 'ごめんね、今ちょっと調子が悪いみたい。少ししてからもう一度話しかけてね。';
        bubble(reply);
        chatHistory.push({ role: 'user', text: text });
        chatHistory.push({ role: 'model', text: reply });
        if (d && d.kind && d.kind !== 'llm') {
          track('chat-' + String(d.kind).split(':')[0]);
          /* LINE引継ぎ同意ボタン（同意後にリンク有効化） */
          var wrap = el('div', 'diag-chat-consent');
          var label = el('label', 'diag-chat-consent-label');
          var chk = document.createElement('input');
          chk.type = 'checkbox';
          label.appendChild(chk);
          label.appendChild(document.createTextNode('この会話の内容を、相談対応のためにLINEで引き継ぐことに同意します'));
          var a = el('a', 'diag-chat-line', 'LINEで相談する');
          a.href = LINE_URL; a.target = '_blank'; a.rel = 'noopener';
          a.setAttribute('data-track', 'diag-chat-line');
          a.style.pointerEvents = 'none'; a.style.opacity = '.45';
          a.setAttribute('aria-disabled', 'true');
          chk.addEventListener('change', function () {
            a.style.pointerEvents = chk.checked ? 'auto' : 'none';
            a.style.opacity = chk.checked ? '1' : '.45';
            a.setAttribute('aria-disabled', chk.checked ? 'false' : 'true');
            if (chk.checked) track('chat-line-consent');
          });
          wrap.appendChild(label);
          wrap.appendChild(a);
          body.appendChild(wrap); scrollDown();
        }
        send.disabled = false;
        input.focus();
      }).catch(function () {
        wait.remove();
        bubble('ごめんね、今ちょっと調子が悪いみたい。少ししてからもう一度話しかけてね。');
        send.disabled = false;
      });
    }
    send.addEventListener('click', submit);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit();
    });
  }

  function landing(kind) {
    track('result-' + kind);
    var flavor = Q2_FLAVOR[answers.q2] || '';
    if (kind === 'price') {
      bubble(flavor + '\n分かった、まずは値段の目安からだね。\n地区の相場は、名前も連絡先もいらないよ。');
      result('地区の相場を見てみる',
        '坪単価と取引の数が、その場で出るよ。\n売るかどうかは、その後で決めればOK。',
        '地区の相場を見る', '/area/', 'diag-result-price', '',
        '無料AI査定で価格を知る', '/form/', 'diag-result-form',
        '相場を見たら、AI査定で自分の家の目安も見てみよう。名前を出さなくても大丈夫だよ。',
        '数字を見てから決めればいいよ。\n諦めるのはまだ早いよ！');
    } else if (kind === 'talk') {
      bubble(flavor + '\n分かった。売る売らないは関係ないよ。\nまず話を聞かせて。');
      result('LINEで話してみる',
        '代表の瀧が、直接返事するよ。\n相談だけでも大歓迎。\nしつこい営業はしないから、安心してね。',
        'LINEで相談する', lineContextUrl(), 'diag-result-line', 'line',
        null, null, null,
        '送る前に、家の住所（地区だけでもOK）と、困ってることを一言添えると話が早いよ。',
        '一人で抱えなくて大丈夫。\n諦めるのはまだ早いよ！');
    } else {
      var l = LEARN[answers.q1] || LEARN.sozoku;
      bubble(flavor + '\n分かった、まずは知るところからだね。\n分かりやすくまとめたページがあるよ。');
      result(l.title, l.desc,
        '読んでみる', l.href, 'diag-result-learn-' + l.from, '',
        'やっぱり人に聞きたい（LINE相談）', lineContextUrl(), 'diag-result-learn-line',
        '読み終わったら、地区の相場も見てみて。数字が見えると、考えやすくなるよ。',
        '知るところからで十分だよ。\n諦めるのはまだ早いよ！');
    }
  }
})();
