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
    CacheService: (() => { const c = {}; return { getScriptCache: () => ({
      get: k => c[k] || null, put: (k,v)=>{c[k]=v;}, remove: k=>{delete c[k];} }) }; })(),
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => k === 'LINE_WEBHOOK_KEY' ? 'k1' : null }) },
    LockService: { getScriptLock: () => ({ waitLock(){}, releaseLock(){} }) },
    UrlFetchApp: { fetch: () => ({ getContentText: () => '{}' }) },
    cell_: v => v, NO_NAME_: 'x', setupCaseDB(){}, logAssessmentToSheet_(){}, sendAdminNotice_(){},
    v16_parseMeasure_: () => 0, v16_parseAge_: () => 0,
    normalizeArea_: () => ({ city: '川西市', district: '火打' }),
    runAssessment_: () => null,
    // LineTalk.js のスタブ（相談判定は本物に一本化。本物は別テストで検証）
    lineTalkIntent_: t => /相談したい/.test(String(t)) ? 'consult' : 'fallback',
    lineTalkReply_: () => ({ messages: [{ type: 'text', text: 'ok' }] }),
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
// 査定進行中に「相談したいです」→ switchTo 経由で相談開始を記録
L.sandbox.lineWebhook_({ parameter: { k: 'k1' } }, { events: [ev('message', { message: { type: 'text', text: '相談したいです' } })] });
// フロー外の通常文では相談開始を記録しない
L.sandbox.lineWebhook_({ parameter: { k: 'k1' } }, { events: [ev('message', { message: { type: 'text', text: '営業時間は？' } })] });
L.sandbox.lineWebhook_({ parameter: { k: 'k1' } }, { events: [ev('unfollow')] });
const rows = L.sheets['LINE漏斗ログ'].rows;
eq('漏斗ログ ヘッダー', rows[0], ['日時','イベント','ユーザーハッシュ','メモ']);
eq('漏斗ログ イベント列', rows.slice(1).map(r=>r[1]),
  ['line_follow','line_assess_start','line_consult_start','line_unfollow']);
eq('相談開始メモ from_assess', rows[3][3], 'from_assess');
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

// ---------- LiffLp.js チェック送信イベント ----------
{
  const funnel = []; const cacheStore = {};
  const sb = { console, JSON, Date, Object, Array, String, Number, Math, RegExp, parseInt,
    Logger: { log(){} },
    CacheService: { getScriptCache: () => ({
      get: k => cacheStore[k] || null, put: (k,v) => { cacheStore[k] = v; } }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => 'tok' }) },
    UrlFetchApp: { fetch: () => ({ getResponseCode: () => 200 }) },
    MailApp: { sendEmail(){} },
    lineFunnelLog_: (event, userId, note) => funnel.push([event, note]),
  };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(FILE('LiffLp.js'), 'utf8'), sb);
  const uid = 'U' + 'a'.repeat(32);
  const slug = Object.keys(sb.LP_CHECKLISTS_)[0];
  const res = sb.liffCheckHandle_({ userId: uid, lp_slug: slug, items: [], count: 1 });
  eq('liff_check 成功', res.ok, true);
  eq('チェック送信イベント記録（メモはslugのみ）', funnel, [['line_check_submit', slug]]);
  // 連投制限（rate）では記録しない
  sb.liffCheckHandle_({ userId: uid, lp_slug: slug, items: [], count: 1 });
  eq('rate時はチェック送信を記録しない', funnel.length, 1);
}

// ---------- Analytics.js buildLineWeeklyRows_（週次変換率） ----------
// 2026-12-07(月)週: a,b,c が追加。a は同週に相談、b は翌週に相談、c は相談なし
// → コホート変換率 2/3=66.7%。d は追加記録なしで相談のみ（コホート外）
const wRows = aSandbox.buildLineWeeklyRows_([
  ['2026-12-07','line_follow','a'], ['2026-12-08','line_follow','b'],
  ['2026-12-13','line_follow','c'], ['2026-12-13','line_follow','c'], // 日曜・再追加
  ['2026-12-09','line_consult_start','a'], ['2026-12-09','line_consult_start','a'],
  ['2026-12-15','line_consult_start','b'], ['2026-12-15','line_consult_start','d'],
  ['2026-12-10','line_check_submit','c'], ['2026-12-11','line_assess_start','a'],
  ['2026-12-14','line_unfollow','c'],
  ['bad-date','line_follow','x'], ['', 'line_follow', 'y'],
]);
eq('週次 週数', wRows.length, 2);
eq('週次 1週目 週開始/終了', [wRows[0][0], wRows[0][1]], ['2026-12-07','2026-12-13']);
eq('週次 1週目 追加件/ユニーク', [wRows[0][2], wRows[0][3]], [4, 3]);
eq('週次 1週目 相談件/ユニーク同週', [wRows[0][4], wRows[0][5]], [2, 1]);
eq('週次 1週目 チェック件/ユニーク', [wRows[0][6], wRows[0][7]], [1, 1]);
eq('週次 1週目 コホート/相談開始人数/変換率%', [wRows[0][11], wRows[0][12], wRows[0][13]], [3, 2, 66.7]);
eq('週次 2週目 相談ユニーク同週（コホート外d含む）', wRows[1][5], 2);
eq('週次 2週目 コホート0で変換率空欄', [wRows[1][11], wRows[1][13]], [0, '']);
ok('週次 直近週に未成熟メモ', /未成熟/.test(wRows[1][14]));
eq('週次 空入力', aSandbox.buildLineWeeklyRows_([]), []);


// ---------- Analytics.js buildWorryVerdictRows_（勝ち悩み判定） ----------
{
  const rows = aSandbox.buildWorryVerdictRows_({
    'sozoku-jikka': {arrivals:200,checks:40,ctas:20,handovers:10,line:8,consults:3,progress:4,spend:7000,adClicks:100},
    'akiya-hochi': {arrivals:160,checks:10,ctas:0,handovers:0},
    'urenai-ie': {arrivals:12,checks:3,ctas:1,handovers:1,consults:1},
    'zeikin-fuan': {arrivals:80,checks:2,ctas:0,handovers:0},
    'akiya-kaitori': {arrivals:60,checks:30,ctas:3,handovers:1},
    'nimotsu-sonomama': {arrivals:40,checks:10,ctas:5,handovers:3,consults:0}
  });
  const bySlug = {}; rows.forEach(r=>bySlug[r[2]]=r);
  eq('勝ち悩み 6件', rows.length, 6);
  eq('勝ち悩み 1位は相続', rows[0][2], 'sozoku-jikka');
  eq('勝ち悩み 勝ち候補', bySlug['sozoku-jikka'][3], '勝ち候補');
  eq('勝ち悩み CPC/着地単価', [bySlug['sozoku-jikka'][19],bySlug['sozoku-jikka'][20]], [70,700]);
  eq('勝ち悩み 150到達ゼロ着地は要改善', bySlug['akiya-hochi'][3], '要改善');
  eq('勝ち悩み n=1は候補・要追跡', bySlug['urenai-ie'][3], '候補・要追跡');
  eq('勝ち悩み チェック率低はFV改善', bySlug['zeikin-fuan'][21], 'FV・悩み表現');
  eq('勝ち悩み 出口詰まり', bySlug['akiya-kaitori'][21], '出口');
  eq('勝ち悩み 空入力でも6件データ不足', aSandbox.buildWorryVerdictRows_({}).every(r=>r[3]==='データ不足'), true);
}

console.log(`\n${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
