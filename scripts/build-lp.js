#!/usr/bin/env node
/*
 * 集客用LP（/lp/<slug>/）の生成 — LP作成指示書 2026-12-05 に基づく。
 *
 *   /lp/kaitori/    LP2 空き家買取
 *   /lp/zeikin/     LP5 固定資産税・6倍リスク
 *   /lp/urenai/     LP3 売れない家・断られた家
 *   /lp/sozoku/     LP1 相続した実家
 *   /lp/satei/      LP6 地区相場→AI査定
 *   /lp/<市>/       LP4 エリア特化（LP_CITIES の設定だけで市ごとに生成するテンプレ）
 *
 * 原則（指示書 7章）:
 *   - 数値・事例はすべてデータ源から取得する。ページ内に件数・金額を手書きしない。
 *     成約実績＝GAS ?api=results（＋手動シード assets/data/results.json）
 *     地区相場＝assets/data/district-stats.json、取引事例＝GAS ?api=areaCases、エリア情報＝?api=areas
 *   - データが無い項目は「推測で埋めない」。そのセクション・数字を出さない。
 *     ※ 2026-12-05 時点の ?api=results は 建築年・売出価格・AI査定額 を返さない。
 *       それぞれ builtYear / listPriceMan / aiPriceMan が返るようになれば、
 *       築古の件数・「値下げなしで成約」・「AI査定と成約価格の差」が自動で表示される。
 *   - 成約金額の合計は出さない。所在地は町名まで。
 *
 * 呼び出し:
 *   build-cms.js から buildAll(outDir, data) を呼ぶ（ビルド時に最新データで再生成）。
 *   単体で試す: node scripts/build-lp.js            … API から取得して OUT（既定はリポジトリ直下）に書く
 *               LP_FIXTURE=<dir> node scripts/build-lp.js … results.json / areas.json / areaCases_<slug>.json を使う
 *               LP_CITY_DEMO=1 … テンプレ確認用に、LP_CITIES 以外の市（猪名川町）も生成する（コミットしない）
 */
const fs = require('fs');
const path = require('path');
const { tagsOf, countTags, isWakeari } = require('./result-tags');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://agentyell.jp';
const ORG = 'AGEnt-YeLL エージェントエール';
const LINE_URL = 'https://liff.line.me/1645278921-kWRPP32q/?accountId=181zlaqz';
const TEL = '0727028043';
const TEL_DISP = '072-702-8043';
const GAS_URL = 'https://script.google.com/macros/s/AKfycbznHcSClJjF6sqtZpcuzamX5Az1TSvjYMVKP4UPSVOqK7FEQK6VFmyNT2Z_EHiW8JG0/exec';
const CASES_SOURCE = '出典：国土交通省 不動産取引価格情報より（当社以外の取引を含みます）';

// LP4 横展開テンプレの市設定（ここに1行足すだけで /lp/<slug>/ が生成される）
//   slug: URL・/area/<slug>/ と同じ、cityName: 実績・areas API の市名、statsKey: district-stats.json のキー、areaCasesCity: ?api=areaCases の city
const LP_CITIES = [
  { slug: 'kawanishi', cityName: '川西市', statsKey: 'kawanishi', areaCasesCity: '川西市' },
];
const LP_CITY_DEMO = [
  { slug: 'inagawa', cityName: '猪名川町', statsKey: 'inagawa', areaCasesCity: '猪名川町' },
];

// ---------- 小物 ----------
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jld = (o) => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>';
const num = (n, d) => Number(n).toLocaleString('ja-JP', { maximumFractionDigits: d == null ? 2 : d });
const man = (n) => num(n, 0) + '万円';
const yen = (n) => Math.round(n).toLocaleString('ja-JP');
const manFromYen = (y) => { const v = Math.round(y / 10000); return v.toLocaleString('ja-JP') + '万円'; };
const ymText = (d) => { const m = String(d || '').match(/^(\d{4})-(\d{2})/); return m ? `${m[1]}年${parseInt(m[2], 10)}月` : ''; };
const placeOf = (r) => [r.city, r.town].filter(Boolean).join(' ');
const crumbLd = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0], item: SITE + x[1] })) });

// ---------- ページの枠（売物件ページの head / header / footer をそのまま使う。build-cms.js と同じ方式） ----------
let TPL = null;
function loadTemplate() {
  const src = fs.readFileSync(path.join(ROOT, 'sell/index.html'), 'utf8');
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
  TPL = { head, header, footer, script };
}

// スマホ固定CTAバー（全ページ共通と同じもの）
const MCTA_HTML = `<nav class="m-cta" aria-label="スマホ用クイック連絡">
  <a href="tel:${TEL}"><span class="ic" aria-hidden="true">📞</span>電話する</a>
  <a href="${LINE_URL}" class="line" target="_blank" rel="noopener"><span class="ic" aria-hidden="true">💬</span>LINE相談</a>
  <a href="/form/" class="primary"><span class="ic" aria-hidden="true">🏠</span>AI査定</a>
</nav>`;

function page({ lp, title, desc, crumb, main }) {
  const p = `/lp/${lp}/`;
  const url = SITE + p, img = SITE + '/assets/og.png';
  const meta = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}">`,
    `<link rel="canonical" href="${url}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:image" content="${img}">`,
    `<meta property="og:site_name" content="${ORG}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(desc)}">`,
    `<meta name="twitter:image" content="${img}">`,
    '<link rel="stylesheet" href="/assets/cms.css">',
    '<link rel="stylesheet" href="/assets/lp.css">',
    jld(crumbLd([['AGEnt-YeLL', '/'], [crumb, p]])),
  ].join('\n');
  return `${TPL.head}\n${meta}\n</head>\n<body data-lp="${esc(lp)}">\n${TPL.header}\n<main class="lp">\n${main}\n</main>\n${TPL.footer}\n${MCTA_HTML}\n${TPL.script}\n<script src="/assets/lp.js" defer></script>\n</body>\n</html>\n`;
}

// ---------- CTA ----------
// data-lp-cta / data-kind は assets/lp.js が拾って GA4 の lp_cta（lp / position / kind）を送る
function ctaLink(kind, position, opt) {
  const o = opt || {};
  const cls = `lp-btn lp-btn-${kind}${o.primary ? ' is-primary' : ''}`;
  const attrs = `data-lp-cta="${position}" data-kind="${kind}"`;
  if (kind === 'phone') return `<a class="${cls}" href="tel:${TEL}" ${attrs}><span class="lp-btn-main">${esc(o.label || '電話で相談する')}</span><span class="lp-btn-sub">${TEL_DISP}（10:00〜19:00／日曜・祝日休み）</span></a>`;
  if (kind === 'line') return `<a class="${cls}" href="${LINE_URL}" target="_blank" rel="noopener" ${attrs}><span class="lp-btn-main">${esc(o.label || 'LINEで相談する')}</span><span class="lp-btn-sub">${esc(o.sub || '写真を送るだけでもOK')}</span></a>`;
  if (kind === 'checker') return `<a class="${cls}" href="/tools/tax-check/?from=lp-zeikin" ${attrs}><span class="lp-btn-main">${esc(o.label || '30秒でリスクをチェック')}</span><span class="lp-btn-sub">${esc(o.sub || '5つの質問・個人情報の入力なし')}</span></a>`;
  // assess
  return `<a class="${cls}" href="${esc(o.href || '/form/')}" ${attrs}><span class="lp-btn-main">${esc(o.label || '無料でAI査定する')}</span><span class="lp-btn-sub">${esc(o.sub || '相談・査定は無料／売却の義務はありません')}</span></a>`;
}
function callbackForm(position) {
  const id = `cb-${position}`;
  return `<div class="lp-cb">
  <p class="lp-cb-h">電話番号だけで、折り返しを依頼する</p>
  <form class="lp-cb-form" data-lp-cb="${position}" novalidate>
    <input type="tel" id="${id}-tel" inputmode="tel" autocomplete="tel" placeholder="電話番号（例：090-1234-5678）" aria-label="折り返し希望の電話番号">
    <span class="lp-hp" aria-hidden="true"><label>この欄は空のままにしてください<input type="text" id="${id}-website" tabindex="-1" autocomplete="off"></label></span>
    <button type="submit" data-lp-cta="${position}" data-kind="callback">折り返しを依頼する</button>
  </form>
  <p class="lp-cb-done" hidden>✓ 受け付けました。営業時間内に折り返しご連絡します。</p>
  <p class="lp-cb-note">営業時間（10:00〜19:00／日曜・祝日除く）にお電話します。お急ぎの方は ${TEL_DISP} へ。</p>
</div>`;
}
function ctaBlock(position, lead, items, extra) {
  return `<div class="lp-cta lp-cta-${position}">
  ${lead ? `<p class="lp-cta-lead">${lead}</p>` : ''}
  <div class="lp-cta-btns">${items.join('\n')}</div>
  ${extra || ''}
</div>`;
}
// 次のセクションへのつなぎ（クリックできる見た目のものは、必ずクリックできるようにする）
const next = (text, id) => `<p class="lp-next"><a href="#${id}">${text}<span aria-hidden="true"> ↓</span></a></p>`;
const sec = (id, cls, inner) => `<section id="${id}" class="lp-sec ${cls || ''}"><div class="lp-in">\n${inner}\n</div></section>`;
const kicker = (t) => `<p class="lp-kicker">${t}</p>`;

// 写真はサイト既存プール（権利確認済みの Pexels 由来 WebP 等）だけを使う。新規の外部写真は足さない。
// 物件そのものではないので、慣例どおり「イメージ写真」のキャプションを付ける
const lpFig = (src, alt, hero) => `<figure class="lp-fig${hero ? ' lp-fig-hero' : ''}"><img src="${src}" alt="${esc(alt)}"${hero ? '' : ' loading="lazy"'}><figcaption>イメージ写真</figcaption></figure>`;

