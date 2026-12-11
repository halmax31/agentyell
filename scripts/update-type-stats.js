#!/usr/bin/env node
/* ============================================================
   種別別総額データの更新 — scripts/update-type-stats.js

   GAS の ?api=typeStats（国土交通省「不動産情報ライブラリ」の
   土地/戸建/マンション総額の市別中央値・四分位。週次取得時に
   GAS側で再集計）を読み、assets/data/type-stats.json に保存する。
   差分がなければ何もしない。反映は bake-area-p0.js が行う。

   使い方:
     node scripts/update-type-stats.js          差分があれば反映
     node scripts/update-type-stats.js --check  判定だけ(書き換えない)
   環境変数:
     TYPE_STATS_API  API URL(省略時は本番GAS)
   終了コード: 0=変更なし/反映完了, 2=検証NG(反映しない)
   ============================================================ */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const JSON_PATH = path.join(ROOT, 'assets/data/type-stats.json');
const API = process.env.TYPE_STATS_API ||
  'https://script.google.com/macros/s/AKfycbznHcSClJjF6sqtZpcuzamX5Az1TSvjYMVKP4UPSVOqK7FEQK6VFmyNT2Z_EHiW8JG0/exec?api=typeStats';
const EXPECTED = ['kawanishi', 'inagawa', 'takarazuka', 'itami', 'amagasaki',
  'kobe', 'osaka', 'nishinomiya', 'neyagawa', 'kyoto', 'ikeda'];
const KINDS = ['land', 'house', 'mansion'];

function validate(next, prev) {
  const errs = [];
  for (const slug of EXPECTED) {
    const c = next.cities[slug];
    if (!c) { errs.push(slug + ': データなし'); continue; }
    for (const kind of KINDS) {
      const s = c[kind];
      if (!s || !(s.n >= 3) || !(s.median > 0) || !(s.q25 > 0) || !(s.q75 >= s.median) || !(s.q25 <= s.median)) {
        errs.push(`${slug}/${kind}: 不正な統計 ${JSON.stringify(s)}`);
        continue;
      }
      const p = prev && prev.cities[slug] && prev.cities[slug][kind];
      if (p && (s.n < p.n * 0.5 || s.n > p.n * 1.5)) {
        errs.push(`${slug}/${kind}: 件数が異常 (${p.n} -> ${s.n})`);
      }
    }
  }
  if (!next.periodFrom || !next.periodTo) errs.push('集計期間が不明');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(next.updated || ''))) errs.push('集計日の形式が不正: ' + next.updated);
  return errs;
}

async function main() {
  const checkOnly = process.argv.includes('--check');
  const res = await fetch(API);
  if (!res.ok) throw new Error('API HTTP ' + res.status);
  const api = await res.json();
  if (!api.ok) throw new Error('API error: ' + (api.error || 'unknown'));

  const prev = fs.existsSync(JSON_PATH) ? JSON.parse(fs.readFileSync(JSON_PATH, 'utf8')) : null;
  const next = {
    source: api.source,
    unit: api.unit,
    periodFrom: api.periodFrom,
    periodTo: api.periodTo,
    updated: api.builtAt,
    cities: api.cities,
  };

  const errs = validate(next, prev);
  if (errs.length) {
    console.error('[type-stats] 検証NG、反映しません:\n  ' + errs.join('\n  '));
    process.exit(2);
  }

  if (prev && JSON.stringify(prev.cities) === JSON.stringify(next.cities) &&
      JSON.stringify(prev.periodTo) === JSON.stringify(next.periodTo)) {
    console.log('[type-stats] 変更なし（現行JSONと一致）');
    return;
  }

  const summary = EXPECTED.map((s) => {
    const c = next.cities[s];
    return `${s} 戸建${c.house.n}件/中央値${Math.round(c.house.median / 10000)}万円・マンション${c.mansion.n}件/${Math.round(c.mansion.median / 10000)}万円`;
  }).join(', ');
  console.log(`[type-stats] ${checkOnly ? '差分あり（--checkのため未反映）' : '差分を反映'}: ` +
    `${next.periodFrom.year}年第${next.periodFrom.quarter}四半期〜${next.periodTo.year}年第${next.periodTo.quarter}四半期 / ${summary}`);
  if (checkOnly) return;

  fs.writeFileSync(JSON_PATH, JSON.stringify(next) + '\n');
  console.log('[type-stats] JSON更新。次: node scripts/bake-area-p0.js → verify-site → commit/push → IndexNow');
}

main().catch((e) => { console.error('[type-stats] ' + e.message); process.exit(2); });
