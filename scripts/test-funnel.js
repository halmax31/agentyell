// 投稿別漏斗計測テスト（track.js / LineAssess.js / Analytics.js）
// 実行: node scripts/test-funnel.js（対象: assets/track.js + gas-copy/LineAssess.js + gas-copy/Analytics.js）
// 対象ディレクトリを引数で渡すと、その中の track.js/LineAssess.js/Analytics.js を検証する
const fs = require('fs'); const path = require('path'); const vm = require('vm'); const crypto = require('crypto');
const DIR = process.argv[2] || null;
const FILE = DIR ? (n) => path.join(DIR, n)
  : (n) => n === 'track.js' ? path.join(__dirname, '..', 'assets', n)
                          : path.join(__dirname, '..', 'gas-copy', n);
let pass = 0, fail = 0;
function eq(name, got, want) {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) { pass++; } else { fail++; console.log('FAIL', name, 'got', g, 'want', w); }
}
function ok(name, cond) { eq(name, !!cond, true); }

// ---------- track.js ----------
function runTrack(search, pathname, stored) {
  const events = []; const listeners = {};
  const store = Object.assign({}, stored || {});
  const links = [
    { href: '/form/?utm_source=instagram&utm_medium=profile&utm_campaign=links',
      getAttribute(k){return this.href;}, setAttribute(k,v){this.href=v;} },
    { href: 'https://liff.line.me/xxx/?accountId=yyy',
      getAttribute(k){return this.href;}, setAttribute(k,v){this.href=v;} },
  ];
  const sandbox = {
    console, URL, URLSearchParams, Object, JSON,
    location: { search, pathname, origin: 'https://agentyell.jp' },
    sessionStorage: { getItem:k=>store[k]??null, setItem:(k,v)=>{store[k]=v;} },
    gtag: (t, name, params) => events.push([name, params]),
    document: {
      addEventListener: (t, fn) => { (listeners[t] = listeners[t] || []).push(fn); },
      querySelectorAll: (sel) => sel.includes('a[href') ? links.filter(l=>l.href.startsWith('/')) : [],
      documentElement: { scrollHeight: 1000 },
    },
    window: null, navigator: { maxTouchPoints: 0 },
  };
  sandbox.window = sandbox; sandbox.window.addEventListener = () => {};
  sandbox.window.clarity = () => {};
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(FILE('track.js'), 'utf8'), sandbox);
  return { events, listeners, links, store, sandbox };
}
// 投稿別リンク着地（TikTok reel-07）→ funnel_landing + links内部UTM引き継ぎ
let r = runTrack('?utm_source=tiktok&utm_medium=comment&utm_campaign=post&utm_content=reel-07', '/links/');
eq('funnel_landing発火', r.events.map(e=>e[0]), ['funnel_landing']);
eq('funnel_landing attr_post', r.events[0][1].attr_post, 'reel-07');
eq('links内部UTM上書き', r.links[0].href, '/form/?utm_source=tiktok&utm_medium=comment&utm_campaign=post&utm_content=reel-07');
eq('LIFFリンク不変', r.links[1].href, 'https://liff.line.me/xxx/?accountId=yyy');
// 同セッション再訪（UTMなし）→ first-touch保持、funnel_landing再発火なし
r = runTrack('', '/form/', r.store);
eq('再訪で再発火なし', r.events.length, 0);
eq('first-touch保持', r.sandbox.__aeAttr().attr_post, 'reel-07');
// プロフィール経由（投稿IDなし）
r = runTrack('?utm_source=instagram&utm_medium=profile&utm_campaign=links', '/links/');
eq('プロフィール経由は着地イベントなし', r.events.length, 0);
eq('プロフィール経由 attr_post=none', r.sandbox.__aeAttr().attr_post, 'none');
// UTMなし通常流入 → attr空（既存イベントに余計なパラメータを付けない）
r = runTrack('', '/', {});
eq('通常流入 attr空', r.sandbox.__aeAttr(), {});
// 不正なutm_content（個人情報混入防止）は捨てる
r = runTrack('?utm_source=instagram&utm_content=' + encodeURIComponent('090-1234-5678 田中'), '/links/');
eq('不正utm_content除去', r.sandbox.__aeAttr().attr_post, 'none');
// line_tap に attr が付く
r = runTrack('?utm_source=instagram&utm_medium=story&utm_campaign=post&utm_content=post-08', '/links/');
const lineA = { getAttribute: k => k === 'href' ? 'https://liff.line.me/x' : 'links-line' };
r.listeners.click[0]({ target: { closest: () => lineA }, preventDefault(){} });
const lineTap = r.events.find(e => e[0] === 'line_tap');
ok('line_tap発火', lineTap); eq('line_tap attr_post', lineTap[1].attr_post, 'post-08');
eq('line_tap placement維持', lineTap[1].placement, 'links-line');

