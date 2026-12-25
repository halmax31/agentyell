#!/usr/bin/env node
/* 【廃止 2026-12-17】同意ゲート導入によりPixel直接焼き込みは禁止。不足ページには consent.js を焼く。
 * Meta Pixel不足ページへの焼き込み（2026-12-17）
 * 対象: 公開(indexable)ページでPixel未設置の23件。
 * スニペットは index.html の既存実装と完全同一（__AE_INTERNAL内部除外ガード付き）。
 * GA4ブロック直後に挿入。冪等（設置済みはスキップ）。
 * 使い方: node bake-pixel.js <root>  （root配下の対象ファイルを書き換える） */
const fs = require('fs');
const path = require('path');
const ROOT = process.argv[2];
if (!ROOT) { console.error('root required'); process.exit(1); }

const SNIPPET = '<script src="/assets/consent.js?v=20261226a"></script>' + String.fromCharCode(10);

const TARGETS = [
  'about/index.html', 'akiya/index.html', 'akiya/kanri/index.html', 'akiya/shien-hojin/index.html',
  'area/index.html',
  ...['amagasaki','ikeda','inagawa','itami','kawanishi','kobe','kyoto','neyagawa','nishinomiya','osaka','takarazuka']
    .map(s => `area/${s}/index.html`),
  'buyer/index.html', 'for-agent/index.html', 'partners/index.html', 'privacy/index.html',
  'sitemap/index.html', 'staff/koji/index.html', 'voice/index.html',
];

const GA_BLOCK = `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-1JHXRYR3V4"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-1JHXRYR3V4');
</script>
`;
const GA_MIN = `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-1JHXRYR3V4');</script>\n`;

let changed = 0, skipped = 0;
for (const rel of TARGETS) {
  const file = path.join(ROOT, rel);
  let html = fs.readFileSync(file, 'utf8');
  if (html.includes('/assets/consent.js')) { skipped++; continue; }
  if (html.includes(GA_BLOCK)) html = html.replace(GA_BLOCK, GA_BLOCK + SNIPPET);
  else if (html.includes(GA_MIN)) html = html.replace(GA_MIN, GA_MIN + SNIPPET);
  else { console.error('GA block not found: ' + rel); process.exit(1); }
  fs.writeFileSync(file, html);
  changed++;
  console.log('baked: ' + rel);
}
console.log(`pixel bake: ${changed} changed / ${skipped} already had pixel / ${TARGETS.length} targets`);
