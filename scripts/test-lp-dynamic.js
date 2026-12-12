// 動的LPパラメータ（assets/lp.js ?area=&creative=）テスト
// 実行: node scripts/test-lp-dynamic.js
const fs = require('fs'); const path = require('path'); const vm = require('vm');
const SRC = fs.readFileSync(path.join(__dirname, '..', 'assets', 'lp.js'), 'utf8');
let pass = 0, fail = 0;
function eq(name, got, want) {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) { pass++; } else { fail++; console.log('FAIL', name, 'got', g, 'want', w); }
}

function run(search, lp) {
  const events = []; const inserted = [];
  const formLink = { href: '/form/', getAttribute() { return this.href; }, setAttribute(k, v) { this.href = v; } };
  const distSel = { tagName: 'SELECT', value: 'kawanishi',
    querySelector(q) { const m = q.match(/value="([^"]+)"/); return m && ['kawanishi','takarazuka','ikeda'].includes(m[1]) ? {} : null; } };
  const h1 = { parentNode: { insertBefore(el) { inserted.push(el); } } };
  const document = {
    body: { getAttribute: () => lp || 'sozoku' },
    addEventListener() {},
    createElement() { return { className: '', textContent: '', style: {} }; },
    querySelector(sel) { return sel === '.lp-h1' ? h1 : null; },
    querySelectorAll(sel) {
      if (sel.includes('/form/')) return [formLink];
      if (sel === '.lp-dist-city') return [distSel];
      return [];
    },
  };
  const sandbox = { console, URL, URLSearchParams, Object, JSON, Event: class {},
    document, location: { search, pathname: '/lp/' + (lp || 'sozoku') + '/', origin: 'https://agentyell.jp' },
    gtag: (t, name, params) => events.push([name, params]),
    fetch: () => Promise.reject(new Error('no fetch in test')),
    requestAnimationFrame() {}, setTimeout, Date, Math };
  sandbox.window = sandbox;
  vm.runInNewContext(SRC, sandbox);
  return { events, inserted, formLink, distSel };
}

// パラメータなし：従来と完全一致（挿入なし・イベントなし・リンク不変）
let r = run('');
eq('no-param inserted', r.inserted.length, 0);
eq('no-param events', r.events.length, 0);
eq('no-param form href', r.formLink.href, '/form/');
eq('no-param dist city', r.distSel.value, 'kawanishi');

// 正しい area + creative
r = run('?area=takarazuka&creative=001');
eq('area line text', r.inserted.map(e => e.textContent), ['宝塚市の方へ']);
eq('variant event', r.events, [['lp_variant', { lp: 'sozoku', area: 'takarazuka', creative: '001', page: '/lp/sozoku/' }]]);
eq('form href carries params', r.formLink.href, '/form/?area=takarazuka&creative=001');
eq('dist city preselected', r.distSel.value, 'takarazuka');

// 不正値（XSS試行・許可リスト外・creative形式違い）は無視
r = run('?area=' + encodeURIComponent('<script>alert(1)</script>') + '&creative=abc');
eq('xss area ignored', r.inserted.length, 0);
eq('bad creative ignored events', r.events.length, 0);
eq('bad params form href', r.formLink.href, '/form/');
r = run('?area=tokyo&creative=1234');
eq('unknown area ignored', r.inserted.length, 0);
eq('4digit creative ignored', r.events.length, 0);

// 市特化LPに他市は差し込まない／同市は可
r = run('?area=ikeda', 'kawanishi');
eq('city LP other area ignored', r.inserted.length, 0);
r = run('?area=kawanishi', 'kawanishi');
eq('city LP same area ok', r.inserted.map(e => e.textContent), ['川西市の方へ']);

// creative のみ（表示は変えない・計測だけ）
r = run('?creative=002');
eq('creative only no insert', r.inserted.length, 0);
eq('creative only event', r.events[0][1].creative, '002');
eq('creative only form href', r.formLink.href, '/form/?creative=002');

console.log(`test-lp-dynamic: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