// FVの数字バンド：すべて実データの自動計算。0件の項目は出さない（推測で埋めない原則どおり）。
// 数字は最終値をHTMLに書き、assets/lp.js が表示時にカウントアップさせる（JSなしでも数字は読める）
function statBand(items) {
  const list = (items || []).filter((x) => x && Number(x.n) > 0);
  if (!list.length) return '';
  return `<div class="lp-stats">${list.map((x) => `<div class="lp-stat"><b class="lp-stat-n"><span data-countup="${Number(x.n)}">${num(Number(x.n), 0)}</span><small>${esc(x.unit || '')}</small></b><span class="lp-stat-l">${esc(x.label)}</span></div>`).join('')}</div>`;
}
// 地区相場データの総地区数（全LP共通の実データ）
const totalDistricts = (D) => Object.values(D.stats.cities).reduce((n, c) => n + c.districts.length, 0);

// ---------- 成約実績の表示 ----------
// 「売れた理由」= ひとこと（hitokoto）があればそれ、無ければ個別の事情（note）をそのまま（/results/ と同じ分岐）
function reasonOf(r) {
  if (r.hitokoto) return { label: 'ひとこと', text: r.hitokoto };
  if (r.note) return { label: '個別の事情', text: r.note };
  return null;
}
function landOf(r) {
  if (r.land) return Number(r.land);
  return null;
}
function caseCard(r, opt) {
  const o = opt || {};
  const tags = tagsOf(r).map((t) => t.label);
  const specs = [
    ['土地', landOf(r) ? `${num(landOf(r))}㎡` : ''],
    ['建物', r.bldg ? `${num(r.bldg)}㎡` : ''],
    ['面積', !landOf(r) && r.areaText ? r.areaText : ''],
    ['建築年', r.builtYear ? `${r.builtYear}年` : ''],
    ['成約', ymText(r.date)],
  ].filter((x) => x[1]);
  const reason = reasonOf(r);
  return `<article class="lp-case${o.big ? ' is-big' : ''}"${o.id ? ` id="${o.id}"` : ''}>
  <div class="lp-case-top">
    <p class="lp-case-place">${esc(placeOf(r) || r.city)}${r.type ? `<span>${esc(r.type)}</span>` : ''}</p>
    <p class="lp-case-price"><small>成約価格</small>${esc(r.priceText || man(r.priceMan))}</p>
  </div>
  ${o.title ? `<p class="lp-case-title">${esc(o.title)}</p>` : ''}
  <dl class="lp-case-specs">${specs.map((x) => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>
  ${reason ? `<p class="lp-case-reason"><b>${reason.label}</b>${esc(reason.text)}</p>` : ''}
  ${tags.length ? `<p class="lp-case-tags">${tags.map((t) => `<span>${esc(t)}</span>`).join('')}</p>` : ''}
</article>`;
}
function casesLedger(list) {
  return `<div class="lp-ledger-wrap"><table class="lp-ledger">
  <thead><tr><th>成約</th><th>所在地</th><th>種別・面積</th><th>成約価格</th><th>個別の事情</th></tr></thead>
  <tbody>${list.map((r) => {
    const reason = reasonOf(r);
    return `<tr><td>${esc(ymText(r.date) || '—')}</td><td>${esc(placeOf(r) || r.city)}</td><td>${esc([r.type, landOf(r) ? `土地${num(landOf(r))}㎡` : (r.areaText || '')].filter(Boolean).join('・'))}</td><td class="num">${esc(r.priceText || man(r.priceMan))}</td><td>${reason ? esc(reason.text) : ''}</td></tr>`;
  }).join('\n')}</tbody>
</table></div>`;
}
const RESULTS_NOTE = '<p class="lp-note">※ 成約実績は、売主様・買主様の同意を得たものだけを掲載しています。所在地は町名までとし、番地は載せていません。「個別の事情」は社内の記録をそのまま表示しています。</p>';

// 優先する事例（指示書で名指しされたもの）→ 無ければ条件に合う最初の1件
function pickCases(list, tagId, prefer, n, used) {
  const u = used || new Set();
  const out = [];
  const ok = (r) => !u.has(r) && (!tagId || tagsOf(r).some((t) => t.id === tagId));
  (prefer || []).forEach((p) => {
    const r = list.find((x) => ok(x) && (!p.city || x.city === p.city) && (!p.priceMan || Number(x.priceMan) === p.priceMan));
    if (r && out.length < n) { out.push(r); u.add(r); }
  });
  list.forEach((r) => { if (out.length < n && ok(r)) { out.push(r); u.add(r); } });
  return out;
}

// ---------- 地区相場ウィジェット（データは /assets/data/district/<slug>.json を市ごとに読む） ----------
function cityOptions(stats, selected) {
  return Object.keys(stats.cities).map((k) => `<option value="${k}"${k === selected ? ' selected' : ''}>${esc(stats.cities[k].city)}</option>`).join('');
}
function districtWidget(D, opt) {
  const o = opt || {};
  const st = D.stats;
  const defSlug = o.city || 'kawanishi';
  const c = st.cities[defSlug];
  // JS が動かない環境（クローラー等）向けに、初期表示の市の主要地区を静的に入れておく
  const rows = o.staticRows == null ? 8 : o.staticRows;
  const top = (c ? c.districts.slice() : []).sort((a, b) => b.n - a.n).slice(0, rows);
  return `<div class="lp-dist" data-lp-dist data-city="${defSlug}"${o.position ? ` data-cta-pos="${o.position}"` : ''}>
  <div class="lp-dist-pick">
    ${o.lockCity ? `<input type="hidden" class="lp-dist-city" value="${defSlug}">` : `<label><span>市・町</span><select class="lp-dist-city">${cityOptions(st, defSlug)}</select></label>`}
    <label><span>地区</span><select class="lp-dist-name"><option value="">地区を選んでください</option></select></label>
    ${o.withArea ? '<label><span>土地面積（任意）</span><input type="number" class="lp-dist-area" inputmode="decimal" min="1" placeholder="例：100"><em>㎡</em></label>' : ''}
  </div>
  <div class="lp-dist-out" aria-live="polite">
    ${top.length ? `<div class="lp-dist-static">
      <p class="lp-dist-cap">${esc(c ? c.city : '')}・取引件数の多い地区（中央値は円/㎡）</p>
      <table class="lp-mini"><thead><tr><th>地区</th><th>中央値</th><th>坪単価</th><th>件数</th></tr></thead><tbody>
      ${top.map((d) => `<tr><td>${esc(d.name)}</td><td class="num">${yen(d.median)}</td><td class="num">${yen(d.tsubo)}</td><td class="num">${d.n}件</td></tr>`).join('')}
      </tbody></table>
    </div>` : ''}
    <div class="lp-dist-card" hidden>
      <p class="lp-dist-title"></p>
      <div class="lp-dist-nums">
        <div><span>中央値（1㎡あたり）</span><b class="v-median"></b></div>
        <div><span>坪単価</span><b class="v-tsubo"></b></div>
        <div><span>中央の約半数が入る幅</span><b class="v-range"></b></div>
        <div><span>取引件数</span><b class="v-n"></b></div>
      </div>
      <p class="lp-dist-est" hidden></p>
      <p class="lp-dist-warn" hidden>取引件数が5件未満の地区です。参考値としてご覧ください。</p>
      ${o.position ? `<p class="lp-dist-go">${ctaLink('assess', o.position, { primary: true, label: 'この地区で無料AI査定へ', sub: '地区・面積を引き継いで入力できます' })}</p>` : ''}
    </div>
  </div>
  <p class="lp-note">出典：${esc(st.source)}を集計（${esc(st.updated)}時点）。中央値は地区内の取引を安い順に並べたときの真ん中の値で、「この価格で売れる」という意味ではありません。</p>
</div>`;
}

// ---------- 地域の取引事例ウィジェット（ビルド時に ?api=areaCases を市ごとに焼き込む） ----------
function casesData(D) {
  const out = {};
  (D.areas || []).forEach((a) => {
    const items = (D.casesMap[a.slug] || []).slice(0, 12).map((x) => ({
      district: x.district, kind: x.kind, priceMan: x.priceMan, area: x.area, builtYear: x.builtYear, structure: x.structure, period: x.period, tags: x.tags || [] }));
    if (items.length) out[a.slug] = { city: a.city, items };
  });
  return out;
}
function casesRows(items) {
  return items.map((x) => `<tr><td>${esc(x.district)}</td><td class="num">${esc(man(x.priceMan))}</td><td class="num">${x.area ? num(x.area) + '㎡' : '—'}</td><td>${x.builtYear ? x.builtYear + '年' : '—'}${x.structure ? `・${esc(x.structure)}` : ''}</td><td>${esc((x.tags || []).join('・'))}</td><td>${esc(x.period || '')}</td></tr>`).join('\n');
}
function casesWidget(D, opt) {
  const o = opt || {};
  const data = casesData(D);
  const slugs = Object.keys(data);
  if (!slugs.length) return '';
  const def = data[o.city] ? o.city : slugs[0];
  return `<div class="lp-ac" data-lp-ac data-city="${def}">
  ${o.lockCity || slugs.length < 2 ? '' : `<label class="lp-ac-pick"><span>市・町を選ぶ</span><select class="lp-ac-city">${slugs.map((s) => `<option value="${s}"${s === def ? ' selected' : ''}>${esc(data[s].city)}</option>`).join('')}</select></label>`}
  <div class="lp-ledger-wrap"><table class="lp-ledger lp-ac-table">
    <thead><tr><th>地区</th><th>取引価格</th><th>面積</th><th>建築年・構造</th><th>条件</th><th>時期</th></tr></thead>
    <tbody>${casesRows(data[def].items)}</tbody>
  </table></div>
  <p class="lp-note">${CASES_SOURCE}。「条件」は取引データの項目（築年・面積・前面道路の幅など）から機械的に付けた目安です。</p>
  <script type="application/json" class="lp-ac-data">${JSON.stringify(o.lockCity ? { [def]: data[def] } : data).replace(/</g, '\\u003c')}</script>
</div>`;
}

