#!/usr/bin/env node
// エールくん ページ意図別トーク焼き込み（冪等）
// 意図表: docs/eeru-intent-map.md（2026-12-12）
// 使い方: node scripts/bake-eeru-intent.js [root]
// 生成元（bake-area-p0.js / build-cms.js / build-lp.js）にも同文言を入れてある。
const fs = require('fs');
const path = require('path');
const ROOT = process.argv[2] || path.join(__dirname, '..');

const guide = (text, cls) =>
  `<!--EERU-INTENT--><div class="${cls || 'cms-guide'}"><img src="/assets/img/ailekun.webp" alt="エールくん" width="56" height="56" loading="lazy" decoding="async"><p>${text}</p></div><!--/EERU-INTENT-->`;
const guideInline = (text) =>
  `<!--EERU-INTENT--><div style="display:flex;align-items:center;gap:12px;margin:18px 0;text-align:left"><img src="/assets/img/ailekun.webp" alt="エールくん" width="56" height="56" loading="lazy" decoding="async" style="width:56px;height:56px;object-fit:contain;flex:none"><p style="margin:0;background:#fff7fa;border:1.5px solid #f6c3d8;border-radius:16px;padding:10px 16px;font-weight:700;font-size:15px;line-height:1.6;color:#0F2660">${text}</p></div><!--/EERU-INTENT-->`;

const LP_SPEECH = {
  kaitori: 'ぼく、エールくん。早く手放したい気持ち、まず受け止めるね。買取と仲介、手残りで比べよう。',
  zeikin: 'ぼく、エールくん。税金が上がるか不安だよね。条件に当てはまるか、順に確かめよう。',
  'baikyaku-zeikin': 'ぼく、エールくん。売った後の税金が心配だよね。仕組みだけ先に整理して、個別の判断は税理士へつなごう。',
  urenai: 'ぼく、エールくん。断られた理由が分からないと、次に進めないよね。原因を一緒にほどこう。',
  sozoku: 'ぼく、エールくん。実家をどうするか、家族で決めきれないよね。価格と選択肢から整理しよう。',
  satei: 'ぼく、エールくん。まず“いくら？”だよね。地区の相場から、自分の家の目安へ進もう。',
  norikae: 'ぼく、エールくん。売れないまま時間だけ過ぎるの、つらいよね。原因を分けて見ていこう。',
  kawanishi: 'ぼく、エールくん。川西の家、“この地区ではいくら？”だよね。相場から見ていこう。',
};
const BLOG_SPEECH = 'ぼく、エールくん。この制度、“うちは当てはまる？”が一番気になるよね。条件と期限、専門家に聞く境目を順に見よう。';
const BLOG_KANRI_SPEECH = 'ぼく、エールくん。売らずに持つなら、管理の続け方が大事だよね。費用と頼める範囲を順に見よう。';

let changed = 0, skipped = [];
function patch(rel, fn) {
  const f = path.join(ROOT, rel);
  if (!fs.existsSync(f)) { skipped.push(rel + ' (なし)'); return; }
  const before = fs.readFileSync(f, 'utf8');
  const after = fn(before);
  if (after == null) { skipped.push(rel + ' (挿入点なし)'); return; }
  if (after !== before) { fs.writeFileSync(f, after); changed++; }
}
const has = (s) => s.includes('<!--EERU-INTENT-->');

// トップ＝信頼確認（他社との違い＝正直セクション冒頭）
patch('index.html', (s) => has(s) ? s : s.replace(
  '<h2 class="honest-h">他社との違いは？',
  guideInline('ぼく、エールくん。まずは“この会社、信じていいかな？”だよね。代表と実績、相談の流れを順に見ていこう。') + '\n      <h2 class="honest-h">他社との違いは？'));

// 空き家＝管理・選択肢（売り方の結論の前）
patch('akiya/index.html', (s) => has(s) ? s : s.replace(
  '<h2 class="h2 rv">空き家を売る選択肢は、',
  guideInline('ぼく、エールくん。売るか、管理するか、まだ決めてなくて大丈夫。持つ費用と選択肢を一緒に比べよう。') + '\n    <h2 class="h2 rv">空き家を売る選択肢は、'));

// 支援法人＝管理の相談先（既存の吹き出しを意図文へ差し替え）
patch('akiya/shien-hojin/index.html', (s) => s.replace(
  'ぼく、エールくん。制度の名前は難しくても、相談先の選び方から一緒に整理しよう。',
  'ぼく、エールくん。制度の名前より、まず“誰に何を頼めるか”。管理の相談先から整理しよう。'));

// エリア一覧＝相場の入口（既存文を意図文へ）
patch('area/index.html', (s) => s.replace(
  'ぼく、エールくん。まずは自分の市・地区の相場から見てみてね。',
  'ぼく、エールくん。“自分の家はいくら？”の答えは地区で変わるよ。まずは自分の市・地区の相場から見てみてね。'));

// エリア各市＝相場（FV冒頭の汎用文を市名入り意図文へ）
const stats = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/district-stats.json'), 'utf8'));
for (const slug of Object.keys(stats.cities)) {
  const city = stats.cities[slug].city;
  patch(`area/${slug}/index.html`, (s) => s.replace(
    'ぼく、エールくん。このページはぼくが案内するよ！',
    `ぼく、エールくん。${city}で“自分の家はいくら？”を知りたい人へ。まず地区の相場を感覚でつかもう。`));
}

// コラム一覧＝制度
patch('blog/index.html', (s) => s.replace(
  'ぼく、エールくん。全部読まなくて大丈夫。困りごとに近いところからどうぞ。',
  'ぼく、エールくん。制度の名前で来た人へ。全部読まなくて大丈夫。期限と、次に誰へ聞くかだけ拾っていこう。'));

// コラム記事＝制度の当てはめ（管理系は管理の続け方）: h1直後（アイキャッチの前）
const blogDir = path.join(ROOT, 'blog');
for (const slug of fs.readdirSync(blogDir)) {
  const rel = `blog/${slug}/index.html`;
  if (!fs.existsSync(path.join(ROOT, rel))) continue;
  const speech = slug.startsWith('kanri-') ? BLOG_KANRI_SPEECH : BLOG_SPEECH;
  patch(rel, (s) => {
    if (has(s)) return s;
    const m = s.match(/<h1>[\s\S]*?<\/h1>/);
    if (!m) return null;
    return s.replace(m[0], m[0] + '\n  ' + guide(speech));
  });
}

// LP＝特定の悩み: FVのリード文直後
for (const [slug, speech] of Object.entries(LP_SPEECH)) {
  patch(`lp/${slug}/index.html`, (s) => {
    if (has(s)) return s;
    const m = s.match(/<p class="lp-lead">[\s\S]*?<\/p>/);
    if (!m) return null;
    return s.replace(m[0], m[0] + '\n' + guide(speech));
  });
}

console.log(`eeru-intent: ${changed}ファイル更新` + (skipped.length ? ` / skip: ${skipped.join(', ')}` : ''));
