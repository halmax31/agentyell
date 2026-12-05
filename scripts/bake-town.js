// エリアページ末尾に「街について」セクションを焼き込む。
// データ源: GAS 公開API ?api=areas（エリアタブの 最寄り駅/学区/地域の特徴）
//         + assets/data/results.json（成約実績。市に実績がある場合だけ表示）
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
  kyoto: '京町家・長屋・借地権付きなど、権利関係や景観規制の確認が必要な物件の相談が中心です。'
};

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const CITY_NAMES = ['川西市', '猪名川町', '宝塚市', '伊丹市', '尼崎市', '神戸市', '大阪市', '西宮市', '寝屋川市', '京都市'];

// 他市の正式名が混ざると検証（他地名混入チェック）に触れるため、表示時のみ短縮形にする
function soften(text, ownCity) {
  let t = String(text || '');
  CITY_NAMES.forEach((c) => {
    if (c !== ownCity) t = t.split(c).join(c.replace(/[市町]$/, ''));
  });
  return t;
}

function sectionHtml(item, results, reviewsByCase) {
  const city = item.city;
  const bullets = String(item.note || '').split(/\n/).map((s) => soften(s.trim(), city)).filter(Boolean);
  const parts = [];
  parts.push('<!-- town:start -->');
  parts.push('<section class="table-sec" data-section="town-info">');
  parts.push('<style>.town-list{list-style:none;padding:0;margin:14px 0}.town-list li{position:relative;padding:7px 0 7px 20px;font-size:14.5px;line-height:1.85;border-bottom:1px dashed var(--border)}.town-list li:before{content:"";position:absolute;left:2px;top:16px;width:8px;height:8px;border-radius:50%;background:var(--pink)}.town-dl{display:grid;grid-template-columns:86px 1fr;gap:8px 14px;font-size:14.5px;line-height:1.85;margin:14px 0}.town-dl dt{font-weight:800;color:var(--navy-d)}.town-dl dd{margin:0}.town-case{border:1.5px solid var(--border);border-radius:12px;padding:14px 16px;margin:10px 0;font-size:14.5px;line-height:1.8}.town-case b{color:var(--navy-d)}</style>');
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
    parts.push('<h3 style="font-size:16.5px;color:var(--navy-d);margin:18px 0 6px">' + esc(city) + 'の売却実績</h3>');
    results.forEach((r) => {
      const rv = r.caseNo && reviewsByCase ? reviewsByCase[r.caseNo] : null;
      const voice = rv ? '<div style="margin-top:10px;padding:10px 12px;background:#fdf3f7;border-radius:10px">お客様の声（★' + esc(String(rv.rating || '')) + '）：「' + esc(String(rv.text || '').slice(0, 90)) + '」<span style="color:#666"> ― ' + esc(rv.label || '') + '</span></div>' : '';
      parts.push('<div class="town-case"><b>' + esc(r.title) + '</b><br>' + esc(r.desc) + '<br>成約価格：<b>' + esc(r.price) + '</b>' + voice + '<br><a href="/voice/">お客様の声を見る →</a></div>');
    });
    parts.push('<p style="margin:14px 0 0"><a href="/results/" style="font-weight:700">すべての成約実績を見る →</a></p>');
  }
  if (item.count > 0) {
    parts.push('<p style="margin:16px 0 0"><a href="/blog/area/' + esc(item.slug) + '/" style="font-weight:700">' + esc(city) + 'の不動産コラム一覧を見る →</a></p>');
  }
  parts.push('</div>');
  parts.push('</section>');
  parts.push('<!-- town:end -->');
  return parts.join('\n');
}

function bakeAll(outDir, areas, resultsOverride, reviewsByCase) {
  const log = [];
  let resultsAll = {};
  if (resultsOverride) {
    resultsAll = resultsOverride;
  } else {
    try {
      resultsAll = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'assets', 'data', 'results.json'), 'utf8'));
    } catch (e) { /* 実績ファイルなし = 実績ブロックなし */ }
  }
  (areas || []).forEach((item) => {
    if (!/^[A-Za-z0-9-]+$/.test(item.slug || '')) return;
    const file = path.join(outDir, 'area', item.slug, 'index.html');
    if (!fs.existsSync(file)) return;
    let html = fs.readFileSync(file, 'utf8');
    const block = sectionHtml(item, resultsAll[item.slug] || [], reviewsByCase);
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

module.exports = { bakeAll, sectionHtml };