// =====================================================================
// LP2 空き家買取  /lp/kaitori/
// =====================================================================
function lpKaitori(D) {
  const R = D.results;
  const tc = D.tagCount;
  const cnt = (id) => (tc.find((t) => t.id === id) || { count: 0 }).count;
  const wake = R.filter((r) => isWakeari(r)).length;
  const used = new Set();
  const ev = [
    ...pickCases(R, 'saikenchiku', [{ city: '尼崎市', priceMan: 280 }], 1, used),
    ...pickCases(R, 'chosei', [{ city: '富田林市', priceMan: 498 }], 1, used),
    ...pickCases(R, 'mudoro', [{ city: '川西市', priceMan: 70 }], 1, used),
  ];
  const fit = [
    ['再建築不可', 'saikenchiku', '建て替えができないため住宅ローンが使いにくく、一般の買主が付きにくい家。'],
    ['道路に接していない土地（無道路地）', 'mudoro', '接道がないと建築ができず、仲介で買主を待つと長期化しやすい土地。'],
    ['市街化調整区域', 'chosei', '原則として建築が制限される区域。買主が限られる。'],
    ['ライフラインが来ていない', 'lifeline', '電気・水道などの引き込みから考える必要がある物件。'],
    ['残置物が多い／遠方で通えない', null, '片付けや立ち会いの回数を減らしたい、早く手放したい場合。'],
  ];
  const main = `
${sec('fv', 'lp-fv lp-hero lp-hero-photo', `${kicker('空き家の買取を検討中の方へ')}
<h1 class="lp-h1">空き家の買取、<br>仲介との違いは<br><em>“手残り”</em>で比べる</h1>
${statBand([{ n: R.length, unit: '件', label: '成約実績' }, { n: wake, unit: '件', label: 'うち訳あり条件の成約' }, { n: totalDistricts(D), unit: '地区', label: '地区相場データ' }])}
<p class="lp-lead">「買取は安い」「仲介は時間がかかる」――どちらも半分だけ正解です。売却価格から手数料・片付け・修繕・待つ期間のコストを引いた<strong>最終的な手残り</strong>で並べると、選ぶべき方が見えてきます。</p>
${lpFig('/assets/img/akiya-old-wooden-house-1080.webp', '空き家になった古い木造住宅', true)}
${ctaBlock('fv', '買取の相談は、話した方が早く進みます。', [ctaLink('phone', 'fv', { primary: true, label: '電話で買取の相談をする' }), ctaLink('line', 'fv')])}
${next('まず、買取と仲介で何が違うのか', 'diff')}`)}

${sec('diff', '', `${kicker('違いを並べる')}
<h2 class="lp-h2">買取と仲介、6つの項目で比べると</h2>
<div class="lp-ledger-wrap"><table class="lp-compare">
  <thead><tr><th></th><th>買取<small>不動産会社が直接買う</small></th><th>仲介<small>一般の買主を探す</small></th></tr></thead>
  <tbody>
    <tr><th>売却価格の目安</th><td>相場の60〜75%前後になりやすい</td><td>相場の95〜100%前後を狙える</td></tr>
    <tr><th>現金化までの期間</th><td>最短数週間〜1ヶ月程度</td><td>通常3〜6ヶ月程度</td></tr>
    <tr><th>仲介手数料</th><td>不要</td><td>必要（法定上限内）</td></tr>
    <tr><th>荷物・修繕</th><td>残置物そのまま・現状渡しが可能</td><td>原則は片付け・状況整理が必要（例外あり）</td></tr>
    <tr><th>売却後の責任<small>契約不適合責任</small></th><td>免責が一般的</td><td>原則あり（古家は特約で免責も可）</td></tr>
    <tr><th>向いているケース</th><td>急ぐ／再建築不可や深刻な老朽化など一般市場で売りにくい</td><td>少しでも高く／立地や条件を活かして手取りを最大化したい</td></tr>
  </tbody>
</table></div>
<p class="lp-note">※ 目安は一般的な傾向で、物件・地域・時期によって変わります。詳しい解説はコラム<a href="/blog/akiya-kaitori-vs-chukai-01/">【前編】空き家売却は買取vs仲介どっちが得？</a>と<a href="/blog/akiya-kaitori-vs-chukai-02/">【後編】空き家売却は入口が9割！</a>で。</p>
<p class="lp-body">ポイントは、<strong>価格だけを比べないこと</strong>。仲介で高く売れても、片付け費用や売れるまでの固定資産税・管理の手間がかかれば、手残りの差は縮みます。逆に、条件の良い家を買取に出すと、本来受け取れたはずの差額を手放すことになります。</p>
${next('では、買取が向くのはどんな家か', 'fit')}`)}

${sec('fit', 'lp-sec-warm', `${kicker('買取が向くケース')}
<h2 class="lp-h2">一般の買主が付きにくい条件ほど、<br>買取が選択肢になる</h2>
<ol class="lp-fit">
${fit.map((f) => { const n = f[1] ? cnt(f[1]) : 0; return `<li><div><p class="lp-fit-h">${esc(f[0])}</p><p>${esc(f[2])}</p></div>${n ? `<a class="lp-fit-n" href="#ev">この条件の当社成約 <b>${n}</b>件</a>` : ''}</li>`; }).join('\n')}
</ol>
<p class="lp-note">※ 件数は当社の成約実績（仲介・買取の別は区別していません）のうち、記録上その条件があった件数です。</p>
${next('実際に、こうした条件の家を成約させてきました', 'ev')}`)}

${sec('ev', '', `${kicker('証拠')}
<h2 class="lp-h2">このような条件の家を、<br>成約させてきた実績</h2>
<p class="lp-body">下の事例は「買取実績」ではありません。売り方（仲介・買取）を問わず、当社が成約までお手伝いした実績から、買取の相談が多い条件のものを選んでいます。</p>
<div class="lp-cases">${ev.map((r, i) => caseCard(r, { big: i === 0 })).join('\n')}</div>
${RESULTS_NOTE}
<p class="lp-more"><a href="/results/">すべての成約実績を見る →</a></p>
${ctaBlock('middle', '「うちの家はどっちが向く？」写真を送るだけで相談できます。', [ctaLink('line', 'middle', { primary: true })])}
${next('買取価格の目安は、地域の実取引から出します', 'market')}`)}

${sec('market', 'lp-sec-warm', `${kicker('地域の取引データ')}
<h2 class="lp-h2">その地域で実際に取引された、<br>古い家・小さい土地</h2>
<p class="lp-body">買取価格は「業者の言い値」ではなく、同じ地域で実際に取引された価格が土台になります。国土交通省が公開している取引データから、築年数が古いもの・面積が小さいもの・前面道路が狭いものを抜き出しました。</p>
${casesWidget(D, { city: 'kawanishi' })}
${next('価格の根拠を示したうえで、選んでいただきます', 'safe')}`)}

${sec('safe', '', `${kicker('安心して相談いただくために')}
<h2 class="lp-h2">買取に決める前に、<br>手残りを並べてお見せします</h2>
${lpFig('/assets/img/blog-key-handover.webp', '成約後の引き渡しで鍵を受け渡す様子')}
<ul class="lp-checks">
  <li><b>買取価格には根拠を付けます。</b>地域の取引データと物件の条件から、なぜその金額なのかを説明します。</li>
  <li><b>仲介で売った場合の手残りと並べます。</b>買取ありきで話を進めません。両方を比べてから選んでください。</li>
  <li><b>断っても費用はかかりません。</b>相談・査定は無料で、売却の義務もありません。</li>
  <li><b>残置物があるまま・遠方からでも相談できます。</b>片付ける前の段階でのご相談の方が、無駄な費用をかけずに済むことが多いです。</li>
</ul>
${next('まずは電話で、状況をお聞かせください', 'end')}`)}

${sec('end', 'lp-sec-navy', `<h2 class="lp-h2">空き家の買取相談は、<br>電話がいちばん早く進みます</h2>
${ctaBlock('end', '', [ctaLink('phone', 'end', { primary: true }), ctaLink('assess', 'end', { label: 'まず金額だけ知りたい（AI査定）' })])}
<p class="lp-links">あわせて見る：<a href="/results/">成約実績</a>／<a href="/area/">地区別の相場</a>／<a href="/akiya/">空き家売却の総合ページ</a></p>`)}
`;
  return page({ lp: 'kaitori', crumb: '空き家買取の相談',
    title: '空き家買取と仲介の違いを「手残り」で比較｜訳あり空き家の売却相談 AGEnt-YeLL',
    desc: '空き家の買取と仲介を、価格・期間・手数料・残置物・売却後の責任で比較。再建築不可・無道路地・市街化調整区域など、当社が成約させてきた条件の実績と、地域の実取引データを掲載しています。相談・査定無料。',
    main });
}

