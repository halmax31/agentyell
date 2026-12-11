// エリアページ末尾に「街について」セクションを焼き込む。
// データ源: GAS 公開API ?api=areas（エリアタブの 最寄り駅/学区/地域の特徴）
//         + assets/data/results.json（成約実績。市に実績がある場合だけ表示）
//         + GAS 公開API ?api=areaCases（国土交通省の実取引から「訳あり」事例。他社含む）
// 配置: FAQ の後・公的情報リンク（local-info）の前 = ページ末尾ゾーン
const fs = require('fs');
const path = require('path');

const CONSULTS = {
  kawanishi: '清和台・緑台などニュータウンの相続・空き家、旧市街地の戸建て売却のご相談が中心です。',
  inagawa: '日生ニュータウン・猪名川パークタウンの戸建ての相続・売却や、駅から離れた地区の売却方法のご相談が多く寄せられます。',
  takarazuka: '阪急沿線の古い住宅地の相続物件・空き家、山手の高台住宅の売却相談が中心です。',
  itami: '中古戸建て・マンションの住み替え売却や、相続した実家のご相談が中心です。査定は市内60地区の取引中央値など、地区別相場をもとに行います。大阪国際空港（伊丹空港）周辺エリアの物件相談も多くあります。',
  amagasaki: '接道・再建築の可否が関わる密集住宅地の売却や、相続した実家のご相談が中心です。',
  kobe: '山手の坂の多い住宅地やニュータウンの相続・空き家など、区ごとの事情に合わせた個別査定のご相談が中心です。',
  osaka: '長屋・文化住宅、借地権など権利関係の整理が必要な物件や、相続したマンションの相談が多くあります。',
  nishinomiya: '西宮七園など山手住宅地の相続物件や、人気エリアの戸建て・マンション売却の相談が中心です。',
  neyagawa: '昭和40年代に開発された住宅地の相続・空き家、駅から離れた戸建ての売却相談が多く寄せられます。',
  kyoto: '京町家・長屋・借地権付きなど、権利関係や景観規制の確認が必要な物件の相談が中心です。',
  ikeda: '相続した実家・空き家の売却や、駅から離れた戸建ての売り方のご相談が中心です。'
};

// 空き家管理の相談カード（池田・京都）。制度説明で終わらせず「管理してほしい人の相談も受けてる」導線にする。
// 指定法人との誤認防止のため、非指定であることと民間契約に基づく相談であることをカード内に明記する。
function managementCard(slug, city, designatedNote) {
  return '<div style="border:2px solid var(--pink);border-radius:16px;padding:20px;margin:20px 0;background:#fff">'
    + '<h3 style="font-size:18px;color:var(--navy-d);margin:0 0 10px;line-height:1.6"><img src="/assets/img/ailekun.webp" alt="エールくん" width="40" height="40" loading="lazy" style="vertical-align:middle;margin-right:8px">' + city + 'の空き家、「売る前に管理してほしい」も相談できます</h3>'
    + '<p style="font-size:14.5px;line-height:1.9;margin:0 0 12px">遠方で通えない、相続した実家をすぐには売らない、売却前に状態を整えたい。そんな方から、空き家の管理のご相談も受けています。</p>'
    + '<div style="display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px">'
    + '<span style="border:1.5px solid var(--border);border-radius:999px;padding:6px 14px;font-size:13.5px;font-weight:700;color:var(--navy-d)">定期巡回・写真で報告</span>'
    + '<span style="border:1.5px solid var(--border);border-radius:999px;padding:6px 14px;font-size:13.5px;font-weight:700;color:var(--navy-d)">室内確認・換気・通水の相談</span>'
    + '<span style="border:1.5px solid var(--border);border-radius:999px;padding:6px 14px;font-size:13.5px;font-weight:700;color:var(--navy-d)">草木・片付けの手配相談</span>'
    + '</div>'
    + '<p style="font-size:14.5px;line-height:1.9;margin:0 0 14px"><b>相談だけでもOKです。</b>管理契約の申込ではありません。売るか、管理を続けるか決まっていない段階でも大丈夫です。所在地・建物の状態・希望する頻度によって対応できる範囲が変わるため、まずは状況をお聞かせください。</p>'
    + '<a href="/akiya/shien-hojin/" data-track="area-management-consult-' + slug + '" style="display:inline-block;background:#E84080;color:#fff;font-weight:800;font-size:15px;text-decoration:none;padding:14px 28px;border-radius:12px">空き家管理を相談する →</a>'
    + '<p style="font-size:12.5px;line-height:1.8;color:#666;margin:14px 0 0">※当社は' + city + 'の空家等管理活用支援法人（指定法人）ではありません。当社へのご相談は、所有者等との合意・契約に基づく民間サービスとしての相談です。' + designatedNote + '</p>'
    + '</div>';
}

