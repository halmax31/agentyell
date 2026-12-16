// 同型バグ精査B（HP生成器・査定・顧客DB・LP・AI査定）回帰テスト 2026-12-16
// 実行: node scripts/test-latent-sweep-b.js
// 実送信・実シートには触れない（GASはvmスタブ、生成物は静的確認）。
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const ROOT = path.join(__dirname, '..');
let pass = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); pass++;};

// ---------- 1. AI査定の地区マッチ（statistics.js） ----------
// 統計キャッシュ行: [市区町村, 地区, 件数, q10, q25, q50, q75, q90, 平均, レンジ比, 減価率]
// シートは city_district キーの辞書順（buildStatisticsCache が sort して書く）
const STATS = [
['川西市', '下加茂', 20, 50000, 60000, 66667, 80000, 90000, 70000, 1.8, 0.006],
['川西市', '加茂', 20, 140000, 150000, 168421, 190000, 210000, 170000, 1.5, 0.006],
['川西市', '東畦野', 20, 70000, 80000, 87676, 100000, 110000, 90000, 1.6, 0.006],
['川西市', '東畦野山手', 20, 25000, 28000, 31429, 36000, 40000, 32000, 1.6, 0.006],
['川西市', '清和台東', 20, 85000, 90000, 95302, 105000, 115000, 96000, 1.4, 0.006],
['川西市', '清和台西', 20, 70000, 75000, 80808, 90000, 100000, 82000, 1.4, 0.006],
['川西市', '南花屋敷', 20, 210000, 220000, 228571, 240000, 260000, 230000, 1.2, 0.006],
['川西市', '花屋敷', 20, 180000, 190000, 200000, 215000, 230000, 202000, 1.3, 0.006],
];
for (const dir of ['gas-copy', 'gas-prod']) {
const ctx = {
console, Logger: { log() {}}, SS_ID: 'test',
SpreadsheetApp: { openById: () => ({ getSheetByName: () => null})},
CacheService: { getScriptCache: () => ({ get: () => null, put() {}})},
PropertiesService: { getScriptProperties: () => ({ getProperty: () => null, setProperty() {}})},
settingNum_: (k, d) => d,
assessLimits_: () => ({ minSamples: 5, minCitySamples: 10}),
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, dir, 'statistics.js'), 'utf8'), ctx, { filename: 'statistics.js'});
ctx.loadStatsRows_ = () => STATS;
const q = (dist) => ctx.quickAssessFromStats('川西市', dist, 100, 0, 0);
// 完全一致の地区の単価を使う（先頭2文字の部分一致で別地区を拾わない）
ok(q('清和台西').unitPrice === 80808, dir + ' 清和台西は清和台西の単価: ' + q('清和台西').unitPrice);
ok(q('加茂').unitPrice === 168421, dir + ' 加茂は下加茂でなく加茂の単価: ' + q('加茂').unitPrice);
ok(q('花屋敷').unitPrice === 200000, dir + ' 花屋敷は南花屋敷でなく花屋敷の単価: ' + q('花屋敷').unitPrice);
ok(q('東畦野山手').unitPrice === 31429, dir + ' 東畦野山手は東畦野でなく東畦野山手の単価');
// フォーム旧仕様の4文字切り詰め（東畦野山）でも一意に決まる地区へ寄せる
ok(q('東畦野山').unitPrice === 31429, dir + ' 東畦野山→東畦野山手に一意解決');
// 曖昧（清和台＝東/西どちらか不明）は別地区を断定せず市区町村レベルに落とす
ok(q('清和台').level === 'city', dir + ' 清和台は曖昧なのでcityレベル: ' + q('清和台').level);
ok(q('存在しない地区').level === 'city', dir + ' 未知地区はcityレベル');
}

// ---------- 2. 査定書の取引事例（additions.js txSampleRows_） ----------
for (const dir of ['gas-copy', 'gas-prod']) {
const rows = [
// [種類,,,, 都道府県, 市区町村, 地区, 建物面積,, 価格,, 面積, 建築年,, 構造, 築年,,, 時期]
['宅地(土地)', '', '', '', '兵庫県', '川西市', '清和台東', '', '', 30000000, '', 150, '1990年', '', '木造', 30, '', '', '2025年第1四半期'],
['宅地(土地)', '', '', '', '兵庫県', '川西市', '清和台西', '', '', 20000000, '', 120, '1985年', '', '木造', 40, '', '', '2024年第2四半期'],
['宅地(土地)', '', '', '', '兵庫県', '川西市', '下加茂', '', '', 10000000, '', 100, '1980年', '', '木造', 45, '', '', '2025年第2四半期'],
];
const sheet = { getLastRow: () => rows.length + 1, getRange: () => ({ getValues: () => rows})};
const ctx = {
console, Logger: { log() {}}, SS_ID: 'test',
SpreadsheetApp: { openById: () => ({ getSheetByName: () => sheet})},
normalizeCity_: (s) => String(s || '').trim().replace(/^[^郡]{1,5}郡(?=.+[町村]$)/, ''),
compPeriodKey_: (p) => { const m = String(p).match(/(\d{4})年第([1-4])/); return m? +m[1] * 10 + +m[2]: 0;},
};
vm.createContext(ctx);
// additions.js は他ファイルの関数・定数を参照するが、txSampleRows_ の定義だけ切り出して評価する
const src = fs.readFileSync(path.join(ROOT, dir, 'additions.js'), 'utf8');
const m = src.match(/function txSampleRows_[\s\S]*?\n}\n/);
assert.ok(m, dir + ' txSampleRows_ が見つかる');
vm.runInContext(m[0], ctx);
const out = ctx.txSampleRows_('川西市', '清和台西');
ok(out.length >= 1 && String(out[0][6]) === '清和台西', dir + ' 事例の先頭は同地区（清和台西）: ' + (out[0] && out[0][6]));
ok(!out.some((r) => String(r[6]) === '下加茂'), dir + ' 無関係な下加茂の事例を混ぜない');
const out2 = ctx.txSampleRows_('川西市', '加茂');
ok(!out2.some((r) => String(r[6]) === '下加茂'), dir + ' 加茂の事例に下加茂を混ぜない');
}

