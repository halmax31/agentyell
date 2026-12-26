// LIFF_ID と GAS_ENDPOINT は scripts/lp-handover-config.json から生成時に差し込む想定。
// 手動設定時は下の2つを書き換える。未設定なら何も送信しない。
var LIFF_ID = '2013154328-0TpJdzv3', GAS_ENDPOINT = 'https://script.google.com/macros/s/AKfycbznHcSClJjF6sqtZpcuzamX5Az1TSvjYMVKP4UPSVOqK7FEQK6VFmyNT2Z_EHiW8JG0/exec';
(function () {
  var msg = document.getElementById('msg');
  // 応答が止まっても画面が固まらないよう15秒で打ち切る（失敗時は既存の案内へ）
  function post(payload) {
    var controller = ('AbortController' in window) ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 15000) : null;
    return fetch(GAS_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain' },
      signal: controller ? controller.signal : undefined,
      body: JSON.stringify(payload) }).then(function (r) {
        if (timer) clearTimeout(timer); return r;
      }, function (e) { if (timer) clearTimeout(timer); throw e; });
  }
  function params() { return new URLSearchParams(location.search); }
  function goProgress(token) { location.href = 'https://agentyell.jp/progress/?t='
    + encodeURIComponent(token) + '&via=line'; }
  // 直接開かれた場合はそのまま進捗へ。LIFF経由では追加パラメータは
  // liff.state に入っており、liff.init() 完了後にURLへ復元される（LINE公式仕様）。
  // 初期化前に読むと progress_token が null になりエラーになるため、必ず init 後に読む。
  if (!LIFF_ID || LIFF_ID.indexOf('__') === 0) { msg.textContent = '準備中だよ。LINEで「相続」と送ってね。'; return; }
  liff.init({ liffId: LIFF_ID }).then(function () {
    var q = params();
    if (q.get('progress_token')) {
      var token = q.get('progress_token');
      if (!liff.isLoggedIn()) { liff.login({ redirectUri: 'https://agentyell.jp/liff/?progress_token=' + encodeURIComponent(token) }); return null; }
      return liff.getProfile().then(function (profile) {
        // LINEと顧客行をひも付けてから進捗ページへ（失敗しても遷移は止めない）
        return post({ type: 'progress_link', token: token, userId: profile.userId })
          .catch(function () {}).then(function () { goProgress(token); });
      }).catch(function () { goProgress(token); });
    }
    if (!liff.isLoggedIn()) { liff.login(); return null; }
    return liff.getFriendship().then(function(f){ if(!f.friendFlag){ showBlocked(); return null; } return liff.getProfile(); }).catch(function(){ return liff.getProfile(); });
  }).then(function (profile) {
    if (!profile) return;
    var q = params();
    var items = (q.get('items') || '').split('|').filter(Boolean).slice(0, 10);
    return post({ type: 'liff_check', userId: profile.userId,
        lp_slug: q.get('lp') || '', count: parseInt(q.get('n'), 10) || 0, items: items,
        tax_kind: q.get('tax_kind') || '', tax_date: q.get('tax_date') || '' });
  }).then(function (r) { return r && r.json(); }).then(function (j) {
    if (j && j.ok) { msg.textContent = '送ったよ！LINEのトークを見てね'; }
    else if (j && j.error==='rate') { msg.textContent='さっき送ったばかりだよ。5分ほど待って、もう一度開いてね。'; }
    else if (j && (j.error==='not_friend_or_blocked' || j.status===400 || j.status===403)) { showBlocked(); }
    else { showMail(); }
  }).catch(function () {
    var st = params().get('liff.state') || '';
    var m = st.match(/[?&]progress_token=([^&#]+)/);
    if (m) { goProgress(decodeURIComponent(m[1])); return; }
    showMail();
  });
  function showBlocked() {
    msg.textContent = '公式LINEが未追加か、ブロック中のため送れなかったよ。LINEでブロックを解除して友だち追加してから、もう一度開いてね。メールでも受け取れるよ。';
    document.getElementById('mailbox').hidden = false;
  }
  function showMail() {
    msg.textContent = 'LINEで送れなかったよ。メールで受け取ってね。';
    document.getElementById('mailbox').hidden = false;
  }
  var mailSending = false;
  document.getElementById('mailaddr').addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();document.getElementById('mailbtn').click();}});
  document.getElementById('mailbtn').onclick = function () {
    if(mailSending)return;
    var email = document.getElementById('mailaddr').value.trim().normalize('NFKC').replace(/\s/g,'').replace(/[。、]/g,'.'); // 句読点ゆれ（「agentyell。jp」等）はドットへ
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){document.getElementById('mailmsg').textContent='送れなかった…アドレスを確認してね。';document.getElementById('mailaddr').focus();return;}
    mailSending=true;
    var mailBtn = document.getElementById('mailbtn');
    mailBtn.disabled = true;
    var q = params();
    var items = (q.get('items') || '').split('|').filter(Boolean).slice(0, 10);
    post({ type: 'lp_mail', email: email, lp_slug: q.get('lp') || '',
        count: parseInt(q.get('n'), 10) || items.length, items: items,
        tax_kind: q.get('tax_kind') || '', tax_date: q.get('tax_date') || '' })
    .then(function (r) { return r.json(); }).then(function (j) {
      mailSending=false;
      mailBtn.disabled = false;
      document.getElementById('mailmsg').textContent = (j && j.ok)
        ? '送ったよ！メールを見てね。' : '送れなかった…アドレスを確認してね。';
    }).catch(function () {
      mailSending=false;
      mailBtn.disabled = false;
      document.getElementById('mailmsg').textContent = '送れなかった…アドレスを確認してね。';
    });
  };
})();
