#!/usr/bin/env node
/**
 * 内部トラフィック除外ガード焼き込み（2026-12-12 P0）
 * 自社端末で一度 https://agentyell.jp/?ae_internal=1 を開くと localStorage に記録され、
 * 以後その端末では GA4 / Clarity / Meta Pixel を読み込まない。
 * 解除は ?ae_internal=0 。IP除外（GA4管理画面・Clarity IPブロック）と併用する前提。
 * 冪等：何度実行しても差分ゼロ。
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const GUARD = `<script id="ae-internal-guard">/*内部除外: ?ae_internal=1 で自社端末を計測対象外に(解除は=0)*/try{var _q=new URLSearchParams(location.search);if(_q.get('ae_internal')==='1')localStorage.setItem('ae_internal','1');if(_q.get('ae_internal')==='0')localStorage.removeItem('ae_internal');if(localStorage.getItem('ae_internal')==='1'){window.__AE_INTERNAL=true;window['ga-disable-G-1JHXRYR3V4']=true;}}catch(e){}</script>\n`;

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['backups', 'node_modules', '.git', 'instagram', 'gas-copy', 'gas-prod'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}
let changed = 0, total = 0;
for (const file of walk(ROOT, [])) {
  let html = fs.readFileSync(file, 'utf8');
  if (!html.includes('G-1JHXRYR3V4') && !html.includes('clarity.ms')) continue;
  total++;
  const before = html;
  if (!html.includes('ae-internal-guard')) {
    if (html.includes('clarity.ms')) {
      // Clarityスニペットの直前に挿入（同一行型・改行型の両対応）
      html = html.replace(/<script>if\(!\/\\\.vercel\\\.app\$\/\.test\(location\.hostname\)\)/,
        GUARD + '<script>if(!window.__AE_INTERNAL&&!/\\.vercel\\.app$/.test(location.hostname))');
      html = html.replace(/<script>\nif\(!\/\\\.vercel\\\.app\$\/\.test\(location\.hostname\)\)/,
        GUARD + '<script>\nif(!window.__AE_INTERNAL&&!/\\.vercel\\.app$/.test(location.hostname))');
    } else {
      html = html.replace('<!-- Google tag (gtag.js) -->', GUARD + '<!-- Google tag (gtag.js) -->');
    }
  }
  // 既存Clarity条件へのガード追加（挿入済みでも条件だけ旧い場合）
  html = html.replace(/<script>if\(!\/\\\.vercel\\\.app\$\/\.test\(location\.hostname\)\)\{\(function\(c,l,a,r,i,t,y\)/,
    '<script>if(!window.__AE_INTERNAL&&!/\\.vercel\\.app$/.test(location.hostname)){(function(c,l,a,r,i,t,y)');
  html = html.replace(/<script>\nif\(!\/\\\.vercel\\\.app\$\/\.test\(location\.hostname\)\)\{\(function\(c,l,a,r,i,t,y\)/,
    '<script>\nif(!window.__AE_INTERNAL&&!/\\.vercel\\.app$/.test(location.hostname)){(function(c,l,a,r,i,t,y)');
  // Meta Pixel条件へのガード追加
  html = html.replace(/if \(\/\^\\d\{10,\}\$\/\.test\(window\.__META_PIXEL_ID__\)\)/,
    'if (!window.__AE_INTERNAL && /^\\d{10,}$/.test(window.__META_PIXEL_ID__))');
  if (html !== before) { fs.writeFileSync(file, html); changed++; }
}
console.log(`internal-optout: ${changed} files updated / ${total} measured pages`);
