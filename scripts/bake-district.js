/* ============================================================
   地区別相場の静的HTML焼き込み — berger/hp-impact-1
   scripts/bake-district.js

   目的（クローラー対策）:
     地区相場表と坪単価ランキングは、これまでクライアント側JSが
     JSON を読んで描画していたため、JS を実行しない/遅れる
     クローラーには地区名も中央値も見えなかった。
     本スクリプトがビルド時に初期表示分を静的HTMLとして埋め込み、
     JS は読み込み後に同じ内容へ差し替えて検索・絞り込みを有効化する
     （プログレッシブ・エンハンスメント）。

   焼き込む範囲:
     - 地区表: 全地区（地区数が150を超える市は、取引件数の多い
       主要150地区を抜粋し、その旨を注記する。全地区はJS描画後に見られる）
     - ランキング: /area/ の初期表示（川西市・坪単価の上位20地区）

   冪等: tbody / rank-list の中身を毎回まるごと差し替えるので、
   何度実行しても同じ結果になる。失敗しても例外を投げず、
   呼び出し側（build-cms.js）の公開を止めない。
   ============================================================ */

const fs = require('fs');
const path = require('path');

const MAX_STATIC_DISTRICTS = 200;
const RANK_STATIC_COUNT = 20;
const RANK_DEFAULT_CITY = 'kawanishi';

const fmt = (n) => Math.round(n).toLocaleString('ja-JP');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function districtRow(d, maxMedian) {
  const badge = d.n < 5
    ? '<span style="display:inline-block;margin-left:6px;padding:1px 7px;border:1px solid var(--pink);color:var(--pink);border-radius:99px;font-size:12.5px;font-weight:700;">参考値</span>'
    : '';
  const ratio = maxMedian ? (d.median / maxMedian).toFixed(3) : '0';
  return '<tr><td>' + esc(d.name) + badge + '</td>' +
    '<td>' + fmt(d.median) + '<span class="med-bar" style="--med-ratio:' + ratio + '"><i></i></span></td>' +
    '<td>' + fmt(d.tsubo) + '</td>' +
    '<td>' + d.n + '件</td>' +
    '<td>' + fmt(d.q25) + '〜' + fmt(d.q75) + '</td></tr>';
}

function bakeDistrictTable(html, city) {
  const districts = city.districts || [];
  const sortedAll = districts.slice().sort((a, b) => b.median - a.median);
  let picked = sortedAll;
  let excerpt = false;
  if (districts.length > MAX_STATIC_DISTRICTS) {
    // 件数の多い地区（探されやすい）と、中央値の高い地区（相場の上限として
    // 検索されやすい）の両方を残す。どちらか片方だけだと核データが抜ける。
    const byCount = districts.slice().sort((a, b) => b.n - a.n).slice(0, 100);
    const byMedian = districts.slice().sort((a, b) => b.median - a.median).slice(0, 50);
    const names = new Set([...byCount, ...byMedian].map((d) => d.name));
    picked = sortedAll.filter((d) => names.has(d.name));
    excerpt = true;
  }
  const maxMedian = districts.reduce((m, d) => Math.max(m, d.median), 0);
  const rows = picked.map((d) => districtRow(d, maxMedian)).join('\n');
  const countText = excerpt
    ? '全' + districts.length + '地区のうち、取引件数の多い主要' + picked.length + '地区を抜粋して表示しています（中央値の高い順）。全地区はページ読み込み後に検索で確認できます。取引件数が5件未満の地区は「参考値」と表示しています。'
    : '全' + districts.length + '地区（中央値の高い順）。取引件数が5件未満の地区は「参考値」と表示しています。';

  let out = html.replace(/(<tbody class="dist-tbody">)[\s\S]*?(<\/tbody>)/,
    (m, a, b) => a + '\n' + rows + '\n' + b);
  out = out.replace(/(<p class="dist-count revamp-note">)[\s\S]*?(<\/p>)/,
    (m, a, b) => a + countText + b);
  return { html: out, picked: picked.length, total: districts.length, excerpt };
}

function bakeRanking(html, city) {
  const districts = (city && city.districts) || [];
  // 表示文言「取引5件以上の地区が対象」および revamp.js の再計算（MIN_N=5）と一致させる
  const sorted = districts.filter((d) => (d.n || 0) >= 5).sort((a, b) => (b.tsubo || 0) - (a.tsubo || 0));
  const top = sorted.slice(0, RANK_STATIC_COUNT);
  const topTsubo = top.length ? (top[0].tsubo || 0) : 0;
  const items = top.map((d, i) => {
    const ratio = topTsubo > 0 ? Math.max(0, Math.min(1, (d.tsubo || 0) / topTsubo)) : 0;
    return '<li class="rank-item on"><span class="rank-no">' + (i + 1) + '</span>' +
      '<span class="rank-name">' + esc(d.name) + '</span>' +
      '<span class="rank-price">' + fmt(d.tsubo || 0) + '円/坪</span>' +
      '<span class="rank-n">' + (d.n || 0) + '件</span>' +
      '<span class="rank-bar" aria-hidden="true" style="--rank-ratio:' + String(ratio) + '"><i></i></span></li>';
  }).join('\n');
  let out = html.replace(/(<ol class="rank-list">)[\s\S]*?(<\/ol>)/,
    (m, a, b) => a + '\n' + items + '\n' + b);
  out = out.replace(/(<p class="rank-note">)[\s\S]*?(<\/p>)/,
    (m, a, b) => a + '川西市の地区別・坪単価ランキング（取引5件以上の地区から上位' + top.length + '地区）を表示しています。上の選択欄で他の市にも切り替えられます。' + b);
  return { html: out, count: top.length };
}

