/* ============================================================
   Instagram最新投稿の静的HTML焼き込み — berger/hp-ig-contact
   scripts/bake-ig.js

   目的:
     トップページの「Instagramの最新投稿」セクションは、外部ウィジェットや
     埋め込みJSを使わず、assets/data/ig-posts.json の内容をビルド時に
     静的HTMLとして焼き込む（bake-district.js と同じ方式）。
     表示が速く、Instagram側の仕様変更でも壊れない。

   データ形式（assets/data/ig-posts.json）:
     {
       "profile": "https://www.instagram.com/agentyell/",
       "posts": [
         {
           "id": "post-02",                 // 管理用ID（重複しない文字列）
           "date": "2026-12-08",            // 投稿日 YYYY-MM-DD（新しい順に並べる）
           "title": "投稿タイトル",           // カードの説明・alt の土台
           "url": "https://www.instagram.com/p/XXXX/",  // 個別投稿URL（不明ならプロフィールURL）
           "type": "carousel",              // image | carousel | reel
           "images": [                      // 表示画像（正方形WebP推奨）
             { "src": "/assets/img/ig/post-02-slide1.webp", "alt": "代替テキスト" }
           ]
         }
       ]
     }

   描画ルール:
     - カードは「画像1枚につき1カード」。カルーセルは全スライドを並べ、
       各カードに「n / 総数」バッジを付ける。リールは先頭画像に ▶ バッジ。
     - 表示は最大 MAX_CARDS 枚まで（新しい投稿から）。
     - マーカー <!--CMS:IGPOSTS--> 〜 <!--/CMS:IGPOSTS--> の中身を毎回
       まるごと差し替えるので冪等。失敗しても例外を投げず、公開を止めない。
   ============================================================ */

const fs = require('fs');
const path = require('path');

const MAX_CARDS = 8;

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const IG_ICON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.6" cy="6.4" r="1.15" fill="currentColor" stroke="none"/></svg>';
const PLAY_ICON = '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M7 4.8v14.4c0 .9 1 1.5 1.8 1L20 13a1.2 1.2 0 0 0 0-2L8.8 3.9C8 3.4 7 4 7 4.8z"/></svg>';

function cardHtml(post, img, idx, total) {
  const badges = [];
  if (post.type === 'reel') {
    badges.push('<span class="ig-badge ig-badge-reel">' + PLAY_ICON + 'リール</span>');
  } else if (post.type === 'carousel' && total > 1) {
    badges.push('<span class="ig-badge">' + (idx + 1) + ' / ' + total + '</span>');
  }
  const alt = img.alt || post.title || 'Instagram投稿';
  return '<a class="ig-card" href="' + esc(post.url) + '" target="_blank" rel="noopener" ' +
    'aria-label="Instagramで見る：' + esc(post.title || alt) + '" data-track="top-ig-post">' +
    '<img src="' + esc(img.src) + '" alt="' + esc(alt) + '" width="1080" height="1080" loading="lazy" decoding="async">' +
    badges.join('') +
    '<span class="ig-ov">' + IG_ICON + 'Instagramで見る</span></a>';
}

function renderCards(data) {
  const posts = (data.posts || []).slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  const cards = [];
  for (const post of posts) {
    const images = post.images || [];
    images.forEach((img, i) => {
      if (cards.length < MAX_CARDS) cards.push(cardHtml(post, img, i, images.length));
    });
    if (cards.length >= MAX_CARDS) break;
  }
  return cards.join('\n');
}

function bakeAll(root) {
  const log = [];
  try {
    let dataPath = path.join(root, 'assets/data/ig-posts.json');
    if (!fs.existsSync(dataPath)) dataPath = path.join(__dirname, '..', 'assets/data/ig-posts.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    const file = path.join(root, 'index.html');
    if (!fs.existsSync(file)) return log;
    const html = fs.readFileSync(file, 'utf8');
    const a = '<!--CMS:IGPOSTS-->', b = '<!--/CMS:IGPOSTS-->';
    const i = html.indexOf(a), j = html.indexOf(b);
    if (i < 0 || j < 0) { log.push('IG焼き込みをスキップ: index.html にマーカーなし'); return log; }
    const cards = renderCards(data);
    const out = html.slice(0, i + a.length) + '\n' + cards + '\n' + html.slice(j);
    if (out !== html) {
      fs.writeFileSync(file, out);
      const n = cards ? cards.split('\n').length : 0;
      log.push('index: Instagram投稿カード ' + n + '枚を静的焼き込み');
    }
  } catch (e) {
    log.push('IG焼き込みをスキップ: ' + e.message);
  }
  return log;
}

if (require.main === module) {
  const root = path.join(__dirname, '..');
  const log = bakeAll(root);
  console.log('[bake-ig] ' + (log.join(' / ') || '変更なし'));
}

module.exports = { bakeAll, renderCards };
