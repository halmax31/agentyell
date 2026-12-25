#!/usr/bin/env node
/* 同意ゲート焼き込み（2026-12-17 法務チェック案A+）
 * Meta Pixel / Microsoft Clarity の直接スニペットを全ページから外し、
 * 共通の /assets/consent.js（同意があるまで読み込まない）に一括置換する。
 * 生成ページ（data/blog/lp等）を再生成したあとも、これを実行すれば揃う。冪等。
 * 使い方: node scripts/bake-consent-gate.js [root] */
const fs = require('fs');
const path = require('path');
const ROOT = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, '..');
const TAG = '<script src="/assets/consent.js?v=20261226a"></script>';
const SKIP = new Set(['backups', 'node_modules', '.git', 'instagram', 'gas-copy', 'gas-prod',
  'research', 'hidden_files', 'app', 'liff', 'line-admin', 'doc-samples', '.r3work']);

// Clarity 1行スニペット（内部除外ガード付き）
const CLARITY_RE = /<script>\n?if\(!window\.__AE_INTERNAL&&!\/\\\.vercel\\\.app\$\/\.test\(location\.hostname\)\)\{\(function\(c,l,a,r,i,t,y\)\{[^<]*"clarity","script","x9e7w60u34"\);\}\n?<\/script>\n?/;
// Meta Pixel コメント付きブロック
const PIXEL_BLOCK_RE = /<!-- Meta Pixel[^>]*-->\n<script>\n  window\.__META_PIXEL_ID__ = '1350679777120300';[\s\S]*?<\/script>\n?/;
// Meta Pixel 1行型（lp-ad / build-ad-lp 生成）
const PIXEL_LINE_RE = /<script>!function\(f,b,e,v,n,t,s\)\{[^<]*connect\.facebook\.net[^<]*fbq\('track','PageView'\);<\/script>\n?/;

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

let changed = 0, measured = 0;
for (const file of walk(ROOT, [])) {
  let html = fs.readFileSync(file, 'utf8');
  const hasClarity = html.includes('clarity.ms/tag');
  const hasPixel = html.includes('connect.facebook.net');
  if (!hasClarity && !hasPixel) continue;
  measured++;
  const before = html;
  let placed = html.includes('/assets/consent.js');
  if (hasClarity) {
    if (!CLARITY_RE.test(html)) { console.error('clarity snippet variant unknown: ' + file); process.exit(1); }
    html = html.replace(CLARITY_RE, placed ? '' : TAG + '\n');
    placed = true;
  }
  if (hasPixel) {
    if (PIXEL_BLOCK_RE.test(html)) html = html.replace(PIXEL_BLOCK_RE, placed ? '' : TAG + '\n');
    else if (PIXEL_LINE_RE.test(html)) html = html.replace(PIXEL_LINE_RE, placed ? '' : TAG + '\n');
    else { console.error('pixel snippet variant unknown: ' + file); process.exit(1); }
    placed = true;
  }
  if (html.includes('clarity.ms/tag') || html.includes('connect.facebook.net')) {
    console.error('leftover tracker snippet: ' + file); process.exit(1);
  }
  if (html !== before) { fs.writeFileSync(file, html); changed++; }
}
console.log(`consent-gate: ${changed} files updated / ${measured} measured pages`);
