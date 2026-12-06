/* ============================================================
   地区別相場データ公開ページ(/data/)の生成 — berger/data-page
   scripts/bake-data.js

   目的:
     assets/data/district-stats.json(国土交通省「不動産情報ライブラリ」
     不動産取引価格情報の集計)から、全地区の相場表を1つの静的ページ
     として生成する。外部メディア・他サイトが引用しやすい
     「共有できる1URL」のデータページにするためのもの。
     数字はすべて JSON から自動計算し、手書きの集計値は入れない。

   方式:
     ページの枠は build-cms.js と同じく sell/index.html の
     head / header / footer を流用し、本文を生成して
     data/index.html に書き出す。冪等(何度実行しても同じ結果)。
     失敗しても例外を投げず、呼び出し側の公開を止めない。
   ============================================================ */

const fs = require('fs');
const path = require('path');

const SITE = 'https://agentyell.jp';
const ORG = 'AGEnt-YeLL エージェントエール';

const fmt = (n) => Math.round(n).toLocaleString('ja-JP');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ymdJ = (s) => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[1]}年${Number(m[2])}月${Number(m[3])}日` : String(s || ''); };

// sell/index.html から枠(head / header / footer / script)を取り出す
// (build-cms.js の loadTemplate と同じ切り出し)
function loadTemplate(root) {
  const src = fs.readFileSync(path.join(root, 'sell/index.html'), 'utf8');
  let head = src.slice(0, src.indexOf('</head>'));
  head = head.replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace(/<link rel="canonical"[^>]*>/, '')
    .replace(/<meta property="og:[^>]*>/g, '')
    .replace(/<meta name="twitter:[^>]*>/g, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
  const header = (src.match(/<header>[\s\S]*?<\/header>/) || [''])[0];
  const footer = (src.match(/<!-- Float Button Container -->[\s\S]*?<\/footer>/) || [''])[0];
  const script = (src.match(/<script>\s*\/\/ Float Button[\s\S]*?<\/script>/) || [''])[0];
  return { head, header, footer, script };
}

const MCTA_HTML = `<nav class="m-cta" aria-label="スマホ用クイック連絡">
  <a href="tel:0727028043"><span class="ic" aria-hidden="true">📞</span>電話する</a>
  <a href="https://liff.line.me/1645278921-kWRPP32q/?accountId=181zlaqz" class="line" target="_blank" rel="noopener"><span class="ic" aria-hidden="true">💬</span>LINE相談</a>
  <a href="/form/" class="primary"><span class="ic" aria-hidden="true">🏠</span>AI査定</a>
