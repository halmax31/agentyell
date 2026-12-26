/* ============================================================
   地区別相場データ公開ページ(/data/)の生成 — berger/data-page
   scripts/bake-data.js

   目的:
     assets/data/kansai-district-stats.json(国土交通省「不動産情報ライブラリ」
     不動産取引価格情報の集計。関西2府4県・183市区町村・6,361地区)から、
     /data/ ハブ → 府県ページ(/data/pref/) → 市区町村ページ(/data/<slug>/)
     の階層で静的ページを生成する。外部メディア・他サイトが引用しやすい
     「共有できる1URL」のデータページにするためのもの。
     数字はすべて JSON から自動計算し、手書きの集計値は入れない。
     district-stats.json（メイン11市町・ブラウザfetch用）は使わない。
     2026-12-14 関西全域へ拡張（旧: 11市町・2,144地区）。
     地区数が少なく取引も少ない市区町村（地区5未満かつ取引30件未満）は
     ページは作るが noindex とし、sitemapにも載せない（薄いページ対策）。

   2026-12-06 追加(地区個別ページ):
     Google の AI 回答で「地区名+坪単価」の検索に競合の地区単体
     ページが引用され自社が負けているため、主要地区に個別ページ
     /data/<市slug>/<地区slug>/ を新設した。選定の最優先基準は
     「自社の成約実績(?api=results の HP公開分)がある地区」で、
     実績のある地区のページには /results/ と同じ仕様の実績カードを
     相場データと並べて出す。実績が無い地区には出さない。
     地区ページの生成には build-cms が正規化した実績リスト
     (allResults)が必要なので、bakeAll(root, results, reviewsByCase)
     の形で受け取る。実績が取得できなかったビルドでは地区ページを
     生成せず、既存ファイルをそのまま残す(一覧ページは常時生成)。

   方式:
     ページの枠は build-cms.js と同じく sell/index.html の
     head / header / footer を流用し、本文を生成して書き出す。
     冪等(何度実行しても同じ結果)。
     失敗しても例外を投げず、呼び出し側の公開を止めない。
   ============================================================ */

const fs = require('fs');
const path = require('path');

const SITE = 'https://agentyell.jp';
const ORG = 'AGEnt-YeLL エージェントエール';
const { PREF_ORDER, PREF_SLUGS, MAIN_SLUGS } = require('./kansai-municipalities');
// 対応ティア: 1=メイン11市町（/area/連携） 2=兵庫・大阪・京都の他市区町村
// 3=奈良・滋賀・和歌山（データ公開と対応範囲を分けて明示する）
const tierOf = (slug, cityObj) => MAIN_SLUGS.includes(slug) ? 1
  : (['兵庫県', '大阪府', '京都府'].includes(cityObj && cityObj.pref) ? 2 : 3);
const isIndexableCity = (cityObj) => {
  const ds = (cityObj && cityObj.districts) || [];
  const n = ds.reduce((a, d) => a + (d.n || 0), 0);
  return ds.length >= 5 || n >= 30;
};
const cityLabel = (cityObj) => !cityObj ? '' : (cityObj.city === cityObj.pref ? cityObj.city : (cityObj.pref || '') + cityObj.city);

