#!/usr/bin/env node
/*
 * IndexNow 送信スクリプト（Bing / Yandex 等へURL更新を即時通知する）
 *   使い方: node scripts/indexnow.js            … sitemap-main.xml + sitemap-districts.xml の全URLを送信
 *           node scripts/indexnow.js <URL...>   … 指定URLだけ送信
 * キーはリポジトリ直下の <key>.txt（中身がキー文字列）で公開し、検索エンジンが所有権を確認する。
 * 前提: キーファイルが本番 https://agentyell.jp/<key>.txt で公開されていること（デプロイ後に実行）。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const HOST = 'agentyell.jp';
const SITE = 'https://' + HOST;

// ルート直下の「32文字hex.txt で中身も同じ」ファイルをキーとして使う
// （Bing認証用など中身が違うtxtは除外する）
function findKey() {
  for (const f of fs.readdirSync(ROOT)) {
    if (/^[0-9a-f]{32}\.txt$/.test(f)) {
      const key = f.slice(0, -4);
      if (fs.readFileSync(path.join(ROOT, f), 'utf8').trim() === key) return key;
    }
  }
  throw new Error('IndexNowキーファイル(<key>.txt)が見つかりません');
}

function sitemapUrls() {
  const urls = [];
  for (const f of ['sitemap-main.xml', 'sitemap-districts.xml']) {
    const x = fs.readFileSync(path.join(ROOT, f), 'utf8');
    for (const m of x.matchAll(/<loc>([^<]+)<\/loc>/g)) urls.push(m[1].trim());
  }
  return [...new Set(urls)];
}

(async () => {
  const key = findKey();
  const args = process.argv.slice(2);
  const urlList = args.length ? args : sitemapUrls();
  const body = { host: HOST, key, keyLocation: `${SITE}/${key}.txt`, urlList };
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
  });
  console.log(`[indexnow] ${urlList.length}件送信 → HTTP ${res.status}` + (res.status === 200 || res.status === 202 ? '（受付完了）' : ' ' + (await res.text()).slice(0, 200)));
  if (res.status !== 200 && res.status !== 202) process.exit(1);
})().catch((e) => { console.error('[indexnow] エラー:', e.message); process.exit(1); });
