#!/usr/bin/env node
/* ============================================================
   関西全域の地区別相場データ更新 — scripts/update-kansai-district-stats.js

   本番スプレッドシート「統計キャッシュ」（関西2府4県・6,361地区）を読み、
   assets/data/kansai-district-stats.json を作る。/data/ ページ生成
   （scripts/bake-data.js）はこのJSONを使う。

   なぜ district-stats.json（メイン11市町）と分けるか:
     district-stats.json はトップ検索・diag・revamp等がブラウザでfetchする。
     全域化すると約750KB級になりモバイル表示を直撃するため、全域分は
     ビルド時だけ読む別JSONに分離する（2026-12-14）。

   太子町の扱い:
     大阪府・兵庫県の両方に太子町があり、統計キャッシュは市区町村名だけで
     集計しているため2町が合算されている。このスクリプトは取引DB（API）から
     府県別に再計算して分ける。再計算ロジックは GAS buildStatisticsCache と
     同一（土地のみ事例8件以上なら土地のみ／重み付き分位点）で、合算値が
     キャッシュと一致することを検証してから採用する。

   使い方（四半期ごと・agent実行）:
     node scripts/update-kansai-district-stats.js          差分があれば反映
     node scripts/update-kansai-district-stats.js --check  判定だけ
   前提: /opt/hatch/bin/hatch_gws_cli で本番シートが読めること。
   次の手順: node scripts/build-cms.js → verify-site → commit/push → IndexNow
   ============================================================ */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { MUNICIPALITIES } = require('./kansai-municipalities');

const ROOT = path.join(__dirname, '..');
const JSON_PATH = path.join(ROOT, 'assets/data/kansai-district-stats.json');
const SHEET_ID = '1_ayt2CQFQ-C9GBiU-NrPuSPyzrkHpttQKii5aCBzGeQ';
const CLI = process.env.HATCH_GWS_CLI || '/opt/hatch/bin/hatch_gws_cli';
const SEIREI = ['神戸市', '大阪市', '京都市', '堺市'];