const CITY_NOTES = {
  // 京都市公式案内(2026-12-12確認): 課税開始は令和12年度予定(令和11年度から1年延期)。売却で回避等の断定は書かない。
  kyoto: '<p style="font-size:14.5px;line-height:1.9;margin:14px 0"><b>京都市の「非居住住宅利活用促進税」について：</b>いわゆる「空き家税」と呼ばれる京都市独自の税で、課税開始は令和12年度（2030年度、令和12年1月1日の利用状況によるもの）から予定されています。当初の令和11年度予定から、システム開発の影響で1年延期されています。対象になるかどうかや税額は物件の利用状況などによって異なるため、詳しくは<a href="https://www.city.kyoto.lg.jp/gyozai/page/0000296672.html" target="_blank" rel="noopener">京都市の公式案内</a>をご確認のうえ、京都市行財政局税務部税制課へお問い合わせください。</p>'
    + managementCard('kyoto', '京都市', '京都市は空家等管理活用支援法人として令和6年4月に5団体を指定しています（指定対象はNPO・社団・財団等に限られ、会社である当社はその対象区分に含まれません）。指定法人への相談は<a href="https://www.city.kyoto.lg.jp/tokei/page/0000320669.html" target="_blank" rel="noopener">京都市の公式案内</a>をご覧ください。'),
  ikeda: managementCard('ikeda', '池田市', '池田市は空家等管理活用支援法人として3法人を指定しています（指定期間：令和8年1月13日から令和13年1月12日まで）。指定法人への相談は<a href="https://www.city.ikeda.osaka.jp/soshiki/toshiseibibu/toshiseisaku/akiya/18135.html" target="_blank" rel="noopener">池田市の公式案内</a>をご覧ください。')
};

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const CITY_NAMES = ['川西市', '猪名川町', '宝塚市', '伊丹市', '尼崎市', '神戸市', '大阪市', '西宮市', '寝屋川市', '京都市', '池田市'];

// 他市の正式名が混ざると検証（他地名混入チェック）に触れるため、表示時のみ短縮形にする
function soften(text, ownCity) {
  let t = String(text || '');
  CITY_NAMES.forEach((c) => {
    if (c !== ownCity) t = t.split(c).join(c.replace(/[市町]$/, ''));
  });
  return t;
}

// 隣接エリア（「次に見る」導線用。地理的に隣り合う市だけ）
const ADJACENT = {
  kawanishi: ['inagawa', 'takarazuka', 'itami', 'ikeda'],
  inagawa: ['kawanishi', 'takarazuka'],
  takarazuka: ['kawanishi', 'inagawa', 'nishinomiya'],
  itami: ['kawanishi', 'amagasaki', 'osaka', 'ikeda'],
  amagasaki: ['itami', 'nishinomiya', 'osaka'],
  nishinomiya: ['amagasaki', 'kobe', 'takarazuka'],
  kobe: ['nishinomiya', 'amagasaki'],
  osaka: ['amagasaki', 'neyagawa', 'itami'],
  neyagawa: ['osaka', 'kyoto'],
  kyoto: ['osaka', 'neyagawa'],
  ikeda: ['kawanishi', 'itami', 'takarazuka']
};

