#!/usr/bin/env node
/*
 * スプレッドシート(Apps Script API)の「物件」「ブログ」「口コミ」から、静的ページを作る。
 *   - /sell/ の物件一覧、/sell/<管理番号>/ の物件詳細
 *   - /blog/ の記事一覧、/blog/<記事ID>/ の記事
 *   - /voice/ の口コミ(承認済み)
 *   - sitemap.xml
 * Vercel のビルド時に実行する(毎朝・手動の再デプロイで最新になる)。
 * API が取得できないときは、今あるページをそのまま使う(サイトは止まらない)。
 *
 * 環境変数:
 *   CMS_API_URL      Apps Script のウェブアプリURL(省略時は本番)
 *   CMS_OUT          出力先フォルダ(省略時はリポジトリ直下。試すときは _preview など)
 *   CMS_FIXTURE      API の代わりに使う JSON のフォルダ(properties.json / posts.json / reviews.json)
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = process.env.CMS_OUT ? path.resolve(process.env.CMS_OUT) : ROOT;
const API = process.env.CMS_API_URL ||
  'https://script.google.com/macros/s/AKfycbznHcSClJjF6sqtZpcuzamX5Az1TSvjYMVKP4UPSVOqK7FEQK6VFmyNT2Z_EHiW8JG0/exec';
const SITE = 'https://agentyell.jp';
const ORG = 'AGEnt-YeLL エージェントエール';

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jld = (o) => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>';
const jpDate = (d) => (d && /^\d{4}-\d{2}-\d{2}/.test(d)) ? `${+d.slice(0, 4)}年${+d.slice(5, 7)}月${+d.slice(8, 10)}日` : '';
const safeId = (p) => /^[A-Za-z0-9][A-Za-z0-9_-]{0,78}$/.test(String(p.id));
// 記事URL短縮(2026-12-11 Taki指示): シートの記事IDは変えず、公開URLだけ短いスラッグにする。
// 旧URLは vercel.json の301リダイレクトで新URLへ。新規記事はシート側で最初から短いIDを付けること。
const SLUG_MAP = {
  'akiya-kaitori-vs-chukai-01': 'kaitori-chukai-1',
  'akiya-kaitori-vs-chukai-02': 'kaitori-chukai-2',
  'akiya-koteishisanzei-6bai': 'zeikin-6bai',
  'sozoku-akiya-tokurei': 'sozoku-tokurei',
  'akiya-kanri-choice-01': 'kanri-choice',
  'akiya-kanri-kanrifuzen-02': 'kanri-fuzen',
  'akiya-kanri-kihon-03': 'kanri-kihon',
  'akiya-kanri-souba-04': 'kanri-souba',
  'akiya-kanri-keiyaku-05': 'kanri-keiyaku',
  'akiya-kanri-souzokumae-06': 'kanri-sozokumae',
  'akiya-kanri-tsugitte-07': 'kanri-tsugi',
  'akiya-kanri-kawanishi-matome-08': 'kanri-matome',
};
const CAT_SLUG_MAP = { 'c2utj': 'soudan' }; // 空き家売却・相続相談(シート自動生成のランダムIDを意味のある短い名前に)
// 地域表記(2026-12-11 Taki指示): 内容が対応エリア全体に当てはまる一般記事まで全て「川西市」タグに
// なっていたため、川西市固有の内容(相談窓口・補助制度まとめ)以外はエリアタグを外す。
// 本文中の川西市の実例・相談窓口・会社住所は事実なのでそのまま残す。
const AREA_SPECIFIC_POSTS = new Set(['akiya-kanri-kawanishi-matome-08']);
// メタ説明の誤り修正: 固定資産税記事に空き家管理#1の説明文が入っていた(シート側も要修正)
const DESC_FIX = {
  // Ahrefs Site Audit 2026-12-11: メタディスクリプション短すぎ(120字未満)対策。
  // シート側の説明文が短い記事は、内容に即した120字以上の文面をここで上書きする(シート側も要修正)。
  'akiya-koteishisanzei-6bai': '空き家の固定資産税は、特定空家等・管理不全空家等として勧告を受けると、翌年度から土地部分が最大約4.2倍になる場合があります。建物分は変わらないため、家全体の上がり方は土地と建物の割合によって変わります。住宅用地特例が外れる条件、勧告までの流れ、税額が上がる前にできる対策（管理・売却・解体）を、対応エリアの不動産専門家が分かりやすく解説します。',
  'akiya-kaitori-vs-chukai-01': '空き家売却は買取と仲介、どちらが得か。ブランド品買取とメルカリの例えで「手残り」の損得を徹底比較し、放置による固定資産税の増加、2027年期限の相続登記義務化、3,000万円特別控除の落とし穴まで、兵庫県川西市・北摂の不動産専門家が前編として解説します。',
  'akiya-kaitori-vs-chukai-02': '空き家売却は、買取か仲介かを決める前に「入口の整理」が大切です。解体すべきかどうかの判断、市役所相談の限界、囲い込みをしない売却の進め方を解説します。成約17件（当社ホームページ掲載分・2026年12月時点）の実績と、よくある質問への回答も後編として公開しています。',
  'sozoku-akiya-tokurei': '相続した実家（空き家）を売却するときに使える「被相続人の居住用財産（空き家）特例」で、譲渡所得から最大3,000万円を控除できる条件3つと、適用を受けるための期限、必要書類（被相続人居住用家屋等確認書など）を、川西市の宅地建物取引士が実務目線で解説します。',
  'akiya-kanri-choice-01': '全国の空き家は900万戸超。相続した実家をすぐに売る・壊すと急がず、「管理」で家を守る第三の選択肢を国土交通省の資料から分かりやすく解説します。管理を選ぶ判断基準、川西市など広域での対応実例、相談窓口の使い方まで、空き家管理シリーズ第1回としてまとめました。',
  'akiya-kanri-kanrifuzen-02': '改正空家法で新設された「管理不全空家」の仕組みと、固定資産税の住宅用地特例が外れる条件、勧告で土地部分が最大約4.2倍になる仕組みを解説します。国土交通省の管理指針で求められる水準、川西市での実例と相談窓口もあわせて掲載しています。空き家管理シリーズ第2回です。',
  'akiya-kanri-kihon-03': '空き家の最低限の管理とは何か。国土交通省の「空家の管理指針」と3段階の管理レベルをもとに、換気・通水・草刈り・郵便物の確認といった基本作業と、管理レベルの選び方を解説します。川西市での実践例や、令和8年12月時点の助成情報も掲載した管理シリーズ第3回です。',
  'akiya-kanri-souba-04': '空き家管理サービスの料金相場は月いくらか。公開事例をもとにした月額の目安、自主管理との違い、年額ベースで比べたときの判断ポイントを分かりやすく解説します。川西市での対応実例、難題物件の相談先、各種窓口情報も掲載した空き家管理シリーズ第4回です。',
  'akiya-kanri-keiyaku-05': '空き家管理を業者に頼む前に、契約書で確認すべきポイントを解説。国土交通省の「空き家管理委託契約書の例」と全宅連マニュアルをもとに、鍵の管理、報告の期限、再委託の可否、免責条項の読み方をまとめました。川西市の実例と窓口情報つきの管理シリーズ第5回です。',
  'akiya-kanri-souzokumae-06': '相続前対策の実施率は23%。親が元気なうちに家族で話し合っておきたい、実家への意向・権利関係・家財の整理・管理の進め方を分かりやすく解説します。相続が起きてから慌てないための準備リスト、川西市の実例や助成情報、相談窓口も掲載した管理シリーズ第6回です。',
  'akiya-kanri-tsugitte-07': '空き家管理を続けながら、賃貸・売却・活用へ進むタイミングの見極め方を解説します。次の一手の前に整えるべき「入口」（境界の確定・権利関係・税務の確認）の重要性、川西市での実例、難題物件の対応事例もあわせてご案内する、空き家管理シリーズ第7回です。',
  'akiya-kanri-kawanishi-matome-08': '川西市と兵庫県の空き家相談窓口、2026年12月時点のリフォーム助成・賃貸改修助成の動向をまとめて解説します。川西市での空き家対応の実例、相談前に整理しておきたいポイントの一覧も掲載。空き家管理シリーズの最終回として、地元で使える情報を集約しました。',
};
// 固定資産税倍率の正確化(2026-12-25法務確定): 勧告で特例が外れた場合、土地固定資産税は
// 最大約4.2倍(課税標準の上限70%÷1/6)、都市計画税は最大約2.1倍。「6倍」は軽減割合の逆数で
// 税額倍率ではない。建物分は不変・家全体は土地と建物の割合次第。シート側が旧文言の間は
// ここで上書きする(シート側も要修正)。本文は fixBodyHtml の置換で吸収する。
const TITLE_FIX = {
  // 「入口が9割」は割合の根拠を確認できないため、数値主張を外して緩和(2026-12-26)。
  'akiya-kaitori-vs-chukai-02': '空き家売却は「入口の整理」から！北摂・京阪・東大阪の実績と失敗しない相談先【後編】',
  'akiya-koteishisanzei-6bai': '空き家の固定資産税、土地部分は最大約4.2倍になるのはいつから？｜仕組みと回避策を解説',
};
const SUMMARY_FIX = {
  'akiya-kaitori-vs-chukai-02': '空き家売却は、買取か仲介かを決める前に「入口の整理」が大切です。解体判断や市役所相談の限界、囲い込みをしない売却の進め方を解説。成約17件（当社ホームページ掲載分・2026年12月時点）の実績とFAQも公開しています。',
  'akiya-koteishisanzei-6bai': '「空き家は固定資産税が6倍になる」という話を聞いて不安になった方へ。結論から言うと、空き家になった瞬間に上がるわけではありません。勧告を受けると土地部分が最大約4.2倍になる場合があります。建物分は変わらないため、家全体の上がり方は土地と建物の割合によって変わります。上がる条件と時期、対策を整理します。',
};
const postSlug = (p) => p.slug || SLUG_MAP[p.id] || p.id;
const num = (n) => (n == null || n === '') ? '' : Number(n).toLocaleString('ja-JP');

// ---------- データ取得 ----------
async function getJson(api, extra) {
  if (process.env.CMS_FIXTURE) {
    return JSON.parse(fs.readFileSync(path.join(process.env.CMS_FIXTURE, api + '.json'), 'utf8'));
  }
  let lastErr;
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(`${API}?api=${api}${extra || ''}`, { redirect: 'follow', signal: AbortSignal.timeout(90000) });
      const j = await res.json();
      if (j && j.ok && Array.isArray(j.items)) return j;
      lastErr = new Error('bad response: ' + JSON.stringify(j).slice(0, 120));
    } catch (e) { lastErr = e; }
    await new Promise((r) => setTimeout(r, 3000));
  }
  throw lastErr;
}

// ---------- 出力先の準備 ----------
function prepareOut() {
  if (OUT === ROOT) return;
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.cpSync(ROOT, OUT, { recursive: true, filter: (src) => {
    const rel = path.relative(ROOT, src);
    return !(rel.startsWith('.git') || rel.startsWith('node_modules') || rel.startsWith('_preview') || (OUT.startsWith(ROOT) && src === OUT));
  } });
}
const rd = (p) => fs.readFileSync(path.join(OUT, p), 'utf8');
const wr = (p, s) => { const f = path.join(OUT, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };

// 目印(<!--CMS:X-->…<!--/CMS:X-->)の間を差し替える
function inject(html, name, content) {
  const a = `<!--CMS:${name}-->`, b = `<!--/CMS:${name}-->`;
  const i = html.indexOf(a), j = html.indexOf(b);
  if (i < 0 || j < 0) throw new Error(`marker ${name} not found`);
  return html.slice(0, i + a.length) + '\n' + content + '\n' + html.slice(j);
}

// ---------- ページの枠(売物件ページの head / header / footer をそのまま使う) ----------
let TPL = null;
function loadTemplate() {
  const src = fs.readFileSync(path.join(ROOT, 'sell/index.html'), 'utf8');
  let head = src.slice(0, src.indexOf('</head>'));
  head = head.replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace(/<link rel="canonical"[^>]*>/, '')
    .replace(/<meta property="og:[^>]*>/g, '')
    .replace(/<meta name="twitter:[^>]*>/g, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    // sell/index.html のヒーロー画像preloadは生成ページでは未使用（2026-12-26第11弾A実測:
    // blog/data/results等223ページが未表示画像94KBを高優先度で取得していた）ため枠から除去。
    .replace(/<link rel="preload" as="image"[^>]*sell-house-exterior[^>]*>\n?/, '')
    // sell/index.html 自体に site-polish を入れたため、生成ページでは page() 側の1本だけにする（2026-12-26第11弾B）
    .replace(/<link rel="stylesheet" href="\/assets\/site-polish\.css[^>]*>\n?/, '');
  const header = (src.match(/<header>[\s\S]*?<\/header>/) || [''])[0];
  // フッターロゴ（非ヒーロー）は遅延読込。ヘッダーロゴはeager維持（2026-12-26速度P1）。
  // テンプレ元 sell/index.html 側も同形に揃えてあるが、戻っても再生成で崩れないようここでも保証する。
  const footer = ((src.match(/<!-- Float Button Container -->[\s\S]*?<\/footer>/) || [''])[0])
    .replace('<img src="/assets/img/logo-400.png" alt="AGEnt-YeLL（エージェントエール）" width="190" height="55">',
      '<img src="/assets/img/logo-400.png" alt="AGEnt-YeLL（エージェントエール）" width="190" height="55" loading="lazy" decoding="async">');
  const script = (src.match(/<script src=\"\/assets\/float-btn\.js\?v=20261226a\"><\/script>/) || [''])[0];
  const bodyTag = '<body>';
  TPL = { head, header, footer, script, bodyTag };
}

// og:image:width/height は実寸を出す（og.pngは1200x630、ブログ/物件写真は実寸が違うため
// 一律1200x630と書くと嘘になる）。自サイト内のローカル画像だけヘッダから読む。読めなければ出さない。
// img の width/height（CLS対策、2026-12-26速度P1）も同じ実寸読みを使う。
const KNOWN_IMG_DIMS = {
  // 公式LINE QR（外部画像でローカルに無い。2026-12-26に実ファイルのIHDRで360x360を確認）
  'https://qr-official.line.me/gs/M_181zlaqz_GW.png?oat_content=qr': { w: 360, h: 360 },
};
function localImageSize(img) {
  try {
    if (!img) return null;
    if (KNOWN_IMG_DIMS[img]) return KNOWN_IMG_DIMS[img];
    const rel = img.startsWith(SITE + '/') ? img.slice(SITE.length + 1)
      : img.startsWith('/') ? img.slice(1) : null;
    if (!rel) return null;
    const buf = fs.readFileSync(path.join(ROOT, decodeURIComponent(rel).split('?')[0]));
    if (buf.length > 24 && buf.toString('ascii', 1, 4) === 'PNG')
      return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
    if (buf.length > 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      const fmt = buf.toString('ascii', 12, 16);
      if (fmt === 'VP8X') return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
      if (fmt === 'VP8L') { const b = buf.readUInt32LE(21); return { w: 1 + (b & 0x3fff), h: 1 + ((b >> 14) & 0x3fff) }; }
      if (fmt === 'VP8 ') return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
    }
    if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) { // JPEG SOF
      let i = 2;
      while (i + 9 < buf.length) {
        if (buf[i] !== 0xff) break;
        const marker = buf[i + 1], len = buf.readUInt16BE(i + 2);
        if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc)
          return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
        i += 2 + len;
      }
    }
  } catch (e) { /* 読めない画像は寸法を出さない */ }
  return null;
}
const ogImageSize = (img) => localImageSize(img);
// img用 width/height 属性（実寸が読めたときだけ。表示寸法はCSSが決めるので見た目は不変）
function dimAttr(src) {
  const d = localImageSize(src);
  return d ? ` width="${d.w}" height="${d.h}"` : '';
}
// 既存imgタグへ実寸を補う（width/height両方あるものは触らない）
function addImgDims(tag) {
  if (/\bwidth\s*=/.test(tag) && /\bheight\s*=/.test(tag)) return tag;
  const srcM = tag.match(/\bsrc\s*=\s*"([^"]+)"/i) || tag.match(/\bsrc\s*=\s*'([^']+)'/i);
  if (!srcM) return tag;
  const dims = dimAttr(srcM[1].replace(/&amp;/g, '&'));
  return dims ? tag.replace(/\s*\/?>$/, dims + '>') : tag;
}

function page({ title, desc, path: p, image, ld, main, noindex, type, polish }) {
  const url = SITE + p, img = image || SITE + '/assets/og.png';
  const ogSize = ogImageSize(img);
  const meta = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}">`,
    `<link rel="canonical" href="${url}">`,
    noindex ? '<meta name="robots" content="noindex,follow">' : '',
    `<meta property="og:type" content="${type || 'website'}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:image" content="${esc(img)}">`,
    ogSize ? `<meta property="og:image:width" content="${ogSize.w}">` : '',
    ogSize ? `<meta property="og:image:height" content="${ogSize.h}">` : '',
    '<meta property="og:locale" content="ja_JP">',
    `<meta property="og:site_name" content="${ORG}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(desc)}">`,
    `<meta name="twitter:image" content="${esc(img)}">`,
    '<link rel="stylesheet" href="/assets/cms.css?v=20261226i">',
    polish ? '<link rel="stylesheet" href="/assets/site-polish.css?v=20261226l">' : '',
    (ld || []).map(jld).join('\n'),
  ].filter(Boolean).join('\n');
  return `${TPL.head}\n${meta}\n</head>\n${TPL.bodyTag}\n<a class="skip-link" href="#main">本文へスキップ</a>\n${TPL.header}\n<main id="main" tabindex="-1">\n${main}\n</main>\n${TPL.footer}\n${MCTA_HTML}\n${TPL.script}\n</body>\n</html>\n`;
}