const fmt = (n) => Math.round(n).toLocaleString('ja-JP');
// 冒頭の結論表示用: 坪単価を万円（小数第1位）で感覚読みできる形にする。
// 正確値は title / description / JSON-LD / 表・注記に残す（2026-12-15 human-likable audit P0）。
const manTsuboOf = (tsubo) => '約' + (Math.round(tsubo / 1000) / 10).toLocaleString('ja-JP', { maximumFractionDigits: 1 }) + '万円';
// 万円表示（小数第1位）。正確な円表示は表・注記・aria-labelに残す
const manOf = (yen) => '約' + (Math.round(yen / 1000) / 10).toLocaleString('ja-JP', { maximumFractionDigits: 1 }) + '万円';
const pctOf = (v, max) => Math.max(0, Math.min(100, max ? v / max * 100 : 0)).toFixed(1);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ymdJ = (s) => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[1]}年${Number(m[2])}月${Number(m[3])}日` : String(s || ''); };
// build-cms.js の num と同じ(面積などの小数表示用)
const num = (n) => (n == null || n === '') ? '' : Number(n).toLocaleString('ja-JP');
// 絵文字・記号文字は使わずSVGアイコンに統一する（2026-12-26 P1。data範囲）
const STAR_PATH = 'M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.4l-5.8 3-1.1-6.4L.4 9.4l6.5-.9z';
const starsSvg = (n) => {
  if (!(n >= 1 && n <= 5)) return '';
  let s = '';
  for (let i = 1; i <= 5; i++) {
    s += '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + STAR_PATH + '" fill="' + (i <= n ? '#E8A020' : 'none') + '" stroke="#E8A020" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  }
  return '<span class="data-stars" role="img" aria-label="5段階中' + n + '">' + s + '</span>';
};
const ARROW_SVG = '<svg class="data-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 12h15M13 5l7 7-7 7"/></svg>';
const SEARCH_SVG = '<svg class="data-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';

// AI引用・検索から相場だけ見て離脱する人向けの悩み別案内（2026-12-14）。
// 相場の次の一手を「相続／空き家／売れない」の3択で示し、HP悩みページへ誘導する。
// 広告専用LP(/lp-ad/)にはリンクしない（HPから到達させない運用のため）。
const AREA_NOTE = '<p class="data-note">拠点は兵庫県川西市です。対応できる地域・内容は、ご相談時に確認します。関西でも対応できない地域があります。</p>';
function worryGuideHtml(source) {
  const items = [
    ['相続した実家をどうするか迷っている', '/akiya/', 'sozoku'],
    ['空き家を置いたままになっている', '/akiya/', 'akiya'],
    ['売れない・他社で断られた家がある', '/lp/urenai/', 'urenai'],
  ];
  return '<div style="max-width:760px;margin:18px 0 0"><h3 style="font-weight:700;font-size:16px;margin:0 0 8px">相場を見たあと、次に気になることは？</h3>' +
    '<div class="cms-chips">' + items.map((r) =>
      '<a class="cms-chip" href="' + r[1] + '" data-track="data-worry-' + source + '-' + r[2] + '">' + r[0] + '</a>').join('') +
    '</div><p style="font-size:13.5px;line-height:1.8;color:#555;margin:6px 0 0">売るかどうか決めていなくても大丈夫です。まずは状況に合うページで、進め方だけ確認してください。</p></div>';
}


// 査定フォームへの引き継ぎURL（2026-12-15）。フォーム側は city/district/area/estimate を
// 受けて住所・土地面積を自動入力する。地区ページから素の /form/ に飛ばすと
// 入れ直しになるため、市区町村・地区ページでは必ず引き継ぐ。
function formUrl(city, district) {
  const q = [];
  if (city) q.push('city=' + encodeURIComponent(city));
  if (district) q.push('district=' + encodeURIComponent(district));
  return '/form/' + (q.length ? '?' + q.join('&') : '');
}
// ミニ査定（主要地区ページのみ）。土地面積1入力（㎡／坪切替、初期値㎡）で、
// 地区の取引中央値から土地だけの目安幅をその場で出す。建物は含まない・査定額の
// 保証ではない旨を明記し、詳しい査定は地区名と面積（㎡）を引き継いで本フォームへ。
// 個人情報は取得しない。登記簿・課税明細は㎡表記のため㎡を初期表示にする。
function miniAssessHtml(def, d, cityName) {
  const eeru = d.n < 5
    ? '取引が少ない地区だから、参考値として見てね。'
    : (d.n >= 15 ? '取引が多い地区で、目安として使いやすいよ。' : '件数はほどほど。幅もあわせて見てね。');
  return '<section class="data-mini" aria-label="土地価格の目安計算">' +
    '<h2 class="data-mini-title">' + esc(def.name) + 'の土地、広さから目安を出す</h2>' +
    '<p class="data-mini-eeru">エールくん：' + eeru + '</p>' +
    '<div class="data-mini-row"><label for="mini-area">土地の広さ</label>' +
    '<input id="mini-area" type="number" inputmode="decimal" min="1" max="33058" step="0.01" placeholder="例：132" aria-describedby="mini-note">' +
    '<span class="data-mini-unit" role="group" aria-label="面積の単位">' +
    '<button type="button" id="mini-unit-sqm" class="is-on" aria-pressed="true">㎡</button>' +
    '<button type="button" id="mini-unit-tsubo" aria-pressed="false">坪</button></span>' +
    '<button type="button" id="mini-btn" data-track="data-mini-calc">目安を出す</button></div>' +
    '<p id="mini-result" class="data-mini-result" aria-live="polite"></p>' +
    '<p id="mini-note" class="data-mini-note">広さ×この地区の中央値の単純計算です。査定額ではありません。土地だけの目安です（建物の価格は含みません）。' + esc(def.name) + 'の取引中央値 ' + fmt(d.median) + '円/㎡（' + fmt(d.tsubo) + '円/坪、取引' + d.n + '件）で計算します。実際の価格は立地・接道・土地の形・建物の状態などで変わり、この金額での売却を保証するものではありません。入力内容は送信されません。</p>' +
    '<p class="data-mini-next" id="mini-next" hidden><a id="mini-form-link" href="' + formUrl(cityName, def.name) + '" data-track="data-mini-to-form">建物込みで詳しく見る（無料AI査定）</a></p>' +
    '</section>' +
    '<script>(function(){var b=document.getElementById("mini-btn");if(!b)return;' +
    'var inp=document.getElementById("mini-area"),unit="sqm",CONV=3.30579;' +
    'var bs=document.getElementById("mini-unit-sqm"),bt=document.getElementById("mini-unit-tsubo");' +
    'function setUnit(u){if(u===unit)return;var v=parseFloat(inp.value);' +
    'if(v>0)inp.value=Math.round((u==="tsubo"?v/CONV:v*CONV)*100)/100;' +
    'unit=u;inp.placeholder=u==="sqm"?"例：132":"例：40";inp.max=u==="sqm"?"33058":"10000";' +
    'bs.classList.toggle("is-on",u==="sqm");bt.classList.toggle("is-on",u==="tsubo");' +
    'bs.setAttribute("aria-pressed",u==="sqm"?"true":"false");bt.setAttribute("aria-pressed",u==="tsubo"?"true":"false");}' +
    'bs.addEventListener("click",function(){setUnit("sqm");});' +
    'bt.addEventListener("click",function(){setUnit("tsubo");});' +
    'b.addEventListener("click",function(){var v=parseFloat(inp.value);var r=document.getElementById("mini-result");' +
    'var sqm=unit==="sqm"?v:v*CONV;' +
    'if(!v||v<=0||sqm>33058){r.textContent=unit==="sqm"?"土地の広さを㎡で入れてください（例：132）。":"土地の広さを坪で入れてください（例：40）。";return;}' +
    'var med=' + d.median + ',lo=' + d.q25 + ',hi=' + d.q75 + ';' +
    'var man=function(x){return Math.round(x/10000).toLocaleString("ja-JP");};' +
    'r.innerHTML="土地だけなら <strong>約"+man(med*sqm)+"万円</strong> 前後' + (d.n >= 5 ? '（幅の目安：約"+man(lo*sqm)+"万円〜約"+man(hi*sqm)+"万円）' : '') + '";' +
    'var a=document.getElementById("mini-form-link");' +
    'a.href="' + formUrl(cityName, def.name) + '&area="+Math.round(sqm*100)/100+"&estimate="+Math.round(med*sqm);' +
    'document.getElementById("mini-next").hidden=false;' +
    'if(typeof gtag==="function")gtag("event","data_mini_calc",{district:"' + esc(def.name) + '",unit:unit});' +
    '});})();</script>';
}

/* ---------- 地区個別ページの対象(明示定義) ----------
   slug は地区名のローマ字読みを実装時に固定で定義する(自動生成の当て字はしない)。
   name: district-stats.json 内の地区名(完全一致で引く)
   townBase: 成約実績の town(町名)との突合用ベース名。town が
     「townBase」「townBase+丁目(漢数字1字)」なら同じ地区とみなす。
   extraTowns: 上記ルールで拾えない町名(例: 多田院西)を明示で足す。
   apiCities: 実績APIの city 表記が統計側の市名と違う場合の別名
     (例: 大阪市生野区 / 京都市東山区)。
   reason: 選定理由(報告・保守用) */
const DISTRICT_PAGES = [
  // --- 成約実績がある地区(最優先) ---
  { city: 'kawanishi', d: 'nishitada', name: '西多田', townBase: '西多田', reason: '成約実績1件(2026-09・土地1,900万円)' },
  { city: 'kawanishi', d: 'minami-hanayashiki', name: '南花屋敷', townBase: '南花屋敷', reason: '成約実績2件(2026-01・2024-04)' },
  { city: 'kawanishi', d: 'seiwadai-nishi', name: '清和台西', townBase: '清和台西', pair: '清和台東', compare: ['清和台西','清和台東','西多田','東多田','多田院'], title: '清和台の坪単価｜清和台西・清和台東の土地の取引価格（坪単価）比較｜川西市の地区別データ｜' + ORG, h1: '川西市 清和台（清和台西・清和台東）の坪単価・土地相場', reason: '成約実績1件(2024-09・マンション)。n=8だが実績優先で選定',
    // 公的地価(2026-12-21追加)。清和台内の地点は公示=東4丁目の住宅地・基準=西4丁目の商業地が
    // 各1地点のみ。地点名・用途の併記必須(西の住宅地公示・東の基準地は存在しない)。
    // 更新: 公示は毎年3月下旬・基準地価は毎年9月下旬に新値。seriesに1行足し date/source/checked を更新。
    landPrice: {
      areaLabel: '清和台',
      checked: '2026年12月21日',
      desc: '東4丁目の住宅地の公示地価75,000円/㎡（2026年）、西4丁目の商業地の基準地価90,800円/㎡と推移も掲載。',
      points: [
        { kind: '公示地価', use: '住宅地', place: '清和台東4丁目2番29', code: '川西-3', date: '2026年1月1日', dateShort: '1月1日時点',
          source: '国土交通省「地価公示」令和8年（標準地番号 川西-3、価格時点：令和8年1月1日）',
          series: [[2022, 66000, null], [2023, 68000, 3.0], [2024, 70300, 3.4], [2025, 73000, 3.8], [2026, 75000, 2.7]] },
        { kind: '基準地価', use: '商業地', place: '清和台西4丁目1番7外', code: '川西5-3', date: '2026年7月1日', dateShort: '7月1日時点',
          note: '大通り沿いの店舗用地（商業地）の価格です。住宅地の価格ではありません。',
          source: '兵庫県「令和8年都道府県地価調査（基準地価）」（基準地番号 川西5-3、価格時点：令和8年7月1日）',
          series: [[2022, 87500, null], [2023, 87500, 0.0], [2024, 89000, 1.7], [2025, 90000, 1.1], [2026, 90800, 0.9]] },
      ],
    } },
  { city: 'kawanishi', d: 'tadain', name: '多田院', townBase: '多田院', extraTowns: ['多田院西'], reason: '成約実績1件(2024-02・戸建)。n=6だが実績優先で選定' },
  { city: 'osaka', d: 'ikuno-tsuruhashi', name: '生野区 鶴橋', townBase: '鶴橋', apiCities: ['大阪市生野区'], reason: '成約実績1件(2024-03・戸建890万円)' },
  { city: 'amagasaki', d: 'osho-nishimachi', name: '大庄西町', townBase: '大庄西町', reason: '成約実績1件(2023-08・戸建280万円)。n=21' },
  { city: 'kyoto', d: 'higashiyama-fukuine-kakinomotocho', name: '東山区 福稲柿本町', townBase: '福稲柿本町', apiCities: ['京都市東山区'], reason: '成約実績1件(2023-09・戸建1,025万円)。n=3(参考値)だが実績優先で選定' },
  // --- 川西市の主要地区(データ件数・需要) ---
  { city: 'kawanishi', d: 'seiwadai-higashi', name: '清和台東', townBase: '清和台東', pair: '清和台西', compare: ['清和台西','清和台東','西多田','東多田','多田院'], landPriceLink: '/data/kawanishi/seiwadai-nishi/#landprice', reason: 'n=18。「清和台 坪単価」で競合ページがAI回答に引用された地区' },
  { city: 'kawanishi', d: 'kamo', name: '加茂', townBase: '加茂', reason: 'n=16' },
  { city: 'kawanishi', d: 'higashi-tada', name: '東多田', townBase: '東多田', reason: 'n=15。多田エリアの中心(統計に「多田」単独の地区は無い)' },
  { city: 'kawanishi', d: 'kushiro', name: '久代', townBase: '久代', reason: 'n=15' },
  { city: 'kawanishi', d: 'hiuchi', name: '火打', townBase: '火打', reason: 'n=10。当社の所在地の地区' },
];
const pageDefOf = (citySlug, districtName) => DISTRICT_PAGES.find((p) => p.city === citySlug && p.name === districtName) || null;

/* ---------- 成約実績の地区突合 ----------
   実績の town(町名)は丁目付き(例: 西多田二)で、統計の地区名は丁目なし。
   townBase と完全一致、または townBase+丁目漢数字1字、または extraTowns
   に含まれる場合のみ同じ地区とみなす。推測で広げない。 */
const CHOME = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
/* 町名の正規化: 末尾の「数字+丁目」(例: 西多田二丁目・多田院西1丁目)を取り除く。
   APIの town は 2026-12-08 から丁目まで含む完全表記になったため、旧来の
   切れた表記(西多田二)前提の突合だと実績が地区に紐付かなくなった。 */
function townNorm_(t) {
  return String(t || '')
    .replace(/[0-9０-９一二三四五六七八九十]+丁目$/, '')
    .replace(/[0-9０-９一二三四五六七八九十]+$/, '');
}
function matchResults(def, cityName, results) {
  const cities = [cityName].concat(def.apiCities || []);
  return (results || []).filter((r) => {
    if (!cities.includes(r.city)) return false;
    const t = String(r.town || '');
    if (!t) return false;
    if ((def.extraTowns || []).includes(t)) return true;
    if (t === def.townBase) return true;
    const n = townNorm_(t);
    if ((def.extraTowns || []).includes(n)) return true;
    if (n === def.townBase) return true;
    return t.startsWith(def.townBase) && t.length === def.townBase.length + 1 && CHOME.includes(t.slice(-1));
  });
}

/* ---------- 成約実績カード ----------
   /results/ の resultCard(build-cms.js)と表示仕様をそろえた複製。
   タグ判定は scripts/result-tags.js の共通定義を使い、チップの並びも
   /results/ と同じ RESULT_CHIPS の順・種類に合わせる。 */
const { tagLabels } = require('./result-tags');
const RESULT_CHIPS = ['再建築不可', '相続', '空き家', 'リフォームあり', '私道負担', '狭小地', '借地', '事故物件', '遠方在住'];
const resultTags = (r) => { const ls = tagLabels(r); return RESULT_CHIPS.filter((k) => ls.includes(k)); };

/* 成約カード題名の型: 「所在地の種別」（例: 川西市 清和台西一丁目のマンション）。
   APIのtitleが所在地のみで返る場合に種別が落ちるドリフトを防ぐ（2026-12-26 夜通し続き）。 */
function cardTitle(r, place) {
  const t = String(r.title || '').trim();
  const type = String(r.type || '').trim();
  if (!t) return type ? place + 'の' + type : place;
  if (type && !t.includes(type) && t.startsWith(place)) return t + 'の' + type;
  return t;
}
function resultCard(r, reviewsByCase) {
  const ym = String(r.date || '').match(/^(\d{4})-(\d{2})/);
  const ymText = ym ? `${ym[1]}年${parseInt(ym[2], 10)}月` : '';
  const place = [r.city, r.town].filter(Boolean).join(' ');
  const specs = [
    ['所在地', place],
    ['土地面積', r.land ? `${num(r.land)}㎡` : ''], ['建物面積', r.bldg ? `${num(r.bldg)}㎡` : ''],
  ].filter((x) => x[1]).map((x) => `<li><b>${x[0]}</b>${esc(x[1])}</li>`).join('');
  const pm = String(r.priceText || '').match(/^([\d,]+)(.*)$/);
  const priceHtml = pm ? `<span class="rs-price-num">${esc(pm[1])}</span><span class="rs-price-unit">${esc(pm[2])}</span>` : esc(r.priceText);
  const rv = r.caseNo && reviewsByCase ? reviewsByCase[r.caseNo] : null;
  const v = rv ? { rating: rv.rating, text: rv.text, label: rv.label } : r.voice;
  const voice = v ? `<div class="rs-voice">お客様の声${starsSvg(v.rating) ? '（' + starsSvg(v.rating) + '）' : ''}：「${esc(String(v.text || '').slice(0, 90))}」<span> ― ${esc(v.label || '')}</span><br><a href="/voice/">お客様の声を見る ${ARROW_SVG}</a></div>` : '';
  const tags = resultTags(r);
  const tagsHtml = tags.length ? `<div class="rs-tags">${tags.map((t) => `<span class="rs-tag">${esc(t)}</span>`).join('')}</div>` : '';
  const hitokoto = r.hitokoto ? `<p class="rs-hitokoto">「${esc(r.hitokoto)}」</p>` : '';
  return `<article class="cms-card rs-card">
  <div class="cms-card-body">
    <div class="rs-badges"><span class="cms-badge sold">成約済</span>${r.type ? `<span class="rs-badge">${esc(r.type)}</span>` : ''}${ymText ? `<span class="rs-badge">${ymText}成約</span>` : ''}</div>
    ${tagsHtml}
    <h3>${esc(cardTitle(r, place))}</h3>
    ${hitokoto}
    <div class="rs-price"><span class="rs-price-label">成約価格</span>${priceHtml}</div>
    <ul class="cms-specs">${specs}</ul>
    ${r.note ? `<div class="rs-point"><b>ポイント</b>${esc(r.note)}</div>` : ''}
    ${voice}
  </div>
</article>`;
}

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
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    // sell/index.html のヒーロー画像preloadは生成ページでは未使用（2026-12-26第11弾A実測:
    // blog/data/results等223ページが未表示画像94KBを高優先度で取得していた）ため枠から除去。
    .replace(/<link rel="preload" as="image"[^>]*sell-house-exterior[^>]*>\n?/, '');
  const header = (src.match(/<header>[\s\S]*?<\/header>/) || [''])[0];
  // フッターロゴ（非ヒーロー）は遅延読込。ヘッダーロゴはeager維持（2026-12-26速度P1、build-cms.jsと同形）
  const footer = ((src.match(/<!-- Float Button Container -->[\s\S]*?<\/footer>/) || [''])[0])
    .replace('<img src="/assets/img/logo-400.png" alt="AGEnt-YeLL（エージェントエール）" width="190" height="55">',
      '<img src="/assets/img/logo-400.png" alt="AGEnt-YeLL（エージェントエール）" width="190" height="55" loading="lazy" decoding="async">');
  const script = (src.match(/<script>\s*\/\/ Float Button[\s\S]*?<\/script>/) || [''])[0];
  return { head, header, footer, script };
}

const MCTA_HTML = `<nav class="m-cta" aria-label="スマホ用クイック連絡">
  <a href="tel:0727028043" data-track="bar-tel"><span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg></span>電話する</a>
  <a href="https://liff.line.me/1645278921-kWRPP32q/?accountId=181zlaqz" class="line" target="_blank" rel="noopener" data-track="bar-line"><span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z"/></svg></span>LINEで相談</a>
  <a href="/#needs" class="primary" data-track="bar-guide"><span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h17"/><path d="M7 20v-6M12 20V6M17 20v-9"/></svg></span>案内図</a>