// =====================================================================
// LP5 固定資産税・6倍リスク  /lp/zeikin/
// =====================================================================
function lpZeikin(D) {
  const R = D.results;
  const houses = R.filter((r) => r.type === '戸建');
  const withYear = houses.filter((r) => Number(r.builtYear) > 0);
  const old = withYear.filter((r) => Number(r.builtYear) <= 1985);
  let ev;
  let evTitle;
  if (old.length) {
    ev = old.slice(0, 3);
    evTitle = '1985年以前に建てられた家の成約実績';
  } else {
    // 建築年が取得できない間は、築年を名乗らずに「条件のある戸建て」として出す
    ev = pickCases(houses.filter((r) => isWakeari(r)), null, [{ city: '尼崎市', priceMan: 280 }, { city: '京都市東山区', priceMan: 1025 }], 3);
    evTitle = '条件のある戸建て（空き家の相談で多い条件）の成約実績';
  }
  const oldLine = old.length
    ? `<p class="lp-stat-line">当社の戸建ての成約実績${withYear.length}件のうち、<b>${old.length}件</b>は1985年以前に建てられた家でした。</p>`
    : '';
  const main = `
${sec('fv', 'lp-fv lp-hero lp-hero-photo lp-hero-zeikin', `${kicker('空き家の固定資産税が気になる方へ')}
<p class="lp-bignum" aria-hidden="true">6<em>倍</em></p>
<h1 class="lp-h1">固定資産税が<br><em>“6倍”</em>になるのは、<br>どんな家か</h1>
${statBand([{ n: R.length, unit: '件', label: '成約実績' }, { n: old.length, unit: '件', label: '1985年以前の家の成約' }, { n: totalDistricts(D), unit: '地区', label: '地区相場データ' }])}
<p class="lp-lead">空き家になった瞬間に6倍になるわけではありません。上がる条件と時期、上がる前にできることを、まず事実として整理します。ご自宅が対象になりそうかは、5つの質問で目安が分かります。</p>
${lpFig('/assets/img/akiya-overgrown.webp', '草木に覆われた空き家', true)}
${ctaBlock('fv', 'まず30秒で、ご自宅のリスクの目安を。', [ctaLink('checker', 'fv', { primary: true }), ctaLink('phone', 'fv', { label: '電話で聞いてみる' })])}
${next('「6倍」の仕組みを3行で', 'how')}`)}

${sec('how', '', `${kicker('仕組み')}
<h2 class="lp-h2">税金が上がるのは、<br>「勧告」を受けた翌年度から</h2>
<ol class="lp-steps lp-steps-flow">
  <li><b>調査</b></li>
  <li><b>特定空家等／管理不全空家等に指定</b><span>指定だけでは税額は変わりません</span></li>
  <li><b>助言・指導</b></li>
  <li class="is-hot"><b>勧告</b><span>翌年度から住宅用地特例が外れる＝ここで税が上がる</span></li>
  <li><b>命令 → 行政代執行</b></li>
</ol>
<div class="lp-facts">
  <div><p class="lp-facts-h">なぜ「6倍」なのか</p><p>家が建っている土地は「住宅用地の特例」で、固定資産税の課税標準が200㎡以下の部分は6分の1、200㎡を超える部分は3分の1に軽減されています。勧告でこの特例が外れると軽減前に戻るため、200㎡以下の部分では最大6倍（都市計画税は最大3倍）になります。</p></div>
  <div><p class="lp-facts-h">上がるのは土地の分だけ</p><p>建物の固定資産税は変わりません。納税額の合計がそのまま6倍になるわけではありません。</p></div>
  <div><p class="lp-facts-h">2023年の法改正で対象が広がった</p><p>2023年12月13日施行の改正空家法で「管理不全空家等」が新設され、放置すれば特定空家等になるおそれがある段階でも、勧告を受けると特例が外れるようになりました。</p></div>
  <div><p class="lp-facts-h">解体すれば安くなる、とは限らない</p><p>家を取り壊すと建物分の税はなくなりますが、土地は住宅用地特例の対象外になり、土地の税額は上がります。解体の前に試算が必要です。</p></div>
</div>
<p class="lp-note">参考：<a href="https://www.mlit.go.jp/jutakukentiku/house/jutakukentiku_house_tk3_000138.html" target="_blank" rel="noopener">国土交通省「空家等対策の推進に関する特別措置法」関連情報</a>／詳しい解説はコラム<a href="/blog/akiya-koteishisanzei-6bai/">空き家の固定資産税が6倍になるのはいつから？</a>。個別の税額は、市区町村の資産税担当課でご確認ください。</p>
${next('ご自宅はどうか、チェックしてみる', 'check')}`)}

${sec('check', 'lp-sec-warm', `${kicker('体験する')}
<h2 class="lp-h2">5つの質問で、<br>指定されるリスクの目安を</h2>
<p class="lp-body">建物の傷み・草木・郵便物・近所からの声・空き家になってからの期間。5つに答えると、「特定空家等」に指定されるリスクの目安が出ます。名前や連絡先の入力はありません。結果の画面から、そのまま相場の確認や相談にも進めます。</p>
${ctaBlock('check', '', [ctaLink('checker', 'middle', { primary: true, label: '空き家リスク簡易チェックを始める' })])}
${next('税金以外にかかる「持ち続けるコスト」', 'cost')}`)}

${sec('cost', '', `${kicker('判断材料')}
<h2 class="lp-h2">持ち続けるコストは、<br>税金だけではありません</h2>
${lpFig('/assets/img/blog-calculator-documents.webp', '税金や費用を試算する書類と電卓')}
<ul class="lp-checks">
  <li><b>管理の手間</b>換気・通水・草刈り・郵便物の整理。遠方なら交通費と時間もかかります。</li>
  <li><b>修繕</b>雨漏りや外壁の傷みは、放置するほど直す費用が大きくなります。</li>
  <li><b>近隣への対応</b>草木の越境や害虫、台風時の飛散物など、苦情の窓口は所有者です。</li>
  <li><b>建物の劣化</b>人が住まない家は傷みが早く、時間とともに売り方の選択肢が減っていきます。</li>
</ul>
${oldLine}
<p class="lp-body">古い家ほど、判断は早い方が選択肢が多く残ります。売る・貸す・管理する、どれを選ぶにしても、まず「売るといくらか」を知っておくと比べられます。</p>
<h3 class="lp-h3">資産価値の目安：地区の取引相場</h3>
${districtWidget(D, { city: 'kawanishi', staticRows: 6 })}
${next('古い家・条件のある家でも、売れています', 'ev')}`)}

${sec('ev', 'lp-sec-warm', `${kicker('証拠')}
<h2 class="lp-h2">${esc(evTitle)}</h2>
<div class="lp-cases">${ev.map((r) => caseCard(r)).join('\n')}</div>
${RESULTS_NOTE}
<p class="lp-more"><a href="/results/">すべての成約実績を見る →</a></p>
${ctaBlock('middle', '勧告が来る前の段階なら、落ち着いて比べられます。', [ctaLink('line', 'middle', { primary: true })])}
${next('売るといくらかを知ってから、決める', 'end')}`)}

${sec('end', 'lp-sec-navy', `<h2 class="lp-h2">売るといくらかを知ってから、<br>どうするか決めてください</h2>
${ctaBlock('end', '', [ctaLink('assess', 'end', { primary: true }), ctaLink('phone', 'end')])}
<p class="lp-links">あわせて見る：<a href="/tools/tax-check/">空き家リスク簡易チェック</a>／<a href="/akiya/">空き家売却の総合ページ</a>／<a href="/results/">成約実績</a></p>`)}
`;
  return page({ lp: 'zeikin', crumb: '固定資産税6倍リスクの相談',
    title: '固定資産税が6倍になる空き家の条件と、持ち続けるコスト｜AGEnt-YeLL',
    desc: '空き家の固定資産税が最大6倍になるのは、特定空家等・管理不全空家等として勧告を受けた翌年度から。仕組み・2023年改正のポイント・解体の注意点を整理し、5問のリスクチェックと地区相場、成約実績で判断材料をお渡しします。',
    main });
}

