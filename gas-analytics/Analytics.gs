// ===== 計測集計（テスト版）GA4 + Search Console をサービスアカウントで取得 =====
var ANALYTICS_PROP_ID_ = '422321415';
var GSC_SITE_ = 'sc-domain:agentyell.jp';

function testAnalytics() {
  var ss = getMeasureSheet_();
  var token = getSaToken_();
  var n1 = fetchGa4Daily_(ss, token);
  var n2 = fetchGscDaily_(ss, token);
  var n3 = fetchGscQuery_(ss, token);
  var n4 = fetchGa4Pages_(ss, token);
  var n5 = fetchGscPages_(ss, token);
  var n6 = fetchLpDaily_(ss, token);
  var n7 = fetchGa4Events_(ss, token);
  var n8 = fetchGa4Breakdowns_(ss, token);
  var n9 = 0;
  try { n9 = fetchFunnelDaily_(ss, token); } catch (err) { Logger.log('投稿別漏斗エラー: ' + err); }
  try { fetchLineWeekly_(ss); } catch (err) { Logger.log('LINE週次変換率エラー: ' + err); }
  try { fetchWorryVerdict_(ss, token); } catch (err) { Logger.log('勝ち悩み判定エラー: ' + err); }
  buildLeadJoin_(ss);
  try { if (typeof internalDailyReport_ === 'function') internalDailyReport_(); } catch (err) { Logger.log('日報通知エラー: ' + err); }
  buildSummary_(ss);
  // 計測拡張（アーカイブ・流入元/デバイス/ランディング・クエリ×ページ・URL検査）
  var extra = null;
  try { extra = dailyAnalyticsExtra_(); } catch (err) { Logger.log('計測拡張エラー: ' + err); }
  Logger.log('GA4日次: ' + n1 + '行 / GSC日次: ' + n2 + '行 / GSCクエリ: ' + n3 + '行');
  Logger.log('GA4ページ別: ' + n4 + '行 / GSCページ別: ' + n5 + '行 / LP日次: ' + n6 + '行 / GA4イベント日次: ' + n7 + '行 / 内訳日次: ' + n8 + '行');
  Logger.log('計測シート: ' + ss.getUrl());
  return { sheetId: ss.getId(), extra: extra };
}

function getMeasureSheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('MEASURE_SHEET_ID');
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  var ss = SpreadsheetApp.create('エージェントエール計測（テスト）');
  props.setProperty('MEASURE_SHEET_ID', ss.getId());
  return ss;
}

function getSaToken_() {
  var key = JSON.parse(PropertiesService.getScriptProperties().getProperty('GA4_SA_KEY'));
  var now = Math.floor(Date.now() / 1000);
  var header = { alg: 'RS256', typ: 'JWT' };
  var claim = {
    iss: key.client_email,
    scope: 'https://www.googleapis.com/auth/analytics.readonly https://www.googleapis.com/auth/webmasters.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600, iat: now
  };
  var enc = function (o) { return Utilities.base64EncodeWebSafe(JSON.stringify(o)).replace(/=+$/, ''); };
  var unsigned = enc(header) + '.' + enc(claim);
  var sig = Utilities.computeRsaSha256Signature(unsigned, key.private_key);
  var jwt = unsigned + '.' + Utilities.base64EncodeWebSafe(sig).replace(/=+$/, '');
  var res = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', {
    method: 'post',
    payload: { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt },
    muteHttpExceptions: true
  });
  var body = JSON.parse(res.getContentText());
  if (!body.access_token) throw new Error('SAトークン取得失敗: ' + res.getContentText());
  return body.access_token;
}

function writeTab_(ss, name, header, rows) {
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.clear();
  sh.getRange(1, 1, 1, header.length).setValues([header]);
  if (rows.length) sh.getRange(2, 1, rows.length, header.length).setValues(rows);
  return rows.length;
}

function fetchGa4Daily_(ss, token) {
  var end = new Date(); var start = new Date(Date.now() - 27 * 86400000);
  var fmt = function (d) { return Utilities.formatDate(d, 'Asia/Tokyo', 'yyyy-MM-dd'); };
  var payload = {
    dateRanges: [{ startDate: fmt(start), endDate: fmt(end) }],
    dimensions: [{ name: 'date' }],
    metrics: [{ name: 'sessions' }, { name: 'totalUsers' }, { name: 'screenPageViews' }, { name: 'keyEvents' },
      { name: 'newUsers' }, { name: 'engagedSessions' }, { name: 'engagementRate' },
      { name: 'averageSessionDuration' }, { name: 'screenPageViewsPerSession' }],
    orderBys: [{ dimension: { dimensionName: 'date' } }]
  };
  var res = UrlFetchApp.fetch('https://analyticsdata.googleapis.com/v1beta/properties/' + ANALYTICS_PROP_ID_ + ':runReport', {
    method: 'post', contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify(payload), muteHttpExceptions: true
  });
  var body = JSON.parse(res.getContentText());
  if (body.error) throw new Error('GA4 API: ' + res.getContentText());
  var rows = (body.rows || []).map(function (r) {
    var d = r.dimensionValues[0].value;
    return [d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6, 8)]
      .concat(r.metricValues.map(function (m) { return Number(m.value); }));
  });
  return writeTab_(ss, 'GA4日次', ['日付', 'セッション', 'ユーザー', '表示回数', 'キーイベント',
    '新規ユーザー', 'エンゲージ済みセッション', 'エンゲージ率', '平均セッション時間(秒)', 'セッションあたり表示回数'], rows);
}

function gscQuery_(token, payload) {
  var res = UrlFetchApp.fetch('https://www.googleapis.com/webmasters/v3/sites/' + encodeURIComponent(GSC_SITE_) + '/searchAnalytics/query', {
    method: 'post', contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify(payload), muteHttpExceptions: true
  });
  var body = JSON.parse(res.getContentText());
  if (body.error) throw new Error('GSC API: ' + res.getContentText());
  return body.rows || [];
}

function fetchGscDaily_(ss, token) {
  var end = new Date(); var start = new Date(Date.now() - 27 * 86400000);
  var fmt = function (d) { return Utilities.formatDate(d, 'Asia/Tokyo', 'yyyy-MM-dd'); };
  var rows = gscQuery_(token, { startDate: fmt(start), endDate: fmt(end), dimensions: ['date'], rowLimit: 100 })
    .map(function (r) { return [r.keys[0], r.clicks, r.impressions, Math.round(r.ctr * 10000) / 100, Math.round(r.position * 10) / 10]; });
  return writeTab_(ss, 'サチコ日次', ['日付', 'クリック', '表示', 'CTR(%)', '平均順位'], rows);
}