function sheetValues(range) {
  const out = execFileSync(CLI, ['sheets', 'spreadsheets', 'values', 'get',
    '--params', JSON.stringify({ spreadsheetId: SHEET_ID, range })],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return JSON.parse(out).values || [];
}
const normalizeCity = (s) => String(s || '').trim().replace(/^.{1,5}郡(?=.+[町村]$)/, '');

// GAS buildStatisticsCache と同一の集計（太子町の府県分割用）
function recompute(rows) {
  const curY = new Date().getFullYear();
  const map = {};
  for (const r of rows) {
    if (r.length < 19) continue;
    const dist = String(r[6] || '').trim();
    const price = parseFloat(r[9]) || 0;
    const area = parseFloat(r[11]) || 0;
    if (!dist || price <= 0 || area <= 0) continue;
    const typ = String(r[0] || '');
    if (/マンション|農地|林地/.test(typ)) continue;
    const isBld = /建物/.test(typ);
    if (area < 20 || area >= 2000) continue;
    const rawUnit = price / area;
    if (rawUnit < 500 || rawUnit > 5000000) continue;
    const ym = String(r[18] || '').match(/(\d{4})/);
    const txYear = ym ? parseInt(ym[1], 10) : curY - 2;
    const weight = Math.max(0.1, 1 - (curY - txYear) * 0.1);
    const bym = String(r[12] || '').match(/(\d{4})/);
    const age = bym ? Math.max(0, curY - parseInt(bym[1], 10)) : 0;
    let unit = rawUnit;
    if (isBld) {
      const a = age > 0 ? age : 20;
      const remain = Math.max(0, 1 - Math.min(a, 30) / 30);
      const floor = Math.min(100, area * 0.8);
      const landPrice = price - 179200 * floor * remain;
      if (landPrice < price * 0.25) continue;
      unit = landPrice / area;
      if (unit < 500) continue;
    }
    (map[dist] = map[dist] || []).push({ u: unit, w: weight, bld: isBld });
  }
  const out = {};
  for (const [dist, recs] of Object.entries(map)) {
    const lands = recs.filter((x) => !x.bld);
    const use = lands.length >= 8 ? lands : recs;
    if (use.length < 3) continue;
    const weighted = [];
    for (const x of use) {
      const w = Math.max(1, Math.round(x.w * 5));
      for (let i = 0; i < w; i++) weighted.push(x.u);
    }
    weighted.sort((a, b) => a - b);
    const n = weighted.length;
    const q = (p) => weighted[Math.min(n - 1, Math.max(0, Math.floor(n * p)))];
    out[dist] = {
      name: dist, n: use.length,
      q10: Math.round(q(0.10)), q25: Math.round(q(0.25)), median: Math.round(q(0.50)),
      q75: Math.round(q(0.75)), q90: Math.round(q(0.90)),
    };
  }
  return out;
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const stats = sheetValues('統計キャッシュ!A1:N10000').slice(1);
  const prefRows = sheetValues('取引DB（API）!D1:G90000').slice(1);

  // 市区町村名 -> 府県（同名は太子町のみ複数）
  const prefsOf = {};
  let latest = null;
  for (const r of prefRows) {
    if (r.length < 3) continue;
    let city = normalizeCity(r[2]);
    (prefsOf[city] = prefsOf[city] || new Set()).add(r[1]);
    const m = city.match(new RegExp('^(' + SEIREI.join('|') + ')(.+区)$'));
    if (m) (prefsOf[m[1]] = prefsOf[m[1]] || new Set()).add(r[1]);
  }
  const periods = sheetValues('取引DB（API）!S2:S90000');
  for (const r of periods) {
    const m = String(r[0] || '').match(/(\d{4})年第([1-4])四半期/);
    if (m) {
      const p = { year: +m[1], quarter: +m[2] };
      if (!latest || p.year > latest.year || (p.year === latest.year && p.quarter > latest.quarter)) latest = p;
    }
  }
  if (!latest) throw new Error('最新四半期が不明');

  const master = new Map(MUNICIPALITIES.map(([pref, code, city, slug]) => [pref + '|' + city, { pref, code, city, slug }]));
  const bySlug = {};
  const updatedDates = new Set();
  const dupCities = new Set();
  for (const r of stats) {
    let city = normalizeCity(r[0]);
    let ward = '';
    const m = city.match(new RegExp('^(' + SEIREI.join('|') + ')(.+区)$'));
    if (m) { city = m[1]; ward = m[2]; }
    const prefs = prefsOf[city] ? [...prefsOf[city]] : [];
    if (!prefs.length) throw new Error('取引DBに無い市区町村: ' + city);
    if (prefs.length !== 1) { dupCities.add(city); continue; } // 太子町は後で再計算
    const def = master.get(prefs[0] + '|' + city);
    if (!def) throw new Error('マスタに無い市区町村: ' + prefs[0] + ' ' + city + '（kansai-municipalities.js に追加すること）');
    const n = parseInt(r[2], 10) || 0;
    const median = parseFloat(r[5]) || 0;
    const name = (ward ? ward + ' ' : '') + String(r[1] || '').trim();
    if (!name || n < 3 || median <= 0) continue;
    if (r[11]) updatedDates.add(String(r[11]).replace(/\//g, '-'));
    (bySlug[def.slug] = bySlug[def.slug] || { city: def.city, pref: def.pref, code: def.code, districts: [] })
      .districts.push({
        name, n,
        q10: Math.round(parseFloat(r[3]) || 0), q25: Math.round(parseFloat(r[4]) || 0),
        median: Math.round(median),
        q75: Math.round(parseFloat(r[6]) || 0), q90: Math.round(parseFloat(r[7]) || 0),
        tsubo: Math.round(median * 400 / 121),
      });
  }

  // 同名市区町村（太子町）は取引DBから府県別に再計算し、合算がキャッシュと一致するか検証
  for (const city of dupCities) {
    const raw = sheetValues('取引DB（API）!A1:T90000').slice(1)
      .filter((r) => r.length > 5 && normalizeCity(r[5]) === city);
    const merged = recompute(raw);
    const cache = {};
    for (const r of stats) {
      if (normalizeCity(r[0]) !== city) continue;
      cache[String(r[1]).trim()] = {
        name: String(r[1]).trim(), n: parseInt(r[2], 10),
        q10: +r[3], q25: +r[4], median: +r[5], q75: +r[6], q90: +r[7],
      };
    }
    const same = JSON.stringify(Object.keys(merged).sort().map((k) => merged[k])) ===
      JSON.stringify(Object.keys(cache).sort().map((k) => cache[k]));
    if (!same) throw new Error(city + ': 再計算の合算値が統計キャッシュと一致しない（集計ロジックの差異を確認）');
    for (const pref of [...prefsOf[city]]) {
      const def = master.get(pref + '|' + city);
      if (!def) throw new Error('マスタに無い市区町村: ' + pref + ' ' + city);
      const ds = Object.values(recompute(raw.filter((r) => r[4] === pref)))
        .map((d) => ({ ...d, tsubo: Math.round(d.median * 400 / 121) }));
      bySlug[def.slug] = { city: def.city, pref: def.pref, code: def.code, districts: ds };
    }
    console.log('[kansai-stats] ' + city + ' は府県別に再計算して分割（合算一致を検証済み）');
  }

  // マスタ順に並べ、地区は中央値の高い順
  const cities = {};
  for (const [, , , slug] of MUNICIPALITIES) {
    if (!bySlug[slug] || !bySlug[slug].districts.length) {
      console.log('[kansai-stats] データなし（地区3件未満等）: ' + slug);
      continue;
    }
    bySlug[slug].districts.sort((a, b) => b.median - a.median);
    cities[slug] = bySlug[slug];
  }
  const totalDistricts = Object.values(cities).reduce((s, c) => s + c.districts.length, 0);
  const totalN = Object.values(cities).reduce((s, c) => s + c.districts.reduce((a, d) => a + d.n, 0), 0);
  const updated = [...updatedDates].sort().pop() || new Date().toISOString().slice(0, 10);
  const next = {
    source: '国土交通省「不動産情報ライブラリ」不動産取引価格情報',
    updated,
    period: { year: latest.year, quarter: latest.quarter, label: latest.year + '年第' + latest.quarter + '四半期までの取引' },
    unit: '円/㎡',
    cities,
  };
  console.log('[kansai-stats] ' + Object.keys(cities).length + '市区町村・' + totalDistricts + '地区・取引' + totalN + '件（' + next.period.label + '、集計' + updated + '）');

  const prev = fs.existsSync(JSON_PATH) ? JSON.parse(fs.readFileSync(JSON_PATH, 'utf8')) : null;
  if (prev && JSON.stringify(prev.cities) === JSON.stringify(next.cities) &&
      prev.period && prev.period.year === next.period.year && prev.period.quarter === next.period.quarter) {
    console.log('[kansai-stats] 変更なし');
    return;
  }
  if (checkOnly) { console.log('[kansai-stats] 差分あり（--checkのため未反映）'); return; }
  if (prev && JSON.stringify(prev.cities) === JSON.stringify(next.cities) && prev.updated) next.updated = prev.updated;
  fs.writeFileSync(JSON_PATH, JSON.stringify(next) + '\n');
  console.log('[kansai-stats] JSON更新: ' + JSON_PATH);
  console.log('[kansai-stats] 次: node scripts/build-cms.js → verify-site → commit/push → IndexNow');
}

main();