// =====================================================================
// LP3 売れない家・断られた家  /lp/urenai/
// =====================================================================
function lpUrenai(D) {
  const R = D.results;
  const tc = D.tagCount.filter((t) => t.wakeari);
  const wake = R.filter((r) => isWakeari(r)).length;
  const cnt = (id) => (D.tagCount.find((t) => t.id === id) || { count: 0 }).count;
  const reform = cnt('reform');
  const types = [
    ['再建築不可', ['saikenchiku'], '建築基準法の道路に2m以上接していないなどで、建て替えができない家。住宅ローンが使いにくく、一般の買主が付きにくくなります。'],
    ['接道・道路の問題', ['mudoro', 'shido'], '道路に接していない（無道路地）、私道の持ち分や通行の取り決めがはっきりしない土地。'],
    ['狭小・変形', ['kyosho', 'henkei'], '面積が小さい、形がいびつで建物が配置しにくい土地。'],
    ['市街化調整区域・区域外', ['chosei', 'kuikigai'], '原則として建築が制限される、または都市計画のルールが異なる区域。買主の層が限られます。'],
    ['ライフライン', ['lifeline'], '電気・上下水道などが引き込まれていない物件。'],
    ['権利・事情', ['sozoku', 'shakuchi', 'kokuchi', 'jiko'], '相続人が複数、借地、告知が必要な事情があるなど、売る前に整理が必要なもの。'],
  ];
  // 条件ごとの代表事例（同じ事例を2回出さない。代表事例が残らない条件は、件数だけを示す）
  const used = new Set();
  const groups = [];
  tc.filter((t) => !['sozoku', 'akiya'].includes(t.id)).sort((a, b) => b.count - a.count).forEach((g) => {
    const reps = pickCases(g.items, null, [], 2, used);
    if (reps.length) groups.push(Object.assign({ reps }, g));
  });
  const groupHtml = groups.map((g) => {
    const reps = g.reps;
    return `<div class="lp-tag-group" id="tag-${g.id}">
  <h3 class="lp-h3">${esc(g.label)}<span>当社の成約 ${g.count}件</span></h3>
  <div class="lp-cases lp-cases-2">${reps.map((r) => caseCard(r)).join('\n')}</div>
</div>`;
  }).join('\n');
  // 売れた理由: 売出価格と成約価格が同額の事例（listPriceMan が API に入ったら自動表示）
  const same = R.filter((r) => Number(r.listPriceMan) > 0 && Number(r.listPriceMan) === Number(r.priceMan));
  const reasonSec = same.length
    ? `<h2 class="lp-h2">値下げせずに成約した家もある。<br>問題は価格ではなく、売り方だった</h2>
<div class="lp-cases lp-cases-2">${same.slice(0, 2).map((r) => caseCard(r, { title: `売出価格 ${man(r.listPriceMan)} → 成約価格 ${man(r.priceMan)}` })).join('\n')}</div>`
    : `<h2 class="lp-h2">条件ごとに、<br>売り方を変えてきた</h2>
<p class="lp-body">下の表の「個別の事情」は、社内の記録をそのまま載せています。同じ「売れない」でも、理由は一件ずつ違います。${reform ? `うち<b>${reform}件</b>は、リフォームを入れたうえで成約しています。` : ''}</p>
${casesLedger(R.filter((r) => r.note || r.hitokoto).slice(0, 10))}`;
  const marketPick = [];
  Object.keys(D.casesMap || {}).forEach((s) => (D.casesMap[s] || []).forEach((x) => { if ((x.tags || []).some((t) => t === '接道難' || t === '狭小')) marketPick.push(Object.assign({ city: ((D.areas || []).find((a) => a.slug === s) || {}).city }, x)); }));
  const main = `
${sec('fv', 'lp-fv lp-fv-urenai lp-hero lp-hero-photo', `${kicker('他社で断られた方・長く売れていない方へ')}
<h1 class="lp-h1"><em>“売れません”</em>と<br>言われた家こそ、<br>見せてください</h1>
${statBand([{ n: R.length, unit: '件', label: '成約実績' }, { n: wake, unit: '件', label: '訳あり条件の成約' }, { n: tc.length, unit: '種類', label: '条件の内訳' }])}
<p class="lp-lead">最後にたどり着く相談先でありたい。当社の成約実績<b>${R.length}件</b>のうち<b>${wake}件</b>は、再建築不可・私道負担・相続した空き家など、売りにくい条件を抱えた家と土地でした（条件別の内訳は下の「証拠」で全件分を紹介しています）。</p>
${lpFig('/assets/img/area-residential-street-1080.webp', '住宅が並ぶ街並み', true)}
${ctaBlock('fv', '', [ctaLink('phone', 'fv', { primary: true, label: '断られた家のことを電話で相談する' }), ctaLink('assess', 'fv')])}
${next('なぜ「売れない」と言われるのか', 'why')}`)}

${sec('why', '', `${kicker('売れない理由の類型')}
<h2 class="lp-h2">売れない家には、理由がある。<br>理由が分かれば、買い手の探し方が変わる</h2>
<div class="lp-types">
${types.map((t) => { const n = R.filter((r) => tagsOf(r).some((x) => t[1].includes(x.id))).length; const anchor = t[1].find((id) => groups.some((g) => g.id === id)); return `<div class="lp-type"><p class="lp-type-h">${esc(t[0])}</p><p>${esc(t[2])}</p>${n && anchor ? `<a href="#tag-${anchor}">当社の成約例を見る（${n}件）</a>` : ''}</div>`; }).join('\n')}
</div>
${marketPick.length ? `<p class="lp-body">当社だけの話ではありません。国の取引データにも、接道が難しい土地や小さな土地の取引が記録されています（例：${marketPick.slice(0, 3).map((x) => `${esc(x.city)}${esc(x.district)} ${num(x.area)}㎡ ${esc(man(x.priceMan))}`).join('／')}）。<small>${CASES_SOURCE}</small></p>` : ''}
${next('実際に成約した、訳あり条件の家', 'ev')}`)}

${sec('ev', 'lp-sec-warm', `${kicker('証拠')}
<h2 class="lp-h2">訳あり条件の、成約実績</h2>
<nav class="lp-badges" aria-label="条件別の件数">
${tc.map((t) => groups.some((g) => g.id === t.id)
    ? `<a href="#tag-${t.id}" class="lp-badge"><span>${esc(t.label)}</span><b>${t.count}</b>件</a>`
    : `<span class="lp-badge is-plain"><span>${esc(t.label)}</span><b>${t.count}</b>件</span>`).join('\n')}
</nav>
<p class="lp-note">※ 件数は成約実績${R.length}件の「個別の事情」の記録と建築年（1985年以前を築古）から集計しています。1件に複数の条件が重なる場合はそれぞれに数えています。</p>
${groupHtml}
${RESULTS_NOTE}
<p class="lp-more"><a href="/results/">すべての成約実績を見る →</a></p>
${ctaBlock('middle', '似た条件の家をお持ちなら、まずお電話を。', [ctaLink('phone', 'middle', { primary: true })])}
${next('売れた理由', 'reason')}`)}

${sec('reason', '', `${kicker('売れた理由')}
${reasonSec}
${RESULTS_NOTE}
${next('相談から売却までの進め方', 'flow')}`)}

${sec('flow', 'lp-sec-warm', `${kicker('進め方')}
<h2 class="lp-h2">まず「なぜ断られたか」を、<br>一緒に確認するところから</h2>
${lpFig('/assets/img/voice-consultation-hands.webp', '相談を受ける様子')}
<ol class="lp-steps">
  <li><b>お話を伺う</b><span>他社で言われたこと、困っていることをそのままお聞かせください。</span></li>
  <li><b>現地と権利関係の確認</b><span>道路・境界・登記・ライフラインなど、売れない理由を特定します。</span></li>
  <li><b>売り方の設計</b><span>仲介・買取・リフォーム前提など、条件に合った売り方と買い手の探し方を組み立てます。</span></li>
  <li><b>販売</b><span>情報を広く公開し、条件に合う買主を探します。</span></li>
  <li><b>契約・引き渡し</b></li>
</ol>
<p class="lp-body"><b>「理由の診断だけ」でも構いません。</b>相談したからといって、依頼する義務はありません。</p>
${next('お電話でも、LINEでも', 'end')}`)}

${sec('end', 'lp-sec-navy', `<h2 class="lp-h2">断られた家のことを、<br>そのまま話してください</h2>
${ctaBlock('end', '相談したからといって依頼義務はありません。', [ctaLink('phone', 'end', { primary: true }), ctaLink('line', 'end')])}
<p class="lp-links">あわせて見る：<a href="/results/">成約実績</a>／<a href="/voice/">お客様の声</a>／<a href="/form/">無料AI査定</a></p>`)}
`;
  return page({ lp: 'urenai', crumb: '売れない家・断られた家の相談',
    title: '売れない家・他社で断られた家の売却相談｜再建築不可・無道路地・狭小地の成約実績 AGEnt-YeLL',
    desc: '他社で「売れません」と言われた家、長く売れていない家の売却相談。再建築不可・無道路地・市街化調整区域・私道負担・狭小地など、条件別の成約実績と件数を掲載。理由の診断だけでも無料でご相談いただけます。',
    main });
}