function fetchGscQuery_(ss, token) {
  var end = new Date(); var start = new Date(Date.now() - 27 * 86400000);
  var fmt = function (d) { return Utilities.formatDate(d, 'Asia/Tokyo', 'yyyy-MM-dd'); };
  var rows = gscQuery_(token, { startDate: fmt(start), endDate: fmt(end), dimensions: ['query'], rowLimit: 100 })
    .map(function (r) { return [r.keys[0], r.clicks, r.impressions, Math.round(r.ctr * 10000) / 100, Math.round(r.position * 10) / 10]; });
  return writeTab_(ss, 'サチコ検索クエリ', ['検索クエリ', 'クリック', '表示', 'CTR(%)', '平均順位'], rows);
}

function ga4Report_(token, payload) {
  var res = UrlFetchApp.fetch('https://analyticsdata.googleapis.com/v1beta/properties/' + ANALYTICS_PROP_ID_ + ':runReport', {
    method: 'post', contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify(payload), muteHttpExceptions: true
  });
  var body = JSON.parse(res.getContentText());
  if (body.error) throw new Error('GA4 API: ' + res.getContentText());
  return body.rows || [];
}

function fetchGa4Pages_(ss, token) {
  var end = new Date(); var start = new Date(Date.now() - 27 * 86400000);
  var fmt = function (d) { return Utilities.formatDate(d, 'Asia/Tokyo', 'yyyy-MM-dd'); };
  var rows = ga4Report_(token, {
    dateRanges: [{ startDate: fmt(start), endDate: fmt(end) }],
    dimensions: [{ name: 'pagePath' }],
    metrics: [{ name: 'screenPageViews' }, { name: 'sessions' }, { name: 'keyEvents' },
      { name: 'totalUsers' }, { name: 'newUsers' }, { name: 'engagedSessions' }, { name: 'engagementRate' }],
    orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
    limit: 50
  }).map(function (r) {
    return [r.dimensionValues[0].value].concat(r.metricValues.map(function (m) { return Number(m.value); }));
  });
  return writeTab_(ss, 'GA4ページ別', ['ページ', '表示回数', 'セッション', 'キーイベント', 'ユーザー', '新規ユーザー', 'エンゲージ済みセッション', 'エンゲージ率'], rows);
}

function fetchGscPages_(ss, token) {
  var end = new Date(); var start = new Date(Date.now() - 27 * 86400000);
  var fmt = function (d) { return Utilities.formatDate(d, 'Asia/Tokyo', 'yyyy-MM-dd'); };
  var rows = gscQuery_(token, { startDate: fmt(start), endDate: fmt(end), dimensions: ['page'], rowLimit: 100 })
    .map(function (r) { return [String(r.keys[0]).replace('https://agentyell.jp', ''), r.clicks, r.impressions, Math.round(r.ctr * 10000) / 100, Math.round(r.position * 10) / 10]; });
  return writeTab_(ss, 'サチコページ別', ['ページ', 'クリック', '表示', 'CTR(%)', '平均順位'], rows);
}

// LP日次: 10本のLPについて 日×LP で GA4（セッション・表示・ユーザー・lp_cta）とサチコを集計
// lp_cta はカスタムディメンション（パラメータ lp / position）で引く。登録直後でデータが無い・
// ディメンション未反映の間はAPIエラーになり得るため、その取得だけ個別に握って0のまま進める。
var LP_PATHS_ = ['/lp/kaitori/', '/lp/zeikin/', '/lp/urenai/', '/lp/sozoku/', '/lp/satei/', '/lp/kawanishi/', '/lp/norikae/',
  '/lp/buy-japan/', '/lp/buy-japan/zh/', '/lp/buy-japan/ko/'];
// lp_cta の lp パラメータ → ページパス。通常は '/lp/' + lp + '/' で一致するが、
// 外国人買主LPはパラメータ（buy-japan-en 等）とパスが一致しないため個別に対応づける。
var LP_CTA_PATH_MAP_ = {
  'buy-japan-en': '/lp/buy-japan/',
  'buy-japan-zh': '/lp/buy-japan/zh/',
  'buy-japan-ko': '/lp/buy-japan/ko/'
};

