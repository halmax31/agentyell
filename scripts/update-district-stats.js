#!/usr/bin/env node
/* ============================================================
   地区別相場データの四半期自動更新 — scripts/update-district-stats.js

   国土交通省「不動産情報ライブラリ」の取引価格情報は四半期公開。
   GAS側が毎週月曜に取得・再集計し、新四半期の公表を自動検知する
   (buildAssessCacheFromAPI 3時 → buildStatisticsCache 5時)。
   このスクリプトは GAS の ?api=districtStats を読み、
   assets/data/district-stats.json と比べて差分があるときだけ
   JSONとエリアページの数字(titleの地区数・件数、出典の時点)を差し替える。
   差分がなければ何もしない(更新日だけが進む見せかけ更新をしない)。

   使い方:
     node scripts/update-district-stats.js          差分があれば反映
     node scripts/update-district-stats.js --check  判定だけ(書き換えない)
   環境変数:
     DISTRICT_STATS_API  API URL(省略時は本番GAS)
   終了コード: 0=変更なし/反映完了, 2=検証NG(反映しない)
   ============================================================ */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const JSON_PATH = path.join(ROOT, 'assets/data/district-stats.json');
const API = process.env.DISTRICT_STATS_API ||
  'https://script.google.com/macros/s/AKfycbznHcSClJjF6sqtZpcuzamX5Az1TSvjYMVKP4UPSVOqK7FEQK6VFmyNT2Z_EHiW8JG0/exec?api=districtStats';
const EXPECTED = ['kawanishi', 'inagawa', 'takarazuka', 'itami', 'amagasaki',
  'kobe', 'osaka', 'nishinomiya', 'neyagawa', 'kyoto', 'ikeda'];

const totals = (cities) => Object.fromEntries(Object.entries(cities).map(
  ([k, v]) => [k, { districts: v.districts.length, n: v.districts.reduce((s, d) => s + d.n, 0) }]));

function validate(next, prev) {
  const errs = [];
  for (const slug of EXPECTED) {
    const c = next.cities[slug];
    if (!c || !c.districts.length) { errs.push(slug + ': 地区データなし'); continue; }
    const t = totals({ [slug]: c })[slug];
    const p = prev && prev.cities[slug] ? totals({ [slug]: prev.cities[slug] })[slug] : null;
    if (p && (t.n < p.n * 0.5 || t.n > p.n * 1.5)) {
      errs.push(`${slug}: 件数が異常 (${p.n} -> ${t.n})`);
    }
    for (const d of c.districts) {
      if (!d.name || !(d.n >= 3) || !(d.median > 0) || !(d.tsubo > 0)) {
        errs.push(`${slug}: 不正な地区行 ${JSON.stringify(d)}`); break;
      }
    }
  }
  if (!next.period || !next.period.year || !next.period.quarter) errs.push('最新四半期が不明');
  return errs;
}

// エリアページの title 数字と出典時点を新しい値に差し替える
function patchAreaPages(next, updatedJ) {
  const changed = [];
  for (const slug of EXPECTED) {
    const file = path.join(ROOT, 'area', slug, 'index.html');
    if (!fs.existsSync(file)) continue;
    const t = totals({ [slug]: next.cities[slug] })[slug];
    let html = fs.readFileSync(file, 'utf8');
    const before = html;
    html = html.replace(/\d[\d,]*地区・\d[\d,]*件/g,
      `${t.districts}地区・${t.n.toLocaleString('ja-JP')}件`);
    // 出典の時点表記だけを差し替える(他の日付には触らない)
    html = html.replace(/不動産取引価格情報(?:（\d{4}年第[1-4]四半期までの取引）)?を集計（\d{4}年\d{1,2}月\d{1,2}日時点）/g,
      `不動産取引価格情報（${next.period.label}）を集計（${updatedJ}時点）`);
    // P0テンプレート(bake-area-p0.js)側の時点表記も同じ日付にそろえる
    html = html.replace(/(不動産取引価格情報（)\d{4}年\d{1,2}月\d{1,2}日(時点）)/g, `$1${updatedJ}$2`);
    html = html.replace(/(地区ごとにまとめました（)\d{4}年\d{1,2}月\d{1,2}日(時点）)/g, `$1${updatedJ}$2`);
    if (html !== before) { fs.writeFileSync(file, html); changed.push('area/' + slug); }
  }
  return changed;
}

async function main() {
  const checkOnly = process.argv.includes('--check');
  const res = await fetch(API);
  if (!res.ok) throw new Error('API HTTP ' + res.status);
  const api = await res.json();
  if (!api.ok) throw new Error('API error: ' + (api.error || 'unknown'));

  const prev = fs.existsSync(JSON_PATH) ? JSON.parse(fs.readFileSync(JSON_PATH, 'utf8')) : null;
  const period = `${api.latestYear}年第${api.latestQuarter}四半期`;
  const next = {
    source: api.source,
    updated: api.builtAt,
    period: { year: api.latestYear, quarter: api.latestQuarter, label: period + 'までの取引' },
    unit: api.unit,
    cities: api.cities,
  };

  const errs = validate(next, prev);
  if (errs.length) {
    console.error('[district-stats] 検証NG、反映しません:\n  ' + errs.join('\n  '));
    process.exit(2);
  }

  const sameCities = prev && JSON.stringify(prev.cities) === JSON.stringify(next.cities);
  const samePeriod = prev && prev.period &&
    prev.period.year === next.period.year && prev.period.quarter === next.period.quarter;
  if (sameCities && samePeriod) {
    console.log(`[district-stats] 変更なし（最新公表: ${period}、現行JSONと一致）`);
    return;
  }

  const t = totals(next.cities);
  const summary = EXPECTED.map((s) => `${s} ${t[s].districts}地区/${t[s].n}件`).join(', ');
  console.log(`[district-stats] ${checkOnly ? '差分あり（--checkのため未反映）' : '差分を反映'}: ${period}まで / ${summary}`);
  if (checkOnly) return;

  if (sameCities && prev.updated) next.updated = prev.updated; // 数字が同じなら時点表示は動かさない
  fs.writeFileSync(JSON_PATH, JSON.stringify(next) + '\n');
  const m = String(next.updated).match(/^(\d{4})-(\d{2})-(\d{2})/);
  const updatedJ = m ? `${m[1]}年${Number(m[2])}月${Number(m[3])}日` : next.updated;
  const patched = patchAreaPages(next, updatedJ);
  console.log('[district-stats] JSON更新 + エリアページ差し替え: ' + (patched.join(', ') || 'なし'));
  console.log('[district-stats] 次: node scripts/bake-area-p0.js → node scripts/build-cms.js で再生成 → verify-site → commit/push → IndexNow');
}

main().catch((e) => { console.error('[district-stats] ' + e.message); process.exit(2); });
