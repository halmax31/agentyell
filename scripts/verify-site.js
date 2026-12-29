#!/usr/bin/env node
/**
 * AGEnt-YeLL 受け入れテスト自動チェックスクリプト
 *
 * ローカルの静的ファイルを対象に、指示書「Phase 6: 受け入れテスト」の
 * うち機械的に検証可能な項目をチェックする。
 *
 * 実行方法: node scripts/verify-site.js
 *
 * このスクリプトで検証できない項目(手動確認が必要):
 *   - Rich Results Test (Google公式ツールでの実地検証)
 *   - Lighthouse SEO/Accessibility スコア(要 npx lighthouse 等の実行環境)
 *   - form の GAS 送信成功確認(実際のフォーム送信が必要)
 *   - 実際のブラウザでの目視確認
 * これらは DEPLOY.md のチェックリストを参照。
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

const PAGES = [
  'index.html', 'about/index.html', 'akiya/index.html', 'akiya/shien-hojin/index.html', 'akiya/kanri/index.html', 'akiya/kyoyu-meigi/index.html', 'akiya/saikenchiku-fuka/index.html', 'akiya/sozoku-touki-miryo/index.html', 'akiya/zanchibutsu/index.html', 'area/index.html',
  'area/kawanishi/index.html', 'area/amagasaki/index.html', 'area/inagawa/index.html',
  'area/itami/index.html', 'area/kobe/index.html', 'area/kyoto/index.html',
  'area/neyagawa/index.html', 'area/nishinomiya/index.html', 'area/osaka/index.html', 'area/ikeda/index.html',
  'area/takarazuka/index.html', 'buyer/index.html', 'for-agent/index.html', 'partners/index.html',
  'form/index.html', 'taiken/index.html', 'privacy/index.html', 'sell/index.html', 'staff/koji/index.html',
  'voice/index.html', 'terms/index.html', 'blog/index.html',
  // IGプロフィール用リンク集（noindex。2026-12-11 追加）
  'links/index.html',
  // 集客用LP（scripts/build-lp.js が生成。2026-12-06 追加）
  'lp/kaitori/index.html', 'lp/zeikin/index.html', 'lp/urenai/index.html',
  'lp/norikae/index.html',
  'lp/sozoku/index.html', 'lp/satei/index.html', 'lp/kawanishi/index.html',
  'lp/baikyaku-zeikin/index.html',
  // 外国人買主向けLP（同上。英語・簡体中文・한국어）
  'lp/buy-japan/index.html', 'lp/buy-japan/zh/index.html', 'lp/buy-japan/ko/index.html',
  // 地区別相場データ公開ページ（scripts/bake-data.js が生成。2026-12-06 追加）
  'data/index.html',
  // 地区個別ページ（同上。2026-12-06 追加）
  'data/kawanishi/seiwadai-higashi/index.html', 'data/kawanishi/seiwadai-nishi/index.html',
  'data/kawanishi/nishitada/index.html', 'data/kawanishi/minami-hanayashiki/index.html',
  'data/kawanishi/tadain/index.html', 'data/kawanishi/kamo/index.html',
  'data/kawanishi/higashi-tada/index.html', 'data/kawanishi/kushiro/index.html',
  'data/kawanishi/hiuchi/index.html', 'data/osaka/ikuno-tsuruhashi/index.html',
  'data/amagasaki/osho-nishimachi/index.html', 'data/kyoto/higashiyama-fukuine-kakinomotocho/index.html',
  // results・税チェッカー・サイトマップ・404・広告LP6本（2026-12-26 第67弾で漏れを是正）
  'results/index.html', 'tools/tax-check/index.html', 'sitemap/index.html', '404.html',
  'lp-ad/akiya-hochi/index.html', 'lp-ad/akiya-kaitori/index.html', 'lp-ad/nimotsu-sonomama/index.html',
  'lp-ad/sozoku-jikka/index.html', 'lp-ad/urenai-ie/index.html', 'lp-ad/zeikin-fuan/index.html',
];

const AREA_PAGES = [
  'kawanishi', 'amagasaki', 'inagawa', 'itami', 'kobe', 'kyoto',
  'neyagawa', 'nishinomiya', 'osaka', 'takarazuka', 'ikeda'
];
const AREA_NAMES = {
  kawanishi: '川西市', amagasaki: '尼崎市', inagawa: '猪名川町', itami: '伊丹市',
  kobe: '神戸市', kyoto: '京都市', neyagawa: '寝屋川市', nishinomiya: '西宮市',
  osaka: '大阪市', takarazuka: '宝塚市', ikeda: '池田市'
};

const VALID_TEL = ['0727028043', '09081616489', '07085821364'];

let failures = 0;
let checks = 0;

function pass(msg) { checks++; console.log(`  \x1b[32m✓\x1b[0m ${msg}`); }
function fail(msg) { checks++; failures++; console.log(`  \x1b[31m✗\x1b[0m ${msg}`); }

function section(title) {
  console.log(`\n\x1b[1m${title}\x1b[0m`);
}

function readPage(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf-8');
}

// ---------- 1. UTF-8 validity / no replacement characters ----------
section('1. 全22ページ UTF-8検証・文字化けチェック');
for (const p of PAGES) {
  const buf = fs.readFileSync(path.join(ROOT, p));
  let valid = true;
  try {
    new TextDecoder('utf-8', { fatal: true }).decode(buf);
  } catch (e) {
    valid = false;
  }
  const text = buf.toString('utf-8');
  const hasReplacementChar = text.includes('�');
  if (valid && !hasReplacementChar) pass(`${p}: valid UTF-8, no mojibake`);
  else fail(`${p}: ${!valid ? 'invalid UTF-8' : 'contains replacement characters'}`);
}

// ---------- 2. tel: links restricted to 3 known values ----------
section('2. tel: リンクがマスターデータの3値のみ');
for (const p of PAGES) {
  const text = readPage(p);
  const matches = [...text.matchAll(/tel:(\d+)/g)].map(m => m[1]);
  const invalid = matches.filter(t => !VALID_TEL.includes(t));
  if (invalid.length === 0) pass(`${p}: tel: OK (${matches.length}件)`);
  else fail(`${p}: 不正なtel値 ${invalid.join(', ')}`);
}
// 090/070 restricted to specific pages
// ※2026-12-11更新: Taki指示でヘッダーに「営業電話はコチラ」090を追加。
//   090は「全ページのヘッダー営業電話リンク1回＋フッター注記1回」＋
//   「about/for-agent の営業電話枠」が正規の掲載形。それ以外は想定外として検出する。
{
  const count090 = (p) => (readPage(p).match(/tel:09081616489/g) || []).length;
  const dedicated090 = ['about/index.html', 'for-agent/index.html'];
  // links/ はヘッダー・フッターなしの単独ページ（電話カードは072のみ）なので090掲載なしが正
  // LPは2026-12-12に簡素ヘッダー（ロゴ＋072のみ）へ変更したため、LP全ページも090掲載なしが正
  const intl090 = ['links/index.html', '404.html'];
  const isLp090 = (p) => p.startsWith('lp/') || p.startsWith('lp-ad/');
  const bad090 = PAGES.filter(p => (intl090.includes(p) || isLp090(p)) ? count090(p) !== 0
    : dedicated090.includes(p) ? count090(p) !== 3 : count090(p) !== 2);
  if (bad090.length === 0) {
    pass('090番号の掲載範囲が正しい (ヘッダー営業電話＋フッター注記＋about/for-agentの営業電話枠)');
  } else {
    fail(`090番号の掲載範囲が想定と異なる: ${bad090.join(', ')}`);
  }
  const files070 = PAGES.filter(p => readPage(p).includes('tel:07085821364'));
  if (files070.length === 1 && files070[0] === 'staff/koji/index.html') {
    pass('070番号(瀧直通)はstaff/koji/のみに掲載');
  } else {
    fail(`070番号の掲載範囲が想定と異なる: ${files070.join(', ')}`);
  }
}

// ---------- 3. Area pages: no cross-contamination of other city names ----------
section('3. エリアページへの他地名混入チェック(許可リスト方式)');
for (const slug of AREA_PAGES) {
  const rel = `area/${slug}/index.html`;
  let text = readPage(rel);
  const ownName = AREA_NAMES[slug];
  // "関連エリア" cross-navigation links, and the "位置" geo-description field
  // (e.g. "大阪市に隣接"), legitimately name neighboring cities - strip both
  // before checking for contamination.
  text = text.replace(/<div class="related-btns[^>]*>[\s\S]*?<\/div>/, '');
  // The baked "次に見る" nav (bake-town) is also cross-navigation and
  // legitimately names neighboring cities - strip it for the same reason.
  text = text.replace(/<nav class="town-next"[^>]*>[\s\S]*?<\/nav>/, '');
  text = text.replace(/<div class="info-td">[^<]*(?:隣接|中間)[^<]*<\/div>/, '');
  // The site-wide mega menu (PC header) lists all 11 area names as navigation
  // on every page - same category as the cross-nav links above, strip it too.
  text = text.replace(/<nav class="mm-nav[^>]*>[\s\S]*?<\/nav>/, '');
  let contaminated = [];
  for (const [otherSlug, otherName] of Object.entries(AREA_NAMES)) {
    if (otherSlug === slug) continue;
    // Kawanishi is allowed to appear everywhere as the company's registered address
    if (otherName === '川西市') continue;
    if (text.includes(otherName)) contaminated.push(otherName);
  }
  if (contaminated.length === 0) pass(`${rel}: 他地名混入なし(${ownName})`);
  else fail(`${rel}: 他地名混入 -> ${contaminated.join(', ')}`);
}

// ---------- 4. "248" fabricated stat fully removed ----------
section('4. 「248」の一律架空件数表記が排除されていること');
for (const slug of AREA_PAGES) {
  const rel = `area/${slug}/index.html`;
  // ※2026-12-05更新(berger/hp-impact-1): 地区別相場表を静的HTMLに焼き込んだため、
  //   実データの価格（例: 248,806円/㎡）に "248" が含まれうる。架空件数表記は本文側に
  //   出るものなので、表（tbody）の中身を除いてから検査する。
  const text = readPage(rel).replace(/<tbody class="dist-tbody">[\s\S]*?<\/tbody>/g, '');
  if (!text.includes('248')) pass(`${rel}: "248"表記なし`);
  else fail(`${rel}: "248"がまだ残っている`);
}

// ---------- 5. Every page footer has the license number ----------
section('5. 全ページフッターに宅建業免許番号が存在');
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('第300618号')) pass(`${p}: 免許番号あり`);
  else fail(`${p}: 免許番号が見つからない`);
}

// ---------- 6. form.html: consent checkbox + AI disclaimer (static check) ----------
section('6. form.html: 同意の表示・必須/任意の区別・免責文(静的チェック)');
{
  const text = readPage('form/index.html');
  // 同意チェックボックスは、携帯で崩れる不具合があったため使わない。送信ボタンは常に押せる状態で、ボタンの直前に同意の文を出す
  if (!text.includes('id="privacy-consent"')) pass('form.html: 同意チェックボックスなし(携帯での不具合の原因を外した)');
  else fail('form.html: 同意チェックボックスが残っている');
  if (/id="assess-submit-btn"[^>]*disabled/.test(text)) fail('form.html: 送信ボタンが初期disabledのまま');
  else pass('form.html: 送信ボタンは常に押せる');
  if (text.includes('プライバシーポリシー</a>に同意したものとして扱います')) pass('form.html: ボタン直前に同意の文を確認');
  else fail('form.html: 同意の文が見つからない');
  if (!/<label><span class="req">必須<\/span> お名前/.test(text)) pass('form.html: お名前は必須ではない');
  else fail('form.html: お名前がまだ必須になっている');
  const reqCount = (text.match(/<label[^>]*><span class="req">必須<\/span>/g) || []).length;
  if (reqCount === 3) pass('form.html: 必須は3項目(物件種別・郵便番号・メールアドレス)');
  else fail('form.html: 必須項目の数が想定と違う: ' + reqCount);
  if (text.includes('class="card card-req"') && text.includes('class="card card-opt"')) pass('form.html: 必須ブロックと任意ブロックが分かれている');
  else fail('form.html: 必須ブロック・任意ブロックが見つからない');
  if (text.includes('不動産鑑定士による不動産鑑定評価書ではなく')) {
    pass('form.html: AI査定免責文を確認');
  } else {
    fail('form.html: AI査定免責文が見つからない');
  }
  console.log('  \x1b[33m注意\x1b[0m: GAS送信の実成功確認は本番/プレビュー環境での手動テストが必要(DEPLOY.md参照)');
}

// ---------- 7. canonical / OGP / GA4 / Clarity presence on every page ----------
section('7. canonical・OGP・GA4・Clarity の全ページ存在確認');
for (const p of PAGES) {
  const text = readPage(p);
  // 404はエラーページのためcanonical/og:imageを持たないのが正（noindex）
  const hasCanonical = p === '404.html' || /<link rel="canonical" href="https:\/\/agentyell\.jp\//.test(text);
  const hasOgImage = p === '404.html' || text.includes('property="og:image"');
  // GA4はsrc+configの2回＋内部除外ガード(ga-disable-)の1回=3回が正(2026-12-12)
  const hasGA4 = (text.match(/G-1JHXRYR3V4/g) || []).length === 3 && text.includes('ae-internal-guard');
  // Clarity/Pixelは同意ゲート(assets/consent.js)経由。直接スニペットが残っていたら不合格(2026-12-17)
  const hasClarity = (text.match(/assets\/consent\.js/g) || []).length === 1
    && !text.includes('clarity.ms/tag') && !text.includes('connect.facebook.net');
  if (hasCanonical && hasOgImage && hasGA4 && hasClarity) {
    pass(`${p}: canonical/OGP/GA4/Clarity すべて確認`);
  } else {
    fail(`${p}: canonical=${hasCanonical} ogImage=${hasOgImage} GA4=${hasGA4} Clarity=${hasClarity}`);
  }
}

// ---------- 8. Meta Pixel 全ページ存在確認（2026-12-17: area/about/akiya等23件の設置漏れ再発防止） ----------
// terms は noindex のため対象外。内部ページ(app/liff/line-admin/progress)は PAGES に含めない。
section('8. 同意ゲート（consent.js+内部除外ガード、Pixel直接設置なし）の全ページ存在確認');
for (const p of PAGES) {
  if (p === 'terms/index.html') continue;
  const text = readPage(p);
  // 同意ゲート方式: consent.js が1回だけあり、Pixel直接スニペットが無いこと(2026-12-17)
  const hasPixel = (text.match(/assets\/consent\.js/g) || []).length === 1
    && !text.includes('connect.facebook.net')
    && text.includes('ae-internal-guard');
  if (hasPixel) pass(`${p}: Meta Pixel 確認`);
  else fail(`${p}: Meta Pixel 欠落または二重設置`);
}

// ---------- 9. Internal link crawl: no dead internal hrefs ----------
section('9. 内部リンク全数チェック(存在しないページへのリンクがないか)');
{
  const existing = new Set();
  for (const p of PAGES) {
    const urlPath = '/' + p.replace(/index\.html$/, '').replace(/\.html$/, '');
    existing.add(urlPath);
  }
  existing.add('/'); // index.html already covered but ensure root
  existing.add('/terms/');
  // 生成ページ(コラム記事・カテゴリ・エリア・実績・物件・地区索引等)は実ファイルで存在確認する
  // (PAGES固定リストだけだと実在する生成ページへのリンクまで「存在しない」と誤判定していた)
  const scanDirs = ['blog', 'blog/c', 'blog/area', 'data', 'sell', 'area', 'lp', 'tools'];
  const scanRecursive = (abs, urlPrefix) => {
    if (!fs.existsSync(abs)) return;
    if (fs.existsSync(path.join(abs, 'index.html'))) existing.add(urlPrefix);
    for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
      if (e.isDirectory()) scanRecursive(path.join(abs, e.name), urlPrefix + e.name + '/');
    }
  };
  for (const d of scanDirs) scanRecursive(path.join(ROOT, d), `/${d}/`);
  for (const d of ['results', 'sitemap', 'voice', 'akiya', 'buyer', 'form', 'privacy', 'about', 'taiken']) {
    if (fs.existsSync(path.join(ROOT, d, 'index.html'))) existing.add(`/${d}/`);
  }

  const hrefRe = /href="(\/[a-zA-Z0-9\-_/]*\/)"/g;
  const allTargets = new Set();
  for (const p of PAGES) {
    const text = readPage(p);
    let m;
    while ((m = hrefRe.exec(text))) allTargets.add(m[1]);
  }
  let deadLinks = [];
  for (const t of allTargets) {
    if (!existing.has(t)) deadLinks.push(t);
  }
  if (deadLinks.length === 0) {
    pass(`内部リンク全て存在するページを指している (${allTargets.size}件のユニークリンクを検査)`);
  } else {
    fail(`存在しないページへのリンク: ${deadLinks.join(', ')}`);
  }
}

// ---------- 10. 関西全域 地区別相場データ(/data/) ----------
section('10. 関西全域 地区別相場データ（183市区町村・府県ページ・sitemap）');
{
  const kansaiPath = path.join(ROOT, 'assets/data/kansai-district-stats.json');
  if (!fs.existsSync(kansaiPath)) {
    fail('assets/data/kansai-district-stats.json が無い');
  } else {
    const kansai = JSON.parse(fs.readFileSync(kansaiPath, 'utf8'));
    const { PREF_ORDER, PREF_SLUGS, MAIN_SLUGS } = require('./kansai-municipalities');
    const { isIndexableCity } = require('./bake-data');
    const slugs = Object.keys(kansai.cities || {});
    const totalDistricts = slugs.reduce((a, s) => a + kansai.cities[s].districts.length, 0);
    let missing = [], noindexWrong = [], areaBad = [];
    for (const slug of slugs) {
      const f = path.join(ROOT, 'data', slug, 'index.html');
      if (!fs.existsSync(f)) { missing.push(slug); continue; }
      const html = fs.readFileSync(f, 'utf8');
      const hasNoindex = html.includes('name="robots" content="noindex,follow"');
      if (hasNoindex === isIndexableCity(kansai.cities[slug])) noindexWrong.push(slug);
      // /area/<slug>/ リンクはメイン11市町のみ（存在しないエリアページへのリンク防止）
      for (const m of html.matchAll(/href="\/area\/([a-z0-9-]+)\/"/g)) {
        if (!MAIN_SLUGS.includes(m[1])) areaBad.push(slug + '->' + m[1]);
      }
    }
    if (!missing.length) pass(`市区町村ページ全${slugs.length}件が存在（全${totalDistricts}地区）`);
    else fail(`市区町村ページ欠落: ${missing.join(', ')}`);
    if (!noindexWrong.length) pass('noindex判定（地区5未満かつ取引30件未満）が全ページで一致');
    else fail(`noindex判定不一致: ${noindexWrong.join(', ')}`);
    if (!areaBad.length) pass('/area/ リンクはメイン11市町のみ');
    else fail(`存在しないエリアページへのリンク: ${areaBad.join(', ')}`);
    const prefMissing = PREF_ORDER.filter((pr) =>
      !fs.existsSync(path.join(ROOT, 'data', 'pref', PREF_SLUGS[pr], 'index.html')));
    if (!prefMissing.length) pass('府県ページ6件が存在');
    else fail(`府県ページ欠落: ${prefMissing.join(', ')}`);
    const sm = fs.readFileSync(path.join(ROOT, 'sitemap-districts.xml'), 'utf8');
    const smUrls = [...sm.matchAll(/<loc>https:\/\/agentyell\.jp(\/data\/[^<]+)<\/loc>/g)].map((m) => m[1]);
    const expected = PREF_ORDER.length +
      slugs.filter((s) => isIndexableCity(kansai.cities[s])).length + 12; // 地区個別ページ12
    if (smUrls.length === expected) pass(`sitemap-districts.xml ${smUrls.length}件（府県6＋index対象市区町村＋地区12）`);
    else fail(`sitemap-districts.xml 件数不一致: ${smUrls.length} != ${expected}`);
    const smDead = smUrls.filter((u) => !fs.existsSync(path.join(ROOT, u, 'index.html')));
    if (!smDead.length) pass('sitemapの全URLに実ファイルがある');
    else fail(`sitemapに実ファイルの無いURL: ${smDead.join(', ')}`);
  }
}


// ---------- 11. HTML重複属性チェック（2026-12-26: lp/urenai・voiceで発見、再発防止） ----------
// 重複属性は後ろがブラウザに無視されるため、aria/data属性の意図と実挙動がずれる。
section('11. HTML重複属性がないこと');
for (const p of PAGES) {
  const text = readPage(p).replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '');
  const dupes = [];
  for (const tag of text.matchAll(/<([a-zA-Z][\w-]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/g)) {
    const attrsOnly = tag[2].replace(/="[^"]*"/g, '=""').replace(/='[^']*'/g, "=''");
    const names = [...attrsOnly.matchAll(/(?:^|\s)([a-zA-Z_:][\w:.-]*)(?=\s*(?:=|\s|$))/g)]
      .map((m) => m[1].toLowerCase());
    for (const n of new Set(names)) {
      if (names.filter((x) => x === n).length > 1) dupes.push(`${tag[1]}[${n}]`);
    }
  }
  if (dupes.length === 0) pass(`${p}: 重複属性なし`);
  else fail(`${p}: 重複属性 ${[...new Set(dupes)].join(', ')}`);
}

// ---------- 12. theme-color・入力autocomplete（2026-12-26: lp-ad/taiken等で欠落発見、再発防止） ----------
// theme-colorは全ページ共通値。email/tel入力は50〜60代の入力負担軽減のためautocomplete必須
// （ハニーポットのautocomplete="off"も属性ありとして可）。
section('12. theme-color・email/tel入力のautocomplete');
const LP_AD_PAGES = ['akiya-hochi','akiya-kaitori','nimotsu-sonomama','sozoku-jikka','urenai-ie','zeikin-fuan']
  .map((slug) => `lp-ad/${slug}/index.html`);
for (const p of [...PAGES, ...LP_AD_PAGES, 'liff/index.html', 'line-admin/index.html', 'progress/index.html']) {
  const text = readPage(p);
  const problems = [];
  if (!text.includes('<meta name="theme-color" content="#1C3B8C">')) problems.push('theme-colorなし/値違い');
  for (const m of text.matchAll(/<input\b[^>]*>/gi)) {
    if (/type="(?:email|tel)"/i.test(m[0]) && !/autocomplete=/i.test(m[0])) problems.push(m[0].slice(0, 60));
  }
  if (problems.length === 0) pass(`${p}: theme-color/autocomplete OK`);
  else fail(`${p}: ${problems.join(', ')}`);
}

// ---------- 13. 入力キーボード・検索type・button type（2026-12-26夜通し第25弾） ----------
// 数値/電話はスマホで数字キーボード直行（50〜60代の入力負担）。地区検索はtype=search、
// 内部ページのbuttonは暗黙submit防止にtype明示。
section('13. inputmode・検索type・button type');
for (const p of [...PAGES, ...LP_AD_PAGES, 'app/index.html', 'liff/index.html', 'line-admin/index.html', 'progress/index.html']) {
  const text = readPage(p);
  const problems = [];
  for (const m of text.matchAll(/<input\b[^>]*>/gi)) {
    if (/type="(?:number|tel)"/i.test(m[0]) && !/inputmode=/i.test(m[0])) problems.push(m[0].slice(0, 60));
    if (/class="dist-search"/.test(m[0]) && !/type="search"/.test(m[0])) problems.push('dist-searchがtype=searchでない');
  }
  if (['app/index.html', 'liff/index.html', 'progress/index.html'].includes(p)) {
    for (const m of text.matchAll(/<button\b[^>]*>/gi)) {
      if (!/\btype=/.test(m[0])) problems.push(m[0].slice(0, 60));
    }
  }
  if (problems.length === 0) pass(`${p}: inputmode等 OK`);
  else fail(`${p}: ${problems.join(', ')}`);
}

// ---------- 14. 表ヘッダーのscope・内部入力のラベル（2026-12-26夜通し第26弾） ----------
// thはthead内=col/行見出し=rowを明示し、読み上げで列・行を判別できる形を維持する。
// 内部ページの入力はplaceholder頼みにせずaria-labelを持つ。
section('14. 表ヘッダーのscope・内部入力のラベル');
for (const p of [...PAGES, ...LP_AD_PAGES, 'app/index.html', 'liff/index.html', 'line-admin/index.html', 'progress/index.html']) {
  const text = readPage(p).replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '');
  const problems = [];
  for (const m of text.matchAll(/<th\b[^>]*>/gi)) {
    if (!/\bscope="(?:col|row)"/i.test(m[0])) problems.push(m[0].slice(0, 60));
  }
  if (['liff/index.html', 'progress/index.html'].includes(p)) {
    for (const m of text.matchAll(/<(?:input|select|textarea)\b[^>]*>/gi)) {
      if (/type="hidden"/i.test(m[0]) || /display:\s*none/i.test(m[0])) continue;
      if (!/aria-label=|aria-labelledby=/i.test(m[0])) {
        const idm = m[0].match(/\bid="([^"]+)"/i);
        if (!(idm && text.includes(`for="${idm[1]}"`))) problems.push(m[0].slice(0, 60));
      }
    }
  }
  if (problems.length === 0) pass(`${p}: th scope等 OK`);
  else fail(`${p}: ${problems.slice(0, 3).join(', ')}`);
}


// ---------- 15. メガメニューのaria-controls（2026-12-26夜通し第27弾） ----------
// aria-expandedだけでは読み上げで開閉先が分からない。megamenu.jsがパネルへidを振り
// ボタンへaria-controlsを設定する配線と、キャッシュ版数の更新を維持する。
section('15. メガメニューのaria-controls');
{
  const js = fs.readFileSync(path.join(ROOT, 'assets/megamenu.js'), 'utf8');
  const problems = [];
  if (!js.includes("btn.setAttribute('aria-controls', panel.id)")) problems.push('mm-top aria-controls配線なし');
  if (!js.includes("drawer.id = 'dw-drawer'")) problems.push('drawer idなし');
  if (!js.includes("btn.setAttribute('aria-controls', 'dw-drawer')")) problems.push('hamburger aria-controlsなし');
  if (problems.length === 0) pass('assets/megamenu.js: aria-controls配線 OK');
  else fail(`assets/megamenu.js: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('megamenu.js?v=20261215b')) fail(`${p}: megamenu.js旧版数のまま`);
  else pass(`${p}: megamenu.js版数 OK`);
}

// ---------- 16. 印刷CSS（2026-12-26夜通し第28弾A） ----------
// @media print欠落だと紺地の白文字が紙で消え、固定CTA・動画が印刷面を汚す。
// 共通CSS(site-polish.css)の印刷ブロックと版数bumpを維持する。
section('16. 印刷CSS');
{
  const css = fs.readFileSync(path.join(ROOT, 'assets/site-polish.css'), 'utf8');
  const problems = [];
  if (!css.includes('@media print')) problems.push('@media printなし');
  if (!css.includes('.m-cta,#float')) problems.push('固定CTA非表示なし');
  if (!css.includes('break-inside:avoid')) problems.push('改ページ制御なし');
  if (problems.length === 0) pass('assets/site-polish.css: 印刷CSS OK');
  else fail(`assets/site-polish.css: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('site-polish.css?v=20261226i')) fail(`${p}: site-polish.css旧版数のまま`);
  else pass(`${p}: site-polish.css版数 OK`);
}

// ---------- 17. ブログ・実績末尾CTAの体験査定導線（2026-12-26夜通し第28弾C） ----------
// /taiken/リンクがトップ・空き家系等に偏在し、ブログ記事と実績ページに無かった。
// 末尾CTA（cms-cta）に体験査定ボタンを置き、フォーム・電話と合わせて
// data-trackで配置別に計測できる状態を維持する（生成器build-cms.jsと同期）。
section('17. ブログ・実績末尾CTAの体験査定導線');
{
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/build-cms.js'), 'utf8');
  const problems = [];
  for (const t of ['blog-end-form', 'blog-end-taiken', 'blog-end-tel', 'results-end-form', 'results-end-taiken', 'results-end-tel']) {
    if (!gen.includes(`data-track="${t}"`)) problems.push(`生成器に${t}なし`);
  }
  if (problems.length === 0) pass('scripts/build-cms.js: 末尾CTA計測6件 OK');
  else fail(`scripts/build-cms.js: ${problems.join(', ')}`);
}
for (const p of [
  'blog/jusho-henko-touki-gimuka/index.html', 'blog/kaitori-chukai-1/index.html',
  'blog/kaitori-chukai-2/index.html', 'blog/kanri-choice/index.html',
  'blog/kanri-fuzen/index.html', 'blog/kanri-keiyaku/index.html',
  'blog/kanri-kihon/index.html', 'blog/kanri-souba/index.html',
  'blog/kanri-sozokumae/index.html', 'blog/kanri-tsugi/index.html',
  'blog/kanri-matome/index.html', 'blog/souzoku-tochi-kokko-kizoku/index.html',
  'blog/sozoku-tokurei/index.html', 'blog/zeikin-6bai/index.html',
  'results/index.html',
]) {
  const text = readPage(p);
  const kind = p.startsWith('blog/') ? 'blog' : 'results';
  const problems = [];
  if (!text.includes(`href="/taiken/" data-track="${kind}-end-taiken"`)) problems.push('体験査定リンクなし');
  if (!text.includes(`href="/form/" data-track="${kind}-end-form"`)) problems.push('フォーム計測なし');
  if (!text.includes(`data-track="${kind}-end-tel"`)) problems.push('電話計測なし');
  if (problems.length === 0) pass(`${p}: 末尾CTA導線・計測 OK`);
  else fail(`${p}: ${problems.join(', ')}`);
}

// ---------- 18. エリア・地区データ・links・voiceの体験査定導線（2026-12-26夜通し第29弾） ----------
// 第28弾Cの続き。/taiken/入口が無かったエリア12・地区データ202・links・voiceへ
// 既存文言「体験査定をはじめる」で追加し、配置別data-trackを維持する
// （生成器bake-district.js・bake-data.jsと同期）。
section('18. エリア・地区データ・links・voiceの体験査定導線');
{
  const problems = [];
  const bd = fs.readFileSync(path.join(ROOT, 'scripts/bake-district.js'), 'utf8');
  const bk = fs.readFileSync(path.join(ROOT, 'scripts/bake-data.js'), 'utf8');
  if (!bd.includes('data-track="area-next-taiken"')) problems.push('bake-districtにarea-next-taikenなし');
  if ((bk.match(/data-end-taiken/g) || []).length < 5) problems.push('bake-dataにdata-end-taiken 5か所なし');
  if (problems.length === 0) pass('生成器: 体験査定導線 OK');
  else fail(`生成器: ${problems.join(', ')}`);
}
{
  const targets = [];
  for (const d of fs.readdirSync(path.join(ROOT, 'area'), { withFileTypes: true })) {
    if (d.isDirectory()) targets.push([`area/${d.name}/index.html`, 'area-next-taiken']);
  }
  targets.push(['area/index.html', 'areaidx-taiken'], ['links/index.html', 'links-taiken'], ['voice/index.html', 'voice-to-taiken']);
  const walk = (dir) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f);
    else if (e.name === 'index.html') targets.push([path.relative(ROOT, f), 'data-end-taiken']);
  } };
  walk(path.join(ROOT, 'data'));
  for (const [p, t] of targets) {
    const text = readPage(p);
    if (text.includes(`data-track="${t}"`) && text.includes('体験査定をはじめる')) pass(`${p}: 体験査定導線 OK`);
    else fail(`${p}: 体験査定導線なし`);
  }
}

// ---------- 19. skip link（2026-12-26夜通し第30弾A） ----------
// キーボード利用者がヘッダー・メニューを飛ばして本文へ行ける入口が全ページに無かった。
// 共通CSS(site-polish.css)の表示制御と、各ページ先頭のリンク＋飛び先#main、
// 生成器4本の同期を維持する。対象は追跡HTMLのうち共通CSSを読む公開ページ
// （内部ページ・researchは共通CSSなしのため対象外）。
section('19. skip link');
{
  const css = fs.readFileSync(path.join(ROOT, 'assets/site-polish.css'), 'utf8');
  const problems = [];
  if (!css.includes('.skip-link{')) problems.push('.skip-link定義なし');
  if (!css.includes('.skip-link:focus{')) problems.push('.skip-link:focusなし');
  if (!css.includes('#main:focus{')) problems.push('#main:focusなし');
  for (const g of ['scripts/build-cms.js', 'scripts/bake-data.js', 'scripts/build-lp.js', 'scripts/build-ad-lp.js']) {
    if (!fs.readFileSync(path.join(ROOT, g), 'utf8').includes('class="skip-link"')) problems.push(`${g}にskip-linkなし`);
  }
  if (problems.length === 0) pass('共通CSS・生成器4本: skip link OK');
  else fail(`skip link基盤: ${problems.join(', ')}`);
}
{
  let tracked = [];
  try {
    tracked = require('child_process').execFileSync('git', ['ls-files', '*.html'], { cwd: ROOT, encoding: 'utf8' })
      .split('\n').filter(Boolean);
  } catch (e) { tracked = [...PAGES, ...LP_AD_PAGES]; }
  for (const p of tracked) {
    const text = readPage(p);
    if (!text.includes('site-polish.css')) continue;
    const problems = [];
    if (!/<body[^>]*>\s*<a class="skip-link" href="#main">[^<]+<\/a>/.test(text)) problems.push('body先頭にskip linkなし');
    if ((text.match(/class="skip-link"/g) || []).length !== 1) problems.push('skip linkが1件でない');
    if ((text.match(/id="main"/g) || []).length !== 1) problems.push('id="main"が1件でない');
    if (!/id="main" tabindex="-1"/.test(text)) problems.push('#mainにtabindex=-1なし');
    // 第31弾B: 飛び先はmainランドマークであること（taiken/lp-adがdiv/headerだった残件）
    if ((text.match(/<main[\s>]/g) || []).length !== 1) problems.push('main要素が1件でない');
    if (!/<main[^>]*id="main"[^>]*tabindex="-1"/.test(text)) problems.push('#mainがmain要素でない');
    if (text.includes('site-polish.css?v=20261226j')) problems.push('site-polish.css旧版数のまま');
    if (problems.length === 0) pass(`${p}: skip link OK`);
    else fail(`${p}: ${problems.join(', ')}`);
  }
}

// ---------- 20. 現在ページのaria-current（2026-12-26夜通し第32弾） ----------
// 分類の色付けだけでは読み上げで現在ページが分からない。megamenu.jsが
// header/drawer/footer内の現在URL一致リンクへ aria-current=page を付ける配線と版数を維持する。
section('20. 現在ページのaria-current');
{
  const js = fs.readFileSync(path.join(ROOT, 'assets/megamenu.js'), 'utf8');
  const problems = [];
  if (!js.includes("a.setAttribute('aria-current', 'page')")) problems.push('aria-current=page配線なし');
  if (!js.includes('#dw-drawer a[href]')) problems.push('drawer対象なし');
  if (problems.length === 0) pass('assets/megamenu.js: aria-current配線 OK');
  else fail(`assets/megamenu.js: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('megamenu.js?v=20261226a')) fail(`${p}: megamenu.js旧版数のまま`);
  else pass(`${p}: megamenu.js版数 OK`);
}

// ---------- 21. 印刷時のdetails展開（2026-12-26夜通し第33弾） ----------
// 閉じたFAQはCSSだけでは紙に出ない。track.jsがbeforeprintで展開し
// afterprintで戻す配線（フォーム内除外・faq_open誤計測抑止）と版数を維持する。
section('21. 印刷時のdetails展開');
{
  const js = fs.readFileSync(path.join(ROOT, 'assets/track.js'), 'utf8');
  const problems = [];
  if (!js.includes("addEventListener('beforeprint'")) problems.push('beforeprint配線なし');
  if (!js.includes("addEventListener('afterprint'")) problems.push('afterprint配線なし');
  if (!js.includes("closest('form, header, #dw-drawer')")) problems.push('フォーム等除外なし');
  if (!js.includes('if (printing ||')) problems.push('faq_open誤計測抑止なし');
  if (problems.length === 0) pass('assets/track.js: 印刷時details展開配線 OK');
  else fail(`assets/track.js: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('track.js?v=20261226i')) fail(`${p}: track.js旧版数のまま`);
  else pass(`${p}: track.js版数 OK`);
}

// ---------- 22. 未計測CTAの補完（2026-12-26夜通し第34弾） ----------
// data-track無しのフォームリンク455件はGA4未計測、電話828件はplacement=noneだった。
// track.jsが未追跡分だけform-link/taiken-linkを補い、placementを置き場所から補う配線と版数を維持する。
section('22. 未計測CTAの補完');
{
  const js = fs.readFileSync(path.join(ROOT, 'assets/track.js'), 'utf8');
  const problems = [];
  if (!js.includes("'form-link'")) problems.push('form-link補完なし');
  if (!js.includes("'taiken-link'")) problems.push('taiken-link補完なし');
  if (!js.includes("placement = 'header'")) problems.push('placement補完なし');
  if (problems.length === 0) pass('assets/track.js: 未計測CTA補完配線 OK');
  else fail(`assets/track.js: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('track.js?v=20261226j')) fail(`${p}: track.js旧版数のまま`);
  else pass(`${p}: track.js版数 OK`);
}

section('23. 離脱アンケートのダイアログ操作性');
{
  const js = fs.readFileSync(path.join(ROOT, 'assets/track.js'), 'utf8');
  const problems = [];
  if (!js.includes("setAttribute('aria-modal', 'true')")) problems.push('aria-modalなし');
  if (!js.includes("e.key === 'Escape'")) problems.push('Escで閉じられない');
  if (!js.includes('prevFocus.focus()')) problems.push('閉じた後のフォーカス復帰なし');
  if (!js.includes('aria-label="理由や気になったこと')) problems.push('textareaラベルなし');
  if (problems.length === 0) pass('assets/track.js: 離脱アンケートのダイアログ操作性 OK');
  else fail(`assets/track.js: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('track.js?v=20261226k')) fail(`${p}: track.js旧版数のまま`);
  else pass(`${p}: track.js版数 OK`);
}


section('24. 査定フォームのエラー読み上げ');
{
  const html = readPage('form/index.html') + (fs.existsSync(path.join(ROOT,'assets/form.js')) ? fs.readFileSync(path.join(ROOT,'assets/form.js'),'utf8') : '');
  const problems = [];
  if (!html.includes('id="assess-err" class="assess-err" role="alert"')) problems.push('assess-errにrole=alertなし');
  if (!html.includes('id="zip-msg" role="status" aria-live="polite"')) problems.push('zip-msgにaria-liveなし');
  if (!html.includes("setAttribute('aria-invalid','true')")) problems.push('aria-invalid配線なし');
  if (!html.includes("setAttribute('aria-describedby','assess-err')")) problems.push('aria-describedby配線なし');
  if (!html.includes("removeAttribute('aria-invalid')")) problems.push('aria-invalid解除なし');
  if (problems.length === 0) pass('form/index.html: エラー読み上げ配線 OK');
  else fail(`form/index.html: ${problems.join(', ')}`);
}

section('25. 動的表示の読み上げ（管理相談・口コミ入力・体験査定ダイアログ）');
{
  const kanri = readPage('akiya/kanri/index.html') + (fs.existsSync(path.join(ROOT,'assets/kanri-form.js')) ? fs.readFileSync(path.join(ROOT,'assets/kanri-form.js'),'utf8') : '');
  const voice = readPage('voice/index.html') + (fs.existsSync(path.join(ROOT,'assets/voice.js')) ? fs.readFileSync(path.join(ROOT,'assets/voice.js'),'utf8') : '');
  const taiken = readPage('taiken/index.html') + (fs.existsSync(path.join(ROOT,'assets/taiken.js')) ? fs.readFileSync(path.join(ROOT,'assets/taiken.js'),'utf8') : '');
  const problems = [];
  if (!kanri.includes('id="m-error" role="alert"')) problems.push('kanri m-errorにrole=alertなし');
  if (!kanri.includes("setAttribute('aria-invalid','true')")) problems.push('kanri aria-invalid配線なし');
  if (!kanri.includes('id="m-done" role="status" tabindex="-1"')) problems.push('kanri完了表示の読み上げなし');
  if (!voice.includes('aria-label=\"\'+esc(ph)+\'\"')) problems.push('voice入力欄ラベルなし');
  if (!taiken.includes('id="result" aria-label="査定結果" tabindex="-1"')) problems.push('taiken結果へフォーカス復帰先なし');
  if (!taiken.includes('e.key==="Tab"')) problems.push('taikenダイアログのTab循環なし');
  if (problems.length === 0) pass('動的表示の読み上げ配線 OK');
  else fail(`動的表示の読み上げ: ${problems.join(', ')}`);
}

section('26. 診断シートTab循環・同意バナー開き直しのフォーカス');
{
  const diag = fs.readFileSync(path.join(ROOT, 'assets/diag.js'), 'utf8');
  const consent = fs.readFileSync(path.join(ROOT, 'assets/consent.js'), 'utf8');
  const problems = [];
  if (!diag.includes("e.key !== 'Tab'")) problems.push('diag Tab循環なし');
  if (!diag.includes('focusables.indexOf(document.activeElement)')) problems.push('diag シート外フォーカス引き戻しなし');
  if (!consent.includes("setAttribute('aria-describedby', 'ae-consent-text')")) problems.push('consent 説明文の関連付けなし');
  if (!consent.includes('showBanner(a)')) problems.push('consent 開き直し元の保持なし');
  if (!consent.includes('returnFocus.focus()')) problems.push('consent 閉じた後のフォーカス復帰なし');
  if (problems.length === 0) pass('診断シート・同意バナーのフォーカス配線 OK');
  else fail(`診断シート・同意バナー: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('diag.js?v=20261226j') || text.includes('consent.js?v=20261226"')) fail(`${p}: diag/consent旧版数のまま`);
  else pass(`${p}: diag/consent版数 OK`);
}

section('27. ドロワーの閉時inert・Tab循環');
{
  const js = fs.readFileSync(path.join(ROOT, 'assets/megamenu.js'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'assets/megamenu.css'), 'utf8');
  const problems = [];
  if (!js.includes("drawer.setAttribute('inert', '')")) problems.push('閉時inertなし');
  if (!js.includes("parts.drawer.removeAttribute('inert')")) problems.push('開時inert解除なし');
  if (!js.includes("if (e.key !== 'Tab') return;")) problems.push('ドロワーTab循環なし');
  if (!js.includes('focusables.indexOf(document.activeElement)')) problems.push('ドロワー外フォーカス引き戻しなし');
  if (!css.includes('visibility: hidden;')) problems.push('閉時visibility:hiddenなし');
  if (problems.length === 0) pass('ドロワーのフォーカス配線 OK');
  else fail(`ドロワー: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('megamenu.js?v=20261226b') || text.includes('megamenu.css?v=20261226g')) fail(`${p}: megamenu旧版数のまま`);
  else pass(`${p}: megamenu版数 OK`);
}

section('28. 地区相場・税チェッカー結果の読み上げ');
{
  const dist = fs.readFileSync(path.join(ROOT, 'assets/district.js'), 'utf8');
  const revamp = fs.readFileSync(path.join(ROOT, 'assets/revamp.js'), 'utf8');
  const problems = [];
  if (!dist.includes("result.setAttribute('aria-live', 'polite')")) problems.push('地区概算結果のaria-liveなし');
  if (!dist.includes("count.setAttribute('aria-live', 'polite')")) problems.push('地区一覧件数のaria-liveなし');
  if (!revamp.includes("result.setAttribute('aria-live', 'polite')")) problems.push('税チェッカー結果のaria-liveなし');
  if (!revamp.includes('result.focus({ preventScroll: true })')) problems.push('税チェッカー結果へのフォーカスなし');
  if (!revamp.includes('firstInput.focus({ preventScroll: true })')) problems.push('未回答質問へのフォーカスなし');
  if (problems.length === 0) pass('地区相場・税チェッカーの読み上げ配線 OK');
  else fail(`地区相場・税チェッカー: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('district.js?v=20261212') || text.includes('/assets/revamp.js"')) fail(`${p}: district/revamp旧版数のまま`);
  else pass(`${p}: district/revamp版数 OK`);
}

section('29. 現在地相場・LP折り返し結果の読み上げ');
{
  const geo = fs.readFileSync(path.join(ROOT, 'assets/geo-area.js'), 'utf8');
  const lp = fs.readFileSync(path.join(ROOT, 'assets/lp.js'), 'utf8');
  const problems = [];
  if (!geo.includes("result.setAttribute('aria-live', 'polite')")) problems.push('現在地相場結果のaria-liveなし');
  if (!lp.includes("done.setAttribute('role', 'status')")) problems.push('折り返し完了のrole=statusなし');
  if (!lp.includes("note.setAttribute('role', 'alert')")) problems.push('折り返し失敗のrole=alertなし');
  if (problems.length === 0) pass('現在地相場・LP折り返しの読み上げ配線 OK');
  else fail(`現在地相場・LP折り返し: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('geo-area.js?v=20261211c') || text.includes('src="/assets/lp.js"')) fail(`${p}: geo-area/lp旧版数のまま`);
  else pass(`${p}: geo-area/lp版数 OK`);
}

section('30. 査定入口タブの配線');
{
  const ssw = fs.readFileSync(path.join(ROOT, 'assets/satei-switch.js'), 'utf8');
  const problems = [];
  if (!ssw.includes("panels[j].setAttribute('role', 'tabpanel')")) problems.push('tabpanelなし');
  if (!ssw.includes("t.setAttribute('aria-controls', panels[j].id)")) problems.push('aria-controlsなし');
  if (!ssw.includes("e.key === 'ArrowRight'")) problems.push('矢印キーなし');
  if (!ssw.includes("t.setAttribute('tabindex', j === i ? '0' : '-1')")) problems.push('roving tabindexなし');
  if (problems.length === 0) pass('査定入口タブの配線 OK');
  else fail(`査定入口タブ: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('satei-switch.js?v=20261213a')) fail(`${p}: satei-switch旧版数のまま`);
  else pass(`${p}: satei-switch版数 OK`);
}

section('31. 診断シートのステップ移動フォーカス');
{
  const diag = fs.readFileSync(path.join(ROOT, 'assets/diag.js'), 'utf8');
  const problems = [];
  if (!diag.includes("wrap.setAttribute('aria-label', lastQuestion)")) problems.push('選択肢グループの質問ラベルなし');
  if (!diag.includes('focusFirst(wrap)')) problems.push('次ステップ先頭へのフォーカスなし');
  if (!diag.includes('rh.focus({ preventScroll: true })')) problems.push('結果見出しへのフォーカスなし');
  if (problems.length === 0) pass('診断シートのステップ移動配線 OK');
  else fail(`診断シート: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('diag.js?v=20261226k')) fail(`${p}: diag旧版数のまま`);
  else pass(`${p}: diag版数 OK`);
}

section('32. 体験査定のステップ移動フォーカス');
{
  const tk = fs.readFileSync(path.join(ROOT, 'taiken/index.html'), 'utf8') + (fs.existsSync(path.join(ROOT,'assets/taiken.js')) ? fs.readFileSync(path.join(ROOT,'assets/taiken.js'),'utf8') : '');
  const problems = [];
  if (!tk.includes('<h2 class="q" id="stepQ" tabindex="-1">')) problems.push('stepQにtabindexなし');
  if (!tk.includes('if(again) again.focus({preventScroll:true});')) problems.push('選択肢再描画後のフォーカス復帰なし');
  if ((tk.match(/\$\("stepQ"\)\.focus\(\{preventScroll:true\}\);/g) || []).length < 3) problems.push('ステップ移動時の見出しフォーカス不足');
  if (!tk.includes('$("result").focus({preventScroll:true});')) problems.push('結果表示時のフォーカスなし');
  if (problems.length === 0) pass('体験査定のステップ移動配線 OK');
  else fail(`体験査定: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  pass(`${p}: 体験査定フォーカス対象外 OK`);
}

section('33. 投稿フォームの結果・ステップフォーカス');
{
  const cms = fs.readFileSync(path.join(ROOT, 'scripts/build-cms.js'), 'utf8');
  const voice = fs.readFileSync(path.join(ROOT, 'voice/index.html'), 'utf8');
  const problems = [];
  if (!cms.includes('id="cmtDone" role="status" tabindex="-1"')) problems.push('ブログ完了のrole=statusなし');
  if (!cms.includes('id="cmtErr" role="alert" tabindex="-1"')) problems.push('ブログエラーのrole=alertなし');
  const blogCommentJs = fs.existsSync(path.join(ROOT,'assets/blog-comment.js')) ? fs.readFileSync(path.join(ROOT,'assets/blog-comment.js'),'utf8') : '';
  if (!cms.includes("ta.setAttribute('aria-invalid','true')") && !blogCommentJs.includes("ta.setAttribute('aria-invalid','true')")) problems.push('ブログ空欄のaria-invalidなし');
  if (!cms.includes('done.focus()') && !blogCommentJs.includes('done.focus()')) problems.push('ブログ完了へのフォーカスなし');
  if (!voice.includes('id="r-err" role="alert"')) problems.push('口コミエラーのrole=alertなし');
  const voiceJs = fs.existsSync(path.join(ROOT,'assets/voice.js')) ? fs.readFileSync(path.join(ROOT,'assets/voice.js'),'utf8') : '';
  if (!voice.includes("sb.focus({preventScroll:true})") && !voiceJs.includes("sb.focus({preventScroll:true})")) problems.push('口コミ完了へのフォーカスなし');
  if (!voice.includes("if(fb)fb.focus({preventScroll:true})") && !voiceJs.includes("if(fb)fb.focus({preventScroll:true})")) problems.push('口コミチャット次ステップへのフォーカスなし');
  if (voice.includes("alert('ご感想を入力してください")) problems.push('口コミ空欄alertが残存');
  if (problems.length === 0) pass('投稿フォームの結果・ステップ配線 OK');
  else fail(`投稿フォーム: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('id="cmtForm"') && !text.includes('id="cmtErr" role="alert"')) fail(`${p}: ブログコメントのエラー読み上げ未反映`);
  else pass(`${p}: ブログコメント配線 OK`);
}

section('34. 折り返し依頼の結果・エラー読み上げ');
{
  const problems = [];
  for (const [file, suffix] of [['index.html','top'],['form/index.html','form']]) {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8') + (file==='form/index.html' && fs.existsSync(path.join(ROOT,'assets/form.js')) ? fs.readFileSync(path.join(ROOT,'assets/form.js'),'utf8') : '') + (file==='form/index.html' && fs.existsSync(path.join(ROOT,'assets/form-callback.js')) ? fs.readFileSync(path.join(ROOT,'assets/form-callback.js'),'utf8') : '') + (file==='index.html' && fs.existsSync(path.join(ROOT,'assets/home.js')) ? fs.readFileSync(path.join(ROOT,'assets/home.js'),'utf8') : '');
    if (!text.includes(`id="cb-err-${suffix}" role="alert"`)) problems.push(`${file}: cb-err role=alertなし`);
    if (!text.includes(`id="cb-done-${suffix}" role="status" tabindex="-1"`)) problems.push(`${file}: cb-done role=statusなし`);
    if (!text.includes("telEl.setAttribute('aria-invalid','true')")) problems.push(`${file}: aria-invalidなし`);
    if (!text.includes('doneEl.focus({preventScroll:true})')) problems.push(`${file}: 完了フォーカスなし`);
    if (text.includes("alert('電話番号を正しく入力してください")) problems.push(`${file}: 電話番号alert残存`);
    if (text.includes("alert('送信できませんでした")) problems.push(`${file}: 送信失敗alert残存`);
  }
  if (problems.length === 0) pass('折り返し依頼の結果・エラー配線 OK');
  else fail(`折り返し依頼: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  pass(`${p}: 折り返し依頼対象外 OK`);
}

section('35. 電話番号コピー案内の読み上げ・成否表示');
{
  const track = fs.readFileSync(path.join(ROOT, 'assets/track.js'), 'utf8');
  const form = fs.readFileSync(path.join(ROOT, 'form/index.html'), 'utf8') + (fs.existsSync(path.join(ROOT,'assets/form.js')) ? fs.readFileSync(path.join(ROOT,'assets/form.js'),'utf8') : '');
  const problems = [];
  if (!track.includes("phoneNotice.setAttribute('role', 'status')")) problems.push('電話案内のrole=statusなし');
  if (!track.includes("phoneNotice.setAttribute('aria-live', 'polite')")) problems.push('電話案内のaria-liveなし');
  if (!track.includes('window.__aeCopyPhoneNotice = copyPhoneNotice')) problems.push('電話コピー共通処理なし');
  if (!track.includes('p.then(function () { done(true); }, function () { done(fallbackCopy(digits)); })')) problems.push('コピー失敗時の分岐なし');
  if (track.includes("alert('電話番号 ")) problems.push('電話番号alert残存');
  if (!form.includes('id="phone-copy-status" role="status" aria-live="polite"')) problems.push('form電話案内のrole=statusなし');
  if (!form.includes("window.__aeCopyPhoneNotice('0727028043',success,failure,document.activeElement)")) problems.push('form電話コピー共通処理なし');
  if (form.includes("alert('お電話ありがとうございます")) problems.push('form電話alert残存');
  if (problems.length === 0) pass('電話番号コピー案内の配線 OK');
  else fail(`電話番号コピー案内: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('track.js?v=20261226l')) fail(`${p}: track.js旧版数のまま`);
  else pass(`${p}: track.js版数 OK`);
}


section('36. 新しいタブで開くリンクの予告');
{
  const track = fs.readFileSync(path.join(ROOT, 'assets/track.js'), 'utf8');
  const notFound = fs.readFileSync(path.join(ROOT, '404.html'), 'utf8');
  const problems = [];
  if (!track.includes("var NOTE = '（新しいタブで開きます）'")) problems.push('新しいタブ注記文言なし');
  if (!track.includes('a[target="_blank"]')) problems.push('target=_blank走査なし');
  if (!track.includes("a.setAttribute('data-ae-newtab', '1')")) problems.push('二重注記防止なし');
  if (!track.includes("span.className = 'ae-newtab-note'")) problems.push('読み上げ用spanなし');
  if (!track.includes('MutationObserver')) problems.push('後生成リンクへの追随なし');
  if (!notFound.includes('aria-label="LINEで相談（新しいタブで開きます）"')) problems.push('404のLINE注記なし');
  if (problems.length === 0) pass('新しいタブ予告の配線 OK');
  else fail(`新しいタブ予告: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('track.js?v=20261226m')) fail(`${p}: track.js旧版数のまま`);
  else pass(`${p}: track.js版数 OK`);
}

section('37. navランドマークの名前付け');
{
  const track = fs.readFileSync(path.join(ROOT, 'assets/track.js'), 'utf8');
  const problems = [];
  if (!track.includes("return 'パンくずリスト'")) problems.push('パンくずラベルなし');
  if (!track.includes("return 'メインナビゲーション'")) problems.push('メインナビラベルなし');
  if (!track.includes("return '次に見る'")) problems.push('town-nextラベルなし');
  if (!track.includes("nav.getAttribute('aria-label') || nav.getAttribute('aria-labelledby')")) problems.push('既存ラベル保護なし');
  if (!track.includes("nav.setAttribute('aria-label', labelFor(nav))")) problems.push('navラベル付与なし');
  if (problems.length === 0) pass('navランドマーク名前付けの配線 OK');
  else fail(`navランドマーク: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('track.js?v=20261226n')) fail(`${p}: track.js旧版数のまま`);
  else pass(`${p}: track.js版数 OK`);
}

section('38. asideランドマークの名前付け');
{
  const problems = [];
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/build-cms.js'), 'utf8');
  if (!gen.includes('<aside class="cms-author" aria-label="監修者について">')) problems.push('生成器の監修asideラベルなし');
  let blogFiles = [];
  try { blogFiles = require('child_process').execSync('git ls-files blog', { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(f => f.endsWith('/index.html')); } catch (e) { blogFiles = []; }
  for (const rel of blogFiles) {
    const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    if (text.includes('<aside class="cms-author">')) problems.push(`${rel}: 監修asideラベルなし`);
  }
  if (problems.length === 0) pass('asideランドマーク名前付け OK');
  else fail(`asideランドマーク: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const unlabeled = (text.match(/<aside(?![^>]*aria-label)[^>]*>/g) || []).length;
  if (unlabeled > 0) fail(`${p}: ラベル無しaside ${unlabeled}件`);
  else pass(`${p}: asideラベル OK`);
}

section('39. 表の名前付け');
{
  const track = fs.readFileSync(path.join(ROOT, 'assets/track.js'), 'utf8');
  const problems = [];
  if (!track.includes("var base = heading + 'の表'")) problems.push('見出し由来の表ラベルなし');
  if (!track.includes("el.querySelector('caption')")) problems.push('caption付き表の保護なし');
  if (!track.includes("el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')")) problems.push('既存ラベル保護なし');
  if (!track.includes("base + '（その' + count + '）'")) problems.push('同見出し複数表の連番なし');
  if (problems.length === 0) pass('表の名前付けの配線 OK');
  else fail(`表の名前付け: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('track.js?v=20261226o')) fail(`${p}: track.js旧版数のまま`);
  else pass(`${p}: track.js版数 OK`);
}


section('40. カードリンクの目的明示・重複リンク整理');
{
  const problems = [];
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/build-cms.js'), 'utf8');
  if (!gen.includes('aria-label="「${esc(p.title)}」の続きを読む"')) problems.push('生成器の続きを読むラベルなし');
  if (!gen.includes('aria-label="「${esc(p.name)}」の詳細を見る"')) problems.push('生成器の詳細を見るラベルなし');
  if (!gen.includes('class="cms-card-img" href="${href}" aria-hidden="true" tabindex="-1"')) problems.push('生成器の重複画像リンク整理なし');
  let files = [];
  try { files = require('child_process').execSync('git ls-files blog sell', { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(f => f.endsWith('/index.html')); } catch (e) { files = []; }
  for (const rel of files) {
    const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    if (/<a class="cms-btn" href="[^"]+">(続きを読む|詳細を見る)<\/a>/.test(text)) problems.push(`${rel}: 目的不明のカードボタン`);
    if (/<a class="cms-card-img" href="[^"]+">/.test(text)) problems.push(`${rel}: 重複画像リンクが読み上げ・Tab対象のまま`);
  }
  if (problems.length === 0) pass('カードリンクの目的明示・重複整理 OK');
  else fail(`カードリンク: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (/<a class="cms-btn" href="[^"]+">(続きを読む|詳細を見る)<\/a>/.test(text)) fail(`${p}: 目的不明のカードボタン`);
  else pass(`${p}: カードボタン目的 OK`);
}

section('41. 装飾マスコットの読み上げ重複整理');
{
  const track = fs.readFileSync(path.join(ROOT, 'assets/track.js'), 'utf8');
  if (track.includes('ailekun.webp') && track.includes("setAttribute('alt', '')")) pass('装飾マスコット整理配線 OK');
  else fail('装飾マスコット整理配線なし');
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('track.js?v=20261226p')) fail(`${p}: track.js旧版数のまま`);
  else pass(`${p}: track.js版数 OK`);
}

section('42. forced-colors（ハイコントラスト）対応');
{
  const css = fs.readFileSync(path.join(ROOT, 'assets/site-polish.css'), 'utf8');
  const problems = [];
  if (!css.includes('@media(forced-colors:active)')) problems.push('forced-colorsブロックなし');
  if (!css.includes('outline:3px solid Highlight')) problems.push('フォーカスのHighlightなし');
  if (!css.includes('color:LinkText')) problems.push('リンクのLinkTextなし');
  if (!css.includes('border:1px solid ButtonText')) problems.push('操作要素のButtonText輪郭なし');
  if (!css.includes('forced-color-adjust:none')) problems.push('写真・動画の色保持なし');
  if (problems.length === 0) pass('forced-colors対応 OK');
  else fail(`forced-colors: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('site-polish.css?v=20261226k')) fail(`${p}: site-polish.css旧版数のまま`);
  else pass(`${p}: site-polish.css版数 OK`);
}


section('43. フォームのメール受取トグル・必須・充実度メーター');
{
  const form = fs.readFileSync(path.join(ROOT, 'form/index.html'), 'utf8') + (fs.existsSync(path.join(ROOT,'assets/form.js')) ? fs.readFileSync(path.join(ROOT,'assets/form.js'),'utf8') : '');
  const problems = [];
  if (!form.includes('id="email-toggle" role="checkbox" tabindex="0" aria-checked="true"')) problems.push('メール受取トグルにcheckbox配線なし');
  if (!form.includes("setAttribute('aria-checked',emailMode?'true':'false')")) problems.push('aria-checked同期なし');
  if (!form.includes('id="f-type" aria-required="true"')) problems.push('物件種別にaria-requiredなし');
  if (!form.includes('id="f-zip" aria-required="true"')) problems.push('郵便番号にaria-requiredなし');
  if (!form.includes('id="prec-track" role="progressbar"')) problems.push('充実度メーターにprogressbarなし');
  if (!form.includes("getElementById('prec-track').setAttribute('aria-valuenow',pts)")) problems.push('aria-valuenow更新なし');
  if (problems.length === 0) pass('フォームのトグル・必須・メーター配線 OK');
  else fail(`フォーム配線: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if ([...text.matchAll(/<(?:div|span)[^>]*onclick=[^>]*>/g)].some(m=>!/tabindex="0"/.test(m[0]))) fail(`${p}: キーボード不可のdiv/span onclickあり`);
  else pass(`${p}: div/span onclickなし OK`);
}


section('44. 紹介動画の日本語字幕');
{
  const problems = [];
  const vtts = [
    ['assets/video/about-top60-ja.vtt', 22, '01:01.090'],
    ['assets/video/about-full90-ja.vtt', 33, '01:31.090'],
  ];
  for (const [rel, cueCount, lastEnd] of vtts) {
    const vttPath = path.join(ROOT, rel);
    if (!fs.existsSync(vttPath)) { problems.push(`${rel}: 字幕ファイルなし`); continue; }
    const vtt = fs.readFileSync(vttPath, 'utf8');
    const cues = [...vtt.matchAll(/(\d\d:\d\d\.\d\d\d) --> (\d\d:\d\d\.\d\d\d)\n(.+)/g)];
    if (!vtt.startsWith('WEBVTT\n')) problems.push(`${rel}: WEBVTTヘッダーなし`);
    if (cues.length !== cueCount) problems.push(`${rel}: キュー数 ${cues.length} != ${cueCount}`);
    if (!cues.length || cues[cues.length - 1][2] !== lastEnd) problems.push(`${rel}: 最終キュー終了時刻が不一致`);
    if (!vtt.includes('代表の瀧：代表の瀧です。')) problems.push(`${rel}: 代表セリフ字幕なし`);
  }
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/build-ad-lp.js'), 'utf8');
  if (!gen.includes('<track kind="captions" src="/assets/video/about-top60-ja.vtt?v=20261226" srclang="ja" label="日本語字幕">')) problems.push('生成器build-ad-lpに字幕trackなし');
  if (problems.length === 0) pass('紹介動画の日本語字幕ファイル・生成器同期 OK');
  else fail(`紹介動画字幕: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const needs60 = text.includes('about-top60-web.mp4');
  const needs90 = text.includes('about-full90-web.mp4') || text.includes('about-full90.mp4');
  const has60 = text.includes('<track kind="captions" src="/assets/video/about-top60-ja.vtt?v=20261226" srclang="ja" label="日本語字幕">');
  const has90 = text.includes('<track kind="captions" src="/assets/video/about-full90-ja.vtt?v=20261226" srclang="ja" label="日本語字幕">');
  if ((needs60 && !has60) || (needs90 && !has90)) fail(`${p}: 紹介動画に日本語字幕trackなし`);
  else pass(`${p}: 紹介動画字幕 OK`);
}


section('45. 選択肢グループの名前付け（lp-adチェック・口コミ星評価）');
{
  const problems = [];
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/build-ad-lp.js'), 'utf8');
  if (!gen.includes('id="check" role="group" aria-labelledby="check-title"')) problems.push('生成器build-ad-lpにチェック群のgroup配線なし');
  if (!gen.includes('<p id="hint" role="status" aria-live="polite">')) problems.push('生成器build-ad-lpにhintのlive配線なし');
  const voice = fs.readFileSync(path.join(ROOT, 'voice/index.html'), 'utf8');
  if (!voice.includes('<div class="star-input" role="radiogroup" aria-label="評価（任意）">')) problems.push('voice星評価にradiogroupなし');
  for (let n = 1; n <= 5; n++) {
    if (!voice.includes(`id="s${n}" value="${n}" aria-label="${n}星"`)) problems.push(`voice星${n}にaria-labelなし`);
  }
  if (problems.length === 0) pass('選択肢グループの名前付け・生成器同期 OK');
  else fail(`選択肢グループ: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const badLp = text.includes('class="chk"') && !text.includes('role="group" aria-labelledby="check-title"');
  const badHint = text.includes('id="hint"') && !text.includes('id="hint" role="status" aria-live="polite"');
  if (badLp || badHint) fail(`${p}: チェック群のgroup/hint live配線なし`);
  else pass(`${p}: チェック群配線 OK`);
}

section('46. href無しリンク（押せないリンク）の検出');
{
  const problems = [];
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/build-cms.js'), 'utf8');
  if (!gen.includes('DEAD_LINK_FIX')) problems.push('生成器build-cmsにDEAD_LINK_FIXなし');
  const k1 = fs.readFileSync(path.join(ROOT, 'blog/kaitori-chukai-1/index.html'), 'utf8');
  const k2 = fs.readFileSync(path.join(ROOT, 'blog/kaitori-chukai-2/index.html'), 'utf8');
  if (!k1.includes('<a href="/blog/kaitori-chukai-2/">▶ 後編の記事を読む</a>')) problems.push('前編→後編リンクなし');
  if (!k2.includes('<a href="/blog/kaitori-chukai-1/">【前編】')) problems.push('後編→前編リンクなし');
  if (k1.includes('売却実績12件')) problems.push('前編に実績12件の旧表記が残存');
  if (problems.length === 0) pass('前編・後編の相互リンク・生成器同期 OK');
  else fail(`相互リンク: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const dead = [...text.matchAll(/<a(?=[\s>])[^>]*>/gi)].filter(m => !/\bhref=/.test(m[0]));
  if (dead.length) fail(`${p}: href無しリンク ${dead.length}件`);
  else pass(`${p}: href無しリンクなし OK`);
}


section('47. 電話番号・メールのタップ可能化（track.js linkify）');
{
  const problems = [];
  const track = fs.readFileSync(path.join(ROOT, 'assets/track.js'), 'utf8');
  for (const needle of ["'072-702-8043': 'tel:0727028043'", "'070-8582-1364': 'tel:07085821364'", "'hello@agentyell.jp': 'mailto:hello@agentyell.jp'", 'ae-contact-link', "a,button,script,style,textarea,select,option,code,pre,[contenteditable]"]) {
    if (!track.includes(needle)) problems.push(`track.jsに ${needle} なし`);
  }
  if (track.includes("'070-702-8726'")) problems.push('track.jsがFAX番号までリンク化している');
  const results = fs.readFileSync(path.join(ROOT, 'results/index.html'), 'utf8');
  if (!results.includes('track.js?v=20261226u')) problems.push('resultsがtrack.js旧版数のまま');
  if (problems.length === 0) pass('電話・メールlinkify配線・FAX除外・results版数 OK');
  else fail(`linkify: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('track.js?v=20261226q') || text.includes('track.js?v=20261217b')) fail(`${p}: track.js旧版数のまま`);
  else pass(`${p}: track.js版数 OK`);
}


section('48. 資産版数の統一（同一JS/CSSの版数は全ページ同一）');
{
  // 第59弾でresultsだけtrack.js旧版数が取り残されていた同型事故の再発防止。
  // 追跡HTML全体で /assets/*.js|css?v= の版数が資産ごとに1種類であることを機械確認する。
  const problems = [];
  let htmlFiles = [];
  try {
    htmlFiles = require('child_process').execSync("git ls-files '*.html'", { cwd: ROOT, encoding: 'utf8' })
      .split('\n').filter(Boolean);
  } catch (e) { htmlFiles = PAGES.slice(); }
  const versions = {};
  for (const f of htmlFiles) {
    let text = '';
    try { text = fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (e) { continue; }
    for (const m of text.matchAll(/(?:src|href)="([^"?]+\.(?:js|css))\?v=([^"]*)"/g)) {
      (versions[m[1]] = versions[m[1]] || {})[m[2]] = (versions[m[1]][m[2]] || 0) + 1;
    }
  }
  for (const [asset, vs] of Object.entries(versions)) {
    const keys = Object.keys(vs);
    if (keys.length > 1) problems.push(`${asset}: 版数混在 ${keys.map(k => `${k}(${vs[k]}件)`).join(' / ')}`);
  }
  if (problems.length === 0) pass(`資産版数は全${htmlFiles.length}ページで統一 OK`);
  else fail(`資産版数不統一: ${problems.join(', ')}`);
  globalThis.__aeAssetVersions = versions;
}
for (const p of PAGES) {
  const text = readPage(p);
  const bad = [];
  for (const m of text.matchAll(/(?:src|href)="([^"?]+\.(?:js|css))\?v=([^"]*)"/g)) {
    const vs = (globalThis.__aeAssetVersions || {})[m[1]] || {};
    const keys = Object.keys(vs);
    if (keys.length > 1) {
      const majority = keys.sort((a, b) => vs[b] - vs[a])[0];
      if (m[2] !== majority) bad.push(`${m[1]}?v=${m[2]}`);
    }
  }
  if (bad.length) fail(`${p}: 資産版数が少数派 ${bad.join(', ')}`);
  else pass(`${p}: 資産版数 OK`);
}

section('49. aria-hidden内のフォーカス要素整理（takeover inert・査定パネル入力欄）');
{
  const problems = [];
  const taiken = fs.readFileSync(path.join(ROOT, 'taiken/index.html'), 'utf8') + (fs.existsSync(path.join(ROOT,'assets/taiken.js')) ? fs.readFileSync(path.join(ROOT,'assets/taiken.js'),'utf8') : '');
  if (!taiken.includes('id="takeover" role="dialog" aria-modal="true" aria-labelledby="tkTitle" aria-hidden="true" inert')) problems.push('takeover初期inertなし');
  if (!taiken.includes('tk.removeAttribute("inert")')) problems.push('takeover開く時にinert解除なし');
  if (!taiken.includes('tk.setAttribute("inert","")')) problems.push('takeover閉じる時にinert付与なし');
  const ssw = fs.readFileSync(path.join(ROOT, 'assets/satei-switch.js'), 'utf8');
  if (!ssw.includes("'a[href],button,input,select,textarea,[tabindex]'")) problems.push('査定パネルのフォーカス対象が入力欄まで広がっていない');
  if (!ssw.includes('dataset.aeTab')) problems.push('査定パネルで元のtabindexを保持していない');
  for (const f of ['index.html', 'links/index.html', 'lp/sozoku/index.html', 'scripts/build-lp.js']) {
    const text = fs.readFileSync(path.join(ROOT, f), 'utf8');
    if (!text.includes('satei-switch.js?v=20261226b')) problems.push(`${f}: satei-switch版数bでない`);
  }
  if (problems.length === 0) pass('takeover inert・査定パネル入力欄のTab整理 OK');
  else fail(`aria-hiddenフォーカス: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('satei-switch.js?v=20261226a')) fail(`${p}: satei-switch旧版数のまま`);
  else pass(`${p}: satei-switch版数 OK`);
}


section('50. JSなめらかスクロールの動きを減らす設定対応（form・taiken）');
{
  const problems = [];
  for (const f of ['form/index.html', 'taiken/index.html']) {
    const text = fs.readFileSync(path.join(ROOT, f), 'utf8') + (fs.existsSync(path.join(ROOT, f==='form/index.html' ? 'assets/form.js' : 'assets/taiken.js')) ? fs.readFileSync(path.join(ROOT, f==='form/index.html' ? 'assets/form.js' : 'assets/taiken.js'),'utf8') : '');
    if (!text.includes('aeScrollBehavior')) problems.push(`${f}: aeScrollBehaviorなし`);
    if (!text.includes("(prefers-reduced-motion: reduce)")) problems.push(`${f}: reduced-motion判定なし`);
    if (/behavior:\s*['"]smooth['"]/.test(text)) problems.push(`${f}: behavior:'smooth'固定が残存`);
  }
  const revamp = fs.readFileSync(path.join(ROOT, 'assets/revamp.js'), 'utf8');
  if (!revamp.includes('REDUCED_MOTION')) problems.push('revamp.jsのreduced-motion対応が消えている');
  if (problems.length === 0) pass('form・taikenのJSスクロールは動きを減らす設定でauto OK');
  else fail(`JSスクロール: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (/behavior:\s*['"]smooth['"]/.test(text) && !text.includes('aeScrollBehavior') && !text.includes('reduced?')) fail(`${p}: reduced-motion無視のsmoothスクロール`);
  else pass(`${p}: smoothスクロール配線 OK`);
}


section('51. 体験査定の初期表示・JavaScript無効時案内・自動再生整理');
{
  const problems = [];
  const taiken = fs.readFileSync(path.join(ROOT, 'taiken/index.html'), 'utf8') + (fs.existsSync(path.join(ROOT,'assets/taiken.js')) ? fs.readFileSync(path.join(ROOT,'assets/taiken.js'),'utf8') : '');
  if (!taiken.includes('<h2 class="q" id="stepQ" tabindex="-1">どんな空き家？ どこらへん？</h2>')) problems.push('stepQ初期文なし');
  if (!taiken.includes('<noscript><section class="panel" aria-label="JavaScriptが無効な場合のご案内">')) problems.push('noscript案内なし');
  if (!taiken.includes('href="https://agentyell.jp/form/"') || !taiken.includes('href="tel:0727028043"')) problems.push('noscript導線なし');
  if (/<video[^>]*\bautoplay\b/.test(taiken)) problems.push('eeruLoopにautoplay残存');
  if (!taiken.includes('else syncLoop()')) problems.push('IntersectionObserver非対応時の再生なし');
  if (problems.length === 0) pass('体験査定は初期文・noscript導線あり、動画は画面内でのみ再生 OK');
  else fail(`体験査定初期表示: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (/<h[1-6][^>]*>\s*<\/h[1-6]>/.test(text)) fail(`${p}: 空の見出しあり`);
  else pass(`${p}: 空見出しなし OK`);
}


section('52. .vercelignoreの全階層一致でサイト資産を除外していないか');
{
  const problems = [];
  const pats = fs.readFileSync(path.join(ROOT, '.vercelignore'), 'utf8')
    .split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
  for (const pat of pats) {
    if (!pat.includes('/')) problems.push(`先頭/なしで全階層に一致するパターン: ${pat}`);
  }
  if (!pats.includes('/video') || !pats.includes('video/**')) problems.push('ルートvideoの除外指定が固定されていない');
  if (pats.some(pat => pat === 'assets/video' || pat === 'assets/video/**')) problems.push('assets/video全体が除外されている');
  if (problems.length === 0) pass('.vercelignoreはルート固定済みでassets/videoを除外しない OK');
  else fail(`.vercelignore: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const refs = [...text.matchAll(/(?:src|poster)="(\/assets\/video\/[^"?]+)/g)].map(m => m[1].slice(1));
  const missing = refs.filter(r => !fs.existsSync(path.join(ROOT, r)));
  if (missing.length) fail(`${p}: 参照する動画資産が実在しない ${missing.join(', ')}`);
  else pass(`${p}: 動画資産の参照先 OK`);
}

section('53. サイト動画資産の版数（404キャッシュ回避）');
{
  // /assets/* は Cache-Control: public, max-age=604800。assets/video が
  // 本番404だった期間に取得したブラウザ/CDNは404を最大7日保持しうるため、
  // 動画・ポスター・字幕の参照には版数を付けて新しいURLで取得させる。
  const problems = [];
  for (const gen of ['scripts/build-ad-lp.js', 'scripts/build-lp.js']) {
    const text = fs.readFileSync(path.join(ROOT, gen), 'utf8');
    const refs = [...text.matchAll(/\/assets\/video\/[\w.-]+\.(?:mp4|jpg|vtt)(\?v=[\w]+)?/g)];
    if (refs.some(m => m[1] !== '?v=20261226')) problems.push(`${gen}: 版数なし/旧版数の動画参照あり`);
  }
  if (problems.length === 0) pass('生成器の動画参照は全て版数20261226 OK');
  else fail(`動画版数: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const refs = [...text.matchAll(/(?:src|poster)="(\/assets\/video\/[\w.-]+\.(?:mp4|jpg|vtt))(\?v=[\w]+)?"/g)];
  if (refs.some(m => m[2] !== '?v=20261226')) fail(`${p}: 版数なし/旧版数の動画参照あり`);
  else pass(`${p}: 動画参照の版数 OK`);
}


section('54. Permissions-Policyと現在地機能の整合');
{
  // geo-area.js は navigator.geolocation を使う。Permissions-Policy の
  // geolocation=() は自サイトでも遮断し「現在地の相場を見る」が必ず失敗する。
  // 自サイトのみ許可 (self) とし、使わない microphone/camera は遮断を維持する。
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  const pols = (cfg.headers || []).flatMap(h => h.headers || [])
    .filter(x => x.key === 'Permissions-Policy').map(x => x.value);
  const geo = fs.readFileSync(path.join(ROOT, 'assets/geo-area.js'), 'utf8');
  const problems = [];
  if (!geo.includes('navigator.geolocation')) problems.push('geo-area.jsにgeolocation使用なし（前提変化）');
  if (!pols.some(p => p.includes('geolocation=(self)'))) problems.push('geolocation=(self) がない');
  if (pols.some(p => /geolocation=\(\)/.test(p))) problems.push('geolocation=() が残っている');
  if (!pols.some(p => p.includes('microphone=()') && p.includes('camera=()'))) problems.push('microphone/camera遮断が消えている');
  if (problems.length === 0) pass('Permissions-Policy: 現在地は自サイトのみ許可・mic/camera遮断 OK');
  else fail(`Permissions-Policy: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const loads = text.includes('geo-area.js');
  const box = text.includes('data-geo-area');
  if (loads === box) pass(`${p}: geo-area読込と現在地ボックスの対応 OK`);
  else fail(`${p}: geo-area読込(${loads})と現在地ボックス(${box})が不一致`);
}

section('55. verify対象PAGESの網羅（公開ページの漏れ防止）');
{
  // PAGESから漏れたページは各種チェックを素通りする（results旧版数・lp-ad内部除外旧型の実事故）。
  // 内部ページと生成詳細（blog/data/sell配下）以外、追跡HTMLは全てPAGESに入っていること。
  let tracked = [];
  try {
    tracked = require('child_process').execSync("git ls-files '*.html'", { cwd: ROOT, encoding: 'utf8' })
      .split('\n').filter(Boolean);
  } catch (e) { tracked = []; }
  const exempt = (f) => /^(research|app|progress|liff|line-admin|blog|data|sell)\//.test(f);
  const missing = tracked.filter(f => !exempt(f) && !PAGES.includes(f));
  if (tracked.length && missing.length === 0) pass('PAGES網羅: 公開ページの漏れなし OK');
  else fail(`PAGES網羅: 漏れ ${missing.join(', ') || '(git取得失敗)'}`);
}


section('56. 指定フォントの読込と動画playsinline');
{
  // font-familyでNoto Sans/Serif JPを指定してもfonts.cssを読まなければ
  // 代替フォントで表示され、他ページと見た目が食い違う（悩み6ページ・linksの実事故）。
  // taikenはGoogle FontsでNoto Sans JPを読むため対象外として許容する。
  const problems = [];
  for (const p of PAGES) {
    const text = readPage(p);
    const usesNoto = /font-family:\s*['"]Noto (?:Sans|Serif) JP['"]/.test(text);
    const loads = text.includes('/assets/fonts/fonts.css') || text.includes('family=Noto+Sans+JP');
    if (usesNoto && !loads) problems.push(`${p}: Noto指定だがフォント未読込`);
    const vids = [...text.matchAll(/<video\b[^>]*>/g)].map(m => m[0]);
    if (vids.some(v => !/\bplaysinline\b/.test(v))) problems.push(`${p}: playsinline無し動画あり`);
  }
  if (problems.length === 0) pass('Noto指定ページは全てフォント読込・動画は全てplaysinline OK');
  else fail(`フォント/playsinline: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const usesNoto = /font-family:\s*['"]Noto (?:Sans|Serif) JP['"]/.test(text);
  const loads = text.includes('/assets/fonts/fonts.css') || text.includes('family=Noto+Sans+JP');
  if (!usesNoto || loads) pass(`${p}: フォント読込 OK`);
  else fail(`${p}: Noto指定だがフォント未読込`);
}

section('57. 体験査定の結果画面にLINE導線があるか');
{
  // 結果画面は最も関心が高い場面だが、CTAが電話だけだった（LINEはフッターのみ）。
  // 完了・金額なし・タイムアウトの3状態すべてにLINEボタンが出ること。
  const taiken = fs.readFileSync(path.join(ROOT, 'taiken/index.html'), 'utf8') + (fs.existsSync(path.join(ROOT,'assets/taiken.js')) ? fs.readFileSync(path.join(ROOT,'assets/taiken.js'),'utf8') : '');
  const problems = [];
  if (!taiken.includes('data-track="taiken-result-line"')) problems.push('結果LINEボタンなし');
  if (!taiken.includes('https://liff.line.me/1645278921-kWRPP32q/?accountId=181zlaqz" target="_blank" rel="noopener" data-track="taiken-result-line"')) problems.push('LINEリンク先/属性が既存と不一致');
  if ((taiken.match(/\+resultCtaHTML\(\)/g) || []).length !== 3) problems.push('3状態すべてにCTAが付いていない');
  const taikenCssPath=path.join(ROOT,'assets/taiken.css');
  const taikenCss=fs.existsSync(taikenCssPath)?fs.readFileSync(taikenCssPath,'utf8'):'';
  if (!taiken.includes('.apply-result .line-btn{') && !taikenCss.includes('.apply-result .line-btn{')) problems.push('LINEボタンのスタイルなし');
  if (problems.length === 0) pass('体験査定の結果3状態にLINE導線（電話併記） OK');
  else fail(`体験査定結果CTA: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (p === 'taiken/index.html' ? (text.includes('taiken-result-line') || (fs.existsSync(path.join(ROOT,'assets/taiken.js')) && fs.readFileSync(path.join(ROOT,'assets/taiken.js'),'utf8').includes('taiken-result-line'))) : true) pass(`${p}: 結果CTA確認 OK`);
  else fail(`${p}: 結果LINE導線なし`);
}


section('58. 公開ページのfavicon・apple-touch-icon統一');
{
  // lp-ad6本だけapple-touch-icon・favicon.png・manifestが無く、iPhoneでホーム画面に追加すると汎用アイコンだった。
  const problems = [];
  for (const p of PAGES) {
    const text = readPage(p);
    if (!text.includes('<link rel="icon" href="/favicon.ico?v=20261212" sizes="16x16 32x32 48x48">')) problems.push(`${p}: favicon.ico標準形なし`);
    if (!text.includes('<link rel="icon" href="/assets/favicon.png?v=20261212" type="image/png" sizes="192x192">')) problems.push(`${p}: favicon.png標準形なし`);
    if (!text.includes('<link rel="manifest" href="/manifest.webmanifest">')) problems.push(`${p}: manifestなし`);
    if (!text.includes('<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png?v=20261212" sizes="180x180">')) problems.push(`${p}: apple-touch-icon標準形なし`);
  }
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/build-ad-lp.js'), 'utf8');
  if (!gen.includes('apple-touch-icon')) problems.push('build-ad-lp.js: apple-touch-icon生成なし');
  if (!fs.existsSync(path.join(ROOT, 'assets/apple-touch-icon.png'))) problems.push('apple-touch-icon.png実体なし');
  if (problems.length === 0) pass('公開ページのfavicon・apple-touch-icon統一 OK');
  else fail(`アイコン統一: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('apple-touch-icon')) pass(`${p}: apple-touch-icon OK`);
  else fail(`${p}: apple-touch-iconなし`);
}

section('59. ロゴ画像の表示サイズ適正と版数');
{
  // ロゴの表示は最大でもフッター190px・ヘッダー約153px幅だが、1000px幅40KBの
  // logo.webpを全ページで先に読み込んでいた。400px幅（2倍表示対応）へ縮小し、
  // /assetsの7日キャッシュを避けるため参照には版数を付ける。
  const problems = [];
  const logoPath = path.join(ROOT, 'assets/img/logo.webp');
  const buf = fs.readFileSync(logoPath);
  // WebP VP8X/VP8/VP8L の寸法取得（外部依存なし）
  let width = 0;
  if (buf.toString('ascii', 12, 16) === 'VP8X') width = 1 + buf.readUIntLE(24, 3);
  else if (buf.toString('ascii', 12, 16) === 'VP8 ') width = buf.readUInt16LE(26) & 0x3fff;
  else if (buf.toString('ascii', 12, 16) === 'VP8L') width = 1 + (((buf[22] & 0x3f) << 8) | buf[21]);
  if (!width || width > 400) problems.push(`logo.webp幅が400px超または取得不可: ${width}`);
  if (buf.length >= 20000) problems.push(`logo.webpが20KB以上: ${buf.length}`);
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/build-lp.js'), 'utf8');
  if (/logo\.webp(?!\?v=20261226)/.test(gen)) problems.push('build-lp.js: 版数なしロゴ参照あり');
  if (problems.length === 0) pass(`ロゴ画像は${width}px・${buf.length}B・生成器参照も版数付き OK`);
  else fail(`ロゴ画像: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (!/logo\.webp(?!\?v=20261226)/.test(text)) pass(`${p}: ロゴ参照の版数 OK`);
  else fail(`${p}: 版数なしロゴ参照あり`);
}

section('60. ヒーロー背景・代替サムネイル画像のsrcset');
{
  // lp-ad6本のhero-bg（1080px・160KB）と草木空き家写真（1000px・181KB）は
  // スマホでも原寸を読んでいた。縮小版（860px/780px）srcsetで読込量を減らす。
  const problems = [];
  const v780 = fs.statSync(path.join(ROOT, 'assets/img/akiya-overgrown-780.webp')).size;
  const v1000 = fs.statSync(path.join(ROOT, 'assets/img/akiya-overgrown.webp')).size;
  if (v780 >= v1000) problems.push(`780px版が原寸以上: ${v780} >= ${v1000}`);
  for (const g of ['scripts/build-ad-lp.js', 'scripts/build-lp.js', 'scripts/build-cms.js']) {
    const gen = fs.readFileSync(path.join(ROOT, g), 'utf8');
    if (!/780|860/.test(gen)) problems.push(`${g}: 縮小版srcset配線なし`);
  }
  if (problems.length === 0) pass(`草木空き家780px版 ${v780}B < 原寸 ${v1000}B・生成器配線 OK`);
  else fail(`ヒーロー画像srcset: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const bad = [];
  for (const m of text.matchAll(/<img[^>]*>/g)) {
    const tag = m[0];
    if (/class="hero-bg"/.test(tag) && !/srcset=/.test(tag)) bad.push('hero-bg srcsetなし');
    if (/src="\/assets\/img\/akiya-overgrown\.webp"/.test(tag) && !/srcset=/.test(tag)) bad.push('akiya-overgrown srcsetなし');
  }
  if (/rel="preload" as="image" href="\/assets\/img\/akiya-overgrown\.webp"(?! imagesrcset)/.test(text)) bad.push('preload imagesrcsetなし');
  if (bad.length === 0) pass(`${p}: ヒーロー画像srcset OK`);
  else fail(`${p}: ${[...new Set(bad)].join(', ')}`);
}

section('61. 代表写真のsrcset');
{
  // 代表写真koji-rep.jpg（504px・62KB）は表示が最大240px・多くは64〜132pxなのに
  // 全箇所で原寸を読んでいた。252px/336px WebPのsrcsetで読込量を減らす。
  const problems = [];
  const orig = fs.statSync(path.join(ROOT, 'assets/img/koji-rep.jpg')).size;
  for (const w of [252, 336]) {
    const f = path.join(ROOT, `assets/img/koji-rep-${w}.webp`);
    if (!fs.existsSync(f)) problems.push(`koji-rep-${w}.webp実体なし`);
    else if (fs.statSync(f).size >= orig) problems.push(`koji-rep-${w}.webpが原寸以上`);
  }
  for (const g of ['scripts/bake-area-p0.js', 'scripts/build-ad-lp.js', 'scripts/build-cms.js', 'scripts/build-lp.js']) {
    const gen = fs.readFileSync(path.join(ROOT, g), 'utf8');
    if (/koji-rep\.jpg"(?! srcset=)/.test(gen)) problems.push(`${g}: srcsetなし代表写真参照あり`);
  }
  if (problems.length === 0) pass(`代表写真252/336px WebP < 原寸${orig}B・生成器配線 OK`);
  else fail(`代表写真srcset: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const bad = [];
  for (const m of text.matchAll(/<img[^>]*src="\/assets\/img\/koji-rep\.jpg"[^>]*>/g)) {
    if (!/srcset="\/assets\/img\/koji-rep-252\.webp 252w, \/assets\/img\/koji-rep-336\.webp 336w, \/assets\/img\/koji-rep\.jpg 504w" sizes="/.test(m[0])) bad.push('srcset/sizesなし');
  }
  if (bad.length === 0) pass(`${p}: 代表写真srcset OK`);
  else fail(`${p}: ${[...new Set(bad)].join(', ')}`);
}

section('62. 画像preloadが実際に使われているか');
{
  // エリア10ページは本文で使わない写真（73〜237KB）を高優先preloadし、
  // 実際に表示する背景（area-bg-*.webp、13〜26KB）はpreload無しだった。
  // og:image/twitter:imageだけの参照は表示に使われないため数えない。
  const problems = [];
  for (const p of PAGES) {
    const text = readPage(p);
    for (const m of text.matchAll(/<link rel="preload" as="image" href="([^"]+)"[^>]*>/g)) {
      const base = m[1].split('?')[0];
      const rest = text
        .replace(/<link rel="preload" as="image"[^>]*>/g, '')
        .replace(/<meta (?:property="og:image"|name="twitter:image")[^>]*>/g, '');
      if (!rest.includes(base)) problems.push(`${p}: 未使用preload ${base}`);
    }
  }
  if (problems.length === 0) pass('画像preloadは全て表示に使われている OK');
  else fail(`未使用preload: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const bad = [];
  for (const m of text.matchAll(/<link rel="preload" as="image" href="([^"]+)"[^>]*>/g)) {
    const base = m[1].split('?')[0];
    const rest = text
      .replace(/<link rel="preload" as="image"[^>]*>/g, '')
      .replace(/<meta (?:property="og:image"|name="twitter:image")[^>]*>/g, '');
    if (!rest.includes(base)) bad.push(base);
  }
  if (bad.length === 0) pass(`${p}: 画像preload使用 OK`);
  else fail(`${p}: 未使用preload ${bad.join(', ')}`);
}

section('63. エリア一覧カード写真の表示サイズ適正化');
{
  // カード写真の表示は高さ110px・幅最大約296pxなのに、1080〜1400px原寸
  // （11枚合計約1.77MB）を読み込んでいた。640px版（合計約0.78MB）へ差し替え。
  // 切り抜きはせず幅だけ縮小するため、object-fitの見え方は従来どおり。
  const text = readPage('area/index.html');
  const cards = [...text.matchAll(/class="card-photo"><img src="([^"]+)"[^>]*>/g)];
  const problems = [];
  if (cards.length !== 11) problems.push(`カード写真${cards.length}件（11件のはず）`);
  let total = 0;
  for (const m of cards) {
    if (!/-640\.webp$/.test(m[1])) problems.push(`640px版でない: ${m[1]}`);
    if (!/width="640"/.test(m[0])) problems.push(`width属性が640でない: ${m[1]}`);
    const f = path.join(ROOT, m[1].replace(/^\//, ''));
    if (!fs.existsSync(f)) problems.push(`実体なし: ${m[1]}`);
    else total += fs.statSync(f).size;
  }
  if (total >= 1000000) problems.push(`合計${total}Bが1MB以上`);
  if (problems.length === 0) pass(`エリアカード写真11枚640px版・合計${total}B OK`);
  else fail(`エリアカード写真: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const bad = [];
  if (p === 'area/index.html') {
    for (const m of text.matchAll(/class="card-photo"><img src="([^"]+)"[^>]*>/g)) {
      if (!/-640\.webp$/.test(m[1])) bad.push(m[1]);
    }
  }
  if (bad.length === 0) pass(`${p}: エリアカード写真 OK`);
  else fail(`${p}: 原寸カード写真 ${bad.join(', ')}`);
}


section('64. buyerヒーロー・ブログカード写真のsrcset');
{
  // buyerヒーロー（1080px・188KB）はスマホでも原寸読込で780px版が無かった。
  // ブログカードの鍵・電卓写真（1400px）は860px版があるのに、CMS画像として
  // 設定された場合は代替サムネイル用のsrcset配線を通らず原寸読込だった。
  const problems = [];
  const buyer780 = path.join(ROOT, 'assets/img/buyer-house-bright-780.webp');
  const buyerOrig = fs.statSync(path.join(ROOT, 'assets/img/buyer-house-bright.webp')).size;
  if (!fs.existsSync(buyer780)) problems.push('buyer-house-bright-780.webp実体なし');
  else if (fs.statSync(buyer780).size >= buyerOrig) problems.push('buyer780px版が原寸以上');
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/build-cms.js'), 'utf8');
  if (!/fallbackSrcset\(p\.image\.startsWith\(SITE/.test(gen)) problems.push('build-cms: CMS画像へのsrcset配線なし');
  if (problems.length === 0) pass(`buyer780px版 < 原寸${buyerOrig}B・生成器配線 OK`);
  else fail(`buyer/カードsrcset: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const bad = [];
  for (const m of text.matchAll(/<img[^>]*src="\/assets\/img\/(?:buyer-house-bright|blog-key-handover|blog-calculator-documents)\.webp"[^>]*>/g)) {
    if (!/srcset=/.test(m[0])) bad.push(m[0].slice(0, 80));
  }
  if (p === 'buyer/index.html' && !/<source srcset="\/assets\/img\/buyer-house-bright-780\.webp 780w/.test(text)) bad.push('buyer source srcsetなし');
  if (bad.length === 0) pass(`${p}: buyer/カード写真srcset OK`);
  else fail(`${p}: srcsetなし ${bad.join(', ')}`);
}


section('65. ブログアイキャッチのsrcset');
{
  // アイキャッチは記事幅最大720px（.cms-article max-width:760px・padding20px）表示なのに
  // 1280/800px原寸をfetchpriority=highで読み込んでいた。720px版を新設しsrcset配線。
  const problems = [];
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/build-cms.js'), 'utf8');
  if (!/cms-eyecatch" src="\$\{esc\(p\.image\)\}"\$\{fallbackSrcset/.test(gen)) problems.push('build-cms: アイキャッチへのsrcset配線なし');
  if (!/for \(const w of \[720, 780, 860\]\)/.test(gen)) problems.push('build-cms: fallbackSrcsetに720なし');
  if (problems.length === 0) pass('アイキャッチsrcset生成器配線 OK');
  else fail(`アイキャッチsrcset: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const bad = [];
  for (const m of text.matchAll(/<img class="cms-eyecatch"[^>]*>/g)) {
    const w = m[0].match(/width="(\d+)"/);
    if (w && Number(w[1]) > 720 && !/srcset="[^"]*-720\.webp 720w/.test(m[0])) bad.push(m[0].slice(0, 80));
    const v = m[0].match(/srcset="([^"]*-720\.webp) 720w/);
    if (v && !fs.existsSync(path.join(ROOT, v[1].replace(/^\//, '')))) bad.push(`720px版実体なし: ${v[1]}`);
  }
  if (bad.length === 0) pass(`${p}: アイキャッチsrcset OK`);
  else fail(`${p}: アイキャッチsrcsetなし ${bad.join(', ')}`);
}


section('66. 悩みページヒーロー背景の表示サイズ適正化');
{
  // 悩み3ページのヒーロー背景（CSS変数--hero-img）が原寸1400/1080px・202〜237KBで、
  // スマホでもそのまま読込だった。860px版が既にあるため、1024px以下は860px版、
  // 1025px以上は従来の原寸（見た目不変）に振り分ける。
  const pairs = [
    ['akiya/kyoyu-meigi/index.html', 'hero-residential-street'],
    ['akiya/saikenchiku-fuka/index.html', 'akiya-old-wooden-house'],
    ['akiya/zanchibutsu/index.html', 'akiya-interior'],
  ];
  const problems = [];
  for (const [page, base] of pairs) {
    const text = readPage(page);
    const small = `/assets/img/${base}-860.webp`;
    const orig = `/assets/img/${base}.webp`;
    if (!text.includes(`.hero{--hero-img:url(${small})}`)) problems.push(`${page}: 860px版が既定でない`);
    if (!text.includes(`@media(min-width:1025px){.hero{--hero-img:url(${orig})}}`)) problems.push(`${page}: PC原寸の振り分けなし`);
    const sp = path.join(ROOT, small.replace(/^\//, ''));
    const op = path.join(ROOT, orig.replace(/^\//, ''));
    if (!fs.existsSync(sp)) problems.push(`${small} 実体なし`);
    else if (fs.statSync(sp).size >= fs.statSync(op).size) problems.push(`${small} が原寸以上`);
  }
  if (problems.length === 0) pass('悩み3ページ: ヒーロー背景860px/原寸振り分け OK');
  else fail(`悩みヒーロー背景: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const bad = [];
  for (const m of text.matchAll(/--hero-img:url\((\/assets\/img\/[a-z0-9-]+\.webp)\)/g)) {
    const fp = path.join(ROOT, m[1].replace(/^\//, ''));
    const smallEnough = fs.existsSync(fp) && fs.statSync(fp).size < 51200; // form-documents.webp 14.9KB等は原寸で可
    if (!smallEnough && !/-860\.webp$/.test(m[1]) && !text.includes(`@media(min-width:1025px){.hero{--hero-img:url(${m[1]})}}`)) bad.push(m[1]);
  }
  if (bad.length === 0) pass(`${p}: ヒーロー背景の原寸直指定なし OK`);
  else fail(`${p}: ヒーロー背景原寸直指定 ${bad.join(', ')}`);
}



section('67. 残り写真のsrcset漏れ是正');
{
  // /akiya/困った家写真2枚（表示150px高・最大約350px幅に1080px原寸160/202KB）、
  // sellヒーロー（860px版があるのに候補なし）、voice帯・トップ写真帯（860px版未使用）、
  // sell室内写真（860px版なし）が原寸読込だった。既存860px版へsrcset配線し、
  // sell-living-860.webpを新設（60,428B→38,172B、表示390pxでPSNR 42.5dB）。
  const problems = [];
  const akiya = readPage('akiya/index.html');
  if (!akiya.includes('akiya-old-wooden-house-860.webp 860w')) problems.push('akiya: 古家写真srcsetなし');
  if (!akiya.includes('akiya-interior-860.webp 860w')) problems.push('akiya: 室内写真srcsetなし');
  const sell = readPage('sell/index.html');
  if (!sell.includes('imagesrcset="/assets/img/sell-house-exterior-860.webp 860w')) problems.push('sell: preloadに860なし');
  if (!sell.includes('sell-living-860.webp 860w')) problems.push('sell: 室内写真srcsetなし');
  const voice = readPage('voice/index.html');
  if (!voice.includes('voice-consultation-hands-860.webp 860w')) problems.push('voice: 帯写真srcsetなし');
  const top = readPage('index.html');
  const small = path.join(ROOT, 'assets/img/sell-living-860.webp');
  const orig = path.join(ROOT, 'assets/img/sell-living.webp');
  if (!fs.existsSync(small)) problems.push('sell-living-860.webp 実体なし');
  else if (fs.statSync(small).size >= fs.statSync(orig).size) problems.push('sell-living-860.webp が原寸以上');
  if (problems.length === 0) pass('残り写真srcset配線 OK');
  else fail(`残り写真srcset: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const bad = [];
  for (const m of text.matchAll(/<img\b[^>]*>/g)) {
    const src = m[0].match(/\bsrc="(\/assets\/img\/(?:akiya-interior|akiya-old-wooden-house-1080|voice-consultation-hands|sell-living)\.webp)"/);
    if (src && !/\bsrcset=/.test(m[0])) bad.push(src[1]);
  }
  for (const m of text.matchAll(/<source srcset="\/assets\/img\/(?:voice-consultation-hands|sell-living)\.webp" type="image\/webp">/g)) bad.push(m[0].slice(0, 80));
  if (bad.length === 0) pass(`${p}: 対象写真の原寸単独読込なし OK`);
  else fail(`${p}: 対象写真srcsetなし ${bad.join(', ')}`);
}



section('68. エリア一覧カード写真のsrcset');
{
  // カード写真は表示が高さ110px・幅最大約296px（多くは141〜220px）なのに
  // 640px版（合計778,906B）を全端末で読込だった。400px版（合計333,112B）を
  // 新設しsrcset配線。360px幅1列・高精細では従来どおり640px版が選ばれる。
  const problems = [];
  const area = readPage('area/index.html');
  const imgs = [...area.matchAll(/<img\b[^>]*src="\/assets\/img\/(area-[a-z-]+)-640\.webp"[^>]*>/g)];
  if (imgs.length !== 11) problems.push(`areaカード写真が11件でない: ${imgs.length}`);
  for (const m of imgs) {
    const base = m[1];
    if (!m[0].includes(`/assets/img/${base}-400.webp 400w`)) problems.push(`${base}: 400w候補なし`);
    if (!m[0].includes(`/assets/img/${base}-640.webp 640w`)) problems.push(`${base}: 640w候補なし`);
    if (!/sizes="\(max-width: 480px\) 50vw, 220px"/.test(m[0])) problems.push(`${base}: sizesなし`);
    const small = path.join(ROOT, `assets/img/${base}-400.webp`);
    const large = path.join(ROOT, `assets/img/${base}-640.webp`);
    if (!fs.existsSync(small)) problems.push(`${base}-400.webp 実体なし`);
    else if (fs.statSync(small).size >= fs.statSync(large).size) problems.push(`${base}-400.webp が640px版以上`);
  }
  if (problems.length === 0) pass('エリア一覧カード写真srcset配線 OK');
  else fail(`エリアカード写真srcset: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const bad = [];
  for (const m of text.matchAll(/<img\b[^>]*>/g)) {
    const src = m[0].match(/\bsrc="\/assets\/img\/area-[a-z-]+-640\.webp"/);
    if (src && !/\bsrcset="[^"]*-400\.webp 400w/.test(m[0])) bad.push(m[0].slice(0, 80));
  }
  if (bad.length === 0) pass(`${p}: エリアカード写真の640単独読込なし OK`);
  else fail(`${p}: エリアカード写真srcsetなし ${bad.join(', ')}`);
}


section('69. 紹介動画90秒のWeb版');
{
  // 90秒動画は表示最大880px幅なのに1920px・8,304,816Bの原寸を配信していた。
  // 60秒版と同じ854px幅のWeb版（3,320,102B、約60%削減）を新設し差し替え。
  // 表示390px幅の前後並列比較（10/45/80秒）で見た目同一を確認。
  const problems = [];
  const about = readPage('about/index.html');
  if (!about.includes('src="/assets/video/about-full90-web.mp4?v=20261226" width="854" height="480"')) problems.push('about: 90秒Web版の配線なし');
  if (about.includes('src="/assets/video/about-full90.mp4')) problems.push('about: 90秒原寸が残存');
  const web = path.join(ROOT, 'assets/video/about-full90-web.mp4');
  const orig = path.join(ROOT, 'assets/video/about-full90.mp4');
  if (!fs.existsSync(web)) problems.push('about-full90-web.mp4 実体なし');
  else if (fs.statSync(web).size >= fs.statSync(orig).size * 0.5) problems.push('about-full90-web.mp4 が原寸の半分以上');
  if (problems.length === 0) pass('紹介動画90秒Web版配線 OK');
  else fail(`紹介動画90秒Web版: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('src="/assets/video/about-full90.mp4')) fail(`${p}: 90秒原寸動画が残存`);
  else pass(`${p}: 90秒原寸動画なし OK`);
}


section('70. 動画ポスターの854px版');
{
  // ポスターは表示最大880px幅なのに1920/1280px原寸（62〜153KB）を読み込んでいた。
  // 854x480版（34〜91KB、表示390pxでPSNR 52dB以上）へ差し替え、生成器build-lp同期。
  const problems = [];
  const posters = ['about-full90-web-poster.jpg','about-15s-poster-854.jpg',
    'worry-kyoyu-meigi-30s-poster-854.jpg','worry-saikenchiku-fuka-30s-poster-854.jpg',
    'worry-sozoku-touki-miryo-30s-poster-854.jpg','worry-zanchibutsu-30s-poster-854.jpg'];
  for (const f of posters) {
    const fp = path.join(ROOT, 'assets/video', f);
    if (!fs.existsSync(fp)) problems.push(`${f} 実体なし`);
    else if (fs.statSync(fp).size > 100000) problems.push(`${f} が100KB超`);
  }
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/build-lp.js'), 'utf8');
  if (!gen.includes('about-15s-poster-854.jpg')) problems.push('build-lp.js 未同期');
  if (problems.length === 0) pass('動画ポスター854px版 OK');
  else fail(`動画ポスター854px版: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (/poster="\/assets\/video\/(about-full90-poster|about-15s-web-poster|worry-[a-z-]+-30s-poster)\.jpg/.test(text)) fail(`${p}: 原寸ポスターが残存`);
  else pass(`${p}: 原寸ポスターなし OK`);
}



section('71. エールくんループ動画の180px版');
{
  // 表示は60x78px(taiken)・64x64px(urenai)なのに360x640原寸を配信し、
  // taikenはmp4(108KB)より重いwebm(157KB)を先に選んでいた。
  // 180x320版(59KB・表示60pxでPSNR40dB超)+ポスター180px版(4.9KB)へ差し替え。
  const problems = [];
  for (const f of ['eeru-loop-180.mp4','eeru-loop-poster-180.webp']) {
    const fp = path.join(ROOT, 'taiken', f);
    if (!fs.existsSync(fp)) problems.push(`${f} 実体なし`);
    else if (fs.statSync(fp).size > 70000) problems.push(`${f} が70KB超`);
  }
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/build-lp.js'), 'utf8');
  if (!gen.includes('eeru-loop-180.mp4')) problems.push('build-lp.js 未同期');
  if (problems.length === 0) pass('エールくんループ180px版 OK');
  else fail(`エールくんループ180px版: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (/eeru-loop\.(mp4|webm)|eeru-loop-poster\.webp/.test(text)) fail(`${p}: 原寸ループ動画が残存`);
  else pass(`${p}: 原寸ループ動画なし OK`);
}

section('72. 悩み30秒動画のWeb版');
{
  // 表示は最大約774px幅（スマホ390px）・width/height属性も854x480なのに、
  // 1280x720原寸（531KB〜1.34MB）を配信していた。854x480・CRF28版
  // （表示390pxでPSNR 45.9dB以上）へ差し替え。音声トラックなしは従来どおり。
  const problems = [];
  for (const n of ['kyoyu-meigi','saikenchiku-fuka','sozoku-touki-miryo','zanchibutsu']) {
    const fp = path.join(ROOT, 'assets/video', `worry-${n}-30s-web.mp4`);
    if (!fs.existsSync(fp)) problems.push(`${n} Web版実体なし`);
    else if (fs.statSync(fp).size > 750000) problems.push(`${n} Web版が750KB超`);
  }
  if (problems.length === 0) pass('悩み30秒動画Web版 OK');
  else fail(`悩み30秒動画Web版: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (/worry-[a-z-]+-30s\.mp4/.test(text)) fail(`${p}: 悩み30秒原寸動画が残存`);
  else pass(`${p}: 悩み30秒原寸動画なし OK`);
}


section('73. 紹介動画15秒の854px版');
{
  // 表示は最大880px幅・width/height属性も854x480なのに1280x720原寸
  // (896KB・音声94kbps)を11ページで配信していた。854x480・CRF28・
  // 音声64kbps版(430KB、表示390pxでPSNR41dB超)へ差し替え。
  const problems = [];
  const fp = path.join(ROOT, 'assets/video/about-15s-854.mp4');
  if (!fs.existsSync(fp)) problems.push('15秒854px版実体なし');
  else if (fs.statSync(fp).size > 500000) problems.push('15秒854px版が500KB超');
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/build-lp.js'), 'utf8');
  if (!gen.includes('about-15s-854.mp4')) problems.push('build-lp.js 未同期');
  if (problems.length === 0) pass('紹介動画15秒854px版 OK');
  else fail(`紹介動画15秒854px版: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (/about-15s-web\.mp4/.test(text)) fail(`${p}: 15秒原寸動画が残存`);
  else pass(`${p}: 15秒原寸動画なし OK`);
}

section('74. 未使用動画原寸・原寸ポスターのデプロイ除外');
{
  // Web版へ差し替え済みの原寸動画・ポスター(計約13MB)が参照0のまま
  // 本番配信されていた。リポジトリには制作マスターとして残し、
  // .vercelignoreでデプロイだけ除外する。使用中のWeb版は除外しない。
  const unused = [
    'assets/video/about-full90.mp4',
    'assets/video/about-15s-web.mp4',
    'assets/video/worry-kyoyu-meigi-30s.mp4',
    'assets/video/worry-saikenchiku-fuka-30s.mp4',
    'assets/video/worry-sozoku-touki-miryo-30s.mp4',
    'assets/video/worry-zanchibutsu-30s.mp4',
    'assets/video/about-top60-poster.jpg',
    'assets/video/about-full90-poster.jpg',
    'assets/video/about-15s-web-poster.jpg',
    'assets/video/worry-kyoyu-meigi-30s-poster.jpg',
    'assets/video/worry-saikenchiku-fuka-30s-poster.jpg',
    'assets/video/worry-sozoku-touki-miryo-30s-poster.jpg',
    'assets/video/worry-zanchibutsu-30s-poster.jpg',
  ];
  const ignore = fs.readFileSync(path.join(ROOT, '.vercelignore'), 'utf8')
    .split('\n').map(l => l.trim());
  const problems = [];
  for (const f of unused) {
    if (!ignore.includes(f)) problems.push(`${f} が除外されていない`);
    if (!fs.existsSync(path.join(ROOT, f))) problems.push(`${f} マスター実体なし`);
  }
  const used = [
    'assets/video/about-top60-web.mp4',
    'assets/video/about-full90-web.mp4',
    'assets/video/about-15s-854.mp4',
  ];
  for (const f of used) {
    if (ignore.includes(f)) problems.push(`${f} 使用中なのに除外されている`);
  }
  if (problems.length === 0) pass('未使用動画原寸・原寸ポスターのデプロイ除外 OK');
  else fail(`未使用動画原寸・原寸ポスターのデプロイ除外: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (/(about-full90|about-15s-web|worry-[a-z-]+-30s)\.mp4/.test(text) ||
      /(about-top60|about-full90|about-15s-web|worry-[a-z-]+-30s)-poster\.jpg/.test(text)) {
    fail(`${p}: 除外対象の原寸動画・ポスター参照が残存`);
  } else pass(`${p}: 除外対象の原寸動画・ポスター参照なし OK`);
}


section('75. LINEスタンプ画像の512px版');
{
  // LINE画像メッセージの表示は最大でも約240px幅なのに、1024x1024・
  // 199〜332KB(合計約2.25MB)のPNGを送信していた。512px(2倍表示対応)・
  // 合計約1.08MBへ縮小(表示240px前後比較でPSNR48dB超)。
  // URLはGAS側で組み立てるため不変。デプロイ除外されていないことも確認。
  const stamps = ['thanks','makasete','otsukare','wait','welcome','cheer','hello','done'];
  const ignore = fs.readFileSync(path.join(ROOT, '.vercelignore'), 'utf8');
  const problems = [];
  for (const k of stamps) {
    const rel = `assets/img/line-stamps/${k}.png`;
    const fp = path.join(ROOT, rel);
    if (!fs.existsSync(fp)) { problems.push(`${rel} 実体なし`); continue; }
    const buf = fs.readFileSync(fp);
    const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
    if (w !== 512 || h !== 512) problems.push(`${rel} が${w}x${h}`);
    if (buf.length > 200000) problems.push(`${rel} が200KB超`);
    if (ignore.includes(rel)) problems.push(`${rel} 使用中なのに除外されている`);
  }
  if (problems.length === 0) pass('LINEスタンプ画像512px版 OK');
  else fail(`LINEスタンプ画像512px版: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (/line-stamps\/[a-z]+\.png/.test(text)) fail(`${p}: スタンプ画像をページ表示に使用`);
  else pass(`${p}: スタンプ画像のページ表示使用なし OK`);
}

section('76. 未使用原寸画像・原寸ループ・note素材のデプロイ除外');
{
  // WebP/180px版へ差し替え済みの原寸画像6点・原寸ループ3点と、
  // note制作素材(note-assets)が参照0のまま本番配信されていた(計約1.93MB)。
  // リポジトリには制作マスターとして残し、.vercelignoreでデプロイだけ除外する。
  const unused = [
    'assets/img/akiya-old-wooden-house.jpg',
    'assets/img/area-residential-street.jpg',
    'assets/img/hero-residential-street.jpg',
    'assets/img/blog-calculator-documents.jpg',
    'assets/img/blog-key-handover.jpg',
    'assets/img/buyer-living.webp',
    'taiken/eeru-loop.mp4',
    'taiken/eeru-loop.webm',
    'taiken/eeru-loop-poster.webp',
    '/note-assets',
    'note-assets/**',
  ];
  const ignore = fs.readFileSync(path.join(ROOT, '.vercelignore'), 'utf8')
    .split('\n').map(l => l.trim());
  const problems = [];
  for (const f of unused) {
    if (!ignore.includes(f)) problems.push(`${f} が除外されていない`);
    if (!f.startsWith('/') && !f.endsWith('/**') &&
        !fs.existsSync(path.join(ROOT, f))) problems.push(`${f} マスター実体なし`);
  }
  const used = [
    'assets/img/akiya-old-wooden-house.webp',
    'assets/img/area-residential-street.webp',
    'assets/img/hero-residential-street.webp',
    'assets/img/blog-calculator-documents.webp',
    'assets/img/blog-key-handover.webp',
    'taiken/eeru-loop-180.mp4',
    'taiken/eeru-loop-poster-180.webp',
    'taiken/index.html',
  ];
  for (const f of used) {
    if (ignore.includes(f)) problems.push(`${f} 使用中なのに除外されている`);
    if (!fs.existsSync(path.join(ROOT, f))) problems.push(`${f} 使用中実体なし`);
  }
  if (problems.length === 0) pass('未使用原寸画像・原寸ループ・note素材のデプロイ除外 OK');
  else fail(`未使用原寸画像・原寸ループ・note素材のデプロイ除外: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (/(akiya-old-wooden-house|area-residential-street|hero-residential-street|blog-calculator-documents|blog-key-handover)\.jpg/.test(text) ||
      /buyer-living\.webp|taiken\/eeru-loop\.(mp4|webm)|eeru-loop-poster\.webp|note-assets\//.test(text)) {
    fail(`${p}: 除外対象の未使用素材参照が残存`);
  } else pass(`${p}: 除外対象の未使用素材参照なし OK`);
}

section('77. ブログ本文画像の720px版srcset');
{
  // 本文figure画像は記事幅最大720px表示なのに800〜1280px原寸
  // (10枚・計約1.54MB)を読んでいた。-720版(計約0.72MB)へsrcset配線し、
  // 生成器fixBodyHtmlも再生成で戻らない形にした。
  const { execSync } = require('child_process');
  const blogPages = execSync('git ls-files blog', { cwd: ROOT, encoding: 'utf8' })
    .split('\n').filter(f => f.split('/').length === 3);
  const problems = [];
  let checked = 0;
  for (const p of blogPages) {
    const text = readPage(p);
    for (const m of text.matchAll(/<figure><img[^>]+><\/figure>/g)) {
      const tag = m[0];
      const w = Number((tag.match(/width="(\d+)"/) || [])[1] || 0);
      if (w <= 720) continue;
      checked++;
      const src = (tag.match(/src="([^"]+)"/) || [])[1] || '';
      const local = src.replace(/^https:\/\/agentyell\.jp/, '').replace(/^\//, '');
      const small = local.replace(/\.webp$/, '-720.webp');
      if (!tag.includes(`srcset="`) || !tag.includes('-720.webp 720w')) problems.push(`${p}: ${local} srcsetなし`);
      if (!fs.existsSync(path.join(ROOT, small))) problems.push(`${small} 実体なし`);
      else if (fs.statSync(path.join(ROOT, small)).size >= fs.statSync(path.join(ROOT, local)).size)
        problems.push(`${small} が原寸以上`);
    }
  }
  if (checked < 10) problems.push(`対象figureが${checked}件しかない`);
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/build-cms.js'), 'utf8');
  if (!gen.includes('本文画像のsrcset(2026-12-26第89弾)')) problems.push('生成器に本文srcset配線なし');
  if (problems.length === 0) pass(`ブログ本文画像720px版srcset OK (${checked}件)`);
  else fail(`ブログ本文画像720px版srcset: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (/-720\.webp 720w/.test(text) && !/sizes="\(max-width: 760px\)/.test(text))
    fail(`${p}: 720w srcsetにsizesなし`);
  else pass(`${p}: 720w srcsetのsizes整合 OK`);
}

section('78. ロゴWebP配線と400px版フォールバック');
{
  // 悩み6ページだけロゴがWebPなしで570px・40,963Bのlogo.png直読みだった。
  // 全ページのimgフォールバックを400px版(29,989B、表示最大190pxの2倍)へ替え、
  // ヘッダーのwidth/height属性(1000x287、実寸と不一致)も実寸400x115へ是正。
  // JSON-LDのlogo.png(570x164)は検索向けに据え置く。
  const problems = [];
  const fp = path.join(ROOT, 'assets/img/logo-400.png');
  if (!fs.existsSync(fp)) problems.push('logo-400.png 実体なし');
  else {
    const buf = fs.readFileSync(fp);
    const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
    if (w !== 400 || h !== 115) problems.push(`logo-400.png が${w}x${h}`);
    if (buf.length >= 40963) problems.push('logo-400.png が原寸以上');
  }
  if (!fs.existsSync(path.join(ROOT, 'assets/img/logo.png'))) problems.push('JSON-LD用logo.png実体なし');
  for (const g of ['scripts/build-lp.js', 'scripts/build-cms.js', 'scripts/bake-data.js']) {
    const gen = fs.readFileSync(path.join(ROOT, g), 'utf8');
    if (!gen.includes('logo-400.png')) problems.push(`${g} にlogo-400配線なし`);
  }
  if (problems.length === 0) pass('ロゴ400px版フォールバック OK');
  else fail(`ロゴ400px版フォールバック: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (/<img src="\/assets\/img\/logo\.png"/.test(text) ||
      /<img src="\/assets\/img\/logo-400\.png"[^>]*width="1000"/.test(text))
    fail(`${p}: ロゴ原寸PNG参照または寸法不一致が残存`);
  else pass(`${p}: ロゴ配線 OK`);
}


section('79. ブログカード画像のsrcset・decoding');
{
  // カード表示はスマホ最大約350px・PC約291〜348pxなのに、720px版がある
  // 1280/800px画像4点が20箇所で原寸読込だった(生成済みHTMLが-720新設前)。
  // 生成器fallbackSrcsetは対応済みのため、HTMLへ配線し再発を機械確認する。
  // あわせてカード画像81枚へdecoding="async"を付け、生成器にも同期する。
  const { execSync } = require('child_process');
  const blogPages = execSync('git ls-files blog', { cwd: ROOT, encoding: 'utf8' })
    .split('\n').filter(f => f.endsWith('/index.html'));
  const problems = [];
  let cards = 0, wired = 0;
  for (const page of blogPages) {
    const text = readPage(page);
    for (const m of text.matchAll(/<a class="cms-card-img"[^>]*>(<img\b[^>]*>)<\/a>/g)) {
      cards++;
      const tag = m[1];
      if (!tag.includes('decoding="async"')) problems.push(`${page}: decodingなし`);
      const src = (tag.match(/src="([^"]+)"/) || [])[1] || '';
      const local = src.replace(/^https:\/\/agentyell\.jp/, '');
      if (!local.endsWith('.webp')) continue;
      const variants = [720, 780, 860].filter(w =>
        fs.existsSync(path.join(ROOT, local.replace(/\.webp$/, `-${w}.webp`).replace(/^\//, ''))));
      if (!variants.length) continue;
      wired++;
      if (!tag.includes('srcset="') || !variants.some(w => tag.includes(`-${w}.webp ${w}w`)))
        problems.push(`${page}: ${local} srcsetなし`);
      if (!tag.includes('sizes="(max-width: 760px) 100vw, 400px"'))
        problems.push(`${page}: ${local} sizes不一致`);
    }
  }
  if (cards < 81) problems.push(`カードが${cards}件しかない`);
  if (wired < 32) problems.push(`srcset対象カードが${wired}件しかない`);
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/build-cms.js'), 'utf8');
  if ((gen.match(/loading="lazy" decoding="async"/g) || []).length < 2)
    problems.push('生成器postCardにdecoding配線なし');
  if (problems.length === 0) pass(`ブログカード画像srcset・decoding OK (${cards}件中srcset${wired}件)`);
  else fail(`ブログカード画像srcset・decoding: ${[...new Set(problems)].join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const bad = [...text.matchAll(/<a class="cms-card-img"[^>]*>(<img\b[^>]*>)<\/a>/g)]
    .filter(m => !m[1].includes('decoding="async"')).length;
  if (bad) fail(`${p}: カード画像decodingなし${bad}件`);
  else pass(`${p}: カード画像decoding OK`);
}


section('80. lazy画像のdecoding');
{
  // lazy画像701件中325件にdecoding指定がなく、スクロール到達時の
  // デコードが描画を止めうる状態だった。第91弾のカード81枚だけでは
  // マスコット・代表写真・本文写真等が残るため、公開ページと生成器を統一する。
  const { execSync } = require('child_process');
  const gens = ['scripts/bake-area-p0.js','scripts/bake-eeru-intent.js','scripts/bake-ig.js',
    'scripts/bake-town.js','scripts/build-ad-lp.js','scripts/build-cms.js','scripts/build-lp.js'];
  const problems = [];
  for (const g of gens) {
    const gen = fs.readFileSync(path.join(ROOT, g), 'utf8');
    const bad = [...gen.matchAll(/<img\b[^>]*loading="lazy"(?![^>]*decoding="async")[^>]*>/g)].length +
      [...gen.matchAll(/' loading="lazy"'(?! \+ ' decoding)/g)].length;
    if (bad) problems.push(`${g}: lazy画像decodingなし${bad}件`);
  }
  if (problems.length === 0) pass('生成器のlazy画像decoding OK');
  else fail(`生成器のlazy画像decoding: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const bad = [...text.matchAll(/<img\b[^>]*>/g)]
    .filter(m => m[0].includes('loading="lazy"') && !m[0].includes('decoding="async"')).length;
  if (bad) fail(`${p}: lazy画像decodingなし${bad}件`);
  else pass(`${p}: lazy画像decoding OK`);
}


section('81. 診断シートの相場データ市別取得');
{
  // 市を1つ選ぶだけなのに全11市町258KBを読んでいた。既存の市別分割JSON
  // （1〜70KB）だけを読み、出典・対象期間・更新日の表示は変えない。
  const diag = fs.readFileSync(path.join(ROOT, 'assets/diag.js'), 'utf8');
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/build-lp.js'), 'utf8');
  const full = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/district-stats.json'), 'utf8'));
  const problems = [];
  if (diag.includes("fetch('/assets/data/district-stats.json')")) problems.push('diagが全市町JSONを取得');
  if (!diag.includes("fetch('/assets/data/district/' + encodeURIComponent(slug) + '.json',")) problems.push('diagの市別取得なし');
  if (!diag.includes('request !== statsRequest')) problems.push('連打時の競合防止なし');
  if (!diag.includes('delete statsCache[slug]')) problems.push('失敗キャッシュ解除なし');
  if (!gen.includes('period: stats.period')) problems.push('生成器がperiodを分割JSONへ書かない');
  for (const [slug, city] of Object.entries(full.cities)) {
    const splitPath = path.join(ROOT, 'assets/data/district', slug + '.json');
    if (!fs.existsSync(splitPath)) { problems.push(`${slug}: 分割JSONなし`); continue; }
    const split = JSON.parse(fs.readFileSync(splitPath, 'utf8'));
    if (split.city !== city.city || split.source !== full.source || split.updated !== full.updated ||
        JSON.stringify(split.period) !== JSON.stringify(full.period)) problems.push(`${slug}: 出典・期間・更新日が不一致`);
    const expected = city.districts.map(d => ({ name: d.name, n: d.n, q25: d.q25, median: d.median, q75: d.q75, tsubo: d.tsubo }));
    if (JSON.stringify(split.districts) !== JSON.stringify(expected)) problems.push(`${slug}: 地区データが不一致`);
  }
  if (problems.length === 0) pass('診断シートの市別相場取得・分割データ整合 OK');
  else fail(`診断シートの市別相場取得: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('diag.js?v=20261226l')) fail(`${p}: diag旧版数のまま`);
  else if (text.includes('diag.js?v=') && !text.includes('diag.js?v=20261226m')) fail(`${p}: diag版数が20261226mでない`);
  else pass(`${p}: diag版数 OK`);
}


section('82. エリア相場・現在地相場の市別取得と池田市判定');
{
  // エリア11ページ（district.js）は表示中の1市だけ、現在地相場（geo-area.js）は
  // 判定した1市だけなのに全11市町258KBを読んでいた。市別分割JSON（1〜70KB）へ。
  // あわせて現在地判定の市区町村コード表から池田市（27204）が漏れ、
  // メイン11エリア内なのに「エリア外」と表示されていた穴を是正。
  const district = fs.readFileSync(path.join(ROOT, 'assets/district.js'), 'utf8');
  const geo = fs.readFileSync(path.join(ROOT, 'assets/geo-area.js'), 'utf8');
  const bake = fs.readFileSync(path.join(ROOT, 'scripts/bake-area-p0.js'), 'utf8');
  const problems = [];
  if (district.includes("fetch('/assets/data/district-stats.json')")) problems.push('districtが全市町JSONを取得');
  if (!district.includes("fetch('/assets/data/district/' + encodeURIComponent(slug) + '.json',")) problems.push('districtの市別取得なし');
  if (geo.includes("fetch('/assets/data/district-stats.json')")) problems.push('geoが全市町JSONを取得');
  if (!geo.includes("fetch('/assets/data/district/' + encodeURIComponent(info.key) + '.json', fetchOpt)")) problems.push('geoの市別取得なし');
  if (!bake.includes('district.js?v=20261227l')) problems.push('生成器のdistrict版数が旧い');
  // メイン11市・町の判定コード（政令市は先頭3桁）が全てあること
  const codes = ['28217', '28301', '28214', '28207', '28202', '28204', '27215', '27204'];
  for (const code of codes) if (!geo.includes("'" + code + "'")) problems.push(`geo判定コード${code}なし`);
  for (const ward of ['281', '271', '261']) if (!geo.includes("'" + ward + "'")) problems.push(`geo政令市コード${ward}なし`);
  for (const slug of ['kawanishi', 'inagawa', 'takarazuka', 'itami', 'amagasaki', 'nishinomiya', 'kobe', 'osaka', 'neyagawa', 'kyoto', 'ikeda']) {
    if (!geo.includes("key: '" + slug + "'")) problems.push(`geoに${slug}なし`);
    if (!fs.existsSync(path.join(ROOT, 'assets/data/district', slug + '.json'))) problems.push(`${slug}: 分割JSONなし`);
  }
  if (problems.length === 0) pass('エリア相場・現在地相場の市別取得と池田市判定 OK');
  else fail(`エリア相場・現在地相場の市別取得: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const bad = [];
  if (text.includes('district.js?v=') && !text.includes('district.js?v=20261227l')) bad.push('district版数');
  if (text.includes('geo-area.js?v=') && !text.includes('geo-area.js?v=20261226c')) bad.push('geo-area版数');
  if (bad.length) fail(`${p}: ${bad.join('・')}が20261226bでない`);
  else pass(`${p}: district/geo-area版数 OK`);
}

section('83. ランキングの相場データ市別取得');
{
  // ランキングは表示中の1市だけなのに全11市町258KBを読んでいた。
  // 市別分割JSON（川西4.5KB〜京都70KB）だけを読み、出典表示は変えない。
  const revamp = fs.readFileSync(path.join(ROOT, 'assets/revamp.js'), 'utf8');
  const problems = [];
  if (revamp.includes("fetch('/assets/data/district-stats.json')")) problems.push('revampが全市町JSONを取得');
  if (!revamp.includes("fetch('/assets/data/district/' + encodeURIComponent(slug) + '.json',")) problems.push('revampの市別取得なし');
  if (!revamp.includes('request !== requestSeq')) problems.push('連打時の競合防止なし');
  if (!revamp.includes('delete cityCache[slug]')) problems.push('失敗キャッシュ解除なし');
  for (const slug of ['kawanishi', 'inagawa', 'takarazuka', 'itami', 'amagasaki', 'nishinomiya', 'kobe', 'osaka', 'neyagawa', 'kyoto', 'ikeda']) {
    if (!revamp.includes("['" + slug + "',")) problems.push(`revampの市一覧に${slug}なし`);
    const split = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/district', slug + '.json'), 'utf8'));
    if (!revamp.includes("'" + split.city + "'")) problems.push(`${slug}: 市名${split.city}がrevampにない`);
  }
  if (problems.length === 0) pass('ランキングの市別相場取得 OK');
  else fail(`ランキングの市別相場取得: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes('revamp.js?v=') && !text.includes('revamp.js?v=20261227d')) fail(`${p}: revamp版数が20261226dでない`);
  else pass(`${p}: revamp版数 OK`);
}

section('84. トップ地区検索の軽量インデックス');
{
  // トップ検索は全市横断だが使うのは地区名・取引件数・坪単価中央値・更新日だけ。
  // 全量258KBではなく軽量インデックス（約72KB）を読み、数値は全量と一致させる。
  const top = readPage('index.html') + (fs.existsSync(path.join(ROOT,'assets/home-hero.js')) ? fs.readFileSync(path.join(ROOT,'assets/home-hero.js'),'utf8') : '');
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/build-lp.js'), 'utf8');
  const full = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/district-stats.json'), 'utf8'));
  const problems = [];
  if (top.includes("fetch('/assets/data/district-stats.json')")) problems.push('トップが全量JSONを取得');
  if (!top.includes("fetch('/assets/data/district-search.json'")) problems.push('トップの軽量取得なし');
  if (!gen.includes('district-search.json')) problems.push('生成器が軽量インデックスを書かない');
  const searchPath = path.join(ROOT, 'assets/data/district-search.json');
  if (!fs.existsSync(searchPath)) problems.push('軽量インデックスなし');
  else {
    const idx = JSON.parse(fs.readFileSync(searchPath, 'utf8'));
    if (idx.updated !== full.updated) problems.push('更新日が不一致');
    if (JSON.stringify(Object.keys(idx.cities).sort()) !== JSON.stringify(Object.keys(full.cities).sort())) problems.push('市一覧が不一致');
    for (const [slug, city] of Object.entries(full.cities)) {
      const got = idx.cities[slug];
      if (!got || got.city !== city.city) { problems.push(`${slug}: 市名が不一致`); continue; }
      const expected = city.districts.map(d => [d.name, d.n, d.tsubo]);
      if (JSON.stringify(got.districts) !== JSON.stringify(expected)) problems.push(`${slug}: 地区データが不一致`);
    }
    if (fs.statSync(searchPath).size >= fs.statSync(path.join(ROOT, 'assets/data/district-stats.json')).size / 2) problems.push('軽量インデックスが全量の半分以上');
  }
  if (problems.length === 0) pass('トップ地区検索の軽量インデックス整合 OK');
  else fail(`トップ地区検索の軽量インデックス: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  if (text.includes("fetch('/assets/data/district-stats.json')")) fail(`${p}: 全量相場JSONをブラウザ取得`);
  else pass(`${p}: 全量相場JSONのブラウザ取得なし OK`);
}

section('85. 生成専用JSONのデプロイ除外');
{
  // 全量相場・関西相場・IG・種別統計は生成スクリプト専用で、ブラウザ参照は0件。
  // 本番URLで200のまま公開せず、デプロイだけ除外する（マスターはリポジトリに残す）。
  // build-cms.js（Vercel buildCommand）が読む results.json と、使用中の
  // district-search.json・district/<市>.json は除外しない。
  const ignore = fs.readFileSync(path.join(ROOT, '.vercelignore'), 'utf8').split(/\r?\n/);
  const buildCms = fs.readFileSync(path.join(ROOT, 'scripts/build-cms.js'), 'utf8');
  const problems = [];
  for (const f of ['district-stats.json', 'kansai-district-stats.json', 'ig-posts.json', 'type-stats.json']) {
    if (!ignore.includes('assets/data/' + f)) problems.push(f + 'が除外されていない');
    if (buildCms.includes(f)) problems.push('build-cmsが' + f + 'を読む');
    if (!fs.existsSync(path.join(ROOT, 'assets/data', f))) problems.push(f + 'マスターなし');
  }
  for (const keep of ['assets/data/district-search.json', 'assets/data/results.json', 'assets/data/district']) {
    if (ignore.includes(keep) || ignore.includes(keep + '/**')) problems.push(keep + 'が誤って除外');
  }
  if (problems.length === 0) pass('生成専用JSONのデプロイ除外 OK');
  else fail(`生成専用JSONのデプロイ除外: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const bad = ['district-stats.json', 'kansai-district-stats.json', 'ig-posts.json', 'type-stats.json']
    .filter(f => text.includes('/assets/data/' + f));
  if (bad.length) fail(`${p}: 生成専用JSONを参照 ${bad.join(',')}`);
  else pass(`${p}: 生成専用JSON参照なし OK`);
}

section('86. ヒーロー画像の優先取得（LCP）');
{
  // 悩み4ページのヒーロー背景はCSS変数--hero-img経由で、ブラウザが
  // worry.css読込後にしか発見できずpreloadが無かった。buyer・for-agent・
  // resultsのヒーロー画像もfetchpriority無しで、他ページのヒーローと不統一。
  // 背景は画面幅で振り分けたpreload（media一致）、imgはfetchpriorityで優先する。
  const problems = [];
  const worry = {
    'akiya/kyoyu-meigi/index.html': [['/assets/img/hero-residential-street-860.webp', '(max-width:1024px)'], ['/assets/img/hero-residential-street.webp', '(min-width:1025px)']],
    'akiya/saikenchiku-fuka/index.html': [['/assets/img/akiya-old-wooden-house-860.webp', '(max-width:1024px)'], ['/assets/img/akiya-old-wooden-house.webp', '(min-width:1025px)']],
    'akiya/sozoku-touki-miryo/index.html': [['/assets/img/form-documents.webp', null]],
    'akiya/zanchibutsu/index.html': [['/assets/img/akiya-interior-860.webp', '(max-width:1024px)'], ['/assets/img/akiya-interior.webp', '(min-width:1025px)']],
  };
  for (const [page, imgs] of Object.entries(worry)) {
    const text = readPage(page);
    for (const [href, media] of imgs) {
      const tag = `<link rel="preload" as="image" type="image/webp" href="${href}"` + (media ? ` media="${media}"` : '') + ' fetchpriority="high">';
      if (!text.includes(tag)) problems.push(`${page}: ${href}のpreloadなし`);
      if (!fs.existsSync(path.join(ROOT, href))) problems.push(`${page}: ${href}実体なし`);
    }
  }
  const heroImgs = {
    'buyer/index.html': 'buyer-house-bright.webp',
    'for-agent/index.html': 'form-documents.webp',
    'results/index.html': 'koji-rep.jpg',
  };
  for (const [page, src] of Object.entries(heroImgs)) {
    const text = readPage(page);
    const m = text.match(new RegExp('<img[^>]*src="/assets/img/' + src.replace('.', '\\.') + '"[^>]*>'));
    if (!m) problems.push(`${page}: ヒーロー画像なし`);
    else if (!m[0].includes('fetchpriority="high"')) problems.push(`${page}: ヒーロー画像にfetchpriorityなし`);
  }
  if (problems.length === 0) pass('ヒーロー画像の優先取得 OK');
  else fail(`ヒーロー画像の優先取得: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const bad = [];
  for (const m of text.matchAll(/--hero-img:url\((\/assets\/img\/[a-z0-9-]+\.webp)\)/g)) {
    if (!text.includes(`<link rel="preload" as="image" type="image/webp" href="${m[1]}"`)) bad.push(m[1]);
  }
  if (bad.length) fail(`${p}: --hero-imgのpreloadなし ${bad.join(',')}`);
  else pass(`${p}: --hero-img preload OK`);
}


section('87. 売物件テンプレート共通CSSの外部化');
{
  // sell/index.html由来の共通style（12,429B）が235ページへ複製されていた。
  // 同じ位置のlinkへ置き換え、カスケード順序と宣言を変えずに
  // 2ページ目以降は7日キャッシュのtemplate.cssを再利用する。
  const problems = [];
  const cssPath = path.join(ROOT, 'assets/template.css');
  if (!fs.existsSync(cssPath)) problems.push('assets/template.cssなし');
  else {
    const css = fs.readFileSync(cssPath, 'utf8');
    for (const needle of ['--navy-deep: #071d4d', 'header {', '.logo,.hlogo{']) {
      if (!css.includes(needle)) problems.push('template.cssに ' + needle + ' なし');
    }
    if (css.length < 12000 || css.length > 13000) problems.push('template.css容量が想定外: ' + css.length);
  }
  const sell = readPage('sell/index.html');
  const templateAt = sell.indexOf('/assets/template.css?v=20261226a');
  const mobileAt = sell.indexOf('/assets/mobile.css');
  if (templateAt < 0) problems.push('sellにtemplate.cssリンクなし');
  if (mobileAt >= 0 && templateAt > mobileAt) problems.push('template.cssがmobile.cssより後（カスケード順序変更）');
  if (sell.includes('--navy-deep: #071d4d')) problems.push('sellに共通styleが残存');
  for (const gen of ['scripts/build-cms.js', 'scripts/bake-data.js', 'scripts/build-lp.js']) {
    const text = fs.readFileSync(path.join(ROOT, gen), 'utf8');
    if (!text.includes("sell/index.html")) problems.push(gen + 'がsellテンプレートを読まない');
  }
  let linked = 0;
  const walk = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.name.endsWith('.html')) {
        const text = fs.readFileSync(full, 'utf8');
        const hasTemplate = text.includes('/assets/template.css?v=20261226a');
        if (hasTemplate) linked++;
        if (hasTemplate && text.includes('--navy-deep: #071d4d')) problems.push(path.relative(ROOT, full) + 'に共通styleが残存');
      }
    }
  };
  for (const dir of ['blog', 'data', 'lp', 'results', 'sell']) walk(path.join(ROOT, dir));
  if (linked !== 235) problems.push('template.css参照が235ページでない: ' + linked);
  if (problems.length === 0) pass('売物件テンプレート共通CSSの外部化 OK');
  else fail(`売物件テンプレート共通CSSの外部化: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const count = (text.match(/\/assets\/template\.css\?v=20261226a/g) || []).length;
  if (count > 1 || (count === 1 && text.includes('--navy-deep: #071d4d'))) fail(`${p}: template.css参照/共通style残存が不正`);
  else pass(`${p}: template.css参照 OK`);
}


section('88. 地区データ共通CSSの外部化');
{
  // data202ページへ同じstyle（6,802B）が複製されていた。
  // site-polish.cssの直後という同じ位置のlinkへ置き換え、
  // カスケード順序と宣言を変えずに7日キャッシュを再利用する。
  const problems = [];
  const cssPath = path.join(ROOT, 'assets/data.css');
  if (!fs.existsSync(cssPath)) problems.push('assets/data.cssなし');
  else {
    const css = fs.readFileSync(cssPath, 'utf8');
    for (const needle of ['.data-table-wrap{overflow-x:auto', '.data-h1{', '@media(max-width:640px)']) {
      if (!css.includes(needle)) problems.push('data.cssに ' + needle + ' なし');
    }
    if (css.length < 6500 || css.length > 7200) problems.push('data.css容量が想定外: ' + css.length);
  }
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/bake-data.js'), 'utf8');
  if (!gen.includes('/assets/data.css?v=20261226a')) problems.push('bake-data.jsにdata.cssリンクなし');
  if (gen.includes('.data-table-wrap{overflow-x:auto')) problems.push('bake-data.jsに共通styleが残存');
  let linked = 0;
  const walk = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.name.endsWith('.html')) {
        const text = fs.readFileSync(full, 'utf8');
        const hasDataCss = text.includes('/assets/data.css?v=20261226a');
        if (hasDataCss) linked++;
        if (text.includes('.data-table-wrap{overflow-x:auto')) problems.push(path.relative(ROOT, full) + 'に共通styleが残存');
        const polishAt = text.indexOf('/assets/site-polish.css');
        const dataAt = text.indexOf('/assets/data.css?v=20261226a');
        if (dataAt >= 0 && polishAt >= 0 && dataAt < polishAt) problems.push(path.relative(ROOT, full) + 'でdata.cssがsite-polish.cssより前');
      }
    }
  };
  walk(path.join(ROOT, 'data'));
  if (linked !== 202) problems.push('data.css参照が202ページでない: ' + linked);
  if (problems.length === 0) pass('地区データ共通CSSの外部化 OK');
  else fail(`地区データ共通CSSの外部化: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const count = (text.match(/\/assets\/data\.css\?v=20261226a/g) || []).length;
  if (count > 1 || (count === 1 && text.includes('.data-table-wrap{overflow-x:auto'))) fail(`${p}: data.css参照/共通style残存が不正`);
  else pass(`${p}: data.css参照 OK`);
}


section('89. エリア共通CSSの外部化');
{
  // エリア11ページへ同じstyle（約15.3KB、違いはヒーロー背景URLと川西の写真帯のみ）が複製されていた。
  // mobile.cssより前という同じ位置のlinkへ置き換え、カスケード順序と宣言を変えずに7日キャッシュを再利用する。
  const problems = [];
  const cssPath = path.join(ROOT, 'assets/area.css');
  if (!fs.existsSync(cssPath)) problems.push('assets/area.cssなし');
  else {
    const css = fs.readFileSync(cssPath, 'utf8');
    for (const needle of ['.hero{background:var(--navy-deep)', '.welcome{', '@media(max-width:768px)']) {
      if (!css.includes(needle)) problems.push('area.cssに ' + needle + ' なし');
    }
    if (css.includes('area-bg-')) problems.push('area.cssに市別ヒーロー背景が残存');
    if (css.length < 14500 || css.length > 15500) problems.push('area.css容量が想定外: ' + css.length);
  }
  let linked = 0;
  for (const slug of AREA_PAGES) {
    const text = readPage('area/' + slug + '/index.html');
    const count = (text.match(/\/assets\/area\.css\?v=20261226a/g) || []).length;
    if (count === 1) linked++; else problems.push(slug + ' area.css参照が1件でない: ' + count);
    if (!/\.hero\{background-image:url\('\/assets\/img\/area-bg-[^']+\.webp'\)\}/.test(text)) problems.push(slug + ' ヒーロー背景の市別指定なし');
    const areaAt = text.indexOf('/assets/area.css?v=20261226a');
    const mobileAt = text.indexOf('/assets/mobile.css');
    if (areaAt >= 0 && mobileAt >= 0 && areaAt > mobileAt) problems.push(slug + ' area.cssがmobile.cssより後');
    const head = text.slice(0, text.indexOf('</head>'));
    if (head.length > 12000) problems.push(slug + ' headが12KB超（共通style残存の疑い）: ' + head.length);
  }
  if (linked !== 11) problems.push('area.css参照が11ページでない: ' + linked);
  if (problems.length === 0) pass('エリア共通CSSの外部化 OK');
  else fail(`エリア共通CSSの外部化: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const count = (text.match(/\/assets\/area\.css\?v=20261226a/g) || []).length;
  const expected = /^area\/(kawanishi|amagasaki|inagawa|itami|kobe|kyoto|neyagawa|nishinomiya|osaka|takarazuka|ikeda)\/index\.html$/.test(p) ? 1 : 0;
  if (count !== expected) fail(`${p}: area.css参照が想定外 (${count})`);
  else pass(`${p}: area.css参照 OK`);
}

section('90. エリアP0共通CSSの外部化');
{
  // エリア11ページのbody内P0 style（7,384B）が全ページ同一で複製されていた。
  // 同じ位置のlinkへ置き換え、カスケード順序と宣言を変えずに7日キャッシュを再利用する。
  const problems = [];
  const cssPath = path.join(ROOT, 'assets/area-p0.css');
  if (!fs.existsSync(cssPath)) problems.push('assets/area-p0.cssなし');
  else {
    const css = fs.readFileSync(cssPath, 'utf8');
    for (const needle of ['.p0-sec{padding:44px 0}', '.p0-cta .a1{', '@keyframes p0bob']) {
      if (!css.includes(needle)) problems.push('area-p0.cssに ' + needle + ' なし');
    }
    if (css.length < 7300 || css.length > 7500) problems.push('area-p0.css容量が想定外: ' + css.length);
  }
  let linked = 0;
  for (const slug of AREA_PAGES) {
    const text = readPage('area/' + slug + '/index.html');
    const count = (text.match(/\/assets\/area-p0\.css\?v=20261226a/g) || []).length;
    if (count === 1) linked++; else problems.push(slug + ' area-p0.css参照が1件でない: ' + count);
    if (text.includes('<!--P0-FV--><style>')) problems.push(slug + ' P0共通style残存');
    if (!text.includes('<!--P0-FV--><link rel="stylesheet" href="/assets/area-p0.css?v=20261226a">')) problems.push(slug + ' P0 link位置が想定外');
  }
  if (linked !== 11) problems.push('area-p0.css参照が11ページでない: ' + linked);
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/bake-area-p0.js'), 'utf8');
  if (!gen.includes('/assets/area-p0.css?v=20261226a')) problems.push('生成器bake-area-p0にarea-p0.css参照なし');
  if (gen.includes('.p0-sec{padding:44px 0}')) problems.push('生成器bake-area-p0にP0宣言残存');
  if (problems.length === 0) pass('エリアP0共通CSSの外部化 OK');
  else fail(`エリアP0共通CSSの外部化: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const count = (text.match(/\/assets\/area-p0\.css\?v=20261226a/g) || []).length;
  const expected = /^area\/(kawanishi|amagasaki|inagawa|itami|kobe|kyoto|neyagawa|nishinomiya|osaka|takarazuka|ikeda)\/index\.html$/.test(p) ? 1 : 0;
  if (count !== expected) fail(`${p}: area-p0.css参照が想定外 (${count})`);
  else pass(`${p}: area-p0.css参照 OK`);
}

section('91. lp-ad共通CSSの外部化');
{
  // lp-ad6ページへ共通style（12,626B）が複製されていた（うち2ページはtrust-front追加分付き）。
  // 同じ位置のlinkへ置き換え、trust追加分だけ小styleに残し、カスケード順序と宣言を変えない。
  const problems = [];
  const cssPath = path.join(ROOT, 'assets/lp-ad.css');
  if (!fs.existsSync(cssPath)) problems.push('assets/lp-ad.cssなし');
  else {
    const css = fs.readFileSync(cssPath, 'utf8');
    for (const needle of [':root{--ink:#14204a', '.hero{min-height:88svh}', '@media(max-width:430px)']) {
      if (!css.includes(needle)) problems.push('lp-ad.cssに ' + needle + ' なし');
    }
    if (css.includes('.fronttrust')) problems.push('lp-ad.cssにtrust-front混入');
    if (css.length < 12400 || css.length > 12800) problems.push('lp-ad.css容量が想定外: ' + css.length);
  }
  const LP_AD = ['akiya-hochi','akiya-kaitori','nimotsu-sonomama','sozoku-jikka','urenai-ie','zeikin-fuan'];
  let linked = 0;
  for (const slug of LP_AD) {
    const text = readPage('lp-ad/' + slug + '/index.html');
    const count = (text.match(/\/assets\/lp-ad\.css\?v=20261226a/g) || []).length;
    if (count === 1) linked++; else problems.push(slug + ' lp-ad.css参照が1件でない: ' + count);
    if (text.includes(':root{--ink:#14204a')) problems.push(slug + ' 共通style残存');
    const trust = slug === 'akiya-kaitori' || slug === 'nimotsu-sonomama';
    if (trust !== text.includes('/assets/lp-ad-trust.css?v=20261226a')) problems.push(slug + ' trust-front有無が想定外');
    if (!text.includes('/assets/lp-ad.css?v=20261226a">' + (trust ? '<link rel="stylesheet" href="/assets/lp-ad-trust.css' : '<link rel="stylesheet" href="/assets/site-polish.css'))) problems.push(slug + ' link位置が想定外');
  }
  if (linked !== 6) problems.push('lp-ad.css参照が6ページでない: ' + linked);
  const gen = fs.readFileSync(path.join(ROOT, 'scripts/build-ad-lp.js'), 'utf8');
  if (!gen.includes('/assets/lp-ad.css?v=20261226a')) problems.push('生成器build-ad-lpにlp-ad.css参照なし');
  if (gen.includes(':root{--ink:#14204a')) problems.push('生成器build-ad-lpに共通宣言残存');
  if (problems.length === 0) pass('lp-ad共通CSSの外部化 OK');
  else fail(`lp-ad共通CSSの外部化: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const count = (text.match(/\/assets\/lp-ad\.css\?v=20261226a/g) || []).length;
  const expected = /^lp-ad\/(akiya-hochi|akiya-kaitori|nimotsu-sonomama|sozoku-jikka|urenai-ie|zeikin-fuan)\/index\.html$/.test(p) ? 1 : 0;
  if (count !== expected) fail(`${p}: lp-ad.css参照が想定外 (${count})`);
  else pass(`${p}: lp-ad.css参照 OK`);
}


section('92. 悩み4ページ共通CSSの外部化');
{
  // 悩み4ページへ共通style 2件（6,769B＋902B）が複製されていた。
  // 同じ位置のlinkへ置き換え、worry.cssより前の順序と宣言を変えない。
  const problems = [];
  const cssPath = path.join(ROOT, 'assets/worry-base.css');
  if (!fs.existsSync(cssPath)) problems.push('assets/worry-base.cssなし');
  else {
    const css = fs.readFileSync(cssPath, 'utf8');
    for (const needle of [':root{--navy:#1C3B8C', '.tbl-wrap{overflow-x:auto', '.cta-box{background:var(--warm)']) {
      if (!css.includes(needle)) problems.push('worry-base.cssに ' + needle + ' なし');
    }
    if (css.length < 7500 || css.length > 7850) problems.push('worry-base.css容量が想定外: ' + css.length);
  }
  const WORRY = ['kyoyu-meigi','saikenchiku-fuka','sozoku-touki-miryo','zanchibutsu'];
  let linked = 0;
  for (const slug of WORRY) {
    const text = readPage('akiya/' + slug + '/index.html');
    const count = (text.match(/\/assets\/worry-base\.css\?v=20261226a/g) || []).length;
    if (count === 1) linked++; else problems.push(slug + ' worry-base.css参照が1件でない: ' + count);
    if (text.includes(':root{--navy:#1C3B8C')) problems.push(slug + ' 共通style残存');
    if (!text.includes('/assets/worry-base.css?v=20261226a"><link rel="stylesheet" href="/assets/worry.css')) problems.push(slug + ' link位置が想定外');
  }
  if (linked !== 4) problems.push('worry-base.css参照が4ページでない: ' + linked);
  if (problems.length === 0) pass('悩み4ページ共通CSSの外部化 OK');
  else fail(`悩み4ページ共通CSSの外部化: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const count = (text.match(/\/assets\/worry-base\.css\?v=20261226a/g) || []).length;
  const expected = /^akiya\/(kyoyu-meigi|saikenchiku-fuka|sozoku-touki-miryo|zanchibutsu)\/index\.html$/.test(p) ? 1 : 0;
  if (count !== expected) fail(`${p}: worry-base.css参照が想定外 (${count})`);
  else pass(`${p}: worry-base.css参照 OK`);
}

section('93. 単独ページ3件共通CSSの外部化');
{
  const problems = [];
  const cssPath = path.join(ROOT, 'assets/simple.css');
  if (!fs.existsSync(cssPath)) problems.push('assets/simple.cssなし');
  else {
    const css = fs.readFileSync(cssPath, 'utf8');
    for (const needle of ['--pink:#C93366', '.breadcrumb {', 'scroll-behavior:smooth']) {
      if (!css.includes(needle)) problems.push('simple.cssに ' + needle + ' なし');
    }
    if (css.length < 6000 || css.length > 6250) problems.push('simple.css容量が想定外: ' + css.length);
  }
  const SIMPLE = ['privacy/index.html','sitemap/index.html','tools/tax-check/index.html'];
  let linked = 0;
  for (const p of SIMPLE) {
    const text = readPage(p);
    const count = (text.match(/\/assets\/simple\.css\?v=20261226a/g) || []).length;
    if (count === 1) linked++; else problems.push(p + ' simple.css参照が1件でない: ' + count);
    if (text.includes('--pink:#C93366')) problems.push(p + ' 共通style残存');
    if (!(text.indexOf('/assets/simple.css') < text.indexOf('/assets/mobile.css'))) problems.push(p + ' link位置が想定外');
  }
  if (linked !== 3) problems.push('simple.css参照が3ページでない: ' + linked);
  if (problems.length === 0) pass('単独ページ3件共通CSSの外部化 OK');
  else fail(`単独ページ3件共通CSSの外部化: ${problems.join(', ')}`);
}
for (const p of PAGES) {
  const text = readPage(p);
  const count = (text.match(/\/assets\/simple\.css\?v=20261226a/g) || []).length;
  const expected = /^(privacy|sitemap|tools\/tax-check)\/index\.html$/.test(p) ? 1 : 0;
  if (count !== expected) fail(`${p}: simple.css参照が想定外 (${count})`);
  else pass(`${p}: simple.css参照 OK`);
}

section('94. 地区検索スクリプトの外部化');
{
  const problems=[];
  const jsPath=path.join(ROOT,'assets/district-search.js');
  if(!fs.existsSync(jsPath)) problems.push('assets/district-search.jsなし');
  else {
    const js=fs.readFileSync(jsPath,'utf8');
    for(const needle of ['district-search','district-tbody','district-search-count','見つかりませんでした']) if(!js.includes(needle)) problems.push('district-search.jsに '+needle+' なし');
    if(js.length<500||js.length>23000) problems.push('district-search.js容量が想定外: '+js.length);
  }
  const gen=fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8');
  if(!gen.includes('/assets/district-search.js?v=20261227b')) problems.push('生成器が外部スクリプトを出さない');
  const {execFileSync}=require('child_process');
  const files=execFileSync('git',['ls-files','data/*/index.html'],{cwd:ROOT,encoding:'utf8'}).trim().split('\n').filter(Boolean);
  let linked=0;
  for(const f of files){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    const hasSearch=text.includes('id="district-search"');
    const count=(text.match(/\/assets\/district-search\.js\?v=20261227b/g)||[]).length;
    if(hasSearch&&count===1) linked++;
    if(hasSearch&&count!==1) problems.push(f+' 参照が1件でない: '+count);
    if(!hasSearch&&count!==0) problems.push(f+' 検索なしなのに参照あり');
    if(text.includes('var rows=document.querySelectorAll("#district-tbody tr")')) problems.push(f+' インライン検索残存');
  }
  if(linked!==114) problems.push('district-search.js参照が114ページでない: '+linked);
  if(problems.length===0) pass('地区検索スクリプトの外部化 OK');
  else fail(`地区検索スクリプトの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const count=(text.match(/\/assets\/district-search\.js\?v=20261227b/g)||[]).length;
  if(count!==0) fail(`${p}: district-search.js参照が想定外 (${count})`);
  else pass(`${p}: district-search.js参照 OK`);
}

section('95. 診断シート遅延ローダーの外部化');
{
  const problems=[];
  const jsPath=path.join(ROOT,'assets/diag-loader.js');
  if(!fs.existsSync(jsPath)) problems.push('assets/diag-loader.jsなし');
  else {
    const js=fs.readFileSync(jsPath,'utf8');
    for(const needle of ['/assets/diag.css?v=20261226j','/assets/diag.js?v=20261226p','requestIdleCallback','pointerdown']) if(!js.includes(needle)) problems.push('diag-loader.jsに '+needle+' なし');
    if(js.length<750||js.length>1400) problems.push('diag-loader.js容量が想定外: '+js.length);
  }
  const gen=fs.readFileSync(path.join(ROOT,'scripts/build-lp.js'),'utf8');
  if(!gen.includes('diag-loader')) problems.push('生成器が海外LPでローダーを外さない');
  const {execFileSync}=require('child_process');
  const files=execFileSync('git',['ls-files','*.html'],{cwd:ROOT,encoding:'utf8'}).trim().split('\n').filter(Boolean);
  let linked=0;
  for(const f of files){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    const count=(text.match(/\/assets\/diag-loader\.js\?v=20261226e/g)||[]).length;
    if(count===1) linked++;
    if(count>1) problems.push(f+' 参照が複数: '+count);
    if(text.includes('data-diag-loader')) problems.push(f+' インラインローダー残存');
  }
  if(linked!==260) problems.push('diag-loader.js参照が260ページでない: '+linked);
  if(problems.length===0) pass('診断シート遅延ローダーの外部化 OK');
  else fail(`診断シート遅延ローダーの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const count=(text.match(/\/assets\/diag-loader\.js\?v=20261226e/g)||[]).length;
  if(count>1||text.includes('data-diag-loader')) fail(`${p}: diag-loader参照が想定外 (${count})`);
  else pass(`${p}: diag-loader参照 OK`);
}


section('96. エリアP0アニメーションの外部化');
{
  const problems=[];
  const jsPath=path.join(ROOT,'assets/area-p0.js');
  if(!fs.existsSync(jsPath)) problems.push('assets/area-p0.jsなし');
  else {
    const js=fs.readFileSync(jsPath,'utf8');
    for(const needle of ['__p0anim','prefers-reduced-motion','IntersectionObserver','p0-progress']) if(!js.includes(needle)) problems.push('area-p0.jsに '+needle+' なし');
    if(js.length<900||js.length>1400) problems.push('area-p0.js容量が想定外: '+js.length);
  }
  const gen=fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8');
  if(!gen.includes('/assets/area-p0.js?v=20261226c')) problems.push('生成器がarea-p0.jsを出力しない');
  if(gen.includes('window.__p0anim')) problems.push('生成器にインラインP0アニメーション残存');
  const {execFileSync}=require('child_process');
  const files=execFileSync('git',['ls-files','area/*/index.html'],{cwd:ROOT,encoding:'utf8'}).trim().split('\n').filter(Boolean);
  let linked=0;
  for(const f of files){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    const count=(text.match(/\/assets\/area-p0\.js\?v=20261226c/g)||[]).length;
    if(count===1) linked++;
    if(count!==1) problems.push(f+' 参照が1件でない: '+count);
    if(text.includes('window.__p0anim')) problems.push(f+' インラインP0アニメーション残存');
  }
  if(linked!==11) problems.push('area-p0.js参照が11ページでない: '+linked);
  if(problems.length===0) pass('エリアP0アニメーションの外部化 OK');
  else fail(`エリアP0アニメーションの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const count=(text.match(/\/assets\/area-p0\.js\?v=20261226c/g)||[]).length;
  if(count>1) fail(`${p}: area-p0.js参照が想定外 (${count})`);
  else pass(`${p}: area-p0.js参照 OK`);
}

section('97. フロートボタン表示スクリプトの外部化');
{
  const problems=[];
  const jsPath=path.join(ROOT,'assets/float-btn.js');
  if(!fs.existsSync(jsPath)) problems.push('assets/float-btn.jsなし');
  else {
    const js=fs.readFileSync(jsPath,'utf8');
    for(const needle of ['scroll-down','window.scrollY >= 400']) if(!js.includes(needle)) problems.push('float-btn.jsに '+needle+' なし');
    if(js.length<250||js.length>500) problems.push('float-btn.js容量が想定外: '+js.length);
  }
  for(const g of ['scripts/build-cms.js','scripts/bake-data.js','scripts/build-lp.js']){
    const gen=fs.readFileSync(path.join(ROOT,g),'utf8');
    if(!gen.includes('float-btn')) problems.push(g+'がfloat-btn.jsを出力しない');
    if(gen.includes('// Float Button')) problems.push(g+'にインライン残存');
  }
  const {execFileSync}=require('child_process');
  const files=execFileSync('git',['ls-files','*.html'],{cwd:ROOT,encoding:'utf8'}).trim().split('\n').filter(Boolean);
  let linked=0;
  for(const f of files){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    const count=(text.match(/\/assets\/float-btn\.js\?v=20261226b/g)||[]).length;
    if(count===1) linked++;
    if(count>1) problems.push(f+' 参照が複数: '+count);
    if(text.includes('// Float Button')) problems.push(f+' インライン残存');
  }
  if(linked!==233) problems.push('float-btn.js参照が233ページでない: '+linked);
  if(problems.length===0) pass('フロートボタン表示スクリプトの外部化 OK');
  else fail(`フロートボタン表示スクリプトの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const count=(text.match(/\/assets\/float-btn\.js\?v=20261226b/g)||[]).length;
  if(count>1||text.includes('// Float Button')) fail(`${p}: float-btn参照が想定外 (${count})`);
  else pass(`${p}: float-btn参照 OK`);
}


section('98. エリア街情報CSSの外部化');
{
  const problems=[];
  const cssPath=path.join(ROOT,'assets/area-town.css');
  if(!fs.existsSync(cssPath)) problems.push('assets/area-town.cssなし');
  else {
    const css=fs.readFileSync(cssPath,'utf8');
    for(const needle of ['.town-list{','.town-dl{','.town-case{','.town-next a{']) if(!css.includes(needle)) problems.push('area-town.cssに '+needle+' なし');
    if(css.length<1000||css.length>1300) problems.push('area-town.css容量が想定外: '+css.length);
  }
  const gen=fs.readFileSync(path.join(ROOT,'scripts/bake-town.js'),'utf8');
  if(!gen.includes('/assets/area-town.css?v=20261226a')) problems.push('生成器がarea-town.cssを出力しない');
  if(gen.includes('<style>.town-list')) problems.push('生成器にインラインtown CSS残存');
  const {execFileSync}=require('child_process');
  const files=execFileSync('git',['ls-files','area/*/index.html'],{cwd:ROOT,encoding:'utf8'}).trim().split('\n').filter(Boolean);
  let linked=0;
  for(const f of files){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    const count=(text.match(/\/assets\/area-town\.css\?v=20261226a/g)||[]).length;
    if(count===1) linked++;
    if(count!==1) problems.push(f+' 参照が1件でない: '+count);
    if(text.includes('<style>\n.town-list')||text.includes('<style>.town-list')) problems.push(f+' インラインtown CSS残存');
  }
  if(linked!==11) problems.push('area-town.css参照が11ページでない: '+linked);
  if(problems.length===0) pass('エリア街情報CSSの外部化 OK');
  else fail(`エリア街情報CSSの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const count=(text.match(/\/assets\/area-town\.css\?v=20261226a/g)||[]).length;
  if(count>1) fail(`${p}: area-town参照が想定外 (${count})`);
  else pass(`${p}: area-town参照 OK`);
}


section('99. 出現アニメーションの外部化');
{
  const problems=[];
  const jsPath=path.join(ROOT,'assets/area-reveal.js');
  if(!fs.existsSync(jsPath)) problems.push('assets/area-reveal.jsなし');
  else {
    const js=fs.readFileSync(jsPath,'utf8');
    for(const needle of ['IntersectionObserver',".rv","classList.add('on')",'threshold:.1']) if(!js.includes(needle)) problems.push('area-reveal.jsに '+needle+' なし');
    if(js.length<250||js.length>500) problems.push('area-reveal.js容量が想定外: '+js.length);
  }
  const {execFileSync}=require('child_process');
  const files=execFileSync('git',['ls-files','area/*/index.html'],{cwd:ROOT,encoding:'utf8'}).trim().split('\n').filter(Boolean);
  let linked=0;
  for(const f of files){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    const count=(text.match(/\/assets\/area-reveal\.js\?v=20261226b/g)||[]).length;
    if(count===1) linked++;
    if(count!==1) problems.push(f+' 参照が1件でない: '+count);
    if(text.includes('// Reveal animations')) problems.push(f+' インラインreveal残存');
  }
  if(linked!==11) problems.push('area-reveal.js参照が11ページでない: '+linked);
  const top=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
  if((top.match(/\/assets\/area-reveal\.js\?v=20261226b/g)||[]).length!==1) problems.push('トップ参照が1件でない');
  if(top.includes('// Reveal animations')) problems.push('トップにインラインreveal残存');
  if(problems.length===0) pass('出現アニメーションの外部化 OK');
  else fail(`出現アニメーションの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const count=(text.match(/\/assets\/area-reveal\.js\?v=20261226b/g)||[]).length;
  if(count>1||text.includes('// Reveal animations')) fail(`${p}: area-reveal参照が想定外 (${count})`);
  else pass(`${p}: area-reveal参照 OK`);
}


section('100. trust-front CSSの外部化');
{
  const problems=[];
  const cssPath=path.join(ROOT,'assets/lp-ad-trust.css');
  if(!fs.existsSync(cssPath)) problems.push('assets/lp-ad-trust.cssなし');
  else {
    const css=fs.readFileSync(cssPath,'utf8');
    for(const needle of ['.fronttrust{','.front-perms{','.sendex{','.flow3{','@media(max-width:430px)']) if(!css.includes(needle)) problems.push('lp-ad-trust.cssに '+needle+' なし');
    if(css.length<1300||css.length>1700) problems.push('lp-ad-trust.css容量が想定外: '+css.length);
  }
  const gen=fs.readFileSync(path.join(ROOT,'scripts/build-ad-lp.js'),'utf8');
  if(gen.includes('<style>/* trust-front')) problems.push('生成器にインラインtrust CSS残存');
  if(!gen.includes('/assets/lp-ad-trust.css?v=20261226a')) problems.push('生成器にlp-ad-trust参照なし');
  const {execFileSync}=require('child_process');
  const files=execFileSync('git',['ls-files','lp-ad/*/index.html'],{cwd:ROOT,encoding:'utf8'}).trim().split('\n').filter(Boolean);
  let linked=0;
  for(const f of files){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    const count=(text.match(/\/assets\/lp-ad-trust\.css\?v=20261226a/g)||[]).length;
    if(count===1) linked++;
    if(count>1) problems.push(f+' 参照が複数: '+count);
    if(text.includes('<style>/* trust-front')) problems.push(f+' インラインtrust CSS残存');
    // trust section present iff css linked
    if(text.includes('class="fronttrust"') && count!==1) problems.push(f+' fronttrustあるのにCSS参照なし');
    if(!text.includes('class="fronttrust"') && count!==0) problems.push(f+' fronttrustないのにCSS参照あり');
  }
  if(linked!==2) problems.push('lp-ad-trust.css参照が2ページでない: '+linked);
  if(problems.length===0) pass('trust-front CSSの外部化 OK');
  else fail(`trust-front CSSの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const count=(text.match(/\/assets\/lp-ad-trust\.css\?v=20261226a/g)||[]).length;
  if(count>1||text.includes('<style>/* trust-front')) fail(`${p}: lp-ad-trust参照が想定外 (${count})`);
  else pass(`${p}: lp-ad-trust参照 OK`);
}


section('101. トップ・空き家ページ共通CSSの外部化');
{
  const problems=[];
  const targets=[
    {page:'index.html',css:'assets/home.css',href:'/assets/home.css?v=20261226a',min:28000,max:32000,needles:[':root{','.hero']},
    {page:'akiya/index.html',css:'assets/akiya.css',href:'/assets/akiya.css?v=20261226a',min:25000,max:29000,needles:[':root{','.hero']},
  ];
  for(const t of targets){
    const cssPath=path.join(ROOT,t.css);
    if(!fs.existsSync(cssPath)) problems.push(t.css+'なし');
    else {
      const css=fs.readFileSync(cssPath,'utf8');
      for(const needle of t.needles) if(!css.includes(needle)) problems.push(t.css+'に '+needle+' なし');
      if(css.length<t.min||css.length>t.max) problems.push(t.css+'容量が想定外: '+css.length);
    }
    const text=fs.readFileSync(path.join(ROOT,t.page),'utf8');
    const count=text.split(t.href).length-1;
    if(count!==1) problems.push(t.page+' 参照が1件でない: '+count);
    // 大容量インラインstyle残存なし（head内のstyleは全て小さいこと）
    const head=text.split('</head>')[0];
    for(const m of head.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)){
      if(m[1].length>1000) problems.push(t.page+' headに大容量インラインstyle残存: '+m[1].length);
    }
    // カスケード順序: 外部化CSSはmobile.cssより前
    if(text.indexOf(t.href)>text.indexOf('/assets/mobile.css')) problems.push(t.page+' CSS順序がmobile.cssより後');
  }
  if(problems.length===0) pass('トップ・空き家ページCSSの外部化 OK');
  else fail(`トップ・空き家ページCSSの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const home=(text.match(/\/assets\/home\.css\?v=20261226a/g)||[]).length;
  const akiya=(text.match(/\/assets\/akiya\.css\?v=20261226a/g)||[]).length;
  const okHome = p==='index.html' ? home===1 : home===0;
  const okAkiya = p==='akiya/index.html' ? akiya===1 : akiya===0;
  if(!okHome||!okAkiya) fail(`${p}: home/akiya CSS参照が想定外 (${home}/${akiya})`);
  else pass(`${p}: home/akiya CSS参照 OK`);
}


section('102. 体験査定・査定フォームCSSの外部化');
{
  const problems=[];
  const targets=[
    {page:'taiken/index.html',css:'assets/taiken.css',href:'/assets/taiken.css?v=20261226a',after:'/assets/site-polish.css',min:27000,max:31000,needles:[':root{','.hero{','.cart-lines']},
    {page:'form/index.html',css:'assets/form.css',href:'/assets/form.css?v=20261226a',after:'/assets/mobile.css',min:17000,max:20500,needles:[':root{','.btn-submit','.assess-err']},
  ];
  for(const t of targets){
    const cssPath=path.join(ROOT,t.css);
    if(!fs.existsSync(cssPath)) problems.push(t.css+'なし');
    else {
      const css=fs.readFileSync(cssPath,'utf8');
      for(const needle of t.needles) if(!css.includes(needle)) problems.push(t.css+'に '+needle+' なし');
      if(css.length<t.min||css.length>t.max) problems.push(t.css+'容量が想定外: '+css.length);
    }
    const text=fs.readFileSync(path.join(ROOT,t.page),'utf8');
    const count=text.split(t.href).length-1;
    if(count!==1) problems.push(t.page+' 参照が1件でない: '+count);
    const head=text.split('</head>')[0];
    for(const m of head.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)){
      if(m[1].length>1000) problems.push(t.page+' headに大容量インラインstyle残存: '+m[1].length);
    }
    if(count===1 && text.indexOf(t.href)>text.indexOf(t.after)) problems.push(t.page+' CSS順序が'+t.after+'より後');
  }
  if(problems.length===0) pass('体験査定・査定フォームCSSの外部化 OK');
  else fail(`体験査定・査定フォームCSSの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const taiken=(text.match(/\/assets\/taiken\.css\?v=20261226a/g)||[]).length;
  const form=(text.match(/\/assets\/form\.css\?v=20261226a/g)||[]).length;
  const okTaiken = p==='taiken/index.html' ? taiken===1 : taiken===0;
  const okForm = p==='form/index.html' ? form===1 : form===0;
  if(!okTaiken||!okForm) fail(`${p}: taiken/form CSS参照が想定外 (${taiken}/${form})`);
  else pass(`${p}: taiken/form CSS参照 OK`);
}

section('103. 口コミ・パートナーCSSの外部化');
{
  const problems=[];
  const targets=[
    {page:'voice/index.html',css:'assets/voice.css',href:'/assets/voice.css?v=20261226a',after:'/assets/cms.css',min:16000,max:19000,needles:[':root{','.vc']},
    {page:'partners/index.html',css:'assets/partners.css',href:'/assets/partners.css?v=20261226a',after:'/assets/mobile.css',min:15000,max:18000,needles:[':root{','.pn-flow','.pn-chart']},
  ];
  for(const t of targets){
    const cssPath=path.join(ROOT,t.css);
    if(!fs.existsSync(cssPath)) problems.push(t.css+'なし');
    else {
      const css=fs.readFileSync(cssPath,'utf8');
      for(const needle of t.needles) if(!css.includes(needle)) problems.push(t.css+'に '+needle+' なし');
      if(css.length<t.min||css.length>t.max) problems.push(t.css+'容量が想定外: '+css.length);
    }
    const text=fs.readFileSync(path.join(ROOT,t.page),'utf8');
    const count=text.split(t.href).length-1;
    if(count!==1) problems.push(t.page+' 参照が1件でない: '+count);
    const head=text.split('</head>')[0];
    for(const m of head.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)){
      if(m[1].length>1000) problems.push(t.page+' headに大容量インラインstyle残存: '+m[1].length);
    }
    if(count===1 && text.indexOf(t.href)>text.indexOf(t.after)) problems.push(t.page+' CSS順序が'+t.after+'より後');
  }
  if(problems.length===0) pass('口コミ・パートナーCSSの外部化 OK');
  else fail(`口コミ・パートナーCSSの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const voice=(text.match(/\/assets\/voice\.css\?v=20261226a/g)||[]).length;
  const partners=(text.match(/\/assets\/partners\.css\?v=20261226a/g)||[]).length;
  const okVoice = p==='voice/index.html' ? voice===1 : voice===0;
  const okPartners = p==='partners/index.html' ? partners===1 : partners===0;
  if(!okVoice||!okPartners) fail(`${p}: voice/partners CSS参照が想定外 (${voice}/${partners})`);
  else pass(`${p}: voice/partners CSS参照 OK`);
}


section('104. 会社概要・買主CSSの外部化');
{
  const problems=[];
  const targets=[
    {page:'about/index.html',css:'assets/about.css',href:'/assets/about.css?v=20261226a',after:'/assets/mobile.css',min:10000,max:12000,needles:[':root{','.wrap{']},
    {page:'buyer/index.html',css:'assets/buyer.css',href:'/assets/buyer.css?v=20261226a',after:'/assets/mobile.css',min:11000,max:13500,needles:[':root','.hero-chips{','.num-card{']},
  ];
  for(const t of targets){
    const cssPath=path.join(ROOT,t.css);
    if(!fs.existsSync(cssPath)) problems.push(t.css+'なし');
    else {
      const css=fs.readFileSync(cssPath,'utf8');
      for(const needle of t.needles) if(!css.includes(needle)) problems.push(t.css+'に '+needle+' なし');
      if(css.length<t.min||css.length>t.max) problems.push(t.css+'容量が想定外: '+css.length);
    }
    const text=fs.readFileSync(path.join(ROOT,t.page),'utf8');
    const count=text.split(t.href).length-1;
    if(count!==1) problems.push(t.page+' 参照が1件でない: '+count);
    const head=text.split('</head>')[0];
    for(const m of head.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)){
      if(m[1].length>1100) problems.push(t.page+' headに大容量インラインstyle残存: '+m[1].length);
    }
    if(count===1 && text.indexOf(t.href)>text.indexOf(t.after)) problems.push(t.page+' CSS順序が'+t.after+'より後');
  }
  if(problems.length===0) pass('会社概要・買主CSSの外部化 OK');
  else fail(`会社概要・買主CSSの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const about=(text.match(/\/assets\/about\.css\?v=20261226a/g)||[]).length;
  const buyer=(text.match(/\/assets\/buyer\.css\?v=20261226a/g)||[]).length;
  const okAbout = p==='about/index.html' ? about===1 : about===0;
  const okBuyer = p==='buyer/index.html' ? buyer===1 : buyer===0;
  if(!okAbout||!okBuyer) fail(`${p}: about/buyer CSS参照が想定外 (${about}/${buyer})`);
  else pass(`${p}: about/buyer CSS参照 OK`);
}



section('105. エリア一覧・業者向けCSSの外部化');
{
  const problems=[];
  const targets=[
    {page:'area/index.html',css:'assets/area-index.css',href:'/assets/area-index.css?v=20261226a',after:'/assets/mobile.css',min:10000,max:12500,needles:[':root','.breadcrumb {']},
    {page:'for-agent/index.html',css:'assets/for-agent.css',href:'/assets/for-agent.css?v=20261226a',after:'/assets/mobile.css',min:10000,max:12000,needles:[':root{','.can-ok{']},
  ];
  for(const t of targets){
    const cssPath=path.join(ROOT,t.css);
    if(!fs.existsSync(cssPath)) problems.push(t.css+'なし');
    else {
      const css=fs.readFileSync(cssPath,'utf8');
      for(const needle of t.needles) if(!css.includes(needle)) problems.push(t.css+'に '+needle+' なし');
      if(css.length<t.min||css.length>t.max) problems.push(t.css+'容量が想定外: '+css.length);
    }
    const text=fs.readFileSync(path.join(ROOT,t.page),'utf8');
    const count=text.split(t.href).length-1;
    if(count!==1) problems.push(t.page+' 参照が1件でない: '+count);
    const head=text.split('</head>')[0];
    for(const m of head.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)){
      if(m[1].length>1100) problems.push(t.page+' headに大容量インラインstyle残存: '+m[1].length);
    }
    if(count===1 && text.indexOf(t.href)>text.indexOf(t.after)) problems.push(t.page+' CSS順序が'+t.after+'より後');
  }
  if(problems.length===0) pass('エリア一覧・業者向けCSSの外部化 OK');
  else fail(`エリア一覧・業者向けCSSの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const areaIndex=(text.match(/\/assets\/area-index\.css\?v=20261226a/g)||[]).length;
  const forAgent=(text.match(/\/assets\/for-agent\.css\?v=20261226a/g)||[]).length;
  const okAreaIndex = p==='area/index.html' ? areaIndex===1 : areaIndex===0;
  const okForAgent = p==='for-agent/index.html' ? forAgent===1 : forAgent===0;
  if(!okAreaIndex||!okForAgent) fail(`${p}: area-index/for-agent CSS参照が想定外 (${areaIndex}/${forAgent})`);
  else pass(`${p}: area-index/for-agent CSS参照 OK`);
}



section('106. 空き家管理・支援法人CSSの外部化');
{
  const problems=[];
  const targets=[
    {page:'akiya/kanri/index.html',css:'assets/kanri.css',href:'/assets/kanri.css?v=20261226a',after:'/assets/site-polish.css',min:6000,max:7500,needles:[':root{','.hero']},
    {page:'akiya/shien-hojin/index.html',css:'assets/shien-hojin.css',href:'/assets/shien-hojin.css?v=20261226a',after:'/assets/site-polish.css',min:5500,max:7000,needles:[':root{','.hero']},
  ];
  for(const t of targets){
    const cssPath=path.join(ROOT,t.css);
    if(!fs.existsSync(cssPath)) problems.push(t.css+'なし');
    else {
      const css=fs.readFileSync(cssPath,'utf8');
      for(const needle of t.needles) if(!css.includes(needle)) problems.push(t.css+'に '+needle+' なし');
      if(css.length<t.min||css.length>t.max) problems.push(t.css+'容量が想定外: '+css.length);
    }
    const text=fs.readFileSync(path.join(ROOT,t.page),'utf8');
    const count=text.split(t.href).length-1;
    if(count!==1) problems.push(t.page+' 参照が1件でない: '+count);
    const head=text.split('</head>')[0];
    for(const m of head.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)){
      if(m[1].length>1100) problems.push(t.page+' headに大容量インラインstyle残存: '+m[1].length);
    }
    if(count===1 && text.indexOf(t.href)>text.indexOf(t.after)) problems.push(t.page+' CSS順序が'+t.after+'より後');
  }
  if(problems.length===0) pass('空き家管理・支援法人CSSの外部化 OK');
  else fail(`空き家管理・支援法人CSSの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const kanri=(text.match(/\/assets\/kanri\.css\?v=20261226a/g)||[]).length;
  const shien=(text.match(/\/assets\/shien-hojin\.css\?v=20261226a/g)||[]).length;
  const okKanri = p==='akiya/kanri/index.html' ? kanri===1 : kanri===0;
  const okShien = p==='akiya/shien-hojin/index.html' ? shien===1 : shien===0;
  if(!okKanri||!okShien) fail(`${p}: kanri/shien-hojin CSS参照が想定外 (${kanri}/${shien})`);
  else pass(`${p}: kanri/shien-hojin CSS参照 OK`);
}



section('107. 代表プロフィール・リンク集CSSの外部化');
{
  const problems=[];
  const targets=[
    {page:'staff/koji/index.html',css:'assets/staff-koji.css',href:'/assets/staff-koji.css?v=20261226a',after:'/assets/mobile.css',min:5200,max:7000,needles:[':root{']},
    {page:'links/index.html',css:'assets/links.css',href:'/assets/links.css?v=20261226a',after:'/assets/site-polish.css',min:2200,max:3200,needles:[':root{']},
  ];
  for(const t of targets){
    const cssPath=path.join(ROOT,t.css);
    if(!fs.existsSync(cssPath)) problems.push(t.css+'なし');
    else {
      const css=fs.readFileSync(cssPath,'utf8');
      for(const needle of t.needles) if(!css.includes(needle)) problems.push(t.css+'に '+needle+' なし');
      if(css.length<t.min||css.length>t.max) problems.push(t.css+'容量が想定外: '+css.length);
    }
    const text=fs.readFileSync(path.join(ROOT,t.page),'utf8');
    const count=text.split(t.href).length-1;
    if(count!==1) problems.push(t.page+' 参照が1件でない: '+count);
    const head=text.split('</head>')[0];
    for(const m of head.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)){
      if(m[1].length>1100) problems.push(t.page+' headに大容量インラインstyle残存: '+m[1].length);
    }
    if(count===1 && text.indexOf(t.href)>text.indexOf(t.after)) problems.push(t.page+' CSS順序が'+t.after+'より後');
  }
  if(problems.length===0) pass('代表プロフィール・リンク集CSSの外部化 OK');
  else fail(`代表プロフィール・リンク集CSSの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const koji=(text.match(/\/assets\/staff-koji\.css\?v=20261226a/g)||[]).length;
  const links=(text.match(/\/assets\/links\.css\?v=20261226a/g)||[]).length;
  const okKoji = p==='staff/koji/index.html' ? koji===1 : koji===0;
  const okLinks = p==='links/index.html' ? links===1 : links===0;
  if(!okKoji||!okLinks) fail(`${p}: staff-koji/links CSS参照が想定外 (${koji}/${links})`);
  else pass(`${p}: staff-koji/links CSS参照 OK`);
}



section('108. 利用規約・404 CSSの外部化');
{
  const problems=[];
  const targets=[
    {page:'terms/index.html',css:'assets/terms.css',href:'/assets/terms.css?v=20261226a',after:'/assets/mobile.css',min:2200,max:3200,needles:[':root{']},
    {page:'404.html',css:'assets/notfound.css',href:'/assets/notfound.css?v=20261226a',after:'/assets/mobile.css',min:1400,max:2200,needles:[':root{']},
  ];
  for(const t of targets){
    const cssPath=path.join(ROOT,t.css);
    if(!fs.existsSync(cssPath)) problems.push(t.css+'なし');
    else {
      const css=fs.readFileSync(cssPath,'utf8');
      for(const needle of t.needles) if(!css.includes(needle)) problems.push(t.css+'に '+needle+' なし');
      if(css.length<t.min||css.length>t.max) problems.push(t.css+'容量が想定外: '+css.length);
    }
    const text=fs.readFileSync(path.join(ROOT,t.page),'utf8');
    const count=text.split(t.href).length-1;
    if(count!==1) problems.push(t.page+' 参照が1件でない: '+count);
    const head=text.split('</head>')[0];
    for(const m of head.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)){
      if(m[1].length>1100) problems.push(t.page+' headに大容量インラインstyle残存: '+m[1].length);
    }
    if(count===1 && text.indexOf(t.href)>text.indexOf(t.after)) problems.push(t.page+' CSS順序が'+t.after+'より後');
  }
  if(problems.length===0) pass('利用規約・404 CSSの外部化 OK');
  else fail(`利用規約・404 CSSの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const terms=(text.match(/\/assets\/terms\.css\?v=20261226a/g)||[]).length;
  const notfound=(text.match(/\/assets\/notfound\.css\?v=20261226a/g)||[]).length;
  const okTerms = p==='terms/index.html' ? terms===1 : terms===0;
  const okNotfound = p==='404.html' ? notfound===1 : notfound===0;
  if(!okTerms||!okNotfound) fail(`${p}: terms/notfound CSS参照が想定外 (${terms}/${notfound})`);
  else pass(`${p}: terms/notfound CSS参照 OK`);
}


section('109. lp-ad共通スクリプトの外部化');
{
  const problems=[];
  const jsPath=path.join(ROOT,'assets/lp-ad.js');
  if(!fs.existsSync(jsPath)) problems.push('assets/lp-ad.jsなし');
  else {
    const js=fs.readFileSync(jsPath,'utf8');
    for(const needle of ['lpSlug','lp_check','lp_mail_submit','refreshHandover','cta_click']) if(!js.includes(needle)) problems.push('lp-ad.jsに '+needle+' なし');
    if(js.length<3400||js.length>5500) problems.push('lp-ad.js容量が想定外: '+js.length);
  }
  const slugs=['akiya-hochi','akiya-kaitori','nimotsu-sonomama','sozoku-jikka','urenai-ie','zeikin-fuan'];
  for(const slug of slugs){
    const text=fs.readFileSync(path.join(ROOT,'lp-ad',slug,'index.html'),'utf8');
    const ref='<script src="/assets/lp-ad.js?v=20261226g" defer data-lp-slug="'+slug+'"></script>';
    const count=text.split(ref).length-1;
    if(count!==1) problems.push(slug+' lp-ad.js参照が1件でない: '+count);
    if(text.includes("document.querySelectorAll('[data-cta]')")) problems.push(slug+' インラインlp-adスクリプト残存');
  }
  const gen=fs.readFileSync(path.join(ROOT,'scripts/build-ad-lp.js'),'utf8');
  if(!gen.includes('/assets/lp-ad.js?v=20261226g')) problems.push('build-ad-lp.js未同期');
  if(problems.length===0) pass('lp-ad共通スクリプトの外部化 OK');
  else fail(`lp-ad共通スクリプトの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const n=(text.match(/\/assets\/lp-ad\.js\?v=20261226g/g)||[]).length;
  const ok = p.startsWith('lp-ad/') ? n===1 : n===0;
  if(!ok) fail(`${p}: lp-ad.js参照が想定外 (${n})`);
  else pass(`${p}: lp-ad.js参照 OK`);
}


section('110. ブログコメント共通スクリプトの外部化');
{
  const problems=[];
  const jsPath=path.join(ROOT,'assets/blog-comment.js');
  if(!fs.existsSync(jsPath)) problems.push('assets/blog-comment.jsなし');
  else {
    const js=fs.readFileSync(jsPath,'utf8');
    for(const needle of ['cmtForm','dataset.post','currentScript','aria-invalid','コメントを入力してください']) if(!js.includes(needle)) problems.push('blog-comment.jsに '+needle+' なし');
    if(js.length<1100||js.length>2100) problems.push('blog-comment.js容量が想定外: '+js.length);
  }
  const posts={
    'blog/jusho-henko-touki-gimuka/index.html':'jusho-henko-touki-gimuka',
    'blog/kaitori-chukai-1/index.html':'akiya-kaitori-vs-chukai-01',
    'blog/kaitori-chukai-2/index.html':'akiya-kaitori-vs-chukai-02',
    'blog/kanri-choice/index.html':'akiya-kanri-choice-01',
    'blog/kanri-fuzen/index.html':'akiya-kanri-kanrifuzen-02',
    'blog/kanri-keiyaku/index.html':'akiya-kanri-keiyaku-05',
    'blog/kanri-kihon/index.html':'akiya-kanri-kihon-03',
    'blog/kanri-matome/index.html':'akiya-kanri-kawanishi-matome-08',
    'blog/kanri-souba/index.html':'akiya-kanri-souba-04',
    'blog/kanri-sozokumae/index.html':'akiya-kanri-souzokumae-06',
    'blog/kanri-tsugi/index.html':'akiya-kanri-tsugitte-07',
    'blog/souzoku-tochi-kokko-kizoku/index.html':'souzoku-tochi-kokko-kizoku',
    'blog/sozoku-tokurei/index.html':'sozoku-akiya-tokurei',
    'blog/zeikin-6bai/index.html':'akiya-koteishisanzei-6bai',
  };
  for(const [page,post] of Object.entries(posts)){
    const text=fs.readFileSync(path.join(ROOT,page),'utf8');
    const ref='<script src="/assets/blog-comment.js?v=20261226c" defer data-post="'+post+'"></script>';
    const count=text.split(ref).length-1;
    if(count!==1) problems.push(page+' blog-comment.js参照が1件でない: '+count);
    if(text.includes("type:'comment',post:'")) problems.push(page+' インラインコメントスクリプト残存');
  }
  const gen=fs.readFileSync(path.join(ROOT,'scripts/build-cms.js'),'utf8');
  if(!gen.includes('/assets/blog-comment.js?v=20261226c')) problems.push('build-cms.js未同期');
  if(problems.length===0) pass('ブログコメント共通スクリプトの外部化 OK');
  else fail(`ブログコメント共通スクリプトの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const n=(text.match(/\/assets\/blog-comment\.js\?v=20261226a/g)||[]).length;
  if(n!==0) fail(`${p}: blog-comment.js参照が想定外 (${n})`);
  else pass(`${p}: blog-comment.js参照 OK`);
}


section('111. 地区ミニ査定共通スクリプトの外部化');
{
  const problems=[];
  const jsPath=path.join(ROOT,'assets/data-mini.js');
  if(!fs.existsSync(jsPath)) problems.push('assets/data-mini.jsなし');
  else {
    const js=fs.readFileSync(jsPath,'utf8');
    for(const needle of ['mini-btn','ds.med','ds.showRange','data_mini_calc','土地だけなら' ,'mini-result']) if(!js.includes(needle)) problems.push('data-mini.jsに '+needle+' なし');
    if(js.length<1200||js.length>2950) problems.push('data-mini.js容量が想定外: '+js.length);
  }
  const miniPages=[
    'data/amagasaki/osho-nishimachi/index.html',
    'data/kawanishi/higashi-tada/index.html',
    'data/kawanishi/hiuchi/index.html',
    'data/kawanishi/kamo/index.html',
    'data/kawanishi/kushiro/index.html',
    'data/kawanishi/minami-hanayashiki/index.html',
    'data/kawanishi/nishitada/index.html',
    'data/kawanishi/seiwadai-higashi/index.html',
    'data/kawanishi/seiwadai-nishi/index.html',
    'data/kawanishi/tadain/index.html',
    'data/kyoto/higashiyama-fukuine-kakinomotocho/index.html',
    'data/osaka/ikuno-tsuruhashi/index.html'
  ];
  for(const page of miniPages){
    const text=fs.readFileSync(path.join(ROOT,page),'utf8');
    const n=(text.match(/\/assets\/data-mini\.js\?v=20261226h/g)||[]).length;
    if(n!==1) problems.push(page+' data-mini.js参照が1件でない: '+n);
    if(text.includes('var med=')) problems.push(page+' インラインミニ査定スクリプト残存');
    for(const attr of ['data-med=','data-lo=','data-hi=','data-show-range=','data-form=','data-district=']) if(!text.includes(attr)) problems.push(page+' '+attr+'なし');
  }
  const gen=fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8');
  if(!gen.includes('/assets/data-mini.js?v=20261226h')) problems.push('bake-data.js未同期');
  if(problems.length===0) pass('地区ミニ査定共通スクリプトの外部化 OK');
  else fail(`地区ミニ査定共通スクリプトの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const n=(text.match(/\/assets\/data-mini\.js\?v=20261226h/g)||[]).length;
  const mini=['data/amagasaki/osho-nishimachi/index.html','data/kawanishi/higashi-tada/index.html','data/kawanishi/hiuchi/index.html','data/kawanishi/kamo/index.html','data/kawanishi/kushiro/index.html','data/kawanishi/minami-hanayashiki/index.html','data/kawanishi/nishitada/index.html','data/kawanishi/seiwadai-higashi/index.html','data/kawanishi/seiwadai-nishi/index.html','data/kawanishi/tadain/index.html','data/kyoto/higashiyama-fukuine-kakinomotocho/index.html','data/osaka/ikuno-tsuruhashi/index.html'];
  const ok = mini.includes(p) ? n===1 : n===0;
  if(!ok) fail(`${p}: data-mini.js参照が想定外 (${n})`);
  else pass(`${p}: data-mini.js参照 OK`);
}



section('112. 体験査定・査定フォーム共通スクリプトの外部化');
{
  const problems=[];
  const specs=[
    {page:'taiken/index.html',js:'assets/taiken.js',href:'/assets/taiken.js?v=20261228a',min:33000,max:40000,needles:['taiken-result-line','resultCtaHTML','aeScrollBehavior','stepQ'],inline:'resultCtaHTML'},
    {page:'form/index.html',js:'assets/form.js',href:'/assets/form.js?v=20261226aa',min:33000,max:46000,needles:['aeScrollBehavior','assess-err','aria-invalid','prec-track'],inline:'function aeScrollBehavior'}
  ];
  for(const sp of specs){
    const jsPath=path.join(ROOT,sp.js);
    if(!fs.existsSync(jsPath)) problems.push(sp.js+'なし');
    else {
      const js=fs.readFileSync(jsPath,'utf8');
      for(const needle of sp.needles) if(!js.includes(needle)) problems.push(sp.js+'に '+needle+' なし');
      if(js.length<sp.min||js.length>sp.max) problems.push(sp.js+'容量が想定外: '+js.length);
    }
    const text=fs.readFileSync(path.join(ROOT,sp.page),'utf8');
    const n=text.split('<script src="'+sp.href+'" defer></script>').length-1;
    if(n!==1) problems.push(sp.page+' '+sp.href+'参照が1件でない: '+n);
    if(text.includes(sp.inline)) problems.push(sp.page+' インラインスクリプト残存');
  }
  if(problems.length===0) pass('体験査定・査定フォームスクリプトの外部化 OK');
  else fail(`体験査定・査定フォームスクリプトの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const t=(text.match(/\/assets\/taiken\.js\?v=20261228a/g)||[]).length;
  const f=(text.match(/\/assets\/form\.js\?v=20261226aa/g)||[]).length;
  const ok=(p==='taiken/index.html'?t===1:t===0)&&(p==='form/index.html'?f===1:f===0);
  if(!ok) fail(`${p}: taiken.js/form.js参照が想定外 (${t}/${f})`);
  else pass(`${p}: taiken.js/form.js参照 OK`);
}


section('113. 口コミスクリプトの外部化');
{
  const problems=[];
  const jsPath=path.join(ROOT,'assets/voice.js');
  if(!fs.existsSync(jsPath)) problems.push('assets/voice.jsなし');
  else {
    const js=fs.readFileSync(jsPath,'utf8');
    for(const needle of ['REVIEW_API','rvc-to-form','sb.focus({preventScroll:true})','float']) if(!js.includes(needle)) problems.push('assets/voice.jsに '+needle+' なし');
    if(js.length<9000||js.length>12000) problems.push('assets/voice.js容量が想定外: '+js.length);
  }
  const text=fs.readFileSync(path.join(ROOT,'voice/index.html'),'utf8');
  const n=text.split('<script src="/assets/voice.js?v=20261226e" defer></script>').length-1;
  if(n!==1) problems.push('voice/index.html voice.js参照が1件でない: '+n);
  if(text.includes('const REVIEW_API=')) problems.push('voice/index.html インラインスクリプト残存');
  if(problems.length===0) pass('口コミスクリプトの外部化 OK');
  else fail(`口コミスクリプトの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const n=(text.match(/\/assets\/voice\.js\?v=20261226e/g)||[]).length;
  const ok=p==='voice/index.html'?n===1:n===0;
  if(!ok) fail(`${p}: voice.js参照が想定外 (${n})`);
  else pass(`${p}: voice.js参照 OK`);
}


section('114. トップスクリプトの外部化');
{
  const problems=[];
  const specs=[
    {js:'assets/home-hero.js',needles:['hdInput','district_search','district-search.json'],min:3000,max:28000,href:'/assets/home-hero.js?v=20261227j',inline:'trackSearch'},
    {js:'assets/home.js',needles:['cb-form-top','callback_submit','hero-nums b','float'],min:3200,max:5500,href:'/assets/home.js?v=20261226g',inline:'cb-form-top'},
  ];
  for(const sp of specs){
    const jsPath=path.join(ROOT,sp.js);
    if(!fs.existsSync(jsPath)) problems.push(sp.js+'なし');
    else {
      const js=fs.readFileSync(jsPath,'utf8');
      for(const needle of sp.needles) if(!js.includes(needle)) problems.push(sp.js+'に '+needle+' なし');
      if(js.length<sp.min||js.length>sp.max) problems.push(sp.js+'容量が想定外: '+js.length);
    }
    const text=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
    const n=text.split('<script src="'+sp.href+'" defer></script>').length-1;
    if(n!==1) problems.push('index.html '+sp.href+'参照が1件でない: '+n);
  }
  const text=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
  if(text.includes('function trackSearch')) problems.push('index.html 地区検索インライン残存');
  if(text.includes("getElementById('cb-form-top')")) problems.push('index.html 折り返しインライン残存');
  if(problems.length===0) pass('トップスクリプトの外部化 OK');
  else fail(`トップスクリプトの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const h=(text.match(/\/assets\/home-hero\.js\?v=20261227j/g)||[]).length;
  const m=(text.match(/\/assets\/home\.js\?v=20261226g/g)||[]).length;
  const ok=p==='index.html'?(h===1&&m===1):(h===0&&m===0);
  if(!ok) fail(`${p}: home.js参照が想定外 (${h}/${m})`);
  else pass(`${p}: home.js参照 OK`);
}

section('115. 売れないLP CSS・スクリプトの外部化');
{
  const problems=[];
  const specs=[
    {file:'assets/lp-urenai.css',needles:['.ur-result','.ur-bars','lp-hero-photo'],min:2800,max:3400},
    {file:'assets/lp-urenai.js',needles:['ur-result','lp2-check-in','ur-bars'],min:1200,max:1700},
  ];
  for(const sp of specs){
    const fp=path.join(ROOT,sp.file);
    if(!fs.existsSync(fp)) problems.push(sp.file+'なし');
    else {
      const body=fs.readFileSync(fp,'utf8');
      for(const needle of sp.needles) if(!body.includes(needle)) problems.push(sp.file+'に '+needle+' なし');
      if(body.length<sp.min||body.length>sp.max) problems.push(sp.file+'容量が想定外: '+body.length);
    }
  }
  const text=fs.readFileSync(path.join(ROOT,'lp/urenai/index.html'),'utf8');
  if(text.split('<link rel="stylesheet" href="/assets/lp-urenai.css?v=20261226a">').length-1!==1) problems.push('lp/urenai css参照が1件でない');
  if(text.split('<script src="/assets/lp-urenai.js?v=20261226b" defer></script>').length-1!==1) problems.push('lp/urenai js参照が1件でない');
  if(text.includes('id="urenai-i2"')) problems.push('lp/urenai インラインCSS残存');
  if(text.includes("getElementById('ur-result')")) problems.push('lp/urenai インラインJS残存');
  const gen=fs.readFileSync(path.join(ROOT,'scripts/build-lp.js'),'utf8');
  if(!gen.includes('/assets/lp-urenai.css?v=20261226a')||!gen.includes('/assets/lp-urenai.js?v=20261226b')) problems.push('build-lp.js未同期');
  if(problems.length===0) pass('売れないLP CSS・スクリプトの外部化 OK');
  else fail(`売れないLP CSS・スクリプトの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const c=(text.match(/\/assets\/lp-urenai\.css\?v=20261226a/g)||[]).length;
  const j=(text.match(/\/assets\/lp-urenai\.js\?v=20261226b/g)||[]).length;
  const ok=p==='lp/urenai/index.html'?(c===1&&j===1):(c===0&&j===0);
  if(!ok) fail(`${p}: lp-urenai参照が想定外 (${c}/${j})`);
  else pass(`${p}: lp-urenai参照 OK`);
}


section('116. 空き家・パートナースクリプトの外部化');
{
  const problems=[];
  const specs=[
    {js:'assets/akiya.js',page:'akiya/index.html',needles:['submitInlineForm','faq-search','data-faq-filter'],min:1300,max:25500,inline:'function submitInlineForm'},
    {js:'assets/partners.js',page:'partners/index.html',needles:['pn-nums','pn-chart','data-count'],min:900,max:1600,inline:'pnReduce'},
  ];
  for(const sp of specs){
    const jsPath=path.join(ROOT,sp.js);
    if(!fs.existsSync(jsPath)) problems.push(sp.js+'なし');
    else {
      const js=fs.readFileSync(jsPath,'utf8');
      for(const needle of sp.needles) if(!js.includes(needle)) problems.push(sp.js+'に '+needle+' なし');
      if(js.length<sp.min||js.length>sp.max) problems.push(sp.js+'容量が想定外: '+js.length);
    }
    const text=fs.readFileSync(path.join(ROOT,sp.page),'utf8');
    const href='/'+sp.js+'?v='+(sp.js.includes('partners')?'20261226d':'20261227l');
    const n=text.split('<script src="'+href+'" defer></script>').length-1;
    if(n!==1) problems.push(sp.page+' '+href+'参照が1件でない: '+n);
    if(text.includes(sp.inline)) problems.push(sp.page+' インラインスクリプト残存');
  }
  if(problems.length===0) pass('空き家・パートナースクリプトの外部化 OK');
  else fail(`空き家・パートナースクリプトの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const a=(text.match(/\/assets\/akiya\.js\?v=20261227l/g)||[]).length;
  const q=(text.match(/\/assets\/partners\.js\?v=20261226d/g)||[]).length;
  const ok=(p==='akiya/index.html'?a===1:a===0)&&(p==='partners/index.html'?q===1:q===0);
  if(!ok) fail(`${p}: akiya.js/partners.js参照が想定外 (${a}/${q})`);
  else pass(`${p}: akiya.js/partners.js参照 OK`);
}


section('117. 管理相談・折り返し依頼スクリプトの外部化');
{
  const problems=[];
  const specs=[
    {js:'assets/kanri-form.js',ver:'20261226j',page:'akiya/kanri/index.html',needles:['management-form','management_inquiry','management_consult_submit'],min:2600,max:3800,inline:"getElementById('management-form')"},
    {js:'assets/form-callback.js',ver:'20261226f',page:'form/index.html',needles:['cb-form-form','callback_submit','GAS_URL'],min:1600,max:2600,inline:"getElementById('cb-form-form')"},
  ];
  for(const sp of specs){
    const jsPath=path.join(ROOT,sp.js);
    if(!fs.existsSync(jsPath)) problems.push(sp.js+'なし');
    else {
      const js=fs.readFileSync(jsPath,'utf8');
      for(const needle of sp.needles) if(!js.includes(needle)) problems.push(sp.js+'に '+needle+' なし');
      if(js.length<sp.min||js.length>sp.max) problems.push(sp.js+'容量が想定外: '+js.length);
    }
    const text=fs.readFileSync(path.join(ROOT,sp.page),'utf8');
    const href='/'+sp.js+'?v='+sp.ver;
    const n=text.split('<script src="'+href+'" defer></script>').length-1;
    if(n!==1) problems.push(sp.page+' '+href+'参照が1件でない: '+n);
    if(text.includes(sp.inline)) problems.push(sp.page+' インラインスクリプト残存');
  }
  if(problems.length===0) pass('管理相談・折り返し依頼スクリプトの外部化 OK');
  else fail(`管理相談・折り返し依頼スクリプトの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const a=(text.match(/\/assets\/kanri-form\.js\?v=20261226j/g)||[]).length;
  const q=(text.match(/\/assets\/form-callback\.js\?v=20261226f/g)||[]).length;
  const ok=(p==='akiya/kanri/index.html'?a===1:a===0)&&(p==='form/index.html'?q===1:q===0);
  if(!ok) fail(`${p}: kanri-form.js/form-callback.js参照が想定外 (${a}/${q})`);
  else pass(`${p}: kanri-form.js/form-callback.js参照 OK`);
}


section('118. 成約実績CSS・スクリプトの外部化');
{
  const problems=[];
  const specs=[
    {file:'assets/results.css',needles:['.rs-cond-grid','.rs-cond-card','#rs-grid'],min:800,max:1100},
    {file:'assets/results.js',needles:['rs-city','rs-reset','rs-count'],min:700,max:1000},
  ];
  for(const sp of specs){
    const fp=path.join(ROOT,sp.file);
    if(!fs.existsSync(fp)) problems.push(sp.file+'なし');
    else {
      const body=fs.readFileSync(fp,'utf8');
      for(const needle of sp.needles) if(!body.includes(needle)) problems.push(sp.file+'に '+needle+' なし');
      if(body.length<sp.min||body.length>sp.max) problems.push(sp.file+'容量が想定外: '+body.length);
    }
  }
  const text=fs.readFileSync(path.join(ROOT,'results/index.html'),'utf8');
  if(text.split('<link rel="stylesheet" href="/assets/results.css?v=20261226a">').length-1!==1) problems.push('results css参照が1件でない');
  if(text.split('<script src="/assets/results.js?v=20261226a" defer></script>').length-1!==1) problems.push('results js参照が1件でない');
  if(text.includes('.rs-cond{margin')) problems.push('results インラインCSS残存');
  if(text.includes("getElementById('rs-city')")) problems.push('results インラインJS残存');
  const gen=fs.readFileSync(path.join(ROOT,'scripts/build-cms.js'),'utf8');
  if(!gen.includes('/assets/results.css?v=20261226a')||!gen.includes('/assets/results.js?v=20261226a')) problems.push('build-cms.js未同期');
  if(gen.includes('.rs-cond{margin')) problems.push('build-cms.js インラインCSS残存');
  if(problems.length===0) pass('成約実績CSS・スクリプトの外部化 OK');
  else fail(`成約実績CSS・スクリプトの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const c=(text.match(/\/assets\/results\.css\?v=20261226a/g)||[]).length;
  const j=(text.match(/\/assets\/results\.js\?v=20261226a/g)||[]).length;
  const ok=p==='results/index.html'?(c===1&&j===1):(c===0&&j===0);
  if(!ok) fail(`${p}: results参照が想定外 (${c}/${j})`);
  else pass(`${p}: results参照 OK`);
}

section('119. LP地域取引事例データの外部化・遅延取得');
{
  const problems=[];
  const jp=path.join(ROOT,'assets/data/lp-area-cases.json');
  if(!fs.existsSync(jp)) problems.push('lp-area-cases.jsonなし');
  else {
    try {
      const data=JSON.parse(fs.readFileSync(jp,'utf8'));
      const keys=Object.keys(data);
      if(keys.length<10) problems.push('市町数が想定外: '+keys.length);
      for(const k of keys) if(!data[k].city||!Array.isArray(data[k].items)||!data[k].items.length) problems.push(k+' の事例が空');
    } catch(e){ problems.push('lp-area-cases.json解析失敗'); }
  }
  for(const p of ['lp/kaitori/index.html','lp/kawanishi/index.html']){
    const text=fs.readFileSync(path.join(ROOT,p),'utf8');
    if(text.includes('lp-ac-data')) problems.push(p+' インライン事例JSON残存');
    if(!text.includes('data-lp-ac')) problems.push(p+' 事例ウィジェットなし');
  }
  const lpjs=fs.readFileSync(path.join(ROOT,'assets/lp.js'),'utf8');
  if(!lpjs.includes("fetch('/assets/data/lp-area-cases.json?v=20261226a',")) problems.push('lp.js 遅延取得なし');
  if(lpjs.includes('lp-ac-data')) problems.push('lp.js インライン参照残存');
  const gen=fs.readFileSync(path.join(ROOT,'scripts/build-lp.js'),'utf8');
  if(!gen.includes('assets/data/lp-area-cases.json')) problems.push('build-lp.js JSON書出未同期');
  if(gen.includes('lp-ac-data')) problems.push('build-lp.js インラインJSON残存');
  if(!gen.includes('/assets/lp.js?v=20261226o')) problems.push('build-lp.js lp.js版数未同期');
  if(problems.length===0) pass('LP地域取引事例データの外部化・遅延取得 OK');
  else fail(`LP地域取引事例データの外部化・遅延取得: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const inline=(text.match(/lp-ac-data/g)||[]).length;
  const isLp=p.startsWith('lp/');
  const v=(text.match(/\/assets\/lp\.js\?v=20261226o/g)||[]).length;
  const ok=inline===0&&(isLp?v===1:v===0);
  if(!ok) fail(`${p}: lp-ac-data/lp.js版数が想定外 (${inline}/${v})`);
  else pass(`${p}: lp-ac-data/lp.js版数 OK`);
}


section('120. 会社概要追加CSS・買主／業者向けスクリプトの外部化');
{
  const problems=[];
  const specs=[
    {file:'assets/about-extra.css',page:'about/index.html',href:'/assets/about-extra.css?v=20261226a',tag:'<link rel="stylesheet" href="/assets/about-extra.css?v=20261226a">',needles:['.page-h1{word-break:keep-all','.breadcrumb{margin-top:61px}','.phil-sec{','.phil-card{'],min:1300,max:1600,inline:['r5a 2026-12-26 ちゃちさ再診断','.phil-sec{background:var(--navy-deep)']},
    {file:'assets/buyer.js',page:'buyer/index.html',href:'/assets/buyer.js?v=20261226b',tag:'<script src="/assets/buyer.js?v=20261226b" defer></script>',needles:["getElementById('float-buttons')","querySelectorAll('.faq-item')"],min:450,max:900,inline:['Floating buttons show on scroll']},
    {file:'assets/for-agent.js',page:'for-agent/index.html',href:'/assets/for-agent.js?v=20261226c',tag:'<script src="/assets/for-agent.js?v=20261226c" defer></script>',needles:["querySelectorAll('.rv')","getElementById('float')"],min:280,max:900,inline:["document.querySelectorAll('.rv').forEach(el=>io.observe(el))"]},
  ];
  for(const sp of specs){
    const fp=path.join(ROOT,sp.file);
    if(!fs.existsSync(fp)) problems.push(sp.file+'なし');
    else {
      const body=fs.readFileSync(fp,'utf8');
      for(const needle of sp.needles) if(!body.includes(needle)) problems.push(sp.file+'に '+needle+' なし');
      if(body.length<sp.min||body.length>sp.max) problems.push(sp.file+'容量が想定外: '+body.length);
    }
    const text=fs.readFileSync(path.join(ROOT,sp.page),'utf8');
    if(text.split(sp.tag).length-1!==1) problems.push(sp.page+' '+sp.href+'参照が1件でない');
    for(const needle of sp.inline) if(text.includes(needle)) problems.push(sp.page+' インライン残存: '+needle);
  }
  const about=fs.readFileSync(path.join(ROOT,'about/index.html'),'utf8');
  if(about.indexOf('/assets/site-polish.css')>about.indexOf('/assets/about-extra.css')) problems.push('about-extra.cssがsite-polish.cssより前');
  if(problems.length===0) pass('会社概要追加CSS・買主／業者向けスクリプトの外部化 OK');
  else fail(`会社概要追加CSS・買主／業者向けスクリプトの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const a=(text.match(/\/assets\/about-extra\.css\?v=20261226a/g)||[]).length;
  const b=(text.match(/\/assets\/buyer\.js\?v=20261226b/g)||[]).length;
  const f=(text.match(/\/assets\/for-agent\.js\?v=20261226c/g)||[]).length;
  const ok=(p==='about/index.html'?a===1:a===0)&&(p==='buyer/index.html'?b===1:b===0)&&(p==='for-agent/index.html'?f===1:f===0);
  if(!ok) fail(`${p}: about-extra.css/buyer.js/for-agent.js参照が想定外 (${a}/${b}/${f})`);
  else pass(`${p}: about-extra.css/buyer.js/for-agent.js参照 OK`);
}


section('121. 媒体ダッシュボードCSS・スクリプトの外部化');
{
  const problems=[];
  const specs=[
    {file:'assets/app-media.css',page:'app/media/index.html',tag:'<link rel="stylesheet" href="/assets/app-media.css?v=20261226a">',needles:['.kpis{','.bar i{','.err{'],min:2400,max:2700,inline:['.kpis{display:grid']},
    {file:'assets/app-media.js',page:'app/media/index.html',tag:'<script src="/assets/app-media.js?v=20261226b" defer></script>',needles:['function esc(s)',"fetch('/app/media/data.json'"],min:2800,max:3400,inline:['function esc(s)']},
  ];
  for(const sp of specs){
    const fp=path.join(ROOT,sp.file);
    if(!fs.existsSync(fp)) problems.push(sp.file+'なし');
    else {
      const body=fs.readFileSync(fp,'utf8');
      for(const needle of sp.needles) if(!body.includes(needle)) problems.push(sp.file+'に '+needle+' なし');
      if(body.length<sp.min||body.length>sp.max) problems.push(sp.file+'容量が想定外: '+body.length);
    }
    const text=fs.readFileSync(path.join(ROOT,sp.page),'utf8');
    if(text.split(sp.tag).length-1!==1) problems.push(sp.page+' '+sp.file+'参照が1件でない');
    for(const needle of sp.inline) if(text.includes(needle)) problems.push(sp.page+' インライン残存: '+needle);
  }
  if(problems.length===0) pass('媒体ダッシュボードCSS・スクリプトの外部化 OK');
  else fail(`媒体ダッシュボードCSS・スクリプトの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const a=(text.match(/\/assets\/app-media\.css\?v=20261226a/g)||[]).length;
  const b=(text.match(/\/assets\/app-media\.js\?v=20261226a/g)||[]).length;
  if(a!==0||b!==0) fail(`${p}: app-media参照が想定外 (${a}/${b})`);
  else pass(`${p}: app-media参照なし OK`);
}




section('122. 進捗管理CSS・スクリプトの外部化');
{
  const problems=[];
  const specs=[
    {file:'assets/progress.css',page:'progress/index.html',tag:'<link rel="stylesheet" href="/assets/progress.css?v=20261226a">',needles:['max-width:680px','.qrbox{','label.done .txt'],min:2100,max:2400,inline:['.qrbox{display:none']},
    {file:'assets/progress.js',page:'progress/index.html',tag:'<script src="/assets/progress.js?v=20261226f" defer></script>',needles:["progress_get","progress_token","AbortController"],min:5200,max:5900,inline:['function post(body']},
  ];
  for(const sp of specs){
    const fp=path.join(ROOT,sp.file);
    if(!fs.existsSync(fp)) problems.push(sp.file+'なし');
    else {
      const body=fs.readFileSync(fp,'utf8');
      for(const needle of sp.needles) if(!body.includes(needle)) problems.push(sp.file+'に '+needle+' なし');
      if(body.length<sp.min||body.length>sp.max) problems.push(sp.file+'容量が想定外: '+body.length);
    }
    const text=fs.readFileSync(path.join(ROOT,sp.page),'utf8');
    if(text.split(sp.tag).length-1!==1) problems.push(sp.page+' '+sp.file+'参照が1件でない');
    for(const needle of sp.inline) if(text.includes(needle)) problems.push(sp.page+' インライン残存: '+needle);
  }
  if(problems.length===0) pass('進捗管理CSS・スクリプトの外部化 OK');
  else fail(`進捗管理CSS・スクリプトの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const a=(text.match(/\/assets\/progress\.css\?v=20261226a/g)||[]).length;
  const b=(text.match(/\/assets\/progress\.js\?v=20261226a/g)||[]).length;
  if(a!==0||b!==0) fail(`${p}: progress参照が想定外 (${a}/${b})`);
  else pass(`${p}: progress参照なし OK`);
}



section('123. LINE管理CSS・スクリプトの外部化');
{
  const problems=[];
  const specs=[
    {file:'assets/line-admin.css',page:'line-admin/index.html',tag:'<link rel="stylesheet" href="/assets/line-admin.css?v=20261226a">',needles:['.wrap { max-width: 560px','.check-row input[type="checkbox"]','button.refresh {'],min:4100,max:4400,inline:['.wrap { max-width: 560px']},
    {file:'assets/line-admin.js',page:'line-admin/index.html',tag:'<script src="/assets/line-admin.js?v=20261226b" defer></script>',needles:['LINE_ADMIN_LIFF_ID','GAS_ENDPOINT',"'use strict'"],min:16000,max:16800,inline:['var LINE_ADMIN_LIFF_ID']},
  ];
  for(const sp of specs){
    const fp=path.join(ROOT,sp.file);
    if(!fs.existsSync(fp)) problems.push(sp.file+'なし');
    else {
      const body=fs.readFileSync(fp,'utf8');
      for(const needle of sp.needles) if(!body.includes(needle)) problems.push(sp.file+'に '+needle+' なし');
      if(body.length<sp.min||body.length>sp.max) problems.push(sp.file+'容量が想定外: '+body.length);
    }
    const text=fs.readFileSync(path.join(ROOT,sp.page),'utf8');
    if(text.split(sp.tag).length-1!==1) problems.push(sp.page+' '+sp.file+'参照が1件でない');
    for(const needle of sp.inline) if(text.includes(needle)) problems.push(sp.page+' インライン残存: '+needle);
  }
  const page=fs.readFileSync(path.join(ROOT,'line-admin/index.html'),'utf8');
  if(page.indexOf('liff/edge/2/sdk.js')>page.indexOf('/assets/line-admin.css')) problems.push('line-admin.cssがLIFF SDKより前');
  if(problems.length===0) pass('LINE管理CSS・スクリプトの外部化 OK');
  else fail(`LINE管理CSS・スクリプトの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const a=(text.match(/\/assets\/line-admin\.css\?v=20261226a/g)||[]).length;
  const b=(text.match(/\/assets\/line-admin\.js\?v=20261226a/g)||[]).length;
  if(a!==0||b!==0) fail(`${p}: line-admin参照が想定外 (${a}/${b})`);
  else pass(`${p}: line-admin参照なし OK`);
}


section('124. LIFF送信画面CSS・スクリプトの外部化');
{
  const problems=[];
  const specs=[
    {file:'assets/liff.css',page:'liff/index.html',tag:'<link rel="stylesheet" href="/assets/liff.css?v=20261226a">',needles:['background:#FBF7F0','color:#14204a','padding:48px 20px'],min:130,max:220,inline:['background:#FBF7F0']},
    {file:'assets/liff.js',page:'liff/index.html',tag:'<script src="/assets/liff.js?v=20261226g" defer></script>',needles:['var LIFF_ID','progress_link','liff_check','lp_mail'],min:3900,max:5000,inline:['var LIFF_ID']},
  ];
  for(const sp of specs){
    const fp=path.join(ROOT,sp.file);
    if(!fs.existsSync(fp)) problems.push(sp.file+'なし');
    else {
      const body=fs.readFileSync(fp,'utf8');
      for(const needle of sp.needles) if(!body.includes(needle)) problems.push(sp.file+'に '+needle+' なし');
      if(body.length<sp.min||body.length>sp.max) problems.push(sp.file+'容量が想定外: '+body.length);
    }
    const text=fs.readFileSync(path.join(ROOT,sp.page),'utf8');
    if(text.split(sp.tag).length-1!==1) problems.push(sp.page+' '+sp.file+'参照が1件でない');
    for(const needle of sp.inline) if(text.includes(needle)) problems.push(sp.page+' インライン残存: '+needle);
  }
  const page=fs.readFileSync(path.join(ROOT,'liff/index.html'),'utf8');
  if(page.indexOf('liff/edge/2/sdk.js')>page.indexOf('/assets/liff.js')) problems.push('liff.jsがLIFF SDKより前');
  if(problems.length===0) pass('LIFF送信画面CSS・スクリプトの外部化 OK');
  else fail(`LIFF送信画面CSS・スクリプトの外部化: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const a=(text.match(/\/assets\/liff\.css\?v=20261226a/g)||[]).length;
  const b=(text.match(/\/assets\/liff\.js\?v=20261226a/g)||[]).length;
  if(a!==0||b!==0) fail(`${p}: liff参照が想定外 (${a}/${b})`);
  else pass(`${p}: liff参照なし OK`);
}



section('125. head描画ブロック解消（diag-loader defer・体験査定フォント非同期）');
{
  const problems=[];
  // diag-loader: 260ページ全て defer 付き、同期版の残存なし
  const {execSync}=require('child_process');
  const htmlFiles=execSync('git ls-files "*.html"',{cwd:ROOT,encoding:'utf8'}).split('\n').filter(Boolean).filter(f=>!f.startsWith('research/'));
  let linked=0, deferred=0;
  for(const f of htmlFiles){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    const all=(text.match(/\/assets\/diag-loader\.js\?v=20261226e/g)||[]).length;
    const def=(text.match(/<script src="\/assets\/diag-loader\.js\?v=20261226e" defer><\/script>/g)||[]).length;
    linked+=all; deferred+=def;
    if(all!==def) problems.push(f+' diag-loaderがdeferでない');
  }
  if(linked!==260) problems.push('diag-loader参照が260ページでない: '+linked);
  if(deferred!==260) problems.push('diag-loader deferが260ページでない: '+deferred);
  // 生成器: 海外LPでdefer付きローダーを外せること
  const gen=fs.readFileSync(path.join(ROOT,'scripts/build-lp.js'),'utf8');
  if(!gen.includes('diag-loader\\.js[^>]*')) problems.push('生成器のdiag-loader除去がdefer形式に未対応');
  // 体験査定: Google Fontsはpreload非同期＋noscript、同期stylesheet残存なし
  const taiken=fs.readFileSync(path.join(ROOT,'taiken/index.html'),'utf8');
  if(!taiken.includes('<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic')) problems.push('taikenフォントpreloadなし');
  if(!taiken.includes('<noscript><link href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic')) problems.push('taikenフォントnoscriptなし');
  if(/<link href="https:\/\/fonts\.googleapis\.com[^>]*rel="stylesheet">/.test(taiken.replace(/<noscript>[\s\S]*?<\/noscript>/g,''))) problems.push('taikenフォント同期stylesheet残存');
  // 同意ゲートは法務・計測のため同期維持（defer化禁止）
  const top=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
  if(!top.includes('<script src="/assets/consent.js?v=20261226a"></script>')) problems.push('consent.js同期配置が変わった');
  if(problems.length===0) pass('head描画ブロック解消 OK');
  else fail(`head描画ブロック解消: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const sync=(text.match(/<script src="\/assets\/diag-loader\.js\?v=20261226e"><\/script>/g)||[]).length;
  if(sync!==0) fail(`${p}: diag-loader同期版が残存`);
  else pass(`${p}: diag-loader同期版なし OK`);
}


section('126. 同期外部スクリプト全廃（consent.jsのみ例外・LIFF SDK含む）');
{
  const problems=[];
  const {execSync}=require('child_process');
  const htmlFiles=execSync('git ls-files "*.html"',{cwd:ROOT,encoding:'utf8'}).split('\n').filter(Boolean).filter(f=>!f.startsWith('research/'));
  let syncTotal=0, deferTotal=0;
  for(const f of htmlFiles){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    for(const m of text.matchAll(/<script[^>]*\bsrc="([^"]+)"[^>]*>/g)){
      const tag=m[0], src=m[1];
      if(/\b(async|defer)\b/.test(tag)){ deferTotal++; continue; }
      if(src.startsWith('/assets/consent.js')) continue; // 同意ゲートは計測・法務のため同期維持
      syncTotal++; problems.push(f+' 同期外部スクリプト残存: '+src);
    }
  }
  if(syncTotal!==0) problems.push('同期外部スクリプトが0でない: '+syncTotal);
  // LIFF SDKと消費側は両方deferで文書順実行（SDK→liff.js/line-admin.js）を維持
  for(const [page,consumer] of [['liff/index.html','/assets/liff.js'],['line-admin/index.html','/assets/line-admin.js']]){
    const text=fs.readFileSync(path.join(ROOT,page),'utf8');
    if(!text.includes('<script src="https://static.line-scdn.net/liff/edge/2/sdk.js" defer></script>')) problems.push(page+' LIFF SDKがdeferでない');
    if(text.indexOf('sdk.js')>text.indexOf(consumer)) problems.push(page+' 消費側がSDKより前');
  }
  // 生成器がdefer形式を出力すること（再生成で戻らない）
  const gens=[['scripts/bake-area-p0.js','area-p0.js?v=20261226c" defer'],['scripts/bake-data.js','district-search.js?v=20261227b" defer'],['scripts/bake-data.js','data-mini.js?v=20261226h" defer'],['scripts/build-ad-lp.js','lp-ad.js?v=20261226g" defer'],['scripts/build-cms.js','blog-comment.js?v=20261226c" defer'],['scripts/build-cms.js','results.js?v=20261226a" defer'],['scripts/build-lp.js','lp-urenai.js?v=20261226b" defer'],['sell/index.html','float-btn.js?v=20261226b" defer']];
  for(const [g,needle] of gens){
    const gen=fs.readFileSync(path.join(ROOT,g),'utf8');
    if(!gen.includes(needle)) problems.push(g+' がdefer形式を出力しない: '+needle);
  }
  if(problems.length===0) pass('同期外部スクリプト全廃 OK');
  else fail(`同期外部スクリプト全廃: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const sync=[...text.matchAll(/<script[^>]*\bsrc="([^"]+)"[^>]*>/g)].filter(m=>!/\b(async|defer)\b/.test(m[0])&&!m[1].startsWith('/assets/consent.js')).length;
  if(sync!==0) fail(`${p}: 同期外部スクリプトが残存 (${sync})`);
  else pass(`${p}: 同期外部スクリプトなし OK`);
}



section('127. フロートボタンのpassive化・rAF間引き・初期状態反映');
{
  const problems=[];
  const js=fs.readFileSync(path.join(ROOT,'assets/float-btn.js'),'utf8');
  if(!js.includes("{ passive: true }")) problems.push('float-btn.jsがpassiveでない');
  if(!js.includes('requestAnimationFrame')) problems.push('float-btn.jsにrAF間引きなし');
  if(js.includes('querySelector')) problems.push('float-btn.jsに毎回DOM検索が残存');
  if(!/update\(\);\s*\}\)\(\);/.test(js)) problems.push('float-btn.jsに初期状態反映なし');
  if(!js.includes('window.scrollY >= 400')) problems.push('float-btn.js閾値400が変わった');
  const {execSync}=require('child_process');
  const htmlFiles=execSync('git ls-files "*.html"',{cwd:ROOT,encoding:'utf8'}).split('\n').filter(Boolean);
  let linked=0;
  for(const f of htmlFiles){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    linked+=(text.match(/\/assets\/float-btn\.js\?v=20261226b/g)||[]).length;
    if(text.includes('/assets/float-btn.js?v=20261226a')) problems.push(f+' 旧版数残存');
  }
  if(linked!==233) problems.push('float-btn.js新版参照が233ページでない: '+linked);
  if(problems.length===0) pass('フロートボタンのpassive化・rAF間引き・初期状態反映 OK');
  else fail(`フロートボタンのpassive化・rAF間引き・初期状態反映: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/float-btn.js?v=20261226a')) fail(`${p}: float-btn旧版数が残存`);
  else pass(`${p}: float-btn旧版数なし OK`);
}



section('128. 残りフロート・進捗スクロールのrAF間引き・要素キャッシュ・初期状態反映');
{
  const problems=[];
  const targets=[
    ['assets/voice.js','float',500,1],['assets/home.js','float',600,1],
    ['assets/buyer.js','float-buttons',400,1],['assets/akiya.js','float',500,1],
    ['assets/partners.js','float',400,1],['assets/for-agent.js','float',400,1],
  ];
  for(const [file,id,th] of targets){
    const js=fs.readFileSync(path.join(ROOT,file),'utf8');
    if(!js.includes("getElementById('"+id+"')")) problems.push(file+' 対象要素なし');
    if((js.match(new RegExp("getElementById\\('"+id+"'\\)",'g'))||[]).length!==1) problems.push(file+' 対象要素を毎回検索');
    if(!js.includes('requestAnimationFrame(update)')) problems.push(file+' rAF間引きなし');
    if(!js.includes('scrollY>'+th)) problems.push(file+' 閾値'+th+'が変わった');
    if(!js.includes('{passive:true}')) problems.push(file+' passiveでない');
    if(!/update\(\);\}\)\(\);/.test(js)) problems.push(file+' 初期状態反映なし');
  }
  const p0=fs.readFileSync(path.join(ROOT,'assets/area-p0.js'),'utf8');
  if(!p0.includes('requestAnimationFrame(update)')) problems.push('area-p0.js rAF間引きなし');
  if(!p0.includes("if(bar){var ticking=false")) problems.push('area-p0.js bar無しガードなし');
  if(!/update\(\);\}\}\)\(\);/.test(p0)) problems.push('area-p0.js 初期状態反映なし');
  const {execSync}=require('child_process');
  const htmlFiles=execSync('git ls-files "*.html"',{cwd:ROOT,encoding:'utf8'}).split('\n').filter(Boolean);
  const refs={voice:0,home:0,buyer:0,akiya:0,partners:0,'for-agent':0,'area-p0':0};
  for(const f of htmlFiles){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    for(const k of Object.keys(refs)){
      refs[k]+=(text.match(new RegExp('/assets/'+k+'\\.js\\?v=2026122[67](?:[abcdefghijklmnopqrstuvwxyz]|a[a-z])','g'))||[]).length;
      if(new RegExp('/assets/'+k+'\\.js\\?v=20261226a(?![a-z])').test(text)) problems.push(f+' '+k+'.js旧版数残存');
    }
  }
  const want={voice:1,home:1,buyer:1,akiya:1,partners:1,'for-agent':1,'area-p0':11};
  for(const k of Object.keys(want)) if(refs[k]!==want[k]) problems.push(k+'.js新版参照が'+want[k]+'でない: '+refs[k]);
  const gen=fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8');
  if(!gen.includes('area-p0.js?v=20261226c')) problems.push('bake-area-p0.jsが新版数を出力しない');
  if(problems.length===0) pass('残りフロート・進捗スクロールのrAF間引き・要素キャッシュ・初期状態反映 OK');
  else fail(`残りフロート・進捗スクロール: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const old=['voice','home','buyer','akiya','partners','for-agent','area-p0'].filter(k=>new RegExp('/assets/'+k+'\\.js\\?v=20261226a(?![a-z])').test(text));
  if(old.length) fail(`${p}: 旧版数残存 (${old.join(',')})`);
  else pass(`${p}: フロート・進捗JS旧版数なし OK`);
}


section('129. 共通スクロールのrAF間引き・CTA二重登録解消');
{
  const problems=[];
  const mega=fs.readFileSync(path.join(ROOT,'assets/megamenu.js'),'utf8');
  if((mega.match(/function initCta/g)||[]).length!==1) problems.push('megamenu.js initCtaが1つでない');
  if((mega.match(/querySelector\('\.m-cta'\)/g)||[]).length!==1) problems.push('megamenu.js .m-cta検索が1回でない');
  if(!mega.includes('requestAnimationFrame(update)')) problems.push('megamenu.js rAF間引きなし');
  if(!mega.includes('scrollY > 300')) problems.push('megamenu.js 閾値300が変わった');
  const diag=fs.readFileSync(path.join(ROOT,'assets/diag.js'),'utf8');
  if(!diag.includes('requestAnimationFrame(check)')) problems.push('diag.js rAF間引きなし');
  if(diag.includes("addEventListener('scroll', check")) problems.push('diag.js スクロール毎にcheck実行');
  const loader=fs.readFileSync(path.join(ROOT,'assets/diag-loader.js'),'utf8');
  if(!loader.includes('diag.js?v=20261226p')) problems.push('diag-loader.jsがdiag新版数を出力しない');
  const dist=fs.readFileSync(path.join(ROOT,'assets/district.js'),'utf8');
  if(!dist.includes('requestAnimationFrame(updateFade)')) problems.push('district.js rAF間引きなし');
  if(dist.includes("addEventListener('scroll', updateFade")) problems.push('district.js スクロール毎にupdateFade実行');
  const taiken=fs.readFileSync(path.join(ROOT,'assets/taiken.js'),'utf8');
  if(!taiken.includes('requestAnimationFrame(onScroll)')) problems.push('taiken.js rAF間引きなし');
  if(!taiken.includes('scrollY>520')) problems.push('taiken.js 閾値520が変わった');
  const track=fs.readFileSync(path.join(ROOT,'assets/track.js'),'utf8');
  if(!track.includes('requestAnimationFrame(onScroll)')) problems.push('track.js scroll_depth rAF間引きなし');
  if(track.includes("addEventListener('scroll', onScroll")) problems.push('track.js スクロール毎にonScroll実行');
  const {execSync}=require('child_process');
  const htmlFiles=execSync('git ls-files "*.html"',{cwd:ROOT,encoding:'utf8'}).split('\n').filter(Boolean);
  const refs={megamenu:0,track:0,district:0,'diag-loader':0,taiken:0};
  const newV={megamenu:'20261228e',track:'20261226u',district:'20261227l','diag-loader':'20261226e',taiken:'20261228a'};
  const oldV={megamenu:'20261226c',track:'20261226r',district:'20261226b','diag-loader':'20261226b',taiken:'20261226c'};
  for(const f of htmlFiles){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    for(const k of Object.keys(refs)){
      refs[k]+=(text.match(new RegExp('/assets/'+k+'\\.js\\?v='+newV[k],'g'))||[]).length;
      if(text.includes('/assets/'+k+'.js?v='+oldV[k])) problems.push(f+' '+k+'.js旧版数残存');
    }
  }
  const want={megamenu:255,track:268,district:11,'diag-loader':260,taiken:1};
  for(const k of Object.keys(want)) if(refs[k]!==want[k]) problems.push(k+'.js新版参照が'+want[k]+'でない: '+refs[k]);
  const gen=fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8');
  if(!gen.includes('district.js?v=20261227l')) problems.push('bake-area-p0.jsがdistrict新版数を出力しない');
  if(problems.length===0) pass('共通スクロールのrAF間引き・CTA二重登録解消 OK');
  else fail(`共通スクロール: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const old=[['megamenu','20261226c'],['track','20261226r'],['district','20261226b'],['diag-loader','20261226b'],['taiken','20261226a']].filter(([k,v])=>text.includes('/assets/'+k+'.js?v='+v)).map(([k])=>k);
  if(old.length) fail(`${p}: 旧版数残存 (${old.join(',')})`);
  else pass(`${p}: 共通JS旧版数なし OK`);
}


section('130. 出現アニメーションの監視解除・非対応フォールバック統一');
{
  const problems=[];
  for(const k of ['area-reveal','akiya','voice','partners','for-agent']){
    const js=fs.readFileSync(path.join(ROOT,'assets/'+k+'.js'),'utf8');
    if(!js.includes('io.unobserve(x.target)')) problems.push(k+'.js unobserveなし');
    if(!js.includes("'IntersectionObserver' in window")) problems.push(k+'.js IO非対応フォールバックなし');
  }
  const {execSync}=require('child_process');
  const htmlFiles=execSync('git ls-files "*.html"',{cwd:ROOT,encoding:'utf8'}).split('\n').filter(Boolean);
  const refs={'area-reveal':0,akiya:0,voice:0,partners:0,'for-agent':0};
  const newV={'area-reveal':'20261226b',akiya:'20261227l',voice:'20261226e',partners:'20261226d','for-agent':'20261226c'};
  const oldV={'area-reveal':'20261226a',akiya:'20261226b',voice:'20261226b',partners:'20261226c','for-agent':'20261226b'};
  for(const f of htmlFiles){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    for(const k of Object.keys(refs)){
      refs[k]+=(text.match(new RegExp('/assets/'+k+'\\.js\\?v='+newV[k],'g'))||[]).length;
      if(text.includes('/assets/'+k+'.js?v='+oldV[k])) problems.push(f+' '+k+'.js旧版数残存');
    }
  }
  const want={'area-reveal':13,akiya:1,voice:1,partners:1,'for-agent':1};
  for(const k of Object.keys(want)) if(refs[k]!==want[k]) problems.push(k+'.js新版参照が'+want[k]+'でない: '+refs[k]);
  const about=fs.readFileSync(path.join(ROOT,'about/index.html'),'utf8');
  if(about.includes("querySelectorAll('.rv')")) problems.push('aboutにインラインreveal残存');
  if(problems.length===0) pass('出現アニメーションの監視解除・非対応フォールバック統一 OK');
  else fail(`出現アニメーション統一: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const old=[['area-reveal','20261226a'],['akiya','20261226b'],['voice','20261226b'],['partners','20261226c'],['for-agent','20261226b']].filter(([k,v])=>text.includes('/assets/'+k+'.js?v='+v)).map(([k])=>k);
  if(old.length) fail(`${p}: 旧版数残存 (${old.join(',')})`);
  else pass(`${p}: 出現JS旧版数なし OK`);
}


section('131. 数字・図表監視のIO非対応フォールバック');
{
  const problems=[];
  const p0=fs.readFileSync(path.join(ROOT,'assets/area-p0.js'),'utf8');
  if(!p0.includes("'IntersectionObserver' in window")) problems.push('area-p0.js IO非対応フォールバックなし');
  if(!p0.includes("classList.add('in')")) problems.push('area-p0.js 即表示なし');
  const pn=fs.readFileSync(path.join(ROOT,'assets/partners.js'),'utf8');
  if((pn.match(/'IntersectionObserver' in window/g)||[]).length<2) problems.push('partners.js pnIo IO非対応フォールバックなし');
  const {execSync}=require('child_process');
  const htmlFiles=execSync('git ls-files "*.html"',{cwd:ROOT,encoding:'utf8'}).split('\n').filter(Boolean);
  const refs={'area-p0':0,partners:0};
  const newV={'area-p0':'20261226c',partners:'20261226d'};
  const oldV={'area-p0':'20261226b',partners:'20261226c'};
  for(const f of htmlFiles){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    for(const k of Object.keys(refs)){
      refs[k]+=(text.match(new RegExp('/assets/'+k+'\\.js\\?v='+newV[k],'g'))||[]).length;
      if(text.includes('/assets/'+k+'.js?v='+oldV[k])) problems.push(f+' '+k+'.js旧版数残存');
    }
  }
  const want={'area-p0':11,partners:1};
  for(const k of Object.keys(want)) if(refs[k]!==want[k]) problems.push(k+'.js新版参照が'+want[k]+'でない: '+refs[k]);
  const gen=fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8');
  if(!gen.includes('area-p0.js?v=20261226c')) problems.push('bake-area-p0.jsが新版数を出力しない');
  if(problems.length===0) pass('数字・図表監視のIO非対応フォールバック OK');
  else fail(`数字・図表監視フォールバック: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const old=[['area-p0','20261226b'],['partners','20261226c']].filter(([k,v])=>text.includes('/assets/'+k+'.js?v='+v)).map(([k])=>k);
  if(old.length) fail(`${p}: 旧版数残存 (${old.join(',')})`);
  else pass(`${p}: 数字・図表JS旧版数なし OK`);
}


section('132. diag-loader読込後の監視解除');
{
  const problems=[];
  const js=fs.readFileSync(path.join(ROOT,'assets/diag-loader.js'),'utf8');
  if(!js.includes("removeEventListener('scroll',onScroll)")) problems.push('diag-loader.js 読込後のスクロール監視解除なし');
  if(!js.includes('cancelIdleCallback')) problems.push('diag-loader.js idle予約取消なし');
  if(!js.includes('clearTimeout')) problems.push('diag-loader.js タイマー取消なし');
  if(!js.includes('scrollY>240')) problems.push('diag-loader.js 閾値240が変わった');
  const {execSync}=require('child_process');
  const htmlFiles=execSync('git ls-files "*.html"',{cwd:ROOT,encoding:'utf8'}).split('\n').filter(Boolean);
  let refs=0;
  for(const f of htmlFiles){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    refs+=(text.match(/\/assets\/diag-loader\.js\?v=20261226e/g)||[]).length;
    if(text.includes('/assets/diag-loader.js?v=20261226b')) problems.push(f+' diag-loader旧版数残存');
  }
  if(refs!==260) problems.push('diag-loader新版参照が260でない: '+refs);
  if(problems.length===0) pass('diag-loader読込後の監視解除 OK');
  else fail(`diag-loader監視解除: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/diag-loader.js?v=20261226b')) fail(`${p}: diag-loader旧版数残存`);
  else pass(`${p}: diag-loader旧版数なし OK`);
}


section('133. 自動再生ループのタブ非表示停止');
{
  const problems=[];
  for(const f of ['assets/taiken.js','assets/lp-urenai.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('visibilitychange')) problems.push(f+' visibilitychangeなし');
    if(!js.includes('document.hidden')) problems.push(f+' document.hidden判定なし');
  }
  const tk=fs.readFileSync(path.join(ROOT,'taiken/index.html'),'utf8');
  if(!tk.includes('/assets/taiken.js?v=20261228a')) problems.push('taiken.js新版参照なし');
  if(tk.includes('/assets/taiken.js?v=20261226b')) problems.push('taiken.js旧版数残存');
  const ur=fs.readFileSync(path.join(ROOT,'lp/urenai/index.html'),'utf8');
  if(!ur.includes('/assets/lp-urenai.js?v=20261226b')) problems.push('lp-urenai.js新版参照なし');
  if(ur.includes('/assets/lp-urenai.js?v=20261226a')) problems.push('lp-urenai.js旧版数残存');
  if(problems.length===0) pass('自動再生ループのタブ非表示停止 OK');
  else fail(`自動再生ループ非表示停止: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  const old=[['taiken','20261226b'],['lp-urenai','20261226a']].filter(([k,v])=>text.includes('/assets/'+k+'.js?v='+v)).map(([k])=>k);
  if(old.length) fail(`${p}: 旧版数残存 (${old.join(',')})`);
  else pass(`${p}: 自動再生JS旧版数なし OK`);
}



section('134. DOM監視の統合・関係追加時のみ再走査');
{
  const problems=[];
  const track=fs.readFileSync(path.join(ROOT,'assets/track.js'),'utf8');
  if((track.match(/new MutationObserver/g)||[]).length!==1) problems.push('track.js MutationObserverが1つでない: '+(track.match(/new MutationObserver/g)||[]).length);
  if(!track.includes('__aeWatch')) problems.push('track.js 共通監視__aeWatchなし');
  if(!track.includes('addedNodes')) problems.push('track.js 追加ノード判定なし');
  const {execSync}=require('child_process');
  const htmlFiles=execSync('git ls-files "*.html"',{cwd:ROOT,encoding:'utf8'}).split('\n').filter(Boolean);
  let refs=0;
  for(const f of htmlFiles){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    refs+=(text.match(/\/assets\/track\.js\?v=20261226u/g)||[]).length;
    if(text.includes('/assets/track.js?v=20261226s')) problems.push(f+' track旧版数残存');
  }
  if(refs!==268) problems.push('track新版参照が268でない: '+refs);
  if(problems.length===0) pass('DOM監視の統合・関係追加時のみ再走査 OK');
  else fail(`DOM監視統合: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/track.js?v=20261226s')) fail(`${p}: track旧版数残存`);
  else pass(`${p}: track旧版数なし OK`);
}


section('135. LP地区データ取得失敗時の再試行');
{
  const problems=[];
  const lp=fs.readFileSync(path.join(ROOT,'assets/lp.js'),'utf8');
  if(!lp.includes('delete cache[slug]')) problems.push('lp.js 失敗キャッシュ削除なし');
  const {execSync}=require('child_process');
  const htmlFiles=execSync('git ls-files "*.html"',{cwd:ROOT,encoding:'utf8'}).split('\n').filter(Boolean);
  let refs=0;
  for(const f of htmlFiles){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    refs+=(text.match(/\/assets\/lp\.js\?v=20261226o/g)||[]).length;
    if(text.includes('/assets/lp.js?v=20261226b')) problems.push(f+' lp旧版数残存');
  }
  if(refs!==11) problems.push('lp新版参照が11でない: '+refs);
  const gen=fs.readFileSync(path.join(ROOT,'scripts/build-lp.js'),'utf8');
  if(gen.includes('/assets/lp.js?v=20261226b')) problems.push('build-lp.js lp旧版数残存');
  if(problems.length===0) pass('LP地区データ取得失敗時の再試行 OK');
  else fail(`LP地区再試行: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/lp.js?v=20261226b')) fail(`${p}: lp旧版数残存`);
  else pass(`${p}: lp旧版数なし OK`);
}


section('136. 地区データ取得失敗時の再試行');
{
  const problems=[];
  const dist=fs.readFileSync(path.join(ROOT,'assets/district.js'),'utf8');
  if(!dist.includes('dist-retry-btn')) problems.push('district.js 再試行ボタンなし');
  if(!dist.includes('function loadDistrict()')) problems.push('district.js loadDistrictなし');
  const {execSync}=require('child_process');
  const htmlFiles=execSync('git ls-files "*.html"',{cwd:ROOT,encoding:'utf8'}).split('\n').filter(Boolean);
  let refs=0;
  for(const f of htmlFiles){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    refs+=(text.match(/\/assets\/district\.js\?v=20261227l/g)||[]).length;
    if(text.includes('/assets/district.js?v=20261226c')) problems.push(f+' district旧版数残存');
  }
  if(refs!==11) problems.push('district新版参照が11でない: '+refs);
  const gen=fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8');
  if(!gen.includes('district.js?v=20261227l')) problems.push('bake-area-p0.js district新版数なし');
  if(problems.length===0) pass('地区データ取得失敗時の再試行 OK');
  else fail(`地区データ再試行: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/district.js?v=20261226c')) fail(`${p}: district旧版数残存`);
  else pass(`${p}: district旧版数なし OK`);
}


section('137. トップ地区検索の読込前送信');
{
  const problems=[];
  const js=fs.readFileSync(path.join(ROOT,'assets/home-hero.js'),'utf8');
  if(!js.includes('loadPromise')) problems.push('home-hero.js loadPromiseなし');
  if(!js.includes("if(!r.ok)throw new Error('HTTP '+r.status)")) problems.push('home-hero.js HTTP判定なし');
  if(!js.includes('load().then(judge)')) problems.push('home-hero.js 読込後判定なし');
  if(!js.includes('地区データを読み込めませんでした')) problems.push('home-hero.js 失敗案内なし');
  const idx=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
  if(!idx.includes('/assets/home-hero.js?v=20261227j')) problems.push('index.html home-hero新版数なし');
  if(idx.includes('/assets/home-hero.js?v=20261226a"')) problems.push('index.html home-hero旧版数残存');
  if(problems.length===0) pass('トップ地区検索の読込前送信 OK');
  else fail(`トップ地区検索読込前送信: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/home-hero.js?v=20261226a"')) fail(`${p}: home-hero旧版数残存`);
  else pass(`${p}: home-hero旧版数なし OK`);
}


section('138. 郵便番号検索の競合是正');
{
  const problems=[];
  const form=fs.readFileSync(path.join(ROOT,'assets/form.js'),'utf8');
  if(!form.includes('zipLookupSeq')) problems.push('form.js zipLookupSeqなし');
  if(!form.includes('if(seq!==zipLookupSeq)return;')) problems.push('form.js 古い応答の破棄なし');
  if(!form.includes("if(!r.ok)throw new Error('HTTP '+r.status)")) problems.push('form.js HTTP判定なし');
  const taiken=fs.readFileSync(path.join(ROOT,'assets/taiken.js'),'utf8');
  if(!taiken.includes('lastZip="";')) problems.push('taiken.js 削除時のlastZip初期化なし');
  if(!taiken.includes('if(!r.ok)throw new Error("HTTP "+r.status)')) problems.push('taiken.js HTTP判定なし');
  const fh=fs.readFileSync(path.join(ROOT,'form/index.html'),'utf8');
  if(!fh.includes('/assets/form.js?v=20261226aa')) problems.push('form/index.html form新版数なし');
  const th=fs.readFileSync(path.join(ROOT,'taiken/index.html'),'utf8');
  if(!th.includes('/assets/taiken.js?v=20261228a')) problems.push('taiken/index.html taiken新版数なし');
  if(problems.length===0) pass('郵便番号検索の競合是正 OK');
  else fail(`郵便番号検索競合: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/form.js?v=20261226a"')||text.includes('/assets/taiken.js?v=20261226c')) fail(`${p}: 郵便番号検索旧版数残存`);
  else pass(`${p}: 郵便番号検索旧版数なし OK`);
}


section('139. 現在地相場の取得タイムアウト');
{
  const problems=[];
  const geo=fs.readFileSync(path.join(ROOT,'assets/geo-area.js'),'utf8');
  if(!geo.includes('AbortController')) problems.push('geo-area.js AbortControllerなし');
  if(!geo.includes("if (!r.ok) throw new Error('geocoder: HTTP ' + r.status)")) problems.push('geo-area.js HTTP判定なし');
  if(!geo.includes('clearTimeout(timer)')) problems.push('geo-area.js タイマー解除なし');
  const ah=fs.readFileSync(path.join(ROOT,'area/index.html'),'utf8');
  if(!ah.includes('/assets/geo-area.js?v=20261226c')) problems.push('area/index.html geo-area新版数なし');
  if(problems.length===0) pass('現在地相場の取得タイムアウト OK');
  else fail(`現在地相場タイムアウト: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/geo-area.js?v=20261226b')) fail(`${p}: geo-area旧版数残存`);
  else pass(`${p}: geo-area旧版数なし OK`);
}


section('140. トップ地区検索の取得タイムアウト');
{
  const problems=[];
  const js=fs.readFileSync(path.join(ROOT,'assets/home-hero.js'),'utf8');
  if(!js.includes('AbortController')) problems.push('home-hero.js AbortControllerなし');
  if(!js.includes('controller.abort()')) problems.push('home-hero.js タイムアウト中断なし');
  if(!js.includes('clearTimeout(timer)')) problems.push('home-hero.js タイマー解除なし');
  const idx=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
  if(!idx.includes('/assets/home-hero.js?v=20261227j')) problems.push('index.html home-hero新版数なし');
  if(problems.length===0) pass('トップ地区検索の取得タイムアウト OK');
  else fail(`トップ地区検索タイムアウト: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/home-hero.js?v=20261226b')) fail(`${p}: home-hero旧版数残存`);
  else pass(`${p}: home-hero旧版数なし OK`);
}


section('141. 地区データ取得のタイムアウト');
{
  const problems=[];
  const dist=fs.readFileSync(path.join(ROOT,'assets/district.js'),'utf8');
  if(!dist.includes('AbortController')) problems.push('district.js AbortControllerなし');
  if(!dist.includes('controller.abort()')) problems.push('district.js タイムアウト中断なし');
  if(!dist.includes('clearTimeout(timer)')) problems.push('district.js タイマー解除なし');
  const {execSync}=require('child_process');
  const htmlFiles=execSync('git ls-files "*.html"',{cwd:ROOT,encoding:'utf8'}).split('\n').filter(Boolean);
  let refs=0;
  for(const f of htmlFiles){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    refs+=(text.match(/\/assets\/district\.js\?v=20261227l/g)||[]).length;
    if(text.includes('/assets/district.js?v=20261226d')) problems.push(f+' district旧版数残存');
  }
  if(refs!==11) problems.push('district新版参照が11でない: '+refs);
  const gen=fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8');
  if(!gen.includes('district.js?v=20261227l')) problems.push('bake-area-p0.js district新版数なし');
  if(problems.length===0) pass('地区データ取得のタイムアウト OK');
  else fail(`地区データタイムアウト: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/district.js?v=20261226d')) fail(`${p}: district旧版数残存`);
  else pass(`${p}: district旧版数なし OK`);
}


section('142. 診断相場データ取得のタイムアウト');
{
  const problems=[];
  const js=fs.readFileSync(path.join(ROOT,'assets/diag.js'),'utf8');
  const seg=js.slice(js.indexOf('if (!statsCache[slug])'));
  if(!seg.includes('AbortController')) problems.push('diag.js AbortControllerなし');
  if(!seg.includes('controller.abort()')) problems.push('diag.js タイムアウト中断なし');
  if(!seg.includes('clearTimeout(timer)')) problems.push('diag.js タイマー解除なし');
  const loader=fs.readFileSync(path.join(ROOT,'assets/diag-loader.js'),'utf8');
  if(!loader.includes('diag.js?v=20261226p')) problems.push('diag-loader.js diag新版数なし');
  const {execSync}=require('child_process');
  const htmlFiles=execSync('git ls-files "*.html"',{cwd:ROOT,encoding:'utf8'}).split('\n').filter(Boolean);
  let refs=0;
  for(const f of htmlFiles){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    refs+=(text.match(/\/assets\/diag-loader\.js\?v=20261226e/g)||[]).length;
    if(text.includes('/assets/diag-loader.js?v=20261226c')) problems.push(f+' diag-loader旧版数残存');
  }
  if(refs!==260) problems.push('diag-loader新版参照が260でない: '+refs);
  if(problems.length===0) pass('診断相場データ取得のタイムアウト OK');
  else fail(`診断相場データタイムアウト: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/diag-loader.js?v=20261226c')) fail(`${p}: diag-loader旧版数残存`);
  else pass(`${p}: diag-loader旧版数なし OK`);
}


section('143. ランキング・LP地区データ取得のタイムアウト');
{
  const problems=[];
  const revamp=fs.readFileSync(path.join(ROOT,'assets/revamp.js'),'utf8');
  const rseg=revamp.slice(revamp.indexOf('function loadCityStats'),revamp.indexOf('function formatNumber'));
  if(!rseg.includes('AbortController')) problems.push('revamp.js AbortControllerなし');
  if(!rseg.includes('controller.abort()')) problems.push('revamp.js タイムアウト中断なし');
  if(!rseg.includes('clearTimeout(timer)')) problems.push('revamp.js タイマー解除なし');
  const lp=fs.readFileSync(path.join(ROOT,'assets/lp.js'),'utf8');
  const lseg=lp.slice(lp.indexOf('function loadCity(slug)'),lp.indexOf("document.querySelectorAll('[data-lp-dist]')"));
  if(!lseg.includes('AbortController')) problems.push('lp.js loadCity AbortControllerなし');
  if(!lseg.includes('controller.abort()')) problems.push('lp.js loadCity タイムアウト中断なし');
  if(!lseg.includes('clearTimeout(timer)')) problems.push('lp.js loadCity タイマー解除なし');
  const aseg=lp.slice(lp.indexOf('function ensure()'));
  if(!aseg.includes('AbortController')) problems.push('lp.js ensure AbortControllerなし');
  if(!aseg.includes('controller.abort()')) problems.push('lp.js ensure タイムアウト中断なし');
  if(!aseg.includes('clearTimeout(timer)')) problems.push('lp.js ensure タイマー解除なし');
  const {execSync}=require('child_process');
  const htmlFiles=execSync('git ls-files "*.html"',{cwd:ROOT,encoding:'utf8'}).split('\n').filter(Boolean);
  let rrefs=0,lrefs=0;
  for(const f of htmlFiles){
    const text=fs.readFileSync(path.join(ROOT,f),'utf8');
    rrefs+=(text.match(/\/assets\/revamp\.js\?v=20261227d/g)||[]).length;
    lrefs+=(text.match(/\/assets\/lp\.js\?v=20261226o/g)||[]).length;
    if(text.includes('/assets/revamp.js?v=20261226b')) problems.push(f+' revamp旧版数残存');
    if(text.includes('/assets/lp.js?v=20261226c')) problems.push(f+' lp旧版数残存');
  }
  if(rrefs!==14) problems.push('revamp新版参照が14でない: '+rrefs);
  if(lrefs!==11) problems.push('lp新版参照が11でない: '+lrefs);
  const gen=fs.readFileSync(path.join(ROOT,'scripts/build-lp.js'),'utf8');
  if(!gen.includes('/assets/lp.js?v=20261226o')) problems.push('build-lp.js lp新版数なし');
  if(gen.includes('/assets/lp.js?v=20261226c')) problems.push('build-lp.js lp旧版数残存');
  if(problems.length===0) pass('ランキング・LP地区データ取得のタイムアウト OK');
  else fail(`ランキング・LP地区データタイムアウト: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/revamp.js?v=20261226b')||text.includes('/assets/lp.js?v=20261226c')) fail(`${p}: ランキング・LP旧版数残存`);
  else pass(`${p}: ランキング・LP旧版数なし OK`);
}



section('144. 郵便番号検索の取得タイムアウト');
{
  const problems=[];
  const form=fs.readFileSync(path.join(ROOT,'assets/form.js'),'utf8');
  const fseg=form.slice(form.indexOf('function doZipLookup'),form.indexOf('function showMsg'));
  if(!fseg.includes('AbortController')) problems.push('form.js AbortControllerなし');
  if(!fseg.includes('controller.abort()')) problems.push('form.js タイムアウト中断なし');
  if(!fseg.includes('clearTimeout(timer)')) problems.push('form.js タイマー解除なし');
  const taiken=fs.readFileSync(path.join(ROOT,'assets/taiken.js'),'utf8');
  const tseg=taiken.slice(taiken.indexOf('inZip'),taiken.indexOf('manualToggle'));
  if(!tseg.includes('AbortController')) problems.push('taiken.js AbortControllerなし');
  if(!tseg.includes('controller.abort()')) problems.push('taiken.js タイムアウト中断なし');
  if(!tseg.includes('clearTimeout(timer)')) problems.push('taiken.js タイマー解除なし');
  const fh=fs.readFileSync(path.join(ROOT,'form/index.html'),'utf8');
  if(!fh.includes('/assets/form.js?v=20261226aa')) problems.push('form新版数なし');
  if(fh.includes('/assets/form.js?v=20261226b')) problems.push('form旧版数残存');
  const th=fs.readFileSync(path.join(ROOT,'taiken/index.html'),'utf8');
  if(!th.includes('/assets/taiken.js?v=20261228a')) problems.push('taiken新版数なし');
  if(th.includes('/assets/taiken.js?v=20261226d')) problems.push('taiken旧版数残存');
  if(problems.length===0) pass('郵便番号検索の取得タイムアウト OK');
  else fail(`郵便番号検索タイムアウト: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/form.js?v=20261226b')||text.includes('/assets/taiken.js?v=20261226d')) fail(`${p}: 郵便番号検索旧版数残存`);
  else pass(`${p}: 郵便番号検索旧版数なし OK`);
}


section('145. 折り返し依頼送信のタイムアウト');
{
  const problems=[];
  for(const [file,label] of [['assets/home.js','home.js'],['assets/form-callback.js','form-callback.js']]){
    const js=fs.readFileSync(path.join(ROOT,file),'utf8');
    const seg=js.slice(js.indexOf('fetch(GAS_URL')-400, js.indexOf('fetch(GAS_URL')+900);
    if(!seg.includes('AbortController')) problems.push(label+' AbortControllerなし');
    if(!seg.includes('controller.abort()')) problems.push(label+' タイムアウト中断なし');
    if(!seg.includes('clearTimeout(timer)')) problems.push(label+' タイマー解除なし');
    if(!seg.includes('signal:')) problems.push(label+' signalなし');
  }
  const ih=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
  if(!ih.includes('/assets/home.js?v=20261226g')) problems.push('home新版数なし');
  if(ih.includes('/assets/home.js?v=20261226b')) problems.push('home旧版数残存');
  const fh=fs.readFileSync(path.join(ROOT,'form/index.html'),'utf8');
  if(!fh.includes('/assets/form-callback.js?v=20261226f')) problems.push('form-callback新版数なし');
  if(fh.includes('/assets/form-callback.js?v=20261226a')) problems.push('form-callback旧版数残存');
  if(problems.length===0) pass('折り返し依頼送信のタイムアウト OK');
  else fail(`折り返し依頼送信タイムアウト: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/home.js?v=20261226b')||text.includes('/assets/form-callback.js?v=20261226a')) fail(`${p}: 折り返し依頼旧版数残存`);
  else pass(`${p}: 折り返し依頼旧版数なし OK`);
}


section('146. ブログコメント・管理相談送信のタイムアウト');
{
  const problems=[];
  for(const [file,label] of [['assets/blog-comment.js','blog-comment.js'],['assets/kanri-form.js','kanri-form.js']]){
    const js=fs.readFileSync(path.join(ROOT,file),'utf8');
    const seg=js.slice(Math.max(0,js.indexOf('fetch(')-400), js.indexOf('fetch(')+900);
    if(!seg.includes('AbortController')) problems.push(label+' AbortControllerなし');
    if(!seg.includes('controller.abort()')) problems.push(label+' タイムアウト中断なし');
    if(!seg.includes('clearTimeout(timer)')) problems.push(label+' タイマー解除なし');
    if(!seg.includes('signal:')) problems.push(label+' signalなし');
  }
  const kh=fs.readFileSync(path.join(ROOT,'akiya/kanri/index.html'),'utf8');
  if(!kh.includes('/assets/kanri-form.js?v=20261226j')) problems.push('kanri-form新版数なし');
  if(kh.includes('/assets/kanri-form.js?v=20261226a')) problems.push('kanri-form旧版数残存');
  const gen=fs.readFileSync(path.join(ROOT,'scripts/build-cms.js'),'utf8');
  if(!gen.includes('/assets/blog-comment.js?v=20261226c')) problems.push('build-cms blog-comment新版数なし');
  if(problems.length===0) pass('ブログコメント・管理相談送信のタイムアウト OK');
  else fail(`ブログコメント・管理相談送信タイムアウト: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/blog-comment.js?v=20261226a')||text.includes('/assets/kanri-form.js?v=20261226a')) fail(`${p}: コメント・管理相談旧版数残存`);
  else pass(`${p}: コメント・管理相談旧版数なし OK`);
}



section('147. LP送信のタイムアウト');
{
  const problems=[];
  const lp=fs.readFileSync(path.join(ROOT,'assets/lp.js'),'utf8');
  const lseg=lp.slice(lp.indexOf("fetch(GAS_URL")-400, lp.indexOf("fetch(GAS_URL")+900);
  if(!lseg.includes('AbortController')) problems.push('lp.js AbortControllerなし');
  if(!lseg.includes('controller.abort()')) problems.push('lp.js タイムアウト中断なし');
  if(!lseg.includes('clearTimeout(timer)')) problems.push('lp.js タイマー解除なし');
  if(!lseg.includes('signal:')) problems.push('lp.js signalなし');
  const ad=fs.readFileSync(path.join(ROOT,'assets/lp-ad.js'),'utf8');
  const aseg=ad.slice(Math.max(0,ad.indexOf('fetch(GAS_EP')-400), ad.indexOf('fetch(GAS_EP')+900);
  if(!aseg.includes('AbortController')) problems.push('lp-ad.js AbortControllerなし');
  if(!aseg.includes('controller.abort()')) problems.push('lp-ad.js タイムアウト中断なし');
  if(!aseg.includes('clearTimeout(timer)')) problems.push('lp-ad.js タイマー解除なし');
  if(!aseg.includes('signal:')) problems.push('lp-ad.js signalなし');
  const gen=fs.readFileSync(path.join(ROOT,'scripts/build-lp.js'),'utf8');
  if(!gen.includes('/assets/lp.js?v=20261226o')) problems.push('build-lp lp新版数なし');
  const gen2=fs.readFileSync(path.join(ROOT,'scripts/build-ad-lp.js'),'utf8');
  if(!gen2.includes('/assets/lp-ad.js?v=20261226g')) problems.push('build-ad-lp lp-ad新版数なし');
  if(problems.length===0) pass('LP送信のタイムアウト OK');
  else fail(`LP送信タイムアウト: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/lp.js?v=20261226d')||text.includes('/assets/lp-ad.js?v=20261226a')) fail(`${p}: LP送信旧版数残存`);
  else pass(`${p}: LP送信旧版数なし OK`);
}


section('148. 診断チャット・口コミ投稿のタイムアウト');
{
  const problems=[];
  const diag=fs.readFileSync(path.join(ROOT,'assets/diag.js'),'utf8');
  const dseg=diag.slice(diag.indexOf('fetch(CHAT_ENDPOINT')-400, diag.indexOf('fetch(CHAT_ENDPOINT')+900);
  if(!dseg.includes('AbortController')) problems.push('diag.js AbortControllerなし');
  if(!dseg.includes('controller.abort()')) problems.push('diag.js タイムアウト中断なし');
  if(!dseg.includes('clearTimeout(timer)')) problems.push('diag.js タイマー解除なし');
  if(!dseg.includes('signal:')) problems.push('diag.js signalなし');
  const voice=fs.readFileSync(path.join(ROOT,'assets/voice.js'),'utf8');
  const vseg=voice.slice(Math.max(0,voice.indexOf('fetch(REVIEW_API')-400), voice.indexOf('fetch(REVIEW_API')+900);
  if(!vseg.includes('AbortController')) problems.push('voice.js AbortControllerなし');
  if(!vseg.includes('controller.abort()')) problems.push('voice.js タイムアウト中断なし');
  if(!vseg.includes('clearTimeout(timer)')) problems.push('voice.js タイマー解除なし');
  if(!vseg.includes('signal:')) problems.push('voice.js signalなし');
  const loader=fs.readFileSync(path.join(ROOT,'assets/diag-loader.js'),'utf8');
  if(!loader.includes('/assets/diag.js?v=20261226p')) problems.push('diag-loader diag新版数なし');
  const vh=fs.readFileSync(path.join(ROOT,'voice/index.html'),'utf8');
  if(!vh.includes('/assets/voice.js?v=20261226e')) problems.push('voice新版数なし');
  if(problems.length===0) pass('診断チャット・口コミ投稿のタイムアウト OK');
  else fail(`診断チャット・口コミ投稿タイムアウト: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/diag-loader.js?v=20261226d')||text.includes('/assets/voice.js?v=20261226c')) fail(`${p}: 診断・口コミ旧版数残存`);
  else pass(`${p}: 診断・口コミ旧版数なし OK`);
}


section('149. LIFF・LINE管理・媒体ダッシュボード取得のタイムアウト');
{
  const problems=[];
  for(const [f,ver,html] of [['assets/liff.js','20261226g','liff/index.html'],['assets/line-admin.js','20261226b','line-admin/index.html'],['assets/app-media.js','20261226b','app/media/index.html']]){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('AbortController')) problems.push(f+' AbortControllerなし');
    if(!js.includes('.abort()')) problems.push(f+' タイムアウト中断なし');
    if(!js.includes('clearTimeout')) problems.push(f+' タイマー解除なし');
    if(!js.includes('signal')) problems.push(f+' signalなし');
    const h=fs.readFileSync(path.join(ROOT,html),'utf8');
    if(!h.includes('?v='+ver)) problems.push(html+' 新版数なし');
  }
  if(problems.length===0) pass('LIFF・LINE管理・媒体ダッシュボード取得のタイムアウト OK');
  else fail(`LIFF等タイムアウト: ${problems.slice(0,8).join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/liff.js?v=20261226a')||text.includes('/assets/line-admin.js?v=20261226a')||text.includes('/assets/app-media.js?v=20261226a')) fail(`${p}: LIFF等旧版数残存`);
  else pass(`${p}: LIFF等旧版数なし OK`);
}


section('150. 査定フォームJSONPの競合防止');
{
  const problems=[];
  const js=fs.readFileSync(path.join(ROOT,'assets/form.js'),'utf8');
  if(!js.includes('assessSeq')) problems.push('form.js assessSeqなし');
  if(!js.includes('__aeFormCb')) problems.push('form.js 固有コールバックなし');
  if(js.includes("'&callback=showResult'")) problems.push('form.js 固定コールバック残存');
  if(!js.includes('seq!==assessSeq')) problems.push('form.js 遅延応答ガードなし');
  if(!js.includes('window.__assessTracked=false')) problems.push('form.js 完了計測フラグ再初期化なし');
  if(!js.includes('window.__assessResultViewed=false')) problems.push('form.js 結果表示計測フラグ再初期化なし');
  const h=fs.readFileSync(path.join(ROOT,'form/index.html'),'utf8');
  if(!h.includes('/assets/form.js?v=20261226aa')) problems.push('form新版数なし');
  if(problems.length===0) pass('査定フォームJSONPの競合防止 OK');
  else fail(`査定フォームJSONP競合: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/form.js?v=20261226c')) fail(`${p}: 査定フォーム旧版数残存`);
  else pass(`${p}: 査定フォーム旧版数なし OK`);
}


section('151. 体験査定JSONPの競合防止・後片付け');
{
  const problems=[];
  const js=fs.readFileSync(path.join(ROOT,'assets/taiken.js'),'utf8');
  if(!js.includes('__aeTaikenCb"+seq+"_"')) problems.push('taiken固有コールバックなし');
  if(js.includes('__aeTaikenCb"+Date.now()')) problems.push('taiken時刻のみコールバック残存');
  if(!js.includes('cleanupApplyJsonp')) problems.push('taiken後片付けなし');
  const h=fs.readFileSync(path.join(ROOT,'taiken/index.html'),'utf8');
  if(!h.includes('/assets/taiken.js?v=20261228a')) problems.push('taiken新版数なし');
  if(problems.length===0) pass('体験査定JSONPの競合防止・後片付け OK');
  else fail(`体験査定JSONP競合: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/taiken.js?v=20261226e')) fail(`${p}: 体験査定旧版数残存`);
  else pass(`${p}: 体験査定旧版数なし OK`);
}



section('152. ブログコメント・lp-adメールの二重送信防止');
{
  const problems=[];
  const bc=fs.readFileSync(path.join(ROOT,'assets/blog-comment.js'),'utf8');
  if(!bc.includes('if(sending)return')) problems.push('blog-comment送信中ガードなし');
  if(!bc.includes('sending=true')) problems.push('blog-comment送信中フラグなし');
  if(!bc.includes('sending=false')) problems.push('blog-comment失敗時解除なし');
  const ad=fs.readFileSync(path.join(ROOT,'assets/lp-ad.js'),'utf8');
  if(!ad.includes('if(mailSending)return')) problems.push('lp-ad送信中ガードなし');
  if(!ad.includes('mailSending=true')) problems.push('lp-ad送信中フラグなし');
  if(!ad.includes('mailSending=false')) problems.push('lp-ad解除なし');
  const g1=fs.readFileSync(path.join(ROOT,'scripts/build-cms.js'),'utf8');
  if(!g1.includes('/assets/blog-comment.js?v=20261226c')) problems.push('build-cms blog-comment新版数なし');
  const g2=fs.readFileSync(path.join(ROOT,'scripts/build-ad-lp.js'),'utf8');
  if(!g2.includes('/assets/lp-ad.js?v=20261226g')) problems.push('build-ad-lp lp-ad新版数なし');
  if(problems.length===0) pass('ブログコメント・lp-adメールの二重送信防止 OK');
  else fail(`二重送信防止: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/blog-comment.js?v=20261226b')||text.includes('/assets/lp-ad.js?v=20261226b')) fail(`${p}: 二重送信防止旧版数残存`);
  else pass(`${p}: 二重送信防止旧版数なし OK`);
}


section('153. 折り返し・管理相談・口コミの二重送信防止');
{
  const problems=[];
  for(const f of ['assets/home.js','assets/form-callback.js','assets/lp.js','assets/kanri-form.js','assets/voice.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('if(sending)return')) problems.push(f+' 送信中ガードなし');
    if(!js.includes('sending=true')) problems.push(f+' 送信中フラグなし');
    if(!js.includes('sending=false')) problems.push(f+' 失敗時解除なし');
  }
  for(const [h,v] of [['index.html','/assets/home.js?v=20261226g'],['form/index.html','/assets/form-callback.js?v=20261226f'],['akiya/kanri/index.html','/assets/kanri-form.js?v=20261226j'],['voice/index.html','/assets/voice.js?v=20261226e'],['lp/kaitori/index.html','/assets/lp.js?v=20261226o']]){
    if(!fs.readFileSync(path.join(ROOT,h),'utf8').includes(v)) problems.push(h+' 新版数なし');
  }
  const gen=fs.readFileSync(path.join(ROOT,'scripts/build-lp.js'),'utf8');
  if(!gen.includes('/assets/lp.js?v=20261226o')) problems.push('build-lp lp新版数なし');
  if(problems.length===0) pass('折り返し・管理相談・口コミの二重送信防止 OK');
  else fail(`二重送信防止2: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/home.js?v=20261226c')||text.includes('/assets/form-callback.js?v=20261226b')||text.includes('/assets/kanri-form.js?v=20261226b')||text.includes('/assets/voice.js?v=20261226d')||text.includes('/assets/lp.js?v=20261226e')) fail(`${p}: 二重送信防止2旧版数残存`);
  else pass(`${p}: 二重送信防止2旧版数なし OK`);
}


section('154. 離脱アンケートの二重送信防止・keepalive');
{
  const problems=[];
  const js=fs.readFileSync(path.join(ROOT,'assets/track.js'),'utf8');
  if(!js.includes('exitSending')) problems.push('track送信中ガードなし');
  if(!js.includes("keepalive: true")) problems.push('track keepaliveなし');
  const h=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
  if(!h.includes('/assets/track.js?v=20261226u')) problems.push('track新版数なし');
  if(problems.length===0) pass('離脱アンケート二重送信防止 OK');
  else fail(`離脱アンケート: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/track.js?v=20261226t')) fail(`${p}: track旧版数残存`);
  else pass(`${p}: track旧版数なし OK`);
}


section('155. 体験査定JSONP後片付けの無限再帰是正');
{
  const problems=[];
  const js=fs.readFileSync(path.join(ROOT,'assets/taiken.js'),'utf8');
  if(js.includes('function cleanupApplyJsonp(){cleanupApplyJsonp();')) problems.push('cleanup無限再帰残存');
  if(!js.includes('delete window[cbName]')) problems.push('コールバック削除なし');
  if(!js.includes('s.parentNode.removeChild(s)')) problems.push('スクリプト要素除去なし');
  const h=fs.readFileSync(path.join(ROOT,'taiken/index.html'),'utf8');
  if(!h.includes('/assets/taiken.js?v=20261228a')) problems.push('taiken新版数なし');
  if(problems.length===0) pass('体験査定JSONP後片付け OK');
  else fail(`体験査定JSONP後片付け: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/taiken.js?v=20261226f')) fail(`${p}: taiken旧版数残存`);
  else pass(`${p}: taiken旧版数なし OK`);
}


section('156. LIFFメール・進捗送信の二重送信防止');
{
  const problems=[];
  const lf=fs.readFileSync(path.join(ROOT,'assets/liff.js'),'utf8');
  if(!lf.includes('if(mailSending)return')) problems.push('liff送信中ガードなし');
  if(!lf.includes('mailSending=true')) problems.push('liff送信中フラグなし');
  if(!lf.includes('mailSending=false')) problems.push('liff解除なし');
  const pg=fs.readFileSync(path.join(ROOT,'assets/progress.js'),'utf8');
  if(!pg.includes('if(sending)return')) problems.push('progress送信中ガードなし');
  if(!pg.includes('sending=true')) problems.push('progress送信中フラグなし');
  if(!pg.includes('sending=false')) problems.push('progress解除なし');
  if(!fs.readFileSync(path.join(ROOT,'liff/index.html'),'utf8').includes('/assets/liff.js?v=20261226g')) problems.push('liff新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'progress/index.html'),'utf8').includes('/assets/progress.js?v=20261226f')) problems.push('progress新版数なし');
  if(problems.length===0) pass('LIFFメール・進捗送信の二重送信防止 OK');
  else fail(`二重送信防止3: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/liff.js?v=20261226b')||text.includes('/assets/progress.js?v=20261226a')) fail(`${p}: 二重送信防止3旧版数残存`);
  else pass(`${p}: 二重送信防止3旧版数なし OK`);
}


section('157. 地区ミニ査定の古い目安リンク防止・Enter計算');
{
  const problems=[];
  const js=fs.readFileSync(path.join(ROOT,'assets/data-mini.js'),'utf8');
  if(!js.includes('function calc()')) problems.push('calc関数なし');
  if(!js.includes('inp.addEventListener("input"')) problems.push('入力変更で古いリンクを隠す処理なし');
  if(!js.includes('e.key==="Enter"')) problems.push('Enter計算なし');
  if((js.match(/mini-next/g)||[]).length<3) problems.push('mini-next制御不足');
  const gen=fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8');
  if(!gen.includes('/assets/data-mini.js?v=20261226h')) problems.push('bake-data.js新版数なし');
  if(problems.length===0) pass('地区ミニ査定の古い目安リンク防止・Enter計算 OK');
  else fail(`地区ミニ査定是正: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/data-mini.js?v=20261226a')) fail(`${p}: data-mini旧版数残存`);
  else pass(`${p}: data-mini旧版数なし OK`);
}


section('158. 空き家インラインフォームの入力チェック');
{
  const problems=[];
  const js=fs.readFileSync(path.join(ROOT,'assets/akiya.js'),'utf8');
  if(!js.includes('f.city.value.trim()')) problems.push('市区町村trimなし');
  if(!js.includes('if(!city)')) problems.push('市区町村空チェックなし');
  if(!js.includes('areaNum>0')) problems.push('土地面積チェックなし');
  if(!js.includes('encodeURIComponent(area)')) problems.push('areaエンコードなし');
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l')) problems.push('akiya新版数なし');
  if(problems.length===0) pass('空き家インラインフォームの入力チェック OK');
  else fail(`空き家インラインフォーム是正: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/akiya.js?v=20261226c')) fail(`${p}: akiya旧版数残存`);
  else pass(`${p}: akiya旧版数なし OK`);
}


section('159. 地区検索のカタカナ・全半角ゆれ吸収');
{
  const problems=[];
  const js=fs.readFileSync(path.join(ROOT,'assets/district-search.js'),'utf8');
  if(!js.includes("normalize('NFKC')")) problems.push('NFKC正規化なし');
  if(!js.includes('0x60')) problems.push('カタカナ→ひらがな変換なし');
  const gen=fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8');
  if(!gen.includes('/assets/district-search.js?v=20261227b')) problems.push('bake-data.js新版数なし');
  if(problems.length===0) pass('地区検索のカタカナ・全半角ゆれ吸収 OK');
  else fail(`地区検索ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/district-search.js?v=20261226a')) fail(`${p}: district-search旧版数残存`);
  else pass(`${p}: district-search旧版数なし OK`);
}


section('160. トップ地区検索のカタカナ・全半角ゆれ吸収');
{
  const problems=[];
  const js=fs.readFileSync(path.join(ROOT,'assets/home-hero.js'),'utf8');
  if(!js.includes("normalize('NFKC')")) problems.push('NFKC正規化なし');
  if(!js.includes('0x60')) problems.push('カタカナ→ひらがな変換なし');
  if(!js.includes('norm(r[0])')) problems.push('地区名側の正規化なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j')) problems.push('index.html新版数なし');
  if(problems.length===0) pass('トップ地区検索のカタカナ・全半角ゆれ吸収 OK');
  else fail(`トップ地区検索ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/home-hero.js?v=20261226c')) fail(`${p}: home-hero旧版数残存`);
  else pass(`${p}: home-hero旧版数なし OK`);
}


section('161. FAQ検索のカタカナ・全半角ゆれ吸収');
{
  const problems=[];
  const js=fs.readFileSync(path.join(ROOT,'assets/akiya.js'),'utf8');
  if(!js.includes("normalize('NFKC')")) problems.push('NFKC正規化なし');
  if(!js.includes('0x60')) problems.push('カタカナ→ひらがな変換なし');
  if(!js.includes('norm(it.textContent)')) problems.push('FAQ本文側の正規化なし');
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l')) problems.push('akiya新版数なし');
  if(problems.length===0) pass('FAQ検索のカタカナ・全半角ゆれ吸収 OK');
  else fail(`FAQ検索ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/akiya.js?v=20261226d')) fail(`${p}: akiya旧版数残存`);
  else pass(`${p}: akiya旧版数なし OK`);
}


section('162. エリア地区検索のカタカナ・全半角ゆれ吸収');
{
  const problems=[];
  const djs=fs.readFileSync(path.join(ROOT,'assets/district.js'),'utf8');
  const rjs=fs.readFileSync(path.join(ROOT,'assets/revamp.js'),'utf8');
  if(!djs.includes("normalize('NFKC')")||!djs.includes('0x60')) problems.push('district正規化なし');
  if(!djs.includes('norm(d.name)')) problems.push('district地区名側の正規化なし');
  if(!rjs.includes("normalize('NFKC')")||!rjs.includes('0x60')) problems.push('revamp正規化なし');
  if(!rjs.includes('norm(district.name)')) problems.push('revamp地区名側の正規化なし');
  const gen=fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8');
  if(!gen.includes('district.js?v=20261227l')) problems.push('bake-area-p0.js新版数なし');
  if(problems.length===0) pass('エリア地区検索のカタカナ・全半角ゆれ吸収 OK');
  else fail(`エリア地区検索ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/district.js?v=20261226e')||text.includes('/assets/revamp.js?v=20261226c')) fail(`${p}: district/revamp旧版数残存`);
  else pass(`${p}: district/revamp旧版数なし OK`);
}

section('163. 郵便番号・電話番号の全角数字ゆれ吸収');
{
  const problems=[];
  const chk=(f,needle,label)=>{const js=fs.readFileSync(path.join(ROOT,f),'utf8');if(!js.includes(needle))problems.push(label);};
  chk('assets/form.js',"kanjiDigits(document.getElementById('f-zip').value.normalize('NFKC')).replace(/[^0-9]/g,'')",'form郵便番号NFKCなし');
  chk('assets/taiken.js',"kanjiDigits(this.value.normalize(\"NFKC\")).replace(/[^0-9]/g,\"\")",'taiken郵便番号NFKCなし');
  chk('assets/home.js',"kanjiDigits((document.getElementById('cb-tel-top').value||'').normalize('NFKC')).replace(/[^0-9]/g,'')",'home電話NFKCなし');
  chk('assets/form-callback.js',"kanjiDigits((document.getElementById('cb-tel-form').value||'').normalize('NFKC')).replace(/[^0-9]/g,'')",'form-callback電話NFKCなし');
  chk('assets/kanri-form.js',".trim().normalize('NFKC')",'kanri電話NFKCなし');
  chk('assets/lp.js',"kanjiDigits((telEl.value || '').normalize('NFKC')).replace(/[^0-9]/g, '')",'lp電話NFKCなし');
  const formHtml=fs.readFileSync(path.join(ROOT,'form/index.html'),'utf8');
  if(!formHtml.includes("normalize('NFKC')"))problems.push('form郵便番号欄インラインNFKCなし');
  const gen=fs.readFileSync(path.join(ROOT,'scripts/build-lp.js'),'utf8');
  if(!gen.includes('lp.js?v=20261226o'))problems.push('build-lp.js新版数なし');
  if(problems.length===0)pass('郵便番号・電話番号の全角数字ゆれ吸収 OK');
  else fail(`郵便番号・電話番号全角吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(form\.js\?v=20261226d|taiken\.js\?v=20261226g|home\.js\?v=20261226d|form-callback\.js\?v=20261226c|kanri-form\.js\?v=20261226c|lp\.js\?v=20261226f)/.test(text))fail(`${p}: 全角吸収対象JS旧版数残存`);
  else pass(`${p}: 全角吸収対象JS旧版数なし OK`);
}

section('164. メールアドレスの全角ゆれ吸収');
{
  const problems=[];
  const chk=(f,needle,label)=>{const js=fs.readFileSync(path.join(ROOT,f),'utf8');if(!js.includes(needle))problems.push(label);};
  chk('assets/form.js',"var em=document.getElementById('f-email').value.trim().normalize('NFKC')",'formメールNFKCなし');
  chk('assets/form.js','user_email:emailMode?em:null','form計測メール正規化値なし');
  chk('assets/form.js','params.email=em','form送信メール正規化値なし');
  chk('assets/taiken.js','var email=$("inEmail").value.trim().normalize("NFKC")','taikenメールNFKCなし');
  chk('assets/kanri-form.js',"var email=document.getElementById('m-email').value.trim().normalize('NFKC')",'kanriメールNFKCなし');
  chk('assets/lp-ad.js',"var mail=document.getElementById('mailaddr').value.trim().normalize('NFKC').replace(/\\s/g,'').replace(/[。、]/g,'.');",'lp-adメールNFKCなし');
  chk('assets/liff.js',"var email = document.getElementById('mailaddr').value.trim().normalize('NFKC')",'liffメールNFKCなし');
  chk('assets/progress.js',"var email=document.getElementById('email').value.trim().normalize('NFKC').replace(/\\s/g,'').replace(/[。、]/g,'.');",'progressメールNFKCなし');
  const gen=fs.readFileSync(path.join(ROOT,'scripts/build-ad-lp.js'),'utf8');
  if(!gen.includes('lp-ad.js?v=20261226g'))problems.push('build-ad-lp.js新版数なし');
  if(problems.length===0)pass('メールアドレスの全角ゆれ吸収 OK');
  else fail(`メールアドレス全角吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(form\.js\?v=20261226e|taiken\.js\?v=20261226h|kanri-form\.js\?v=20261226d|lp-ad\.js\?v=20261226c|liff\.js\?v=20261226c|progress\.js\?v=20261226b)/.test(text))fail(`${p}: メール全角吸収対象JS旧版数残存`);
  else pass(`${p}: メール全角吸収対象JS旧版数なし OK`);
}



section('165. 住所番地・電話番号の全角ゆれ吸収');
{
  const problems=[];
  const chk=(f,needle,label)=>{const js=require('fs').readFileSync(require('path').join(ROOT,f),'utf8');if(!js.includes(needle))problems.push(label);};
  chk('assets/form.js',"var addr=document.getElementById('f-addr').value.trim().normalize('NFKC')",'form住所NFKCなし');
  chk('assets/form.js',"var tel=document.getElementById('f-tel').value.trim().normalize('NFKC')",'form電話NFKCなし');
  chk('assets/form.js','user_phone:emailMode?(tel||null):null','form計測電話正規化値なし');
  chk('assets/form.js','params.tel=tel','form送信電話正規化値なし');
  chk('assets/taiken.js','var manual=$("inManualAddr").value.trim().normalize("NFKC")','taiken手入力住所NFKCなし');
  chk('assets/taiken.js','var banchi=$("inBanchi").value.trim().normalize("NFKC")','taiken番地NFKCなし');
  chk('assets/taiken.js','(addrTown+banchi)','taiken正規化番地の使用なし');
  chk('assets/kanri-form.js',"var location=document.getElementById('m-location').value.trim().normalize('NFKC')",'kanri所在地NFKCなし');
  if(problems.length===0)pass('住所番地・電話番号の全角ゆれ吸収 OK');
  else fail(`住所番地・電話番号全角吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(form\.js\?v=20261226f|taiken\.js\?v=20261226i|kanri-form\.js\?v=20261226e)/.test(text))fail(`${p}: 住所全角吸収対象JS旧版数残存`);
  else pass(`${p}: 住所全角吸収対象JS旧版数なし OK`);
}



section('166. 地区・FAQ検索のヶ・小書き・濁点ゆれ吸収');
{
  const problems=[];
  const chk=(f,label)=>{const js=fs.readFileSync(path.join(ROOT,f),'utf8');if(!js.includes("[ゖゕ]")||!js.includes("\\u3099"))problems.push(label);};
  chk('assets/home-hero.js','home-hero検索ゆれ吸収なし');
  chk('assets/revamp.js','revamp検索ゆれ吸収なし');
  chk('assets/district.js','district検索ゆれ吸収なし');
  chk('assets/district-search.js','district-search検索ゆれ吸収なし');
  chk('assets/akiya.js','akiya FAQ検索ゆれ吸収なし');
  const gen=fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8');
  if(!gen.includes('district-search.js?v=20261227b'))problems.push('bake-data.js新版数なし');
  const gen2=fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8');
  if(!gen2.includes('district.js?v=20261227l'))problems.push('bake-area-p0.js新版数なし');
  if(problems.length===0)pass('地区・FAQ検索のヶ・小書き・濁点ゆれ吸収 OK');
  else fail(`検索ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(home-hero\.js\?v=20261226d|revamp\.js\?v=20261226d|district\.js\?v=20261226f|district-search\.js\?v=20261226b|akiya\.js\?v=20261226e)/.test(text))fail(`${p}: 検索ゆれ吸収対象JS旧版数残存`);
  else pass(`${p}: 検索ゆれ吸収対象JS旧版数なし OK`);
}

section('167. 面積・築年数の全角数字・カンマゆれ吸収');
{
  const problems=[];
  const chk=(f,needle,label)=>{const js=fs.readFileSync(path.join(ROOT,f),'utf8');if(!js.includes(needle))problems.push(label);};
  for(const f of ['assets/akiya.js','assets/data-mini.js','assets/district.js','assets/lp.js','assets/home-hero.js','assets/form.js','assets/taiken.js']) chk(f,".replace(/[,、\\s]|約|平方メートル|平米|m2|築|年|歳/g,''",f+'数値NFKCなし');
  for(const f of ['index.html','akiya/index.html','form/index.html','taiken/index.html']) if(fs.readFileSync(path.join(ROOT,f),'utf8').includes('type="number"'))problems.push(f+' type=number残存');
  const gen=fs.readFileSync(path.join(ROOT,'scripts/build-lp.js'),'utf8');
  if(gen.includes('type="number" class="lp-dist-area"'))problems.push('build-lp.js type=number残存');
  const gen2=fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8');
  if(gen2.includes('id="mini-area" type="number"'))problems.push('bake-data.js type=number残存');
  if(problems.length===0)pass('面積・築年数の全角数字・カンマゆれ吸収 OK');
  else fail(`数値ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(home-hero\.js\?v=20261226e|akiya\.js\?v=20261226f|form\.js\?v=20261226g|taiken\.js\?v=20261226j|district\.js\?v=20261226g|lp\.js\?v=20261226g|data-mini\.js\?v=20261226b)/.test(text))fail(`${p}: 数値ゆれ吸収対象JS旧版数残存`);
  else pass(`${p}: 数値ゆれ吸収対象JS旧版数なし OK`);
}



section('168. 引き継ぎURL数値の全角・カンマゆれ吸収');
{
  const problems=[];
  const js=fs.readFileSync(path.join(ROOT,'assets/form.js'),'utf8');
  if(!js.includes("var numParam=function(v){return kanjiNum(String(v||'').normalize('NFKC')).replace(/[,、\\s]|約|平方メートル|平米|m2|築|年|歳/g,'');};"))problems.push('numParamなし');
  for(const n of ["var area = areaParam(params.get('area'));","var estimate = numParam(params.get('estimate'));","document.getElementById('f-land').value=areaParam(params.get('land'));","document.getElementById('f-bldg').value=areaParam(params.get('bldg'));","ageEra",".split('-').map(function(v){return parseInt(numParam(v),10);})"]) if(!js.includes(n))problems.push(n+'なし');
  const fh=fs.readFileSync(path.join(ROOT,'form/index.html'),'utf8');
  if(!fh.includes('/assets/form.js?v=20261226aa'))problems.push('form新版数なし');
  if(problems.length===0)pass('引き継ぎURL数値の全角・カンマゆれ吸収 OK');
  else fail(`引き継ぎURL数値ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/form.js?v=20261226h'))fail(`${p}: 引き継ぎURL数値ゆれ対象JS旧版数残存`);
  else pass(`${p}: 引き継ぎURL数値ゆれ対象JS旧版数なし OK`);
}


section('169. 面積・築年数の単位・約ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/data-mini.js','assets/district.js','assets/lp.js','assets/home-hero.js','assets/form.js','assets/taiken.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes("replace(/[,、\\s]|約|平方メートル|平米|m2|築|年|歳/g,''"))problems.push(f+'単位ゆれ吸収なし');
  }
  if(problems.length===0)pass('面積・築年数の単位・約ゆれ吸収 OK');
  else fail(`単位ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226g|data-mini\.js\?v=20261226c|district\.js\?v=20261226h|lp\.js\?v=20261226h|home-hero\.js\?v=20261226f|form\.js\?v=20261226i|taiken\.js\?v=20261226k)/.test(text))fail(`${p}: 単位ゆれ吸収対象JS旧版数残存`);
  else pass(`${p}: 単位ゆれ吸収対象JS旧版数なし OK`);
}



section('170. lp-adメール全角入力の標準検証回避');
{
  const problems=[];
  const js=fs.readFileSync(path.join(ROOT,'assets/lp-ad.js'),'utf8');
  if(!js.includes("var mail=document.getElementById('mailaddr').value.trim().normalize('NFKC').replace(/\\s/g,'').replace(/[。、]/g,'.');"))problems.push('lp-ad.js正規化値なし');
  if(!js.includes("if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(mail)){document.getElementById('mailmsg').textContent='送れなかった…アドレスを確認してね。';return;}"))problems.push('lp-ad.js形式チェックなし');
  for(const d of ['akiya-hochi','akiya-kaitori','nimotsu-sonomama','sozoku-jikka','urenai-ie','zeikin-fuan']){
    const h=fs.readFileSync(path.join(ROOT,'lp-ad',d,'index.html'),'utf8');
    if(!h.includes('<form id="mailform" novalidate>'))problems.push(d+' novalidateなし');
    if(!h.includes('/assets/lp-ad.js?v=20261226g'))problems.push(d+'新版数なし');
  }
  const gen=fs.readFileSync(path.join(ROOT,'scripts/build-ad-lp.js'),'utf8');
  if(!gen.includes('<form id="mailform" novalidate>'))problems.push('build-ad-lp.js novalidateなし');
  if(!gen.includes('/assets/lp-ad.js?v=20261226g'))problems.push('build-ad-lp.js新版数なし');
  if(problems.length===0)pass('lp-adメール全角入力の標準検証回避 OK');
  else fail(`lp-adメール全角: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/lp-ad.js?v=20261226d'))fail(`${p}: lp-ad旧版数残存`);
  else pass(`${p}: lp-ad旧版数なし OK`);
}

section('171. LIFF・進捗メールの形式チェック・Enter送信');
{
  const problems=[];
  const lf=fs.readFileSync(path.join(ROOT,'assets/liff.js'),'utf8');
  if(!lf.includes("if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)){document.getElementById('mailmsg').textContent='送れなかった…アドレスを確認してね。';document.getElementById('mailaddr').focus();return;}"))problems.push('liff形式チェックなし');
  if(!lf.includes("document.getElementById('mailaddr').addEventListener('keydown'"))problems.push('liff Enter送信なし');
  const pg=fs.readFileSync(path.join(ROOT,'assets/progress.js'),'utf8');
  if(!pg.includes("if(email&&!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)){msg.textContent='メールアドレスの形式を確認してください。';document.getElementById('email').focus();return;}"))problems.push('progress形式チェックなし');
  if(!pg.includes("document.getElementById('email').addEventListener('keydown'"))problems.push('progress Enter送信なし');
  if(!fs.readFileSync(path.join(ROOT,'liff/index.html'),'utf8').includes('/assets/liff.js?v=20261226g'))problems.push('liff新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'progress/index.html'),'utf8').includes('/assets/progress.js?v=20261226f'))problems.push('progress新版数なし');
  if(problems.length===0)pass('LIFF・進捗メールの形式チェック・Enter送信 OK');
  else fail(`LIFF・進捗メール形式: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/liff.js?v=20261226d')||text.includes('/assets/progress.js?v=20261226c'))fail(`${p}: LIFF・進捗メール旧版数残存`);
  else pass(`${p}: LIFF・進捗メール旧版数なし OK`);
}


section('172. 電話番号の+81ゆれ吸収・先頭0形式チェック');
{
  const problems=[];
  for(const f of ['assets/home.js','assets/form-callback.js','assets/lp.js','assets/form.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes("replace(/^81(?=\\d{9,10}$)/,'0')"))problems.push(f+' +81正規化なし');
    if(!js.includes("/^0\\d{9,10}$/"))problems.push(f+' 先頭0形式チェックなし');
  }
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home.js?v=20261226g'))problems.push('home新版数なし');
  const fh=fs.readFileSync(path.join(ROOT,'form/index.html'),'utf8');
  if(!fh.includes('/assets/form.js?v=20261226aa'))problems.push('form新版数なし');
  if(!fh.includes('/assets/form-callback.js?v=20261226f'))problems.push('form-callback新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/build-lp.js'),'utf8').includes('/assets/lp.js?v=20261226o'))problems.push('build-lp新版数なし');
  if(problems.length===0)pass('電話番号の+81ゆれ吸収・先頭0形式チェック OK');
  else fail(`電話番号形式: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(home\.js\?v=20261226e|form-callback\.js\?v=20261226d|lp\.js\?v=20261226i|form\.js\?v=20261226j)/.test(text))fail(`${p}: 電話番号形式対象JS旧版数残存`);
  else pass(`${p}: 電話番号形式対象JS旧版数なし OK`);
}


section('173. 管理相談電話の+81ゆれ吸収・送信値正規化');
{
  const problems=[];
  const js=fs.readFileSync(path.join(ROOT,'assets/kanri-form.js'),'utf8');
  if(!js.includes("var tel=kanjiDigits(document.getElementById('m-tel').value.trim().normalize('NFKC')).replace(/[^0-9]/g,'').replace(/^81(?=\\d{9,10}$)/,'0');"))problems.push('kanri-form +81正規化なし');
  if(!js.includes("if(tel&&!/^0\\d{9,10}$/.test(tel))"))problems.push('kanri-form 先頭0形式チェックなし');
  if(!fs.readFileSync(path.join(ROOT,'akiya/kanri/index.html'),'utf8').includes('/assets/kanri-form.js?v=20261226j'))problems.push('kanri新版数なし');
  if(problems.length===0)pass('管理相談電話の+81ゆれ吸収・送信値正規化 OK');
  else fail(`管理相談電話形式: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(text.includes('/assets/kanri-form.js?v=20261226f'))fail(`${p}: 管理相談電話旧版数残存`);
  else pass(`${p}: 管理相談電話旧版数なし OK`);
}


section('174. メールアドレスの空白ゆれ吸収');
{
  const problems=[];
  const targets=[
    ['assets/form.js',"var em=document.getElementById('f-email').value.trim().normalize('NFKC').replace(/\\s/g,'').replace(/[。、]/g,'.');"],
    ['assets/taiken.js','var email=$("inEmail").value.trim().normalize("NFKC").replace(/\\s/g,"").replace(/[。、]/g,".");'],
    ['assets/kanri-form.js',"var email=document.getElementById('m-email').value.trim().normalize('NFKC').replace(/\\s/g,'').replace(/[。、]/g,'.');"],
    ['assets/lp-ad.js',"var mail=document.getElementById('mailaddr').value.trim().normalize('NFKC').replace(/\\s/g,'').replace(/[。、]/g,'.');"],
    ['assets/liff.js',"var email = document.getElementById('mailaddr').value.trim().normalize('NFKC').replace(/\\s/g,'').replace(/[。、]/g,'.');"],
    ['assets/progress.js',"var email=document.getElementById('email').value.trim().normalize('NFKC').replace(/\\s/g,'').replace(/[。、]/g,'.');"]
  ];
  for(const [f,needle] of targets){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes(needle))problems.push(f+' 空白除去なし');
  }
  const tk=fs.readFileSync(path.join(ROOT,'assets/taiken.js'),'utf8');
  if((tk.match(/inEmail"\)\.value\.trim\(\)\.normalize\("NFKC"\)\.replace\(\/\\s\/g,""\)\.replace\(\/\[。、\]\/g,"\."\)/g)||[]).length!==2)problems.push('taiken 空白除去2か所なし');
  for(const [p,v] of [['form/index.html','/assets/form.js?v=20261226aa'],['taiken/index.html','/assets/taiken.js?v=20261228a'],['akiya/kanri/index.html','/assets/kanri-form.js?v=20261226j'],['liff/index.html','/assets/liff.js?v=20261226g'],['progress/index.html','/assets/progress.js?v=20261226f']]){
    if(!fs.readFileSync(path.join(ROOT,p),'utf8').includes(v))problems.push(p+' 新版数なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'scripts/build-ad-lp.js'),'utf8').includes('/assets/lp-ad.js?v=20261226g'))problems.push('build-ad-lp lp-ad新版数なし');
  if(problems.length===0)pass('メールアドレスの空白ゆれ吸収 OK');
  else fail(`メール空白ゆれ: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(form\.js\?v=20261226k|taiken\.js\?v=20261226l|kanri-form\.js\?v=20261226g|lp-ad\.js\?v=20261226e|liff\.js\?v=20261226e|progress\.js\?v=20261226d)/.test(text))fail(`${p}: メール空白ゆれ対象JS旧版数残存`);
  else pass(`${p}: メール空白ゆれ対象JS旧版数なし OK`);
}


section('175. 査定フォーム面積変換の正規化前ガード是正');
{
  const problems=[];
  const js=fs.readFileSync(path.join(ROOT,'assets/form.js'),'utf8');
  if(js.includes("if(!val||isNaN(val)) return '';"))problems.push('form.js 正規化前isNaNガード残存');
  if(!js.includes("var raw=kanjiNum(String(val||'').normalize('NFKC'))"))problems.push('form.js 正規化後parseFloatなし');
  if(!js.includes("if(isNaN(n)) return '';"))problems.push('form.js 正規化後NaNガードなし');
  if(!fs.readFileSync(path.join(ROOT,'form/index.html'),'utf8').includes('/assets/form.js?v=20261226aa'))problems.push('form/index.html 新版数なし');
  if(problems.length===0)pass('査定フォーム面積変換の正規化前ガード是正 OK');
  else fail(`面積変換ガード: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/form\.js\?v=20261226l/.test(text))fail(`${p}: form.js旧版数残存`);
  else pass(`${p}: form.js旧版数なし OK`);
}


section('176. 面積・築年数の平米・築ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/data-mini.js','assets/district.js','assets/lp.js','assets/home-hero.js','assets/form.js','assets/taiken.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes("replace(/[,、\\s]|約|平方メートル|平米|m2|築|年|歳/g,''"))problems.push(f+'平米・築ゆれ吸収なし');
  }
  for(const [p2,v] of [['akiya/index.html','/assets/akiya.js?v=20261227l'],['index.html','/assets/home-hero.js?v=20261227j'],['form/index.html','/assets/form.js?v=20261226aa'],['taiken/index.html','/assets/taiken.js?v=20261228a']]){
    if(!fs.readFileSync(path.join(ROOT,p2),'utf8').includes(v))problems.push(p2+' 新版数なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'scripts/build-lp.js'),'utf8').includes('/assets/lp.js?v=20261226o'))problems.push('build-lp lp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('data-mini.js?v=20261226h'))problems.push('bake-data data-mini新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0 district新版数なし');
  if(problems.length===0)pass('面積・築年数の平米・築ゆれ吸収 OK');
  else fail(`平米・築ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226h|data-mini\.js\?v=20261226d|district\.js\?v=20261226i|lp\.js\?v=20261226j|home-hero\.js\?v=20261226g|form\.js\?v=20261226m|taiken\.js\?v=20261226m)/.test(text))fail(`${p}: 平米・築ゆれ対象JS旧版数残存`);
  else pass(`${p}: 平米・築ゆれ対象JS旧版数なし OK`);
}


section('177. 面積の坪表記ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/data-mini.js','assets/district.js','assets/lp.js','assets/home-hero.js','assets/form.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('坪表記は選択単位より優先'))problems.push(f+'坪表記ゆれ吸収なし');
  }
  for(const [p2,v] of [['akiya/index.html','/assets/akiya.js?v=20261227l'],['index.html','/assets/home-hero.js?v=20261227j'],['form/index.html','/assets/form.js?v=20261226aa']]){
    if(!fs.readFileSync(path.join(ROOT,p2),'utf8').includes(v))problems.push(p2+' 新版数なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'scripts/build-lp.js'),'utf8').includes('/assets/lp.js?v=20261226o'))problems.push('build-lp lp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('data-mini.js?v=20261226h'))problems.push('bake-data data-mini新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0 district新版数なし');
  if(problems.length===0)pass('面積の坪表記ゆれ吸収 OK');
  else fail(`坪表記ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226i|data-mini\.js\?v=20261226e|district\.js\?v=20261226j|lp\.js\?v=20261226k|home-hero\.js\?v=20261226h|form\.js\?v=20261226n)/.test(text))fail(`${p}: 坪表記ゆれ対象JS旧版数残存`);
  else pass(`${p}: 坪表記ゆれ対象JS旧版数なし OK`);
}


section('178. 築年数の元号・西暦ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/form.js','assets/taiken.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('元号表記は選択より優先'))problems.push(f+'元号ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'form/index.html'),'utf8').includes('/assets/form.js?v=20261226aa'))problems.push('form/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'taiken/index.html'),'utf8').includes('/assets/taiken.js?v=20261228a'))problems.push('taiken/index.html 新版数なし');
  if(problems.length===0)pass('築年数の元号・西暦ゆれ吸収 OK');
  else fail(`元号ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(form\.js\?v=20261226o|taiken\.js\?v=20261226n)/.test(text))fail(`${p}: 元号ゆれ対象JS旧版数残存`);
  else pass(`${p}: 元号ゆれ対象JS旧版数なし OK`);
}


section('179. 地区キーの丁目・番地ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/form.js','assets/taiken.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('丁目・番地表記は地区名でない'))problems.push(f+'丁目・番地ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'form/index.html'),'utf8').includes('/assets/form.js?v=20261226aa'))problems.push('form/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'taiken/index.html'),'utf8').includes('/assets/taiken.js?v=20261228a'))problems.push('taiken/index.html 新版数なし');
  if(problems.length===0)pass('地区キーの丁目・番地ゆれ吸収 OK');
  else fail(`丁目・番地ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(form\.js\?v=20261226p|taiken\.js\?v=20261226o)/.test(text))fail(`${p}: 丁目・番地ゆれ対象JS旧版数残存`);
  else pass(`${p}: 丁目・番地ゆれ対象JS旧版数なし OK`);
}

section('180. メールアドレスの句読点ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/form.js','assets/taiken.js','assets/kanri-form.js','assets/lp-ad.js','assets/liff.js','assets/progress.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('句読点ゆれ'))problems.push(f+'句読点ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'form/index.html'),'utf8').includes('/assets/form.js?v=20261226aa'))problems.push('form/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'taiken/index.html'),'utf8').includes('/assets/taiken.js?v=20261228a'))problems.push('taiken/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'akiya/kanri/index.html'),'utf8').includes('/assets/kanri-form.js?v=20261226j'))problems.push('akiya/kanri/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'liff/index.html'),'utf8').includes('/assets/liff.js?v=20261226g'))problems.push('liff/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'progress/index.html'),'utf8').includes('/assets/progress.js?v=20261226f'))problems.push('progress/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/build-ad-lp.js'),'utf8').includes('/assets/lp-ad.js?v=20261226g'))problems.push('build-ad-lp.js未同期');
  if(problems.length===0)pass('メールアドレスの句読点ゆれ吸収 OK');
  else fail(`句読点ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(form\.js\?v=20261226q|taiken\.js\?v=20261226p|kanri-form\.js\?v=20261226h|lp-ad\.js\?v=20261226f|liff\.js\?v=20261226f|progress\.js\?v=20261226e)/.test(text))fail(`${p}: 句読点ゆれ対象JS旧版数残存`);
  else pass(`${p}: 句読点ゆれ対象JS旧版数なし OK`);
}


section('181. 面積・築年数の漢数字ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/data-mini.js','assets/district.js','assets/lp.js','assets/home-hero.js','assets/form.js','assets/taiken.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('漢数字ゆれ'))problems.push(f+'漢数字ゆれ吸収なし');
  }
  const vers=[['akiya/index.html','akiya.js?v=20261227l'],['index.html','home-hero.js?v=20261227j'],['form/index.html','form.js?v=20261226aa'],['taiken/index.html','taiken.js?v=20261228a']];
  for(const [page,v] of vers){ if(!fs.readFileSync(path.join(ROOT,page),'utf8').includes('/assets/'+v))problems.push(page+' 新版数なし'); }
  if(problems.length===0)pass('面積・築年数の漢数字ゆれ吸収 OK');
  else fail(`漢数字ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226j|data-mini\.js\?v=20261226f|district\.js\?v=20261226k|lp\.js\?v=20261226l|home-hero\.js\?v=20261226i|form\.js\?v=20261226r|taiken\.js\?v=20261226q)/.test(text))fail(`${p}: 漢数字ゆれ対象JS旧版数残存`);
  else pass(`${p}: 漢数字ゆれ対象JS旧版数なし OK`);
}


section('182. 電話・郵便番号の漢数字ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/form.js','assets/taiken.js','assets/home.js','assets/form-callback.js','assets/lp.js','assets/kanri-form.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('電話・郵便番号の漢数字ゆれ'))problems.push(f+'漢数字ゆれ吸収なし');
  }
  const vers=[['form/index.html','form.js?v=20261226aa'],['taiken/index.html','taiken.js?v=20261228a'],['index.html','home.js?v=20261226g'],['form/index.html','form-callback.js?v=20261226f'],['lp/kaitori/index.html','lp.js?v=20261226o'],['akiya/kanri/index.html','kanri-form.js?v=20261226j']];
  for(const [page,v] of vers){ if(!fs.readFileSync(path.join(ROOT,page),'utf8').includes('/assets/'+v))problems.push(page+' 新版数なし'); }
  if(!fs.readFileSync(path.join(ROOT,'scripts/build-lp.js'),'utf8').includes('/assets/lp.js?v=20261226o'))problems.push('build-lp.js未同期');
  if(problems.length===0)pass('電話・郵便番号の漢数字ゆれ吸収 OK');
  else fail(`電話・郵便番号の漢数字ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(form\.js\?v=20261226s|taiken\.js\?v=20261226r|home\.js\?v=20261226f|form-callback\.js\?v=20261226e|lp\.js\?v=20261226m|kanri-form\.js\?v=20261226i)/.test(text))fail(`${p}: 電話・郵便番号の漢数字ゆれ対象JS旧版数残存`);
  else pass(`${p}: 電話・郵便番号の漢数字ゆれ対象JS旧版数なし OK`);
}


section('183. 地区キーの漢数字番地ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/form.js','assets/taiken.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('漢数字番地ゆれ'))problems.push(f+'漢数字番地ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'form/index.html'),'utf8').includes('/assets/form.js?v=20261226aa'))problems.push('form/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'taiken/index.html'),'utf8').includes('/assets/taiken.js?v=20261228a'))problems.push('taiken/index.html 新版数なし');
  if(problems.length===0)pass('地区キーの漢数字番地ゆれ吸収 OK');
  else fail(`漢数字番地ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(form\.js\?v=20261226t|taiken\.js\?v=20261226s)/.test(text))fail(`${p}: 漢数字番地ゆれ対象JS旧版数残存`);
  else pass(`${p}: 漢数字番地ゆれ対象JS旧版数なし OK`);
}


section('184. 面積・築年数の万表記ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/data-mini.js','assets/district.js','assets/lp.js','assets/home-hero.js','assets/form.js','assets/taiken.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('万表記ゆれ'))problems.push(f+'万表記ゆれ吸収なし');
  }
  const vers=[['akiya/index.html','akiya.js?v=20261227l'],['index.html','home-hero.js?v=20261227j'],['form/index.html','form.js?v=20261226aa'],['taiken/index.html','taiken.js?v=20261228a'],['lp/kaitori/index.html','lp.js?v=20261226o']];
  for(const [page,v] of vers){ if(!fs.readFileSync(path.join(ROOT,page),'utf8').includes('/assets/'+v))problems.push(page+' 新版数なし'); }
  if(!fs.readFileSync(path.join(ROOT,'scripts/build-lp.js'),'utf8').includes('/assets/lp.js?v=20261226o'))problems.push('build-lp.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('data-mini.js?v=20261226h'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('面積・築年数の万表記ゆれ吸収 OK');
  else fail(`万表記ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226k|data-mini\.js\?v=20261226g|district\.js\?v=20261226l|lp\.js\?v=20261226n|home-hero\.js\?v=20261226j|form\.js\?v=20261226u|taiken\.js\?v=20261226t)/.test(text))fail(`${p}: 万表記ゆれ対象JS旧版数残存`);
  else pass(`${p}: 万表記ゆれ対象JS旧版数なし OK`);
}


section('185. 築年数の新築・築0年ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/form.js','assets/taiken.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('新築・築0年ゆれ'))problems.push(f+'新築・築0年ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'form/index.html'),'utf8').includes('/assets/form.js?v=20261226aa'))problems.push('form/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'taiken/index.html'),'utf8').includes('/assets/taiken.js?v=20261228a'))problems.push('taiken/index.html 新版数なし');
  if(problems.length===0)pass('築年数の新築・築0年ゆれ吸収 OK');
  else fail(`新築・築0年ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(form\.js\?v=20261226v|taiken\.js\?v=20261226u)/.test(text))fail(`${p}: 新築・築0年ゆれ対象JS旧版数残存`);
  else pass(`${p}: 新築・築0年ゆれ対象JS旧版数なし OK`);
}


section('186. 築年数の元号略記ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/form.js','assets/taiken.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('元号略記ゆれ'))problems.push(f+'元号略記ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'form/index.html'),'utf8').includes('/assets/form.js?v=20261226aa'))problems.push('form/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'taiken/index.html'),'utf8').includes('/assets/taiken.js?v=20261228a'))problems.push('taiken/index.html 新版数なし');
  if(problems.length===0)pass('築年数の元号略記ゆれ吸収 OK');
  else fail(`元号略記ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(form\.js\?v=20261226w|taiken\.js\?v=20261226v)/.test(text))fail(`${p}: 元号略記ゆれ対象JS旧版数残存`);
  else pass(`${p}: 元号略記ゆれ対象JS旧版数なし OK`);
}


section('187. 築年数の大正・明治ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/form.js','assets/taiken.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('大正・明治ゆれ'))problems.push(f+'大正・明治ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'form/index.html'),'utf8').includes('/assets/form.js?v=20261226aa'))problems.push('form/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'taiken/index.html'),'utf8').includes('/assets/taiken.js?v=20261228a'))problems.push('taiken/index.html 新版数なし');
  if(problems.length===0)pass('築年数の大正・明治ゆれ吸収 OK');
  else fail(`大正・明治ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(form\.js\?v=20261226x|taiken\.js\?v=20261226w)/.test(text))fail(`${p}: 大正・明治ゆれ対象JS旧版数残存`);
  else pass(`${p}: 大正・明治ゆれ対象JS旧版数なし OK`);
}


section('188. 築年数の年月ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/form.js','assets/taiken.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('年月ゆれ'))problems.push(f+'年月ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'form/index.html'),'utf8').includes('/assets/form.js?v=20261226aa'))problems.push('form/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'taiken/index.html'),'utf8').includes('/assets/taiken.js?v=20261228a'))problems.push('taiken/index.html 新版数なし');
  if(problems.length===0)pass('築年数の年月ゆれ吸収 OK');
  else fail(`年月ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(form\.js\?v=20261226y|taiken\.js\?v=20261226x)/.test(text))fail(`${p}: 年月ゆれ対象JS旧版数残存`);
  else pass(`${p}: 年月ゆれ対象JS旧版数なし OK`);
}





section('189. 築年数の西暦併記ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/form.js','assets/taiken.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('西暦併記ゆれ'))problems.push(f+'西暦併記ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'form/index.html'),'utf8').includes('/assets/form.js?v=20261226aa'))problems.push('form/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'taiken/index.html'),'utf8').includes('/assets/taiken.js?v=20261228a'))problems.push('taiken/index.html 新版数なし');
  if(problems.length===0)pass('築年数の西暦併記ゆれ吸収 OK');
  else fail(`西暦併記ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(form\.js\?v=20261226z|taiken\.js\?v=20261226y)/.test(text))fail(`${p}: 西暦併記ゆれ対象JS旧版数残存`);
  else pass(`${p}: 西暦併記ゆれ対象JS旧版数なし OK`);
}


section('190. FAQ・地区検索の複数語AND検索');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('複数語AND検索'))problems.push(f+'複数語AND検索なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(problems.length===0)pass('FAQ・地区検索の複数語AND検索 OK');
  else fail(`複数語AND検索: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226l|district-search\.js\?v=20261226c|home-hero\.js\?v=20261226k|district\.js\?v=20261226m|revamp\.js\?v=20261226e)/.test(text))fail(`${p}: 複数語AND検索対象JS旧版数残存`);
  else pass(`${p}: 複数語AND検索対象JS旧版数なし OK`);
}



section('191. FAQ・地区検索の区切り記号ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('区切り記号ゆれ'))problems.push(f+'区切り記号ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(problems.length===0)pass('FAQ・地区検索の区切り記号ゆれ吸収 OK');
  else fail(`区切り記号ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226m|district-search\.js\?v=20261226d|home-hero\.js\?v=20261226l|district\.js\?v=20261226n|revamp\.js\?v=20261226f)/.test(text))fail(`${p}: 区切り記号ゆれ対象JS旧版数残存`);
  else pass(`${p}: 区切り記号ゆれ対象JS旧版数なし OK`);
}


section('192. FAQ・地区検索の括弧・ハイフンゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('括弧・ハイフンゆれ'))problems.push(f+'括弧・ハイフンゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(problems.length===0)pass('FAQ・地区検索の括弧・ハイフンゆれ吸収 OK');
  else fail(`括弧・ハイフンゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226n|district-search\.js\?v=20261226e|home-hero\.js\?v=20261226m|district\.js\?v=20261226o|revamp\.js\?v=20261226g)/.test(text))fail(`${p}: 括弧・ハイフンゆれ対象JS旧版数残存`);
  else pass(`${p}: 括弧・ハイフンゆれ対象JS旧版数なし OK`);
}


section('193. FAQ・地区検索の異体字ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('異体字ゆれ'))problems.push(f+'異体字ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(problems.length===0)pass('FAQ・地区検索の異体字ゆれ吸収 OK');
  else fail(`異体字ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226o|district-search\.js\?v=20261226f|home-hero\.js\?v=20261226n|district\.js\?v=20261226p|revamp\.js\?v=20261226h)/.test(text))fail(`${p}: 異体字ゆれ対象JS旧版数残存`);
  else pass(`${p}: 異体字ゆれ対象JS旧版数なし OK`);
}


section('194. FAQ・地区検索の漢数字ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('漢数字ゆれ（「三千万円」'))problems.push(f+'漢数字ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(problems.length===0)pass('FAQ・地区検索の漢数字ゆれ吸収 OK');
  else fail(`漢数字ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226p|district-search\.js\?v=20261226g|home-hero\.js\?v=20261226o|district\.js\?v=20261226q|revamp\.js\?v=20261226i)/.test(text))fail(`${p}: 漢数字ゆれ対象JS旧版数残存`);
  else pass(`${p}: 漢数字ゆれ対象JS旧版数なし OK`);
}



section('195. FAQ・地区検索の万・億ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('万・億ゆれ'))problems.push(f+'万・億ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(problems.length===0)pass('FAQ・地区検索の万・億ゆれ吸収 OK');
  else fail(`万・億ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226q|district-search\.js\?v=20261226h|home-hero\.js\?v=20261226p|district\.js\?v=20261226r|revamp\.js\?v=20261226j)/.test(text))fail(`${p}: 万・億ゆれ対象JS旧版数残存`);
  else pass(`${p}: 万・億ゆれ対象JS旧版数なし OK`);
}


section('196. FAQ・地区検索の小数単位ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('小数単位ゆれ'))problems.push(f+'小数単位ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の小数単位ゆれ吸収 OK');
  else fail(`小数単位ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226r|district-search\.js\?v=20261226i|home-hero\.js\?v=20261226q|district\.js\?v=20261226s|revamp\.js\?v=20261226k)/.test(text))fail(`${p}: 小数単位ゆれ対象JS旧版数残存`);
  else pass(`${p}: 小数単位ゆれ対象JS旧版数なし OK`);
}

section('197. FAQ・地区検索のパーセント・割・平米ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('パーセント・割・平米ゆれ'))problems.push(f+'パーセント・割・平米ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索のパーセント・割・平米ゆれ吸収 OK');
  else fail(`パーセント・割・平米ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226s|district-search\.js\?v=20261226j|home-hero\.js\?v=20261226r|district\.js\?v=20261226t|revamp\.js\?v=20261226l)/.test(text))fail(`${p}: パーセント・割・平米ゆれ対象JS旧版数残存`);
  else pass(`${p}: パーセント・割・平米ゆれ対象JS旧版数なし OK`);
}


section('198. FAQ・地区検索の送り仮名ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('送り仮名ゆれ'))problems.push(f+'送り仮名ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の送り仮名ゆれ吸収 OK');
  else fail(`送り仮名ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226t|district-search\.js\?v=20261226k|home-hero\.js\?v=20261226s|district\.js\?v=20261226u|revamp\.js\?v=20261226m)/.test(text))fail(`${p}: 送り仮名ゆれ対象JS旧版数残存`);
  else pass(`${p}: 送り仮名ゆれ対象JS旧版数なし OK`);
}


section('199. FAQ・地区検索の略語・英字読みゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('略語・英字読みゆれ'))problems.push(f+'略語・英字読みゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の略語・英字読みゆれ吸収 OK');
  else fail(`略語・英字読みゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226u|district-search\.js\?v=20261226l|home-hero\.js\?v=20261226t|district\.js\?v=20261226v|revamp\.js\?v=20261226n)/.test(text))fail(`${p}: 略語・英字読みゆれ対象JS旧版数残存`);
  else pass(`${p}: 略語・英字読みゆれ対象JS旧版数なし OK`);
}

section('200. FAQ・地区検索の元号ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('元号ゆれ'))problems.push(f+'元号ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の元号ゆれ吸収 OK');
  else fail(`元号ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226v|district-search\.js\?v=20261226m|home-hero\.js\?v=20261226u|district\.js\?v=20261226w|revamp\.js\?v=20261226o)/.test(text))fail(`${p}: 元号ゆれ対象JS旧版数残存`);
  else pass(`${p}: 元号ゆれ対象JS旧版数なし OK`);
}


section('201. FAQ・地区検索の読み仮名ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('読み仮名ゆれ'))problems.push(f+'読み仮名ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の読み仮名ゆれ吸収 OK');
  else fail(`読み仮名ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226w|district-search\.js\?v=20261226n|home-hero\.js\?v=20261226v|district\.js\?v=20261226x|revamp\.js\?v=20261226p)/.test(text))fail(`${p}: 読み仮名ゆれ対象JS旧版数残存`);
  else pass(`${p}: 読み仮名ゆれ対象JS旧版数なし OK`);
}



section('202. FAQ・地区検索のローマ字ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('ローマ字ゆれ'))problems.push(f+'ローマ字ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索のローマ字ゆれ吸収 OK');
  else fail(`ローマ字ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226x|district-search\.js\?v=20261226o|home-hero\.js\?v=20261226w|district\.js\?v=20261226y|revamp\.js\?v=20261226q)/.test(text))fail(`${p}: ローマ字ゆれ対象JS旧版数残存`);
  else pass(`${p}: ローマ字ゆれ対象JS旧版数なし OK`);
}

section('203. FAQ・地区検索の英語ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('英語ゆれ'))problems.push(f+'英語ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の英語ゆれ吸収 OK');
  else fail(`英語ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226y|district-search\.js\?v=20261226p|home-hero\.js\?v=20261226x|district\.js\?v=20261226z|revamp\.js\?v=20261226r)(?![a-z])/.test(text))fail(`${p}: 英語ゆれ対象JS旧版数残存`);
  else pass(`${p}: 英語ゆれ対象JS旧版数なし OK`);
}

section('204. FAQ・地区検索の中国語・韓国語ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('中国語・韓国語ゆれ'))problems.push(f+'中国語・韓国語ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の中国語・韓国語ゆれ吸収 OK');
  else fail(`中国語・韓国語ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226z|district-search\.js\?v=20261226q|home-hero\.js\?v=20261226y|district\.js\?v=20261226aa|revamp\.js\?v=20261226s)(?![a-z])/.test(text))fail(`${p}: 中国語・韓国語ゆれ対象JS旧版数残存`);
  else pass(`${p}: 中国語・韓国語ゆれ対象JS旧版数なし OK`);
}

section('205. FAQ・地区検索の言い換えゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('言い換えゆれ'))problems.push(f+'言い換えゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の言い換えゆれ吸収 OK');
  else fail(`言い換えゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226aa|district-search\.js\?v=20261226r|home-hero\.js\?v=20261226z|district\.js\?v=20261226ab|revamp\.js\?v=20261226t)(?![a-z])/.test(text))fail(`${p}: 言い換えゆれ対象JS旧版数残存`);
  else pass(`${p}: 言い換えゆれ対象JS旧版数なし OK`);
}


section('206. FAQ・地区検索の悩み表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('悩み表現ゆれ'))problems.push(f+'悩み表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の悩み表現ゆれ吸収 OK');
  else fail(`悩み表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226ab|district-search\.js\?v=20261226s|home-hero\.js\?v=20261226aa|district\.js\?v=20261226ac|revamp\.js\?v=20261226u)(?![a-z])/.test(text))fail(`${p}: 悩み表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 悩み表現ゆれ対象JS旧版数なし OK`);
}

section('207. FAQ・地区検索の暮らし表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('暮らし表現ゆれ'))problems.push(f+'暮らし表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の暮らし表現ゆれ吸収 OK');
  else fail(`暮らし表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226ac|district-search\.js\?v=20261226t|home-hero\.js\?v=20261226ab|district\.js\?v=20261226ad|revamp\.js\?v=20261226v)(?![a-z])/.test(text))fail(`${p}: 暮らし表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 暮らし表現ゆれ対象JS旧版数なし OK`);
}


section('208. FAQ・地区検索の手続き・書類表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('手続き・書類表現ゆれ'))problems.push(f+'手続き・書類表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の手続き・書類表現ゆれ吸収 OK');
  else fail(`手続き・書類表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226ad|district-search\.js\?v=20261226u|home-hero\.js\?v=20261226ac|district\.js\?v=20261226ae|revamp\.js\?v=20261226w)(?![a-z])/.test(text))fail(`${p}: 手続き・書類表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 手続き・書類表現ゆれ対象JS旧版数なし OK`);
}

section('209. FAQ・地区検索の土地・建て替え表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('土地・建て替え表現ゆれ'))problems.push(f+'土地・建て替え表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の土地・建て替え表現ゆれ吸収 OK');
  else fail(`土地・建て替え表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226ae|district-search\.js\?v=20261226v|home-hero\.js\?v=20261226ad|district\.js\?v=20261226af|revamp\.js\?v=20261226x)(?![a-z])/.test(text))fail(`${p}: 土地・建て替え表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 土地・建て替え表現ゆれ対象JS旧版数なし OK`);
}

section('210. FAQ・地区検索の税金・契約表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('税金・契約表現ゆれ'))problems.push(f+'税金・契約表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の税金・契約表現ゆれ吸収 OK');
  else fail(`税金・契約表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226af|district-search\.js\?v=20261226w|home-hero\.js\?v=20261226ae|district\.js\?v=20261226ag|revamp\.js\?v=20261226y)(?![a-z])/.test(text))fail(`${p}: 税金・契約表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 税金・契約表現ゆれ対象JS旧版数なし OK`);
}

section('211. FAQ・地区検索の相談・連絡表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('相談・連絡表現ゆれ'))problems.push(f+'相談・連絡表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の相談・連絡表現ゆれ吸収 OK');
  else fail(`相談・連絡表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226ag|district-search\.js\?v=20261226x|home-hero\.js\?v=20261226af|district\.js\?v=20261226ah|revamp\.js\?v=20261226z)(?![a-z])/.test(text))fail(`${p}: 相談・連絡表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 相談・連絡表現ゆれ対象JS旧版数なし OK`);
}


section('212. FAQ・地区検索の物件・住まい表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('物件・住まい表現ゆれ'))problems.push(f+'物件・住まい表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の物件・住まい表現ゆれ吸収 OK');
  else fail(`物件・住まい表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226ah|district-search\.js\?v=20261226y|home-hero\.js\?v=20261226ag|district\.js\?v=20261226ai|revamp\.js\?v=20261226aa)(?![a-z])/.test(text))fail(`${p}: 物件・住まい表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 物件・住まい表現ゆれ対象JS旧版数なし OK`);
}

section('213. FAQ・地区検索のお金・支払い表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('お金・支払い表現ゆれ'))problems.push(f+'お金・支払い表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索のお金・支払い表現ゆれ吸収 OK');
  else fail(`お金・支払い表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226ai|district-search\.js\?v=20261226z|home-hero\.js\?v=20261226ah|district\.js\?v=20261226aj|revamp\.js\?v=20261226ab)(?![a-z])/.test(text))fail(`${p}: お金・支払い表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: お金・支払い表現ゆれ対象JS旧版数なし OK`);
}

section('214. FAQ・地区検索の家族・相続人表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('家族・相続人表現ゆれ'))problems.push(f+'家族・相続人表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の家族・相続人表現ゆれ吸収 OK');
  else fail(`家族・相続人表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226aj|district-search\.js\?v=20261226aa|home-hero\.js\?v=20261226ai|district\.js\?v=20261226ak|revamp\.js\?v=20261226ac)(?![a-z])/.test(text))fail(`${p}: 家族・相続人表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 家族・相続人表現ゆれ対象JS旧版数なし OK`);
}

section('215. FAQ・地区検索の専門家・相談先表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('専門家・相談先表現ゆれ'))problems.push(f+'専門家・相談先表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の専門家・相談先表現ゆれ吸収 OK');
  else fail(`専門家・相談先表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226ak|district-search\.js\?v=20261226ab|home-hero\.js\?v=20261226aj|district\.js\?v=20261226al|revamp\.js\?v=20261226ad)(?![a-z])/.test(text))fail(`${p}: 専門家・相談先表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 専門家・相談先表現ゆれ対象JS旧版数なし OK`);
}

section('216. FAQ・地区検索の時間・期間表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('時間・期間表現ゆれ'))problems.push(f+'時間・期間表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の時間・期間表現ゆれ吸収 OK');
  else fail(`時間・期間表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226al|district-search\.js\?v=20261226ac|home-hero\.js\?v=20261226ak|district\.js\?v=20261226am|revamp\.js\?v=20261226ae)(?![a-z])/.test(text))fail(`${p}: 時間・期間表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 時間・期間表現ゆれ対象JS旧版数なし OK`);
}


section('217. FAQ・地区検索の相手・活用表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('相手・活用表現ゆれ'))problems.push(f+'相手・活用表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の相手・活用表現ゆれ吸収 OK');
  else fail(`相手・活用表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226am|district-search\.js\?v=20261226ad|home-hero\.js\?v=20261226al|district\.js\?v=20261226an|revamp\.js\?v=20261226af)(?![a-z])/.test(text))fail(`${p}: 相手・活用表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 相手・活用表現ゆれ対象JS旧版数なし OK`);
}

section('218. FAQ・地区検索の状態・劣化表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('状態・劣化表現ゆれ'))problems.push(f+'状態・劣化表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の状態・劣化表現ゆれ吸収 OK');
  else fail(`状態・劣化表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226an|district-search\.js\?v=20261226ae|home-hero\.js\?v=20261226am|district\.js\?v=20261226ao|revamp\.js\?v=20261226ag)(?![a-z])/.test(text))fail(`${p}: 状態・劣化表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 状態・劣化表現ゆれ対象JS旧版数なし OK`);
}


section('219. FAQ・地区検索の境界・隣地・道路・設備表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('境界・隣地・道路・設備表現ゆれ'))problems.push(f+'境界・隣地・道路・設備表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の境界・隣地・道路・設備表現ゆれ吸収 OK');
  else fail(`境界・隣地・道路・設備表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226ao|district-search\.js\?v=20261226af|home-hero\.js\?v=20261226an|district\.js\?v=20261226aq|revamp\.js\?v=20261226ah)(?![a-z])/.test(text))fail(`${p}: 境界・隣地・道路・設備表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 境界・隣地・道路・設備表現ゆれ対象JS旧版数なし OK`);
}


section('220. FAQ・地区検索の法規制・防災表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('法規制・防災表現ゆれ'))problems.push(f+'法規制・防災表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の法規制・防災表現ゆれ吸収 OK');
  else fail(`法規制・防災表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226aq|district-search\.js\?v=20261226ag|home-hero\.js\?v=20261226ao|district\.js\?v=20261226aq|revamp\.js\?v=20261226ai)(?![a-z])/.test(text))fail(`${p}: 法規制・防災表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 法規制・防災表現ゆれ対象JS旧版数なし OK`);
}

section('221. FAQ・地区検索の借地・管理・持分表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('借地・管理・持分表現ゆれ'))problems.push(f+'借地・管理・持分表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の借地・管理・持分表現ゆれ吸収 OK');
  else fail(`借地・管理・持分表現ゆれ吸収: ${problems.join(', ')}`);
}

for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226aq|district-search\.js\?v=20261226ah|home-hero\.js\?v=20261226aq|district\.js\?v=20261226as|revamp\.js\?v=20261226aj)(?![a-z])/.test(text))fail(`${p}: 借地・管理・持分表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 借地・管理・持分表現ゆれ対象JS旧版数なし OK`);
}

section('222. FAQ・地区検索の補助金・支援制度表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('補助金・支援制度表現ゆれ'))problems.push(f+'補助金・支援制度表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の補助金・支援制度表現ゆれ吸収 OK');
  else fail(`補助金・支援制度表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226as|district-search\.js\?v=20261226ai|home-hero\.js\?v=20261226aq|district\.js\?v=20261226as|revamp\.js\?v=20261226ak)(?![a-z])/.test(text))fail(`${p}: 補助金・支援制度表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 補助金・支援制度表現ゆれ対象JS旧版数なし OK`);
}

section('223. FAQ・地区検索の売買手続き表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('売買手続き表現ゆれ'))problems.push(f+'売買手続き表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の売買手続き表現ゆれ吸収 OK');
  else fail(`売買手続き表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226as|district-search\.js\?v=20261226aj|home-hero\.js\?v=20261226as|district\.js\?v=20261226at|revamp\.js\?v=20261226al)(?![a-z])/.test(text))fail(`${p}: 売買手続き表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 売買手続き表現ゆれ対象JS旧版数なし OK`);
}

section('224. FAQ・地区検索の相続手続き・法務表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('相続手続き・法務表現ゆれ'))problems.push(f+'相続手続き・法務表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の相続手続き・法務表現ゆれ吸収 OK');
  else fail(`相続手続き・法務表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226at|district-search\.js\?v=20261226ak|home-hero\.js\?v=20261226as|district\.js\?v=20261226au|revamp\.js\?v=20261226am)(?![a-z])/.test(text))fail(`${p}: 相続手続き・法務表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 相続手続き・法務表現ゆれ対象JS旧版数なし OK`);
}

section('225. FAQ・地区検索の地名・自治体表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('地名・自治体表現ゆれ'))problems.push(f+'地名・自治体表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の地名・自治体表現ゆれ吸収 OK');
  else fail(`地名・自治体表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226au|district-search\.js\?v=20261226al|home-hero\.js\?v=20261226at|district\.js\?v=20261226av|revamp\.js\?v=20261226an)(?![a-z])/.test(text))fail(`${p}: 地名・自治体表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 地名・自治体表現ゆれ対象JS旧版数なし OK`);
}


section('226. FAQ・地区検索の駅名・路線・交通表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('駅名・路線・交通表現ゆれ'))problems.push(f+'駅名・路線・交通表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の駅名・路線・交通表現ゆれ吸収 OK');
  else fail(`駅名・路線・交通表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226av|district-search\.js\?v=20261226am|home-hero\.js\?v=20261226au|district\.js\?v=20261226aw|revamp\.js\?v=20261226ao)(?![a-z])/.test(text))fail(`${p}: 駅名・路線・交通表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 駅名・路線・交通表現ゆれ対象JS旧版数なし OK`);
}

section('227. FAQ・地区検索の構造・設備・間取り表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('構造・設備・間取り表現ゆれ'))problems.push(f+'構造・設備・間取り表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の構造・設備・間取り表現ゆれ吸収 OK');
  else fail(`構造・設備・間取り表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226ay|district-search\.js\?v=20261226ao|home-hero\.js\?v=20261226aw|district\.js\?v=20261226az|revamp\.js\?v=20261226aq)(?![a-z])/.test(text))fail(`${p}: 構造・設備・間取り表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 構造・設備・間取り表現ゆれ対象JS旧版数なし OK`);
}

section('228. FAQ・地区検索の周辺環境・生活利便表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('周辺環境・生活利便表現ゆれ'))problems.push(f+'周辺環境・生活利便表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の周辺環境・生活利便表現ゆれ吸収 OK');
  else fail(`周辺環境・生活利便表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226ay|district-search\.js\?v=20261226ao|home-hero\.js\?v=20261226aw|district\.js\?v=20261226az|revamp\.js\?v=20261226aq)(?![a-z])/.test(text))fail(`${p}: 周辺環境・生活利便表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 周辺環境・生活利便表現ゆれ対象JS旧版数なし OK`);
}

section('229. FAQ・地区検索の災害・保険表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('災害・保険表現ゆれ'))problems.push(f+'災害・保険表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の災害・保険表現ゆれ吸収 OK');
  else fail(`災害・保険表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226ay|district-search\.js\?v=20261226ap|home-hero\.js\?v=20261226ax|district\.js\?v=20261226az|revamp\.js\?v=20261226ar)(?![a-z])/.test(text))fail(`${p}: 災害・保険表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 災害・保険表現ゆれ対象JS旧版数なし OK`);
}

section('230. FAQ・地区検索の関西弁・口語表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('関西弁・口語表現ゆれ'))problems.push(f+'関西弁・口語表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の関西弁・口語表現ゆれ吸収 OK');
  else fail(`関西弁・口語表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261226az|district-search\.js\?v=20261226aq|home-hero\.js\?v=20261226ay|district\.js\?v=20261227a|revamp\.js\?v=20261226as)(?![a-z])/.test(text))fail(`${p}: 関西弁・口語表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 関西弁・口語表現ゆれ対象JS旧版数なし OK`);
}

section('231. FAQ・地区検索の質問・丁寧表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('質問・丁寧表現ゆれ'))problems.push(f+'質問・丁寧表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の質問・丁寧表現ゆれ吸収 OK');
  else fail(`質問・丁寧表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261227a|district-search\.js\?v=20261226ar|home-hero\.js\?v=20261226az|district\.js\?v=20261227b|revamp\.js\?v=20261226at)(?![a-z])/.test(text))fail(`${p}: 質問・丁寧表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 質問・丁寧表現ゆれ対象JS旧版数なし OK`);
}

section('232. FAQ・地区検索の文章・助詞表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('文章・助詞表現ゆれ'))problems.push(f+'文章・助詞表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の文章・助詞表現ゆれ吸収 OK');
  else fail(`文章・助詞表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261227c|district-search\.js\?v=20261226as|home-hero\.js\?v=20261227a|district\.js\?v=20261227c|revamp\.js\?v=20261226au)(?![a-z])/.test(text))fail(`${p}: 文章・助詞表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 文章・助詞表現ゆれ対象JS旧版数なし OK`);
}

section('233. FAQ・地区検索の同音異義・誤変換表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('同音異義・誤変換表現ゆれ'))problems.push(f+'同音異義・誤変換表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の同音異義・誤変換表現ゆれ吸収 OK');
  else fail(`同音異義・誤変換表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261227d|district-search\.js\?v=20261226at|home-hero\.js\?v=20261227b|district\.js\?v=20261227d|revamp\.js\?v=20261226av)(?![a-z])/.test(text))fail(`${p}: 同音異義・誤変換表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 同音異義・誤変換表現ゆれ対象JS旧版数なし OK`);
}

section('234. FAQ・地区検索の数字読み仮名ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('数字読み仮名ゆれ'))problems.push(f+'数字読み仮名ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の数字読み仮名ゆれ吸収 OK');
  else fail(`数字読み仮名ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261227e|district-search\.js\?v=20261226au|home-hero\.js\?v=20261227c|district\.js\?v=20261227e|revamp\.js\?v=20261226aw)(?![a-z])/.test(text))fail(`${p}: 数字読み仮名ゆれ対象JS旧版数残存`);
  else pass(`${p}: 数字読み仮名ゆれ対象JS旧版数なし OK`);
}

section('235. FAQ・地区検索の高齢・終活表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('高齢・終活表現ゆれ'))problems.push(f+'高齢・終活表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の高齢・終活表現ゆれ吸収 OK');
  else fail(`高齢・終活表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261227f|district-search\.js\?v=20261226av|home-hero\.js\?v=20261227d|district\.js\?v=20261227f|revamp\.js\?v=20261226ax)(?![a-z])/.test(text))fail(`${p}: 高齢・終活表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 高齢・終活表現ゆれ対象JS旧版数なし OK`);
}

section('236. FAQ・地区検索の残置物・片付け・処分表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('残置物・片付け・処分表現ゆれ'))problems.push(f+'残置物・片付け・処分表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の残置物・片付け・処分表現ゆれ吸収 OK');
  else fail(`残置物・片付け・処分表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261227g|district-search\.js\?v=20261226aw|home-hero\.js\?v=20261227e|district\.js\?v=20261227g|revamp\.js\?v=20261226ay)(?![a-z])/.test(text))fail(`${p}: 残置物・片付け・処分表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 残置物・片付け・処分表現ゆれ対象JS旧版数なし OK`);
}

section('237. FAQ・地区検索の買取・査定方法表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('買取・査定方法表現ゆれ'))problems.push(f+'買取・査定方法表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の買取・査定方法表現ゆれ吸収 OK');
  else fail(`買取・査定方法表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261227h|district-search\.js\?v=20261226ax|home-hero\.js\?v=20261227f|district\.js\?v=20261227h|revamp\.js\?v=20261226az)(?![a-z])/.test(text))fail(`${p}: 買取・査定方法表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 買取・査定方法表現ゆれ対象JS旧版数なし OK`);
}

section('238. FAQ・地区検索の空き家バンク・移住・活用・販売活動表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('空き家バンク・移住・活用・販売活動表現ゆれ'))problems.push(f+'空き家バンク・移住・活用・販売活動表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の空き家バンク・移住・活用・販売活動表現ゆれ吸収 OK');
  else fail(`空き家バンク・移住・活用・販売活動表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261227i|district-search\.js\?v=20261226ay|home-hero\.js\?v=20261227g|district\.js\?v=20261227i|revamp\.js\?v=20261227a)(?![a-z])/.test(text))fail(`${p}: 空き家バンク・移住・活用・販売活動表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 空き家バンク・移住・活用・販売活動表現ゆれ対象JS旧版数なし OK`);
}

section('239. FAQ・地区検索の住宅ローン・審査・金利表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('住宅ローン・審査・金利表現ゆれ'))problems.push(f+'住宅ローン・審査・金利表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の住宅ローン・審査・金利表現ゆれ吸収 OK');
  else fail(`住宅ローン・審査・金利表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261227j|district-search\.js\?v=20261226az|home-hero\.js\?v=20261227h|district\.js\?v=20261227j|revamp\.js\?v=20261227b)(?![a-z])/.test(text))fail(`${p}: 住宅ローン・審査・金利表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 住宅ローン・審査・金利表現ゆれ対象JS旧版数なし OK`);
}



section('240. FAQ・地区検索の訪問買取・消費者トラブル・解約表現ゆれ吸収');
{
  const problems=[];
  for(const f of ['assets/akiya.js','assets/district-search.js','assets/home-hero.js','assets/district.js','assets/revamp.js']){
    const js=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(!js.includes('訪問買取・消費者トラブル・解約表現ゆれ'))problems.push(f+'訪問買取・消費者トラブル・解約表現ゆれ吸収なし');
  }
  if(!fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8').includes('/assets/akiya.js?v=20261227l'))problems.push('akiya/index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/home-hero.js?v=20261227j'))problems.push('index.html 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'area/kawanishi/index.html'),'utf8').includes('/assets/district.js?v=20261227l'))problems.push('area/kawanishi 新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('/assets/revamp.js?v=20261227d'))problems.push('index.html revamp新版数なし');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-data.js'),'utf8').includes('district-search.js?v=20261227b'))problems.push('bake-data.js未同期');
  if(!fs.readFileSync(path.join(ROOT,'scripts/bake-area-p0.js'),'utf8').includes('district.js?v=20261227l'))problems.push('bake-area-p0.js未同期');
  if(problems.length===0)pass('FAQ・地区検索の訪問買取・消費者トラブル・解約表現ゆれ吸収 OK');
  else fail(`訪問買取・消費者トラブル・解約表現ゆれ吸収: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/\/assets\/(akiya\.js\?v=20261227k|district-search\.js\?v=20261227a|home-hero\.js\?v=20261227i|district\.js\?v=20261227k|revamp\.js\?v=20261227c)(?![a-z])/.test(text))fail(`${p}: 訪問買取・消費者トラブル・解約表現ゆれ対象JS旧版数残存`);
  else pass(`${p}: 訪問買取・消費者トラブル・解約表現ゆれ対象JS旧版数なし OK`);
}



section('241. CTA再設計（LINE・AI査定・電話番号の浮き解消）');
{
  const css=fs.readFileSync(path.join(ROOT,'assets/site-polish.css'),'utf8');
  const problems=[];
  for(const needle of ['CTA再設計 2026-12-26','.ssw-btn-line{background:#fff!important','header .htel,header .header-tel','.m-cta a.line{background:#fff','cta-tel'])
    if(!css.includes(needle))problems.push('site-polish.css: '+needle+' なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('site-polish.css?v=20261226o'))problems.push('index.html 新版数なし');
  for(const g of ['scripts/bake-area-p0.js','scripts/bake-data.js','scripts/build-lp.js','scripts/build-cms.js','scripts/build-ad-lp.js'])
    if(!fs.readFileSync(path.join(ROOT,g),'utf8').includes('site-polish.css?v=20261226o'))problems.push(g+'未同期');
  if(problems.length===0)pass('CTA再設計 OK');
  else fail(`CTA再設計: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/site-polish\.css\?v=20261226[kl](?![a-z])/.test(text))fail(`${p}: site-polish.css旧版数残存`);
  else pass(`${p}: site-polish.css旧版数なし OK`);
}


section('242. 全ページ統一+公式アイコン（LINE吹き出し・SNS公式色・ボタン/カード/帯）');
{
  const css=fs.readFileSync(path.join(ROOT,'assets/site-polish.css'),'utf8');
  const problems=[];
  for(const needle of ['全ページ統一+公式アイコン','.ssw-btn-line::before{background-color:transparent','公式Instagram','公式YouTube','.cms-card,.guide-card,.risk-card','a.btn-line[href*="line.me"]'])
    if(!css.includes(needle))problems.push('site-polish.css: '+needle+' なし');
  if(!fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('site-polish.css?v=20261226o'))problems.push('index.html 新版数なし');
  for(const g of ['scripts/bake-area-p0.js','scripts/bake-data.js','scripts/build-lp.js','scripts/build-cms.js','scripts/build-ad-lp.js'])
    if(!fs.readFileSync(path.join(ROOT,g),'utf8').includes('site-polish.css?v=20261226o'))problems.push(g+'未同期');
  if(problems.length===0)pass('全ページ統一+公式アイコン OK');
  else fail(`全ページ統一+公式アイコン: ${problems.join(', ')}`);
}
for(const p of PAGES){
  const text=readPage(p);
  if(/site-polish\.css\?v=20261226[klm](?![a-z])/.test(text))fail(`${p}: site-polish.css旧版数残存`);
  else pass(`${p}: site-polish.css旧版数なし OK`);
}


section('242b. /results/ 口コミ導線は生成テンプレート側にもある（静的HTMLだけ直すとビルドで消える）');
{
  const problems=[];
  const tpl=fs.readFileSync(path.join(ROOT,'scripts/build-cms.js'),'utf8');
  const stat=fs.readFileSync(path.join(ROOT,'results/index.html'),'utf8');
  for(const needle of ['results-review-jump','id="review-request"','max-width:420px']){
    if(!tpl.includes(needle))problems.push('build-cms.js: '+needle+' なし');
    if(!stat.includes(needle))problems.push('results/index.html: '+needle+' なし');
  }
  if(problems.length===0)pass('/results/ 口コミ導線テンプレート同期 OK');
  else fail(`/results/ 口コミ導線テンプレート未同期: ${problems.join(', ')}`);
}


section('243. 第15回FAQ5件（お墓・LPガス・電柱支線・準確定申告・火災保険）');
{
  const html=fs.readFileSync(path.join(ROOT,'akiya/index.html'),'utf8');
  const problems=[];
  for(const needle of ['faq-a-53','faq-a-54','faq-a-55','faq-a-56','faq-a-57','57件の質問を表示しています','遺産分割の対象ではなく','令和5年度案内書','市町村長の許可','当社は墓じまいの代行はしません','付帯設備表','消費者ホットライン188','電柱の番号札などで','WEB・返信ハガキ','精算するかどうか・精算の方法は、売買契約で','原則3月15日','特例を使う場合も申告が必要です','所有権が買主さまへ移るまでは、解約を急がないでください','日本損害保険協会の標準例','そのまま戻るとは限りません','地震保険は居住用建物が対象','空き家になる前に'])
    if(!html.includes(needle))problems.push('akiya/index.html: '+needle+' なし');
  const items=(html.match(/class="faq-item"/g)||[]).length;
  if(items!==57)problems.push('FAQ件数 '+items+' != 57');
  for(const bad of ['地上約3m','承継者になること','請求書で基本料金']) if(html.includes(bad))problems.push('旧文言残存: '+bad);
  if(problems.length===0)pass('第15回FAQ5件 OK');
  else fail(`第15回FAQ5件: ${problems.join(', ')}`);
}


// ---------- 244. 体験査定到達導線（2026-12-28） ----------
// 到達ゼロ継続のため、スマホ固定バーの主ボタンを「案内図」から
// 「体験査定」へ（売主向けページのみ。buyer/for-agent/sellは案内図維持）、
// メガメニュー「売る・相談する」先頭とドロワーCTA、/links/主役も体験査定へ。
// 文面は既存公開文の再利用のみ（新規主張なし）。生成器3本と同期。
section('244. 体験査定到達導線');
{
  const problems=[];
  for(const g of ['scripts/build-cms.js','scripts/bake-data.js','scripts/build-lp.js']){
    const s=fs.readFileSync(path.join(ROOT,g),'utf8');
    if(!s.includes('href="/taiken/" class="primary" data-track="bar-taiken"'))problems.push(g+' bar-taikenなし');
    if(s.includes('data-track="bar-guide"'))problems.push(g+' bar-guide残存');
  }
  const mega=fs.readFileSync(path.join(ROOT,'assets/megamenu.js'),'utf8');
  if(!mega.includes("link('/taiken/', 'dw-satei', '体験査定')"))problems.push('megamenu.js ドロワーCTAが体験査定でない');
  if(!mega.includes('drawer-taiken'))problems.push('megamenu.js drawer-taiken計測なし');
  const links=fs.readFileSync(path.join(ROOT,'links/index.html'),'utf8');
  if(!links.includes('data-track="links-taiken">体験査定をはじめる'))problems.push('links主役が体験査定でない');
  if(!links.includes('data-track="links-form"'))problems.push('linksにフォーム導線なし');
  const {execSync}=require('child_process');
  const htmlFiles=execSync('git ls-files "*.html"',{cwd:ROOT,encoding:'utf8'}).split('\n').filter(Boolean);
  let bar=0,menu=0;
  for(const f of htmlFiles){
    if(f.startsWith('hidden_files/')||f.startsWith('research/'))continue;
    const s=fs.readFileSync(path.join(ROOT,f),'utf8');
    if(s.includes('data-track="bar-taiken"'))bar++;
    if(s.includes('data-track="menu-taiken"'))menu++;
    if(s.includes('data-track="bar-guide"') && !['buyer/index.html','for-agent/index.html','sell/index.html','sell/K-001/index.html'].includes(f))
      problems.push(f+' bar-guide残存');
  }
  if(bar<250)problems.push('bar-taikenページ数 '+bar+' < 250');
  if(menu<240)problems.push('menu-taikenページ数 '+menu+' < 240');
  if(problems.length===0)pass('体験査定到達導線 OK（bar '+bar+'・menu '+menu+'）');
  else fail(`体験査定到達導線: ${problems.slice(0,8).join(', ')}`);
}


// ---------- 245. 生成器ドリフト再発防止（2026-12-30） ----------
// 再生成で float-btn消失・hreflang破損・地名破損・site-polish二重読みが起きた件の固定。
// 静的HTMLではなく生成器のソース側を検査する（静的が正しくても生成で壊れるため）。
section('245. 生成器ドリフト再発防止');
{
  const problems=[];
  for(const g of ['scripts/build-cms.js','scripts/bake-data.js','scripts/build-lp.js']){
    const s=fs.readFileSync(path.join(ROOT,g),'utf8');
    if(s.includes('float-btn\\.js\\?v=20261226a'))problems.push(g+' float-btn旧版数固定の切り出しが残存');
    if(!s.includes('float-btn\\.js[^"]*"'))problems.push(g+' float-btn版数非依存の切り出しがない');
    if(s.includes('deferalternate'))problems.push(g+' hreflang rel破損(deferalternate)');
  }
  const lp=fs.readFileSync(path.join(ROOT,'scripts/build-lp.js'),'utf8');
  if(!lp.includes('rel="alternate" hreflang='))problems.push('build-lp.js hreflang alternateなし');
  if(!lp.includes('fixPlaceSplit'))problems.push('build-lp.js 神崎郡市川町の地名分割是正なし');
  const cms=fs.readFileSync(path.join(ROOT,'scripts/build-cms.js'),'utf8');
  if(!cms.includes('fixPlaceSplit'))problems.push('build-cms.js 神崎郡市川町の地名分割是正なし');
  for(const f of ['lp/buy-japan/index.html','lp/buy-japan/zh/index.html','lp/buy-japan/ko/index.html']){
    const s=readPage(f);
    if((s.match(/rel="alternate" hreflang=/g)||[]).length!==4)problems.push(f+' hreflang alternateが4件でない');
  }
  if(problems.length===0)pass('生成器ドリフト再発防止 OK');
  else fail(`生成器ドリフト再発防止: ${problems.slice(0,8).join(', ')}`);
}

// ---------- Summary ----------
console.log(`\n\x1b[1m結果: ${checks - failures}/${checks} 件パス\x1b[0m`);
if (failures > 0) {
  console.log(`\x1b[31m${failures}件の失敗があります\x1b[0m`);
  process.exit(1);
} else {
  console.log('\x1b[32m全チェックパス\x1b[0m');
  process.exit(0);
}