// ---------- LineAssess.js ----------
function runLine() {
  const sheets = {};
  function makeSheet(name) {
    return { rows: [], appendRow(r){ this.rows.push(r.slice()); },
      getLastRow(){ return this.rows.length; },
      getRange(){ return { getValues:()=>[], setValues(){}, getValue:()=>'', setValue(){} }; } };
  }
  const sandbox = {
    console, JSON, Date, Object, Array, String, Number, Math, RegExp,
    SS_ID: 'test-ss', Logger: { log(){} },
    SpreadsheetApp: { openById: () => ({
      getSheetByName: n => sheets[n] || null,
      insertSheet: n => (sheets[n] = makeSheet(n)),
    }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'SHA_256' },
      computeDigest: (algo, str) => Array.from(crypto.createHash('sha256').update(str).digest())
        .map(b => b > 127 ? b - 256 : b),
      formatDate: (d) => d.toISOString().slice(0, 10),
    },
    CacheService: { getScriptCache: () => { const c = {}; return {
      get: k => c[k] || null, put: (k,v)=>{c[k]=v;}, remove: k=>{delete c[k];} }; } },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => k === 'LINE_WEBHOOK_KEY' ? 'k1' : null }) },
    LockService: { getScriptLock: () => ({ waitLock(){}, releaseLock(){} }) },
    UrlFetchApp: { fetch: () => ({ getContentText: () => '{}' }) },
    cell_: v => v, NO_NAME_: 'x', setupCaseDB(){}, logAssessmentToSheet_(){}, sendAdminNotice_(){},
    v16_parseMeasure_: () => 0, v16_parseAge_: () => 0,
    normalizeArea_: () => ({ city: '川西市', district: '火打' }),
    runAssessment_: () => null,
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(FILE('LineAssess.js'), 'utf8'), sandbox);
  return { sandbox, sheets };
}
let L = runLine();
const ev = (type, extra) => Object.assign({ type, source: { userId: 'U-test-1' }, replyToken: 'rt' }, extra || {});
L.sandbox.lineWebhook_({ parameter: { k: 'k1' } }, { events: [ev('follow', { follow: { isUnblocked: false } })] });
L.sandbox.lineWebhook_({ parameter: { k: 'k1' } }, { events: [ev('message', { message: { type: 'text', text: '査定したい' } })] });
L.sandbox.lineWebhook_({ parameter: { k: 'k1' } }, { events: [ev('unfollow')] });
const rows = L.sheets['LINE漏斗ログ'].rows;
eq('漏斗ログ ヘッダー', rows[0], ['日時','イベント','ユーザーハッシュ','メモ']);
eq('漏斗ログ イベント列', rows.slice(1).map(r=>r[1]), ['line_follow','line_assess_start','line_unfollow']);
ok('生ユーザーIDを残さない', !JSON.stringify(rows).includes('U-test-1'));
eq('ハッシュ16文字', rows[1][2].length, 16);
// キー不一致では記録しない
L = runLine();
L.sandbox.lineWebhook_({ parameter: { k: 'wrong' } }, { events: [ev('follow')] });
eq('キー不一致は無記録', L.sheets['LINE漏斗ログ'], undefined);

// ---------- Analytics.js buildFunnelRows_ ----------
const aSandbox = { console, JSON, Date, Object, Array, String, Number, Math,
  Utilities: { formatDate: (d) => d.toISOString().slice(0,10) }, Logger: { log(){} } };
vm.createContext(aSandbox);
vm.runInContext(fs.readFileSync(FILE('Analytics.js'), 'utf8'), aSandbox);
const fRows = aSandbox.buildFunnelRows_(
  [['2026-12-12','tiktok','comment','post','reel-07','funnel_landing',10],
   ['2026-12-12','tiktok','comment','post','reel-07','links_click',4],
   ['2026-12-12','tiktok','comment','post','reel-07','line_tap',2],
   ['2026-12-12','tiktok','comment','post','reel-07','form_start',1],
   ['2026-12-12','instagram','profile','links','(not set)','links_click',7],
   ['2026-12-12','instagram','profile','links','(not set)','line_tap',3]],
  [['2026-12-12','tiktok','comment','post','reel-07',9],
   ['2026-12-12','instagram','profile','links','(not set)',20]],
  { '2026-12-12|line_follow': 5, '2026-12-12|line_assess_start': 2, '2026-12-12|line_assess_complete': 1 },
  [['2026-12-12','reel-07',33,2,100,120,1,0]]
);
const reel = fRows.find(r => r[2] === 'reel-07');
eq('漏斗 reel-07 プロフィール遷移(IG入力)', reel[4], 33);
eq('漏斗 reel-07 着地/links表示/クリック/LINEタップ/査定開始', [reel[5],reel[6],reel[7],reel[8],reel[10]], [10,9,4,2,1]);
eq('漏斗 reel-07 LINE追加は空欄（割れない）', reel[9], '');
const prof = fRows.find(r => r[2] === '(投稿IDなし)');
eq('漏斗 プロフィール経由 links表示/クリック', [prof[6],prof[7]], [20,7]);
const lineAll = fRows.find(r => r[1] === 'LINE全体');
eq('漏斗 LINE全体 追加/開始/完了', [lineAll[9],lineAll[10],lineAll[11]], [5,2,1]);

console.log(`\n${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