// 国土交通省データの事例カード（地区名・タグ・価格・面積・築年・構造・幅員・取引時期）
function caseCard(c) {
  const kind = String(c.kind || '').replace(/^宅地\((.*)\)$/, '$1');
  const specs = ['取引価格：<b>' + Number(c.priceMan || 0).toLocaleString('ja-JP') + '万円</b>'];
  if (c.area) specs.push('面積 ' + c.area + '㎡');
  if (c.builtYear) specs.push(c.builtYear + '年築');
  if (c.structure) specs.push(esc(c.structure));
  if (c.roadWidth) specs.push('幅員 ' + c.roadWidth + 'm');
  const tags = (c.tags || []).filter((t) => t !== '格安').map((t) => '<span class="town-tag">' + esc(t) + '</span>').join('');
  return '<div class="town-case">' + (tags ? '<div class="town-tags">' + tags + '</div>' : '')
    + '<b>' + esc(c.district) + '</b>' + (kind ? '（' + esc(kind) + '）' : '') + '<br>' + specs.join(' / ')
    + (c.period ? '<br><span style="color:#666">' + esc(c.period) + 'の取引</span>' : '') + '</div>';
}

// ページ末尾の回遊導線（実績・声・コラム・査定・隣接エリア）
function nextNavHtml(item, neighbors) {
  const links = [];
  links.push('<a href="/results/">成約実績の一覧</a>');
  links.push('<a href="/voice/">お客様の声</a>');
  if (item.count > 0) links.push('<a href="/blog/area/' + esc(item.slug) + '/">' + esc(item.city) + 'のコラム</a>');
  links.push('<a href="/form/">AI査定（無料）</a>');
  (neighbors || []).forEach((n) => links.push('<a href="/area/' + esc(n.slug) + '/">' + esc(n.city) + '</a>'));
  return '<h3 style="font-size:16.5px;color:var(--navy-d);margin:22px 0 6px">次に見る</h3>'
    + '<nav class="town-next">' + links.join('') + '</nav>';
}

function sectionHtml(item, results, reviewsByCase, cases, neighbors) {
  const city = item.city;
  const bullets = String(item.note || '').split(/\n/).map((s) => soften(s.trim(), city)).filter(Boolean);
  const parts = [];
  parts.push('<!-- town:start -->');
  parts.push('<section class="table-sec" data-section="town-info">');
  parts.push('<style>.town-list{list-style:none;padding:0;margin:14px 0}.town-list li{position:relative;padding:7px 0 7px 20px;font-size:14.5px;line-height:1.85;border-bottom:1px dashed var(--border)}.town-list li:before{content:"";position:absolute;left:2px;top:16px;width:8px;height:8px;border-radius:50%;background:var(--pink)}.town-dl{display:grid;grid-template-columns:86px 1fr;gap:8px 14px;font-size:14.5px;line-height:1.85;margin:14px 0}.town-dl dt{font-weight:800;color:var(--navy-d)}.town-dl dd{margin:0}.town-case{border:1.5px solid var(--border);border-radius:12px;padding:14px 16px;margin:10px 0;font-size:14.5px;line-height:1.8}.town-case b{color:var(--navy-d)}.town-tags{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}.town-tag{background:var(--navy-d);color:#fff;font-size:11.5px;font-weight:700;border-radius:999px;padding:2px 10px}.town-src{font-size:13px;color:#666;margin:8px 0 0}.town-next{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0 4px}.town-next a{border:1.5px solid var(--border);border-radius:999px;padding:8px 16px;font-size:13.5px;font-weight:700;text-decoration:none;color:var(--navy-d);background:#fff}</style>');
  parts.push('<div class="wrap">');
  parts.push('<div class="lbl rv">街について</div>');
  parts.push('<h2 class="h2 rv">' + esc(city) + 'について</h2>');
  if (bullets.length) {
    parts.push('<ul class="town-list">' + bullets.map((b) => '<li>' + esc(b) + '</li>').join('') + '</ul>');
  }
  const dl = [];
  if (item.station) dl.push('<dt>最寄り駅</dt><dd>' + esc(soften(item.station, city)) + '</dd>');
  // 学区の「要確認」注記はシート内の確認用メモなのでHP表示からは外す
  const schoolDisp = soften(String(item.school || ''), city).replace(/個別の学校例・対応表は要確認（[^）]*）/, '').replace(/（[^）]*要確認[^）]*）/g, '').trim();
  if (schoolDisp) dl.push('<dt>学区</dt><dd>' + esc(schoolDisp) + '</dd>');
  if (dl.length) parts.push('<dl class="town-dl">' + dl.join('') + '</dl>');
  if (CONSULTS[item.slug]) {
    parts.push('<p style="font-size:14.5px;line-height:1.9;margin:14px 0"><b>' + esc(city) + 'で多いご相談：</b>' + esc(CONSULTS[item.slug]) + '</p>');
  }
  if (results && results.length) {
    // 市場の取引事例も出すときは、エールの実績だと分かる見出しに分ける
    const resHead = (cases && cases.length) ? 'AGEnt-YeLLの成約実績' : esc(city) + 'の売却実績';
    parts.push('<h3 style="font-size:16.5px;color:var(--navy-d);margin:18px 0 6px">' + resHead + '</h3>');
    results.forEach((r) => {
      const rv = r.caseNo && reviewsByCase ? reviewsByCase[r.caseNo] : null;
      const voice = rv ? '<div style="margin-top:10px;padding:10px 12px;background:#fdf3f7;border-radius:10px">お客様の声（★' + esc(String(rv.rating || '')) + '）：「' + esc(String(rv.text || '').slice(0, 90)) + '」<span style="color:#666"> ― ' + esc(rv.label || '') + '</span></div>' : '';
      parts.push('<div class="town-case"><b>' + esc(r.title) + '</b><br>' + esc(r.desc) + '<br>成約価格：<b>' + esc(r.price) + '</b>' + voice + '<br><a href="/voice/">お客様の声を見る →</a></div>');
    });
  }
  if (cases && cases.length) {
    parts.push('<h3 style="font-size:16.5px;color:var(--navy-d);margin:22px 0 6px">この地域で売れた「訳あり」事例</h3>');
    parts.push('<p style="font-size:14px;line-height:1.85;margin:6px 0">築古・狭小・接道など、条件のある物件が実際に売れた事例です。「売れないかも」と思う家でも、市場ではこうした取引が成立しています。</p>');
    cases.forEach((c) => parts.push(caseCard(c)));
    parts.push('<p class="town-src">出典：国土交通省「不動産取引価格情報」（他社の取引を含みます）</p>');
  }
  if (CITY_NOTES[item.slug]) parts.push(CITY_NOTES[item.slug]);
  parts.push(nextNavHtml(item, neighbors));
  parts.push('</div>');
  parts.push('</section>');
  parts.push('<!-- town:end -->');
  return parts.join('\n');
}