// =====================================================================
// LP1 相続した実家  /lp/sozoku/
// =====================================================================
function lpSozoku(D) {
  const R = D.results;
  // 相続事例: 記録に「相続」と明記されたものだけ（それ以外を相続事例と呼ばない）
  const sozoku = R.filter((r) => tagsOf(r).some((t) => t.id === 'sozoku'));
  const used = new Set(sozoku);
  const withYear = R.filter((r) => Number(r.builtYear) > 0 && Number(r.builtYear) <= 1985);
  const sub = pickCases(withYear.length ? withYear : R, withYear.length ? null : 'kyosho', [], 2, used);
  const subTags = Array.from(new Set(sub.flatMap((r) => tagsOf(r).filter((t) => t.wakeari && t.id !== 'sozoku').map((t) => t.label)))).slice(0, 3);
  const subTitle = withYear.length ? '築40年を超える家でも売れた実績' : `${subTags.join('・') || '条件のある家'}でも売れた実績`;
  const main = `
${sec('fv', 'lp-fv lp-hero lp-hero-photo', `${kicker('親の家を相続した方へ')}
<h1 class="lp-h1">相続した実家、<br><em>置いたまま</em>が<br>一番高くつく</h1>
${statBand([{ n: R.length, unit: '件', label: '成約実績' }, { n: sozoku.length, unit: '件', label: '相続と記録された成約' }, { n: totalDistricts(D), unit: '地区', label: '地区相場データ' }])}
<p class="lp-lead">特例の期限・固定資産税・管理の手間。売るかどうかは、相場と条件を知ってから決められます。</p>
${lpFig('/assets/img/akiya-old-wooden-house.webp', '相続した実家の古い木造住宅', true)}
${ctaBlock('fv', '', [ctaLink('assess', 'fv', { primary: true, label: 'まず実家の価格を知る（無料AI査定）' }), ctaLink('phone', 'fv')])}
${next('相続のあとに起きること', 'after')}`)}

${sec('after', '', `${kicker('手続きの事実')}
<h2 class="lp-h2">相続のあと、<br>実家について起きること</h2>
<dl class="lp-timeline">
  <div><dt>相続登記</dt><dd>2024年4月1日から義務になりました。相続を知った日から3年以内に申請が必要で、それより前に相続した不動産は2027年3月31日までが期限です。正当な理由なく怠ると10万円以下の過料の対象になります。<a href="https://www.moj.go.jp/MINJI/minji05_00599.html" target="_blank" rel="noopener">法務省</a></dd></div>
  <div><dt>兄弟姉妹との共有</dt><dd>共有のまま売るには、共有者全員の合意と手続きへの協力が必要です。人数が多いほど、遠方に住んでいるほど時間がかかります。</dd></div>
  <div><dt>固定資産税と管理</dt><dd>住む人がいなくても、税金と管理（換気・草刈り・郵便物）は続きます。管理が行き届かないと、税額が上がる場合もあります（<a href="/lp/zeikin/">固定資産税6倍リスク</a>）。</dd></div>
  <div><dt>近所との関係</dt><dd>草木の越境や建物の傷みについて、連絡が来る先は所有者です。</dd></div>
</dl>
${next('売るなら知っておきたい「期限」', 'limit')}`)}

${sec('limit', 'lp-sec-warm', `${kicker('期限の話')}
<h2 class="lp-h2">3,000万円特別控除には、<br>売る期限があります</h2>
<p class="lp-body">相続した実家（空き家）を売ったとき、条件を満たすと譲渡所得から最大3,000万円を控除できる特例があります（被相続人の居住用財産（空き家）に係る譲渡所得の特別控除）。</p>
<div class="lp-limit">
  <p class="lp-limit-h">売る期限</p>
  <p class="lp-limit-v">相続から3年を経過する日の属する年の<em>12月31日</em>まで</p>
  <p class="lp-limit-s">この期限を過ぎると、他の条件を満たしていても使えません。</p>
</div>
<ul class="lp-checks">
  <li><b>昭和56年5月31日以前に建てられた家</b>（区分所有のマンションは対象外）で、亡くなる直前に親御さん以外が住んでいなかったこと。</li>
  <li><b>耐震リフォームをするか、家を取り壊すこと。</b>売却の翌年2月15日までに耐震基準に適合させる・取り壊す形も対象になります。</li>
  <li><b>売却代金が1億円以下であること。</b></li>
  <li><b>相続人が3人以上の場合、控除は1人あたり2,000万円まで</b>（2024年以降の売却）。</li>
  <li>特例が使えるのは2027年12月31日までの売却です（現行制度）。市区町村の「被相続人居住用家屋等確認書」と確定申告が必要です。</li>
</ul>
<p class="lp-note">参考：<a href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/joto/3306.htm" target="_blank" rel="noopener">国税庁 No.3306 被相続人の居住用財産（空き家）を売ったときの特例</a>／詳しい解説はコラム<a href="/blog/sozoku-akiya-tokurei/">相続した空き家を売るときの3,000万円特別控除</a>。個別の税務判断は税理士にご確認ください。</p>
${next('相続した家を売った事例', 'ev')}`)}

${sec('ev', '', `${kicker('証拠')}
${sozoku.length ? `<h2 class="lp-h2">相続した家の、成約事例</h2>
<div class="lp-cases">${sozoku.map((r) => caseCard(r, { big: true })).join('\n')}</div>` : ''}
${sub.length ? `<h3 class="lp-h3">${esc(subTitle)}</h3>
<p class="lp-body">相続のご相談で多い「小さい・条件がある」家の成約実績です。これらは相続物件かどうかを記録していない実績で、相続事例として載せているものではありません。</p>
<div class="lp-cases lp-cases-2">${sub.map((r) => caseCard(r)).join('\n')}</div>` : ''}
${RESULTS_NOTE}
<p class="lp-more"><a href="/results/">すべての成約実績を見る →</a></p>
${ctaBlock('middle', '兄弟で話し合う前に、まず状況の整理から。LINEでも相談できます。', [ctaLink('line', 'middle', { primary: true })])}
${next('相談から売却までの進め方', 'flow')}`)}

${sec('flow', 'lp-sec-warm', `${kicker('進め方')}
<h2 class="lp-h2">相続人が複数でも、遠方でも、<br>進め方は同じです</h2>
${lpFig('/assets/img/about-meeting.webp', '家族で相続の進め方を相談する様子')}
<ol class="lp-steps">
  <li><b>相談</b><span>名義が親のまま（相続登記の前）でも大丈夫です。</span></li>
  <li><b>現地確認</b><span>遠方にお住まいの場合は、現地確認や役所調査からお任せいただけます。</span></li>
  <li><b>査定</b><span>地域の取引データと物件の条件から、根拠のある価格をお出しします。</span></li>
  <li><b>売り方の選択</b><span>仲介と買取、両方の手残りを並べてから選んでいただきます。</span></li>
  <li><b>契約・決済</b><span>相続登記や税金は、連携する司法書士・税理士と段取りを組みます。</span></li>
</ol>
<p class="lp-body">ご連絡は電話・LINE・郵送など、ご家族それぞれの都合に合わせます。</p>
${next('まず、実家のある地区の相場だけ知る', 'market')}`)}

${sec('market', '', `${kicker('相場を知る')}
<h2 class="lp-h2">実家のある地区の、取引相場</h2>
<p class="lp-body">売るかどうかを決める前に、まず相場だけ確認しておく方法もあります。市と地区を選ぶと、国土交通省の取引データから集計した地区の相場が出ます。</p>
${districtWidget(D, { city: 'kawanishi', withArea: true, position: 'middle' })}
${next('ご相談はこちらから', 'end')}`)}

${sec('end', 'lp-sec-navy', `<h2 class="lp-h2">売るかどうかは、<br>価格を知ってから決めてください</h2>
${ctaBlock('end', '', [ctaLink('assess', 'end', { primary: true }), ctaLink('phone', 'end')], callbackForm('end'))}
<p class="lp-links">あわせて見る：<a href="/results/">成約実績</a>／<a href="/voice/">お客様の声</a>／<a href="/blog/akiya-koteishisanzei-6bai/">空き家の固定資産税が6倍になるのはいつから？</a></p>`)}
`;
  return page({ lp: 'sozoku', crumb: '相続した実家の売却相談',
    title: '相続した実家を売るなら｜3,000万円特例の期限と、相続人が遠方でも進める手順 AGEnt-YeLL',
    desc: '相続した実家の売却相談。相続登記の義務化、3,000万円特別控除の条件と期限（国税庁の情報にもとづく）、相続人が複数・遠方でも進める手順、地区の取引相場と成約事例をまとめました。相談・AI査定は無料です。',
    main });
}

