/* エールくん診断シート：入口チップ＋ボトムシート（絵カード3問診断）
 * 2026-12-12 A〜E実装：絵カード/進捗/スタンプ反応(A)・シート内相場グラフ(B)・
 * 結果カード保存/家族共有(C)・悩み別分岐(D)・入口チップ(E)
 * - 勝手に出てくるポップアップにはしない。ボタン/チップから開く形のみ
 * - 法務：期限・税金・登記は一般案内＋専門家誘導まで。個別判断・保証表現なし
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
  function fmt(n) { return Math.round(n).toLocaleString('ja-JP'); }

  /* ---------- データ定義 ---------- */
  var Q1 = [
    { id: 'sozoku', short: '実家が残った', label: '親が亡くなって、実家が残った', img: '/assets/img/diag/sozoku.webp', stamp: 'welcome' },
    { id: 'akiya', short: '空き家の管理', label: '空き家になって、管理が大変', img: '/assets/img/diag/akiya.webp', stamp: 'makasete' },
    { id: 'urenai', short: '売れるか不安', label: '売れるか分からない家がある', img: '/assets/img/diag/urenai.webp', stamp: 'cheer' },
    { id: 'zeikin', short: '税金が心配', label: '売ったら税金が心配', img: '/assets/img/diag/zeikin.webp', stamp: 'hello' }
  ];
  /* D: 悩み別2問目。check=結果チェックリスト3点、note=期限・専門家案内（一般情報） */
  var BRANCH = {
    sozoku: {
      q: '亡くなってから、どれくらい？',
      opts: [
        { id: 'within1y', short: '1年以内', label: '1年以内', check: ['相続人の顔ぶれを家族で確認', '登記・名義の状態を確認', '家の荷物は急いで処分しない'], note: '相続登記は原則、不動産を相続で取得したことを知った日（遺産分割で取得した場合は分割の日）から3年以内とされています。借金があるか分からない場合、相続放棄は原則、自分が相続人になったと知った時から3か月以内です。家財の処分などで相続を承認したとみなされる場合もあるので、処分前に弁護士・司法書士へ。登記は司法書士・法務局で確認してね（2026年12月時点の一般案内）。' },
        { id: '1to3y', short: '1〜3年', label: '1〜3年くらい', check: ['相続登記の進み具合を確認', '相続人みんなの意向を確認', '空き家の管理・税金の状態を確認'], note: '相続登記は原則、不動産を相続で取得したことを知った日（遺産分割で取得した場合は分割の日）から3年以内とされています。2024年4月1日より前に取得を知った未登記不動産には、2027年3月31日までの猶予があります。期限が近づいているかは起算点で変わるので、司法書士・法務局で確認してね（2026年12月時点の一般案内）。' },
        { id: 'over3y', short: '3年以上・不明', label: '3年以上／分からない', check: ['名義が誰のままか確認', '相続人の範囲を確認', '放置で増える費用を把握'], note: '相続登記は原則、不動産を相続で取得したことを知った日（遺産分割で取得した場合は分割の日）から3年以内とされています。2024年4月1日より前に取得を知った未登記不動産には、2027年3月31日までの猶予があります。過ぎている場合の扱いも含め、司法書士・法務局で確認してね（2026年12月時点の一般案内）。' }
      ]
    },
    akiya: {
      q: 'いま一番困ってるのは？',
      opts: [
        { id: 'luggage', short: '荷物が多い', label: '荷物が多くて片付かない', check: ['荷物そのままで相談できるか確認', '貴重品・書類だけ先に分ける', '片付け費用と売り方を比べる'], note: '荷物があるままでも進められる場合があります。相続放棄を考えている場合は、家財の処分前に弁護士・司法書士へ確認してね。' },
        { id: 'far', short: '遠くて通えない', label: '遠くて、見に行けない', check: ['巡回・写真報告の管理を検討', '近所への連絡先を決めておく', '売る・貸す・持つを数字で比べる'], note: '遠方でも、所有者との合意・契約に基づく管理相談から始められます。相談だけでも大丈夫だよ。' },
        { id: 'grass', short: '草木・近所', label: '草木や近所の目が心配', check: ['草木・外回りの状態を写真で確認', '近所に迷惑が出ていないか確認', '管理と売却のどちらが合うか比べる'], note: '空き家の状態によっては、自治体から指導・勧告を受ける場合があります。早めに状態を把握するのが安心だよ。' }
      ]
    },
    urenai: {
      q: 'これまでの経緯は？',
      opts: [
        { id: 'rejected', short: '他社に断られた', label: '他社に断られた／値がつかないと言われた', check: ['断られた理由を言葉にしてみる', '仲介と買取の両方で比べる', '地区の相場と取引件数を見る'], note: '理由が分かれば、売り方の選択肢が見えてくることがあります。必ず売れる保証ではないので、条件を比べて決めてね。' },
        { id: 'rebuild', short: '再建築不可と言われた', label: '再建築不可・道が狭いと言われた', check: ['接道・建築条件の根拠を確認', '隣地との関係・境界を確認', 'その条件で買う人の目線で見る'], note: '再建築の可否は個別条件で変わります。判断は役所・専門家への確認が前提だよ。' },
        { id: 'none', short: 'まだ未相談', label: 'まだ、どこにも相談してない', check: ['地区の相場をまず見る', '売る・貸す・持つの選択肢を並べる', '費用の目安を知ってから決める'], note: '相談したからといって、売らなければいけないわけではありません。数字を見てから決めれば大丈夫だよ。' }
      ]
    },
    zeikin: {
      q: 'その家は、どんな家？',
      opts: [
        { id: 'lived-self', short: '自分が住んでいた家', label: '自分が住んでいた（住んでいる）家', check: ['住んでいた期間・住まなくなった時期を整理', '取得したときの資料を探す', '特例を使えるかは税理士へ確認'], note: '自分が住んでいた家には、要件を満たせば使える特例があるとされています。使えるかどうかや税額は個別事情で変わり、当社では計算・判断はできません。売る前に税理士・税務署で確認してね（2026年12月時点の一般案内）。' },
        { id: 'lived-parent', short: '親が住んでいた家', label: '親が住んでいた家（相続した家）', check: ['相続した時期・家の建築時期を整理', '相続・取得の資料を探す', '特例を使えるかは税理士へ確認'], note: '親が住んでいた家を相続して売る場合、要件を満たせば使える特例があるとされていますが、期限などの条件があります。使えるかどうかや税額は個別事情で変わり、当社では計算・判断はできません。売る前に税理士・税務署で確認してね（2026年12月時点の一般案内）。' },
        { id: 'longempty', short: '空き家が長い', label: '空き家になって、だいぶ経つ', check: ['空き家になった時期を整理', '相続した時期・資料を確認', '特例の期限は税理士へ確認'], note: '空き家に関する特例には、相続からの期間など期限・要件があります。使えるかどうかは個別事情で変わり、当社では計算・判断はできません。税理士・税務署で確認してね（2026年12月時点の一般案内）。' },
        { id: 'undecided', short: 'まだ未定', label: 'まだ売るか決めてない', check: ['まず地区の相場を見る', '持ち続ける費用と比べる', '税金は仕組みだけ先に知る'], note: '税金がかかるかどうかは、売れた価格や取得費などで変わります。当社では個別の計算・判断はできないので、税理士・税務署で確認してね（2026年12月時点の一般案内）。' }
      ]
    }
  };
  var Q3 = [
    { id: 'price', short: 'いくらか知りたい', label: 'まず、いくらくらいか知りたい', img: '/assets/img/diag/price.webp' },
    { id: 'talk', short: '話を聞いてほしい', label: '人に話を聞いてほしい', img: '/assets/img/diag/talk.webp' },
    { id: 'learn', short: '税金・手順を知りたい', label: '税金や手順を、先に知りたい', img: '/assets/img/diag/learn.webp' }
  ];
  var LEARN = {
    sozoku: { href: '/akiya/?from=shindan1', from: 'shindan1', title: '相続した実家を売るなら', desc: '期限や手順、遠方でも進める方法をまとめてあるよ。' },
    akiya: { href: '/lp/zeikin/?from=shindan2', from: 'shindan2', title: '空き家を持ち続けるコスト', desc: '税金や管理のこと、売り方の考え方をまとめてあるよ。' },
    urenai: { href: '/lp/urenai/?from=shindan3', from: 'shindan3', title: '売れるか分からない家', desc: '断られた家でも進められた例と考え方をまとめてあるよ。' },
    zeikin: { href: '/lp/baikyaku-zeikin/?from=shindan4', from: 'shindan4', title: '売ったときの税金のこと', desc: '税金がかかる仕組みと特例の概要をまとめてあるよ。' }
  };
  var CITIES = [
    ['kawanishi', '川西市'], ['takarazuka', '宝塚市'], ['itami', '伊丹市'], ['ikeda', '池田市'],
    ['amagasaki', '尼崎市'], ['nishinomiya', '西宮市'], ['osaka', '大阪市'], ['neyagawa', '寝屋川市'],
    ['kobe', '神戸市'], ['kyoto', '京都市'], ['inagawa', '猪名川町']
  ];

  /* ---------- 入口（E: バッジ＋悩みチップ） ---------- */
  var entry = el('div', 'diag-entry');
  var entryBtn = el('button', 'diag-entry-main');
  entryBtn.type = 'button';
  entryBtn.setAttribute('data-track', 'diag-open');
  var entryImg = el('img'); entryImg.src = ICON; entryImg.alt = ''; entryImg.loading = 'lazy';
  var entryTx = el('span', 'diag-entry-tx', '見るページがわからない方はこちら');
  var badges = el('span', 'diag-badges');
  ['3つ選ぶだけ', 'すぐ終わる', 'この診断は名前なしでOK'].forEach(function (t) { badges.appendChild(el('span', '', t)); });
  entryTx.appendChild(badges);
  entryBtn.appendChild(entryImg); entryBtn.appendChild(entryTx);
  entry.appendChild(entryBtn);
  var chips = el('div', 'diag-entry-chips');
  chips.setAttribute('aria-label', '困りごとから始める');
  Q1.forEach(function (c) {
    var b = el('button', '', c.short);
    b.type = 'button';
    b.setAttribute('data-track', 'diag-entry-chip-' + c.id);
    b.addEventListener('click', function () { track('diag-entry-chip-' + c.id); openWith(c.id); });
    chips.appendChild(b);
  });
  entry.appendChild(chips);

  /* トップでは入口ブロック（悩みボタン）を出さず、丸い追従アイコンで話しかける形にする（2026-12-12 Taki指示） */
  var isTop = location.pathname === '/';
  if (true) {
    var fabWrap = el('div', 'diag-fab-wrap');
    var fab = el('button', 'diag-fab');
    fab.type = 'button';
    fab.setAttribute('data-track', 'diag-open');
    fab.setAttribute('aria-label', 'エールくんに相談する');
    var fabImg = el('img'); fabImg.src = ICON; fabImg.alt = ''; fabImg.loading = 'lazy';
    fab.appendChild(fabImg);
    fab.appendChild(el('span', 'diag-fab-label', '相談する'));
    fabWrap.appendChild(fab);
    var fabBubble = el('span', 'diag-fab-bubble', '困ったら押してね');
    fabBubble.setAttribute('aria-hidden', 'true');
    fabWrap.appendChild(fabBubble);
    document.body.appendChild(fabWrap);
    /* 吹き出しはヒーローのリード文に被るため初期表示では出さない（2026-12-26 担当Y）。
       ヒーローを過ぎるまでスクロールしたら一度だけ出し、7秒で消す。最上部へ戻れば即消す。
       FAB本体は常時表示なので診断導線は変わらない。 */
    (function () {
      var shown = false, timer = null;
      function hide() { fabBubble.classList.remove('show'); if (timer) { clearTimeout(timer); timer = null; } }
      function check() {
        ticking = false;
        var y = window.scrollY || 0;
        /* 最上部ではFABをコンパクトにしてリード文への重なりを減らす（2026-12-26 夜通し続き） */
        fabWrap.classList.toggle('compact', y < 240);
        var past = Math.max(560, Math.round(window.innerHeight * 0.75));
        if (!shown && y > past) {
          shown = true;
          fabBubble.classList.add('show');
          timer = setTimeout(hide, 7000);
        } else if (y < 240 && fabBubble.classList.contains('show')) {
          hide();
        }
      }
      var ticking = false;
      window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(check);
      }, { passive: true });
      check();
    })();
    entryBtn = fab;
    if (!isTop) {
      var needs2 = document.getElementById('needs');
      var main2 = document.querySelector('main');
      if (needs2 && needs2.parentNode) needs2.parentNode.insertBefore(entry, needs2);
      else if (main2) main2.appendChild(entry);
    }
  } else {
    var needs = document.getElementById('needs');
    var main = document.querySelector('main');
    if (needs && needs.parentNode) needs.parentNode.insertBefore(entry, needs);
    else if (main) main.appendChild(entry);
    else return;
  }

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
  var progress = el('span', 'diag-progress');
  progress.setAttribute('aria-live', 'polite');
  titleRow.appendChild(progress);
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

  function setProgress(step) { /* step: 1..3 質問中、4 結果 */
    var dots = '';
    for (var i = 1; i <= 3; i++) dots += (i < step ? '●' : i === step ? '◉' : '○');
    progress.textContent = step >= 4 ? '●●● できた！' : dots + ' あと' + (4 - step) + 'つ';
  }
  function open() {
    lastFocus = document.activeElement;
    overlay.classList.add('open');
    sheet.classList.add('open');
    document.body.style.overflow = 'hidden';
    track('open');
    if (!started) { started = true; genreStep(); }
    closeBtn.focus();
  }
  function openWith(q1id) {
    lastFocus = document.activeElement;
    overlay.classList.add('open');
    sheet.classList.add('open');
    document.body.style.overflow = 'hidden';
    track('open');
    if (!started) {
      started = true;
      bubble('エールくんだよ。その困りごと、近いね。');
      pickQ1(q1id, true);
    }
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
    if (!sheet.classList.contains('open')) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    // aria-modal表示中はTabをシート内で循環させ、背後のページへ迷い込ませない
    var focusables = Array.prototype.filter.call(
      sheet.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'),
      function (elm) { return !elm.disabled && elm.getClientRects().length > 0; }
    );
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    else if (focusables.indexOf(document.activeElement) === -1) { e.preventDefault(); first.focus(); }
  });

  function scrollDown() { body.scrollTop = body.scrollHeight; }
  var lastQuestion = '';
  function focusFirst(wrap) { var b = wrap.querySelector('button, a[href]'); if (b && sheet.classList.contains('open')) b.focus({ preventScroll: true }); }
  function bubble(text, me, stamp) {
    var row = el('div', 'diag-row' + (me ? ' me' : ''));
    if (!me) {
      var img = el('img', 'diag-avatar');
      img.src = ICON; img.alt = 'エールくん';
      row.appendChild(img);
    }
    if (!me) lastQuestion = text;
    var b = el('div', 'diag-bubble', text);
    if (stamp) {
      var s = el('img', 'diag-stamp');
      s.src = '/assets/img/diag/stamp-' + stamp + '.webp'; s.alt = ''; s.loading = 'lazy';
      b.appendChild(s);
    }
    row.appendChild(b);
    body.appendChild(row);
    scrollDown();
  }
  /* A: 絵カード選択（2列グリッド、選択で弾む） */
  function cards(list, onPick) {
    var wrap = el('div', 'diag-cards diag-cards-' + list.length);
    wrap.setAttribute('role', 'group');
    if (lastQuestion) wrap.setAttribute('aria-label', lastQuestion);
    list.forEach(function (c) {
      var b = el('button', 'diag-card');
      b.type = 'button';
      b.setAttribute('data-track', c.track);
      if (c.img) {
        var im = el('img'); im.src = c.img; im.alt = ''; im.loading = 'lazy';
        b.appendChild(im);
      }
      b.appendChild(el('strong', '', c.short || c.label));
      if (c.sub) b.appendChild(el('small', '', c.sub));
      b.addEventListener('click', function () {
        if (wrap.classList.contains('done')) return;
        wrap.classList.add('done');
        b.classList.add('picked');
        track(c.track);
        setTimeout(function () {
          bubble(c.label, true);
          wrap.remove();
          setTimeout(function () { onPick(c); }, 300);
        }, 260);
      });
      wrap.appendChild(b);
    });
    body.appendChild(wrap);
    scrollDown();
    focusFirst(wrap);
  }
  function restartBtn() {
    var b = el('button', 'diag-restart', '最初から話す');
    b.type = 'button';
    b.setAttribute('data-track', 'diag-restart');
    b.addEventListener('click', function () {
      track('restart');
      body.innerHTML = '';
      answers = {};
      genreStep();
    });
    body.appendChild(b);
    scrollDown();
  }
  function lineContextUrl() {
    var q1 = Q1.filter(function (c) { return c.id === answers.q1; })[0];
    if (!q1) return LINE_URL;
    var text = '診断で「' + q1.label + '」を選びました。相談したいです。';
    return 'https://line.me/R/oaMessage/@181zlaqz/?' + encodeURIComponent(text);
  }
  function branchOpt() {
    var br = BRANCH[answers.q1];
    if (!br) return null;
    return br.opts.filter(function (o) { return o.id === answers.q2; })[0] || null;
  }


  var GENRES = [
    {id:'sell',label:'売りたい',branch:'urenai'},
    {id:'buy',label:'買いたい',href:'/buyer/',title:'買いたい方へ',desc:'売物件や、買うときの相談はこちらだよ。'},
    {id:'consult',label:'相談したい',href:'LINE',title:'LINEで話してみる',desc:'売る売らない関係ないよ。相談だけでも大歓迎。'},
    {id:'anxiety',label:'不安がある',branch:null},
    {id:'find',label:'不動産屋を探したい',href:'/about/',title:'会社について',desc:'代表や免許、成約実績を見てみてね。'},
    {id:'sozoku',label:'相続で困ってる',branch:'sozoku'},
    {id:'akiya',label:'空き家がある',branch:'akiya'},
    {id:'price',label:'相場を知りたい',href:'/area/',title:'地区の相場',desc:'11市・町の地区ごとの相場が見られるよ。'},
    {id:'zeikin',label:'税金が心配',branch:'zeikin'},
    {id:'other',label:'その他',href:'LINE',title:'LINEで話してみる',desc:'何でも聞いてね。相談だけでも大歓迎。'}
  ];
  function genreStep(){
    setProgress(1);
    bubble('エールくんだよ、今日はどうしたの？\n近いものを押してね。');
    var wrap=el('div','diag-genres');
    wrap.setAttribute('role','group');
    if (lastQuestion) wrap.setAttribute('aria-label', lastQuestion);
    GENRES.forEach(function(g){
      var b=el('button','',g.label); b.type='button';
      b.setAttribute('data-track','diag-genre-'+g.id);
      b.addEventListener('click',function(){
        if(wrap.classList.contains('done'))return; wrap.classList.add('done');
        track('diag-genre-'+g.id); clarityTag('diag_genre',g.id);
        bubble(g.label,true); wrap.remove();
        answers.genre=g.id;
        if(g.branch){ pickQ1(g.branch,false); }
        else if(g.id==='anxiety'){ setTimeout(q1cards,300); }
        else { setTimeout(function(){ genreLanding(g); },300); }
      });
      wrap.appendChild(b);
    });
    body.appendChild(wrap); scrollDown(); focusFirst(wrap);
  }
  function genreLanding(g){
    setProgress(4);
    var card=el('div','diag-result');
    var gh=el('h3','',g.title); gh.tabIndex=-1; card.appendChild(gh);
    card.appendChild(el('p','',g.desc));
    var a=el('a','diag-cta'+(g.href==='LINE'?' line':''), g.href==='LINE'?'LINEで相談する':'見てみる');
    a.href = g.href==='LINE' ? LINE_URL : g.href;
    if(g.href==='LINE'){a.target='_blank';a.rel='noopener';}
    a.setAttribute('data-track','diag-genre-cta-'+g.id);
    card.appendChild(a); body.appendChild(card);
    restartBtn(); scrollDown(); gh.focus({ preventScroll: true });
  }
  function q1cards() {
    setProgress(1);
    bubble('エールくんだよ、今日は何話す？\n近いものを選んでね。');
    var list = Q1.map(function (c) {
      return { id: c.id, short: c.short, label: c.label, img: c.img, track: 'diag-q1-' + c.id };
    });
    if (CHAT_ENABLED && CHAT_ENDPOINT) {
      list.push({ id: 'chat', short: 'ただ話したい', label: 'ただ話したい（エールくんと雑談）', img: '', track: 'diag-q1-chat' });
    }
    cards(list, function (c) {
      if (c.id === 'chat') { answers.q1 = 'chat'; clarityTag('diag_q1', 'chat'); startChat(); return; }
      pickQ1(c.id, false);
    });
  }
  function pickQ1(id, fromChip) {
    answers.q1 = id;
    clarityTag('diag_q1', id);
    if (fromChip) {
      var c = Q1.filter(function (x) { return x.id === id; })[0];
      bubble(c.label, true);
    }
    var item = Q1.filter(function (x) { return x.id === id; })[0];
    bubble('教えてくれてありがとう。', false, item && item.stamp);
    setTimeout(q2, 350);
  }
  function q2() {
    setProgress(2);
    var br = BRANCH[answers.q1];
    bubble(br.q);
    cards(br.opts.map(function (o) {
      return { id: o.id, short: o.short, label: o.label, track: 'diag-q2-' + answers.q1 + '-' + o.id };
    }), function (c) {
      answers.q2 = c.id;
      clarityTag('diag_q2', answers.q1 + '-' + c.id);
      q3();
    });
  }
  function q3() {
    setProgress(3);
    bubble('最後だよ。いま一番知りたいのは？');
    cards(Q3.map(function (c) {
      return { id: c.id, short: c.short, label: c.label, img: c.img, track: 'diag-q3-' + c.id };
    }), function (c) {
      answers.q3 = c.id;
      clarityTag('diag_q3', c.id);
      landing(c.id);
    });
  }

  /* ---------- 自由入力チャット（CHAT_ENABLED時のみ到達） ---------- */
  var chatHistory = [];
  var chatSession = 'd' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  function startChat() {
    track('chat-open');
    bubble('いいよ、話そう！\n相場の見方や売却の手順、空き家の管理のこと、雑談でも大歓迎だよ。');
    var note = el('p', 'diag-chat-note');
    note.appendChild(document.createTextNode('本チャットは、AIマスコット「エールくん」が回答する自動応答です。代表本人や有資格者による回答ではありません。エールくんの回答は一般的な情報です。税金・登記・法律・境界の個別の判断は、それぞれの専門家にご確認ください。金額の査定や税額の計算はできません。お名前・ご住所・電話番号・マイナンバーなどの個人情報は入力しないでください。入力内容は、回答を作るためにGoogle LLC（米国）のAIサービスに送信されます。Googleは、当社との契約上、この内容をAIの学習には使いません。会話内容は、品質改善と不適切な回答の確認のため記録され、6か月で削除されます。詳しくは'));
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
      var controller = ('AbortController' in window) ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, 30000) : null;
      fetch(CHAT_ENDPOINT, {
        method: 'POST', signal: controller ? controller.signal : undefined,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ type: 'eeru_chat', text: text, session_id: chatSession, history: chatHistory.slice(-6) })
      }).then(function (r) { clearTimeout(timer); return r.json(); }).then(function (d) {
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
        clearTimeout(timer);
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

  /* ---------- 追跡・引き継ぎ（回答コードのみ。個人情報は含めない） ---------- */
  var GAS_URL = 'https://script.google.com/macros/s/AKfycbznHcSClJjF6sqtZpcuzamX5Az1TSvjYMVKP4UPSVOqK7FEQK6VFmyNT2Z_EHiW8JG0/exec';
  var diagCode = 'D' + Math.random().toString(36).slice(2, 8).toUpperCase();
  var recorded = {};
  function diagQuery(extra) {
    var from = (LEARN[answers.q1] || {}).from || '';
    var q = 'diag=1&from=' + from + '&q1=' + answers.q1 + '&q2=' + answers.q2 + '&q3=' + answers.q3 + '&ds=' + diagCode;
    if (answers.city) q += '&city=' + answers.city;
    if (extra) q += '&' + extra;
    return q;
  }
  function record(event, dest) {
    var key = event + ':' + (dest || '');
    if (recorded[key]) return;
    recorded[key] = true;
    if (typeof gtag === 'function') {
      gtag('event', 'diag_' + event, {
        diag_q1: answers.q1, diag_q2: answers.q2, diag_q3: answers.q3,
        diag_city: answers.city || '', diag_dest: dest || '', diag_code: diagCode, page: location.pathname
      });
    }
    clarityTag('diag_code', diagCode);
    clarityTag('diag_result', answers.q1 + '-' + answers.q2 + '-' + answers.q3);
    try {
      fetch(GAS_URL, {
        method: 'POST', mode: 'no-cors', keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          type: 'diag_log', event: event, dest: dest || '', code: diagCode,
          q1: answers.q1, q2: answers.q2, q3: answers.q3, city: answers.city || '',
          page: location.pathname
        })
      }).catch(function () {});
    } catch (e) {}
  }
  function answerSummary() {
    var q1 = Q1.filter(function (c) { return c.id === answers.q1; })[0];
    var bo = branchOpt();
    var q3 = Q3.filter(function (c) { return c.id === answers.q3; })[0];
    return [q1 ? q1.short : '', bo ? bo.short : '', q3 ? q3.short : ''];
  }
  function lineConsultUrl() {
    var s = answerSummary();
    var text = 'エールくん診断で「' + s[0] + '／' + s[1] + '／' + s[2] + '」を選びました（診断コード：' + diagCode + '）。相談したいです。';
    return 'https://line.me/R/oaMessage/@181zlaqz/?' + encodeURIComponent(text);
  }

  /* ---------- B: シート内相場グラフ ---------- */
  var statsCache = {}; // 市ごとに分割JSONだけ読む（全11市町258KBを初回に読まない）
  var statsRequest = 0; // 市を連打したとき、遅れて返った前市の結果で上書きしない
  function medianOf(a) {
    var s = a.slice().sort(function (x, y) { return x - y; });
    var m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  function graphBlock(card) {
    var wrap = el('div', 'diag-graph');
    wrap.appendChild(el('p', 'diag-graph-title', 'まず、市の土地相場をのぞいてみよう'));
    var chipsRow = el('div', 'diag-city-chips');
    var out = el('div', 'diag-graph-out');
    out.appendChild(el('p', 'diag-graph-hint', '市を選ぶと、その場で出るよ。'));
    CITIES.forEach(function (c) {
      var b = el('button', '', c[1]);
      b.type = 'button';
      b.setAttribute('data-track', 'diag-city-' + c[0]);
      b.addEventListener('click', function () {
        track('diag-city-' + c[0]);
        Array.prototype.forEach.call(chipsRow.children, function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        answers.city = c[0];
        record('city', c[0]);
        showCity(c[0], c[1], out);
        var cta = card.querySelector('.diag-cta');
        if (cta) cta.href = '/area/' + c[0] + '/?' + diagQuery();
      });
      chipsRow.appendChild(b);
    });
    wrap.appendChild(chipsRow);
    wrap.appendChild(out);
    return wrap;
  }
  function showCity(slug, cityName, out) {
    out.innerHTML = '';
    out.appendChild(el('p', 'diag-graph-hint', '読み込み中…'));
    var request = ++statsRequest;
    var render = function (stats) {
      if (request !== statsRequest) return;
      var c = stats;
      if (!c) { out.innerHTML = ''; out.appendChild(el('p', 'diag-graph-hint', 'データが見つからなかったよ。')); return; }
      var ds = c.districts;
      var total = ds.reduce(function (s, d) { return s + d.n; }, 0);
      var med = medianOf(ds.map(function (d) { return d.median; }));
      var rel = ds.filter(function (d) { return d.n >= 5; });
      var pool = rel.length >= 2 ? rel : ds;
      var hi = pool.reduce(function (a, d) { return d.median > a.median ? d : a; });
      var lo = pool.reduce(function (a, d) { return d.median < a.median ? d : a; });
      var barW = function (v) { return Math.max(4, Math.round(Math.sqrt(v / hi.median) * 100)); };
      var tsubo = function (yenPerM2) { return yenPerM2 * 3.30579; };
      out.innerHTML = '';
      var big = el('p', 'diag-graph-big');
      big.appendChild(document.createTextNode(cityName + 'の地区の真ん中は 1坪約'));
      var num = el('strong', '', '0');
      big.appendChild(num);
      big.appendChild(document.createTextNode('万円'));
      out.appendChild(big);
      var target = Math.round(tsubo(med) / 10000);
      var t0 = null;
      var step = function (ts) {
        if (!t0) t0 = ts;
        var p = Math.min(1, (ts - t0) / 700);
        num.textContent = fmt(target * p);
        if (p < 1) requestAnimationFrame(step);
      };
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) num.textContent = fmt(target);
      else requestAnimationFrame(step);
      [['高い地区 ' + hi.name, hi.n + '件', hi.median], [cityName + 'の地区の真ん中', ds.length + '地区の中央', med], ['安い地区 ' + lo.name, lo.n + '件', lo.median]].forEach(function (r, i) {
        var row = el('div', 'diag-bar' + (i === 1 ? ' mid' : ''));
        var nm = el('span', 'nm', r[0]);
        nm.appendChild(el('small', '', r[1]));
        var trackEl = el('span', 'track');
        var fill = el('span', 'fill');
        fill.style.width = '0%';
        trackEl.appendChild(fill);
        row.appendChild(nm); row.appendChild(trackEl);
        row.appendChild(el('span', 'val', '約' + fmt(tsubo(r[2]) / 10000) + '万円/坪'));
        out.appendChild(row);
        requestAnimationFrame(function () { requestAnimationFrame(function () { fill.style.width = barW(r[2]) + '%'; }); });
      });
      var period = (stats.period && stats.period.label) || '';
      out.appendChild(el('p', 'diag-graph-note',
        '出典：国土交通省「不動産情報ライブラリ」不動産取引価格情報をもとに合同会社エージェントエール作成（' +
        period + '、' + ds.length + '地区・' + fmt(total) + '件、' + (stats.updated || '') + '時点）。' +
        '土地の取引中央値（円/㎡を坪換算）。「真ん中」は各地区の中央値を並べた真ん中の値で、市町全体の中央値ではありません。' +
        'バーの幅は見やすさのため調整しています。過去の取引をもとにした目安で、個別物件の価格・査定額を保証するものではありません。'));
      scrollDown();
    };
    if (!statsCache[slug]) {
      var controller = ('AbortController' in window) ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, 10000) : null;
      statsCache[slug] = fetch('/assets/data/district/' + encodeURIComponent(slug) + '.json', controller ? { signal: controller.signal } : undefined)
        .then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .catch(function (e) { clearTimeout(timer); throw e; });
    }
    statsCache[slug].then(render).catch(function () {
      delete statsCache[slug]; // 失敗をキャッシュせず、もう一度押せば再取得できる
      if (request !== statsRequest) return;
      out.innerHTML = '';
      out.appendChild(el('p', 'diag-graph-hint', '読み込めなかったよ。エリアページで見てみてね。'));
    });
  }

  /* ---------- C: 結果カード保存・家族共有 ---------- */
  function saveCard() {
    var bo = branchOpt();
    var s = answerSummary();
    var cv = document.createElement('canvas');
    cv.width = 900; cv.height = 1150;
    var x = cv.getContext('2d');
    x.fillStyle = '#FFFCF8'; x.fillRect(0, 0, 900, 1150);
    x.fillStyle = '#1C3B8C'; x.fillRect(0, 0, 900, 120);
    x.fillStyle = '#fff'; x.font = 'bold 44px sans-serif';
    x.fillText('エールくん診断カード', 48, 78);
    x.fillStyle = '#0F2660'; x.font = 'bold 40px sans-serif';
    x.fillText(s[0] + '／' + s[1], 48, 205);
    x.font = '32px sans-serif'; x.fillStyle = '#5b6b8c';
    x.fillText('知りたいこと：' + s[2], 48, 262);
    x.fillStyle = '#C93366'; x.font = 'bold 34px sans-serif';
    x.fillText('まず確認すること', 48, 350);
    x.fillStyle = '#1c2b4a'; x.font = '34px sans-serif';
    (bo ? bo.check : []).forEach(function (t, i) { x.fillText('✓ ' + t, 48, 425 + i * 62); });
    x.fillStyle = '#5b6b8c'; x.font = '26px sans-serif';
    var note = bo ? bo.note : '';
    var lines = [];
    for (var i = 0; i < note.length; i += 26) lines.push(note.slice(i, i + 26));
    lines.slice(0, 6).forEach(function (t, i) { x.fillText(t, 48, 660 + i * 42); });
    x.font = '28px sans-serif'; x.fillStyle = '#0F2660';
    x.fillText('諦めるのはまだ早いよ！', 48, 1010);
    x.font = '24px sans-serif'; x.fillStyle = '#5b6b8c';
    x.fillText('合同会社エージェントエール agentyell.jp', 48, 1065);
    x.fillText('診断コード：' + diagCode + '（個人情報は含まれていません）', 48, 1105);
    var a = document.createElement('a');
    a.download = 'eeru-diag-card.png';
    a.href = cv.toDataURL('image/png');
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- 結果 ---------- */
  function landing(kind) {
    setProgress(4);
    track('result-' + kind);
    record('complete', kind);
    var bo = branchOpt();
    var s = answerSummary();
    var card = el('div', 'diag-result');
    var sum = el('div', 'diag-summary');
    s.forEach(function (t) { if (t) sum.appendChild(el('span', '', t)); });
    card.appendChild(sum);
    card.appendChild(el('p', 'diag-privacy', 'これは一般的な案内です。あなたの個別の期限・税金・可否を判定するものではありません。'));

    var title, desc, ctaLabel, ctaHref, ctaTrack, ctaCls, subLabel, subHref, subTrack;
    if (kind === 'price') {
      bubble('分かった、まずは値段の目安からだね。');
      title = '地区の相場を見てみる';
      desc = '売るかどうかは、数字を見てから決めればOK。';
      ctaLabel = '地区の相場を見る'; ctaHref = '/area/?' + diagQuery(); ctaTrack = 'diag-result-price'; ctaCls = '';
      subLabel = '無料AI査定で価格を知る'; subHref = '/form/?' + diagQuery(); subTrack = 'diag-result-form';
    } else if (kind === 'talk') {
      bubble('分かった。売る売らないは関係ないよ。まず話を聞かせて。');
      title = 'LINEで話してみる';
      desc = '代表の瀧が、直接返事するよ。相談だけでも大歓迎。しつこい営業はしないから、安心してね。';
      ctaLabel = 'LINEで相談する'; ctaHref = lineConsultUrl(); ctaTrack = 'diag-result-line'; ctaCls = 'line';
      subLabel = 'フォームで査定・相談する'; subHref = '/form/?' + diagQuery(); subTrack = 'diag-result-form';
    } else {
      var l = LEARN[answers.q1] || LEARN.sozoku;
      bubble('分かった、まずは知るところからだね。');
      title = l.title; desc = l.desc;
      ctaLabel = '読んでみる'; ctaHref = l.href + '&q2=' + answers.q2 + '&q3=' + answers.q3 + '&ds=' + diagCode; ctaTrack = 'diag-result-learn-' + l.from; ctaCls = '';
      subLabel = 'やっぱり人に聞きたい（LINE相談）'; subHref = lineConsultUrl(); subTrack = 'diag-result-learn-line';
    }
    var rh = el('h3', '', title); rh.tabIndex = -1; card.appendChild(rh);
    card.appendChild(el('p', '', desc));
    if (kind === 'price') card.appendChild(graphBlock(card));
    if (bo) {
      var chk = el('div', 'diag-check');
      chk.appendChild(el('strong', '', 'まず確認すること'));
      var ul = el('ul');
      bo.check.forEach(function (t) { ul.appendChild(el('li', '', t)); });
      chk.appendChild(ul);
      chk.appendChild(el('p', 'diag-check-note', bo.note));
      card.appendChild(chk);
    }
    var steps = el('ol', 'diag-steps');
    ['答えを家族と共有', '数字・手順を見る', '相談するか決める'].forEach(function (t) { steps.appendChild(el('li', '', t)); });
    card.appendChild(steps);
    var a = el('a', 'diag-cta' + (ctaCls ? ' ' + ctaCls : ''), ctaLabel);
    a.href = ctaHref;
    a.setAttribute('data-track', ctaTrack);
    if (ctaHref.indexOf('http') === 0) { a.target = '_blank'; a.rel = 'noopener'; }
    a.addEventListener('click', function () { track(ctaTrack); record('cta', ctaTrack); });
    card.appendChild(a);
    if (subLabel) {
      var sub = el('a', 'diag-sub', subLabel);
      sub.href = subHref;
      sub.setAttribute('data-track', subTrack);
      if (subHref.indexOf('http') === 0) { sub.target = '_blank'; sub.rel = 'noopener'; }
      sub.addEventListener('click', function () { track(subTrack); record('cta', subTrack); });
      card.appendChild(sub);
    }
    var share = el('div', 'diag-share');
    var save = el('button', '', 'カードを保存する');
    save.type = 'button';
    save.setAttribute('data-track', 'diag-save-card');
    save.addEventListener('click', function () { track('diag-save-card'); record('save', 'card'); saveCard(); });
    var famText = 'エールくん診断の結果だよ。「' + s[0] + '／' + s[1] + '」まず確認すること：' + (bo ? bo.check.join('、') : '') + ' https://agentyell.jp/';
    var fam = el('a', '', 'LINEで家族に送る');
    fam.href = 'https://line.me/R/share?text=' + encodeURIComponent(famText);
    fam.target = '_blank'; fam.rel = 'noopener';
    fam.setAttribute('data-track', 'diag-share-family');
    fam.addEventListener('click', function () { track('diag-share-family'); record('share', 'line-family'); });
    share.appendChild(save); share.appendChild(fam);
    card.appendChild(share);
    card.appendChild(el('p', 'diag-privacy', 'このカードに個人情報は入っていません。回答は個人を特定しない形で集計・記録し、相談に進む場合は選んだ内容が引き継がれます。'));
    body.appendChild(card);
    bubble('一人で抱えなくて大丈夫。\n諦めるのはまだ早いよ！', false, 'cheer');
    restartBtn();
    scrollDown();
    rh.focus({ preventScroll: true });
  }
})();