function fetchLpDaily_(ss, token) {
  var end = new Date(); var start = new Date(Date.now() - 27 * 86400000);
  var fmt = function (d) { return Utilities.formatDate(d, 'Asia/Tokyo', 'yyyy-MM-dd'); };
  var s = fmt(start), e = fmt(end);
  var data = {};
  function blank() { return { sess: 0, views: 0, users: 0, cta: 0, fv: 0, mid: 0, end: 0, other: 0, clicks: 0, imps: 0 }; }
  function ensure(d, p) {
    var k = d + '|' + p;
    if (!data[k]) data[k] = blank();
    return data[k];
  }
  function ymd(d) { return d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6, 8); }
  // GA4: 日×ページ（/lp/ 配下のみ）
  try {
    ga4Report_(token, {
      dateRanges: [{ startDate: s, endDate: e }],
      dimensions: [{ name: 'date' }, { name: 'pagePath' }],
      metrics: [{ name: 'sessions' }, { name: 'screenPageViews' }, { name: 'totalUsers' }],
      dimensionFilter: { filter: { fieldName: 'pagePath', stringFilter: { matchType: 'BEGINS_WITH', value: '/lp/' } } },
      limit: 1000
    }).forEach(function (r) {
      var p = r.dimensionValues[1].value;
      if (LP_PATHS_.indexOf(p) < 0) return;
      var o = ensure(ymd(r.dimensionValues[0].value), p);
      o.sess = Number(r.metricValues[0].value); o.views = Number(r.metricValues[1].value); o.users = Number(r.metricValues[2].value);
    });
  } catch (err) { Logger.log('LP日次 GA4ページ取得エラー: ' + err); }
  // GA4: lp_cta イベントを 日×lp×position で（lp パラメータはスラッグ。パスに組み立てて突合）
  try {
    ga4Report_(token, {
      dateRanges: [{ startDate: s, endDate: e }],
      dimensions: [{ name: 'date' }, { name: 'customEvent:lp' }, { name: 'customEvent:position' }],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: { filter: { fieldName: 'eventName', stringFilter: { matchType: 'EXACT', value: 'lp_cta' } } },
      limit: 1000
    }).forEach(function (r) {
      var lpParam = r.dimensionValues[1].value;
      var p = LP_CTA_PATH_MAP_[lpParam] || ('/lp/' + lpParam + '/');
      if (LP_PATHS_.indexOf(p) < 0) return;
      var o = ensure(ymd(r.dimensionValues[0].value), p);
      var n = Number(r.metricValues[0].value), pos = r.dimensionValues[2].value;
      o.cta += n;
      if (pos === 'fv') o.fv += n; else if (pos === 'middle') o.mid += n; else if (pos === 'end') o.end += n; else o.other += n;
    });
  } catch (err) { Logger.log('LP日次 lp_cta取得エラー（計測が始まるまでは正常）: ' + err); }
  // サチコ: 日×ページからLP分だけ抽出
  try {
    gscQuery_(token, { startDate: s, endDate: e, dimensions: ['date', 'page'], rowLimit: 5000,
      dimensionFilterGroups: [{ filters: [{ dimension: 'page', operator: 'contains', expression: '/lp/' }] }] }).forEach(function (r) {
      var p = String(r.keys[1]).replace('https://agentyell.jp', '');
      if (LP_PATHS_.indexOf(p) < 0) return;
      var o = ensure(r.keys[0], p);
      o.clicks = r.clicks; o.imps = r.impressions;
    });
  } catch (err) { Logger.log('LP日次 サチコ取得エラー: ' + err); }
  // 直近28日 × 10LP の全行を書く（データが無い日・LPも0で埋め、タブと列は常に存在させる）
  var rows = [];
  for (var i = 27; i >= 0; i--) {
    var d = fmt(new Date(Date.now() - i * 86400000));
    LP_PATHS_.forEach(function (p) {
      var o = data[d + '|' + p] || blank();
      rows.push([d, p, o.sess, o.views, o.users, o.cta, o.fv, o.mid, o.end, o.other, o.clicks, o.imps]);
    });
  }
  return writeTab_(ss, 'LP日次', ['日付', 'LP', 'セッション', '表示回数', 'ユーザー', 'lp_cta合計', 'lp_cta_fv', 'lp_cta_middle', 'lp_cta_end', 'lp_cta_その他', 'サチコクリック', 'サチコ表示'], rows);
}

// イベント日次: 主要イベント（査定完了・折り返し送信・電話/LINE/メールタップ等）を 日×イベント名 で集計。
// eventCount は GA4 のキーイベント登録が無くても取得できる（キーイベント登録は概要の「キーイベント」
// 合計や GA4 管理画面のコンバージョン表示にだけ必要）。28日×対象イベントを0埋めで書く。
var EVENT_NAMES_ = ['assess_complete', 'callback_submit', 'phone_tap', 'line_tap', 'mail_tap', 'lp_cta', 'lp_district_select', 'lp_quiz_complete',
  // 2026-12-11 計測最大活用で追加（track.js / diag.js / form 等）
  'cta_click', 'links_click', 'sns_click', 'diag', 'district_search', 'district_calc', 'geo_locate',
  'section_view', 'scroll_depth', 'video_play', 'faq_open',
  'offhours_banner_view', 'offhours_cta_click', 'offhours_banner_close',
  'form_start', 'form_section_view', 'form_field_focus', 'form_field_complete',
  'form_submit_click', 'form_submit', 'form_submit_error', 'form_abandon', 'assess_result_view', 'funnel_landing',
  'taiken_view', 'taiken_submit', 'taiken_complete', 'taiken_no_amount', 'taiken_error', 'taiken_timeout'];

function fetchGa4Events_(ss, token) {
  var end = new Date(); var start = new Date(Date.now() - 27 * 86400000);
  var fmt = function (d) { return Utilities.formatDate(d, 'Asia/Tokyo', 'yyyy-MM-dd'); };
  var data = {};
  try {
    ga4Report_(token, {
      dateRanges: [{ startDate: fmt(start), endDate: fmt(end) }],
      dimensions: [{ name: 'date' }, { name: 'eventName' }],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: { filter: { fieldName: 'eventName', inListFilter: { values: EVENT_NAMES_ } } },
      limit: 10000
    }).forEach(function (r) {
      var ev = r.dimensionValues[1].value;
      if (EVENT_NAMES_.indexOf(ev) < 0) return;
      var d = r.dimensionValues[0].value;
      data[d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6, 8) + '|' + ev] = Number(r.metricValues[0].value);
    });
  } catch (err) { Logger.log('GA4イベント日次 取得エラー: ' + err); }
  var rows = [];
  for (var i = 27; i >= 0; i--) {
    var d = fmt(new Date(Date.now() - i * 86400000));
    EVENT_NAMES_.forEach(function (ev) { rows.push([d, ev, data[d + '|' + ev] || 0]); });
  }
  return writeTab_(ss, 'GA4イベント日次', ['日付', 'イベント', '件数'], rows);
}

// イベント×カスタムディメンションの日次内訳（CTA別・診断ステップ別・フォーム項目別）。
// customEvent:<param> は GA4 管理画面でカスタムディメンション登録（イベントスコープ）
// されるまで API エラーになるため、取得失敗時はヘッダーだけ書いて次へ進む
// （登録後は自動で埋まる。lp_cta と同じ扱い）。
function fetchEventDim_(ss, token, tab, dimLabel, specs) {
  var end = new Date(); var start = new Date(Date.now() - 27 * 86400000);
  var fmt = function (d) { return Utilities.formatDate(d, 'Asia/Tokyo', 'yyyy-MM-dd'); };
  var rows = [];
  specs.forEach(function (spec) {
    try {
      ga4Report_(token, {
        dateRanges: [{ startDate: fmt(start), endDate: fmt(end) }],
        dimensions: [{ name: 'date' }, { name: 'customEvent:' + spec[1] }],
        metrics: [{ name: 'eventCount' }],
        dimensionFilter: { filter: { fieldName: 'eventName', stringFilter: { matchType: 'EXACT', value: spec[0] } } },
        limit: 1000
      }).forEach(function (r) {
        var d = r.dimensionValues[0].value;
        rows.push([d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6, 8), spec[0],
          r.dimensionValues[1].value, Number(r.metricValues[0].value)]);
      });
    } catch (err) { Logger.log(tab + ' ' + spec[0] + ' 取得エラー（カスタムディメンション未登録の間は正常）: ' + err); }
  });
  rows.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : b[3] - a[3]; });
  return writeTab_(ss, tab, ['日付', 'イベント', dimLabel, '件数'], rows);
}

