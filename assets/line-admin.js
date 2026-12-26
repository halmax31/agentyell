(function () {
  'use strict';

  // ============================================================
  // ★差し替え箇所★
  // LINE Developers で管理用LIFFを作成したら、下の '' の中に
  // その LIFF ID を入れる（例: '1234567890-AbCdEfGh'）。
  // 空のままの間は「準備中」表示のみで、通信は一切しない。
  // ============================================================
  var LINE_ADMIN_LIFF_ID = '';

  // 既存の顧客用LIFFと同じ公開WebアプリURL（GAS）
  var GAS_ENDPOINT = 'https://script.google.com/macros/s/AKfycbznHcSClJjF6sqtZpcuzamX5Az1TSvjYMVKP4UPSVOqK7FEQK6VFmyNT2Z_EHiW8JG0/exec';

  var gate = document.getElementById('gate');
  var app = document.getElementById('app');
  var header = document.getElementById('app-header');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  var forbidden = false;
  var loaded = {};       // タブごとの読み込み済みフラグ
  var currentTab = 'today';
  var customerQuery = '';

  // ---------- DOM helpers（動的文字列は必ず textContent 経由） ----------
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null && text !== '') node.textContent = String(text);
    return node;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function str(v) { return (v === undefined || v === null) ? '' : String(v); }

  function showGate(message) {
    clear(gate);
    gate.appendChild(el('div', 'notice', message));
    app.hidden = true;
    header.hidden = true;
  }
  function showApp() {
    clear(gate);
    app.hidden = false;
    header.hidden = false;
  }
  function toast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 3500);
  }
  function setStatus(container, message, isError) {
    clear(container);
    container.appendChild(el('div', 'status' + (isError ? ' error' : ''), message));
  }

  // ---------- API ----------
  // userId は送らない。サーバー側が ID トークンを検証して本人確認する。
  function api(action, extra) {
    var idToken = (typeof liff !== 'undefined' && liff.getIDToken) ? liff.getIDToken() : null;
    if (!idToken) {
      return Promise.reject(new Error('ログイン情報を取得できませんでした。LINEから開き直してください。'));
    }
    var body = { type: 'line_admin', idToken: idToken, action: action };
    if (extra) {
      Object.keys(extra).forEach(function (k) { body[k] = extra[k]; });
    }
    var controller = ('AbortController' in window) ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 20000) : null;
    return fetch(GAS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      signal: controller ? controller.signal : undefined,
      body: JSON.stringify(body)
    }).then(function (res) {
      if (timer) clearTimeout(timer);
      return res.text();
    }, function (e) { if (timer) clearTimeout(timer); throw e; }).then(function (text) {
      var data;
      try { data = JSON.parse(text); } catch (e) {
        throw new Error('サーバーの応答を読み取れませんでした。');
      }
      if (data && data.ok === false && data.error === 'forbidden') {
        forbidden = true;
        showGate('この画面は関係者専用です');
        throw new Error('forbidden');
      }
      if (data && data.ok === false) {
        throw new Error(str(data.message || data.error) || '処理に失敗しました。');
      }
      return data || {};
    });
  }
  function isForbidden(err) { return forbidden || (err && err.message === 'forbidden'); }

  // ボタンの二重押し防止付き実行
  function run(btn, fn) {
    if (btn) btn.disabled = true;
    return fn().catch(function (err) {
      if (!isForbidden(err)) toast('エラー: ' + str(err && err.message));
    }).then(function () {
      if (btn) btn.disabled = false;
    });
  }

  // ---------- 共通レンダリング ----------
  // 形が確定していない項目（recent / father の todos 等）も安全に表示する
  function genericText(item) {
    if (item === null || item === undefined) return '';
    if (typeof item !== 'object') return String(item);
    var parts = [];
    ['at', 'who', 'name', 'displayName', 'kind', 'title', 'content', 'text', 'result'].forEach(function (k) {
      if (item[k] !== undefined && item[k] !== null && String(item[k]) !== '') parts.push(String(item[k]));
    });
    return parts.join('　');
  }

  function todoCard(todo, withDoneButton) {
    var card = el('div', 'card');
    var row = el('div', 'row-flex');
    var main = el('div', 'grow');
    if (todo && typeof todo === 'object') {
      if (str(todo.assignee)) {
        main.appendChild(el('span', 'badge' + (str(todo.assignee) === '父' ? ' pink' : ''), str(todo.assignee)));
        main.appendChild(document.createElement('br'));
      }
      main.appendChild(el('div', '', str(todo.content || todo.title || todo.text)));
    } else {
      main.appendChild(el('div', '', str(todo)));
    }
    row.appendChild(main);
    if (withDoneButton && todo && typeof todo === 'object' && todo.row !== undefined) {
      var btn = el('button', 'btn navy', '完了');
      btn.type = 'button';
      btn.addEventListener('click', function () {
        if (!window.confirm('このやることを完了にしますか？\n「' + str(todo.content) + '」')) return;
        run(btn, function () {
          return api('todo_done', { row: todo.row }).then(function () {
            toast('完了にしました');
            loaded.father = false;
            return loadToday();
          });
        });
      });
      row.appendChild(btn);
    }
    card.appendChild(row);
    return card;
  }

  function renderList(container, items, emptyText, renderItem) {
    if (!items || !items.length) {
      container.appendChild(el('div', 'empty', emptyText));
      return;
    }
    items.forEach(function (item) { container.appendChild(renderItem(item)); });
  }

  // ---------- 1. 今日 ----------
  function loadToday() {
    var body = document.getElementById('today-body');
    setStatus(body, '読み込み中…');
    return api('today').then(function (data) {
      loaded.today = true;
      if (str(data.role)) document.getElementById('role-label').textContent = str(data.role);
      clear(body);

      body.appendChild(el('h2', '', '今日のやること'));
      renderList(body, data.todos, 'やることはありません', function (t) { return todoCard(t, true); });

      body.appendChild(el('h2', '', '滞留しているもの'));
      renderList(body, data.stale, '滞留はありません', function (s) {
        var card = el('div', 'card');
        if (s && typeof s === 'object') {
          if (str(s.kind)) {
            card.appendChild(el('span', 'badge pink', str(s.kind)));
            card.appendChild(document.createElement('br'));
          }
          if (str(s.who)) card.appendChild(el('div', '', str(s.who)));
          if (str(s.text)) card.appendChild(el('div', '', str(s.text)));
          if (str(s.at)) card.appendChild(el('div', 'meta', str(s.at)));
        } else {
          card.appendChild(el('div', '', str(s)));
        }
        return card;
      });

      body.appendChild(el('h2', '', '最近の動き'));
      renderList(body, data.recent, '最近の動きはありません', function (r) {
        var card = el('div', 'card');
        card.appendChild(el('div', '', genericText(r)));
        return card;
      });
    }).catch(function (err) {
      if (!isForbidden(err)) setStatus(body, '読み込めませんでした: ' + str(err && err.message), true);
    });
  }

  document.getElementById('todo-add-btn').addEventListener('click', function () {
    var btn = this;
    var assignee = document.getElementById('todo-assignee').value;
    var input = document.getElementById('todo-content');
    var content = input.value.trim();
    if (!content) { toast('内容を入力してください'); input.focus(); return; }
    run(btn, function () {
      return api('todo_add', { assignee: assignee, content: content }).then(function () {
        input.value = '';
        toast('追加しました');
        loaded.father = false;
        return loadToday();
      });
    });
  });

  // ---------- 2. 顧客 ----------
  function loadCustomers() {
    var body = document.getElementById('customers-body');
    setStatus(body, '読み込み中…');
    return api('customers', { q: customerQuery }).then(function (data) {
      loaded.customers = true;
      clear(body);
      var categories = Array.isArray(data.categories) ? data.categories : [];
      renderList(body, data.customers, '該当する顧客はいません', function (c) {
        c = c || {};
        var card = el('div', 'card');
        var name = str(c.name) || str(c.displayName) || '（名前なし）';
        card.appendChild(el('div', 'cust-name', name));
        if (str(c.displayName) && str(c.displayName) !== name) {
          card.appendChild(el('div', 'meta', 'LINE表示名: ' + str(c.displayName)));
        }
        if (str(c.lineStatus)) card.appendChild(el('div', 'meta', 'LINE: ' + str(c.lineStatus)));
        if (str(c.email)) card.appendChild(el('div', 'meta', 'メール: ' + str(c.email)));
        if (str(c.tel)) card.appendChild(el('div', 'meta', '電話: ' + str(c.tel)));
        if (str(c.lastActivity)) card.appendChild(el('div', 'meta', '最終動き: ' + str(c.lastActivity)));

        var label = el('label', 'field', '区分');
        var select = document.createElement('select');
        var current = str(c.category);
        var options = categories.slice();
        if (current && options.indexOf(current) === -1) options.unshift(current);
        if (!options.length) options = [current];
        options.forEach(function (cat) {
          var opt = document.createElement('option');
          opt.value = str(cat);
          opt.textContent = str(cat) || '（未設定）';
          if (str(cat) === current) opt.selected = true;
          select.appendChild(opt);
        });
        select.setAttribute('aria-label', name + ' の区分');
        select.addEventListener('change', function () {
          var next = select.value;
          if (next === current) return;
          if (!window.confirm(name + ' さんの区分を「' + current + '」から「' + next + '」に変更しますか？')) {
            select.value = current;
            return;
          }
          select.disabled = true;
          api('customer_category', { row: c.row, category: next }).then(function () {
            current = next;
            select.disabled = false;
            toast('区分を変更しました');
          }).catch(function (err) {
            select.value = current;
            select.disabled = false;
            if (!isForbidden(err)) toast('エラー: ' + str(err && err.message));
          });
        });
        label.appendChild(select);
        card.appendChild(label);
        return card;
      });
    }).catch(function (err) {
      if (!isForbidden(err)) setStatus(body, '読み込めませんでした: ' + str(err && err.message), true);
    });
  }

  function searchCustomers() {
    customerQuery = document.getElementById('customer-q').value.trim();
    loadCustomers();
  }
  document.getElementById('customer-search-btn').addEventListener('click', searchCustomers);
  document.getElementById('customer-q').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); searchCustomers(); }
  });

  // ---------- 3. 進捗 ----------
  function loadProgress() {
    var body = document.getElementById('progress-body');
    setStatus(body, '読み込み中…');
    return api('progress').then(function (data) {
      loaded.progress = true;
      clear(body);
      renderList(body, data.items, '進捗管理中の案件はありません', function (item) {
        item = item || {};
        var card = el('div', 'card');
        var who = str(item.name) || str(item.displayName);
        if (str(item.title)) card.appendChild(el('div', 'cust-name', str(item.title)));
        if (who) card.appendChild(el('div', '', who));
        card.appendChild(el('span', 'badge' + (item.hasLine ? '' : ' pink'),
          item.hasLine ? 'LINE連携あり' : 'LINE連携なし'));

        var doneSet = {};
        (Array.isArray(item.done) ? item.done : []).forEach(function (n) { doneSet[String(n)] = true; });
        var boxes = [];
        (Array.isArray(item.todos) ? item.todos : []).forEach(function (t) {
          t = t || {};
          var rowLabel = el('label', 'check-row');
          var box = document.createElement('input');
          box.type = 'checkbox';
          box.checked = !!doneSet[String(t.n)];
          box.setAttribute('data-n', str(t.n));
          boxes.push(box);
          rowLabel.appendChild(box);
          rowLabel.appendChild(el('span', '', str(t.title)));
          card.appendChild(rowLabel);
        });

        var btn = el('button', 'btn primary block', '保存して通知');
        btn.type = 'button';
        btn.addEventListener('click', function () {
          if (!window.confirm('お客様へ進捗通知が送られます。よろしいですか？')) return;
          var done = boxes.filter(function (b) { return b.checked; })
            .map(function (b) {
              var n = b.getAttribute('data-n');
              var num = Number(n);
              return isNaN(num) ? n : num;
            });
          run(btn, function () {
            return api('progress_set', { token: item.token, done: done, confirm: true }).then(function () {
              toast('保存して通知しました');
              loaded.history = false;
              return loadProgress();
            });
          });
        });
        card.appendChild(btn);
        return card;
      });
    }).catch(function (err) {
      if (!isForbidden(err)) setStatus(body, '読み込めませんでした: ' + str(err && err.message), true);
    });
  }

  // ---------- 4. 父リスト ----------
  function loadFather() {
    var body = document.getElementById('father-body');
    setStatus(body, '読み込み中…');
    return api('father').then(function (data) {
      loaded.father = true;
      clear(body);
      body.appendChild(el('h2', '', '父へのお願いリスト'));
      renderList(body, data.todos, 'お願いはありません', function (t) { return todoCard(t, false); });
    }).catch(function (err) {
      if (!isForbidden(err)) setStatus(body, '読み込めませんでした: ' + str(err && err.message), true);
    });
  }

  document.getElementById('father-send-btn').addEventListener('click', function () {
    var btn = this;
    if (!window.confirm('父リストをLINEで送りますか？')) return;
    run(btn, function () {
      return api('father_send', { confirm: true }).then(function () {
        toast('LINEで送りました');
        loaded.history = false;
        return loadFather();
      });
    });
  });

  // ---------- 5. 履歴 ----------
  function loadHistory() {
    var body = document.getElementById('history-body');
    setStatus(body, '読み込み中…');
    return api('history').then(function (data) {
      loaded.history = true;
      clear(body);
      renderList(body, data.rows, '履歴はありません', function (r) {
        r = r || {};
        var card = el('div', 'card');
        if (str(r.title)) card.appendChild(el('div', '', str(r.title)));
        if (str(r.to)) card.appendChild(el('div', 'meta', '宛先: ' + str(r.to)));
        if (str(r.result)) card.appendChild(el('div', 'meta', '結果: ' + str(r.result)));
        if (str(r.at)) card.appendChild(el('div', 'meta', str(r.at)));
        if (!card.firstChild) card.appendChild(el('div', '', genericText(r)));
        return card;
      });
    }).catch(function (err) {
      if (!isForbidden(err)) setStatus(body, '読み込めませんでした: ' + str(err && err.message), true);
    });
  }

  // ---------- タブ切替 ----------
  var loaders = {
    today: loadToday,
    customers: loadCustomers,
    progress: loadProgress,
    father: loadFather,
    history: loadHistory
  };
  function switchTab(tab) {
    if (forbidden) return;
    currentTab = tab;
    Array.prototype.forEach.call(document.querySelectorAll('nav.tabs button'), function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-tab') === tab ? 'true' : 'false');
    });
    ['today', 'customers', 'progress', 'father', 'history'].forEach(function (t) {
      document.getElementById('panel-' + t).hidden = (t !== tab);
    });
    if (!loaded[tab]) loaders[tab]();
  }
  Array.prototype.forEach.call(document.querySelectorAll('nav.tabs button'), function (b) {
    b.addEventListener('click', function () { switchTab(b.getAttribute('data-tab')); });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-refresh]'), function (b) {
    b.addEventListener('click', function () { loaders[b.getAttribute('data-refresh')](); });
  });

  // ---------- 起動 ----------
  if (!LINE_ADMIN_LIFF_ID) {
    // LIFF ID 未設定: 準備中表示のみ。初期化も送信もしない。
    showGate('準備中');
    return;
  }
  if (typeof liff === 'undefined') {
    showGate('LINEの読み込みに失敗しました。開き直してください。');
    return;
  }
  showGate('読み込み中…');
  liff.init({ liffId: LINE_ADMIN_LIFF_ID }).then(function () {
    if (!liff.isLoggedIn()) {
      liff.login();
      return;
    }
    showApp();
    switchTab('today');
  }).catch(function () {
    showGate('LINEの初期化に失敗しました。開き直してください。');
  });
})();