</nav>`;

const PAGE_CSS = `<style>
.data-table-wrap{overflow-x:auto;margin:16px 0 8px}
.data-table{width:100%;border-collapse:collapse;font-size:14.5px;min-width:560px}
.data-table th,.data-table td{border:1px solid #E0DDD5;padding:7px 10px;text-align:left;vertical-align:top}
.data-table th{background:#F8F5F0;white-space:nowrap}
.data-table td.num,.data-table th.num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.data-ref{display:inline-block;margin-left:6px;padding:1px 7px;border:1px solid #C93366;color:#C93366;border-radius:99px;font-size:12px;font-weight:700;white-space:nowrap}
.data-city-lead{font-size:15px;line-height:1.9;color:#333;margin:4px 0 4px}
.data-note{font-size:13.5px;color:#5a5a6a;line-height:1.8;margin:8px 0 24px}
/* 2026-12-26 性能P2: 生成器の繰り返しインラインstyleを集約（宣言は従来と同一・見た目不変） */
.data-h1{font-size:27px;line-height:1.5;margin:8px 0 12px}
.data-lead{font-size:15.5px;line-height:1.95;max-width:760px}
.data-body{font-size:15px;line-height:1.95;max-width:760px}
.data-cta-t{font-weight:700;font-size:17px;margin:0 0 6px}
.data-cta-p{font-size:14.5px;line-height:1.8;margin:0 0 8px}
.data-sec{margin:0 0 8px}
.data-sold{display:inline-block;margin-left:6px;padding:1px 7px;background:#1C3B8C;color:#fff;border-radius:99px;font-size:12px;font-weight:700;white-space:nowrap}
.cms-faq details+details{border-top:1px solid #E0DDD5}
.cms-faq summary{padding:12px 16px;background:#F8F5F0;font-weight:700;font-size:15px;cursor:pointer}
.cms-faq details p{margin:0;padding:12px 16px;font-size:15px;line-height:1.85}
.data-compare th:first-child,.data-compare td:first-child{position:sticky;left:0;background:#fff}
.data-compare th:first-child{background:#F8F5F0}
.data-mini{max-width:760px;margin:20px 0;padding:16px;border:2px solid #1C3B8C;border-radius:12px;background:#fff;box-sizing:border-box}
.data-mini-title{font-weight:700;font-size:17px;margin:0 0 4px}
.data-mini-eeru{font-size:14px;color:#1C3B8C;margin:0 0 12px}
.data-mini-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.data-mini-row label{font-weight:700;font-size:15px}
.data-mini-row input{width:110px;max-width:34vw;padding:10px;font-size:17px;border:1.5px solid #999;border-radius:8px;box-sizing:border-box}
.data-mini-unit{display:inline-flex;border:1.5px solid #1C3B8C;border-radius:99px;overflow:hidden}
.data-mini-unit button{padding:10px 14px;font-size:15px;font-weight:700;color:#1C3B8C;background:#fff;border:0;cursor:pointer;min-height:44px;min-width:52px}
.data-mini-unit button.is-on{background:#1C3B8C;color:#fff}
.data-mini-row>button{padding:11px 18px;font-size:16px;font-weight:700;color:#fff;background:#C93366;border:0;border-radius:99px;cursor:pointer;min-height:44px}
.data-mini-result{font-size:17px;line-height:1.7;margin:12px 0 0;min-height:1.7em}
.data-mini-note{font-size:13.5px;color:#555;line-height:1.8;margin:8px 0 0}
.data-mini-next{margin:12px 0 0}
.data-mini-next a{display:inline-block;padding:11px 18px;border:2px solid #1C3B8C;border-radius:99px;color:#1C3B8C;font-weight:700;text-decoration:none}
.data-summary{background:#F8F5F0;border-left:4px solid #1C3B8C;border-radius:0 8px 8px 0;padding:14px 16px;font-size:15.5px;line-height:1.9;max-width:760px;margin:0 0 20px}
.data-search{max-width:760px;margin:16px 0 4px}
.data-search label{display:block;font-weight:700;font-size:15px;margin:0 0 6px}
.data-search input{width:100%;box-sizing:border-box;padding:12px;font-size:16px;border:1.5px solid #999;border-radius:8px;min-height:44px}
.data-search-count{font-size:13.5px;color:#555;margin:6px 0 0}
.data-district-wrap{max-height:60dvh;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;border:1px solid #E0DDD5;border-radius:8px}
.data-district-wrap thead th{position:sticky;top:0;z-index:2}
.data-ic{width:1em;height:1em;vertical-align:-.12em}
.data-search label .data-ic{width:18px;height:18px;vertical-align:-3px;margin-right:6px;color:#1C3B8C}
.data-stars{display:inline-flex;gap:1px;vertical-align:-2px}
.data-stars svg{width:15px;height:15px;display:block}
.data-chart{max-width:760px;margin:18px 0 4px}
.data-chart-title{font-weight:700;font-size:16.5px;margin:0 0 4px}
.data-chart svg{display:block;width:100%;height:auto}
.data-bars{max-width:760px;margin:10px 0 4px}
.data-bar-row{display:grid;grid-template-columns:minmax(76px,112px) 1fr minmax(96px,auto);align-items:center;gap:10px;padding:5px 0}
.data-bar-name{font-size:14.5px;font-weight:700;line-height:1.45}
.data-bar-name a{display:inline-block;padding:6px 0}
.data-bar-name small{display:block;font-size:12.5px;font-weight:400;color:#5a5a6a}
.data-bar-track{background:#EDE9E1;border-radius:99px;height:18px;overflow:hidden}
.data-bar-fill{display:block;height:18px;background:#7FA6D9;border-radius:99px;min-width:6px}
.data-bar-row.is-self .data-bar-fill{background:#1C3B8C}
.data-bar-val{font-size:15px;font-weight:700;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.data-bar-val small{display:block;font-size:12.5px;font-weight:400;color:#5a5a6a}
.data-band{display:block;position:relative;height:8px;background:#EDE9E1;border-radius:99px;margin:6px 0 2px;min-width:104px}
.data-band i{position:absolute;top:0;height:8px;background:#7FA6D9;border-radius:99px}
.data-band b{position:absolute;top:-2px;width:3px;height:12px;background:#1C3B8C;border-radius:2px;transform:translateX(-50%)}
/* 固定バー「案内図」見切れ修正（2026-12-26 担当K）:
   テンプレ nav{margin-left:40px} が .m-cta に漏れてバーが右へ40pxずれ、
   さらに丸型LINEボタン（.float-btn-container、bottom24px）が案内図セルに重なっていた。
   バー自体にLINE導線があるため、スマホでは丸ボタンを出さない（impact.cssの意図どおり）。 */
.m-cta{margin:0}
@media(max-width:860px){.float-btn-container{display:none!important}}
/* 地区表のモバイルカード化（2026-12-26 担当K）:
   min-width:560pxの横スクロール表を、640px以下では1行=1カードにし、
   列名は data-label で各値の左に出す。数字・文言は表のまま（表示だけ変更）。 */
@media(max-width:640px){
.data-table-wrap{overflow-x:visible}
.data-district-wrap{overflow-x:hidden;overflow-y:auto;padding:10px;box-sizing:border-box}
.data-table{display:block;min-width:0;font-size:15px}
.data-table caption{display:block}
.data-table thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.data-table tbody{display:block}
.data-table tr{display:block;border:1px solid #E0DDD5;border-radius:10px;padding:10px 12px;margin:0 0 10px;background:#fff}
.data-table td{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;border:0;padding:3px 0}
.data-table td::before{content:attr(data-label);font-size:13.5px;color:#5a5a6a;font-weight:700;flex:none}
.data-table td:first-child{justify-content:flex-start;font-size:16.5px;font-weight:700;padding:0 0 6px;margin:0 0 4px;border-bottom:1px solid #EDE9E1}
.data-table td:first-child::before{content:none}
.data-table .data-band{flex:1 1 100%;min-width:0}
.data-compare td:first-child{position:static}
.data-ref,.data-sold{font-size:13px}
}
</style>`;

// ページの枠(head+meta+header/footer)を組み立てる共通処理
function frame(tpl, o) {
  const meta = [
    `<title>${esc(o.title)}</title>`,
    `<meta name="description" content="${esc(o.desc)}">`,
    `<link rel="canonical" href="${o.url}">`,
    ...(o.noindex ? ['<meta name="robots" content="noindex,follow">'] : []),
    '<meta property="og:type" content="website">',
    `<meta property="og:url" content="${o.url}">`,
    `<meta property="og:title" content="${esc(o.title)}">`,
    `<meta property="og:description" content="${esc(o.desc)}">`,
    `<meta property="og:image" content="${SITE}/assets/og.png">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:locale" content="ja_JP">',
    `<meta property="og:site_name" content="${ORG}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(o.title)}">`,
    `<meta name="twitter:description" content="${esc(o.desc)}">`,
    `<meta name="twitter:image" content="${SITE}/assets/og.png">`,
    '<link rel="stylesheet" href="/assets/cms.css?v=20261226i">',
    // site-polish（2026-12-26 担当K）: AA色・focus-visible・小文字下限を地区/dataへ波及。版数は他ページ最新に合わせる
    '<link rel="stylesheet" href="/assets/site-polish.css?v=20261226l">',
    PAGE_CSS,
    ...(o.ld || []).map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`),
  ].join('\n');
  return `${tpl.head}\n${meta}\n</head>\n<body>\n<a class="skip-link" href="#main">本文へスキップ</a>\n${tpl.header}\n<main id="main" tabindex="-1">\n${o.main}\n</main>\n${tpl.footer}\n${MCTA_HTML}\n${tpl.script}\n</body>\n</html>\n`;
}

function districtRow(d, citySlug, soldCount, scaleMax) {
  const def = pageDefOf(citySlug, d.name);
  const badge = d.n < 5 ? '<span class="data-ref">参考値</span>' : '';
  const sold = soldCount > 0 ? '<span class="data-sold">成約実績あり</span>' : '';
  const nameHtml = def
    ? '<a href="/data/' + citySlug + '/' + def.d + '/">' + esc(d.name) + '</a>' + badge + sold
    : esc(d.name) + badge + sold;
  const trAttr = (def ? ' id="d-' + def.d + '"' : '') + ' data-name="' + esc(d.name) + '"';
  // 価格帯バー（2026-12-26 P1）: 帯=価格レンジ（真ん中50%）、縦線=中央値。
  // 5件未満はレンジ非表示の既存ルールどおり帯を出さず、表示済みの中央値の縦線だけにする。
  const band = scaleMax
    ? '<span class="data-band" aria-hidden="true">' +
      (d.n < 5 ? '' : '<i style="left:' + pctOf(d.q25, scaleMax) + '%;width:' + Math.max(1.5, pctOf(d.q75 - d.q25, scaleMax)) + '%"></i>') +
      '<b style="left:' + pctOf(d.median, scaleMax) + '%"></b></span>'
    : '';
  return '<tr' + trAttr + '><td>' + nameHtml + '</td>' +
    '<td class="num" data-label="中央値（円/㎡）">' + fmt(d.median) + band + '</td>' +
    '<td class="num" data-label="坪単価（円/坪）">' + fmt(d.tsubo) + '</td>' +
    '<td class="num" data-label="取引件数">' + d.n + '件</td>' +
    '<td class="num" data-label="価格レンジ（円/㎡）">' + (d.n < 5 ? '—' : fmt(d.q25) + '〜' + fmt(d.q75)) + '</td></tr>';
}

function cityRows(data) {
  return Object.keys(data.cities || {}).map((slug) => {
    const c = data.cities[slug];
    const ds = c.districts || [];
    const totalN = ds.reduce((s, d) => s + (d.n || 0), 0);
    const sorted = ds.slice().sort((a, b) => b.median - a.median);
    return {
      slug, city: c.city, pref: c.pref || '', code: c.code || '', districts: ds, sorted, totalN,
      top: sorted[0] || null,
      minMedian: ds.length ? Math.min(...ds.map((d) => d.median)) : 0,
      maxMedian: ds.length ? Math.max(...ds.map((d) => d.median)) : 0,
    };
  });
}
function citySummaryTable(rows) {
  const out = ['<div class="data-table-wrap"><table class="data-table"><thead><tr>' +
    '<th scope="col">市区町村</th><th scope="col" class="num">地区数</th><th scope="col" class="num">取引件数</th>' +
    '<th scope="col" class="num">地区中央値の範囲（円/㎡）</th><th scope="col">中央値が最も高い地区</th></tr></thead><tbody>'];
  const scaleMax = Math.max(...rows.map((r) => r.maxMedian), 0);
  for (const r of rows) {
    const band = scaleMax
      ? '<span class="data-band" aria-hidden="true"><i style="left:' + pctOf(r.minMedian, scaleMax) + '%;width:' + Math.max(1.5, pctOf(r.maxMedian - r.minMedian, scaleMax)) + '%"></i></span>'
      : '';
    out.push('<tr><td><a href="/data/' + r.slug + '/">' + esc(r.city) + '</a></td>' +
      '<td class="num" data-label="地区数">' + r.districts.length + '地区</td>' +
      '<td class="num" data-label="取引件数">' + fmt(r.totalN) + '件</td>' +
      '<td class="num" data-label="地区中央値の範囲（円/㎡）">' + fmt(r.minMedian) + '〜' + fmt(r.maxMedian) + band + '</td>' +
      '<td data-label="中央値が最も高い地区">' + (r.top ? esc(r.top.name) + '（' + fmt(r.top.median) + '円/㎡）' : '—') + '</td></tr>');
  }
  out.push('</tbody></table></div>');
  return out.join('\n');
}

function buildMain(data, results) {
  const rows = cityRows(data);
  const totalDistricts = rows.reduce((s, r) => s + r.districts.length, 0);
  const totalN = rows.reduce((s, r) => s + r.totalN, 0);
  const updatedJ = ymdJ(data.updated);
  const prefs = PREF_ORDER.filter((pr) => rows.some((r) => r.pref === pr));

  const out = [];
  out.push('<div class="cms-wrap">');
  out.push('<p class="cms-crumb"><a href="/">トップ</a> ＞ 地区別 坪単価・相場データ</p>');
  out.push('<h1 class="data-h1">地区別 坪単価・相場データ（関西2府4県・全' + fmt(totalDistricts) + '地区）</h1>');
  out.push('<p class="data-lead">兵庫・大阪・京都・奈良・滋賀・和歌山の' + rows.length + '市区町村、全' + fmt(totalDistricts) + '地区の不動産取引相場をまとめた公開データです。' +
    esc(data.source || '') + 'をもとに当社が集計し、地区ごとに取引価格の坪単価・㎡単価（中央値）・取引件数・価格レンジをまとめました（集計時点：' + esc(updatedJ) + '）。売却や購入の検討、相場調べの参考資料としてご利用ください。</p>');
  out.push('<p class="data-note">掲載は、取引事例が3件以上ある地区を持つ市区町村分です（政令指定都市は市単位でまとめ、地区名に区名を付けています）。データのある全ての自治体を網羅するものではありません。当社の拠点は兵庫県川西市で、売却相談の対応は兵庫・大阪・京都を中心に行っています。地区の取引価格のデータを公開するメインエリアは11市・町です。</p>');

  out.push('<div class="rs-stats" style="margin:24px 0 8px;border-radius:8px;overflow:hidden">');
  out.push('<div class="rs-stat"><div class="rs-stat-num">' + fmt(totalDistricts) + '<small>地区</small></div><div class="rs-stat-label">対象地区数</div></div>');
  out.push('<div class="rs-stat"><div class="rs-stat-num">' + fmt(totalN) + '<small>件</small></div><div class="rs-stat-label">集計した取引件数</div></div>');
  out.push('<div class="rs-stat"><div class="rs-stat-num">' + rows.length + '<small>市区町村</small></div><div class="rs-stat-label">対象エリア（関西2府4県）</div></div>');
  out.push('<div class="rs-stat"><div class="rs-stat-num" style="font-size:22px;padding-top:8px">' + esc(updatedJ) + '</div><div class="rs-stat-label">データ集計時点</div></div>');
  out.push('</div>');

  out.push('<div class="cms-chips">' + prefs.map((pr) => {
    const prRows = rows.filter((r) => r.pref === pr);
    return '<a class="cms-chip" href="/data/pref/' + PREF_SLUGS[pr] + '/">' + esc(pr) + '<small>' + prRows.length + '市区町村・' + fmt(prRows.reduce((s, r) => s + r.districts.length, 0)) + '地区</small></a>';
  }).join('') + '</div>');

  for (const pr of prefs) {
    const prRows = rows.filter((r) => r.pref === pr);
    out.push('<section class="data-sec" id="pref-' + PREF_SLUGS[pr] + '">');
    out.push('<h2 class="cms-h2">' + esc(pr) + 'の地区別 坪単価・取引価格のデータ</h2>');
    out.push('<p class="data-city-lead">' + esc(pr) + 'の' + prRows.length + '市区町村・全' + fmt(prRows.reduce((s, r) => s + r.districts.length, 0)) + '地区分です。市区町村名を選ぶと、その市区町村の全地区の相場表が見られます。' +
      '<a href="/data/pref/' + PREF_SLUGS[pr] + '/">' + esc(pr) + 'のページ</a>にも同じ一覧をまとめています。</p>');
    out.push(citySummaryTable(prRows));
    out.push('</section>');
  }
  out.push('<p class="data-note">「地区中央値の範囲」は、その市区町村の各地区の中央値（㎡単価）のうち最小のものから最大のものまでの幅で、下の帯はその位置を示しています（目盛りは府県ごとに合わせています）。各地区の詳しい数字は市区町村ページの地区別表をご覧ください。</p>');

  out.push(methodHtml(data, updatedJ));
  out.push('<p class="data-body">このデータは公表された取引事例の統計値です。個別の不動産の価格は、立地・接道・土地の形・建物の状態などによって異なります。具体的な売却価格の目安は、<a href="/form/">無料AI査定</a>や現地確認のうえでご案内しています。</p>');
  out.push('<div class="cms-callout box"><h3 class="cms-callout-title" style="margin:0 0 6px;line-height:1.9">このデータの引用について</h3>' +
    '<p>本ページのデータは、出典として「AGEnt-YeLL 地区別 取引価格のデータ」と明記のうえ、ご自由に引用いただけます。引用の際は、このページ（https://agentyell.jp/data/）へのリンクをお願いします。数字を加工・集計し直した場合も、出典は元の公表データ（国土交通省「不動産情報ライブラリ」不動産取引価格情報）と本ページを併記してください。</p></div>');
  out.push(AREA_NOTE);
  out.push('<div class="cms-cta"><h3 class="data-cta-t">自分の家の価格を知りたい方へ</h3>' +
    '<p class="data-cta-p">地区の相場はあくまで目安です。住所と土地・建物の広さを入れるだけで、実取引データから目安価格をその場で表示します（無料・登録不要）。対応は兵庫・大阪・京都を中心に行っており、奈良・滋賀・和歌山など関西の他地域の物件は、所在地と状況を伺ったうえで対応できるかどうかをご案内します。</p>' +
    '<a href="/form/">無料AI査定をする</a><a href="/area/" class="alt">エリアページを見る</a><a href="/taiken/" class="alt" data-track="data-end-taiken">体験査定をはじめる</a></div>');
  out.push(worryGuideHtml('index'));
  out.push('</div>');
  return { html: out.join('\n'), totalDistricts, totalN, cityCount: rows.length };
}

// 集計方法・出典(一覧ページと地区ページで共通)
function methodHtml(data, updatedJ) {
  return '<h2 class="cms-h2">集計方法・出典・ご注意</h2>' +
    '<dl class="cms-dl">' +
    '<dt>出典</dt><dd>' + esc(data.source || '') + '（<a href="https://www.reinfolib.mlit.go.jp/" target="_blank" rel="noopener" style="word-break:break-all">https://www.reinfolib.mlit.go.jp/</a>）をもとに、当社が集計・作成したものです</dd>' +
    '<dt>集計時点</dt><dd>' + esc(updatedJ) + '時点の公表データをもとに集計' +
    (data.period && data.period.label ? '（公表済みの最新は' + esc(data.period.label) + '。国土交通省の公表は四半期ごとです）' : '') + '</dd>' +
    '<dt>中央値</dt><dd>地区内の取引の㎡単価を安い順に並べたときの真ん中の値です。新しい取引ほど重く反映しています（1年古くなるごとに重みを下げます）。土地のみの取引が少ない地区は、土地付き建物の取引から建物の価値を推定で差し引いた単価も含みます。極端に小さい・大きい面積の取引は除外しています。</dd>' +
    '<dt>坪単価</dt><dd>㎡単価の中央値を坪（約3.30579㎡）あたりに換算した値です</dd>' +
    '<dt>価格レンジ</dt><dd>第1四分位〜第3四分位（真ん中50%の取引が入る範囲）です。取引件数が5件未満の地区では表示していません</dd>' +
    '<dt>参考値</dt><dd>取引件数が5件未満の地区は、件数が少なく数字がぶれやすいため「参考値」と表示しています</dd>' +
    '</dl>';
}

function buildPage(root, data, results) {
  const tpl = loadTemplate(root);
  const { html: main, totalDistricts, totalN, cityCount } = buildMain(data, results);
  const updatedJ = ymdJ(data.updated);
  const title = '地区別 坪単価・相場データ 全' + fmt(totalDistricts) + '地区｜関西2府4県・' + cityCount + '市区町村｜' + ORG;
  const desc = '兵庫・大阪・京都・奈良・滋賀・和歌山の' + cityCount + '市区町村、全' + fmt(totalDistricts) + '地区の地区別 坪単価・相場データ。' +
    (data.source || '') + 'をもとに当社が集計し、地区ごとの坪単価・㎡単価中央値・取引件数・価格レンジを公開しています（' + updatedJ + '時点）。';
  const url = SITE + '/data/';
  const ld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'トップ', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: '地区別 坪単価・相場データ', item: url } ] },
    { '@context': 'https://schema.org', '@type': 'Dataset', name: '地区別 坪単価・相場データ（全' + fmt(totalDistricts) + '地区）',
      description: desc, url, dateModified: data.updated,
      creator: { '@type': 'Organization', '@id': SITE + '/#business', name: ORG, url: SITE + '/' },
      isBasedOn: { '@type': 'Dataset', name: '不動産取引価格情報', url: 'https://www.reinfolib.mlit.go.jp/' } },
  ];
  return { page: frame(tpl, { title, desc, url, ld, main }), totalDistricts, totalN, cityCount };
}


// 清和台西/東など pair 指定地区のみ: 近隣比較表とFAQ(本文のみ。FAQPage構造化データは
// build-cms.js の方針=Googleリッチリザルト廃止のため付けない)。数値はJSONから引く。
function districtByName(data, def, name) {
  const c = (data.cities || {})[def.city];
  return c ? (c.districts || []).find((x) => x.name === name) : null;
}
// 価格レンジ帯グラフ（2026-12-26 P0）。軸は0起点（差を大きく見せない）。
// 取引5件未満の地区は価格レンジ非表示の既存ルールどおり帯も出さない。
function rangeBandHtml(def, d) {
  if (d.n < 5) return '';
  const max = d.q75 * 1.15;
  const x = (v) => Math.round((8 + 344 * Math.min(v, max) / max) * 10) / 10;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const aria = esc(def.name) + 'の価格レンジは第1四分位' + fmt(d.q25) + '円/㎡から第3四分位' + fmt(d.q75) + '円/㎡、中央値は' + fmt(d.median) + '円/㎡です';
  return '<section class="data-chart" id="price-range" aria-label="価格の幅のグラフ">' +
    '<h2 class="data-chart-title">価格の幅（真ん中50%の取引）</h2>' +
    '<svg viewBox="0 0 360 86" role="img" aria-label="' + aria + '">' +
    '<line x1="8" y1="38" x2="352" y2="38" stroke="#D8D2C4" stroke-width="2"/>' +
    '<rect x="' + x(d.q25) + '" y="28" width="' + Math.max(6, x(d.q75) - x(d.q25)) + '" height="20" rx="10" fill="#7FA6D9"/>' +
    '<line x1="' + x(d.median) + '" y1="22" x2="' + x(d.median) + '" y2="54" stroke="#1C3B8C" stroke-width="3.5" stroke-linecap="round"/>' +
    '<text x="' + clamp(x(d.median), 78, 282) + '" y="15" text-anchor="middle" font-size="15" font-weight="700" fill="#1C3B8C">中央値 ' + manOf(d.median) + '/㎡</text>' +
    '<text x="8" y="70" font-size="13" fill="#5a5a6a">0</text>' +
    '<text x="' + clamp(x(d.q25), 52, 308) + '" y="70" text-anchor="middle" font-size="14" fill="#333">' + manOf(d.q25) + '</text>' +
    '<text x="' + clamp(x(d.q75), 52, 316) + '" y="70" text-anchor="middle" font-size="14" fill="#333">' + manOf(d.q75) + '</text>' +
    '</svg></section>';
}

// 近隣（compare定義がある地区）／同じ市区町村で中央値が近い地区の横棒グラフ。
// 地理的な近さがデータに無い地区を「近隣」とは呼ばず、選定基準をそのまま見出しと注記に書く。
function neighborBarsHtml(data, def, d, cityName) {
  const cityObj = (data.cities || {})[def.city];
  if (!cityObj) return '';
  let rows, title, basis;
  if (def.compare) {
    rows = def.compare.map((name) => districtByName(data, def, name)).filter(Boolean);
    title = '近隣地区との坪単価比較';
    basis = '';
  } else {
    const near = (cityObj.districts || [])
      .filter((x) => x.name !== def.name && x.n >= 5 && x.median > 0)
      .sort((a, b) => Math.abs(Math.log(a.median / d.median)) - Math.abs(Math.log(b.median / d.median)))
      .slice(0, 4);
    if (near.length < 2) return '';
    rows = near.concat([d]);
    title = '同じ' + cityName + 'で坪単価が近い地区';
    basis = '同じ市区町村の地区（取引5件以上）から、中央値が近い4地区を選んでいます。';
  }
  rows = rows.slice().sort((a, b) => b.tsubo - a.tsubo);
  const max = Math.max(...rows.map((r) => r.tsubo));
  const bars = rows.map((r) => {
    const page = DISTRICT_PAGES.find((x) => x.city === def.city && x.name === r.name);
    const isSelf = r.name === def.name;
    const nameHtml = page && !isSelf ? '<a href="/data/' + page.city + '/' + page.d + '/">' + esc(r.name) + '</a>' : esc(r.name);
    return '<div class="data-bar-row' + (isSelf ? ' is-self' : '') + '">' +
      '<span class="data-bar-name">' + nameHtml + (isSelf ? '<small>このページ</small>' : '') + (r.n < 5 ? '<small>参考値</small>' : '') + '</span>' +
      '<span class="data-bar-track" aria-hidden="true"><span class="data-bar-fill" style="width:' + pctOf(r.tsubo, max) + '%"></span></span>' +
      '<span class="data-bar-val">' + manOf(r.tsubo) + '/坪<small>取引' + r.n + '件・' + fmt(r.tsubo) + '円/坪</small></span></div>';
  }).join('');
  return '<h2 class="cms-h2" id="neighbor-compare">' + esc(title) + '</h2>' +
    '<div class="data-bars">' + bars + '</div>' +
    '<p class="data-note">棒の長さは坪単価（中央値）です。' + basis + '地区ごとに取引件数が違うため、中央値だけで優劣を断定せず、価格レンジと件数もあわせてご覧ください。</p>';
}
function compareTableHtml(data, def) {
  if (!def.compare) return '';
  const rows = def.compare.map((name) => {
    const d = districtByName(data, def, name); if (!d) return '';
    const page = DISTRICT_PAGES.find((x) => x.city === def.city && x.name === name);
    const label = page ? '<a href="/data/' + page.city + '/' + page.d + '/">' + esc(name) + '</a>' : esc(name);
    const strong = name === def.name ? ' style="font-weight:700"' : '';
    return '<tr' + strong + '><td>' + label + (name === def.name ? '（このページ）' : '') + '</td><td class="num" data-label="坪単価（円/坪）">' + fmt(d.tsubo) + '</td><td class="num" data-label="㎡単価（円/㎡）">' + fmt(d.median) + '</td><td class="num" data-label="価格レンジ（円/㎡）">' + (d.n < 5 ? '—' : fmt(d.q25) + '〜' + fmt(d.q75)) + '</td><td class="num" data-label="取引件数">' + d.n + '</td></tr>';
  }).join('');
  return '<div class="data-table-wrap"><table class="data-table data-compare"><caption style="text-align:left;font-weight:700;padding:6px 2px">' + esc(def.name) + 'と近隣地区の相場比較（中央値）</caption><thead><tr><th scope="col">地区名</th><th scope="col" class="num">坪単価（円/坪）</th><th scope="col" class="num">㎡単価（円/㎡）</th><th scope="col" class="num">価格レンジ（円/㎡）</th><th scope="col" class="num">取引件数</th></tr></thead><tbody>' + rows + '</tbody></table></div><p class="data-note">価格レンジは第1四分位〜第3四分位です。地区ごとに取引件数が違うため、中央値だけで優劣を断定せず、レンジと件数もあわせてご覧ください。</p>';
}
// 公的地価ブロック(landPrice を持つ地区のみ。他地区は空文字=無影響)。
// 法務反映(2026-12-21 Claude確認・条件付き可): 用途・地点を数字の直近に明記、
// 上昇率は過去形+両地点併記+将来保証でない旨、出典は調査名・地点番号・価格時点・確認日まで。
const lpManTsubo = (yenPerSqm) => '約' + (Math.round(yenPerSqm * 3.30579 / 1000) / 10).toLocaleString('ja-JP', { maximumFractionDigits: 1 }) + '万円/坪';
const lpLatest = (p) => p.series[p.series.length - 1];
const lpRate = (r) => r == null ? '—' : (r > 0 ? '+' : '') + r.toFixed(1) + '%';
function landPriceHtml(def) {
  if (!def.landPrice) {
    return def.landPriceLink
      ? '<p class="data-body">清和台の公示地価・基準地価（地点・用途別）と直近5年の推移は、<a href="' + def.landPriceLink + '">清和台の坪単価ページ</a>にまとめています。</p>'
      : '';
  }
  const lp = def.landPrice;
  const cards = lp.points.map((p) => {
    const last = lpLatest(p);
    return '<div style="flex:1 1 240px;border:1px solid #E0DDD5;border-radius:8px;padding:14px 16px;background:#fff;box-sizing:border-box">' +
      '<h3 style="font-weight:700;font-size:15px;margin:0 0 2px">' + esc(p.kind) + '（' + esc(p.use) + '）</h3>' +
      '<p style="font-size:26px;font-weight:700;line-height:1.3;margin:0">' + fmt(last[1]) + '<small style="font-size:15px">円/㎡</small></p>' +
      '<p style="font-size:14.5px;margin:2px 0 0">参考換算 ' + lpManTsubo(last[1]) + '</p>' +
      '<p style="font-size:13.5px;color:#5a5a6a;line-height:1.8;margin:6px 0 0">' + esc(p.place) + 'の地点（' + esc(p.code) + '）<br>' + esc(p.date) + '時点・前年比 ' + lpRate(last[2]) + '</p>' +
      (p.note ? '<p style="font-size:13.5px;font-weight:700;line-height:1.8;margin:6px 0 0">※' + esc(p.note) + '</p>' : '') +
      '</div>';
  }).join('');
  const years = lp.points[0].series.map((r) => r[0]);
  const rows = years.map((y, i) => '<tr><td style="border:1px solid #E0DDD5;padding:7px 10px;white-space:nowrap">' + y + '年</td>' +
    lp.points.map((p) => { const r = p.series[i]; return '<td style="border:1px solid #E0DDD5;padding:7px 10px;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap">' + fmt(r[1]) + '円/㎡<br><small style="color:#5a5a6a">前年比 ' + lpRate(r[2]) + '</small></td>'; }).join('') + '</tr>').join('');
  const change = lp.points.map((p) => {
    const a = p.series[0], b = lpLatest(p);
    const pct = Math.round((b[1] / a[1] - 1) * 1000) / 10;
    return esc(p.kind) + '（' + esc(p.code) + '・' + esc(p.use) + '）は' + a[0] + '年' + fmt(a[1]) + '円/㎡から' + b[0] + '年' + fmt(b[1]) + '円/㎡へ、' + (b[0] - a[0]) + '年間で約' + pct.toFixed(1) + '%の上昇でした（当社計算）';
  }).join('。');
  return '<h2 class="cms-h2" id="landprice">' + esc(lp.areaLabel) + 'の公示地価・基準地価と推移</h2>' +
    '<p class="data-body">国や県が毎年調べる「公的な土地の価格」です。' + esc(lp.areaLabel) + 'には、公示地価と基準地価の地点が1つずつあります。用途の異なる2地点のため、数字をそのまま比べることはできません。</p>' +
    '<div style="display:flex;flex-wrap:wrap;gap:12px;max-width:760px;margin:16px 0">' + cards + '</div>' +
    '<div style="max-width:760px;margin:16px 0 8px"><table style="width:100%;border-collapse:collapse;font-size:15px"><caption style="text-align:left;font-weight:700;padding:6px 2px">' + esc(lp.areaLabel) + 'の公的地価の推移（円/㎡）</caption>' +
    '<thead><tr><th scope="col" style="border:1px solid #E0DDD5;padding:7px 10px;background:#F8F5F0;text-align:left;white-space:nowrap">年</th>' +
    lp.points.map((p) => '<th scope="col" style="border:1px solid #E0DDD5;padding:7px 10px;background:#F8F5F0;text-align:right">' + esc(p.kind) + '（' + esc(p.use) + '）<br><small>' + esc(p.dateShort) + '</small></th>').join('') +
    '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<p class="data-body">' + change + '。いずれも過去の公表値で、今後の価格を示すものではありません。</p>' +
    '<p class="data-body"><strong>実取引との違い</strong>：上の「坪単価（中央値）」は実際に売買された土地の価格の集計です。公示地価は土地鑑定委員会、基準地価は都道府県知事が、不動産鑑定士の鑑定評価をもとに判定した、決まった1地点の価格です。売買価格そのものではなく、地点や用途が違うため、実取引の数字とずれることがあります。ご自宅の価格は、立地・接道・土地の形・建物の状態で変わります。</p>' +
    '<p class="data-note">出典：' + lp.points.map((p) => esc(p.source)).join('／') + '。推移は各年の同一地点の公表価格です。坪単価と上昇率は公表値をもとに当社が算出しました（1坪＝約3.306㎡で換算し、万円は小数第2位を四捨五入。坪表示は参考換算です）。' + esc(lp.checked) + '確認。</p>';
}
function districtFaqHtml(data, def, d, cityName, updatedJ) {
  if (!def.pair) return '';
  const pair = districtByName(data, def, def.pair);
  const pairPage = DISTRICT_PAGES.find((x) => x.city === def.city && x.name === def.pair);
  const pairLink = pairPage ? '<a href="/data/' + pairPage.city + '/' + pairPage.d + '/">' + esc(def.pair) + 'のページ</a>' : esc(def.pair);
  const qa = [
    [esc(def.name) + 'の坪単価はいくらですか？', esc(cityName) + esc(def.name) + 'の坪単価（取引中央値）は' + fmt(d.tsubo) + '円/坪、㎡単価の中央値は' + fmt(d.median) + '円/㎡です。価格レンジは' + fmt(d.q25) + '〜' + fmt(d.q75) + '円/㎡（真ん中50%）で、国土交通省「不動産情報ライブラリ」の取引事例' + d.n + '件をもとにした集計です（' + esc(updatedJ) + '時点）。'],
  ];
  if (pair) qa.push([esc(def.pair) + 'とどちらが高いですか？', '中央値では' + esc(def.name) + 'が' + fmt(d.tsubo) + '円/坪（取引' + d.n + '件）、' + esc(def.pair) + 'が' + fmt(pair.tsubo) + '円/坪（取引' + pair.n + '件）です。ただし価格レンジが重なっており件数も限られるため、一概にどちらが高いとは言えません。詳しくは' + pairLink + 'をご覧ください。']);
  if (def.landPrice) {
    const lp = def.landPrice;
    const ans = '用途の異なる2地点の価格があります。' + lp.points.map((p) => {
      const last = lpLatest(p);
      return esc(p.kind) + 'は' + esc(p.place.replace(/2番29$|1番7外$/, '')) + 'の<strong>' + esc(p.use) + '</strong>地点（' + esc(p.code) + '）で' + fmt(last[1]) + '円/㎡（参考換算' + lpManTsubo(last[1]) + '、' + esc(p.date) + '時点、前年比' + lpRate(last[2]) + '）です' + (p.use === '商業地' ? '。住宅地の価格ではありません' : '');
    }).join('。') + '。どちらも決まった1地点の評価価格で、実際の売買価格とは異なります。推移は<a href="#landprice">公示地価・基準地価の推移</a>をご覧ください。';
    qa.push([esc(lp.areaLabel) + 'の公示地価・基準地価はいくらですか？', ans]);
  }
  qa.push(['売るときの注意点はありますか？', '同じ地区でも、駅からの距離・接道・土地の形・建物の状態で実際の価格は変わります。地区の相場は目安として、個別の価格は<a href="/area/' + def.city + '/">' + esc(cityName) + 'のエリアページ</a>で地区相場の見方をご確認ください。']);
  return '<h2 class="cms-h2">よくある質問</h2><div class="cms-faq">' + qa.map((r) => '<details><summary>' + r[0] + '</summary><p>' + r[1] + '</p></details>').join('') + '</div>';
}

/* ---------- 地区個別ページ ---------- */
function buildDistrictMain(data, def, results, reviewsByCase) {
  const cityObj = (data.cities || {})[def.city];
  if (!cityObj) return null;
  const d = (cityObj.districts || []).find((x) => x.name === def.name);
  if (!d) return null;
  const cityName = cityObj.city;
  const updatedJ = ymdJ(data.updated);
  const mine = matchResults(def, cityName, results);
  const refBadge = d.n < 5 ? '（参考値）' : '';

  const out = [];
  out.push('<div class="cms-wrap">');
  out.push('<p class="cms-crumb"><a href="/">トップ</a> ＞ <a href="/data/">地区別 坪単価・相場データ</a> ＞ <a href="/data/' + def.city + '/">' + esc(cityName) + '</a> ＞ ' + esc(def.name) + '</p>');
  out.push('<h1 class="data-h1">' + esc(def.h1 || (cityName + ' ' + def.name + 'の坪単価・土地相場')) + '</h1>');
  // AI引用用サマリ: 地区名・坪単価・根拠・件数・時点(と実績件数)を1〜2文で完結させ、
  // AI検索・AI回答がそのまま引用できる自己完結した段落にする。無い項目は書かない。
  let summary = esc(cityName) + esc(def.name) + 'の土地の坪単価（取引中央値）は' + manTsuboOf(d.tsubo) + '/坪（㎡単価の中央値 ' + fmt(d.median) + '円/㎡）です。' +
    '国土交通省「不動産情報ライブラリ」の取引事例 ' + d.n + '件をもとにした集計です（' + esc(updatedJ) + '時点）。';
  if (d.n < 5) summary += '取引件数が少ないため、参考値としてご覧ください。';
  if (mine.length) summary += 'AGEnt-YeLLの成約実績は' + mine.length + '件あります。';
  if (def.pair) { const pair = districtByName(data, def, def.pair); summary += '価格レンジは' + fmt(d.q25) + '〜' + fmt(d.q75) + '円/㎡（真ん中50%）です。'; if (pair) summary += esc(def.pair) + 'は中央値' + manTsuboOf(pair.tsubo) + '/坪（取引' + pair.n + '件）です。'; }
  out.push('<p class="data-summary">' + summary + '</p>');
  out.push('<p class="data-lead">' +
    esc(cityName) + esc(def.name) + 'の土地相場は、坪単価の中央値で<strong>' + manTsuboOf(d.tsubo) + '/坪</strong>' + refBadge + '（㎡単価の中央値 ' + fmt(d.median) + '円/㎡）です。' +
    esc(data.source || '') + 'の取引事例 ' + d.n + '件をもとに集計しました（集計時点：' + esc(updatedJ) + '）。</p>');

  // 数字の帯（冒頭ボックス）。坪単価は万円表示、正確値は title/description/JSON-LD/表・注記に残す
  out.push('<div class="rs-stats" style="margin:24px 0 8px;border-radius:8px;overflow:hidden">');
  out.push('<div class="rs-stat"><div class="rs-stat-num">' + manTsuboOf(d.tsubo) + '<small>/坪</small></div><div class="rs-stat-label">坪単価（中央値）' + (d.n < 5 ? ' ※参考値' : '') + '</div></div>');
  out.push('<div class="rs-stat"><div class="rs-stat-num">' + fmt(d.median) + '<small>円/㎡</small></div><div class="rs-stat-label">㎡単価（中央値）</div></div>');
  out.push('<div class="rs-stat"><div class="rs-stat-num" style="font-size:22px;padding-top:8px">' + (d.n < 5 ? '—' : fmt(d.q25) + '〜' + fmt(d.q75)) + '</div><div class="rs-stat-label">価格レンジ（円/㎡）' + (d.n < 5 ? ' ※件数不足のため非表示' : '') + '</div></div>');
  out.push('<div class="rs-stat"><div class="rs-stat-num">' + d.n + '<small>件</small></div><div class="rs-stat-label">集計した取引件数</div></div>');
  out.push('</div>');
  // 価格レンジ帯グラフは数字の帯の直下（5件未満は非表示の既存ルール維持）
  const bandHtml = rangeBandHtml(def, d);
  if (bandHtml) out.push(bandHtml);
  // ミニ査定は冒頭ボックス直下（2026-12-15 audit P0）。エールくん一言は miniAssessHtml 内の既存解釈行を使う
  out.push(miniAssessHtml(def, d, cityName));
  if (d.n < 5) out.push('<p class="data-note">※この地区は取引件数が5件未満のため、数字は参考値としてご覧ください（件数が少ないと1件ごとの価格の影響を受けやすくなります）。</p>');
  out.push('<p class="data-note">' + (d.n < 5 ? '取引件数が5件未満のため、価格レンジは表示していません。' : '価格レンジは第1四分位〜第3四分位（地区内の取引㎡単価の真ん中50%が入る範囲）です。') + '同じ地区でも、駅からの距離・接道・土地の形・建物の状態で実際の価格は変わります。</p>');

  // 成約実績(この地区で実際に成約したものだけ。無い地区には出さない)
  if (mine.length) {
    out.push('<h2 class="cms-h2">' + esc(def.name) + 'での成約実績（AGEnt-YeLL）</h2>');
    out.push('<p class="data-city-lead">この地区では、AGEnt-YeLLが実際に売却をお手伝いした成約実績があります。取引価格のデータとあわせて、売却の参考にしてください。</p>');
    out.push('<div class="cms-grid">' + mine.map((r) => resultCard(r, reviewsByCase)).join('\n') + '</div>');
    if (mine.some((r) => String(r.type || '').includes('マンション'))) out.push('<p class="data-note">※上記の取引価格データは土地の取引です。マンションの成約事例とは比較できません。</p>');
    if (mine.some((r) => String(r.type || '').includes('戸建'))) out.push('<p class="data-note">※上記の取引価格データは土地の取引です。戸建の成約事例とは比較できません。</p>');
    out.push('<p class="data-note">掲載は売主様・買主様の同意をいただいたもののみ。所在地は町名までとし、番地は掲載していません。全ての実績は<a href="/results/">成約実績の一覧</a>でご覧いただけます。</p>');
  }

  // 近隣地区・関連ページ（横棒グラフ＋既存の比較表。見出しはグラフ側が持つ）
  out.push(neighborBarsHtml(data, def, d, cityName));
  out.push(compareTableHtml(data, def));
  const lpHtml = landPriceHtml(def); // 公的地価(対象地区のみ。他地区は差分なし)
  if (lpHtml) out.push(lpHtml);
  const sameCity = DISTRICT_PAGES.filter((p) => !(p.city === def.city && p.d === def.d)).sort((a,b)=>((b.name===def.pair)-(a.name===def.pair)));
  out.push('<h2 class="cms-h2">近隣地区と関連ページ</h2>');
  out.push('<div class="cms-chips">' +
    sameCity.map((p) => '<a class="cms-chip" href="/data/' + p.city + '/' + p.d + '/">' + esc(p.name) + 'の坪単価</a>').join('') +
    '<a class="cms-chip" href="/data/' + def.city + '/">' + esc(cityName) + 'の全地区の取引価格のデータ</a>' +
    '<a class="cms-chip" href="/area/' + def.city + '/">' + esc(cityName) + 'のエリアページ</a>' +
    '<a class="cms-chip" href="/results/">成約実績の一覧</a>' +
    '<a class="cms-chip" href="' + formUrl(cityName, def.name) + '">無料AI査定</a>' +
    '</div>');

  out.push(methodHtml(data, updatedJ));
  out.push(districtFaqHtml(data, def, d, cityName, updatedJ));
  out.push('<p class="data-body">このデータは公表された取引事例の統計値です。個別の不動産の価格は、立地・接道・土地の形・建物の状態などによって異なります。具体的な売却価格の目安は、<a href="' + formUrl(cityName, def.name) + '">無料AI査定</a>や現地確認のうえでご案内しています。</p>');

  // CTA
  out.push(AREA_NOTE);
  out.push('<div class="cms-cta"><h3 class="data-cta-t">' + esc(def.name) + 'のご自宅の価格を知りたい方へ</h3>' +
    '<p class="data-cta-p">地区の相場はあくまで目安です。住所と土地・建物の広さを入れるだけで、実取引データから目安価格をその場で表示します（無料・登録不要）。</p>' +
    '<a href="' + formUrl(cityName, def.name) + '">無料AI査定をする</a><a href="/area/' + def.city + '/" class="alt">' + esc(cityName) + 'のエリアページを見る</a><a href="/taiken/" class="alt" data-track="data-end-taiken">体験査定をはじめる</a></div>');
  out.push(worryGuideHtml('district'));

  out.push('</div>');
  return { html: out.join('\n'), district: d, cityName, results: mine };
}

function buildDistrictPage(root, data, def, results, reviewsByCase) {
  const tpl = loadTemplate(root);
  const built = buildDistrictMain(data, def, results, reviewsByCase);
  if (!built) return null;
  const { district: d, cityName } = built;
  const updatedJ = ymdJ(data.updated);
  const url = SITE + '/data/' + def.city + '/' + def.d + '/';
  // titleは判定窓のため不変。正確値はdescription/JSON-LD/表・注記に残す
  const title = def.title || (def.name + 'の坪単価・土地相場｜' + cityName + 'の地区別データ｜' + ORG);
  const desc = cityName + def.name + 'の坪単価は中央値 ' + fmt(d.tsubo) + '円/坪（㎡単価 ' + fmt(d.median) + '円/㎡、取引 ' + d.n + '件）。' + (d.n < 5 ? '' : '価格レンジ（' + fmt(d.q25) + '〜' + fmt(d.q75) + '円/㎡）') +
    (built.results.length ? (d.n < 5 ? 'AGEnt-YeLLの成約実績 ' : 'と、AGEnt-YeLLの成約実績 ') + built.results.length + '件を掲載。' : (d.n < 5 ? '' : 'を掲載。')) +
    (def.landPrice && def.landPrice.desc ? def.landPrice.desc : '') +
    (data.source || '') + 'をもとに集計（' + updatedJ + '時点）。';
  const ld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'トップ', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: '地区別 坪単価・相場データ', item: SITE + '/data/' },
        { '@type': 'ListItem', position: 3, name: cityName, item: SITE + '/data/' + def.city + '/' },
        { '@type': 'ListItem', position: 4, name: def.name, item: url } ] },
    { '@context': 'https://schema.org', '@type': 'Dataset', name: cityName + def.name + 'の坪単価・土地相場',
      description: desc, url, dateModified: data.updated,
      creator: { '@type': 'Organization', '@id': SITE + '/#business', name: ORG, url: SITE + '/' },
      isBasedOn: { '@type': 'Dataset', name: '不動産取引価格情報', url: 'https://www.reinfolib.mlit.go.jp/' } },
  ];
  return { page: frame(tpl, { title, desc, url, ld, main: built.html }), url, results: built.results };
}

/* ---------- 市別索引ページ(/data/<市slug>/) ----------
   /data/<市名>/ が404だった問題の解消と、地区データの検索可視化のため、
   市ごとに全地区の表を持つ独立ページを常時生成する(実績データ不要)。
   地区名がリンクの地区は個別ページへの導線になる。 */
function ctaHtml(slug, c) {
  const tier = tierOf(slug, c);
  const label = cityLabel(c);
  const fUrl = slug ? formUrl(c.city) : '/form/';
  if (tier === 1) {
    return '<div class="cms-cta"><h3 class="data-cta-t">' + esc(c.city) + 'のご自宅の価格を知りたい方へ</h3>' +
      '<p class="data-cta-p">地区の相場はあくまで目安です。住所と土地・建物の広さを入れるだけで、実取引データから目安価格をその場で表示します（無料・登録不要）。</p>' +
      '<a href="' + fUrl + '">無料AI査定をする</a><a href="/area/' + slug + '/" class="alt">' + esc(c.city) + 'のエリアページを見る</a><a href="/taiken/" class="alt" data-track="data-end-taiken">体験査定をはじめる</a></div>';
  }
  if (tier === 2) {
    return '<div class="cms-cta"><h3 class="data-cta-t">' + esc(label) + 'のご自宅の価格を知りたい方へ</h3>' +
      '<p class="data-cta-p">地区の相場はあくまで目安です。住所と土地・建物の広さを入れるだけで、実取引データから目安価格をその場で表示します（無料・登録不要）。当社の拠点は兵庫県川西市で、対応は兵庫・大阪・京都を中心に行っています。' + esc(c.city) + 'の物件もまずはご相談ください。</p>' +
      '<a href="' + fUrl + '">無料AI査定をする</a><a href="/area/" class="alt">対応エリアを見る</a><a href="/taiken/" class="alt" data-track="data-end-taiken">体験査定をはじめる</a></div>';
  }
  return '<div class="cms-cta"><h3 class="data-cta-t">' + esc(label) + 'の物件について相談したい方へ</h3>' +
    '<p class="data-cta-p">このページは、国土交通省の公表データを集計した相場データの公開ページです。当社の拠点は兵庫県川西市で、対応は兵庫・大阪・京都を中心としています。' + esc(c.pref) + 'の物件については、所在地と状況を伺ったうえで、対応できるかどうかをご案内します。価格の目安は無料AI査定でもご確認いただけます（無料・登録不要）。</p>' +
    '<a href="https://liff.line.me/1645278921-kWRPP32q/?accountId=181zlaqz" target="_blank" rel="noopener" data-track="data-city-line">LINEで対応できるか相談する</a><a href="' + fUrl + '" class="alt">無料AI査定をする</a><a href="/taiken/" class="alt" data-track="data-end-taiken">体験査定をはじめる</a></div>';
}

function buildCityMain(data, slug, results) {
  const c = (data.cities || {})[slug];
  if (!c) return null;
  const ds = c.districts || [];
  const sorted = ds.slice().sort((a, b) => b.median - a.median);
  const totalN = ds.reduce((s, d) => s + (d.n || 0), 0);
  const top = sorted[0] || null;
  const minMedian = ds.length ? Math.min(...ds.map((d) => d.median)) : 0;
  const maxMedian = ds.length ? Math.max(...ds.map((d) => d.median)) : 0;
  const updatedJ = ymdJ(data.updated);
  const tier = tierOf(slug, c);
  const soldCountOf = (districtName) => {
    if (!Array.isArray(results)) return 0;
    const def = pageDefOf(slug, districtName);
    return def ? matchResults(def, c.city, results).length : 0;
  };

  const out = [];
  out.push('<div class="cms-wrap">');
  out.push('<p class="cms-crumb"><a href="/">トップ</a> ＞ <a href="/data/">地区別 坪単価・相場データ</a> ＞ ' +
    (c.pref ? '<a href="/data/pref/' + PREF_SLUGS[c.pref] + '/">' + esc(c.pref) + '</a> ＞ ' : '') + esc(c.city) + '</p>');
  out.push('<h1 class="data-h1">' + esc(cityLabel(c)) + 'の地区別 坪単価・相場データ（全' + ds.length + '地区）</h1>');
  out.push('<p class="data-summary">' + esc(cityLabel(c)) + 'の地区別 取引価格のデータです。全' + ds.length + '地区・取引' + fmt(totalN) + '件を集計しました（' + esc(updatedJ) + '時点）。' +
    (top ? '中央値が最も高いのは' + esc(top.name) + '（坪単価 ' + manTsuboOf(top.tsubo) + '/坪）です。' : '') +
    esc(data.source || '') + 'をもとに当社が集計した公表データです。</p>');
  out.push('<p class="data-lead">' + esc(cityLabel(c)) + 'の全' + ds.length + '地区について、取引価格の坪単価・㎡単価（中央値）・取引件数・価格レンジを地区ごとにまとめました。' +
    (tier === 1
      ? esc(c.city) + 'での売却の進め方は<a href="/area/' + slug + '/">' + esc(c.city) + 'のエリアページ</a>、ご自宅の個別の価格は無料AI査定でご確認いただけます。'
      : 'ご自宅の個別の価格の目安は無料AI査定でご確認いただけます。') + '</p>');
  if (tier === 3) {
    out.push('<p class="data-note">当社の拠点は兵庫県川西市で、売却相談の対応は兵庫・大阪・京都を中心に行っています。' + esc(c.pref) + 'の物件については、所在地と状況を伺ったうえで対応できるかどうかをご案内します。</p>');
  }

  out.push('<div class="rs-stats" style="margin:24px 0 8px;border-radius:8px;overflow:hidden">');
  out.push('<div class="rs-stat"><div class="rs-stat-num">' + ds.length + '<small>地区</small></div><div class="rs-stat-label">対象地区数</div></div>');
  out.push('<div class="rs-stat"><div class="rs-stat-num">' + fmt(totalN) + '<small>件</small></div><div class="rs-stat-label">集計した取引件数</div></div>');
  out.push('<div class="rs-stat"><div class="rs-stat-num" style="font-size:22px;padding-top:8px">' + fmt(minMedian) + '〜' + fmt(maxMedian) + '</div><div class="rs-stat-label">地区中央値の範囲（円/㎡）</div></div>');
  out.push('<div class="rs-stat"><div class="rs-stat-num" style="font-size:22px;padding-top:8px">' + esc(updatedJ) + '</div><div class="rs-stat-label">データ集計時点</div></div>');
  out.push('</div>');

  // 地区名検索（2026-12-15 audit P0）: 表の行は全てHTMLに残し、JSで表示だけ絞り込む
  // （クローラー・索引への影響なし）。地区数が少ない市区町村では検索欄を出さない。
  const showSearch = ds.length >= 10;
  if (showSearch) {
    out.push('<div class="data-search"><label for="district-search">' + SEARCH_SVG + '地区名で探す</label>' +
      '<input id="district-search" type="search" autocomplete="off" placeholder="地区名を入力（例：' + esc(top ? top.name : '') + '）" aria-describedby="district-search-count">' +
      '<p id="district-search-count" class="data-search-count" aria-live="polite">全' + ds.length + '地区</p></div>');
  }
  out.push('<div class="data-table-wrap data-district-wrap"><table class="data-table"><caption style="text-align:left;font-weight:700;padding:6px 2px">' + esc(cityLabel(c)) + 'の地区別 坪単価・㎡単価（中央値）一覧</caption><thead><tr>' +
    '<th scope="col">地区名</th><th scope="col" class="num">中央値（円/㎡）</th><th scope="col" class="num">坪単価（円/坪）</th>' +
    '<th scope="col" class="num">取引件数</th><th scope="col" class="num">価格レンジ（円/㎡）</th></tr></thead><tbody id="district-tbody">');
  const bandScale = Math.max(0, ...ds.map((d) => d.n < 5 ? d.median : Math.max(d.q75, d.median)));
  out.push(sorted.map((d) => districtRow(d, slug, soldCountOf(d.name), bandScale)).join('\n'));
  out.push('</tbody></table></div>');
  if (showSearch) {
    out.push('<script>(function(){var i=document.getElementById("district-search");if(!i)return;' +
      'var rows=document.querySelectorAll("#district-tbody tr");var cnt=document.getElementById("district-search-count");' +
      'var norm=function(s){return String(s||"").replace(/[\\s\\u3000]/g,"").toLowerCase();};' +
      'i.addEventListener("input",function(){var q=norm(i.value);var hit=0;' +
      'rows.forEach(function(r){var show=!q||norm(r.getAttribute("data-name")).indexOf(q)>=0;r.style.display=show?"":"none";if(show)hit++;});' +
      'cnt.textContent=!q?"全"+rows.length+"地区":(hit?hit+"地区が見つかりました":"見つかりませんでした。地区名の一部でも探せます。");});})();</script>');
  }
  out.push('<p class="data-note">価格レンジは第1四分位〜第3四分位（地区内の取引㎡単価の真ん中50%が入る範囲）です。中央値の下の帯は価格レンジの位置、縦線は中央値で、目盛りの右端はこの市区町村の地区で最も大きい価格レンジの上限（または中央値）に合わせています。取引件数が5件未満の地区は「参考値」と表示し、帯は出していません。地区名がリンクになっている地区は、地区ごとの個別ページ（成約実績のある地区は実績も掲載）があります。</p>');

  // 同じ府県の市区町村（自治体コード順で前後4件＋府県ページへの導線。羅列しない）
  const samePref = Object.keys(data.cities || {}).filter((s) => data.cities[s].pref === c.pref);
  const idx = samePref.indexOf(slug);
  const neighbors = samePref.filter((s, i) => s !== slug && Math.abs(i - idx) <= 4);
  out.push('<h2 class="cms-h2">同じ府県の市区町村の地区別データ</h2>');
  out.push('<div class="cms-chips">' + neighbors.map((s) =>
    '<a class="cms-chip" href="/data/' + s + '/">' + esc(data.cities[s].city) + '<small>' + (data.cities[s].districts || []).length + '地区</small></a>').join('') +
    (c.pref ? '<a class="cms-chip" href="/data/pref/' + PREF_SLUGS[c.pref] + '/">' + esc(c.pref) + 'の全市区町村</a>' : '') +
    '<a class="cms-chip" href="/data/">関西2府4県の一覧</a></div>');

  out.push(methodHtml(data, updatedJ));
  out.push('<p class="data-body">このデータは公表された取引事例の統計値です。個別の不動産の価格は、立地・接道・土地の形・建物の状態などによって異なります。具体的な売却価格の目安は、<a href="' + formUrl(c.city) + '">無料AI査定</a>や現地確認のうえでご案内しています。</p>');
  out.push(AREA_NOTE);
  out.push(ctaHtml(slug, c));
  out.push(worryGuideHtml('city'));
  out.push('</div>');
  return { html: out.join('\n'), totalN, count: ds.length };
}

function buildCityPage(root, data, slug, results) {
  const built = buildCityMain(data, slug, results);
  if (!built) return null;
  const tpl = loadTemplate(root);
  const c = data.cities[slug];
  const updatedJ = ymdJ(data.updated);
  const url = SITE + '/data/' + slug + '/';
  const title = cityLabel(c) + 'の地区別 坪単価・相場データ（全' + built.count + '地区）｜' + ORG;
  const desc = cityLabel(c) + 'の全' + built.count + '地区の坪単価・㎡単価中央値・取引件数・価格レンジを公開。' +
    (data.source || '') + 'をもとに当社が集計し、取引' + fmt(built.totalN) + '件をまとめました（' + updatedJ + '時点）。' +
    c.city + 'で売却を考えるときの相場の目安としてご覧いただけます。';
  const ld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'トップ', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: '地区別 坪単価・相場データ', item: SITE + '/data/' },
        ...(c.pref ? [{ '@type': 'ListItem', position: 3, name: c.pref, item: SITE + '/data/pref/' + PREF_SLUGS[c.pref] + '/' }] : []),
        { '@type': 'ListItem', position: c.pref ? 4 : 3, name: c.city, item: url } ] },
    { '@context': 'https://schema.org', '@type': 'Dataset', name: cityLabel(c) + 'の地区別 坪単価・相場データ（全' + built.count + '地区）',
      description: desc, url, dateModified: data.updated,
      creator: { '@type': 'Organization', '@id': SITE + '/#business', name: ORG, url: SITE + '/' },
      isBasedOn: { '@type': 'Dataset', name: '不動産取引価格情報', url: 'https://www.reinfolib.mlit.go.jp/' } },
  ];
  return { page: frame(tpl, { title, desc, url, ld, main: built.html, noindex: !isIndexableCity(c) }), url };
}

/* ---------- 府県ページ(/data/pref/<府県slug>/) ---------- */
function buildPrefPage(root, data, pref) {
  const rows = cityRows(data).filter((r) => r.pref === pref);
  if (!rows.length) return null;
  const tpl = loadTemplate(root);
  const updatedJ = ymdJ(data.updated);
  const totalDistricts = rows.reduce((s, r) => s + r.districts.length, 0);
  const totalN = rows.reduce((s, r) => s + r.totalN, 0);
  const url = SITE + '/data/pref/' + PREF_SLUGS[pref] + '/';
  const out = [];
  out.push('<div class="cms-wrap">');
  out.push('<p class="cms-crumb"><a href="/">トップ</a> ＞ <a href="/data/">地区別 坪単価・相場データ</a> ＞ ' + esc(pref) + '</p>');
  out.push('<h1 class="data-h1">' + esc(pref) + 'の地区別 坪単価・相場データ（' + rows.length + '市区町村・全' + fmt(totalDistricts) + '地区）</h1>');
  out.push('<p class="data-summary">' + esc(pref) + 'の地区別 取引価格のデータです。' + rows.length + '市区町村・全' + fmt(totalDistricts) + '地区・取引' + fmt(totalN) + '件を集計しました（' + esc(updatedJ) + '時点）。' +
    esc(data.source || '') + 'をもとに当社が集計した公表データです。</p>');
  out.push('<p class="data-lead">市区町村名を選ぶと、その市区町村の全地区について、取引価格の坪単価・㎡単価（中央値）・取引件数・価格レンジを地区ごとにまとめた表が見られます。</p>');
  if (['奈良県', '滋賀県', '和歌山県'].includes(pref)) {
    out.push('<p class="data-note">当社の拠点は兵庫県川西市で、売却相談の対応は兵庫・大阪・京都を中心に行っています。' + esc(pref) + 'の物件については、所在地と状況を伺ったうえで対応できるかどうかをご案内します。</p>');
  }
  out.push(citySummaryTable(rows));
  out.push('<p class="data-note">「地区中央値の範囲」は、その市区町村の各地区の中央値（㎡単価）のうち最小のものから最大のものまでの幅で、下の帯はその位置を示しています。掲載は取引事例が3件以上ある地区を持つ市区町村分で、' + esc(pref) + 'の全ての自治体を網羅するものではありません。</p>');
  out.push('<h2 class="cms-h2">他の府県の地区別データ</h2>');
  out.push('<div class="cms-chips">' + PREF_ORDER.filter((pr) => pr !== pref && cityRows(data).some((r) => r.pref === pr)).map((pr) =>
    '<a class="cms-chip" href="/data/pref/' + PREF_SLUGS[pr] + '/">' + esc(pr) + '</a>').join('') +
    '<a class="cms-chip" href="/data/">関西2府4県の一覧</a></div>');
  out.push(methodHtml(data, updatedJ));
  out.push('<p class="data-body">このデータは公表された取引事例の統計値です。個別の不動産の価格は、立地・接道・土地の形・建物の状態などによって異なります。具体的な売却価格の目安は、<a href="/form/">無料AI査定</a>や現地確認のうえでご案内しています。</p>');
  out.push(AREA_NOTE);
  out.push(ctaHtml('', { city: pref, pref }));
  out.push(worryGuideHtml('pref'));
  out.push('</div>');
  const title = pref + 'の地区別 坪単価・相場データ（' + rows.length + '市区町村・全' + fmt(totalDistricts) + '地区）｜' + ORG;
  const desc = pref + 'の' + rows.length + '市区町村、全' + fmt(totalDistricts) + '地区の坪単価・㎡単価中央値・取引件数・価格レンジを公開。' +
    (data.source || '') + 'をもとに当社が集計し、取引' + fmt(totalN) + '件をまとめました（' + updatedJ + '時点）。';
  const ld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'トップ', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: '地区別 坪単価・相場データ', item: SITE + '/data/' },
        { '@type': 'ListItem', position: 3, name: pref, item: url } ] },
    { '@context': 'https://schema.org', '@type': 'Dataset', name: pref + 'の地区別 坪単価・相場データ（全' + fmt(totalDistricts) + '地区）',
      description: desc, url, dateModified: data.updated,
      creator: { '@type': 'Organization', '@id': SITE + '/#business', name: ORG, url: SITE + '/' },
      isBasedOn: { '@type': 'Dataset', name: '不動産取引価格情報', url: 'https://www.reinfolib.mlit.go.jp/' } },
  ];
  return { page: frame(tpl, { title, desc, url, ld, main: out.join('\n') }), url };
}

// 地区用サイトマップ(府県+市区町村+地区個別ページ)。noindexの市区町村は載せない
function buildDistrictSitemap(data) {
  const lastmod = data.updated || new Date().toISOString().slice(0, 10);
  const urls = [];
  for (const pref of PREF_ORDER) {
    if (!Object.values(data.cities || {}).some((c) => c.pref === pref)) continue;
    urls.push('<url><loc>' + SITE + '/data/pref/' + PREF_SLUGS[pref] + '/</loc><lastmod>' + lastmod + '</lastmod><priority>0.7</priority></url>');
  }
  for (const slug of Object.keys(data.cities || {})) {
    if (!isIndexableCity(data.cities[slug])) continue;
    urls.push('<url><loc>' + SITE + '/data/' + slug + '/</loc><lastmod>' + lastmod + '</lastmod><priority>0.7</priority></url>');
  }
  for (const def of DISTRICT_PAGES) {
    urls.push('<url><loc>' + SITE + '/data/' + def.city + '/' + def.d + '/</loc><lastmod>' + lastmod + '</lastmod><priority>0.6</priority></url>');
  }
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  ' + urls.join('\n  ') + '\n</urlset>\n';
}

// 実績データなしで再生成したとき、既存ページの「成約実績あり」バッジを消さない。
// 地区ページは実績なし時に生成自体を止めているが、市ページは常時生成のため
// バッジだけが脱落していた(2026-12-15残置→2026-12-16 同型精査で修正)。
function preserveSoldBadges(before, after) {
  if (!before || !after || !before.includes('data-sold')) return after;
  const soldNames = new Set();
  const re = /<tr[^>]*data-name="([^"]+)"[^>]*>(?:(?!<\/tr>)[\s\S])*?data-sold/g;
  let m;
  while ((m = re.exec(before))) soldNames.add(m[1]);
  if (!soldNames.size) return after;
  // バッジは「参考値」スパンの後ろに付く元の並びを保つため、セル末尾へ入れる
  return after.replace(/<tr[^>]*data-name="([^"]+)"[^>]*><td>[\s\S]*?<\/td>/g,
    (whole, name) => soldNames.has(name) && !whole.includes('data-sold')
      ? whole.replace(/<\/td>$/, '<span class="data-sold">成約実績あり</span></td>')
      : whole);
}

function bakeAll(root, results, reviewsByCase) {
  const log = [];
  try {
    let dataPath = path.join(root, 'assets/data/kansai-district-stats.json');
    if (!fs.existsSync(dataPath)) dataPath = path.join(__dirname, '..', 'assets/data/kansai-district-stats.json');
    if (!fs.existsSync(dataPath)) dataPath = path.join(__dirname, '..', 'assets/data/district-stats.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    const { page, totalDistricts, totalN, cityCount } = buildPage(root, data, results);
    const outFile = path.join(root, 'data', 'index.html');
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    const before = fs.existsSync(outFile) ? fs.readFileSync(outFile, 'utf8') : null;
    if (before !== page) {
      fs.writeFileSync(outFile, page);
      log.push('data/index: 全' + totalDistricts + '地区・' + totalN + '件（' + cityCount + '市区町村）を生成');
    }
    // 市別索引ページ(実績データが無くても常時生成する)
    let cityMade = 0;
    for (const slug of Object.keys(data.cities || {})) {
      const builtCity = buildCityPage(root, data, slug, results);
      if (!builtCity) continue;
      const cf = path.join(root, 'data', slug, 'index.html');
      fs.mkdirSync(path.dirname(cf), { recursive: true });
      const cb = fs.existsSync(cf) ? fs.readFileSync(cf, 'utf8') : null;
      const cityPage = Array.isArray(results) ? builtCity.page : preserveSoldBadges(cb, builtCity.page);
      if (cb !== cityPage) { fs.writeFileSync(cf, cityPage); cityMade++; }
    }
    log.push('市区町村ページ ' + Object.keys(data.cities || {}).length + '件(更新 ' + cityMade + '件)');
    // 府県ページ
    let prefMade = 0;
    for (const pref of PREF_ORDER) {
      const builtPref = buildPrefPage(root, data, pref);
      if (!builtPref) continue;
      const pf = path.join(root, 'data', 'pref', PREF_SLUGS[pref], 'index.html');
      fs.mkdirSync(path.dirname(pf), { recursive: true });
      const pb = fs.existsSync(pf) ? fs.readFileSync(pf, 'utf8') : null;
      if (pb !== builtPref.page) { fs.writeFileSync(pf, builtPref.page); prefMade++; }
    }
    log.push('府県ページ(更新 ' + prefMade + '件)');
    // 地区用サイトマップ
    const smFile = path.join(root, 'sitemap-districts.xml');
    const sm = buildDistrictSitemap(data);
    const smBefore = fs.existsSync(smFile) ? fs.readFileSync(smFile, 'utf8') : null;
    if (smBefore !== sm) { fs.writeFileSync(smFile, sm); log.push('sitemap-districts.xml を生成'); }
    // 地区個別ページ: 実績リストが取れているビルドでのみ生成する
    // (取れなかった場合は既存の地区ページをそのまま残し、実績ブロックが消える事故を防ぐ)
    if (Array.isArray(results)) {
      let made = 0;
      for (const def of DISTRICT_PAGES) {
        const built = buildDistrictPage(root, data, def, results, reviewsByCase);
        if (!built) { log.push('地区ページをスキップ(統計に地区なし): ' + def.city + '/' + def.d); continue; }
        const f = path.join(root, 'data', def.city, def.d, 'index.html');
        fs.mkdirSync(path.dirname(f), { recursive: true });
        const b = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
        if (b !== built.page) { fs.writeFileSync(f, built.page); made++; }
      }
      log.push('地区ページ ' + DISTRICT_PAGES.length + '地区(更新 ' + made + '件)');
    } else {
      log.push('地区ページは実績データなしのため生成をスキップ(既存を保持)');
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

module.exports = { bakeAll, buildPage, buildMain, buildCityPage, buildPrefPage, buildDistrictPage, DISTRICT_PAGES, matchResults, isIndexableCity, tierOf, preserveSoldBadges, rangeBandHtml, neighborBarsHtml };