function fetchGa4Breakdowns_(ss, token) {
  var n = 0;
  n += fetchEventDim_(ss, token, 'CTA別日次', 'track（導線）', [['cta_click', 'track']]);
  n += fetchEventDim_(ss, token, '診断ステップ日次', 'diag_step', [['diag', 'diag_step']]);
  n += fetchEventDim_(ss, token, 'フォーム項目日次', '項目', [
    ['form_field_focus', 'field'], ['form_field_complete', 'field'], ['form_abandon', 'last_field']]);
  n += fetchEventDim_(ss, token, '導線配置日次', 'placement/network/section等', [
    ['phone_tap', 'placement'], ['line_tap', 'placement'], ['sns_click', 'network'],
    ['district_search', 'result'], ['section_view', 'section']]);
  return n;
}

// 反響ひも付け: 査定ログを日別・地区別に集計（広告の配信先判断と効果測定の土台）
function buildLeadJoin_(ss) {
  var main = SpreadsheetApp.openById(SS_ID);
  var sh = main.getSheetByName('AI査定フォーム回答ログ');
  if (!sh || sh.getLastRow() < 2) {
    writeTab_(ss, '反響_日別', ['日付', '査定数', '問い合わせ数'], []);
    writeTab_(ss, '反響_地区別', ['市区町村_地区', '査定数', '問い合わせ数'], []);
    return;
  }
  // 備考(S列)まで読む。動作確認の行は実反響ではないので集計から外す
  // （2026-12-13: 12-12の査定11件は全て社内検証で、実顧客は0件だった）
  var vals = sh.getRange(2, 1, sh.getLastRow() - 1, 19).getValues();
  var cutoff = Date.now() - 28 * 86400000;
  var byDay = {}, byDist = {};
  vals.forEach(function (r) {
    var t = r[0] instanceof Date ? r[0].getTime() : new Date(String(r[0]).replace(/\//g, '-')).getTime();
    if (!(t >= cutoff)) return;
    if (String(r[1]) === 'テスト' || /動作確認|本番確認/.test(String(r[18] || ''))) return;
    // 氏名サンプル・内部メール等の検証行も外す（LINE管理の集計と同じ判定。2026-12-16精査）
    if (typeof lineAdminIsSample_ === 'function' && lineAdminIsSample_(r[12], r[13], r[14], '', null)) return;
    var day = Utilities.formatDate(new Date(t), 'Asia/Tokyo', 'yyyy-MM-dd');
    var inq = String(r[1]) === '問い合わせ' ? 1 : 0;
    // 地区の表記ゆれを寄せる（兵庫県川西市_清和台西 と 川西市_清和台西、川辺郡猪名川町 と 猪名川町）
    var dist = String(r[2] || '（不明）')
      .replace(/^(北海道|東京都|京都府|大阪府|.{2,3}県)/, '')
      .replace(/^.{1,5}郡(?=.+[町村]_)/, '');
    if (!byDay[day]) byDay[day] = [0, 0];
    byDay[day][0]++; byDay[day][1] += inq;
    if (!byDist[dist]) byDist[dist] = [0, 0];
    byDist[dist][0]++; byDist[dist][1] += inq;
  });
  var dayRows = Object.keys(byDay).sort().map(function (k) { return [k, byDay[k][0], byDay[k][1]]; });
  var distRows = Object.keys(byDist).map(function (k) { return [k, byDist[k][0], byDist[k][1]]; })
    .sort(function (a, b) { return b[1] - a[1]; });
  writeTab_(ss, '反響_日別', ['日付', '査定数', '問い合わせ数'], dayRows);
  writeTab_(ss, '反響_地区別', ['市区町村_地区', '査定数', '問い合わせ数'], distRows);
}

function tabValues_(ss, name) {
  var sh = ss.getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues();
}

// セル値は Sheets の自動変換で Date 型になることがあるため、日付比較の前に yyyy-MM-dd 文字列へ正規化する
function normDate_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Tokyo', 'yyyy-MM-dd');
  return String(v).slice(0, 10);
}

// 概要ダッシュボード: 主要指標の 昨日/7日/28日 とトップ5
function buildSummary_(ss) {
  var fmt = function (d) { return Utilities.formatDate(d, 'Asia/Tokyo', 'yyyy-MM-dd'); };
  var yday = fmt(new Date(Date.now() - 86400000));
  var d7 = fmt(new Date(Date.now() - 7 * 86400000)); // 直近7日=昨日を含む7日分（当日は未確定のため含めない）
  var d28 = fmt(new Date(Date.now() - 28 * 86400000)); // 直近28日=昨日を含む28日分
  var ga = tabValues_(ss, 'GA4日次'), gs = tabValues_(ss, 'サチコ日次'), ld = tabValues_(ss, '反響_日別');
  // GSCは2〜3日遅延するため「昨日」列はサチコの最新確定日で集計する（0表示の誤読防止）
  var gsLatest = gs.reduce(function (m, r) { var d = normDate_(r[0]); return d > m ? d : m; }, '');
  // GSCは遅延するため直近7日/28日も最新確定日を終端に数える
  var gs7 = gsLatest ? fmt(new Date(new Date(gsLatest + 'T00:00:00+09:00').getTime() - 6 * 86400000)) : d7;
  var gs28 = gsLatest ? fmt(new Date(new Date(gsLatest + 'T00:00:00+09:00').getTime() - 27 * 86400000)) : d28;
  function agg(data, col, from, exact, to) {
    var s = 0;
    data.forEach(function (r) {
      var d = normDate_(r[0]);
      // 非exactは from〜to（既定は昨日）の閉区間。当日未確定分を含めると8日/29日分になる（2026-12-18修正）
      if (exact ? d === from : (d >= from && d <= (to || yday))) s += Number(r[col]) || 0;
    });
    return s;
  }
  var evData = tabValues_(ss, 'GA4イベント日次');
  function aggEvent(name, from, exact) {
    var s = 0;
    evData.forEach(function (r) {
      if (String(r[1]) !== name) return;
      var d = normDate_(r[0]);
      if (exact ? d === from : (d >= from && d <= yday)) s += Number(r[2]) || 0;
    });
    return s;
  }
  var rows = [['指標', '昨日', '直近7日', '直近28日']];
  [['GA4 セッション', ga, 1], ['GA4 ユーザー', ga, 2], ['GA4 表示回数', ga, 3], ['GA4 キーイベント', ga, 4],
   ['サチコ クリック（最新日）', gs, 1], ['サチコ 表示（最新日）', gs, 2],
   ['査定数（無記名含む）', ld, 1], ['問い合わせ数', ld, 2]].forEach(function (spec) {
    var exactDay = spec[1] === gs ? gsLatest : yday;
    var isGs = spec[1] === gs;
    rows.push([spec[0], agg(spec[1], spec[2], exactDay, true),
      agg(spec[1], spec[2], isGs ? gs7 : d7, false, isGs ? gsLatest : yday),
      agg(spec[1], spec[2], isGs ? gs28 : d28, false, isGs ? gsLatest : yday)]);
  });
  rows.push(['電話タップ（GA4イベント）', aggEvent('phone_tap', yday, true), aggEvent('phone_tap', d7, false), aggEvent('phone_tap', d28, false)]);
  rows.push(['LINEタップ（GA4イベント）', aggEvent('line_tap', yday, true), aggEvent('line_tap', d7, false), aggEvent('line_tap', d28, false)]);
  [['査定フォーム開始（form_start）', 'form_start'], ['査定フォーム離脱（form_abandon）', 'form_abandon'],
   ['診断シート操作（diag）', 'diag'], ['CTAクリック（cta_click）', 'cta_click'],
   ['地区検索（district_search）', 'district_search'], ['SNSタップ（sns_click）', 'sns_click'],
   ['営業時間外バナー表示', 'offhours_banner_view']].forEach(function (spec) {
    rows.push([spec[0], aggEvent(spec[1], yday, true), aggEvent(spec[1], d7, false), aggEvent(spec[1], d28, false)]);
  });
  rows.push(['', '', '', '']);
  rows.push(['ページ別トップ5（表示回数）', '', '', '']);
  tabValues_(ss, 'GA4ページ別').slice(0, 5).forEach(function (r) { rows.push([r[0], r[1], '', '']); });
  rows.push(['', '', '', '']);
  rows.push(['検索クエリ トップ5（クリック）', '', '', '']);
  tabValues_(ss, 'サチコ検索クエリ').slice().sort(function (a, b) {
    return (Number(b[1]) || 0) - (Number(a[1]) || 0) || (Number(b[2]) || 0) - (Number(a[2]) || 0);
  }).slice(0, 5).forEach(function (r) { rows.push([r[0], r[1], '', '']); });
  rows.push(['', '', '', '']);
  rows.push(['地区別 査定トップ5', '', '', '']);
  tabValues_(ss, '反響_地区別').slice(0, 5).forEach(function (r) { rows.push([r[0], r[1], '', '']); });
  var sh = ss.getSheetByName('概要') || ss.insertSheet('概要', 0);
  sh.clear();
  sh.getRange(1, 1, rows.length, 4).setValues(rows);
}

// ===== 投稿別漏斗（2026-12-12）プロフィール遷移→リンククリック→LINE追加→査定開始 =====
// 読み方と限界（正直に）:
// - プロフィール遷移は Instagram インサイト側の指標で GA4/GAS からは取れない。
//   日次ループ（instagram-cli insights）が「投稿インサイト入力」タブへ転記する前提で、
//   このタブは集計側では絶対に消さない（無ければヘッダーだけ作る）。
// - リンククリック以降は GA4 のセッションUTM（utm_content=投稿ID）で投稿別に分かれる。
//   ただしプロフィールリンクは全投稿共通の1本なので、プロフィール経由は投稿IDなし
//   （utm_content=(not set)）に集まる。投稿別に割れるのは、ストーリーのリンク
//   スタンプやコメント欄など投稿ごとに貼れる場所へ utm_content 付きリンクを
//   置いた場合だけ（scripts/utm-link.js で生成）。
// - LINE追加（follow）は LINE webhook に流入経路が含まれないため投稿別には割れない。
//   「LINE全体」行に実測全体数を出し、投稿別は line_tap（タップ意図）で読む。
var FUNNEL_EVENTS_ = ['funnel_landing', 'links_click', 'line_tap', 'phone_tap', 'form_start', 'assess_complete'];

function ensureIgInputTab_(ss) {
  var sh = ss.getSheetByName('投稿インサイト入力');
  if (!sh) {
    sh = ss.insertSheet('投稿インサイト入力');
    sh.getRange(1, 1, 1, 8).setValues([['日付', '投稿ID', 'プロフィール遷移', 'リンクタップ', 'リーチ', '表示回数', '保存', 'シェア']]);
  }
  return sh;
}

// 純粋集計（テスト可能）: GA4行・links表示行・LINE日別・IG入力行 → 漏斗行
// gaRows: [日付, source, medium, campaign, content, event, 件数]
// linksRows: [日付, source, medium, campaign, content, 表示回数]
// lineAgg: { '日付|イベント': 件数 } / igRows: [日付, 投稿ID, プロフィール遷移, ...]
function buildFunnelRows_(gaRows, linksRows, lineAgg, igRows) {
  var byKey = {};
  function ensure(date, post, source) {
    var k = date + '|' + post + '|' + source;
    if (!byKey[k]) byKey[k] = { date: date, post: post, source: source, profile: '', linksView: 0,
      linkClick: 0, lineTap: 0, formStart: 0, assessComplete: 0, landing: 0 };
    return byKey[k];
  }
  function postOf(content) {
    var c = String(content || '');
    return (c && c !== '(not set)') ? c : '(投稿IDなし)';
  }
  (gaRows || []).forEach(function (r) {
    var o = ensure(r[0], postOf(r[4]), String(r[1] || '(not set)'));
    var n = Number(r[6]) || 0;
    if (r[5] === 'funnel_landing') o.landing += n;
    else if (r[5] === 'links_click') o.linkClick += n;
    else if (r[5] === 'line_tap') o.lineTap += n;
    else if (r[5] === 'form_start') o.formStart += n;
    else if (r[5] === 'assess_complete') o.assessComplete += n;
  });
  (linksRows || []).forEach(function (r) {
    ensure(r[0], postOf(r[4]), String(r[1] || '(not set)')).linksView += Number(r[5]) || 0;
  });
  (igRows || []).forEach(function (r) {
    if (!r[0] || !r[1]) return;
    // IG入力は流入元を問わず同日・同投稿の行へ合流させる（無ければ instagram 行を作る）
    var d = normDate_(r[0]), post = String(r[1]), found = null;
    Object.keys(byKey).forEach(function (k) {
      if (byKey[k].date === d && byKey[k].post === post) found = byKey[k];
    });
    (found || ensure(d, post, 'instagram')).profile = Number(r[2]) || 0;
  });
  var rows = Object.keys(byKey).sort().map(function (k) {
    var o = byKey[k];
    return [o.date, '投稿別', o.post, o.source, o.profile, o.landing, o.linksView, o.linkClick,
      o.lineTap, '', o.formStart, o.assessComplete, 'LINE追加は投稿別に割れない（LINE全体行）'];
  });
  var lineDates = {};
  Object.keys(lineAgg || {}).forEach(function (k) { lineDates[k.split('|')[0]] = true; });
  Object.keys(lineDates).sort().forEach(function (d) {
    rows.push([d, 'LINE全体', '(全体)', 'line', '', '', '', '', '',
      lineAgg[d + '|line_follow'] || 0,
      lineAgg[d + '|line_assess_start'] || 0,
      lineAgg[d + '|line_assess_complete'] || 0,
      'LINE webhook実測（流入経路は取得不可）・ブロック解除含む']);
  });
  rows.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : (a[1] < b[1] ? -1 : 1); });
  return rows;
}