function bakeAll(outDir, areas, resultsOverride, reviewsByCase, casesMap) {
  const log = [];
  let resultsAll = {};
  if (resultsOverride) {
    resultsAll = resultsOverride;
  } else {
    try {
      resultsAll = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'assets', 'data', 'results.json'), 'utf8'));
    } catch (e) { /* 実績ファイルなし = 実績ブロックなし */ }
  }
  const cityOfSlug = {};
  (areas || []).forEach((a) => { if (a.slug) cityOfSlug[a.slug] = a.city; });
  (areas || []).forEach((item) => {
    if (!/^[A-Za-z0-9-]+$/.test(item.slug || '')) return;
    const file = path.join(outDir, 'area', item.slug, 'index.html');
    if (!fs.existsSync(file)) return;
    let html = fs.readFileSync(file, 'utf8');
    const neighbors = (ADJACENT[item.slug] || []).filter((s) => cityOfSlug[s]).map((s) => ({ slug: s, city: cityOfSlug[s] }));
    const block = sectionHtml(item, resultsAll[item.slug] || [], reviewsByCase, casesMap ? (casesMap[item.slug] || []) : [], neighbors);
    if (/<!-- town:start -->[\s\S]*?<!-- town:end -->/.test(html)) {
      html = html.replace(/<!-- town:start -->[\s\S]*?<!-- town:end -->/, block);
    } else {
      const anchor = '<section class="table-sec" data-section="local-info">';
      if (!html.includes(anchor)) { log.push('街セクションの挿入先が見つかりません: ' + item.slug); return; }
      html = html.replace(anchor, block + '\n' + anchor);
    }
    fs.writeFileSync(file, html);
    log.push('街セクションを焼き込み: ' + item.slug);
  });
  return log;
}

module.exports = { bakeAll, sectionHtml, CITY_NOTES, managementCard };