// ---------- 3. 成約実績タグの否定形（result-tags.js） ----------
{
const { tagsOf, isWakeari} = require('./result-tags');
const labels = (note) => tagsOf({ note}).map((t) => t.label);
ok(!labels('相続ではない通常の売却').includes('相続'), '「相続ではない」に相続タグを付けない');
ok(!labels('空き家ではなく居住中').includes('空き家'), '「空き家ではなく」に空き家タグを付けない');
ok(!labels('借地ではなく所有権').includes('借地'), '「借地ではなく」に借地タグを付けない');
ok(!labels('告知事項なし').includes('告知事項あり'), '「告知事項なし」に告知事項ありタグを付けない');
ok(!labels('再建築不可ではない').includes('再建築不可'), '「再建築不可ではない」にタグを付けない');
ok(labels('相続した空き家').includes('相続') && labels('相続した空き家').includes('空き家'), '肯定形は従来どおり付く');
ok(!labels('現況確認済み').includes('現況渡し'), '「現況確認済み」に現況渡しタグを付けない');
ok(labels('現況渡しで成約').includes('現況渡し'), '「現況渡し」は付く');
ok(isWakeari({ note: '相続ではない'}) === false, '訳あり集計も否定形を数えない');
ok(isWakeari({ note: '相続した実家'}) === true, '訳あり集計の肯定形は従来どおり');
}

// ---------- 4. buy-japan LP のスクリプト二重読み込み ----------
for (const p of ['lp/buy-japan/index.html', 'lp/buy-japan/zh/index.html', 'lp/buy-japan/ko/index.html']) {
const html = fs.readFileSync(path.join(ROOT, p), 'utf8');
ok((html.match(/assets\/track\.js/g) || []).length === 1, p + ' track.js は1回だけ');
ok((html.match(/assets\/diag\.js/g) || []).length === 0, p + ' diag.js は読み込まない（海外LPでは出さない仕様）');
ok((html.match(/megamenu\.js/g) || []).length === 0, p + ' megamenu.js は読み込まない');
}

// ---------- 5. bake-data 単体実行で成約バッジを消さない ----------
{
const bake = require('./bake-data');
assert.strictEqual(typeof bake.preserveSoldBadges, 'function', 'preserveSoldBadges が export されている');
const before = '<tr data-name="清和台西"><td><a href="/data/kawanishi/seiwadai-nishi/">清和台西</a><span class="data-sold">成約実績あり</span></td></tr>';
const after = '<tr data-name="清和台西"><td><a href="/data/kawanishi/seiwadai-nishi/">清和台西</a></td></tr>';
ok(bake.preserveSoldBadges(before, after).includes('data-sold'), '既存バッジを引き継ぐ');
ok(bake.preserveSoldBadges(after, after) === after, 'バッジが無ければ何も足さない');
}

// ---------- 6. 顧客DB同期でサンプル案件を取り込まない（CustomerDb.js） ----------
for (const dir of ['gas-copy', 'gas-prod']) {
const ctx = { console, Logger: { log() {}}};
vm.createContext(ctx);
const src = fs.readFileSync(path.join(ROOT, dir, 'CustomerDb.js'), 'utf8');
const m = src.match(/function customerDbIsSampleRow_[\s\S]*?\n}\n/);
assert.ok(m, dir + ' customerDbIsSampleRow_ が見つかる');
vm.runInContext(m[0], ctx);
ok(ctx.customerDbIsSampleRow_('サンプル山田太郎', 'yamada@example.jp') === true, dir + ' サンプル名は除外');
ok(ctx.customerDbIsSampleRow_('動作確認', 'hello@agentyell.jp') === true, dir + ' 内部アドレスは除外');
ok(ctx.customerDbIsSampleRow_('山田太郎', 'test@example.jp') === true, dir + ' test@ は除外');
ok(ctx.customerDbIsSampleRow_('山田太郎', 'latest@example.jp') === false, dir + ' latest@（test部分文字列）は実顧客として扱う');
ok(ctx.customerDbIsSampleRow_('山田太郎', 'yamada@example.jp') === false, dir + ' 通常の顧客は除外しない');
}

// ---------- 7. 仮査定の近隣事例で郡名付き市名を突合できる（Comps.js） ----------
for (const dir of ['gas-copy', 'gas-prod']) {
const ctx = {
console, Logger: { log() {}},
str_: (v) => String(v == null? '': v).trim(),
num_: (v) => parseFloat(String(v == null? '': v).replace(/[^0-9.\-]/g, '')) || 0,
normalizeCity_: (s) => String(s || '').trim().replace(/^[^郡]{1,5}郡(?=.+[町村]$)/, ''),
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, dir, 'Comps.js'), 'utf8'), ctx, { filename: 'Comps.js'});
const rows = [['宅地(土地)', '', '', '', '兵庫県', '川辺郡猪名川町', '伏見台', '', '', 15000000, '', 130, '1995年', '', '', '', '', '', '2025年第1四半期', 90]];
const out = ctx.selectComps_(rows, '猪名川町', '伏見台', 130, 10);
ok(out.items.length === 1, dir + ' 川辺郡猪名川町の事例を猪名川町で引ける');
}

console.log('test-latent-sweep-b ALL PASS (' + pass + '件)');
