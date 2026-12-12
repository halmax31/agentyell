#!/usr/bin/env node
// 投稿別漏斗計測リンク生成（2026-12-12）
// 使い方: node scripts/utm-link.js <投稿ID> [媒体] [配置]
//   例: node scripts/utm-link.js reel-07 instagram story
//       node scripts/utm-link.js reel-07 tiktok comment
//       node scripts/utm-link.js post-08 youtube description
// 投稿IDは reel-07 / post-08 のような英数字・ハイフン・アンダースコアのみ
// （track.js が不正な utm_content を捨てるため。個人情報は絶対に入れない）。
// プロフィールリンクは全投稿共通の1本しか置けないため投稿別には割れない。
// 投稿別に割れるのは、ストーリーのリンクスタンプ・コメント欄・概要欄など
// 投稿ごとに貼れる場所へこのリンクを置いた場合だけ。
const post = (process.argv[2] || '').toLowerCase();
const source = (process.argv[3] || 'instagram').toLowerCase();
const medium = (process.argv[4] || 'story').toLowerCase();
const ok = /^[a-z0-9][a-z0-9_-]{0,39}$/;
if (!ok.test(post) || !ok.test(source) || !ok.test(medium)) {
  console.error('使い方: node scripts/utm-link.js <投稿ID 例:reel-07> [媒体 例:instagram] [配置 例:story|comment|description|profile]');
  process.exit(1);
}
const q = `utm_source=${source}&utm_medium=${medium}&utm_campaign=post&utm_content=${post}`;
console.log(`投稿別リンク（/links/ 経由）: https://agentyell.jp/links/?${q}`);
console.log(`査定フォーム直行:             https://agentyell.jp/form/?${q}`);
console.log('');
console.log('参考: プロフィールリンク（全投稿共通・投稿別には割れない）');
console.log(`  https://agentyell.jp/links/?utm_source=${source}&utm_medium=profile&utm_campaign=links`);