function fetchFunnelDaily_(ss, token) {
  var end = new Date(); var start = new Date(Date.now() - 27 * 86400000);
  var fmt = function (d) { return Utilities.formatDate(d, 'Asia/Tokyo', 'yyyy-MM-dd'); };
  var ymd = function (d) { return d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6, 8); };
  var gaRows = [], linksRows = [];
  try {
    ga4Report_(token, {
      dateRanges: [{ startDate: fmt(start), endDate: fmt(end) }],
      dimensions: [{ name: 'date' }, { name: 'sessionSource' }, { name: 'sessionMedium' },
        { name: 'sessionCampaignName' }, { name: 'sessionManualAdContent' }, { name: 'eventName' }],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: { filter: { fieldName: 'eventName', inListFilter: { values: FUNNEL_EVENTS_ } } },
      limit: 5000
    }).forEach(function (r) {
      var d = r.dimensionValues;
      gaRows.push([ymd(d[0].value), d[1].value, d[2].value, d[3].value, d[4].value, d[5].value,
        Number(r.metricValues[0].value)]);
    });
  } catch (err) { Logger.log('投稿別漏斗 GA4イベント取得エラー: ' + err); }
  try {
    ga4Report_(token, {
      dateRanges: [{ startDate: fmt(start), endDate: fmt(end) }],
      dimensions: [{ name: 'date' }, { name: 'sessionSource' }, { name: 'sessionMedium' },
        { name: 'sessionCampaignName' }, { name: 'sessionManualAdContent' }],
      metrics: [{ name: 'screenPageViews' }],
      dimensionFilter: { filter: { fieldName: 'pagePath', stringFilter: { matchType: 'EXACT', value: '/links/' } } },
      limit: 5000
    }).forEach(function (r) {
      var d = r.dimensionValues;
      linksRows.push([ymd(d[0].value), d[1].value, d[2].value, d[3].value, d[4].value,
        Number(r.metricValues[0].value)]);
    });
  } catch (err) { Logger.log('投稿別漏斗 links表示取得エラー: ' + err); }
  // LINE漏斗ログ（本番シート側。テスト環境ではテストシートを指す）
  var lineAgg = {};
  try {
    var main = SpreadsheetApp.openById(SS_ID);
    var sh = main.getSheetByName('LINE漏斗ログ');
    if (sh && sh.getLastRow() >= 2) {
      var cutoff = Date.now() - 28 * 86400000;
      sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(function (r) {
        var t = r[0] instanceof Date ? r[0].getTime() : new Date(String(r[0]).replace(/\//g, '-')).getTime();
        if (!(t >= cutoff)) return;
        var k = Utilities.formatDate(new Date(t), 'Asia/Tokyo', 'yyyy-MM-dd') + '|' + String(r[1]);
        lineAgg[k] = (lineAgg[k] || 0) + 1;
      });
    }
  } catch (err) { Logger.log('投稿別漏斗 LINEログ取得エラー: ' + err); }
  var igRows = [];
  try { igRows = tabValues_(ss, '投稿インサイト入力'); } catch (err) {}
  ensureIgInputTab_(ss);
  var rows = buildFunnelRows_(gaRows, linksRows, lineAgg, igRows);
  return writeTab_(ss, '投稿別漏斗日次',
    ['日付', '区分', '投稿ID(utm_content)', '流入元', 'プロフィール遷移(IG入力)', '投稿リンク着地',
     'links表示', 'リンククリック', 'LINEタップ', 'LINE追加', '査定開始', '査定完了', '備考'], rows);
}

// ===== LINE週次変換率（2026-12-13）追加→相談開始 =====
// 「LINE漏斗ログ」（日時/イベント/ユーザーハッシュ/メモ。生IDは残していない）
// 全期間を月曜始まりの週で集計し、計測シート「LINE週次変換率」へ書く。
// 変換率はコホート方式: その週に初めて友だち追加した人のうち、追加日以降に
// 相談開始（line_consult_start）した人の割合。直近の週は相談が後日になる分
// だけ過小に出る（未成熟）ので、確定値として読まないこと。
// 同週内の相談開始ユニークも併記する（追加が前週以前の人の相談を含む）。
function lineWeekStart_(ymd) {
  var p = String(ymd).split('-');
  var t = Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  var dow = new Date(t).getUTCDay(); // 0=日
  var back = (dow + 6) % 7; // 月曜まで戻る日数
  return new Date(t - back * 86400000).toISOString().slice(0, 10);
}
function lineAddDays_(ymd, n) {
  var p = String(ymd).split('-');
  var t = Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2])) + n * 86400000;
  return new Date(t).toISOString().slice(0, 10);
}