// =====================================================================
// LP6 地区相場→AI査定  /lp/satei/
// =====================================================================
function lpSatei(D) {
  const st = D.stats;
  const cityKeys = Object.keys(st.cities);
  const totalDist = cityKeys.reduce((n, k) => n + st.cities[k].districts.length, 0);
  const slugOfCity = {};
  (D.areas || []).forEach((a) => { slugOfCity[a.city] = a.slug; });
  // 成約実績のうち、所在地の町名が地区データに見つかるもの（「二」「三」などの丁目表記を外して照合）
  const matched = [];
  D.results.forEach((r) => {
    const s = slugOfCity[r.city];
    if (!s || !st.cities[s] || !r.town || !landOf(r)) return;
    const name = String(r.town).replace(/[一二三四五六七八九十]+$/, '');
    const d = st.cities[s].districts.find((x) => x.name === name);
    if (d) matched.push({ r, d });
  });
  const ev = matched.slice(0, 3);
  // AI査定額と成約価格の差（aiPriceMan が API に入ったら自動表示）
  const diffs = D.results.filter((r) => Number(r.aiPriceMan) > 0 && Number(r.priceMan) > 0)
    .map((r) => ({ r, pct: (Number(r.priceMan) - Number(r.aiPriceMan)) / Number(r.aiPriceMan) * 100 }));
  const near = diffs.slice().sort((a, b) => Math.abs(a.pct) - Math.abs(b.pct)).slice(0, 2);
  const diffHtml = diffs.length
    ? `<p class="lp-body">当社の成約実績のうち、AI査定額と実際の成約価格の両方が記録されているのは<b>${diffs.length}件</b>です。差が小さかった例を2件挙げます（差が大きかった例もあります）。</p>
<div class="lp-ledger-wrap"><table class="lp-ledger"><thead><tr><th>所在地</th><th>AI査定額</th><th>成約価格</th><th>差</th></tr></thead><tbody>
${near.map((x) => `<tr><td>${esc(placeOf(x.r))}</td><td class="num">${man(x.r.aiPriceMan)}</td><td class="num">${man(x.r.priceMan)}</td><td class="num">${x.pct > 0 ? '+' : ''}${x.pct.toFixed(1)}%</td></tr>`).join('')}
</tbody></table></div>`
    : '';
  const main = `
${sec('fv', 'lp-fv lp-fv-satei lp-hero lp-hero-data', `${kicker(`${cityKeys.length}市町・${totalDist.toLocaleString('ja-JP')}地区の取引データ`)}
<h1 class="lp-h1">あなたの地区の相場、<br><em>実取引データ</em>で出ます</h1>
<p class="lp-lead">売るかどうか決めていなくても大丈夫です。市と地区を選ぶだけで、その地区で実際に取引された価格の中央値と幅が分かります。</p>
${statBand([{ n: cityKeys.length, unit: '市町', label: '対応エリア' }, { n: totalDist, unit: '地区', label: '実取引データ' }, { n: diffs.length, unit: '件', label: 'AI査定と成約価格の記録' }])}
${districtWidget(D, { city: 'kawanishi', withArea: true, position: 'fv', staticRows: 6 })}
<p class="lp-sub-cta">${ctaLink('phone', 'fv', { label: '電話で相場を聞く' })}</p>
${next('相場は「点」ではなく「幅」で見てください', 'range')}`)}

${sec('range', '', `${kicker('相場の見方')}
<h2 class="lp-h2">相場は「点」ではなく、<br>「幅」で見る</h2>
<ul class="lp-checks">
  <li><b>中央値</b>地区内の取引を安い順に並べたときの真ん中の値です。平均と違い、極端な取引に引っ張られにくい指標です。</li>
  <li><b>中央の約半数が入る幅</b>取引の下から25%〜75%の範囲です。同じ地区でも、この幅の中で上下します。</li>
  <li><b>取引件数</b>件数が少ない地区は、数字のぶれが大きくなります。5件未満は参考値として表示します。</li>
</ul>
<p class="lp-body">相場は「この価格で売れる」という約束ではありません。道路・形・建物の状態・権利関係などで、実際の価格は大きく変わります。</p>
${next('AI査定と、実際の成約価格', 'gap')}`)}

${sec('gap', 'lp-sec-warm', `${kicker('正直に')}
<h2 class="lp-h2">AI査定は目安。<br>最後は現地と条件で決まります</h2>
${diffHtml}
<p class="lp-body">AI査定は、地区の取引データと入力いただいた条件から計算する概算です。不動産鑑定士による鑑定評価ではありません。現地を見て、道路・境界・建物の状態を確認してから、根拠のある査定額をお出しします。</p>
${ctaBlock('middle', '', [ctaLink('assess', 'middle', { primary: true })])}
${next('相場と、実際の成約価格の関係', 'ev')}`)}

${ev.length ? sec('ev', '', `${kicker('証拠')}
<h2 class="lp-h2">地区の相場と、<br>当社の成約価格を並べると</h2>
<p class="lp-body">左は地区の中央値に土地面積を掛けた参考価格（当サイトの簡易計算と同じ方法）、右は実際の成約価格です。条件のある家は、相場から大きく離れることがあります。だから、査定には現地確認が欠かせません。</p>
<div class="lp-vs">
${ev.map((x) => `<div class="lp-vs-row">
  <p class="lp-vs-place">${esc(placeOf(x.r))}<span>${esc(x.r.type || '')}・土地${num(landOf(x.r))}㎡・${esc(ymText(x.r.date))}成約</span></p>
  <div class="lp-vs-cols">
    <div><span>地区（${esc(x.d.name)}）の中央値×面積</span><b>約${manFromYen(x.d.median * landOf(x.r))}</b><small>中央値 ${yen(x.d.median)}円/㎡・取引${x.d.n}件</small></div>
    <div class="is-real"><span>実際の成約価格</span><b>${esc(x.r.priceText || man(x.r.priceMan))}</b><small>${esc((reasonOf(x.r) || {}).text || '')}</small></div>
  </div>
</div>`).join('\n')}
</div>
<p class="lp-note">地区相場：${esc(st.source)}（${esc(st.updated)}時点）を集計。成約実績は売主様・買主様の同意を得たものを掲載し、所在地は町名までとしています。</p>
${next('安心してお使いいただくために', 'safe')}`) : ''}

${sec('safe', 'lp-sec-warm', `${kicker('安心')}
<h2 class="lp-h2">査定だけでも、<br>お気軽にどうぞ</h2>
${lpFig('/assets/img/hero-residential-street.webp', '住宅街の街並み')}
<ul class="lp-checks">
  <li><b>費用はかかりません。</b>査定・相談は無料で、売却の義務もありません。</li>
  <li><b>しつこい営業はしません。</b>ご連絡の方法・時間帯はご希望に合わせます。</li>
  <li><b>個人情報の取り扱い</b>お預かりする情報の扱いは<a href="/privacy/">プライバシーポリシー</a>に定めています。</li>
</ul>
${next('AI査定へ', 'end')}`)}

${sec('end', 'lp-sec-navy', `<h2 class="lp-h2">地区の相場を確かめたら、<br>次はあなたの家の査定を</h2>
${ctaBlock('end', '', [ctaLink('assess', 'end', { primary: true, label: '無料でAI査定する（約60秒）' }), ctaLink('line', 'end')])}
<p class="lp-links">もっと地区を見る：${(D.areas || []).map((a) => `<a href="/area/${esc(a.slug)}/">${esc(a.city)}</a>`).join('／')}</p>`)}
`;
  return page({ lp: 'satei', crumb: '地区の相場から無料AI査定',
    title: `地区別の不動産相場から無料AI査定｜${cityKeys.length}市町・${totalDist.toLocaleString('ja-JP')}地区の実取引データ AGEnt-YeLL`,
    desc: `兵庫・大阪・京都の${cityKeys.length}市町・${totalDist.toLocaleString('ja-JP')}地区について、国土交通省の実取引データから地区ごとの中央値・坪単価・価格の幅・取引件数を表示。相場を確認したら、そのまま無料AI査定へ進めます。`,
    main });
}

// =====================================================================
// LP4 エリア特化（テンプレ）  /lp/<市>/
// =====================================================================
function lpCity(D, cfg) {
  const st = D.stats.cities[cfg.statsKey];
  const area = (D.areas || []).find((a) => a.city === cfg.cityName) || {};
  const R = D.results.filter((r) => r.city === cfg.cityName || String(r.city).endsWith(cfg.cityName));
  const dists = st ? st.districts.slice() : [];
  const small = dists.length <= 15;
  const tableRows = (small ? dists : dists.sort((a, b) => b.n - a.n).slice(0, 12)).slice().sort((a, b) => b.n - a.n);
  const featureLines = String(area.note || '').split(/\n+/).map((s) => s.trim()).filter(Boolean);
  const cases = (D.casesMap[cfg.slug] || []);
  const hasCases = cases.length > 0;
  const evSec = R.length
    ? sec('ev', '', `${kicker('証拠')}
<h2 class="lp-h2">${esc(cfg.cityName)}の訳あり物件も、<br>売ってきました</h2>
<p class="lp-body">${esc(cfg.cityName)}で当社が成約までお手伝いした実績です（${R.length}件）。</p>
<div class="lp-cases lp-cases-2">${R.map((r) => caseCard(r)).join('\n')}</div>
${RESULTS_NOTE}
${ctaBlock('middle', `${esc(cfg.cityName)}の家のことなら、まずお電話を。`, [ctaLink('phone', 'middle', { primary: true })])}
${next(hasCases ? `${esc(cfg.cityName)}で取引された、古い家・小さい土地` : 'ご相談の進め方', hasCases ? 'market' : 'safe')}`)
    : sec('ev', '', `${kicker('実績')}
<h2 class="lp-h2">近隣エリアの成約実績</h2>
<p class="lp-body">${esc(cfg.cityName)}で掲載できる成約実績は、現在準備中です。兵庫・大阪・奈良・京都で成約した実績は、一覧でご覧いただけます。</p>
<p class="lp-more"><a href="/results/">成約実績の一覧を見る →</a></p>
${ctaBlock('middle', '', [ctaLink('phone', 'middle', { primary: true })])}
${next(hasCases ? `${esc(cfg.cityName)}で取引された、古い家・小さい土地` : 'ご相談の進め方', hasCases ? 'market' : 'safe')}`);
  const main = `
${sec('fv', 'lp-fv lp-hero lp-hero-photo', `${kicker(`${esc(cfg.cityName)}で家・土地を売りたい方へ`)}
<h1 class="lp-h1">${esc(cfg.cityName)}の家、<br>いま売ると<em>いくらか</em></h1>
${statBand([{ n: R.length, unit: '件', label: `${cfg.cityName}での成約実績` }, { n: dists.length, unit: '地区', label: '市内の地区相場' }, { n: cases.length, unit: '件', label: '地域の訳あり取引事例' }])}
<p class="lp-lead">${R.length ? `${esc(cfg.cityName)}での当社の成約実績は<b>${R.length}件</b>。` : ''}${st ? `市内<b>${dists.length}地区</b>の実取引データから、地区ごとの相場をお見せします。` : ''}</p>
${lpFig(`/assets/img/area-${cfg.slug}.webp`, `${cfg.cityName}の街並み`, true)}
${ctaBlock('fv', '', [ctaLink('assess', 'fv', { primary: true, label: `${cfg.cityName}の家を無料でAI査定`, href: '/form/' }), ctaLink('phone', 'fv')])}
${next(`${esc(cfg.cityName)}はどんな街か`, 'town')}`)}

${featureLines.length || area.station || area.school ? sec('town', '', `${kicker('地域を知る')}
<h2 class="lp-h2">${esc(cfg.cityName)}という街</h2>
${featureLines.length ? `<ul class="lp-town">${featureLines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
<dl class="lp-timeline">
  ${area.station ? `<div><dt>主な駅</dt><dd>${esc(area.station)}</dd></div>` : ''}
  ${area.school ? `<div><dt>学区</dt><dd>${esc(area.school)}</dd></div>` : ''}
</dl>
<p class="lp-more"><a href="/area/${esc(cfg.slug)}/">${esc(cfg.cityName)}の詳しいエリア情報を見る →</a></p>
${next(`${esc(cfg.cityName)}の地区別相場`, 'price')}`) : ''}