// スマホ固定CTAバー（berger/hp-impact-1で全ページ共通化。生成ページにも付ける）
const MCTA_HTML = `<nav class="m-cta" aria-label="スマホ用クイック連絡">
  <a href="tel:0727028043" data-track="bar-tel"><span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg></span>電話する</a>
  <a href="https://liff.line.me/1645278921-kWRPP32q/?accountId=181zlaqz" class="line" target="_blank" rel="noopener" data-track="bar-line"><span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z"/></svg></span>LINEで相談</a>
  <a href="/#needs" class="primary" data-track="bar-guide"><span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h17"/><path d="M7 20v-6M12 20V6M17 20v-9"/></svg></span>案内図</a>
</nav>`;

const crumbLd = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0], item: SITE + x[1] })) });

// ---------- 物件 ----------
const STATUS_CLASS = { '販売中': '', '商談中': ' talk', '成約済': ' sold' };

function propCard(p, h) {
  const H = h || 'h3';
  const sold = p.status === '成約済';
  const href = sold ? null : `/sell/${encodeURIComponent(p.id)}/`;
  const img = p.mainPhoto
    ? `<img src="${esc(p.mainPhoto)}" alt="${esc(p.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
    : '<div class="cms-card-noimg">写真準備中</div>';
  const area = p.landArea ? `土地 ${num(p.landArea)}㎡` : '';
  const bld = p.bldgArea ? `建物 ${num(p.bldgArea)}㎡` : '';
  const specs = [
    ['所在地', p.address], ['種別', p.type], ['面積', [area, bld].filter(Boolean).join(' / ')],
    sold ? ['成約日', jpDate(p.soldDate)] : ['交通', p.access],
  ].filter((x) => x[1]).map((x) => `<li><b>${x[0]}</b>${esc(x[1])}</li>`).join('');
  const price = sold ? (p.soldPriceText ? `成約価格 ${esc(p.soldPriceText)}` : '') : esc(p.priceText);
  return `<article class="cms-card${sold ? ' cms-sold' : ''}">
  ${href ? `<a class="cms-card-img" href="${href}" aria-hidden="true" tabindex="-1">${img}</a>` : `<div class="cms-card-img">${img}</div>`}
  <div class="cms-card-body">
    <span class="cms-badge${STATUS_CLASS[p.status] || ''}">${esc(p.status)}</span>
    <${H}>${href ? `<a href="${href}">${esc(p.name)}</a>` : esc(p.name)}</${H}>
    ${price ? `<div class="cms-price">${price}</div>` : ''}
    <ul class="cms-specs">${specs}</ul>
    ${href ? `<a class="cms-btn" href="${href}" aria-label="「${esc(p.name)}」の詳細を見る">詳細を見る</a>` : ''}
  </div>
</article>`;
}

function sellListHtml(items) {
  const active = items.filter((p) => p.status !== '成約済');
  const sold = items.filter((p) => p.status === '成約済');
  let h = '';
  if (active.length) h += `<div class="cms-grid">${active.map((p) => propCard(p, 'h2')).join('\n')}</div>`;
  else h += `<div class="cms-empty">現在、公開中の物件はありません。</div>
<div class="cms-cta">
  <p style="margin-bottom:8px;font-weight:700">物件をお探しの方へ</p>
  <p style="margin-bottom:8px">気になる条件の物件が出たら、まずはこちらからご相談ください。</p>
  <a href="https://liff.line.me/1645278921-kWRPP32q/?accountId=181zlaqz" target="_blank" rel="noopener">LINEで相談</a>
  <a class="alt" href="tel:0727028043">072-702-8043</a>
  <p style="margin-top:14px"><a href="/results/" style="background:none;color:var(--navy,#1C3B8C);padding:0;margin:0">成約実績を見る →</a>　<a href="/buyer/" style="background:none;color:var(--navy,#1C3B8C);padding:0;margin:0">買いたい方の相談について →</a></p>
</div>`;
  if (sold.length) {
    h += `<h2 class="cms-h2">成約実績</h2><div class="cms-grid">${sold.map(propCard).join('\n')}</div>
<p class="cms-note">成約済の物件です。現在は販売しておりません。成約価格は、売主様・買主様の同意が得られたものだけ掲載しています。</p>`;
  }
  return h;
}

// 価格テキスト（例：7,800万円 / 1億2,000万円）を円換算する。解釈できなければ null
function priceYen(text) {
  const t = String(text || '').replace(/,/g, '');
  const oku = t.match(/([\d.]+)億/);
  const man = t.match(/([\d.]+)万/);
  if (!oku && !man) return null;
  return Math.round(((oku ? parseFloat(oku[1]) * 1e8 : 0) + (man ? parseFloat(man[1]) * 1e4 : 0)));
}

function propDetail(p, areas) {
  const rows = [];
  const add = (k, v) => { if (v !== '' && v != null) rows.push([k, v]); };
  add('取引態様', p.dealType);
  add('所在地', p.address);
  add('交通', p.access);
  add('土地面積', p.landArea ? `${num(p.landArea)}㎡${p.landAreaKind ? `（${p.landAreaKind}）` : ''}` : '');
  add('建物面積', p.bldgArea ? `${num(p.bldgArea)}㎡` : '');
  add('築年月', p.built);
  add('間取り', p.layout);
  add('構造・階数', p.structure);
  add('土地権利', p.landRight);
  add('地目', p.landCategory);
  add('用途地域', p.zoning);
  add('建ぺい率・容積率', (p.bcr != null || p.far != null) ? `${p.bcr != null ? p.bcr + '%' : '－'} / ${p.far != null ? p.far + '%' : '－'}` : '');
  add('接道状況', p.road);
  add('私道負担', p.privateRoad);
  add('セットバック', p.setback);
  add('再建築', p.rebuild);
  add('駐車場', p.parking);
  add('現況', p.condition);
  add('引渡時期', p.delivery);
  add('設備', p.equipment);
  add('学区', p.school);
  add('ハザード情報', p.hazard);
  add('管理費等', p.fees);
  add('情報更新日', jpDate(p.updatedAt));
  const thumbs = p.photos.slice(1);
  const gallery = p.photos.length ? `<div class="cms-gallery">
  <img src="${esc(p.photos[0])}" alt="${esc(p.name)}" referrerpolicy="no-referrer">
  ${thumbs.length ? `<div class="thumbs">${thumbs.map((u, i) => `<img src="${esc(u)}" alt="${esc(p.name)} 写真${i + 2}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`).join('')}</div>` : ''}
</div>` : '';
  const main = `<div class="cms-wrap">
  <p class="cms-crumb"><a href="/">トップ</a> ＞ <a href="/sell/">売物件一覧</a> ＞ ${esc(p.name)}</p>
  <span class="cms-badge${STATUS_CLASS[p.status] || ''}">${esc(p.status)}</span>
  <h1 style="font-size:24px;line-height:1.5;margin:8px 0">${esc(p.name)}</h1>
  <div class="cms-price" style="font-size:28px;margin-bottom:16px">${esc(p.priceText)}</div>
  ${gallery}
  ${p.description ? `<div class="cms-desc">${esc(p.description)}</div>` : ''}
  <dl class="cms-dl">${rows.map((r) => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl>
  <p class="cms-note">所在地は町名までを表示しています。詳細な所在地や現地のご案内は、お問い合わせください。現況が図面等と異なる場合は、現況を優先します。</p>
  <div class="cms-cta">
    <p style="margin-bottom:8px;font-weight:700">この物件についてのお問い合わせ（${esc(p.id)}）</p>
    <a href="/form/">お問い合わせフォーム</a>
    <a class="alt" href="tel:0727028043">072-702-8043</a>
  </div>
  ${(() => {
    const area = (areas || []).find((a) => p.address && a.city && p.address.includes(a.city));
    const links = [['売物件一覧', '/sell/'], ['成約実績の一覧', '/results/']]
      .concat(area ? [[`${area.city}のエリアページ`, `/area/${area.slug}/`], [`${area.city}の地区別相場データ`, `/data/${area.slug}/`]] : [['対応エリアの一覧', '/area/']]);
    return `<h2 class="cms-h2">関連ページ</h2><div class="cms-chips">${links.map((l) => `<a class="cms-chip" href="${l[1]}">${esc(l[0])}</a>`).join('')}</div>`;
  })()}
</div>`;
  const first = p.photos[0];
  const yen = priceYen(p.priceText);
  const offerLd = yen ? {
    '@context': 'https://schema.org', '@type': 'RealEstateListing', name: p.name,
    description: `${p.address}の${p.type}。${p.priceText}。`,
    url: SITE + `/sell/${encodeURIComponent(p.id)}/`,
    ...(first ? { image: first } : {}),
    offers: { '@type': 'Offer', price: yen, priceCurrency: 'JPY',
      availability: 'https://schema.org/InStock',
      seller: { '@type': 'RealEstateAgent', '@id': SITE + '/#business', name: '合同会社エージェントエール', url: SITE + '/' } },
  } : null;
  return page({
    title: `${p.name}｜${p.priceText}｜${ORG}`,
    desc: `${p.address}の${p.type}。${p.priceText}。${p.access ? p.access + '。' : ''}${(p.description || '').replace(/\s+/g, ' ').slice(0, 60)}`,
    path: `/sell/${encodeURIComponent(p.id)}/`, image: first,
    ld: [crumbLd([['AGEnt-YeLL', '/'], ['売物件一覧', '/sell/'], [p.name, `/sell/${encodeURIComponent(p.id)}/`]])].concat(offerLd ? [offerLd] : []),
    main,
  });
}

// ---------- ブログ(カテゴリ大中小・エリアのまとめページつき) ----------
const catOf = (p) => p.catL || p.category || '';
// サムネイル未設定の記事は既存のイメージ素材で補完する（altに「イメージ」と明記し、
// 実在物件の写真と誤認させない。シート側に画像が入ればそちらが優先される）
const POST_THUMB_FALLBACK = {
  'sozoku-tokurei': '/assets/img/blog-key-handover.webp',
  'zeikin-6bai': '/assets/img/blog-calculator-documents.webp',
  'souzoku-tochi-kokko-kizoku': '/assets/img/akiya-overgrown.webp',
  'jusho-henko-touki-gimuka': '/assets/img/form-documents.webp',
};
// 代替サムネイル・アイキャッチに縮小版（-720/-780/-860）がある場合はsrcsetでスマホの読込量を減らす
function fallbackSrcset(src, sizes) {
  if (!src.endsWith('.webp')) return '';
  const base = src.slice(0, -5);
  const cands = [];
  for (const w of [720, 780, 860]) {
    const v = `${base}-${w}.webp`;
    const d = localImageSize(v);
    if (d && d.w === w) cands.push(`${v} ${w}w`);
  }
  const d0 = localImageSize(src);
  if (d0 && cands.length) cands.push(`${src} ${d0.w}w`);
  return cands.length > 1 ? ` srcset="${cands.join(', ')}" sizes="${sizes || '(max-width: 760px) 100vw, 400px'}"` : '';
}
function postCard(p, h) {
  const H = h || 'h3';
  const href = `/blog/${encodeURIComponent(postSlug(p))}/`;
  const fb = POST_THUMB_FALLBACK[postSlug(p)];
  const img = p.image ? `<img src="${esc(p.image)}"${fallbackSrcset(p.image.startsWith(SITE + '/') ? p.image.slice(SITE.length) : p.image)} alt="${esc(p.title)}"${dimAttr(p.image)} loading="lazy" decoding="async" referrerpolicy="no-referrer">`
    : fb ? `<img src="${fb}"${fallbackSrcset(fb)} alt="${esc(p.title)}（イメージ写真）"${dimAttr(fb)} loading="lazy" decoding="async">`
    : '<div class="cms-card-noimg">AGEnt-YeLL</div>';
  return `<article class="cms-card">
  <a class="cms-card-img" href="${href}" aria-hidden="true" tabindex="-1">${img}</a>
  <div class="cms-card-body">
    <div class="cms-post-meta"><span class="cms-cat">${esc([catOf(p), p.catM].filter(Boolean).join(' / '))}</span><time datetime="${p.date}">${jpDate(p.date)}</time></div>
    <${H}><a href="${href}">${esc(p.title)}</a></${H}>
    <p class="cms-note" style="margin:0">${esc(p.summary)}</p>
    <a class="cms-btn" href="${href}" aria-label="「${esc(p.title)}」の続きを読む">続きを読む</a>
  </div>
</article>`;
}

// カテゴリ(大)・エリアのリンク一覧
function blogNav(cats, areas, current) {
  const cl = cats.filter((c) => c.count > 0).map((c) => `<a class="cms-chip${current === 'c:' + c.slug ? ' on' : ''}" href="/blog/c/${esc(c.slug)}/">${esc(c.name)}<small>${c.count}</small></a>`).join('');
  const al = areas.filter((a) => a.count > 0).map((a) => `<a class="cms-chip${current === 'a:' + a.slug ? ' on' : ''}" href="/blog/area/${esc(a.slug)}/">${esc(a.city)}<small>${a.count}</small></a>`).join('');
  return `<nav class="cms-chips" aria-label="コラムの分類">
  <a class="cms-chip${!current ? ' on' : ''}" href="/blog/">すべて</a>${cl}
  ${al ? `<div class="cms-chips-row"><span class="cms-chips-label">エリア</span>${al}</div>` : ''}
</nav>`;
}

function blogListPage({ title, h1, lead, path: p, posts, cats, areas, current, crumb, noindex, mids, intro }) {
  const groups = mids && mids.length ? mids.filter((m) => m.count > 0).map((m) => {
    const ps = posts.filter((x) => x.catM === m.name);
    return ps.length ? `<h2 class="cms-h2">${esc(m.name)}</h2><div class="cms-grid">${ps.map((x) => postCard(x)).join('\n')}</div>` : '';
  }).join('') + (() => { const rest = posts.filter((x) => !mids.some((m) => m.name === x.catM)); return rest.length ? `<div class="cms-grid">${rest.map((x) => postCard(x)).join('\n')}</div>` : ''; })()
    : `<div class="cms-grid">${posts.map((x) => postCard(x, 'h2')).join('\n')}</div>`;
  const main = `<div class="cms-wrap">
  <p class="cms-crumb"><a href="/">トップ</a> ＞ ${crumb}</p>
  <h1 style="font-size:26px;margin:8px 0 6px">${esc(h1)}</h1>
  <p class="cms-note">${esc(lead)}</p>
  ${blogNav(cats, areas, current)}
  ${intro || ''}
  ${posts.length ? groups : '<div class="cms-empty">コラムは準備中です。</div>'}
  ${p === '/blog/' && posts.length ? consultCardHtml('blog-list-consult') : ''}
</div>`;
  const firstImg = (posts.find((x) => x.image) || {}).image;
  return page({ title: `${title}｜${ORG}`, desc: lead, path: p, main, image: firstImg, noindex: noindex || !posts.length,
    ld: [crumbLd([['AGEnt-YeLL', '/'], ['コラム', '/blog/']].concat(p === '/blog/' ? [] : [[h1, p]]))], polish: true });
}

// コラム一覧の意図別入口（2026-12-12）: 記事が増えても迷わないよう、
// 冒頭に「まず読む3本」と困りごと別の入口を固定する。リンク先は実在記事のみで、
// 記事が消えたら自動で出なくなる（slugで実在確認してから描画する）。
const BLOG_FIRST3 = [
  ['kaitori-chukai-1', '売るか迷ったら、まずこれ'],
  ['zeikin-6bai', '税金が上がる条件を知る'],
  ['kanri-choice', '売らずに「管理」する選択肢'],
];
const BLOG_INTENTS = [
  ['売るか迷っている', '売る・売らないの判断材料から', ['kaitori-chukai-1', 'kaitori-chukai-2', 'kanri-tsugi']],
  ['期限・税金が気になる', '期限のある手続きと税金の話', ['zeikin-6bai', 'sozoku-tokurei', 'jusho-henko-touki-gimuka']],
  ['空き家を管理したい', '遠方でも続ける管理の基本', ['kanri-kihon', 'kanri-souba', 'kanri-keiyaku']],
];
function blogIntro(posts) {
  const bySlug = {};
  posts.forEach((p) => { bySlug[postSlug(p)] = p; });
  const link = (slug) => bySlug[slug]
    ? `<a href="/blog/${encodeURIComponent(slug)}/" data-track="blog-intent-${esc(slug)}">${esc(bySlug[slug].title)}</a>` : '';
  const first3 = BLOG_FIRST3.filter(([s]) => bySlug[s]).map(([s, why], i) =>
    `<a class="cms-first3-item" href="/blog/${encodeURIComponent(s)}/" data-track="blog-first3-${esc(s)}"><span class="cms-first3-num">${i + 1}</span><span><b>${esc(bySlug[s].title)}</b><small>${esc(why)}</small></span></a>`).join('');
  const intents = BLOG_INTENTS.map(([t, sub, slugs]) => {
    const links = slugs.map(link).filter(Boolean);
    return links.length ? `<div class="cms-intent"><b>${esc(t)}</b><small>${esc(sub)}</small>${links.join('')}</div>` : '';
  }).join('');
  if (!first3 && !intents) return '';
  return `<div class="cms-guide"><img src="/assets/img/ailekun.webp" alt="エールくん" width="56" height="56" loading="lazy" decoding="async"><p>ぼく、エールくん。制度の名前で来た人へ。全部読まなくて大丈夫。期限と、次に誰へ聞くかだけ拾っていこう。</p></div>
${first3 ? `<h2 class="cms-h2" style="margin-top:8px">まず読む3本</h2><div class="cms-first3">${first3}</div>` : ''}
${intents ? `<h2 class="cms-h2">困りごとから選ぶ</h2><div class="cms-intents">${intents}</div>` : ''}
<h2 class="cms-h2">記事一覧</h2>`;
}

function blogIndex(posts, cats, areas) {
  return blogListPage({ title: '不動産コラム', h1: '不動産コラム',
    lead: '川西市を中心に、阪神北エリアの不動産売却・購入・空き家・相続・税金について、代表の宅地建物取引士が実務のポイントを分かりやすく解説するコラム一覧です。空き家管理シリーズや買取と仲介の比較など、売るかどうか決める前の判断材料になる記事をまとめています。', path: '/blog/', posts, cats, areas, current: '',
    crumb: 'コラム', noindex: !posts.length, intro: blogIntro(posts) });
}

// 関連記事: 同じ中分類 → 同じ大分類 → 同じエリア の順
function relatedPosts(p, posts) {
  const score = (x) => (p.catM && x.catM === p.catM ? 4 : 0) + (catOf(p) && catOf(x) === catOf(p) ? 2 : 0) + (p.areaCity && x.areaCity === p.areaCity ? 1 : 0)
    + (p.tags || []).filter((t) => (x.tags || []).includes(t)).length * 0.5;
  return posts.filter((x) => x.id !== p.id && score(x) > 0).sort((a, b) => score(b) - score(a) || (a.date < b.date ? 1 : -1)).slice(0, 4);
}

// GAS側の本文変換で見出し化されずに残った Markdown 見出し(## / ###)を、ビルド時に見出しタグへ変換する。
// 根本対応は CmsContent.gs 側の変換修正(GASデプロイが必要)。それまでの間、表示側で吸収する。
// コラム本文中の画像で alt が無い/空のものに付ける既知の図版alt（DriveファイルID→alt）
const BODY_IMG_ALTS = {
  '1Yoa30v60VpPifSUEpUvfzixhUkmEYpxl': '空き家売却の買取と仲介の違いを解説するイメージ',
  '15Mv1io2CLLTb2GXC4TC-EhjZXru9pxOC': '買取業者と仲介業者のメリット・デメリット比較のイメージ',
  '1uFXGi8CZUcTpwY20Xdtjs45FQgulHpRB': '空き家売却の相談先の選び方を解説するイメージ',
  '1UlnE4wS7T-idDhc0559vHwoXCEUNaOBZ': '北摂・京阪・東大阪エリアの空き家売却実績のイメージ',
};
function fixBodyHtml(html, fallbackTitle, resultCount) {
  let out = String(html || '')
    .replace(/(^|\n)[ \t]*###[ \t]+([^\n]+)/g, '$1<h3>$2</h3>')
    .replace(/(^|\n)[ \t]*##[ \t]+([^\n]+)/g, '$1<h2>$2</h2>');
  // 空figure除去(2026-12-26): シート本文に画像なしの <figure></figure> が残る記事
  // (sozoku-tokurei / zeikin-6bai)があったため、中身が空白だけのfigureは出さない。
  // img等の中身があるfigureには触れない。
  out = out.replace(/<figure[^>]*>\s*<\/figure>/gi, '');
  // 本文画像のsrcset(2026-12-26第89弾): 記事幅は最大720pxなのに800〜1280px原寸を
  // 読んでいた本文figure画像へ、-720版がある場合だけsrcset/sizesを付ける。
  out = out.replace(/<img([^>]*?)src="([^"]+)"([^>]*)>/gi, (m, pre, src, post) => {
    if (/srcset=/i.test(pre + post)) return m;
    const local = src.startsWith(SITE + '/') ? src.slice(SITE.length) : src;
    if (!local.startsWith('/assets/img/')) return m;
    const ss = fallbackSrcset(local, '(max-width: 760px) calc(100vw - 40px), 720px')
      .replaceAll('/assets/img/', SITE + '/assets/img/');
    return ss ? `<img${pre}src="${src}"${ss}${post}>` : m;
  });
  // 装飾絵文字→単色SVG(2026-12-26第10弾B): CMS本文の📞は再生成でも戻らない形に。
  out = out.split('📞').join('<svg class="ae-ic" style="width:1.05em;height:1.05em;vertical-align:-.14em;flex:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>');
  // 実記録と合わない実績表現の是正(2026-12-11 Taki指示): シート本文の「豊富な実績」は
  // 裏付けが弱いため、公開中の成約実績件数(自動計算)に置き換える。シート側が直れば不要。
  out = out.replace(/空き家売却・不動産売買の豊富な実績を積み重ねています。/g,
    '空き家売却・不動産売買の成約実績を、同意をいただいたものから公開しています' +
    (resultCount > 0 ? `（掲載分${resultCount}件）。` : '。'));
  // 固定資産税倍率の正確化(2026-12-25法務確定): 土地固定資産税は最大約4.2倍・都市計画税は
  // 最大約2.1倍、建物分は不変・家全体は土地と建物の割合次第。シート本文が旧文言の間は
  // ここで置換する(シート側も要修正)。引用・誤解を解く文脈の「6倍」は直後に正倍率を添えて残す。
  const TAX6_FIX = [
    // 記事冒頭リード(概要文と同文が本文にも入っている)
    ['「空き家は固定資産税が6倍になる」という話を聞いて不安になった方へ。結論から言うと、空き家になった瞬間に上がるわけではありません。上がる条件と時期、上がる前にできる対策を整理します。',
     '「空き家は固定資産税が6倍になる」という話を聞いて不安になった方へ。結論から言うと、空き家になった瞬間に上がるわけではありません。勧告を受けると土地部分が最大約4.2倍になる場合があります。建物分は変わらないため、家全体の上がり方は土地と建物の割合によって変わります。上がる条件と時期、対策を整理します。'],
    ['結論：6倍になるのは「勧告」を受けた翌年度から',
     '結論：土地部分が最大約4.2倍になるのは「勧告」を受けた翌年度から'],
    ['なぜ6倍になるのか（住宅用地特例の仕組み）',
     'なぜ土地部分が最大約4.2倍になるのか（住宅用地特例の仕組み）'],
    ['6倍になる前にできる対策', '税額が上がる前にできる対策'],
    ['固定資産税が最大6倍になるのは、市区町村から「特定空家等」に指定され、さらに「勧告」を受けた場合です。勧告を受けると、翌年度分から住宅用地の特例が適用されなくなり、土地の固定資産税が最大6倍（都市計画税は最大3倍）になります。',
     '土地部分の固定資産税が最大約4.2倍になるのは、市区町村から「特定空家等」（または「管理不全空家等」）に指定され、さらに「勧告」を受けた場合です。勧告を受けると、翌年度分から住宅用地の特例が適用されなくなり、土地部分の固定資産税が最大約4.2倍（都市計画税は最大約2.1倍）になります。建物分は変わらないため、家全体の上がり方は土地と建物の割合によって変わります。'],
    ['勧告を受けるとこの特例が外れ、軽減前の金額に戻るため、200㎡以下の土地では結果として最大6倍になります。なお、上がるのは土地の税額で、建物分の固定資産税は変わりません。',
     '勧告を受けるとこの特例が外れます。特例が外れた後の課税標準は評価額の70%を上限に計算されるため、200㎡以下の部分では土地部分の固定資産税が最大約4.2倍になります（負担調整により、上がり方が段階的になる場合があります）。なお、上がるのは土地の税額で、建物分の固定資産税は変わりません。そのため家全体の上がり方は土地と建物の割合によって変わります。'],
    ['200㎡以下の土地では結果として最大6倍になります。なお、上がるのは土地の税額で、建物分の固定資産税は変わりません。',
     '200㎡以下の部分では、土地部分の固定資産税が最大約4.2倍になります。なお、上がるのは土地の税額で、建物分の固定資産税は変わりません。そのため家全体の上がり方は土地と建物の割合によって変わります。'],
    ['Q. 空き家になったらすぐ6倍になりますか？', 'Q. 空き家になったらすぐ税金が上がりますか？'],
    ['Q. 6倍になるのは家と土地の両方ですか？', 'Q. 最大約4.2倍になるのは家と土地の両方ですか？'],
    ['土地の固定資産税だけです。建物分は変わりません。そのため実際の納税額全体が6倍になるわけではありません。',
     '土地部分の固定資産税だけです。建物分は変わりません。そのため家全体の上がり方は土地と建物の割合によって変わり、全体が6倍になるわけではありません。'],
    ['<strong>税額が最大6倍相当まで増える</strong>仕組み',
     '<strong>土地部分の税額が最大約4.2倍まで増える</strong>仕組み（建物分は変わらないため、家全体の上がり方は土地と建物の割合によって変わります）'],
    ['一律に6倍になるわけではありません。',
     '一律に6倍になるわけではありません。勧告を受けると土地部分が最大約4.2倍になる場合があります。建物分は変わらないため、家全体の上がり方は土地と建物の割合によって変わります。'],
    // 管理不全空家記事: 引用形「税金が6倍」の直後に正倍率を明記する
    ['単純に言い切ることはできません</strong>。',
     '単純に言い切ることはできません</strong>。勧告で特例が外れた場合に上がるのは土地部分で、固定資産税は最大約4.2倍、都市計画税は最大約2.1倍です。'],
  ];
  for (const [a, b] of TAX6_FIX) out = out.split(a).join(b);
  // 専門家「連携」表記の実態統一(2026-12-12 P0): 提携の裏付けがないため「ご紹介」表現へ。
  // 過去事例の叙述(「連携して対応しました」等)は事実記述として残す。
  const RENKEI_FIX = [
    ['必要に応じて司法書士・税理士・土地家屋調査士などの専門家とも連携し、',
     '必要に応じて司法書士・税理士・土地家屋調査士などの専門家をご紹介しながら、'],
    ['土地家屋調査士や建築士と連携し、', '土地家屋調査士や建築士をご紹介しながら、'],
    ['優良な専門業者と連携することで', '専門業者をご紹介することで'],
    ['空き家の売却実務と士業連携を熟知した専門家へ', '空き家の売却実務と士業へのご紹介の段取りを知る専門家へ'],
    ['連携する司法書士とともに相続登記の段取りからサポートいたします。',
     '司法書士をご紹介し、相続登記の段取りからサポートいたします。'],
  ];
  for (const [a, b] of RENKEI_FIX) out = out.split(a).join(b);
  // 誇大・断定表現の緩和(2026-12-12 visitor点検): シート本文が旧文言の間は置換する。
  const HYOGEN_FIX = [
    ['囲い込みゼロ', '囲い込みをしない売却'],
    ['「100% 依頼主側（売主様側）」に立つ', '依頼主側（売主様側）に立つ'],
    ['100%依頼主側に立つ', '依頼主側に立つ'],
    ['最も条件の良い買主様を公平に探します', '条件の良い買主様を探します'],
    ['買取で確実に手放す戦略', '買取で手放す戦略'],
    ['一番早く・効率的に解決へ進める場合が多い', '効率的に解決へ進められる場合が多い'],
    ['および近畿一円の空き家売却・売買のご相談', 'の空き家売却・売買のご相談'],
    ['相場の<strong>95〜100%前後</strong>を狙える', '相場の<strong>95〜100%前後</strong>を目指せる場合がある'],
    ['相場の95〜100%前後を狙える', '相場の95〜100%前後を目指せる場合がある'],
    ['近畿一円で数多くの空き家売却をお手伝いしてきた', '兵庫・大阪・京都を中心に空き家売却をお手伝いしてきた'],
  ];
  for (const [a, b] of HYOGEN_FIX) out = out.split(a).join(b);
  // kaitori-chukai-2是正(2026-12-26): 実績は成約17件(HP掲載分・2026年12月時点)に統一。
  // 「入口9割」は割合の根拠を確認できないため数値主張を削除/緩和。シート側も要修正。
  const KAITORI2_FIX = [
    ['手取り額を数百万円単位で変える<strong>「入口のコンサルティング」の具体策</strong>',
     '手取り額に影響する<strong>「入口のコンサルティング」の具体策</strong>'],
    ['<strong>川西市・北摂・京阪・東大阪エリアの解決実績12件とよくある質問</strong>',
     '<strong>川西市・北摂・京阪・東大阪エリアの成約17件（当社ホームページ掲載分・2026年12月時点）の実績とよくある質問</strong>'],
    ['1. 実は「出口」より「入口」が9割！空き家売却で本当に重要なコンサルティングとは',
     '1. 「出口」より先に「入口」を整える：空き家売却で大切なコンサルティングとは'],
    ['（掲載分17件）', '（成約17件・当社ホームページ掲載分・2026年12月時点）'],
  ];
  for (const [a, b] of KAITORI2_FIX) out = out.split(a).join(b);
  // 数字・主張の根拠監査(2026-12-26第9弾): 根拠未確認の割合・最上級・引用残骸を除去。シート側も要修正。
  const CLAIM_FIX = [
    ['が9割を占めると考えています', 'が大切だと考えています'],
    ['賃貸・売却・活用へ移るタイミングと「入口が9割」の理由', '賃貸・売却・活用へ移るタイミングと「入口の整理」が大切な理由'],
    ['<strong>「入口のコンサルティング」が9割</strong>だと考えています', '<strong>「入口のコンサルティング」</strong>が大切だと考えています'],
    ['[cite: 1]', ''],
    ['<strong>買取価格は相場の6〜7割程度</strong>に抑えられます', '<strong>買取価格は仲介で売る場合より低くなりやすい</strong>傾向があります'],
    ['相場の<strong>60〜75%前後</strong>になりやすい', '仲介で売る場合より低くなりやすい'],
    ['相場の<strong>95〜100%前後</strong>を目指せる場合がある', '相場に近い価格を目指せる場合がある'],
    ['最短数週間〜1ヶ月程度で早い', '買主探しが不要な分、早くなりやすい'],
    ['通常3ヶ月〜6ヶ月程度かかる', '買主が見つかるまで時間がかかる場合がある'],
    ['神崎郡市 川町', '神崎郡市川町'],
  ];
  for (const [a, b] of CLAIM_FIX) out = out.split(a).join(b);
  // 前編・後編の相互リンク是正(2026-12-26夜通し第58弾): シート本文のhref無し<a>で押せなかった。
  // あわせて後編紹介文の実績12件を成約17件(HP掲載分・2026年12月時点)に統一。シート側も要修正。
  const DEAD_LINK_FIX = [
    ['<a>▶ 後編の記事を読む</a>', '<a href="/blog/kaitori-chukai-2/">▶ 後編の記事を読む</a>'],
    ['<a>【前編】空き家売却は買取vs仲介どっちが得？</a>', '<a href="/blog/kaitori-chukai-1/">【前編】空き家売却は買取vs仲介どっちが得？</a>'],
    ['川西市・北摂・京阪・東大阪の売却実績12件とFAQ', '川西市・北摂・京阪・東大阪の成約17件（当社ホームページ掲載分・2026年12月時点）の実績とFAQ'],
  ];
  for (const [a, b] of DEAD_LINK_FIX) out = out.split(a).join(b);
  // kaitori-chukai-1/-2当社買取誤認防止(2026-12-26法務第3便): シート本文に無い間は補う(シート側も要修正)。二重挿入しない。
  const KAITORI_NOTE = '※この記事の「買取」は、買取業者に売る場合の話です。当社は買取業者ではなく、仲介として、買取業者の提示額と仲介で売った場合の手残りを並べてご説明します。';
  if (!out.includes(KAITORI_NOTE)) {
    out = out.replace('という疑問です。</p>', 'という疑問です。</p>\n<p>' + KAITORI_NOTE + '</p>');
    out = out.replace('ご納得いただける最善策を一緒に選びます。</li>', 'ご納得いただける最善策を一緒に選びます。</li>\n<li>' + KAITORI_NOTE + '</li>');
  }
  out = out.replace(/>(\s*)##\s+/g, '>$1');
  // 税制改正大綱(2026-12-20法務チェック条件付き可): シート本文が旧文言の間は置換する(シート側も要修正)。
  const TAX_OUTLINE_FIX = [
    ['この特例の現行期限は<strong>2027年12月31日</strong>までです。',
     'この特例の期限は、現行法では<strong>2027年12月31日</strong>までです（2026年12月18日の与党税制改正大綱では、2028年1月1日以後の売却について適用期限を4年延長する方針が示されています。法改正の成立前です）。'],
    ['旧耐震基準の時代に建てられた家が対象です。',
     '現行法では旧耐震基準の時代に建てられた家が対象です。2028年1月1日以後の売却については、平成13年12月31日以前に建築された建物まで対象を広げる方針が与党税制改正大綱に示されています（法改正の成立前で、建築時期・売却時期により控除額が2,000万円・1,500万円となる案です）。'],
  ];
  for (const [a, b] of TAX_OUTLINE_FIX) out = out.split(a).join(b);
  // 特例コラムの制度期限(2026-12-12法務チェック): 2027-12-31までの売却が対象。
  // シート本文に無い間はここで補う(シート側も要修正)。二重挿入しない。
  if (out.includes('期限：相続から3年を経過する年の12月31日まで') &&
      !out.includes('与党税制改正大綱では、2028年1月1日以後の売却について適用期限を4年延長')) {
    out = out.replace(/(放置している間に期限が切れるケースが一番もったいないパターンです。<\/p>)/,
      '$1\n  <p>あわせて、制度そのものにも期限があります。この特例の対象になるのは、現行法では<strong>2027年12月31日までの売却</strong>です（2026年12月18日の与党税制改正大綱では、2028年1月1日以後の売却について適用期限を4年延長する方針が示されています。法改正の成立前です）。相続から3年を経過する年の12月31日がそれより早い場合は、早い方が期限になります。</p>');
  }
  // 表ヘッダーの scope 明示(2026-12-26夜通し第26弾): 読み上げで列/行見出しを判別できる形に。
  // thead内=col、それ以外=row。シート本文に scope が無くても再生成で戻らない。
  out = out.replace(/<table\b[\s\S]*?<\/table>/gi, (tbl) => {
    const hm = tbl.match(/<thead\b[\s\S]*?<\/thead>/i);
    const addScope = (tag, scope) => /\bscope=/i.test(tag) ? tag : tag.replace(/<th\b/i, '<th scope="' + scope + '"');
    if (hm) {
      const head = hm[0].replace(/<th\b[^>]*>/gi, (t) => addScope(t, 'col'));
      const rest = tbl.slice(hm.index + hm[0].length).replace(/<th\b[^>]*>/gi, (t) => addScope(t, 'row'));
      return tbl.slice(0, hm.index) + head + rest;
    }
    let first = true;
    return tbl.replace(/<tr\b[\s\S]*?<\/tr>/gi, (row) => {
      const scope = (first && /<th\b/i.test(row) && !/<td\b/i.test(row)) ? 'col' : 'row';
      first = false;
      return row.replace(/<th\b[^>]*>/gi, (t) => addScope(t, scope));
    });
  });
  // lazy本文画像のdecoding(2026-12-26第92弾): 再生成でも非同期デコードを維持する。
  out = out.replace(/<img\b[^>]*>/gi, (tag) =>
    tag.includes('loading="lazy"') && !tag.includes('decoding=')
      ? tag.replace('loading="lazy"', 'loading="lazy" decoding="async"') : tag);
  // 本文画像の alt 補完：既知ID→文脈見出し→記事タイトルの順で決める（SEO/アクセシビリティ基礎）
  // あわせて実寸 width/height を補う（CLS対策、2026-12-26速度P1。表示寸法はCSSが決める）
  let lastHeading = '';
  return out.replace(/<h[23][^>]*>([\s\S]*?)<\/h[23]>|<img\b[^>]*>/gi, (m, htext) => {
    if (htext !== undefined) {
      lastHeading = htext.replace(/<[^>]+>/g, '').trim();
      return m;
    }
    const altM = m.match(/\balt\s*=\s*"([^"]*)"/i) || m.match(/\balt\s*=\s*'([^']*)'/i);
    if (altM && altM[1].trim()) return addImgDims(m);
    let alt = '';
    const idM = m.match(/[?&]id=([A-Za-z0-9_-]+)/) || m.match(/\/d\/([A-Za-z0-9_-]+)/);
    if (idM && BODY_IMG_ALTS[idM[1]]) alt = BODY_IMG_ALTS[idM[1]];
    else if (lastHeading) alt = '「' + lastHeading + '」のイメージ';
    else if (fallbackTitle) alt = '「' + String(fallbackTitle).trim() + '」のイメージ';
    if (!alt) return addImgDims(m);
    const safe = alt.replace(/"/g, '&quot;');
    if (altM) return addImgDims(m.replace(/\balt\s*=\s*"[^"]*"|\balt\s*=\s*'[^']*'/i, 'alt="' + safe + '"'));
    return addImgDims(m.replace(/<img\b/i, '<img alt="' + safe + '"'));
  });
}

// ---------- コラムのコメント（承認済みのみ表示＋投稿フォーム） ----------
function commentsSection(p, comments) {
  const list = (comments || []).map((c) => `<div class="cms-comment">
    <p class="cms-comment-head"><b>${esc(c.name || '匿名')}</b> <span>${esc(c.date || '')}</span></p>
    <p class="cms-comment-body">${esc(c.text).replace(/\n/g, '<br>')}</p>
    ${c.reply ? `<div class="cms-comment-reply"><p class="cms-comment-reply-label">AGEnt-YeLLからの返信</p><p>${esc(c.reply).replace(/\n/g, '<br>')}</p></div>` : ''}
  </div>`).join('\n');
  return `<section class="cms-comments" id="comments">
  <h2 class="cms-h2">コメント</h2>
  ${list || '<p class="cms-comments-none">まだコメントはありません。最初のコメントをお待ちしています。</p>'}
  <form class="cms-comment-form" id="cmtForm" novalidate>
    <p class="cms-comment-note">感想や質問をどうぞ。コメントは確認後に表示されます。個人情報（住所・電話番号など）は書かないでください。</p>
    <label>お名前（任意）<input type="text" id="cmtName" maxlength="20" placeholder="ニックネーム可"></label>
    <label>コメント<textarea id="cmtText" rows="4" maxlength="1000" required placeholder="この記事についての感想・質問"></textarea></label>
    <input type="text" id="cmtWebsite" name="website" style="display:none" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button type="submit" class="cms-comment-btn">コメントを送る</button>
    <p class="cms-comment-done" id="cmtDone" role="status" tabindex="-1" hidden>ありがとうございます。コメントを受け付けました。確認後にこのページへ表示されます。</p>
    <p class="cms-comment-err" id="cmtErr" role="alert" tabindex="-1" hidden>送信できませんでした。少し時間をおいてもう一度お試しください。</p>
  </form>
  <script>
  (function(){var t0=Date.now();var f=document.getElementById('cmtForm');if(!f)return;
  f.addEventListener('submit',function(ev){ev.preventDefault();
    var name=document.getElementById('cmtName').value.trim();
    var text=document.getElementById('cmtText').value.trim();
    var web=document.getElementById('cmtWebsite').value;
    var err=document.getElementById('cmtErr'),ta=document.getElementById('cmtText'),done=document.getElementById('cmtDone');
    if(!text){err.textContent='コメントを入力してください。';err.hidden=false;ta.setAttribute('aria-invalid','true');ta.setAttribute('aria-describedby','cmtErr');ta.focus();return;}
    ta.removeAttribute('aria-invalid');ta.removeAttribute('aria-describedby');err.hidden=true;
    fetch('${API}',{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain'},body:JSON.stringify({type:'comment',post:'${p.id}',name:name,text:text,website:web,elapsed:Date.now()-t0})})
    .then(function(){f.querySelectorAll('input,textarea,button').forEach(function(el){el.disabled=true;});done.hidden=false;err.hidden=true;done.focus();})
    .catch(function(){err.textContent='送信できませんでした。少し時間をおいてもう一度お試しください。';err.hidden=false;err.focus();});
  });})();
  </scr` + `ipt>
</section>`;
}


// 記事末尾の証拠ブロック: その記事のエリアの成約実績(声の引用は resultCard 内に含む)を最大2件＋実績一覧・エリアページへの導線。
// そのエリアの実績が無ければブロック自体を出さない
function postEvidenceHtml(p, allResults, reviewsByCase, areas) {
  if (!allResults || !allResults.length) return '';
  if (!p.areaCity) {
    // 一般記事(対応エリア全体向け): 特定の市に寄せず、対応エリアの実績を市をまたいで出す
    const seen = new Set(); const mine = [];
    for (const r of allResults) { if (!seen.has(r.city)) { seen.add(r.city); mine.push(r); } if (mine.length >= 2) break; }
    if (!mine.length) return '';
    return `<h2 class="cms-h2">対応エリアの成約実績</h2>
<div class="cms-grid">${mine.map((r) => resultCard(r, reviewsByCase)).join('\n')}</div>
<p class="cms-note"><a href="/results/">成約実績一覧を見る →</a>　<a href="/area/">対応エリアの一覧を見る →</a></p>`;
  }
  const mine = allResults.filter((r) => r.city === p.areaCity).slice(0, 2);
  if (!mine.length) return '';
  const area = (areas || []).find((a) => a.city === p.areaCity);
  return `<h2 class="cms-h2">${esc(p.areaCity)}の成約実績</h2>
<div class="cms-grid">${mine.map((r) => resultCard(r, reviewsByCase)).join('\n')}</div>
<p class="cms-note"><a href="/results/">成約実績一覧を見る →</a>${area ? `　<a href="/area/${esc(area.slug)}/">${esc(p.areaCity)}のエリア情報を見る →</a>` : ''}</p>`;
}

// 記事末尾の監修者ブロック: 全コラム共通。宅建士の実名＋免許番号で E-E-A-T / AI検索のエンティティ信号を担保する。
const AUTHOR_PERSON = { name: '瀧 幸治', jobTitle: '宅地建物取引士', url: SITE + '/staff/koji/' };
const AUTHOR_LICENSE = '兵庫県知事（1）第300618号';
function authorBlockHtml() {
  return `<aside class="cms-author" aria-label="監修者について">
  <p class="cms-author-label">監修</p>
  <p class="cms-author-name">${AUTHOR_PERSON.name}<span>（代表・${AUTHOR_PERSON.jobTitle}）</span></p>
  <p class="cms-author-org">合同会社エージェントエール<br>宅地建物取引業者 ${AUTHOR_LICENSE}</p>
  <p class="cms-author-link"><a href="/staff/koji/">代表プロフィールを見る →</a></p>
</aside>`;
}

// シリーズ記事の前後ナビ(内部リンク補強。単独リンクの少ない記事同士をつなぐ)
const POST_SERIES = [
  ['akiya-kanri-choice-01', 'akiya-kanri-kanrifuzen-02', 'akiya-kanri-kihon-03', 'akiya-kanri-souba-04',
   'akiya-kanri-keiyaku-05', 'akiya-kanri-souzokumae-06', 'akiya-kanri-tsugitte-07', 'akiya-kanri-kawanishi-matome-08'],
  ['akiya-kaitori-vs-chukai-01', 'akiya-kaitori-vs-chukai-02'],
];
function seriesNavHtml(p, posts) {
  const series = POST_SERIES.find((s) => s.includes(p.id));
  if (!series) return '';
  const i = series.indexOf(p.id);
  const byId = {}; posts.forEach((x) => { byId[x.id] = x; });
  const link = (id, label) => byId[id] ? `<a class="cms-chip" href="/blog/${encodeURIComponent(postSlug(byId[id]))}/">${label}：${esc(byId[id].title)}</a>` : '';
  const prev = i > 0 ? link(series[i - 1], '前の記事') : '';
  const next = i < series.length - 1 ? link(series[i + 1], '次の記事') : '';
  if (!prev && !next) return '';
  return `<nav aria-label="シリーズの前後の記事"><h2 class="cms-h2">シリーズの記事</h2><div class="cms-chips">${prev}${next}</div></nav>`;
}

// ---------- コラム → エリアページ導線(SEO 2026-12-11) ----------
// 記事末尾に、記事のエリア判定(areaCity/タグ/タイトル/概要/本文中の地名言及)に応じた
// /area/<slug>/ への文脈リンクを自動追加する。フッターの地名だけのリンクと違い、
// 「○○市の不動産売却・空き家査定と相場」という説明的なアンカーで張るのが狙い。
// 一般記事(対応エリア全体向け)を川西市固有に見せないため(AREA_SPECIFIC_POSTS の方針)、
// 言及の弱い記事は「お住まいのエリアで確認する」形で阪神北の中心エリアを並べる。
// リンク先は実在するエリアページだけに絞る(エリア廃止時のリンク切れ防止)。
const AREA_FALLBACK = [ // API の areas が取れないとき用(実在チェックで絞るので古くなっても安全)
  { slug: 'kawanishi', city: '川西市' }, { slug: 'inagawa', city: '猪名川町' },
  { slug: 'takarazuka', city: '宝塚市' }, { slug: 'itami', city: '伊丹市' },
  { slug: 'amagasaki', city: '尼崎市' }, { slug: 'kobe', city: '神戸市' },
  { slug: 'osaka', city: '大阪市' }, { slug: 'nishinomiya', city: '西宮市' },
  { slug: 'neyagawa', city: '寝屋川市' }, { slug: 'kyoto', city: '京都市' }, { slug: 'ikeda', city: '池田市' },
];
const AREA_CORE_SLUGS = ['kawanishi', 'itami', 'takarazuka', 'inagawa']; // 言及が弱い一般記事の補完先
const HOKUSETSU_SLUGS = ['kawanishi', 'inagawa', 'takarazuka', 'itami']; // 「北摂/阪神北」言及時の加点先

function areaPool(areas) {
  const src = (areas && areas.length) ? areas : AREA_FALLBACK;
  const seen = new Set();
  return src.filter((a) => {
    if (!a || !a.slug || !a.city || !/^[A-Za-z0-9-]+$/.test(a.slug) || seen.has(a.slug)) return false;
    seen.add(a.slug);
    return fs.existsSync(path.join(ROOT, 'area', a.slug, 'index.html'));
  });
}

// 記事に合うエリアを最大4件、関連の強い順に返す
function postAreaPicks(p, areas) {
  const pool = areaPool(areas);
  if (!pool.length) return [];
  const title = String(p.title || '');
  const summary = String(p.summary || '') + ' ' + String(p.seoDescription || '');
  const tags = (p.tags || []).map(String);
  const bodyText = String(p.bodyHtml || '').replace(/<[^>]+>/g, ' ');
  const count = (hay, needle) => (needle ? hay.split(needle).length - 1 : 0);
  const hokusetsu = /北摂|阪神北/.test(title + ' ' + tags.join(' ') + ' ' + bodyText);
  const orderOf = (slug) => { const i = AREA_FALLBACK.findIndex((a) => a.slug === slug); return i < 0 ? 99 : i; };
  const scored = pool.map((a) => {
    const stem = a.city.replace(/[市町]$/, '');
    // 「東大阪市」の言及を大阪市と誤認しないよう、大阪市判定では先に取り除く
    const scrub = (t) => (a.city === '大阪市' ? t.replace(/東大阪/g, '') : t);
    let s = 0;
    if (p.areaCity && p.areaCity === a.city) s += 100;
    if (tags.some((t) => scrub(t).includes(a.city) || scrub(t).includes(stem))) s += 50;
    if (scrub(title).includes(a.city)) s += 40;
    else if (stem && scrub(title).includes(stem)) s += 25;
    if (scrub(summary).includes(a.city)) s += 15;
    else if (stem && scrub(summary).includes(stem)) s += 8;
    s += Math.min(count(scrub(bodyText), a.city), 10) * 2;
    // 北摂加点は補完の優先付け程度に留める(本文で実際に言及された市を押しのけない)
    if (hokusetsu && HOKUSETSU_SLUGS.includes(a.slug)) s += 3;
    return { a, s };
  }).sort((x, y) => y.s - x.s || orderOf(x.a.slug) - orderOf(y.a.slug));
  const picks = scored.filter((x) => x.s >= 6).slice(0, 4).map((x) => x.a);
  for (const slug of AREA_CORE_SLUGS) {
    if (picks.length >= 4) break;
    const a = pool.find((x) => x.slug === slug);
    if (a && !picks.includes(a)) picks.push(a);
  }
  return picks;
}

function postAreaNavHtml(p, areas) {
  const picks = postAreaPicks(p, areas);
  if (!picks.length) return '';
  const primary = picks[0];
  const chips = picks.map((a) => `<a class="cms-chip" href="/area/${esc(a.slug)}/" data-track="post-to-area">${esc(a.city)}の不動産売却・空き家査定と相場</a>`).join('')
    + (fs.existsSync(path.join(ROOT, 'data', primary.slug, 'index.html'))
      ? `<a class="cms-chip" href="/data/${esc(primary.slug)}/" data-track="post-to-area-data">${esc(primary.city)}の地区別 坪単価・相場データ</a>` : '')
    + (primary.count > 0 ? `<a class="cms-chip" href="/blog/area/${esc(primary.slug)}/" data-track="post-to-area-blog">${esc(primary.city)}の空き家・相続コラム一覧</a>` : '')
    // 川西市が主エリアの記事のみ: 空き家受け皿と清和台データへの文脈リンク(2026-12-21。
    // コラム本文からの被リンクが無かったため、エリア導線の並びに追加)
    + (primary.slug === 'kawanishi'
      ? '<a class="cms-chip" href="/akiya/" data-track="post-to-akiya">川西市の空き家売却・相談</a>'
        + '<a class="cms-chip" href="/data/kawanishi/seiwadai-nishi/#landprice" data-track="post-to-seiwadai">清和台の坪単価・公示地価</a>'
      : '')
    + '<a class="cms-chip" href="/area/" data-track="post-to-area-index">対応エリアの一覧</a>';
  return `<nav aria-label="エリア別の相場・売却情報">
  <h2 class="cms-h2">お住まいのエリアの相場・売却情報</h2>
  <p class="cms-note" style="margin-bottom:0">売却や空き家の処分を考えるときは、物件のある市・町の相場感もあわせてご確認ください。そのエリアの相場の目安や、売却の進め方をエリアごとにまとめています。</p>
  <div class="cms-chips">${chips}</div>
</nav>`;
}

// 各節エールくん吹き出し: 既存見出しの言い換え1行（文字を増やさない。長い見出しは切れ目で短縮）
function eeruGuideText(heading) {
  let t = String(heading || '').replace(/<[^>]+>/g, '').trim()
    .replace(/^#+\s*/, '').replace(/^\d+[.．、]\s*/, '')
    .replace(/^(結論|まとめ)[:：]\s*/, '').replace(/（FAQ）/g, '').replace(/\(FAQ\)/g, '')
    .replace(/[「」『』]/g, '');
  if (t === 'まとめ') return '最後に、まとめよう。';
  if (t.includes('よくある質問')) return '気になる質問に答えるね。';
  if (t.length > 24) {
    const cut = t.slice(0, 24);
    const br = Math.max(cut.lastIndexOf('、'), cut.lastIndexOf('：'), cut.lastIndexOf('（'));
    t = (br >= 12 ? cut.slice(0, br) : cut) + '…';
  }
  return /[？?]$/.test(t) ? `「${t}」一緒に確認しよう。` : `「${t}」を見よう。`;
}
const eeruGuideHtml = (heading) =>
  `<div class="cms-guide cms-guide-sec"><img src="/assets/img/ailekun.webp" alt="エールくん" width="40" height="40" loading="lazy" decoding="async"><p>${esc(eeruGuideText(heading))}</p></div>`;
// FV主役数字カード（2026-12-26夜通し第7弾）: 本文に既にある数字だけをヒーロー直下に大きく出す。
// 新規の主張・法務文言は足さない。数字の意味は本文の表現のまま短く添える。
// 第10弾A(2026-12-26)で残り4本（kaitori-chukai-2/kanri-keiyaku/kanri-kihon/kanri-matome）も追加し全14本設置。
// 助成100万円は受付状況が築年数で異なるため「受付は要確認」を添える。本文の数字を直したらここも合わせて直すこと。
const NUM_CARDS = {
  'jusho-henko-touki-gimuka': [['2年以内', '住所・氏名の変更日から申請期限'], ['2028年', '3月31日が期限（施行前の変更）'], ['5万円以下', '怠った場合の過料の対象']],
  'kaitori-chukai-1': [['最大約4.2倍', '勧告で土地部分の固定資産税'], ['2027年', '3月31日が相続登記の猶予期限（既存物件）'], ['3,000万円', '空き家売却の特別控除（最大・要件あり）']],
  'kanri-choice': [['900万2千戸', '全国の空き家（2023年・過去最多）'], ['13.8%', '空き家率（過去最高）'], ['385万戸', '使い道未定の「その他の空き家」']],
  'kanri-fuzen': [['3,211件', '管理不全空家への指導（2025年3月31日時点）'], ['378件', '管理不全空家への勧告（同時点）'], ['最大約4.2倍', '勧告で土地部分の固定資産税']],
  'kanri-souba': [['4,400円', '公開月額の中央値（掲載46社）'], ['約2,750〜5,500円', '外から見る点検のみ（月1回）'], ['約6,600〜11,000円', '家の中の作業を含む（月1回）']],
  'kanri-sozokumae': [['23%', '相続前に対策していた世帯'], ['約1.5倍', '対策なしで空き家継続の割合'], ['57.9%', '空き家を手に入れた経緯「相続」']],
  'kanri-tsugi': [['40.6%', '「空き家のまま所有」の意向'], ['18.3%', '「売却」の意向'], ['7割超', '相続した空き家は1980年以前の建築']],
  'souzoku-tochi-kokko-kizoku': [['14,000円', '審査手数料（土地1筆あたり）'], ['20万円', '負担金（1筆ごとに基本）'], ['10年分', '負担金の算定（標準的な管理費用）']],
  'sozoku-tokurei': [['3,000万円', '譲渡所得から控除できる最大額'], ['2,000万円', '相続人が3人以上の場合の各人の控除額'], ['2027年', '12月31日までの売却が現行法の対象']],
  'kaitori-chukai-2': [['17件', '成約実績（HP掲載分・2026年12月時点）'], ['4項目', '入口の整理（手取りを左右する）'], ['3,000万円', '特別控除（適用条件あり）']],
  'kanri-keiyaku': [['3段階', '作業範囲（外観→敷地内→建物内）'], ['第7条', '鍵の管理方法（国交省契約書例）'], ['1週間以内', '作業報告の期限の例（翌日から）']],
  'kanri-kihon': [['3段階', '作業範囲（外観→敷地内→建物内）'], ['月1回', '定期管理サービスの活用例'], ['100万円', 'リフォーム助成上限・受付は要確認']],
  'kanri-matome': [['第1木曜', '川西市の無料相談会（毎月・1組30分）'], ['7団体', 'ひょうご空き家対策フォーラム'], ['100万円', 'リフォーム助成上限・受付は要確認']],
  'zeikin-6bai': [['最大約4.2倍', '土地部分の固定資産税'], ['最大約2.1倍', '土地部分の都市計画税'], ['翌年度', '勧告を受けた翌年度分から']],
};
function numCardsHtml(slug) {
  const cards = NUM_CARDS[slug];
  if (!cards) return '';
  const inner = cards.map(([big, cap]) =>
    `<div class="cms-num-card"><div class="cms-num-big${big.length > 7 ? ' cms-num-long' : ''}">${esc(big)}</div><p class="cms-num-cap">${esc(cap)}</p></div>`).join('');
  return `<div class="cms-num-grid" aria-label="この記事の主な数字">${inner}</div>`;
}
// 結論（第1節）直後の相談カード1つ: 本文中盤に次の一手を置く
function consultCardHtml(track = 'blog-consult') {
  return `<aside class="cms-consult-card" aria-label="相談のご案内">
  <div class="cms-guide cms-guide-sec"><img src="/assets/img/ailekun.webp" alt="エールくん" width="40" height="40" loading="lazy" decoding="async"><p>うちの場合はどうなる？と思ったら、相談だけでもどうぞ。</p></div>
  <div class="cms-consult-btns"><a class="cms-consult-line" href="https://liff.line.me/1645278921-kWRPP32q/?accountId=181zlaqz" target="_blank" rel="noopener" data-track="${track}-line">LINEで相談</a><a class="cms-consult-tel" href="tel:0727028043" data-track="${track}-tel">072-702-8043</a></div>
  <p class="cms-consult-note">電話の受付 月〜土 10:00〜19:00（日曜・祝日休み）／売る・売らないは話を聞いてからで大丈夫です</p>
</aside>`;
}

function blogPost(p, posts, cats, comments, allResults, reviewsByCase, areas) {
  const url = `/blog/${encodeURIComponent(postSlug(p))}/`;
  const catLink = catOf(p) ? (() => { const c = cats.find((x) => x.name === catOf(p)); return c && c.count > 0 ? `<a href="/blog/c/${esc(c.slug)}/">${esc(catOf(p))}</a>` : esc(catOf(p)); })() : '';
  const rel = relatedPosts(p, posts);
  // 目次（新64）: 本文の h2 に id を振り、2つ以上あれば目次ナビを自動生成する
  const tocHeads = [];
  const bodyHtml = fixBodyHtml(p.bodyHtml, p.title, (allResults || []).length).replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (m, attrs, inner) => {
    const text = inner.replace(/<[^>]+>/g, '').trim();
    if (!text || /\bid\s*=/.test(attrs)) return m;
    const id = 'sec-' + (tocHeads.length + 1);
    tocHeads.push([id, text]);
    return `<h2${attrs} id="${id}">${inner}</h2>`;
  });
  // アイキャッチと同一画像が本文冒頭にもある記事は重複表示を除去（Clarity死クリック・スクロール浪費対策 2026-12-12）
  let bodyDeduped = bodyHtml;
  if (p.image) {
    const imgPath = String(p.image).replace(/^https?:\/\/[^/]+/, '');
    bodyDeduped = bodyDeduped.replace(/<figure>\s*<img[^>]+src="([^"]+)"[^>]*>\s*<\/figure>/gi, (m, src) =>
      src.replace(/^https?:\/\/[^/]+/, '') === imgPath ? '' : m);
  }
  const tocHtml = tocHeads.length >= 2 ? `<nav class="cms-toc" aria-label="目次"><p class="cms-toc-title">目次</p><ol>${tocHeads.map((h) => `<li><a href="#${h[0]}">${esc(h[1])}</a></li>`).join('')}</ol></nav>` : '';
  // 結論（第1節）直後に相談カード1つ＋本文各節の見出し直下にエールくん吹き出し1行
  let bodyWithGuide = bodyDeduped;
  const sec2At = bodyWithGuide.search(/<h2 id="sec-2">/);
  bodyWithGuide = sec2At >= 0
    ? bodyWithGuide.slice(0, sec2At) + consultCardHtml() + '\n  ' + bodyWithGuide.slice(sec2At)
    : bodyWithGuide + '\n  ' + consultCardHtml();
  bodyWithGuide = bodyWithGuide.replace(/<h2 id="sec-\d+">([\s\S]*?)<\/h2>/gi,
    (m, inner) => m + '\n  ' + eeruGuideHtml(inner));
  const main = `<article class="cms-article">
  <p class="cms-crumb"><a href="/">トップ</a> ＞ <a href="/blog/">コラム</a>${catLink ? ` ＞ ${catLink}` : ''} ＞ ${esc(p.title)}</p>
  <div class="cms-post-meta"><span class="cms-cat">${esc([catOf(p), p.catM, p.catS].filter(Boolean).join(' / '))}</span>
    <time datetime="${p.date}">${jpDate(p.date)}</time>
    ${p.updatedAt && p.updatedAt !== p.date ? `<span>更新 <time datetime="${p.updatedAt}">${jpDate(p.updatedAt)}</time></span>` : ''}
    ${p.author ? `<span>執筆：${esc(p.author)}</span>` : ''}</div>
  <h1>${esc(p.title)}</h1>
  <!--EERU-INTENT--><div class="cms-guide"><img src="/assets/img/ailekun.webp" alt="エールくん" width="56" height="56" loading="lazy" decoding="async"><p>${String(postSlug(p)).startsWith('kanri-') ? 'ぼく、エールくん。売らずに持つなら、管理の続け方が大事だよね。費用と頼める範囲を順に見よう。' : 'ぼく、エールくん。この制度、“うちは当てはまる？”が一番気になるよね。条件と期限、専門家に聞く境目を順に見よう。'}</p></div><!--/EERU-INTENT-->
  ${numCardsHtml(postSlug(p))}
  ${p.image ? `<img class="cms-eyecatch" src="${esc(p.image)}"${fallbackSrcset(p.image.startsWith(SITE + '/') ? p.image.slice(SITE.length) : p.image, '(max-width: 760px) calc(100vw - 40px), 720px')} alt="${esc(p.title)}"${dimAttr(p.image)} fetchpriority="high" referrerpolicy="no-referrer">` : ''}
  ${tocHtml}
  ${bodyWithGuide}
  ${(p.tags || []).length ? `<div class="cms-tags">${p.tags.map((t) => `<span>#${esc(t)}</span>`).join('')}</div>` : ''}
  ${postLpLink(p)}
  ${postTaxLink(p)}
  <div class="cms-cta">
    <p style="margin-bottom:8px;font-weight:700">不動産のご相談は、お気軽に</p>
    <a href="/form/" data-track="blog-end-form">無料でAI査定</a>
    <a class="alt" href="/taiken/" data-track="blog-end-taiken">体験査定をはじめる</a>
    <a class="alt" href="tel:0727028043" data-track="blog-end-tel">072-702-8043</a>
  </div>
  ${seriesNavHtml(p, posts)}
  ${postEvidenceHtml(p, allResults, reviewsByCase, areas)}
  ${postAreaNavHtml(p, areas)}
  ${authorBlockHtml()}
  ${commentsSection(p, comments)}
  ${rel.length ? `<h2 class="cms-h2">あわせて読みたい</h2><div class="cms-grid">${rel.map((x) => postCard(x)).join('\n')}</div>` : ''}
</article>`;
  const crumbs = [['AGEnt-YeLL', '/'], ['コラム', '/blog/']];
  const c = cats.find((x) => x.name === catOf(p));
  if (c && c.count > 0) crumbs.push([c.name, `/blog/c/${c.slug}/`]);
  crumbs.push([p.title, url]);
  const ld = [
    crumbLd(crumbs),
    { '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: p.seoDescription,
      datePublished: p.date, dateModified: p.updatedAt || p.date, mainEntityOfPage: SITE + url,
      image: [p.image || SITE + '/assets/og.png'], ...(catOf(p) ? { articleSection: catOf(p) } : {}), ...((p.tags || []).length ? { keywords: p.tags.join(',') } : {}),
      author: { '@type': 'Person', name: AUTHOR_PERSON.name, jobTitle: AUTHOR_PERSON.jobTitle, url: AUTHOR_PERSON.url,
        worksFor: { '@type': 'Organization', '@id': SITE + '/#business', name: '合同会社エージェントエール', url: SITE + '/', identifier: AUTHOR_LICENSE } },
      publisher: { '@type': 'Organization', '@id': SITE + '/#business', name: '合同会社エージェントエール', url: SITE + '/', logo: { '@type': 'ImageObject', url: SITE + '/assets/img/logo.png' } } },
  ];
  // FAQのリッチリザルトは Google が2026年5月に廃止したため、FAQPage の自動付与は行わない(Q&A本文自体は読者向けに残る)。
  return page({ title: `${p.title}｜${ORG}`, desc: p.seoDescription, path: url, image: p.image, ld, main, type: 'article', polish: true });
}

// ---------- 口コミ ----------
// 法務・個人情報優先の差し替え（2026-12-12 Claude法務チェック、記録: research/lp-legal-fixes-2026-12-12.md）
// シート側の原文が残っていても、生成時に必ずこの形にする（再生成で戻らないためのガード）。
// L様スタッフ返信: 「売れない物はありませんので」→「売り方を一緒に考えて精一杯やらせていただきます!!」、
// お客様個人情報（第一号のお客様・20代・アパレル・東京大阪を行き来する実業家）は削除。
function legalSafeReply(reply) {
  return String(reply || '')
    .replace(/弊社の記念すべき第一号のお客様です！\n?/g, '')
    .replace(/初めてお会いした時、20代という若さに驚きました。[^\n]*実業家です。/g, '')
    .replace(/売れない物はありませんので精一杯やらせていただきます/g, '売り方を一緒に考えて精一杯やらせていただきます');
}
const stars = (n) => n >= 1 && n <= 5 ? '★'.repeat(n) + '☆'.repeat(5 - n) : '';
// 声の抜粋（2026-12-12）: 90字で機械的に切ると文の途中で途切れるため、句点（。！？）で文単位に切る。
// 原文は改変しない。省略したときは「…」を付け、呼び出し側で /voice/ の全文へリンクする。
function voiceExcerpt(text, max) {
  const limit = max || 90;
  const t = String(text || '').trim();
  if (t.length <= limit) return { text: t, truncated: false };
  const head = t.slice(0, limit);
  const idx = Math.max(head.lastIndexOf('。'), head.lastIndexOf('！'), head.lastIndexOf('？'));
  if (idx >= 29) return { text: head.slice(0, idx + 1), truncated: true };
  // 最初の文自体が長い場合は、次の句点まで伸ばす（上限170字。超える場合のみ従来どおり切る）
  const next = t.slice(limit).search(/[。！？]/);
  if (next >= 0 && limit + next < 170) return { text: t.slice(0, limit + next + 1), truncated: limit + next + 1 < t.length };
  return { text: head, truncated: true };
}
const excerptHtml = (text) => { const e = voiceExcerpt(text); return esc(e.text) + (e.truncated ? '…' : ''); };
// 口コミの成約紐づけ表示（2026-12-12 Taki確認済みの3件のみ。地区＋種別まで、価格・年月は出さない）
// シート（口コミ）が正本で、ラベルに地区・種別が入っていないため、生成側でここだけ補完する。
// 西岡様・OT様は紐づけ未確認のため推定表示しない。シート側に項目ができたらそちらへ移す。
const VOICE_DEAL_LABEL = {
  '川西市のK様': '川西市南花屋敷の土地',
  'K様': '川西市南花屋敷の土地',
  '寺田モータース様': '尼崎市大庄西町の戸建',
  'L様': '中古タウンハウス',
};
const voiceDealLabel = (label) => VOICE_DEAL_LABEL[String(label || '').trim()] || '';
const voiceLabelHtml = (label) => {
  const deal = voiceDealLabel(label);
  return esc(label || '') + (deal ? `<span style="display:block;font-size:12.5px;color:var(--muted,#5a5a6a);font-weight:500;margin-top:2px">${esc(deal)}</span>` : '');
};
function reviewHtml(r, dealByCase, dealByResult) {
  const deal = (r.caseId && dealByCase ? dealByCase[r.caseId] : null) || (r.resultId && dealByResult ? dealByResult[r.resultId] : null);
  const dealLabel = voiceDealLabel(r.label);
  return `<article class="vc rv">
  ${r.kind ? `<span class="vc-kind">${esc(String(r.kind).replace(/様$/, ''))}</span>` : ''}
  ${stars(r.rating) ? `<div class="vc-stars"><a href="#review-form" title="口コミを投稿する">${stars(r.rating)}</a></div>` : ''}
  <p class="vc-text">${esc(r.text).replace(/\n/g, '<br>')}</p>
  <div class="vc-meta"><div class="vc-who">${voiceLabelHtml(r.label)}${r.date ? `<span>${jpDate(r.date)} 投稿</span>` : ''}</div></div>
  ${r.reply ? `<div class="vc-reply"><b>AGEnt-YeLLより：</b>${esc(legalSafeReply(r.reply)).replace(/\n/g, '<br>')}</div>` : ''}
  ${deal ? `<a href="/results/" style="display:block;margin-top:10px;padding:10px 12px;border:1.5px solid var(--border);border-radius:10px;font-size:13.5px;text-decoration:none;color:inherit">成約事例：${esc(deal.city)}${esc(deal.town)}・${esc(deal.type)}${dealLabel ? '' : `・成約価格 <b>${Number(deal.priceMan || 0).toLocaleString('ja-JP')}万円</b>`}</a>` : ''}
</article>`;
}

// ---------- 記事 → 集客用LP への本文リンク（導線マップの穴「ブログ記事→LPへの本文リンクなし」の解消） ----------
const POST_LP = {
  'sozoku-akiya-tokurei': ['/akiya/', '相続した実家、置いたままのほうが高くつくことも', '特例の期限・相続人が遠方の場合の進め方・相続した家の成約事例をまとめています。'],
  'akiya-kaitori-vs-chukai-01': ['/lp/kaitori/', '空き家の買取、仲介との違いは“手残り”で比べる', '買取が向く条件と、当社が成約させてきた訳あり物件の実績を見る。'],
  'akiya-kaitori-vs-chukai-02': ['/lp/kaitori/', '空き家の買取、仲介との違いは“手残り”で比べる', '買取が向く条件と、当社が成約させてきた訳あり物件の実績を見る。'],
  'akiya-koteishisanzei-6bai': ['/lp/zeikin/', '土地の固定資産税が“最大約4.2倍”になるのは、どんな家か', 'リスクチェック・持ち続けるコスト・地区相場・成約実績で、判断材料をまとめています。'],
};
function postLpLink(p) {
  const x = POST_LP[p.id];
  if (!x) return '';
  return `<a class="cms-lp-link" href="${x[0]}" data-track="post-to-lp"><span>この記事を読んだ方へ</span><b>${esc(x[1])} →</b><small>${esc(x[2])}</small></a>`;
}
// 税金・制度カテゴリ(/blog/c/tax/)は被リンク最少のため、税に触れる記事から文脈リンクを張る
// (agentyell-seo-rank スキル: 被リンク最少ページへ文脈リンク。機械的な一括挿入はしない)
const POST_TAX_LINK = {
  'akiya-koteishisanzei-6bai': '固定資産税の特例が外れる条件とあわせて、売却時の税金・制度も確認しておくと判断がぶれません。',
  'sozoku-akiya-tokurei': '3,000万円特例以外の税金・制度（固定資産税・相続登記など）も、売る前にまとめて確認できます。',
  'akiya-kanri-kanrifuzen-02': '管理不全空家と固定資産税の関係に加え、売却時の税金・制度もあわせて確認できます。',
};
function postTaxLink(p) {
  const x = POST_TAX_LINK[p.id];
  if (!x) return '';
  return `<p style="font-size:15px;line-height:1.95">${esc(x)}<a href="/blog/c/tax/" data-track="post-to-tax-cat">税金・制度のコラム一覧</a>をご覧ください。税金の判断は税理士・税務署へご相談ください。</p>`;
}

// ---------- 成約実績一覧 ----------
// タグチップ・訳あり集計は scripts/result-tags.js に集約（/results/・トップ・LP で同じ判定を使い、件数をずらさない）
// ただし /results/ のカードチップは従来の表示（キーワード9種・従来順）を維持する。LP 側の広い条件タグはここには出さない
const { tagLabels, isWakeari, countTags } = require('./result-tags');
const RESULT_CHIPS = ['再建築不可', '相続', '空き家', 'リフォームあり', '私道負担', '狭小地', '借地', '事故物件', '遠方在住'];
const resultTags = (r) => { const ls = tagLabels(r); return RESULT_CHIPS.filter((k) => ls.includes(k)); };
// 成約地区の地区別データページへの文脈リンク(agentyell-seo-rank: 実績ページから地区データへ)。
// 地区ページが実在する町名だけ。町名の前方一致で判定し、無ければ出さない。
const RESULT_DISTRICT = [
  ['清和台西', '/data/kawanishi/seiwadai-nishi/', '清和台（清和台西・清和台東）の坪単価・土地相場'],
  ['清和台東', '/data/kawanishi/seiwadai-higashi/', '清和台東の坪単価・土地相場'],
  ['西多田', '/data/kawanishi/nishitada/', '西多田の坪単価・土地相場'],
  ['南花屋敷', '/data/kawanishi/minami-hanayashiki/', '南花屋敷の坪単価・土地相場'],
  ['多田院', '/data/kawanishi/tadain/', '多田院の坪単価・土地相場'],
];
const resultDistrictHtml = (r) => {
  const hit = RESULT_DISTRICT.find((x) => String(r.town || '').startsWith(x[0]));
  return hit ? `<p style="font-size:14px;line-height:1.8;margin:10px 0 0">この地区の相場は、<a href="${hit[1]}" data-track="results-to-district">${esc(hit[2])}</a>で国土交通省の実取引データから確認できます。</p>` : '';
};

/* 成約カード題名の型: 「所在地の種別」（例: 川西市 清和台西一丁目のマンション）。
   APIのtitleが所在地のみで返る場合に種別が落ちるドリフトを防ぐ（2026-12-26 夜通し続き）。 */
function cardTitle(r, place) {
  const t = String(r.title || '').trim();
  const type = String(r.type || '').trim();
  if (!t) return type ? place + 'の' + type : place;
  if (type && !t.includes(type) && t.startsWith(place)) return t + 'の' + type;
  return t;
}
function resultCard(r, reviewsByCase, h) {
  const H = h || 'h3';
  const ym = String(r.date || '').match(/^(\d{4})-(\d{2})/);
  const ymText = ym ? `${ym[1]}年${parseInt(ym[2], 10)}月` : '';
  const place = [r.city, r.town].filter(Boolean).join(' ');
  const isMansion = r.type === 'マンション';
  const areaVal = isMansion ? (r.senyu || r.bldg) : r.bldg;
  const areaLabel = isMansion ? '専有面積' : '建物面積';
  let sellPeriod = '';
  if (r.listDate && r.date) {
    const d1 = Date.parse(r.listDate), d2 = Date.parse(r.date);
    if (!isNaN(d1) && !isNaN(d2)) {
      const diff = Math.round((d2 - d1) / 86400000);
      if (diff === 0) sellPeriod = '即日';
      else if (diff > 0) sellPeriod = `${diff}日`;
    }
  }
  const stationText = r.station ? String(r.station) + (r.dist ? `（直線約${num(r.dist)}m）` : '') : '';
  const floorText = r.floor ? `${r.floor}階` + (r.totalFloors ? `／全${r.totalFloors}階` : '') : '';
  const specs = [
    ['所在地', place],
    ['マンション名', r.mansionName || ''],
    ['土地面積', r.land ? `${num(r.land)}㎡` : ''],
    [areaLabel, areaVal ? `${num(areaVal)}㎡` : ''],
    ['間取り', r.layout || ''],
    ['所在階', floorText],
    ['建築年', r.builtYear ? `${r.builtYear}年` : ''],
    ['構造', r.structure || ''],
    ['管理費', r.kanrihi ? `月${num(r.kanrihi)}円` : ''],
    ['修繕積立金', r.shuzen ? `月${num(r.shuzen)}円` : ''],
    ['現況', r.genkyo || ''],
    ['最寄駅', stationText],
    ['売却期間', sellPeriod],
    ['私道負担', r.shidoFutan ? `${num(r.shidoFutan)}㎡` : ''],
  ].filter((x) => x[1]).map((x) => `<li><b>${x[0]}</b>${esc(x[1])}</li>`).join('');
  const pm = String(r.priceText || '').match(/^([\d,]+)(.*)$/);
  const priceHtml = pm ? `<span class="rs-price-num">${esc(pm[1])}</span><span class="rs-price-unit">${esc(pm[2])}</span>` : esc(r.priceText);
  const rv = r.caseNo && reviewsByCase ? reviewsByCase[r.caseNo] : null;
  const v = rv ? { rating: rv.rating, text: rv.text, label: rv.label } : r.voice;
  const voice = v ? `<div class="rs-voice">お客様の声（抜粋${stars(v.rating) ? '・' + esc(stars(v.rating)) : ''}）：「${excerptHtml(v.text)}」<span> ― ${voiceLabelHtml(v.label)}</span><br><a href="/voice/">お客様の声の全文を見る →</a></div>` : '';
  const tags = resultTags(r);
  const tagsHtml = tags.length ? `<div class="rs-tags">${tags.map((t) => `<span class="rs-tag">${esc(t)}</span>`).join('')}</div>` : '';
  const hitokoto = r.hitokoto ? `<p class="rs-hitokoto">「${esc(r.hitokoto)}」</p>` : '';
  return `<article class="cms-card rs-card" data-city="${esc((r.city || '').replace('神崎郡市','神崎郡市川町'))}" data-type="${esc(r.type || '')}" data-tags="${esc(tagLabels(r).join('|'))}">
  ${r.photo ? `<div class="cms-card-img"><img src="${esc(r.photo)}" alt="${esc(place)}の成約事例の写真" loading="lazy" decoding="async"></div>` : ''}
  <div class="cms-card-body">
    <div class="rs-badges"><span class="cms-badge sold">成約済</span>${r.type ? `<span class="rs-badge">${esc(r.type)}</span>` : ''}${ymText ? `<span class="rs-badge">${ymText}成約</span>` : ''}</div>
    ${tagsHtml}
    <${H}>${esc(cardTitle(r, place))}</${H}>
    ${hitokoto}
    <div class="rs-price"><span class="rs-price-label">成約価格</span>${priceHtml}</div>
    <ul class="cms-specs">${specs}</ul>
    ${r.note ? `<div class="rs-point"><b>ポイント</b>${esc(r.note)}</div>` : ''}
    ${resultDistrictHtml(r)}
    ${voice}
  </div>
</article>`;
}

// 数字の帯: すべて実績データから自動計算する(ハードコードしない)
// 金額の合計は出さない。強みは「売りにくい条件でも売れた件数」で示す(根拠は note 内のキーワード実在のみ)
function resultsStats(list) {
  const wakeari = list.filter((r) => isWakeari(r)).length;
  const cities = new Set(list.map((r) => r.city).filter(Boolean));
  const years = list.map((r) => String(r.date || '').slice(0, 4)).filter((y) => /^\d{4}$/.test(y)).sort();
  const period = years.length ? (years[0] === years[years.length - 1] ? `${years[0]}年` : `${years[0]}年〜${years[years.length - 1]}年`) : '';
  const items = [
    ['成約実績', `${list.length}<small>件</small>`],
    ['訳あり・売りにくい条件の実績', `${wakeari}<small>件</small>`],
    ['成約した市・町', `${cities.size}<small>市町</small>`],
  ];
  if (period) items.push(['実績の期間', period]);
  return `<div class="rs-stats">${items.map((x) => `<div class="rs-stat"><div class="rs-stat-num">${x[1]}</div><div class="rs-stat-label">${x[0]}</div></div>`).join('')}</div>`;
}

// 種別内訳バー＋エリア/種別/条件の絞り込み。件数はすべて実績データから計算し、価格分布は出さない（景表法チェック前）。
function resultsPanel(list) {
  const countBy = (key) => { const m = new Map(); list.forEach((r) => { const v = r[key]; if (v) m.set(v, (m.get(v) || 0) + 1); }); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
  const types = countBy('type'), cities = countBy('city');
  const conds = countTags(list).slice().sort((a, b) => b.count - a.count);
  const barClass = { '戸建': 'rs-bar-kodate', '土地': 'rs-bar-tochi', 'マンション': 'rs-bar-mansion' };
  const opts = (rows) => rows.map(([v, n]) => `<option value="${esc(v)}">${esc(v)}（${n}件）</option>`).join('');
  return `<section class="rs-panel" aria-label="成約実績の内訳と絞り込み">
    <h2 class="rs-panel-title">成約${list.length}件（当社ホームページ掲載分・2026年12月時点）の内訳</h2>
    <div class="rs-bars" role="img" aria-label="種別内訳：${types.map(([v, n]) => `${esc(v)}${n}件`).join('、')}">
      ${types.map(([v, n]) => `<div class="rs-bar-row"><span class="rs-bar-label">${esc(v)}</span><span class="rs-bar-track"><span class="rs-bar ${barClass[v] || 'rs-bar-kodate'}" style="width:${Math.max(4, Math.round(n / list.length * 100))}%"></span></span><b>${n}件</b></div>`).join('\n      ')}
    </div>
    <form class="rs-filter" id="rs-filter">
      <label>エリア（市・町）<select id="rs-city" data-track="results-filter-city"><option value="">すべて（${list.length}件）</option>${opts(cities)}</select></label>
      <label>種別<select id="rs-type" data-track="results-filter-type"><option value="">すべて（${list.length}件）</option>${opts(types)}</select></label>
      <label>条件<select id="rs-tag" data-track="results-filter-tag"><option value="">すべて（${list.length}件）</option>${conds.map((t) => `<option value="${esc(t.label)}">${esc(t.label)}（${t.count}件）</option>`).join('')}</select></label>
      <button type="button" id="rs-reset">絞り込みを戻す</button>
    </form>
    <p class="rs-filter-count" id="rs-count" role="status" aria-live="polite">${list.length}件を表示しています</p>
    <p class="rs-filter-empty" id="rs-empty" hidden>この組み合わせの掲載実績はありません。絞り込みを戻してご覧ください。</p>
  </section>`;
}

// 条件タグ補助の図解カード。事例カードの物件写真枠には入れず、絞り込みパネルの下に独立セクションとして置く。
// 図には「イメージ図（実物件の写真ではありません）」が焼き込み済みで、直上にも誤認防止注記を置く。
// 共有名義・残置物・相続登記未了は掲載実績の条件タグに無いため、件数や実績とは結び付けない（相談ページへの案内のみ）。
function resultsConditionCards() {
  return `<style>.rs-cond{margin:0 0 28px}.rs-cond-title{font-size:19px;line-height:1.55;color:#0f2660;margin:0 0 6px}.rs-cond-note{font-size:14px;line-height:1.8;color:#444;margin:0 0 14px}.rs-cond-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}.rs-cond-card{display:block;border:1.5px solid #d9e1ef;border-radius:14px;overflow:hidden;background:#fff;text-decoration:none;color:#0f2660}.rs-cond-card img{display:block;width:100%;height:auto;aspect-ratio:3/2}.rs-cond-cap{display:flex;justify-content:space-between;align-items:center;gap:6px;min-height:48px;padding:8px 10px;font-size:15px;font-weight:700;white-space:nowrap}.rs-cond-cap b{color:#c93366;font-size:17px}@media(min-width:760px){.rs-cond-grid{grid-template-columns:repeat(4,1fr)}}.rs-panel-title{font-size:20px}.rs-cond-title{font-size:21px;border-left:4px solid #c93366;padding-left:10px}.cms-wrap>.cms-h2{font-size:21px}#rs-grid .cms-card-body h3{font-size:16.5px;color:#0f2660}</style>
  <section class="rs-cond" aria-labelledby="rs-cond-title">
    <h2 class="rs-cond-title" id="rs-cond-title">売りにくい条件のイメージ図</h2>
    <p class="rs-cond-note">図は条件の説明用イメージで、成約事例の物件写真ではありません。各事例の条件はカードのタグをご覧ください。押すと条件別の相談ページへ進みます。</p>
    <div class="rs-cond-grid">
      <a class="rs-cond-card" href="/akiya/saikenchiku-fuka/" data-track="results-condition-saikenchiku" aria-label="再建築不可の相談ページへ"><img src="/assets/img/results-condition-saikenchiku.webp" alt="再建築不可のイメージ図（実物件の写真ではありません）" width="1200" height="800" loading="lazy" decoding="async"><span class="rs-cond-cap">再建築不可<b aria-hidden="true">→</b></span></a>
      <a class="rs-cond-card" href="/akiya/kyoyu-meigi/" data-track="results-condition-kyoyu" aria-label="共有名義の相談ページへ"><img src="/assets/img/results-condition-kyoyu.webp" alt="共有名義のイメージ図（実物件の写真ではありません）" width="1200" height="800" loading="lazy" decoding="async"><span class="rs-cond-cap">共有名義<b aria-hidden="true">→</b></span></a>
      <a class="rs-cond-card" href="/akiya/zanchibutsu/" data-track="results-condition-zanchibutsu" aria-label="残置物ありの相談ページへ"><img src="/assets/img/results-condition-zanchibutsu.webp" alt="残置物ありのイメージ図（実物件の写真ではありません）" width="1200" height="800" loading="lazy" decoding="async"><span class="rs-cond-cap">残置物あり<b aria-hidden="true">→</b></span></a>
      <a class="rs-cond-card" href="/akiya/sozoku-touki-miryo/" data-track="results-condition-sozoku-miryo" aria-label="相続登記未了の相談ページへ"><img src="/assets/img/results-condition-sozoku-miryo.webp" alt="相続登記未了のイメージ図（実物件の写真ではありません）" width="1200" height="800" loading="lazy" decoding="async"><span class="rs-cond-cap">相続登記未了<b aria-hidden="true">→</b></span></a>
    </div>
  </section>`;
}

function resultsPage(list, reviewsByCase, props) {
  const main = `<section class="rs-hero">
  <div class="rs-hero-in">
    <p class="rs-hero-label">Track Record</p>
    <h1>売れないと言われた家にも、<br>理由がある。</h1>
    <p class="rs-hero-sub">理由が分かれば、売り方は変えられます。<br>AGEnt-YeLLがお手伝いした成約実績の一部をご紹介します。</p>
    <p class="rs-hero-rep"><img src="/assets/img/koji-rep.jpg" srcset="/assets/img/koji-rep-252.webp 252w, /assets/img/koji-rep-336.webp 336w, /assets/img/koji-rep.jpg 504w" sizes="(max-width: 640px) 132px, 240px" alt="代表 瀧幸治" width="504" height="672"><span>代表　瀧幸治（宅地建物取引士）</span></p>
    <p class="rs-hero-note">※掲載は売主様・買主様の同意をいただいたもののみ。所在地は町名までとし、番地は掲載していません。</p>
  </div>
</section>
${list.length ? resultsStats(list) : ''}
<div class="cms-wrap">
  <p class="cms-crumb"><a href="/">トップ</a> ＞ 成約実績</p>
  ${list.length ? `${resultsPanel(list)}${resultsConditionCards()}\n  <div class="cms-grid" id="rs-grid">${list.map((r) => resultCard(r, reviewsByCase, 'h3')).join('\n')}</div><script>
(function(){var cards=[].slice.call(document.querySelectorAll('.rs-card'));var city=document.getElementById('rs-city'),type=document.getElementById('rs-type'),tag=document.getElementById('rs-tag'),count=document.getElementById('rs-count'),empty=document.getElementById('rs-empty');if(!cards.length||!city)return;function apply(){var n=0;cards.forEach(function(c){var ok=(!city.value||c.dataset.city===city.value)&&(!type.value||c.dataset.type===type.value)&&(!tag.value||(c.dataset.tags||'').split('|').indexOf(tag.value)>=0);c.hidden=!ok;if(ok)n++;});count.textContent=n+'件を表示しています';empty.hidden=n!==0;}[city,type,tag].forEach(function(el){el.addEventListener('change',apply);});document.getElementById('rs-reset').addEventListener('click',function(){city.value='';type.value='';tag.value='';apply();});apply();})();
</script>` : '<div class="cms-empty">成約実績は準備中です。</div>'}
  ${props && props.filter((x) => x.status !== '成約済').length ? `<h2 class="cms-h2">現在販売中の物件</h2><div class="cms-chips">${props.filter((x) => x.status !== '成約済').map((x) => `<a class="cms-chip" href="/sell/${encodeURIComponent(x.id)}/">${esc(x.name)}（${esc(x.priceText)}）</a>`).join('')}</div>` : ''}
  <div class="cms-cta">
    <p style="margin-bottom:8px;font-weight:700">あなたの家も、まずは無料で概算価格を</p>
    <a href="/form/" data-track="results-end-form">無料でAI査定</a>
    <a class="alt" href="/taiken/" data-track="results-end-taiken">体験査定をはじめる</a>
    <a class="alt" href="tel:0727028043" data-track="results-end-tel">072-702-8043</a>
  </div>
  <div style="margin-top:28px;background:#f4f7fc;border:1.5px solid var(--border,#d9e1ef);border-radius:14px;padding:22px;text-align:center">
    <p style="font-weight:700;margin-bottom:8px">AGEnt-YeLLで売却・購入された方へ</p>
    <p style="font-size:14px;line-height:1.9;margin-bottom:14px">よろしければ、率直なご感想をお聞かせください。いただいた声は、掲載の許可を確認したうえで「お客様の声」に載せます。相談だけされた方のご感想も歓迎です。特典・謝礼はありません。星の数や内容の指定もありません。良かった点も気になった点も、自由にお書きください。</p>
    <a href="/voice/#review-form" data-track="results-voice-request" style="display:inline-block;background:#fff;border:2px solid var(--navy,#1c3b8c);color:var(--navy,#1c3b8c);font-weight:700;padding:11px 24px;border-radius:999px;text-decoration:none">お客様の声を投稿する →</a>
    <p style="font-size:13px;line-height:1.8;margin:14px 0 0;color:#555">Googleの口コミはGoogleマップ上にそのまま公開され、当社が内容を選んだり消したりすることはありません。</p>
    <a href="https://g.page/r/CRshGtYBdqaQECE/review" target="_blank" rel="noopener" data-track="results-google-review" style="display:inline-block;background:#fff;border:2px solid var(--navy,#1c3b8c);color:var(--navy,#1c3b8c);font-weight:700;padding:11px 24px;border-radius:999px;text-decoration:none;margin:6px 0 0">Google口コミを投稿する →</a>
  </div>
</div>`;
  return page({
    title: '売れないと言われた家にも、理由がある。｜成約実績｜AGEnt-YeLL',
    desc: '「売れないと言われた家にも、理由がある。」AGEnt-YeLLの成約実績一覧です。川西市を拠点に兵庫・大阪・京都を中心に対応し、同意が得られた戸建て・土地・マンションの実績だけを掲載。再建築不可・相続・空き家など売りにくい条件の事例も含みます。',
    path: '/results/',
    ld: [crumbLd([['AGEnt-YeLL', '/'], ['成約実績', '/results/']])],
    main,
    polish: true,
  });
}

// ---------- トップページ用・成約実績ストリップ（ヒーロー直下） ----------
// 数字は /results/ と同じ実績データから自動計算する。実績が無ければ空文字（ストリップ自体を出さない）
function topResultsStrip(list, reviewsByCase, reviews) {
  if (!list || !list.length) return '';
  const total = list.length;
  const wake = list.filter((r) => isWakeari(r)).length;
  const pickHtml = list.slice(0, 2).map((r) => {
    const ym = String(r.date || '').match(/^(\d{4})-(\d{2})/);
    const ymText = ym ? `${ym[1]}年${parseInt(ym[2], 10)}月成約` : '';
    const place = [r.city, r.town].filter(Boolean).join(' ');
    return `<div class="trs-item">
      <p class="trs-item-place">${esc(place)}${r.type ? `<span class="trs-item-type">${esc(r.type)}</span>` : ''}</p>
      <p class="trs-item-price"><span>成約価格</span><strong>${esc(r.priceText)}</strong></p>
      ${ymText ? `<p class="trs-item-date">${ymText}</p>` : ''}
    </div>`;
  }).join('');
  // 声は「実績にひも付く声 → シードの声 → 口コミの先頭」の順で1件だけ
  let v = null;
  for (const r of list) {
    const rv = r.caseNo && reviewsByCase ? reviewsByCase[r.caseNo] : null;
    if (rv && rv.text) { v = { rating: rv.rating, text: rv.text, label: rv.label }; break; }
    if (r.voice && r.voice.text) { v = r.voice; break; }
  }
  if (!v && reviews) { const rv = reviews.find((x) => x.text); if (rv) v = { rating: rv.rating, text: rv.text, label: rv.label }; }
  const voiceHtml = v ? `<blockquote class="trs-voice">
      ${stars(v.rating) ? `<p class="trs-voice-stars" aria-hidden="true">${stars(v.rating)}</p>` : ''}
      <p class="trs-voice-text">「${excerptHtml(v.text)}」</p>
      ${v.label ? `<cite class="trs-voice-who">${voiceLabelHtml(v.label)}</cite>` : ''}
      <p style="margin:8px 0 0;font-size:13px"><a href="/voice/" data-track="top-voice-full" style="font-weight:700;color:var(--navy)">お客様の声の全文を見る →</a>　<a href="/voice/#review-form" data-track="top-voice-request" style="font-weight:700;color:var(--navy)">ご利用いただいた方はご感想を投稿する →</a></p>
    </blockquote>` : '';
  return `<section class="trs" aria-label="成約実績" data-section="results">
  <div class="trs-in">
    <div class="trs-stats">
      <p class="trs-eyebrow">成約実績</p>
      <p class="trs-badge">成約実績 <b>${total}</b>件（掲載分）</p>
      <p class="trs-nums"><span>うち<b>${wake}</b>件は訳あり・売りにくい条件でした</span></p>
      <a class="trs-more" href="/results/">成約実績を見る →</a>
      <a class="trs-more" href="/lp/urenai/">売れないと言われた家の相談 →</a>
      <a class="trs-more" href="/lp/norikae/">販売中なのに売れない家の原因診断 →</a>
    </div>
    <div class="trs-items">${pickHtml}</div>
    ${voiceHtml}
  </div>
</section>`;
}

// ---------- /akiya/ 用・成約実績カード3件（トップと同じ実績データから。声は出さない） ----------
function akiyaResultsCards(list) {
  if (!list || !list.length) return '';
  return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin:22px 0;text-align:left">' +
    list.slice(0, 3).map((r) => {
      const ym = String(r.date || '').match(/^(\d{4})-(\d{2})/);
      const ymText = ym ? `${ym[1]}年${parseInt(ym[2], 10)}月成約` : '';
      const place = [r.city, r.town].filter(Boolean).join(' ');
      return `<div style="border:1.5px solid var(--border,#e3e6ee);border-radius:14px;padding:16px;background:#fff"><p style="margin:0 0 6px;font-weight:800;color:var(--navy-d,#0F2660)">${esc(place)}${r.type ? `<span style="margin-left:8px;font-size:12px;font-weight:700;color:#666">${esc(r.type)}</span>` : ''}</p><p style="margin:0;font-size:14px">成約価格 <strong style="font-size:20px;color:var(--navy-d,#0F2660)">${esc(r.priceText)}</strong></p>${ymText ? `<p style="margin:6px 0 0;font-size:13px;color:#666">${ymText}</p>` : ''}</div>`;
    }).join('') + '</div>';
}

// ---------- /akiya/ 用・成約実績カード3件（トップと同じ実績データから。声は出さない） ----------
function akiyaResultsCards(list) {
  if (!list || !list.length) return '';
  return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin:22px 0;text-align:left">' +
    list.slice(0, 3).map((r) => {
      const ym = String(r.date || '').match(/^(\d{4})-(\d{2})/);
      const ymText = ym ? `${ym[1]}年${parseInt(ym[2], 10)}月成約` : '';
      const place = [r.city, r.town].filter(Boolean).join(' ');
      return `<div style="border:1.5px solid var(--border,#e3e6ee);border-radius:14px;padding:16px;background:#fff"><p style="margin:0 0 6px;font-weight:800;color:var(--navy-d,#0F2660)">${esc(place)}${r.type ? `<span style="margin-left:8px;font-size:12px;font-weight:700;color:#666">${esc(r.type)}</span>` : ''}</p><p style="margin:0;font-size:14px">成約価格 <strong style="font-size:20px;color:var(--navy-d,#0F2660)">${esc(r.priceText)}</strong></p>${ymText ? `<p style="margin:6px 0 0;font-size:13px;color:#666">${ymText}</p>` : ''}</div>`;
    }).join('') + '</div>';
}

// ---------- sitemap ----------
function updateSitemap(props, posts, cats, areas, hasResults) {
  // sitemap.xml はインデックス化し、本体は sitemap-main.xml が対象。
  // 地区用は sitemap-districts.xml(bake-data が生成)。広告LPは載せない。
  const f = 'sitemap-main.xml';
  let x = rd(f);
  x = x.replace(/\s*<!-- cms:start -->[\s\S]*?<!-- cms:end -->/, '');
  const today = new Date().toISOString().slice(0, 10);
  const urls = (posts.length ? [`<url><loc>${SITE}/blog/</loc><lastmod>${today}</lastmod><priority>0.7</priority></url>`] : [])
    .concat(hasResults ? [`<url><loc>${SITE}/results/</loc><lastmod>${today}</lastmod><priority>0.6</priority></url>`] : [])
    .concat((cats || []).filter((c) => c.count > 0).map((c) => `<url><loc>${SITE}/blog/c/${c.slug}/</loc><lastmod>${today}</lastmod><priority>0.5</priority></url>`))
    .concat((areas || []).filter((a) => a.count > 0).map((a) => `<url><loc>${SITE}/blog/area/${a.slug}/</loc><lastmod>${today}</lastmod><priority>0.5</priority></url>`))
    .concat(posts.map((p) => `<url><loc>${SITE}/blog/${encodeURIComponent(postSlug(p))}/</loc><lastmod>${p.updatedAt || p.date}</lastmod><priority>0.6</priority></url>`))
    .concat(props.filter((p) => p.status !== '成約済').map((p) => `<url><loc>${SITE}/sell/${encodeURIComponent(p.id)}/</loc><lastmod>${p.updatedAt || today}</lastmod><priority>0.6</priority></url>`));
  x = x.replace('</urlset>', `  <!-- cms:start -->\n  ${urls.join('\n  ')}\n  <!-- cms:end -->\n</urlset>`);
  wr(f, x);
}

// ---------- 実行 ----------
(async () => {
  prepareOut();
  loadTemplate();
  const log = [];
  let props = null, posts = null, reviews = null, cats = [], areas = [];
  try { props = (await getJson('properties')).items.filter(safeId); } catch (e) { log.push('物件の取得に失敗(今のページを使用): ' + e.message); }
  try { posts = (await getJson('posts', '&full=1')).items.filter(safeId); } catch (e) { log.push('ブログの取得に失敗(今のページを使用): ' + e.message); }
  // Drive直リンク画像は未ログイン訪問者に表示されないため、自サイト配置済みのものはURLを差し替える(2026-12-11)
  const LOCAL_IMG = {
    '1Yoa30v60VpPifSUEpUvfzixhUkmEYpxl': '/assets/img/blog-kaitori-vs-chukai-01-eyecatch.webp',
    '15Mv1io2CLLTb2GXC4TC-EhjZXru9pxOC': '/assets/img/blog-kaitori-vs-chukai-01-body.webp',
    '1uFXGi8CZUcTpwY20Xdtjs45FQgulHpRB': '/assets/img/blog-kaitori-vs-chukai-02-eyecatch.webp',
    '1UlnE4wS7T-idDhc0559vHwoXCEUNaOBZ': '/assets/img/blog-kaitori-vs-chukai-02-body.webp',
  };
  const fixDriveImg = (s) => typeof s === 'string'
    ? s.replace(/https:\/\/drive\.google\.com\/thumbnail\?id=([\w-]+)(?:&(?:amp;)?sz=[\w]+)?/g,
        (m, id) => {
          if (LOCAL_IMG[id]) return SITE + LOCAL_IMG[id];
          const local = `/assets/img/blog-drive/${id}.webp`;
          return fs.existsSync(path.join(ROOT, local)) ? SITE + local : m;
        })
    : s;
  if (posts) posts.forEach((p) => {
    p.slug = SLUG_MAP[p.id] || p.id;
    p.image = fixDriveImg(p.image);
    p.bodyHtml = fixDriveImg(p.bodyHtml);
    // 本文・説明文中の旧記事URL/旧カテゴリURLを新URLに統一
    const fixOldUrls = (t) => {
      if (typeof t !== 'string') return t;
      for (const [oldId, newSlug] of Object.entries(SLUG_MAP)) t = t.split(`/blog/${oldId}/`).join(`/blog/${newSlug}/`);
      for (const [oldId, newSlug] of Object.entries(CAT_SLUG_MAP)) t = t.split(`/blog/c/${oldId}/`).join(`/blog/c/${newSlug}/`);
      return t;
    };
    p.bodyHtml = fixOldUrls(p.bodyHtml);
    // 本文中の旧ドメイン(www)/旧URL(/contact/)リンクはリダイレクト先を指すため、正規URLへ統一する
    // (Ahrefs Site Audit 2026-12-11「リダイレクト先へリンク」対策。シート側も要修正)
    if (typeof p.bodyHtml === 'string') {
      p.bodyHtml = p.bodyHtml
        .replace(/https:\/\/www\.agentyell\.jp\/contact\//g, SITE + '/form/')
        .replace(/https:\/\/www\.agentyell\.jp(?=[\/"'\s<]|$)/g, SITE);
    }
    if (DESC_FIX[p.id]) p.seoDescription = DESC_FIX[p.id];
    if (TITLE_FIX[p.id]) p.title = TITLE_FIX[p.id];
    if (SUMMARY_FIX[p.id]) p.summary = SUMMARY_FIX[p.id];
    p.seoDescription = fixOldUrls(p.seoDescription);
    if (!AREA_SPECIFIC_POSTS.has(p.id)) {
      p.areaCity = ''; // 一般記事は川西市タグを外す(エリア一覧・チップ・証拠ブロックに効く)
      if (Array.isArray(p.tags)) p.tags = p.tags.filter((t) => !String(t).startsWith('川西市'));
    }
    // 更新日が公開日より前の記事は公開日に丸める(dateModified<datePublished の不整合対策)
    if (p.updatedAt && p.date && p.updatedAt < p.date) p.updatedAt = p.date;
  });
  try { cats = (await getJson('categories')).items.filter((c) => /^[A-Za-z0-9-]+$/.test(c.slug)); cats.forEach((c) => { c.slug = CAT_SLUG_MAP[c.slug] || c.slug; }); } catch (e) { log.push('カテゴリの取得に失敗(分類ページなし): ' + e.message); }
  try { areas = (await getJson('areas')).items.filter((a) => /^[A-Za-z0-9-]+$/.test(a.slug)); } catch (e) { log.push('エリアの取得に失敗(エリアページなし): ' + e.message); }
  let resultsApi = null;
  try { resultsApi = (await getJson('results')).items; } catch (e) { log.push('成約実績の取得に失敗: ' + e.message); }
  // 市名の表記ゆれを正規化する（APIの「川辺郡猪名川町」をエリア側の「猪名川町」に合わせる。
  // 実績一覧・トップ・エリアページ・LP のすべてに効くよう、取得直後に一括で直す）
  if (resultsApi) { const { normalizeCityName } = require('./build-lp'); resultsApi.forEach((r) => { r.city = normalizeCityName(r.city); }); }
  try { reviews = (await getJson('reviews')).items; } catch (e) { log.push('口コミの取得に失敗(今のページを使用): ' + e.message); }

  // 成約実績×お客様の声のリンク(案件番号でひも付け)。ブログ記事の証拠ブロックでも使うため、記事生成より前に構築する
  const dealByCase = {}, reviewsByCase = {};
  (resultsApi || []).forEach((r) => { if (r.caseNo) dealByCase[r.caseNo] = r; });
  (reviews || []).forEach((r) => { if (r.caseId) reviewsByCase[r.caseId] = r; });
  // 実績番号(J-xxx)での紐づけも引けるようにする(過去の実績は案件番号が無いため。2026-12-08 中バッチ #35)
  const dealByResult = {}, reviewsByResult = {};
  (resultsApi || []).forEach((r) => { if (r.id) dealByResult[r.id] = r; });
  (reviews || []).forEach((r) => { if (r.resultId && !reviewsByResult[r.resultId]) reviewsByResult[r.resultId] = r; });
  // 成約実績の手動シード(市別)。一覧ページとエリアページで共用する
  let seedMap = {};
  try { seedMap = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'assets', 'data', 'results.json'), 'utf8')); } catch (e) { seedMap = {}; }
  const seedCount = Object.values(seedMap).reduce((n, a) => n + (Array.isArray(a) ? a.length : 0), 0);
  // 成約実績: 手動ファイル(results.json)を土台に、APIのHP公開分をマージする
  let resultsMap = null, allResults = null;
  if (resultsApi) {
    resultsMap = JSON.parse(JSON.stringify(seedMap));
    const slugOf = {};
    areas.forEach((a) => { slugOf[a.city] = a.slug; });
    const apiEntryOf = (r) => {
      const typeDisp = String(r.type || '').replace(/[（(]土地と建物[）)]/, '');
      const title = typeDisp + (r.town ? '（' + r.town + '）' : '') + (r.land ? ' / ' + r.land + '㎡' : '');
      return { typeDisp, title, price: Number(r.priceMan || 0).toLocaleString('ja-JP') + '万円' };
    };
    resultsApi.forEach((r) => {
      const slug = slugOf[r.city];
      if (!slug) return;
      const { title, price } = apiEntryOf(r);
      const ym = String(r.date || '').match(/^(\d{4})-(\d{2})/);
      const desc = r.note || (ym ? ym[1] + '年' + parseInt(ym[2], 10) + '月に成約しました。' : '成約しました。');
      const entry = { title: title, desc: desc, price: price, caseNo: r.caseNo || '' };
      resultsMap[slug] = resultsMap[slug] || [];
      if (!resultsMap[slug].some((x) => x.price === entry.price && x.title === entry.title)) resultsMap[slug].push(entry);
    });
    log.push('成約実績(API) ' + resultsApi.length + '件');
    // 成約実績一覧ページ用(エリア外の実績も含め全件。シードと重なるAPI分はAPI側を優先)
    const cityOfSlug = {};
    areas.forEach((a) => { cityOfSlug[a.slug] = a.city; });
    allResults = resultsApi.map((r) => {
      const { typeDisp } = apiEntryOf(r);
      return { city: r.city || '', town: r.town || '', date: r.date || '', priceText: Number(r.priceMan || 0).toLocaleString('ja-JP') + '万円',
        priceMan: Number(r.priceMan || 0), slug: slugOf[r.city] || '',
        type: typeDisp, land: r.land, bldg: r.bldg, builtYear: r.builtYear || null, note: r.note || '', caseNo: r.caseNo || '', hitokoto: r.hitokoto || '', voice: null, image: '',
        senyu: r.senyu || null, mansionName: r.mansionName || '', layout: r.layout || '', structure: r.structure || '',
        station: r.station || '', dist: r.dist || null, shidoFutan: r.shidoFutan || null,
        tags: Array.isArray(r.tags) ? r.tags : [], listDate: r.listDate || '',
        id: r.id || '', floor: r.floor || '', totalFloors: r.totalFloors || '',
        kanrihi: r.kanrihi || null, shuzen: r.shuzen || null, genkyo: r.genkyo || '',
        photo: (Array.isArray(r.photos) && r.photos[0]) || '',
        title: [r.city, r.town].filter(Boolean).join(' ') + (typeDisp ? 'の' + typeDisp : '') };
    });
    Object.keys(seedMap).forEach((slug) => {
      (seedMap[slug] || []).forEach((s) => {
        const dup = resultsApi.some((r) => slugOf[r.city] === slug && (() => { const e = apiEntryOf(r); return e.price === s.price && e.title === s.title; })());
        if (dup) return;
        allResults.push({ city: cityOfSlug[slug] || '', town: '', date: '', priceText: s.price || '',
          priceMan: Number(String(s.price || '').replace(/[^\d]/g, '')) || 0, slug,
          type: '', land: null, bldg: null,
          senyu: 0, mansionName: '', layout: '', structure: '', station: '', dist: 0, shidoFutan: 0, tags: [], listDate: '',
          id: '', floor: '', totalFloors: '', kanrihi: null, shuzen: null, genkyo: '', photo: '',
          note: s.desc || '', caseNo: s.caseNo || '', title: s.title || '', voice: s.voice || null, image: s.image || '' });
      });
    });
    allResults.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    // 声の解決: 案件番号で引けない実績は、実績番号(J-xxx)で紐づいた声を voice に流し込む
    // (カード・トップ帯・地区ページなど、既存の表示側はすべて voice を見れば済むように)
    allResults.forEach((r) => {
      if (r.voice) return;
      if (r.caseNo && reviewsByCase[r.caseNo]) return; // 案件番号の声はカード側が優先表示する
      const rv = r.id && reviewsByResult[r.id];
      if (rv) r.voice = { rating: rv.rating, text: rv.text, label: rv.label };
    });
  }

  if (props) {
    wr('sell/index.html', inject(rd('sell/index.html'), 'PROPERTIES', sellListHtml(props)));
    props.filter((p) => p.status !== '成約済').forEach((p) => wr(`sell/${p.id}/index.html`, propDetail(p, areas)));
    log.push(`物件 ${props.length}件`);
  }
  if (posts) {
    // カテゴリ・エリアの記事数は、公開中の記事から数え直す(APIの数と食い違わないように)
    cats.forEach((c) => { c.count = posts.filter((p) => catOf(p) === c.name).length; });
    areas.forEach((a) => { a.count = posts.filter((p) => p.areaCity === a.city).length; });
    wr('blog/index.html', blogIndex(posts, cats, areas));
    // カテゴリページの本文（薄さ対策）: テーマ内訳と関連ページへの導線を、実データ（記事数・中分類）から生成する
    const CAT_RELATED = {
      akiya: [['空き家売却のご相談ページ', '/akiya/'], ['相続した実家の売却', '/akiya/'], ['成約実績の一覧', '/results/']],
      tax: [['固定資産税のリスクチェック', '/tools/tax-check/'], ['空き家の固定資産税が上がるリスク（土地部分は最大約4.2倍）', '/lp/zeikin/'], ['成約実績の一覧', '/results/']],
    };
    cats.filter((c) => c.count > 0).forEach((c) => {
      const cps = posts.filter((p) => catOf(p) === c.name);
      const midNames = (c.mids || []).filter((m) => m.count > 0).map((m) => m.name);
      const rel = CAT_RELATED[c.slug] || [['無料AI査定', '/form/'], ['成約実績の一覧', '/results/']];
      const intro = `<section>
  <h2 class="cms-h2">${esc(c.name)}について</h2>
  <p style="font-size:15px;line-height:1.95">${esc(c.name)}に関するコラムを${cps.length}本公開しています。${midNames.length ? `テーマは${midNames.map(esc).join('・')}です。` : ''}記事は、川西市を中心に阪神北エリアで不動産売却を手がける合同会社エージェントエールの代表（宅地建物取引士）が、実務で実際に相談を受ける内容をもとに解説しています。</p>
  <div class="cms-chips">${rel.map((r) => `<a class="cms-chip" href="${r[1]}">${esc(r[0])}</a>`).join('')}</div>
</section>`;
      wr(`blog/c/${c.slug}/index.html`, blogListPage({
        title: `${c.name}のコラム`, h1: `${c.name}のコラム`, lead: `${c.name}に関する不動産コラムの一覧です。川西市・伊丹市をはじめ阪神北エリアで売却・相続・空き家にお悩みの方へ、合同会社エージェントエールの代表（宅地建物取引士）が、制度の仕組みと、実務で実際に相談を受けるポイントや注意点を分かりやすく解説します。`, path: `/blog/c/${c.slug}/`,
        posts: cps, cats, areas, current: 'c:' + c.slug, crumb: `<a href="/blog/">コラム</a> ＞ ${esc(c.name)}`, mids: c.mids, intro }));
    });
    areas.filter((a) => a.count > 0).forEach((a) => {
      // エリア別コラム一覧 → エリアページ本体への導線(実在するページだけ張る)
      const areaLinks = [];
      if (fs.existsSync(path.join(ROOT, 'area', a.slug, 'index.html'))) areaLinks.push([`${a.city}の不動産売却・空き家査定と相場`, `/area/${a.slug}/`]);
      if (fs.existsSync(path.join(ROOT, 'data', a.slug, 'index.html'))) areaLinks.push([`${a.city}の地区別 坪単価・相場データ`, `/data/${a.slug}/`]);
      // AI引用・検索から来た人を悩み別ページへ案内する（2026-12-14）。広告専用LPにはリンクしない。
      const worryLinks = [['相続した実家をどうするか迷っている', '/akiya/', 'sozoku'], ['空き家を置いたままになっている', '/akiya/', 'akiya'], ['売れない・他社で断られた家がある', '/lp/urenai/', 'urenai']];
      const intro = areaLinks.length ? `<section>
  <h2 class="cms-h2">${esc(a.city)}で売却を考えている方へ</h2>
  <p style="font-size:15px;line-height:1.95">${esc(a.city)}の相場の目安や売却の進め方は、エリアページにまとめています。コラムとあわせてご覧ください。${a.slug === 'kawanishi' ? '清和台（清和台西・清和台東）の坪単価と近隣地区との比較は、<a href="/data/kawanishi/seiwadai-nishi/" data-track="blog-area-to-seiwadai">清和台の坪単価・土地相場</a>で国土交通省の実取引データから確認できます。' : ''}</p>
  <div class="cms-chips">${areaLinks.map((r) => `<a class="cms-chip" href="${r[1]}" data-track="blog-area-to-area">${esc(r[0])}</a>`).join('')}</div>
  <p style="font-weight:700;font-size:16px;margin:18px 0 8px">次に気になることは？</p>
  <div class="cms-chips">${worryLinks.map((r) => `<a class="cms-chip" href="${r[1]}" data-track="blog-area-worry-${r[2]}">${esc(r[0])}</a>`).join('')}</div>
  <p style="font-size:13.5px;line-height:1.8;color:#555;margin:6px 0 0">売るかどうか決めていなくても大丈夫です。まずは状況に合うページで、進め方だけ確認してください。</p>
</section>` : '';
      const isKawanishi = a.slug === 'kawanishi';
      wr(`blog/area/${a.slug}/index.html`, blogListPage({
        title: isKawanishi ? '川西市の空き家売却・相続コラム｜相談窓口・相場・売り方' : `${a.city}の不動産コラム`, h1: isKawanishi ? '川西市の空き家売却・相続コラム' : `${a.city}の不動産コラム`, lead: isKawanishi ? '川西市で空き家・相続した実家を売る前に。相談窓口と補助制度、地区の相場、仲介・買取・解体の売り方の選び方を、川西市火打の宅地建物取引士がまとめています。売るかどうか決めていなくても相談できます。' : `${a.city}の不動産（売却・購入・空き家・相続・暮らし）に関するコラムの一覧です。${a.city}の相談窓口や補助制度、地域の相場感など、地元で空き家や実家の処分・売却を考えるときに役立つ情報を、川西市火打に拠点を置く合同会社エージェントエールがまとめています。`, path: `/blog/area/${a.slug}/`,
        posts: posts.filter((p) => p.areaCity === a.city), cats, areas, current: 'a:' + a.slug, crumb: `<a href="/blog/">コラム</a> ＞ ${esc(a.city)}`, intro }));
    });
    const commentsByPost = {};
    for (const p of posts) {
      try { commentsByPost[p.id] = (await getJson('comments', '&post=' + encodeURIComponent(p.id))).items; }
      catch (e) { commentsByPost[p.id] = []; log.push('コメント取得に失敗(' + p.id + '): ' + e.message); }
    }
    posts.forEach((p) => wr(`blog/${postSlug(p)}/index.html`, blogPost(p, posts, cats, commentsByPost[p.id], allResults, reviewsByCase, areas)));
    log.push(`ブログ ${posts.length}件`);
  }
  if (reviews) {
    // 承認済み口コミ0件のときは空状態文を出す（voice/index.html の静的表示と同期。裏付けのない声で埋めない）
    const REVIEWS_EMPTY = '<p class="voice-empty" style="grid-column:1/-1;background:#fff;border:1.5px dashed var(--border);border-radius:12px;padding:28px 22px;text-align:center;font-size:15px;line-height:1.9;color:var(--muted)">現在、掲載の許可をいただいたお客様の声はまだありません。<br>いただいた声は、ご本人に掲載の許可を確認したうえで、こちらに掲載します。</p>';
    wr('voice/index.html', inject(rd('voice/index.html'), 'REVIEWS', reviews.length ? reviews.map((r) => reviewHtml(r, dealByCase, dealByResult)).join('\n') : REVIEWS_EMPTY));
    log.push(`口コミ ${reviews.length}件`);
  }
  if (props || posts) updateSitemap(props || [], posts || [], cats, areas, !!((resultsApi && resultsApi.length) || seedCount));
  try { require('./bake-district').bakeAll(OUT).forEach((m) => log.push(m)); } catch (e) { log.push('地区データの焼き込みをスキップ: ' + e.message); }
  try { require('./bake-data').bakeAll(OUT, allResults, reviewsByCase).forEach((m) => log.push(m)); } catch (e) { log.push('地区相場データページの生成をスキップ: ' + e.message); }
  try { require('./bake-ig').bakeAll(OUT).forEach((m) => log.push(m)); } catch (e) { log.push('IG焼き込みをスキップ: ' + e.message); }
  if (resultsApi) {
    wr('results/index.html', resultsPage(allResults, reviewsByCase, props));
    log.push('成約実績一覧 ' + allResults.length + '件');
    // トップページのヒーロー直下に実績ストリップを差し込む（マーカーが無い旧ファイルでは失敗するので握りつぶす）
    try {
      const strip = topResultsStrip(allResults, reviewsByCase, reviews);
      wr('index.html', inject(rd('index.html'), 'TOPRESULTS', strip));
      log.push('トップ実績ストリップ ' + (strip ? allResults.length + '件から生成' : 'なし（実績0件）'));
    } catch (e) { log.push('トップ実績ストリップをスキップ: ' + e.message); }
    try {
      wr('akiya/index.html', inject(rd('akiya/index.html'), 'AKIYARESULTS', akiyaResultsCards(allResults)));
      log.push('空き家ページ実績カードを生成');
    } catch (e) { log.push('空き家ページ実績カードをスキップ: ' + e.message); }
    try {
      wr('akiya/index.html', inject(rd('akiya/index.html'), 'AKIYARESULTS', akiyaResultsCards(allResults)));
      log.push('空き家ページ実績カードを生成');
    } catch (e) { log.push('空き家ページ実績カードをスキップ: ' + e.message); }
  }
  // 地域の取引事例(国土交通省「不動産取引価格情報」から「訳あり」事例。他社含む)をエリアごとに取得
  const casesMap = {};
  for (const a of areas) {
    try { casesMap[a.slug] = (await getJson('areaCases', '&city=' + encodeURIComponent(a.city))).items || []; }
    catch (e) { casesMap[a.slug] = []; log.push('取引事例の取得に失敗(' + a.city + '): ' + e.message); }
  }
  const casesTotal = Object.values(casesMap).reduce((n, arr) => n + arr.length, 0);
  if (casesTotal) log.push('地域の取引事例 ' + casesTotal + '件');
  try { require('./bake-town').bakeAll(OUT, areas, resultsMap, reviewsByCase, casesMap).forEach((m) => log.push(m)); } catch (e) { log.push('街セクションの焼き込みをスキップ: ' + e.message); }
  // 集客用LP（/lp/<slug>/）: 成約実績・地区相場・取引事例・エリア情報から毎回作り直す。実績が取れないときは今のLPをそのまま使う
  try {
    const lp = require('./build-lp');
    const lpResults = resultsApi ? lp.normalizeResults(resultsApi, seedMap, areas) : null;
    lp.buildAll(OUT, { results: lpResults, areas, casesMap }).forEach((m) => log.push(m));
  } catch (e) { log.push('LPの生成をスキップ: ' + e.message); }
  console.log('[build-cms] ' + (log.join(' / ') || '変更なし') + '  → ' + path.relative(process.cwd(), OUT || '.'));
})().catch((e) => { console.error('[build-cms] エラー(サイトの公開は続行):', e); process.exit(0); });