// 純粋集計（テスト可能）: logRows = [[yyyy-MM-dd, イベント, ハッシュ], ...]
function buildLineWeeklyRows_(logRows) {
  var weeks = {}, firstFollow = {}, consultDates = {};
  function wk(ymd) {
    var w = lineWeekStart_(ymd);
    if (!weeks[w]) weeks[w] = { follow: 0, followU: {}, consult: 0, consultU: {},
      check: 0, checkU: {}, assessStartU: {}, assessDoneU: {}, unfollow: 0,
      cohort: {}, converted: {} };
    return weeks[w];
  }
  (logRows || []).forEach(function (r) {
    var ymd = String(r[0] || ''), ev = String(r[1] || ''), hash = String(r[2] || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd) || !ev) return;
    var o = wk(ymd);
    if (ev === 'line_follow') {
      o.follow++; if (hash) o.followU[hash] = true;
      if (hash && (!firstFollow[hash] || ymd < firstFollow[hash])) firstFollow[hash] = ymd;
    } else if (ev === 'line_consult_start') {
      o.consult++; if (hash) { o.consultU[hash] = true;
        (consultDates[hash] = consultDates[hash] || []).push(ymd); }
    } else if (ev === 'line_check_submit') {
      o.check++; if (hash) o.checkU[hash] = true;
    } else if (ev === 'line_assess_start') { if (hash) o.assessStartU[hash] = true; }
    else if (ev === 'line_assess_complete') { if (hash) o.assessDoneU[hash] = true; }
    else if (ev === 'line_unfollow') { o.unfollow++; }
  });
  Object.keys(firstFollow).forEach(function (hash) {
    var o = wk(firstFollow[hash]);
    o.cohort[hash] = true;
    var ds = consultDates[hash] || [];
    for (var i = 0; i < ds.length; i++) {
      if (ds[i] >= firstFollow[hash]) { o.converted[hash] = true; break; }
    }
  });
  var keys = Object.keys(weeks).sort();
  return keys.map(function (w, idx) {
    var o = weeks[w];
    var n = function (set) { return Object.keys(set).length; };
    var cohort = n(o.cohort), conv = n(o.converted);
    return [w, lineAddDays_(w, 6), o.follow, n(o.followU), o.consult, n(o.consultU),
      o.check, n(o.checkU), n(o.assessStartU), n(o.assessDoneU), o.unfollow,
      cohort, conv, cohort ? Math.round(conv / cohort * 1000) / 10 : '',
      idx === keys.length - 1 ? '直近週は未成熟（相談が後日になる分だけ変換率は過小）' : ''];
  });
}