/* 地区相場を見た直後の一手（LINE相談／地区名引き継ぎAI査定）。
   相場表の直後・FAQの直前に冪等注入する。再生成（build-cms経由）でも消えない。 */
const AREA_CTA_MARK = '<!-- area-next-step -->';
function areaNextStep(html, cityName) {
  if (html.includes(AREA_CTA_MARK)) return html;
  const block = AREA_CTA_MARK + `
<section style="background:linear-gradient(135deg,var(--navy-d,#0F2660),var(--navy,#1C3B8C));color:#fff;padding:44px 5%;text-align:center" data-section="area-next-step">
  <div style="max-width:640px;margin:0 auto">
    <h2 style="font-family:var(--serif,serif);font-size:clamp(18px,2.4vw,26px);line-height:1.55;margin-bottom:12px">${esc(cityName)}の相場を見て、<br>「うちはいくら？」と思ったら。</h2>
    <p style="font-size:14.5px;line-height:1.9;color:rgba(255,255,255,.88);margin-bottom:24px">地区の相場はあくまで目安です。同じ地区でも、道路付け・形・建物の状態で価格は変わります。売るかどうか決めていなくて大丈夫です。まずは個別の数字を知ってから考えてください。相談・査定は無料、売却の義務はありません。</p>
    <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
      <a href="/form/?city=${encodeURIComponent(cityName)}" class="btn btn-pk" data-track="area-next-form">この地区で無料AI査定 →</a>
      <a href="https://liff.line.me/1645278921-kWRPP32q/?accountId=181zlaqz" class="btn btn-gw" target="_blank" rel="noopener" data-track="area-next-line">LINEで相談する</a>
    </div>
    <p style="font-size:13px;color:rgba(255,255,255,.65);margin-top:16px">電話でもどうぞ：<a href="tel:0727028043" data-track="area-next-tel" style="color:#fff;text-decoration:underline">072-702-8043</a>（平日・土 10:00〜19:00）</p>
  </div>
</section>
`;
  const anchor = '<section class="faq-sec"';
  if (!html.includes(anchor)) return html;
  return html.replace(anchor, block + anchor);
}

// カウントアップの初期表示は実数（JSなし・読み上げでも読める）。JSは表示後にアニメーションする
function fixCountupInitial(html) {
  return html.replace(/data-countup="(\d+)">0</g, (m, n) => 'data-countup="' + n + '">' + Number(n).toLocaleString('ja-JP') + '<');
}

function bakeAll(root) {
  const log = [];
  try {
    let dataPath = path.join(root, 'assets/data/district-stats.json');
    if (!fs.existsSync(dataPath)) dataPath = path.join(__dirname, '..', 'assets/data/district-stats.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    const cities = data.cities || {};
    for (const slug of Object.keys(cities)) {
      const file = path.join(root, 'area', slug, 'index.html');
      if (!fs.existsSync(file)) continue;
      const html = fs.readFileSync(file, 'utf8');
      if (!html.includes('dist-tbody')) continue;
      const r = bakeDistrictTable(html, cities[slug]);
      r.html = fixCountupInitial(areaNextStep(r.html, cities[slug].city || slug));
      if (r.html !== html) {
        fs.writeFileSync(file, r.html);
        log.push(slug + ': ' + r.picked + '/' + r.total + '地区を静的焼き込み' + (r.excerpt ? '（抜粋）' : ''));
      }
    }
    const topIndex = path.join(root, 'index.html');
    if (fs.existsSync(topIndex)) {
      const html = fs.readFileSync(topIndex, 'utf8');
      const fixed = fixCountupInitial(html);
      if (fixed !== html) { fs.writeFileSync(topIndex, fixed); log.push('index: カウントアップ初期値を実数に'); }
    }
    const areaIndex = path.join(root, 'area', 'index.html');
    if (fs.existsSync(areaIndex) && cities[RANK_DEFAULT_CITY]) {
      const html = fs.readFileSync(areaIndex, 'utf8');
      if (html.includes('rank-list')) {
        const r = bakeRanking(html, cities[RANK_DEFAULT_CITY]);
        if (r.html !== html) {
          fs.writeFileSync(areaIndex, r.html);
          log.push('area/index: ランキング ' + r.count + '件を静的焼き込み');
        }
      }
    }
  } catch (e) {
    log.push('地区データの焼き込みをスキップ: ' + e.message);
  }
  return log;
}

if (require.main === module) {
  const root = path.join(__dirname, '..');
  const log = bakeAll(root);
  console.log('[bake-district] ' + (log.join(' / ') || '変更なし'));
}

module.exports = { bakeAll };