${st ? sec('price', 'lp-sec-warm', `${kicker('地区相場')}
<h2 class="lp-h2">${esc(cfg.cityName)}の地区別相場</h2>
<p class="lp-body">${small ? `市内${dists.length}地区すべて` : `市内${dists.length}地区のうち、取引件数の多い${tableRows.length}地区`}を表示しています（取引件数の多い順）。</p>
<div class="lp-ledger-wrap"><table class="lp-ledger">
  <thead><tr><th>地区</th><th>中央値（円/㎡）</th><th>坪単価（円）</th><th>中央の約半数の幅（円/㎡）</th><th>取引件数</th></tr></thead>
  <tbody>${tableRows.map((d) => `<tr><td>${esc(d.name)}${d.n < 5 ? '<small class="lp-ref">参考値</small>' : ''}</td><td class="num">${yen(d.median)}</td><td class="num">${yen(d.tsubo)}</td><td class="num">${yen(d.q25)}〜${yen(d.q75)}</td><td class="num">${d.n}件</td></tr>`).join('\n')}</tbody>
</table></div>
<h3 class="lp-h3">ご自宅の地区を選んで確認</h3>
${districtWidget(D, { city: cfg.statsKey, withArea: true, lockCity: true, staticRows: 0 })}
<p class="lp-more"><a href="/area/${esc(cfg.slug)}/">全${dists.length}地区の一覧・簡易計算を見る →</a></p>
${next(R.length ? `${esc(cfg.cityName)}で当社が成約させた家` : '実績', 'ev')}`) : ''}

${evSec}

${hasCases ? sec('market', 'lp-sec-warm', `${kicker('地域の取引事例')}
<h2 class="lp-h2">${esc(cfg.cityName)}で実際に取引された、<br>古い家・小さい土地</h2>
${casesWidget(D, { city: cfg.slug, lockCity: true })}
${next('ご相談の進め方', 'safe')}`) : ''}

${sec('safe', '', `${kicker('安心')}
<h2 class="lp-h2">地元の会社として、<br>現地を見てから決めます</h2>
<ul class="lp-checks">
  <li><b>相談・査定は無料です。</b>売却の義務はありません。</li>
  <li><b>現地と役所の調査から。</b>道路・境界・法令の制限を確認したうえで、根拠のある価格をお出しします。</li>
  <li><b>仲介と買取、両方の手残りを並べます。</b>どちらかに誘導せず、比べてから選んでいただきます。</li>
</ul>
${next('ご相談はこちら', 'end')}`)}

${sec('end', 'lp-sec-navy', `<h2 class="lp-h2">${esc(cfg.cityName)}の家、<br>まず価格を知ってから</h2>
${ctaBlock('end', '', [ctaLink('assess', 'end', { primary: true }), ctaLink('line', 'end')])}
<p class="lp-links">あわせて見る：<a href="/area/${esc(cfg.slug)}/">${esc(cfg.cityName)}のエリア情報</a>／<a href="/results/">成約実績</a></p>`)}
`;
  return page({ lp: cfg.slug, crumb: `${cfg.cityName}で家を売る`,
    title: `${cfg.cityName}で家を売るなら｜地区相場と地元の成約実績 AGEnt-YeLL`,
    desc: `${cfg.cityName}で家・土地の売却を考えている方へ。${st ? `市内${dists.length}地区の取引相場（国土交通省データ）、` : ''}${R.length ? `当社の${cfg.cityName}での成約実績${R.length}件、` : ''}地域の取引事例をまとめました。相談・AI査定は無料です。`,
    main });
}

// ---------- 地区相場の市ごと分割（LPのクライアントは必要な市だけ読む。元ファイルは276KB） ----------
function writeDistrictSplit(outDir, stats) {
  const dir = path.join(outDir, 'assets/data/district');
  fs.mkdirSync(dir, { recursive: true });
  Object.keys(stats.cities).forEach((k) => {
    const c = stats.cities[k];
    const slim = { city: c.city, source: stats.source, updated: stats.updated,
      districts: c.districts.map((d) => ({ name: d.name, n: d.n, q25: d.q25, median: d.median, q75: d.q75, tsubo: d.tsubo })) };
    fs.writeFileSync(path.join(dir, k + '.json'), JSON.stringify(slim));
  });
}

// ---------- 実行 ----------
const LP_ORDER = ['kaitori', 'zeikin', 'urenai', 'sozoku', 'satei'];
const lpPaths = () => LP_ORDER.concat(LP_CITIES.map((c) => c.slug)).map((s) => `/lp/${s}/`);

// data: { results (成約実績の一覧。/results/ と同じ形), areas, casesMap {slug:[...]} }
function buildAll(outDir, data) {
  const log = [];
  if (!data || !Array.isArray(data.results) || !data.results.length) { log.push('LP: 成約実績が取得できないため、今のLPをそのまま使用'); return log; }
  if (!TPL) loadTemplate();
  const stats = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/district-stats.json'), 'utf8'));
  const D = { results: data.results, areas: data.areas || [], casesMap: data.casesMap || {}, stats };
  D.tagCount = countTags(D.results);
  writeDistrictSplit(outDir, stats);
  const wr = (slug, html) => { const f = path.join(outDir, 'lp', slug, 'index.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); };
  const builders = { kaitori: lpKaitori, zeikin: lpZeikin, urenai: lpUrenai, sozoku: lpSozoku, satei: lpSatei };
  LP_ORDER.forEach((s) => { try { wr(s, builders[s](D)); } catch (e) { log.push(`LP ${s} 生成失敗: ${e.message}`); } });
  const cities = LP_CITIES.concat(process.env.LP_CITY_DEMO ? LP_CITY_DEMO : []);
  cities.forEach((c) => { try { wr(c.slug, lpCity(D, c)); } catch (e) { log.push(`LP ${c.slug} 生成失敗: ${e.message}`); } });
  const missing = ['builtYear', 'listPriceMan', 'aiPriceMan'].filter((k) => !D.results.some((r) => r[k] != null && r[k] !== ''));
  log.push(`LP ${LP_ORDER.length + cities.length}本を生成` + (missing.length ? `（APIに未収録の項目: ${missing.join(', ')} → 該当表示は省略）` : ''));
  return log;
}

module.exports = { buildAll, lpPaths, LP_CITIES };

// ---------- 単体実行（API か LP_FIXTURE から results/areas/areaCases を取り、build-cms と同じ形に整える） ----------
if (require.main === module) {
  const API = process.env.CMS_API_URL || GAS_URL;
  const OUT = process.env.CMS_OUT ? path.resolve(process.env.CMS_OUT) : ROOT;
  const get = async (api, extra, fx) => {
    if (process.env.LP_FIXTURE) return JSON.parse(fs.readFileSync(path.join(process.env.LP_FIXTURE, fx || api + '.json'), 'utf8'));
    const res = await fetch(`${API}?api=${api}${extra || ''}`, { redirect: 'follow', signal: AbortSignal.timeout(90000) });
    return res.json();
  };
  (async () => {
    const results = (await get('results')).items;
    const areas = (await get('areas')).items.filter((a) => /^[A-Za-z0-9-]+$/.test(a.slug));
    const casesMap = {};
    for (const a of areas) {
      try { casesMap[a.slug] = (await get('areaCases', '&city=' + encodeURIComponent(a.city), `areaCases_${a.slug}.json`)).items || []; } catch (e) { casesMap[a.slug] = []; }
    }
    const seedMap = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/results.json'), 'utf8'));
    const list = normalizeResults(results, seedMap, areas);
    console.log('[build-lp] ' + buildAll(OUT, { results: list, areas, casesMap }).join(' / '));
  })().catch((e) => { console.error('[build-lp] エラー:', e); process.exit(1); });
}

// 市名の表記ゆれ正規化（成約実績APIは「川辺郡猪名川町」、エリアAPIは「猪名川町」で食い違うため）
// build-cms.js からも使う共通処理。エリアページの実績ひも付けにも効く
const CITY_NAME_ALIASES = { '川辺郡猪名川町': '猪名川町' };
function normalizeCityName(city) {
  const c = String(city || '').trim();
  return CITY_NAME_ALIASES[c] || c;
}
module.exports.normalizeCityName = normalizeCityName;

// build-cms.js の /results/ 一覧と同じ形（API分＋手動シード、重複はAPI優先）
function normalizeResults(resultsApi, seedMap, areas) {
  resultsApi = (resultsApi || []).map((r) => Object.assign({}, r, { city: normalizeCityName(r.city) }));
  const slugOf = {}, cityOfSlug = {};
  areas.forEach((a) => { slugOf[a.city] = a.slug; cityOfSlug[a.slug] = a.city; });
  const typeDisp = (r) => String(r.type || '').replace(/[（(]土地と建物[）)]/, '');
  const titleOf = (r) => typeDisp(r) + (r.town ? '（' + r.town + '）' : '') + (r.land ? ' / ' + r.land + '㎡' : '');
  const priceOf = (r) => Number(r.priceMan || 0).toLocaleString('ja-JP') + '万円';
  const list = resultsApi.map((r) => Object.assign({}, r, { priceText: priceOf(r), priceMan: Number(r.priceMan || 0), type: typeDisp(r), slug: slugOf[r.city] || '' }));
  Object.keys(seedMap).forEach((slug) => (seedMap[slug] || []).forEach((s) => {
    if (resultsApi.some((r) => slugOf[r.city] === slug && priceOf(r) === s.price && titleOf(r) === s.title)) return;
    list.push(seedEntry(s, slug, cityOfSlug[slug]));
  }));
  list.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return list;
}
function seedEntry(s, slug, city) {
  const m = String(s.title || '').match(/([\d.]+)㎡/);
  return { city: city || '', town: '', date: '', priceText: s.price || '', priceMan: Number(String(s.price || '').replace(/[^\d]/g, '')) || 0, slug,
    type: '', land: null, bldg: null, areaText: m ? m[1] + '㎡' : '', note: s.desc || '', hitokoto: '', caseNo: s.caseNo || '', title: s.title || '' };
}
module.exports.normalizeResults = normalizeResults;
module.exports.seedEntry = seedEntry;