function fetchLineWeekly_(ss) {
  var logRows = [];
  var main = SpreadsheetApp.openById(SS_ID);
  var sh = main.getSheetByName('LINE漏斗ログ');
  if (sh && sh.getLastRow() >= 2) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues().forEach(function (r) {
      var t = r[0] instanceof Date ? r[0].getTime()
        : new Date(String(r[0]).replace(/\//g, '-')).getTime();
      if (!t || isNaN(t)) return;
      logRows.push([Utilities.formatDate(new Date(t), 'Asia/Tokyo', 'yyyy-MM-dd'),
        String(r[1]), String(r[2] || '')]);
    });
  }
  return writeTab_(ss, 'LINE週次変換率',
    ['週開始(月)', '週終了(日)', 'LINE追加(件)', '追加ユニーク', '相談開始(件)',
     '相談開始ユニーク(同週)', 'チェック送信(件)', 'チェック送信ユニーク',
     '査定開始ユニーク', '査定完了ユニーク', 'ブロック(件)', '追加コホート人数',
     'うち相談開始人数', '変換率 追加→相談開始(%)', '備考'],
    buildLineWeeklyRows_(logRows));
}

// ===== 勝ち悩み判定（2026-12-14） =====
// LP到達→チェック→LINE/メール着地→相談を悩み別に並べ、小サンプルで断定しない判定を自動生成。
// 広告費は計測シート「勝ち悩み入力」へ手入力するとCPC/CPAも出す（自動集計で上書きしない）。
var WORRY_LPS_ = [
  ['sozoku-jikka','相続した実家'],['akiya-hochi','空き家を置いたまま'],
  ['urenai-ie','売れない家'],['zeikin-fuan','税金が不安'],
  ['akiya-kaitori','空き家買取'],['nimotsu-sonomama','荷物そのまま']
];
function worryPct_(a,b){ return b ? Math.round(a/b*1000)/10 : ''; }
function buildWorryVerdictRows_(stats) {
  stats = stats || {};
  var rows = WORRY_LPS_.map(function (spec) {
    var slug = spec[0], o = stats[slug] || {};
    var arrivals=+o.arrivals||0, checks=+o.checks||0, ctas=+o.ctas||0,
        handovers=+o.handovers||0, line=+o.line||0, consults=+o.consults||0,
        progress=+o.progress||0, spend=+o.spend||0, adClicks=+o.adClicks||0;
    var checkRate=worryPct_(checks,arrivals), ctaRate=worryPct_(ctas,checks),
        handRate=worryPct_(handovers,arrivals), consultRate=worryPct_(consults,handovers);
    var verdict, bottleneck, next;
    if (arrivals >= 150 && !ctas && !handovers) {
      verdict='要改善'; bottleneck='出口'; next='広告を増やさず、出口文・送る文例・電話恐怖対策を直す';
    } else if (consults >= 2 && handovers >= 3 && consultRate >= 20) {
      verdict='勝ち候補'; bottleneck='なし'; next='少額で到達を増やし、HP悩みページ昇格を検討';
    } else if (arrivals < 30) {
      verdict=consults ? '候補・要追跡' : 'データ不足';
      bottleneck='到達'; next=consults ? 'n=1で拡大せず、同じ導線で到達30まで集める' : 'まず到達30まで集める（判定はまだ）';
    } else if (arrivals >= 50 && checkRate !== '' && checkRate < 5) {
      verdict='要改善'; bottleneck='FV・悩み表現'; next='見出しとチェック項目を生活語に寄せる';
    } else if (checks >= 20 && ctaRate !== '' && ctaRate < 20) {
      verdict='要改善'; bottleneck='出口'; next='LINEで送る文例と「電話は希望時のみ」を前倒し';
    } else if (handovers >= 3 || consults >= 1) {
      verdict='候補'; bottleneck=consults?'相談化':'着地後';
      next=consults?'相談初回文と進捗カードを磨く':'着地後の次の一手と追いかけ間隔を見る';
    } else {
      verdict='様子見'; bottleneck=checks?'出口':'チェック';
      next='到達150か着地3件まで同条件で見る';
    }
    var confidence = arrivals>=150?'高':arrivals>=50?'中':arrivals>=30?'低':'判定不可';
    var score = Math.round((consults*40 + handovers*15 + line*8 + progress*5 + ctas*2 + checks*0.5 +
      (checkRate||0)*0.3 + (handRate||0)*1.5) * 10) / 10;
    return {slug:slug,label:spec[1],arrivals:arrivals,checks:checks,ctas:ctas,handovers:handovers,
      line:line,consults:consults,progress:progress,checkRate:checkRate,ctaRate:ctaRate,
      handRate:handRate,consultRate:consultRate,spend:spend,adClicks:adClicks,
      cpc:(spend&&adClicks)?Math.round(spend/adClicks):'',cpa:(spend&&handovers)?Math.round(spend/handovers):'',
      score:score,verdict:verdict,confidence:confidence,bottleneck:bottleneck,next:next};
  });
  rows.sort(function(a,b){return b.score-a.score || b.arrivals-a.arrivals;});
  return rows.map(function(o,i){ return [i+1,o.label,o.slug,o.verdict,o.confidence,o.score,o.arrivals,o.checks,o.checkRate,
    o.ctas,o.ctaRate,o.handovers,o.handRate,o.line,o.consults,o.consultRate,o.progress,
    o.spend||'',o.adClicks||'',o.cpc,o.cpa,o.bottleneck,o.next]; });
}
function ensureWorryInputTab_(ss) {
  var sh = ss.getSheetByName('勝ち悩み入力');
  if (!sh) {
    sh = ss.insertSheet('勝ち悩み入力');
    sh.getRange(1,1,1,5).setValues([['LP slug','悩み','広告費(円・28日)','広告クリック(28日)','メモ']]);
    sh.getRange(2,1,WORRY_LPS_.length,5).setValues(WORRY_LPS_.map(function(x){return [x[0],x[1],'','','広告を出したら入力。判定タブへ自動反映'];}));
    sh.setFrozenRows(1);
  }
  return sh;
}
function fetchWorryVerdict_(ss, token) {
  var stats = {}; WORRY_LPS_.forEach(function(x){stats[x[0]]={arrivals:0,checks:0,ctas:0,handovers:0,line:0,consults:0,progress:0,spend:0,adClicks:0};});
  var end=new Date(), start=new Date(Date.now()-27*86400000);
  var fmt=function(d){return Utilities.formatDate(d,'Asia/Tokyo','yyyy-MM-dd');};
  try {
    ga4Report_(token,{dateRanges:[{startDate:fmt(start),endDate:fmt(end)}],
      dimensions:[{name:'pagePath'}],metrics:[{name:'sessions'}],
      dimensionFilter:{filter:{fieldName:'pagePath',stringFilter:{matchType:'BEGINS_WITH',value:'/lp-ad/'}}},limit:100})
    .forEach(function(r){var m=String(r.dimensionValues[0].value).match(/^\/lp-ad\/([^/]+)\//);
      if(m&&stats[m[1]])stats[m[1]].arrivals+=Number(r.metricValues[0].value)||0;});
  } catch(e){Logger.log('勝ち悩み GA4到達取得エラー: '+e);}
  try {
    ga4Report_(token,{dateRanges:[{startDate:fmt(start),endDate:fmt(end)}],
      dimensions:[{name:'pagePath'},{name:'eventName'}],metrics:[{name:'eventCount'}],
      dimensionFilter:{andGroup:{expressions:[
        {filter:{fieldName:'pagePath',stringFilter:{matchType:'BEGINS_WITH',value:'/lp-ad/'}}},
        {filter:{fieldName:'eventName',inListFilter:{values:['lp_check','cta_click','lp_mail_submit']}}}] }},limit:500})
    .forEach(function(r){var m=String(r.dimensionValues[0].value).match(/^\/lp-ad\/([^/]+)\//);if(!m||!stats[m[1]])return;
      var ev=r.dimensionValues[1].value,n=Number(r.metricValues[0].value)||0;
      if(ev==='lp_check')stats[m[1]].checks+=n; else if(ev==='cta_click')stats[m[1]].ctas+=n;});
  } catch(e){Logger.log('勝ち悩み GA4イベント取得エラー: '+e);}
  try {
    var main=SpreadsheetApp.openById(SS_ID), sh=main.getSheetByName('メールコマンド');
    if(sh&&sh.getLastRow()>=2){
      var cutoff=Date.now()-28*86400000;
      sh.getRange(2,1,sh.getLastRow()-1,18).getValues().forEach(function(v){
        var slug=String(v[3]||''); if(!stats[slug])return;
        var t=v[1] instanceof Date?v[1].getTime():new Date(String(v[1]).replace(/\//g,'-')).getTime();
        if(!(t>=cutoff))return;
        var email=String(v[2]||'').toLowerCase();
        if(email==='halmax31@gmail.com'||email==='hello@agentyell.jp'||/(^|[^a-z])test([^a-z]|$)|動作確認/.test(email))return;
        var o=stats[slug]; o.handovers++;
        if(v[12])o.line++;
        if(String(v[11]||'').split(',').filter(Boolean).length)o.progress++;
        if(v[9]||/相談受付|電話希望|予約希望/.test(String(v[6]||'')))o.consults++;
      });
    }
  } catch(e){Logger.log('勝ち悩み 顧客行取得エラー: '+e);}
  try {
    var ish=ensureWorryInputTab_(ss);
    if(ish.getLastRow()>=2)ish.getRange(2,1,ish.getLastRow()-1,4).getValues().forEach(function(v){
      if(stats[String(v[0])]){stats[String(v[0])].spend=Number(v[2])||0;stats[String(v[0])].adClicks=Number(v[3])||0;}});
  } catch(e){Logger.log('勝ち悩み 広告入力取得エラー: '+e);}
  var rows=buildWorryVerdictRows_(stats);
  var n=writeTab_(ss,'勝ち悩み判定',
    ['順位','悩み','LP slug','判定','信頼度','スコア','到達(28日)','チェック','チェック率(%)','CTAクリック','CTA/チェック(%)',
     '着地顧客','着地率(%)','LINE連携','相談・案件','相談/着地(%)','進捗開始','広告費(円)','広告クリック','CPC(円)','着地単価(円)','詰まり','次の一手'],rows);
  var wsh=ss.getSheetByName('勝ち悩み判定');
  if(wsh){wsh.setFrozenRows(1); if(!wsh.getFilter()&&wsh.getLastRow()>1)wsh.getRange(1,1,wsh.getLastRow(),23).createFilter();}
  return n;
}