</nav>`;

const PAGE_CSS = `<style>
.data-table-wrap{overflow-x:auto;margin:16px 0 8px}
.data-table{width:100%;border-collapse:collapse;font-size:14.5px;min-width:560px}
.data-table th,.data-table td{border:1px solid #E0DDD5;padding:7px 10px;text-align:left;vertical-align:top}
.data-table th{background:#F8F5F0;white-space:nowrap}
.data-table td.num,.data-table th.num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.data-ref{display:inline-block;margin-left:6px;padding:1px 7px;border:1px solid #E84080;color:#E84080;border-radius:99px;font-size:12px;font-weight:700;white-space:nowrap}
.data-city-lead{font-size:15px;line-height:1.9;color:#333;margin:4px 0 4px}
.data-note{font-size:13.5px;color:#5a5a6a;line-height:1.8;margin:8px 0 24px}
.data-sec{margin:0 0 8px}
</style>`;

function districtRow(d) {
  const badge = d.n < 5 ? '<span class="data-ref">参考値</span>' : '';
  return '<tr><td>' + esc(d.name) + badge + '</td>' +
    '<td class="num">' + fmt(d.median) + '</td>' +
    '<td class="num">' + fmt(d.tsubo) + '</td>' +
    '<td class="num">' + d.n + '件</td>' +
    '<td class="num">' + fmt(d.q25) + '〜' + fmt(d.q75) + '</td></tr>';
}

function buildMain(data) {
  const cities = data.cities || {};
  const slugs = Object.keys(cities);
  const rows = slugs.map((slug) => {
    const c = cities[slug];
    const ds = c.districts || [];
    const totalN = ds.reduce((s, d) => s + (d.n || 0), 0);
    const sorted = ds.slice().sort((a, b) => b.median - a.median);
    const top = sorted[0] || null;
    const minMedian = ds.length ? Math.min(...ds.map((d) => d.median)) : 0;
    const maxMedian = ds.length ? Math.max(...ds.map((d) => d.median)) : 0;
    return { slug, city: c.city, districts: ds, sorted, totalN, top, minMedian, maxMedian };
  });
  const totalDistricts = rows.reduce((s, r) => s + r.districts.length, 0);
  const totalN = rows.reduce((s, r) => s + r.totalN, 0);
  const updatedJ = ymdJ(data.updated);

  const out = [];
  out.push('<div class="cms-wrap">');
  out.push('<p class="cms-crumb"><a href="/">トップ</a> ＞ 地区別相場データ</p>');
  out.push('<h1 style="font-size:27px;line-height:1.5;margin:8px 0 12px">地区別 相場データ（全' + fmt(totalDistricts) + '地区）</h1>');
  out.push('<p style="font-size:15.5px;line-height:1.95;max-width:760px">川西市・北摂・阪神間・大阪市・京都市など' + rows.length + '市町、全' + fmt(totalDistricts) + '地区の不動産取引相場をまとめた公開データです。' +
    esc(data.source || '') + 'をもとに、地区ごとに取引価格の㎡単価（中央値・坪単価・取引件数・価格レンジ）を集計しました（集計時点：' + esc(updatedJ) + '）。売却や購入の検討、相場調べの参考資料としてご利用ください。</p>');

  // 数字の帯
  out.push('<div class="rs-stats" style="margin:24px 0 8px;border-radius:8px;overflow:hidden">');
  out.push('<div class="rs-stat"><div class="rs-stat-num">' + fmt(totalDistricts) + '<small>地区</small></div><div class="rs-stat-label">対象地区数</div></div>');
  out.push('<div class="rs-stat"><div class="rs-stat-num">' + fmt(totalN) + '<small>件</small></div><div class="rs-stat-label">集計した取引件数</div></div>');
  out.push('<div class="rs-stat"><div class="rs-stat-num">' + rows.length + '<small>市町</small></div><div class="rs-stat-label">対象エリア</div></div>');
  out.push('<div class="rs-stat"><div class="rs-stat-num" style="font-size:22px;padding-top:8px">' + esc(updatedJ) + '</div><div class="rs-stat-label">データ集計時点</div></div>');
  out.push('</div>');

  // 市町チップ
  out.push('<div class="cms-chips">' + rows.map((r) =>
    '<a class="cms-chip" href="#' + r.slug + '">' + esc(r.city) + '<small>' + r.districts.length + '地区</small></a>').join('') + '</div>');

  // 市町別サマリ
  out.push('<h2 class="cms-h2">市町別サマリ</h2>');
  out.push('<div class="data-table-wrap"><table class="data-table"><thead><tr>' +
    '<th>市町</th><th class="num">地区数</th><th class="num">取引件数</th>' +
    '<th class="num">地区中央値の範囲（円/㎡）</th><th>中央値が最も高い地区</th></tr></thead><tbody>');
  for (const r of rows) {
    out.push('<tr><td><a href="#' + r.slug + '">' + esc(r.city) + '</a></td>' +
      '<td class="num">' + r.districts.length + '地区</td>' +
      '<td class="num">' + fmt(r.totalN) + '件</td>' +
      '<td class="num">' + fmt(r.minMedian) + '〜' + fmt(r.maxMedian) + '</td>' +
      '<td>' + (r.top ? esc(r.top.name) + '（' + fmt(r.top.median) + '円/㎡）' : '—') + '</td></tr>');
  }
  out.push('</tbody></table></div>');
  out.push('<p class="data-note">「地区中央値の範囲」は、その市町の各地区の中央値（㎡単価）のうち最小のものから最大のものまでの幅です。各地区の詳しい数字は下の地区別表をご覧ください。</p>');

  // 地区別表(市町ごと)
  for (const r of rows) {
    out.push('<section class="data-sec" id="' + r.slug + '">');
    out.push('<h2 class="cms-h2">' + esc(r.city) + 'の地区別相場データ</h2>');
    out.push('<p class="data-city-lead">' + esc(r.city) + 'の全' + r.districts.length + '地区・取引' + fmt(r.totalN) + '件分です（中央値の高い順）。' +
      esc(r.city) + 'での売却の進め方は<a href="/area/' + r.slug + '/">' + esc(r.city) + 'のエリアページ</a>、ご自宅の個別の価格は<a href="/form/">無料AI査定</a>でご確認いただけます。</p>');
    out.push('<div class="data-table-wrap"><table class="data-table"><thead><tr>' +
      '<th>地区名</th><th class="num">中央値（円/㎡）</th><th class="num">坪単価（円/坪）</th>' +
      '<th class="num">取引件数</th><th class="num">価格レンジ（円/㎡）</th></tr></thead><tbody>');
    out.push(r.sorted.map(districtRow).join('\n'));
    out.push('</tbody></table></div>');
    out.push('<p class="data-note">価格レンジは第1四分位〜第3四分位（地区内の取引㎡単価の真ん中50%が入る範囲）です。取引件数が5件未満の地区は「参考値」と表示しています。</p>');
    out.push('</section>');
  }

  // 集計方法・出典・注意点
  out.push('<h2 class="cms-h2">集計方法・出典・ご注意</h2>');
  out.push('<dl class="cms-dl">' +
    '<dt>出典</dt><dd>' + esc(data.source || '') + '（<a href="https://www.reinfolib.mlit.go.jp/" target="_blank" rel="noopener">国土交通省「不動産情報ライブラリ」</a>）</dd>' +
    '<dt>集計時点</dt><dd>' + esc(updatedJ) + '時点の公表データをもとに集計</dd>' +
    '<dt>中央値</dt><dd>地区内の取引価格（㎡単価）を安い順に並べたときの真ん中の値です</dd>' +
    '<dt>坪単価</dt><dd>㎡単価の中央値を坪（約3.30579㎡）あたりに換算した値です</dd>' +
    '<dt>価格レンジ</dt><dd>第1四分位〜第3四分位（真ん中50%の取引が入る範囲）です</dd>' +
    '<dt>参考値</dt><dd>取引件数が5件未満の地区は、件数が少なく数字がぶれやすいため「参考値」と表示しています</dd>' +
    '</dl>');
  out.push('<p style="font-size:15px;line-height:1.95;max-width:760px">このデータは公表された取引事例の統計値です。個別の不動産の価格は、立地・接道・土地の形・建物の状態などによって異なります。具体的な売却価格の目安は、<a href="/form/">無料AI査定</a>や現地確認のうえでご案内しています。</p>');

  // 引用について
  out.push('<div class="cms-callout box"><p class="cms-callout-title">このデータの引用について</p>' +
    '<p>本ページのデータは、出典として「AGEnt-YeLL 地区別相場データ」と明記のうえ、ご自由に引用いただけます。引用の際は、このページ（https://agentyell.jp/data/）へのリンクをお願いします。数字を加工・集計し直した場合も、出典は元の公表データ（国土交通省「不動産情報ライブラリ」不動産取引価格情報）と本ページを併記してください。</p></div>');

  // CTA
  out.push('<div class="cms-cta"><p style="font-weight:700;font-size:17px;margin:0 0 6px">自分の家の価格を知りたい方へ</p>' +
    '<p style="font-size:14.5px;line-height:1.8;margin:0 0 8px">地区の相場はあくまで目安です。住所と土地・建物の広さを入れるだけで、実取引データから目安価格をその場で表示します（無料・登録不要）。</p>' +
    '<a href="/form/">無料AI査定をする</a><a href="/area/" class="alt">エリアページを見る</a></div>');

  out.push('</div>');
  return { html: out.join('\n'), totalDistricts, totalN, cityCount: rows.length };
}

function buildPage(root, data) {
  const tpl = loadTemplate(root);
  const { html: main, totalDistricts, totalN, cityCount } = buildMain(data);
  const updatedJ = ymdJ(data.updated);
  const title = '地区別相場データ 全' + fmt(totalDistricts) + '地区｜川西市・北摂・阪神間・大阪・京都｜' + ORG;
  const desc = '川西市・猪名川町・宝塚市・伊丹市・尼崎市・神戸市・大阪市・西宮市・寝屋川市・京都市の地区別相場データ。' +
    (data.source || '') + 'をもとに、全' + fmt(totalDistricts) + '地区の㎡単価中央値・坪単価・取引件数・価格レンジを公開しています（' + updatedJ + '時点）。';
  const url = SITE + '/data/';
  const ld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'トップ', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: '地区別相場データ', item: url } ] },
    { '@context': 'https://schema.org', '@type': 'Dataset', name: '地区別相場データ（全' + fmt(totalDistricts) + '地区）',
      description: desc, url, dateModified: data.updated,
      creator: { '@type': 'Organization', name: ORG, url: SITE + '/' },
      isBasedOn: 'https://www.reinfolib.mlit.go.jp/' },
  ];
  const meta = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}">`,
    `<link rel="canonical" href="${url}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:image" content="${SITE}/assets/og.png">`,
    `<meta property="og:site_name" content="${ORG}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(desc)}">`,
    `<meta name="twitter:image" content="${SITE}/assets/og.png">`,
    '<link rel="stylesheet" href="/assets/cms.css">',
    PAGE_CSS,
    ...ld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`),
  ].join('\n');
  return { page: `${tpl.head}\n${meta}\n</head>\n<body>\n${tpl.header}\n<main>\n${main}\n</main>\n${tpl.footer}\n${MCTA_HTML}\n${tpl.script}\n</body>\n</html>\n`, totalDistricts, totalN, cityCount };
}

function bakeAll(root) {
  const log = [];
  try {
    let dataPath = path.join(root, 'assets/data/district-stats.json');
    if (!fs.existsSync(dataPath)) dataPath = path.join(__dirname, '..', 'assets/data/district-stats.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    const { page, totalDistricts, totalN, cityCount } = buildPage(root, data);
    const outFile = path.join(root, 'data', 'index.html');
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    const before = fs.existsSync(outFile) ? fs.readFileSync(outFile, 'utf8') : null;
    if (before !== page) {
      fs.writeFileSync(outFile, page);
      log.push('data/index: 全' + totalDistricts + '地区・' + totalN + '件（' + cityCount + '市町）を生成');
    }
  } catch (e) {
    log.push('地区相場データページの生成をスキップ: ' + e.message);
  }
  return log;
}

if (require.main === module) {
  const root = path.join(__dirname, '..');
  const log = bakeAll(root);
  console.log('[bake-data] ' + (log.join(' / ') || '変更なし'));
}

module.exports = { bakeAll, buildPage, buildMain };
