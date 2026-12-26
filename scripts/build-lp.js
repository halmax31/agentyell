#!/usr/bin/env node
/*
 * 集客用LP（/lp/<slug>/）の生成 — LP作成指示書 2026-12-05 に基づく。
 *
 *   /lp/kaitori/    LP2 空き家買取
 *   /lp/zeikin/     LP5 固定資産税・勧告で特例が外れる条件
 *   /lp/urenai/     LP3 売れない家・断られた家
 *   /lp/sozoku/     LP1 相続した実家
 *   /lp/satei/      LP6 地区相場→AI査定
 *   /lp/norikae/    LP7 販売中なのに売れない家の原因診断（YESアンケート式）
 *   /lp/baikyaku-zeikin/ LP8 売却時の税金（一般説明＋税理士誘導。診断shindan4の着地）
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
 *   動的LPパラメータ（?area=<11エリア>&creative=001）は assets/lp.js が許可リスト方式で処理する。
 *   生成HTML側に差し込み口は不要（パラメータなしでは従来表示と完全一致、canonical/noindex不変）。
 *   エリアを増やしたら lp.js の LP_AREAS にも1行足すこと。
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
// index化するLP（2026-12-25 ハルマ決定・監査 research/lp-index-audit-2026-12-25.md）
// kaitori/zeikin は法務修正反映（research/lp-kaitori-zeikin-legal-answer-2026-12-25.md）後に追加（2026-12-25）
const INDEX_LPS = new Set(['urenai', 'norikae', 'kaitori', 'zeikin']);
// LP本文の最終更新日（内容を変更したらここも更新する）
const LP_UPDATED = '2026年12月26日';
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
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    .replace(/<link rel="preload" as="image"[^>]*>/g, ''); // テンプレ元のヒーローpreloadを持ち込まない（LCP二重読み防止 2026-12-26）
  const header = (src.match(/<header>[\s\S]*?<\/header>/) || [''])[0];
  // フッターロゴ（非ヒーロー）は遅延読込。ヘッダーロゴはeager維持（2026-12-26速度P1、build-cms.jsと同形）
  const footer = ((src.match(/<!-- Float Button Container -->[\s\S]*?<\/footer>/) || [''])[0])
    .replace('<img src="/assets/img/logo-400.png" alt="AGEnt-YeLL（エージェントエール）" width="190" height="55">',
      '<img src="/assets/img/logo-400.png" alt="AGEnt-YeLL（エージェントエール）" width="190" height="55" loading="lazy" decoding="async">');
  const script = (src.match(/<script src=\"\/assets\/float-btn\.js\?v=20261226a\"><\/script>/) || [''])[0];
  TPL = { head, header, footer, script };
}

// スマホ固定CTAバー（全ページ共通と同じもの）
const MCTA_HTML = `<nav class="m-cta" aria-label="スマホ用クイック連絡">
  <a href="tel:${TEL}" data-track="bar-tel" data-lp-cta="bar" data-kind="phone"><span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg></span>電話する</a>
  <a href="${LINE_URL}" class="line" target="_blank" rel="noopener" data-track="bar-line" data-lp-cta="bar" data-kind="line"><span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z"/></svg></span>LINEで相談</a>
  <a href="/#needs" class="primary" data-track="bar-guide" data-lp-cta="bar" data-kind="guide"><span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h17"/><path d="M7 20v-6M12 20V6M17 20v-9"/></svg></span>案内図</a>
</nav>`;

// エールくん意図別トーク（docs/eeru-intent-map.md）。LP＝特定の悩みを受け止めて比べる材料へ
const LP_EERU_SPEECH = {
  kaitori: 'ぼく、エールくん。早く手放したい気持ち、まず受け止めるね。買取と仲介、手残りで比べよう。',
  zeikin: 'ぼく、エールくん。税金が上がるか不安だよね。条件に当てはまるか、順に確かめよう。',
  'baikyaku-zeikin': 'ぼく、エールくん。売った後の税金が心配だよね。仕組みだけ先に整理して、個別の判断は税理士へつなごう。',
  urenai: 'ぼく、エールくん。断られた理由が分からないと、次に進めないよね。原因を一緒にほどこう。',
  sozoku: 'ぼく、エールくん。実家をどうするか、家族で決めきれないよね。価格と選択肢から整理しよう。',
  satei: 'ぼく、エールくん。まず“いくら？”だよね。地区の相場から、自分の家の目安へ進もう。',
  norikae: 'ぼく、エールくん。売れないまま時間だけ過ぎるの、つらいよね。原因を分けて見ていこう。',
  kawanishi: 'ぼく、エールくん。川西の家、“この地区ではいくら？”だよね。相場から見ていこう。',
};

// ---------- LP構造改善 2026-12-12（簡素ヘッダー/フッター・FV成果物・声と代表・FAQ・CTA後の流れ） ----------
// 煽り・限定・誇張は入れない。構造だけLP化し、トーンは正直なまま（Taki了承）。
const LP_HEAD = `<header class="lp-head"><div class="lp-head-in">
<a href="/" class="lp-head-logo" aria-label="AGEnt-YeLL トップへ"><picture><source srcset="/assets/img/logo.webp?v=20261226" type="image/webp"><img src="/assets/img/logo-400.png" alt="AGEnt-YeLL エージェントエール" width="400" height="115"></picture></a>
<a class="lp-head-tel" href="tel:${TEL}" data-lp-cta="header" data-kind="phone"><span>電話で相談</span><b>${TEL_DISP}</b><small>10:00〜19:00／日曜・祝日休み</small></a>
</div></header>`;
const LP_FOOT = `<footer class="lp-foot"><div class="lp-in">
<p class="lp-foot-name">合同会社エージェントエール（AGEnt-YeLL）</p>
<p>〒666-0017 兵庫県川西市火打1丁目20-10-1105／TEL ${TEL_DISP}（10:00〜19:00／日曜・祝日休み）</p>
<p>宅地建物取引業者 兵庫県知事免許（1）第300618号｜(一社)兵庫県宅地建物取引業協会 会員／(公社)近畿地区不動産公正取引協議会 加盟</p>
<p class="lp-foot-links"><a href="/about/">会社概要</a>／<a href="/privacy/">プライバシーポリシー</a>／<a href="/">トップページ</a></p>
<p>最終更新：${LP_UPDATED}</p>
</div></footer>`;
// FVで「もらえるもの3点」を具体化（LPごとに調整。価格の幅＋選択肢整理が基本形）
const LP_OFFER = {
  sozoku: ['実家の価格の幅（地区の実取引データが根拠）', '売る・貸す・持ち続ける、選択肢の整理', '特例の期限を意識した、売却スケジュールの整理（使えるかの判断は税理士が行います）'],
  urenai: ['断られた理由の診断（条件のどこが問題か）', '条件に合った売り方と買い手の探し方', '価格の幅と、買取も含めた手残りの比較'],
  satei: ['地区の相場（中央値と、中央の約半数が入る幅）', 'あなたの家のAI査定額（約60秒）', '査定額の根拠になった取引データ'],
  kawanishi: ['川西市の地区別相場（実取引データ）', 'あなたの家の価格の幅（AI査定）', '仲介と買取、両方の手残りの比較'],
  zeikin: ['管理で気をつけたい点の目安（5問チェック）', '持ち続けるコストの整理', '売る場合の価格の幅'],
  'baikyaku-zeikin': ['税金の仕組みの整理（一般的な制度の概要）', '売る場合の価格の幅', '税理士へ相談する前の段取り'],
  kaitori: ['買取業者へ売った場合の価格の目安と、その根拠（地域の取引データ）', '仲介で売った場合との手残りの比較', '買取業者へ売る場合に、残置物そのまま・現状渡しにできそうか'],
  norikae: ['売れない原因の診断（価格か、売り方か）', '地区の相場との答え合わせ', '今の契約の見直し方の整理'],
};
function lpOffer(lp) {
  const items = LP_OFFER[lp];
  if (!items) return '';
  return `<div class="lp-offer"><p class="lp-offer-h">相談すると、まずこれが分かります</p><ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p class="lp-offer-s">相談・査定は無料。売るかどうかは、その後に決めてください。</p></div>`;
}
// 査定入口2パターン（AI査定が主役／写真は追加選択肢）左右スワイプ切替 2026-12-12 Taki指示
// short=true は改修雛形（相続LP）用の短文版。計測属性（data-lp-cta/kind）は同じ
function lpSateiSwitch(short) {
  return `<div class="ssw ssw-lp" data-ssw>
<div class="ssw-tabs" role="tablist" aria-label="査定の方法">
<button type="button" class="ssw-tab" role="tab" aria-selected="true">AI査定</button>
<button type="button" class="ssw-tab" role="tab" aria-selected="false">LINEで相談</button>
</div>
<div class="ssw-track">
<section class="ssw-panel" aria-label="AI査定">
<p><b>約60秒で、価格の目安と根拠</b>が分かります。地区の実取引データが根拠です。</p>
<a href="/form/" class="ssw-btn ssw-btn-ai" data-lp-cta="fv" data-kind="assess">無料でAI査定する<small>相談・査定は無料／売却の義務はありません</small></a>
</section>
<section class="ssw-panel" aria-label="LINEで相談">
${short
  ? '<p><b>LINEで、そのままご相談ください。</b></p><p>外観写真と住所を送っていただけると、査定の目安も出しやすくなります。名前・電話番号は不要です。</p>'
  : '<p><b>LINEで、そのままご相談ください。</b></p><p>外観写真と住所を送っていただけると、査定の目安も出しやすくなります。名前・電話番号は不要です。</p><p>概算の目安は原則として翌営業日までに代表からお返しします（現地確認後に確定します）。</p>'}
<a href="${LINE_URL}" class="ssw-btn ssw-btn-line" target="_blank" rel="noopener" data-lp-cta="fv" data-kind="photo-line">LINEで写真を送る<small>相談だけでも大歓迎です</small></a>
</section>
</div>
<p class="ssw-hint">← スワイプで切り替え →</p>
<div class="ssw-dots" aria-hidden="true"><span class="ssw-dot on"></span><span class="ssw-dot"></span></div>
</div>`;
}
// お客様の声2件（/voice/ 掲載の原文のまま。スタッフ返信は載せない）＋代表写真
const LP_VOICES = [
  { kind: '不動産オーナー', name: 'L様', text: '私は関西を中心に大家業をしている者です。先日、売却することにした物件があるのですが売却を決めた日から迅速に動いていただきとても助かりました。初めてお会いした時から、電話やメールのやり取りもとても丁寧でとても助かっています。（中略）とても親身になって相談してくださりました。また次回も、是非エージェントエールさんにお願いしたいと考えています。今後ともよろしくお願い申し上げます。' },
  { kind: '売主', name: '門真市の西岡様', text: '依頼中もアフターフォローもすごく丁寧に対応していただきました。とても信頼、安心してお任せすることが出来ました。ありがとうございました。' },
];
// 会社紹介15秒動画（2026-12-26 担当W）: 動画ゼロLPの信頼セクション末尾に1本だけ。
// poster先行・preload=noneで初期表示の転送はposter(61KB)のみ、動画本体876KBは再生時。
// urenaiはエールくんループ動画が既にあるため入れない（1ページ1本）。
function lpVideoFig() {
  return `<figure class="lp-video"><h3 class="lp-video-h">15秒で見る、代表と会社</h3><video class="lp-video-el" controls preload="none" playsinline poster="/assets/video/about-15s-poster-854.jpg?v=20261226" width="854" height="480" aria-label="会社紹介動画（15秒・音声が出ます）"><source src="/assets/video/about-15s-854.mp4?v=20261226" type="video/mp4"></video><figcaption>会社紹介（15秒・音声が出ます）</figcaption></figure>`;
}
function lpTrustSec(lp) {
  return sec('trust', 'lp-sec-warm', `${kicker('お客様の声と、代表のこと')}
<h2 class="lp-h2">声の数より、<br>成約の事実で選んでください</h2>
<div class="lp-voices">${LP_VOICES.map((v) => `<figure class="lp-voice"><div class="lp2-voice-who"><span class="lp2-avatar" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="17" r="8" fill="#F5B8D0"/><path d="M8 42c2-8 8-12 16-12s14 4 16 12" fill="#1C3B8C"/></svg></span><figcaption>${esc(v.kind)}　${esc(v.name)}</figcaption></div><blockquote>${esc(v.text)}</blockquote></figure>`).join('')}</div>
<p class="lp-note">掲載の許可をいただいた声のうち2件を抜粋しています（一部（中略）。全件は下のリンクから）。<a href="/voice/">すべてのお客様の声を見る →</a></p>
<div class="lp-rep"><img src="/assets/img/koji-rep.jpg" srcset="/assets/img/koji-rep-252.webp 252w, /assets/img/koji-rep-336.webp 336w, /assets/img/koji-rep.jpg 504w" sizes="(max-width: 640px) 132px, 240px" alt="代表・瀧幸治" width="504" height="672" loading="lazy" decoding="async">
<div><p class="lp-rep-name">代表　瀧幸治<span>宅地建物取引士（国家資格）</span></p>
<p>正直に言います。知識はAI、成約数は大手、経験は老舗に敵いません。</p><p>それでも「分からない」を調べずに終わらせないこと、一人で急がず伴走することは、うちの約束です。</p><p>相談だけでも大歓迎です。</p></div></div>
${lp === 'urenai' ? '' : lpVideoFig()}`);
}
const LP_FAQ = [
  ['査定や相談をしたら、営業の電話がたくさん来ますか？', '当社は一括査定サイトではないため、ご相談いただいた情報が自動で他社に送られることはありません。他社に物件や連絡先の情報をお渡しするのは、事前にご説明してご同意をいただいた場合だけです。「もう連絡しないで」と言っていただければ、そこで止めます。'],
  ['売るかどうか決まっていなくても相談できますか？', 'できます。むしろ決める前の方が、選択肢が多く残ります。価格の幅と選択肢を整理したうえで、売らないという結論でも構いません。'],
  ['遠方に住んでいても大丈夫ですか？', '大丈夫です。現地確認や役所の調査はこちらで行い、ご連絡は電話・LINE・郵送など、ご都合に合わせます。'],
  ['相談や査定に費用はかかりますか？', 'かかりません。相談・AI査定は無料で、売却の義務もありません。実際に売却が成約した場合に、法定上限内の仲介手数料をいただきます。買主（買取業者）からも仲介手数料を受け取る場合は、事前にお伝えします。当社は、買取業者へ売るか一般の買主へ売るかを、手残りを並べてお客さまに選んでいただきます。'],
  ['連絡したら、返信はいつ来ますか？', '営業時間（10:00〜19:00／日曜・祝日除く）内に受け付けたものは、原則として翌営業日までにご連絡します。<br>年末年始などの休業期間や、営業時間外に受け付けたものは、その次の営業日以降のご連絡になります。<br>外観写真を送っていただけると、査定の目安も出しやすくなります。'],
];
function lpFaqSec(faqFirst) {
  return sec('faq', '', `${kicker('よくある不安に、先にお答えします')}
<h2 class="lp-h2">相談の前に、<br>気になること</h2>
<div class="lp-faq">${faqFirst || ''}
${LP_FAQ.map((f) => `<details open><summary>${esc(f[0])}</summary><p>${esc(f[1]).replace(/&lt;br&gt;/g, '<br>')}</p></details>`).join('')}</div>
<div class="lp-after"><h3 class="lp-after-h">ボタンを押した後は、こうなります</h3>
<ol><li><b>LINE・電話・AI査定</b>のどれかで、状況をお聞かせください。外観写真があると、査定の目安も出しやすくなります。</li>
<li><b>原則として翌営業日までに</b>、代表の瀧からご連絡します。しつこい営業はしません。</li>
<li>価格の幅と選択肢を整理してお渡しします。<b>売るかどうかは、その後に決めてください。</b></li></ol></div>`);
}

// ヒーロー順序（2026-12-26 担当O）: 主CTA（lp-cta-fv）を長いリードより前へ移す。
// buy-japan（ixHero）の「見出し→主CTA→リード」型の日本語LP展開。文言は不変で順序のみ。
// kaitori の法務明記（lp2-ok「まず、大事な明記です」）は「hero直下CTA前」の配置指定が
// あるため、CTAと一緒にリードの前へ移し、明記→CTAの順を保つ。offer（相談すると
// 分かること）はリードの後ろに残る。CTAが無いLP（satei等）・v2（sozoku）は対象外。
function fvCtaBeforeLead(main) {
  const fvStart = main.indexOf('<section id="fv"');
  if (fvStart < 0) return main;
  // fvセクションの終わり（sectionの入れ子を数える）
  let depth = 0, fvEnd = -1;
  const secRe = /<\/?section\b[^>]*>/g;
  secRe.lastIndex = fvStart;
  let sm;
  while ((sm = secRe.exec(main))) {
    depth += sm[0].startsWith('</') ? -1 : 1;
    if (depth === 0) { fvEnd = sm.index; break; }
  }
  if (fvEnd < 0) return main;
  let fv = main.slice(fvStart, fvEnd);
  const leadM = fv.match(/<p class="lp-lead">[\s\S]*?<\/p>/);
  const ctaStart = fv.indexOf('<div class="lp-cta lp-cta-fv">');
  if (!leadM || ctaStart < 0 || ctaStart < leadM.index) return main;
  // CTAブロック（divの入れ子を数えて切り取る）
  let d = 0, ctaEnd = -1;
  const divRe = /<\/?div\b[^>]*>/g;
  divRe.lastIndex = ctaStart;
  let dm;
  while ((dm = divRe.exec(fv))) {
    d += dm[0].startsWith('</') ? -1 : 1;
    if (d === 0) { ctaEnd = dm.index + dm[0].length; break; }
  }
  if (ctaEnd < 0) return main;
  const cta = fv.slice(ctaStart, ctaEnd);
  fv = fv.slice(0, ctaStart) + fv.slice(ctaEnd);
  // 法務明記がリードより後ろにある場合は一緒に前へ（明記→CTAの順を維持）
  let meiki = '';
  const meikiM = fv.match(/<p class="lp2-ok">[\s\S]*?<\/p>/);
  if (meikiM && meikiM.index > fv.indexOf('<p class="lp-lead">')) {
    meiki = meikiM[0] + '\n';
    fv = fv.replace(meikiM[0] + '\n', '').replace(meikiM[0], '');
  }
  fv = fv.replace('<p class="lp-lead">', meiki + cta + '\n<p class="lp-lead">');
  return main.slice(0, fvStart) + fv + main.slice(fvEnd);
}

function page({ lp, title, desc, crumb, main, variant, faqFirst }) {
  // variant='v2'：改修雛形（2026-12-12 相続LP）。白ヘッダー帯・FV成果物・声/FAQ自動差し込みを使わず、
  // main 側で完結させる。他LPは現行維持（雛形確認後に横展開）。
  const v2 = variant === 'v2';
  const speech = LP_EERU_SPEECH[lp];
  if (!v2 && speech && !main.includes('<!--EERU-INTENT-->')) {
    main = main.replace(/<p class="lp-lead">[\s\S]*?<\/p>/, (m) =>
      m + `\n<!--EERU-INTENT--><div class="cms-guide"><img src="/assets/img/ailekun.webp" alt="エールくん" width="56" height="56" loading="lazy" decoding="async"><p>${speech}</p></div><!--/EERU-INTENT-->`);
  }
  // FV成果物3点をFVのCTA直前に、声・代表・FAQ・CTA後の流れを締めセクションの直前に差し込む
  // 2026-12-15 P1: FVの査定スイッチ（AI査定+LINE写真）注入を廃止。FVは悩み別CTA1本に絞り、
  // チェック→結果→LINEを主役にする（査定入口は地区ウィジェットと締めCTAに残る）
  if (!v2 && LP_OFFER[lp] && !main.includes('lp-offer')) {
    if (main.includes('<div class="lp-cta lp-cta-fv">')) main = main.replace('<div class="lp-cta lp-cta-fv">', lpOffer(lp) + '\n<div class="lp-cta lp-cta-fv">');
    else main = main.replace(/<p class="lp-next">/, lpOffer(lp) + '\n<p class="lp-next">');
  }
  if (!v2) main = fvCtaBeforeLead(main);
  if (!v2 && !main.includes('id="trust"')) {
    main = main.replace('<section id="end"', lpTrustSec(lp) + '\n' + lpFaqSec(faqFirst) + '\n<section id="end"');
  }
  const p = `/lp/${lp}/`;
  const url = SITE + p, img = SITE + '/assets/og.png';
  // FVヒーロー画像（lp-fig-hero の最初の img）を preload して LCP を早める
  const heroM = main.match(/lp-fig-hero"><img src="([^"]+)"/);
  const meta = [
    `<title>${esc(title)}</title>`,
    // 原則noindex（2026-12-08決定）。監査でindex化と判定したLPだけindex（2026-12-25）
    INDEX_LPS.has(lp) ? '<meta name="robots" content="index,follow">' : '<meta name="robots" content="noindex">',
    `<meta name="description" content="${esc(desc)}">`,
    `<link rel="canonical" href="${url}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:image" content="${img}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:locale" content="ja_JP">',
    `<meta property="og:site_name" content="${ORG}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(desc)}">`,
    `<meta name="twitter:image" content="${img}">`,
    '<link rel="stylesheet" href="/assets/cms.css?v=20261226i">',
    `<link rel="stylesheet" href="/assets/lp.css?v=20261226h">`,
    v2 ? '<link rel="stylesheet" href="/assets/satei-switch.css?v=20261226g">' : '',
    '<link rel="stylesheet" href="/assets/site-polish.css?v=20261226l">',
    heroM ? `<link rel="preload" as="image" href="${heroM[1]}"${srcsetAttr(heroM[1], true).replace(' srcset=', ' imagesrcset=').replace(' sizes=', ' imagesizes=')} fetchpriority="high">` : (v2 ? '<link rel="preload" as="image" href="/assets/img/ailekun.webp" fetchpriority="high">' : ''),
    jld(crumbLd([['AGEnt-YeLL', '/'], [crumb, p]])),
  ].filter(Boolean).join('\n');
  return `${TPL.head.replace(/<link[^>]*megamenu\.css[^>]*>\n?/g, '').replace(/<script[^>]*megamenu\.js[^>]*><\/script>\n?/g, '')
    // 同意バナー圧縮（2026-12-26）反映のため consent.js の版を上げる（文言・同意ロジック不変、担当O）
    .replace('/assets/consent.js?v=20261217', '/assets/consent.js?v=20261226a')}\n${meta}\n</head>\n<body data-lp="${esc(lp)}">\n<a class="skip-link" href="#main">本文へスキップ</a>\n${v2 ? '' : LP_HEAD + '\n'}<main class="lp" id="main" tabindex="-1">\n${main}\n</main>\n${LP_FOOT}\n${MCTA_HTML}\n${TPL.script}\n${v2 ? '<script src="/assets/satei-switch.js?v=20261226b" defer></script>\n' : ''}<script src="/assets/lp.js?v=20261226a" defer></script>\n</body>\n</html>\n`;
}

// ---------- CTA ----------
// data-lp-cta / data-kind は assets/lp.js が拾って GA4 の lp_cta（lp / position / kind）を送る
function ctaLink(kind, position, opt) {
  const o = opt || {};
  const cls = `lp-btn lp-btn-${kind}${o.primary ? ' is-primary' : ''}`;
  const attrs = `data-lp-cta="${position}" data-kind="${kind}"`;
  if (kind === 'phone') return `<a class="${cls}" href="tel:${TEL}" ${attrs}><span class="lp-btn-main">${esc(o.label || '電話で相談する')}</span><span class="lp-btn-sub">${TEL_DISP}（10:00〜19:00／日曜・祝日休み）</span></a>`;
  if (kind === 'line') return `<a class="${cls}" href="${LINE_URL}" target="_blank" rel="noopener" ${attrs}><span class="lp-btn-main">${esc(o.label || 'LINEで相談する')}</span><span class="lp-btn-sub">${esc(o.sub || '外観写真があると目安も出しやすく')}</span></a>`;
  if (kind === 'checker') return `<a class="${cls}" href="/tools/tax-check/?from=lp-zeikin" ${attrs}><span class="lp-btn-main">${esc(o.label || '30秒で、空き家の状態を振り返る')}</span><span class="lp-btn-sub">${esc(o.sub || '5つの質問・個人情報の入力なし')}</span></a>`;
  // assess
  return `<a class="${cls}" href="${esc(o.href || '/form/')}" ${attrs}><span class="lp-btn-main">${esc(o.label || '無料でAI査定する')}</span><span class="lp-btn-sub">${esc(o.sub || 'データによる目安で、鑑定評価ではありません')}</span></a>`;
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
  // 締め（end）のみエールくんの決め台詞を1回。常時表示はしない
  const eeru = position === 'end'
    ? `<p class="lp-eeru"><img src="/assets/img/ailekun.webp" alt="エールくん" width="46" height="46" loading="lazy" decoding="async"><span>諦めるのはまだ早いよ！</span></p>\n  `
    : '';
  return `<div class="lp-cta lp-cta-${position}">
  ${lead ? `<p class="lp-cta-lead">${lead}</p>` : ''}
  ${eeru}<div class="lp-cta-btns">${items.join('\n')}</div>
  <p class="lp-note" style="background:rgba(255,255,255,.94);color:#3f3f4d;border-radius:8px;padding:6px 10px">相談・査定は無料／売却の義務はありません（売却が成立した場合は仲介手数料がかかります）</p>
  ${extra || ''}
</div>`;
}
// 次のセクションへのつなぎ（クリックできる見た目のものは、必ずクリックできるようにする）
const next = (text, id) => `<p class="lp-next"><a href="#${id}">${text}<span aria-hidden="true"> ↓</span></a></p>`;
const sec = (id, cls, inner) => `<section id="${id}" class="lp-sec ${cls || ''}"><div class="lp-in">\n${inner}\n</div></section>`;
const kicker = (t) => `<p class="lp-kicker">${t}</p>`;
// 共通「当てはまる？チェック」→結果（lp.jsが件数を返す）→LINE（2026-12-15 P1）
// 項目は各LP本文に既出の条件名だけを使う（新しい主張・文字を増やさない）
function lpCheckSec(o) {
  return sec('check', 'lp-sec-warm', `<div class="lp2-guide"><p>${esc(o.guide || 'まず、当てはまるか見てみよう。')}</p></div>
<h2 class="lp-h2">当てはまる？チェック</h2>
<ul class="lp2-checks">${o.items.map((c) => `<li><label class="lp2-check"><input type="checkbox" class="lp2-check-in"><span class="lp2-box" aria-hidden="true"></span><span>${esc(c)}</span></label></li>`).join('')}</ul>
<p class="lp2-check-hint">当てはまるものにチェックしてみてください。</p>
<p class="lp2-ok"><b>1つでも当てはまれば、そのままで相談OKです。</b>${esc(o.ok || '')}</p>
${ctaBlock('check', '', [ctaLink('line', 'check', { primary: true, label: o.lineLabel, sub: o.lineSub })])}
${o.nextText ? next(o.nextText, o.nextId) : ''}`);
}

// 写真はサイト既存プール（権利確認済みの Pexels 由来 WebP 等）だけを使う。新規の外部写真は足さない。
// 物件そのものではないので、慣例どおり「イメージ写真」のキャプションを付ける
// 画像の実寸（WebP/PNG）を読んで width/height を付け、CLSを防ぐ。読めない場合は付けない
const _dimCache = {};
function imgDim(src) {
  if (!src || !src.startsWith('/')) return null;
  if (src in _dimCache) return _dimCache[src];
  let d = null;
  try {
    const b = fs.readFileSync(path.join(ROOT, src));
    if (b.length > 30 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
      const fmt = b.toString('ascii', 12, 16);
      if (fmt === 'VP8X') d = { w: (b[24] | (b[25] << 8) | (b[26] << 16)) + 1, h: (b[27] | (b[28] << 8) | (b[29] << 16)) + 1 };
      else if (fmt === 'VP8 ') d = { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
      else if (fmt === 'VP8L') d = { w: (b[21] | ((b[22] & 0x3f) << 8)) + 1, h: ((b[22] >> 6) | (b[23] << 2) | ((b[24] & 0x0f) << 10)) + 1 };
    } else if (b.length > 24 && b[0] === 0x89 && b.toString('ascii', 1, 4) === 'PNG') {
      d = { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
    }
  } catch (e) { d = null; }
  _dimCache[src] = d;
  return d;
}
const dimAttr = (src) => { const d = imgDim(src); return d ? ` width="${d.w}" height="${d.h}"` : ''; };

// 2026-12-26 性能P2: -860 / -1080 変種が実在する画像だけ srcset 化（スマホ390px・DPR2で860wを選ばせ、
// 1400w原寸の転送を避ける）。変種が無い画像は従来どおり単一src。sizesはヒーロー=全幅、それ以外=本文幅上限。
function srcsetAttr(src, hero) {
  if (!src || !src.endsWith('.webp')) return '';
  const base = src.slice(0, -5).replace(/-(860|1080)$/, '');
  const cands = [];
  for (const w of [780, 860, 1080]) {
    const v = `${base}-${w}.webp`;
    const d = imgDim(v);
    if (d && d.w === w) cands.push(`${v} ${w}w`);
  }
  const d0 = imgDim(src);
  if (d0 && !cands.some((c) => c.endsWith(` ${d0.w}w`))) cands.push(`${src} ${d0.w}w`);
  if (cands.length < 2) return '';
  return ` srcset="${cands.join(', ')}" sizes="${hero ? '100vw' : '(max-width: 760px) 100vw, 760px'}"`;
}

const lpFig = (src, alt, hero) => `<figure class="lp-fig${hero ? ' lp-fig-hero' : ''}"><img src="${src}"${srcsetAttr(src, hero)}${dimAttr(src)} alt="${esc(alt)}"${hero ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}><figcaption>イメージ写真</figcaption></figure>`;

// FVの数字バンド：すべて実データの自動計算。0件の項目は出さない（推測で埋めない原則どおり）。
// 数字は最終値をHTMLに書き、assets/lp.js が表示時にカウントアップさせる（JSなしでも数字は読める）
function statBand(items) {
  const list = (items || []).filter((x) => x && Number(x.n) > 0);
  if (!list.length) return '';
  return `<div class="lp-stats">${list.map((x) => `<div class="lp-stat"><b class="lp-stat-n"><span data-countup="${Number(x.n)}">${num(Number(x.n), 0)}</span><small>${esc(x.unit || '')}</small></b><span class="lp-stat-l">${esc(x.label)}</span></div>`).join('')}</div>`;
}
// 地区相場データの総地区数（全LP共通の実データ）。関西全域版（183市区町村・6,361地区）が正。
// D.stats（district-stats.json）は旧11市町・2,144地区のため使わない（2026-12-25法務・陳腐化修正）
let _kansaiDistricts = null;
const totalDistricts = () => {
  if (_kansaiDistricts == null) {
    const k = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/kansai-district-stats.json'), 'utf8'));
    _kansaiDistricts = Object.values(k.cities).reduce((n, c) => n + c.districts.length, 0);
  }
  return _kansaiDistricts;
};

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
  <thead><tr><th scope="col">成約</th><th scope="col">所在地</th><th scope="col">種別・面積</th><th scope="col">成約価格</th><th scope="col">個別の事情</th></tr></thead>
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
      <table class="lp-mini"><thead><tr><th scope="col">地区</th><th scope="col">中央値</th><th scope="col">坪単価</th><th scope="col">件数</th></tr></thead><tbody>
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
  <p class="lp-note">出典：${esc(st.source)}をもとに当社が集計・作成（${esc(st.updated)}時点）。中央値は、新しい取引ほど重く反映した加重中央値で、一部、土地付き建物の取引から建物分を推定で差し引いた単価を含みます。「この価格で売れる」という意味ではありません。</p>
</div>`;
}

// ---------- 地域の取引事例ウィジェット（ビルド時に ?api=areaCases を市ごとに焼き込む） ----------
function casesData(D) {
  const out = {};
  (D.areas || []).forEach((a) => {
    const items = (D.casesMap[a.slug] || []).slice(0, 12).map((x) => ({
      district: x.district, kind: x.kind, priceMan: x.priceMan, area: x.area, builtYear: x.builtYear, structure: x.structure, period: x.period, tags: (x.tags || []).filter((t) => t !== '格安') }));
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
    <thead><tr><th scope="col">地区</th><th scope="col">取引価格</th><th scope="col">面積</th><th scope="col">建築年・構造</th><th scope="col">条件</th><th scope="col">時期</th></tr></thead>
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
  // 明記(a)：当社が買主ではないことの明示（法務2026-12-25）。hero直下CTA前・比較表直下・FAQ先頭の3か所。
  // lp2-ok は本文同サイズ（16px継承）＋背景色・枠付き
  const MEIKI = 'このページの「買取」は、当社が買い取ることではありません。買取業者へ売る場合の話で、当社は仲介として、買取業者の提示額と、仲介で売った場合の手残りを並べてご説明し、お客さまに選んでいただきます。';
  const meikiBox = `<p class="lp2-ok"><b>まず、大事な明記です。</b>${MEIKI}</p>`;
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
${sec('fv', 'lp-fv lp-hero lp-hero-photo', `${kicker('空き家を買取に出すか、仲介で売るか迷っている方へ')}
<h1 class="lp-h1">空き家の買取、<br>仲介との違いは<br><em>“手残り”</em>で比べる</h1>
${statBand([{ n: R.length, unit: '件', label: '成約実績' }, { n: wake, unit: '件', label: 'うち訳あり条件の成約' }, { n: totalDistricts(D), unit: '地区', label: '相場データ' }])}
<p class="lp-lead">「買取は安い」「仲介は時間がかかる」――どちらも半分だけ正解です。売却価格から手数料・片付け・修繕・待つ期間のコストを引いた<strong>最終的な手残り</strong>で並べると、選ぶべき方が見えてきます。</p>
${lpFig('/assets/img/akiya-old-wooden-house-1080.webp', '空き家になった古い木造住宅', true)}
${meikiBox}
${ctaBlock('fv', '買取か仲介かは、話した方が早く整理できます。', [ctaLink('phone', 'fv', { primary: true, label: '電話で、買取と仲介を比べて相談する' }), ctaLink('line', 'fv')])}
${next('当てはまるか、チェックしてみる', 'check')}`)}

${lpCheckSec({ items: fit.map((f) => f[0]), ok: '買取と仲介、両方の手残りを並べて比べられます。', nextText: '買取と仲介で何が違うのか', nextId: 'diff' })}

${sec('diff', '', `${kicker('違いを並べる')}
<h2 class="lp-h2">買取と仲介、6つの項目で比べると</h2>
<div class="lp2-vs">
<div class="lp2-vs-head"><p class="lp2-vs-b">買取<small>買取業者が直接買う</small></p><p class="lp2-vs-a">仲介<small>一般の買主を探す</small></p></div>
<div class="lp2-vs-row"><h3 class="lp2-vs-label">売却価格の目安</h3><div class="lp2-vs-cells"><p class="lp2-vs-cell is-b" aria-label="買取">相場より低くなりやすい（業者が再販までの費用と利益を見込むため）</p><p class="lp2-vs-cell is-a" aria-label="仲介">相場に近い価格を目指せる場合があるが、売れるまで価格を見直すこともある</p></div></div>
<div class="lp2-vs-row"><h3 class="lp2-vs-label">現金化までの期間</h3><div class="lp2-vs-cells"><p class="lp2-vs-cell is-b" aria-label="買取">条件が合えば短期間で決まることが多い</p><p class="lp2-vs-cell is-a" aria-label="仲介">数か月かかることが多い</p></div></div>
<div class="lp2-vs-row"><h3 class="lp2-vs-label">仲介手数料</h3><div class="lp2-vs-cells"><p class="lp2-vs-cell is-b" aria-label="買取">買取業者と直接契約：不要／当社が仲介する場合：必要（法定上限内）</p><p class="lp2-vs-cell is-a" aria-label="仲介">必要（法定上限内）</p></div></div>
<div class="lp2-vs-row"><h3 class="lp2-vs-label">荷物・修繕</h3><div class="lp2-vs-cells"><p class="lp2-vs-cell is-b" aria-label="買取">残置物そのまま・現状渡しに応じる業者が多い（業者による）</p><p class="lp2-vs-cell is-a" aria-label="仲介">原則は片付け・状況整理が必要（例外あり）</p></div></div>
<div class="lp2-vs-row"><h3 class="lp2-vs-label">売却後の責任（契約不適合責任）</h3><div class="lp2-vs-cells"><p class="lp2-vs-cell is-b" aria-label="買取">免責とすることが多い（業者による）</p><p class="lp2-vs-cell is-a" aria-label="仲介">原則あり（古家は特約で免責にすることもできますが、知っていて告げなかった不具合は免責されません）</p></div></div>
<div class="lp2-vs-row"><h3 class="lp2-vs-label">向いているケース</h3><div class="lp2-vs-cells"><p class="lp2-vs-cell is-b" aria-label="買取">急ぐ／再建築不可や深刻な老朽化など一般市場で売りにくい</p><p class="lp2-vs-cell is-a" aria-label="仲介">少しでも高く／立地や条件を活かして手取りを最大化したい</p></div></div>
</div>
${meikiBox}
<p class="lp-note">※ 目安は、買取業者が実際に提示する金額ではありません。業者の提示額は現地確認などで変わり、当社が保証するものではありません。目安は一般的な傾向で、物件・地域・時期によって変わります。詳しい解説はコラム<a href="/blog/kaitori-chukai-1/">【前編】空き家売却は買取vs仲介どっちが得？</a>と<a href="/blog/kaitori-chukai-2/">【後編】空き家売却は「入口の整理」から！</a>で。</p>
<p class="lp-body">ポイントは、<strong>価格だけを比べないこと</strong>。仲介で高く売れても、片付け費用や売れるまでの固定資産税・管理の手間がかかれば、手残りの差は縮みます。逆に、条件の良い家を買取に出すと、本来受け取れたはずの差額を手放すことになります。</p>
${next('では、買取が向くのはどんな家か', 'fit')}`)}

${sec('fit', 'lp-sec-warm', `${kicker('買取が向くケース')}
<h2 class="lp-h2">一般の買主が付きにくい条件ほど、<br>買取が選択肢になる</h2>
<ol class="lp-fit">
${fit.map((f) => { const n = f[1] ? cnt(f[1]) : 0; return `<li><div><h3 class="lp-fit-h">${esc(f[0])}</h3><p>${esc(f[2])}</p></div>${n ? `<a class="lp-fit-n" href="#ev">この条件の当社成約 <b>${n}</b>件</a>` : ''}</li>`; }).join('\n')}
</ol>
<p class="lp-note">※ 件数は当社の成約実績（ホームページ掲載分）のうち、記録上その条件があった件数です。当社が買い取った実績ではありません。</p>
${next('実際に、こうした条件の家を成約させてきました', 'ev')}`)}

${sec('ev', '', `${kicker('証拠')}
<h2 class="lp-h2">このような条件の家を、<br>成約させてきた実績</h2>
<p class="lp-body">下の事例は、当社が成約までお手伝いした実績です。当社が買い取った実績ではありません。その中から、買取の相談が多い条件のものを選んでいます。</p>
<div class="lp-cases">${ev.map((r, i) => caseCard(r, { big: i === 0 })).join('\n')}</div>
${RESULTS_NOTE}
<p class="lp-more"><a href="/results/">すべての成約実績を見る →</a></p>
${next('価格の目安は、地域の実取引から出します', 'market')}`)}

${sec('market', 'lp-sec-warm', `${kicker('地域の取引データ')}
<h2 class="lp-h2">買取業者の提示額は、<br>地域の実取引と比べて確かめます</h2>
<p class="lp-body">買取業者の提示額が妥当かどうかは、同じ地域で実際に取引された価格と比べると見えてきます。国土交通省が公開している取引データから、築年数が古いもの・面積が小さいもの・前面道路が狭いものを抜き出しました。</p>
${casesWidget(D, { city: 'kawanishi' })}
${next('価格の根拠を示したうえで、選んでいただきます', 'safe')}`)}

${sec('safe', '', `${kicker('安心して相談いただくために')}
<h2 class="lp-h2">買取に決める前に、<br>手残りを並べてお見せします</h2>
${lpFig('/assets/img/blog-key-handover.webp', '成約後の引き渡しで鍵を受け渡す様子')}
<ul class="lp-checks">
  <li><b>価格の目安には根拠を付けます。</b>買取業者へ売った場合と仲介で売った場合の目安を、地域の取引データと物件の条件から説明します。</li>
  <li><b>仲介で売った場合の手残りと並べます。</b>買取ありきで話を進めません。両方を比べてから選んでください。</li>
  <li><b>断っても費用はかかりません。</b>相談・査定は無料で、売却の義務もありません。仲介手数料は法定上限内で、金額は媒介契約の前にご説明します。</li>
  <li><b>残置物があるまま・遠方からでも相談できます。</b>片付ける前の段階でのご相談の方が、無駄な費用をかけずに済むことが多いです。</li>
  <li><b>他社に情報を渡すときは、必ず先にご同意をいただきます。</b>当社以外の買取業者の提示も比べたい場合は、ご相談ください。どの会社に・どの情報を・何のために渡すかを先にご説明し、ご同意をいただいてから進めます。他社の提示額は現地確認などの条件で変わることがあり、買取額を保証するものではありません。</li>
</ul>
${next('まずは電話で、状況をお聞かせください', 'end')}`)}

${sec('end', 'lp-sec-navy', `<h2 class="lp-h2">空き家をどう売るか、<br>電話がいちばん早く整理できます</h2>
${ctaBlock('end', '', [ctaLink('phone', 'end', { primary: true, label: '電話で、買取と仲介を比べて相談する' }), ctaLink('assess', 'end', { label: 'まず金額だけ知りたい（AI査定）' })])}
<p class="lp-links">あわせて見る：<a href="/results/">成約実績</a>／<a href="/area/">地区別の相場</a>／<a href="/akiya/">空き家売却の総合ページ</a></p>`)}
`;
  return page({ lp: 'kaitori', crumb: '空き家買取の相談',
    faqFirst: `<details open><summary>当社が空き家を買い取ってくれるのですか？</summary><p class="lp2-ok">${MEIKI}</p></details>\n`,
    title: '空き家買取と仲介の違いを「手残り」で比較｜訳あり空き家の売却相談 AGEnt-YeLL',
    desc: '空き家の買取と仲介を、価格・期間・手数料・残置物・売却後の責任で比較。再建築不可・無道路地・市街化調整区域など、当社が成約させてきた条件の実績と、地域の実取引データを掲載しています。どちらが手残りで得か、判断材料をまとめました。相談・査定は無料です。',
    main });
}

// =====================================================================
// LP5 固定資産税・勧告で特例が外れる条件  /lp/zeikin/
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
${sec('fv', 'lp-fv lp-hero lp-hero-photo lp-hero-zeikin', `${kicker('空き家の固定資産税（土地部分）が気になる方へ')}
<p class="lp-bignum" style="font-size:clamp(64px,20vw,110px)" aria-hidden="true">約4.2<em>倍</em></p>
<h1 class="lp-h1">土地の固定資産税が<br>上がるのは、どんな家か</h1>
${statBand([{ n: R.length, unit: '件', label: '成約実績' }, { n: old.length, unit: '件', label: '1985年以前の家の成約' }, { n: totalDistricts(D), unit: '地区', label: '相場データ' }])}
<p class="lp-lead">空き家になった瞬間に上がるわけではありません。特定空家等・管理不全空家等として勧告を受けると、住宅用地の特例が外れ、土地の固定資産税が最大で約4.2倍、都市計画税が最大で約2.1倍になる場合があります（200㎡以下の部分）。上がる条件と時期、上がる前にできることを整理します。ご自宅の管理の状態は、5つの質問で振り返れます。</p>
${lpFig('/assets/img/akiya-overgrown.webp', '草木に覆われた空き家', true)}
${ctaBlock('fv', 'まず30秒で、空き家の状態を振り返ってみてください。', [ctaLink('checker', 'fv', { primary: true })])}
${next('土地の税額が上がる仕組みを見る', 'how')}`)}

${sec('how', '', `${kicker('仕組み')}
<h2 class="lp-h2">税金が上がるのは、<br>「勧告」を受けた後から</h2>
<div class="lp-facts">
  <div><h3 class="lp-facts-h">管理不全空家等の場合</h3>
  <ol class="lp-steps lp-steps-flow">
    <li><b>指導</b></li>
    <li class="is-hot"><b>勧告</b><span>住宅用地特例が外れる＝ここで税が上がる</span></li>
  </ol></div>
  <div><h3 class="lp-facts-h">特定空家等の場合</h3>
  <ol class="lp-steps lp-steps-flow">
    <li><b>助言・指導</b></li>
    <li class="is-hot"><b>勧告</b><span>住宅用地特例が外れる＝ここで税が上がる</span></li>
    <li><b>命令 → 行政代執行</b></li>
  </ol></div>
</div>
<p class="lp-note">※ 特定空家等・管理不全空家等と判断されただけでは、税額は変わりません。勧告を受けた後の1月1日時点の状況で、その年度の固定資産税から特例が外れます。</p>
<div class="lp-taxbar" role="img" aria-label="勧告で住宅用地の特例が外れた場合、200平方メートル以下の土地部分の固定資産税は最大で約4.2倍、都市計画税は最大で約2.1倍になる場合があります">
<p class="lp-taxbar-h">勧告で特例が外れると、土地の税は最大で<small>200㎡以下の部分・土地部分のみ。建物の税は変わりません</small></p>
<div class="lp-taxbar-g"><p class="lp-taxbar-t">土地の固定資産税</p>
<p class="lp-taxbar-row"><span class="lp-taxbar-l">特例あり</span><span class="lp-taxbar-track"><span class="lp-taxbar-fill" style="width:24%"></span></span><span class="lp-taxbar-v">1.0倍</span></p>
<p class="lp-taxbar-row is-hot"><span class="lp-taxbar-l">勧告の後</span><span class="lp-taxbar-track"><span class="lp-taxbar-fill" style="width:100%"></span></span><span class="lp-taxbar-v">最大約4.2倍</span></p></div>
<div class="lp-taxbar-g"><p class="lp-taxbar-t">土地の都市計画税</p>
<p class="lp-taxbar-row"><span class="lp-taxbar-l">特例あり</span><span class="lp-taxbar-track"><span class="lp-taxbar-fill" style="width:24%"></span></span><span class="lp-taxbar-v">1.0倍</span></p>
<p class="lp-taxbar-row is-hot"><span class="lp-taxbar-l">勧告の後</span><span class="lp-taxbar-track"><span class="lp-taxbar-fill" style="width:50%"></span></span><span class="lp-taxbar-v">最大約2.1倍</span></p></div>
</div>
<div class="lp-facts">
  <div><h3 class="lp-facts-h">なぜ「6分の1」が外れると大きく上がるのか</h3><p>家が建っている土地は「住宅用地の特例」で、固定資産税の課税標準が200㎡以下の部分は6分の1、200㎡を超える部分は3分の1に軽減されています。勧告でこの特例が外れると、課税標準は評価額の70%を上限に計算されるため、200㎡以下の部分では土地の固定資産税が最大で約4.2倍、都市計画税が最大で約2.1倍になります（負担調整により、上がり方が段階的になる場合があります）。</p></div>
  <div><h3 class="lp-facts-h">上がるのは土地の分だけ</h3><p>建物の固定資産税は変わりません。家全体の納税額は、土地と建物の割合によって変わり、土地だけの倍率より小さくなります。</p></div>
  <div><h3 class="lp-facts-h">2023年の法改正で対象が広がった</h3><p>2023年12月13日施行の改正空家法で「管理不全空家等」が新設され、放置すれば特定空家等になるおそれがある段階でも、勧告を受けると特例が外れるようになりました。</p></div>
  <div><h3 class="lp-facts-h">解体すれば安くなる、とは限らない</h3><p>家を取り壊すと建物分の税はなくなりますが、土地は住宅用地特例の対象外になり、土地の税額は上がります。解体の前に、市区町村で土地の税額の見込みを確認してください。</p></div>
</div>
<p class="lp-note">参考：<a href="https://www.mlit.go.jp/jutakukentiku/house/jutakukentiku_house_tk3_000138.html" target="_blank" rel="noopener">国土交通省「空家等対策の推進に関する特別措置法」関連情報</a>／詳しい解説は<a href="/blog/zeikin-6bai/">コラムでも整理しています</a>。個別の税額は市区町村の資産税担当課へ、相続税・譲渡所得税や特例が使えるかどうかは税理士へご確認ください。当社は税金の個別判断は行いません。</p>
${next('ご自宅はどうか、チェックしてみる', 'check')}`)}

${sec('check', 'lp-sec-warm', `${kicker('体験する')}
<h2 class="lp-h2">5つの質問で、<br>空き家の管理の状態を振り返る</h2>
<p class="lp-body">建物の傷み・草木・郵便物・近所からの声・空き家になってからの期間。5つに答えると、管理で気をつけたい点の目安が出ます。市区町村の判断とは関係なく、特定空家等・管理不全空家等に当たるかどうかを判定するものではありません。名前や連絡先の入力はありません。結果の画面から、そのまま相場の確認や相談にも進めます。</p>
${ctaBlock('check', '', [ctaLink('checker', 'middle', { primary: true, label: '30秒で、空き家の状態を振り返る' }), ctaLink('line', 'check', { label: 'LINEで相談する', sub: 'チェックの結果を見てからで大丈夫です' })])}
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
${next('古い家・条件のある家でも、成約した例があります', 'ev')}`)}

${sec('ev', 'lp-sec-warm', `${kicker('証拠')}
<h2 class="lp-h2">${esc(evTitle)}</h2>
<div class="lp-cases">${ev.map((r) => caseCard(r)).join('\n')}</div>
${RESULTS_NOTE}
<p class="lp-more"><a href="/results/">すべての成約実績を見る →</a></p>
${next('売るといくらかを知ってから、決める', 'end')}`)}

${sec('end', 'lp-sec-navy', `<h2 class="lp-h2">売るといくらかを知ってから、<br>どうするか決めてください</h2>
${ctaBlock('end', '', [ctaLink('assess', 'end', { primary: true }), ctaLink('phone', 'end')])}
<p class="lp-links">あわせて見る：<a href="/tools/tax-check/">管理で気をつけたい点の目安（5問チェック）</a>／<a href="/akiya/">空き家売却の総合ページ</a>／<a href="/results/">成約実績</a></p>`)}
`;
  return page({ lp: 'zeikin', crumb: '固定資産税が上がる条件の相談',
    title: '空き家の固定資産税が上がる条件｜勧告で住宅用地特例が外れると土地は最大約4.2倍 AGEnt-YeLL',
    desc: '空き家の固定資産税は、特定空家等・管理不全空家等として勧告を受けると住宅用地の特例が外れ、土地部分が最大で約4.2倍になる場合があります。上がる条件を一般的な仕組みとして整理し、5問で管理の状態を振り返れます。個別の税額は市区町村、相続税・譲渡所得税や特例は税理士へご確認ください。',
    main });
}

// =====================================================================
// LP8 売却時の税金  /lp/baikyaku-zeikin/（2026-12-12 新規・診断shindan4の着地）
// 一般的な制度説明のみ。個別の税額計算・特例の適用可否判断はしない（税理士・税務署へ誘導）
// =====================================================================
function lpBaikyakuZeikin(D) {
  const R = D.results;
  const main = `
${sec('fv', 'lp-fv lp-hero lp-hero-data', `${kicker('家を売ったら、税金はどうなる？')}
<h1 class="lp-h1">売ったときの税金は、<br><em>利益が出た分</em>にかかります</h1>
${statBand([{ n: R.length, unit: '件', label: '成約実績' }, { n: totalDistricts(D), unit: '地区', label: '相場データ' }])}
<p class="lp-lead">売却価格そのものに税金がかかるわけではありません。買ったときの費用などを差し引いて、利益（譲渡所得）が出た場合に、その分へ課税される仕組みです。ここでは一般的な仕組みと、よく使われる特例の概要だけを整理します。ご自身の場合にいくらかかるかは、税理士や税務署でご確認ください。</p>
${ctaBlock('fv', 'まず、仕組みを3分で。', [ctaLink('line', 'fv', { primary: true, label: 'LINEで相談する', sub: '売るかどうか未定でもOK' })])}
${next('当てはまるか、チェックしてみる', 'check')}`)}

${lpCheckSec({ items: ['自分が住んでいた家を売る', '相続した空き家を売る', '相続税を払った', '買ったときの金額が分からない', '持っていた期間が5年以下'], ok: '特例が使えるかの判断は税理士が行います。まずは価格の目安から整理できます。', nextText: '税金が決まる3つの要素', nextId: 'how' })}

${sec('how', '', `${kicker('仕組み')}
<h2 class="lp-h2">税金は、<br>3つの要素で決まります</h2>
<div class="lp-facts">
  <div><h3 class="lp-facts-h">① 利益（譲渡所得）の大きさ</h3><p>譲渡所得は「売却価格 −（取得費＋譲渡費用）」で計算します。取得費は買ったときの代金や諸費用、譲渡費用は仲介手数料など売るためにかかった費用です。利益が出なければ、譲渡所得税はかかりません。</p></div>
  <div><h3 class="lp-facts-h">② 取得費が分かるかどうか</h3><p>取得費が分からない場合や、実際の取得費が売却価格の5％に満たない場合は、売却価格の5％を取得費として計算できます（概算取得費）。実際の取得費が売却価格の5％を超える場合は、実際の取得費で計算します。</p></div>
  <div><h3 class="lp-facts-h">③ 持っていた期間</h3><p>所有期間が5年を超えるかどうかで税率が変わります（下の表）。相続した家は、亡くなった方が取得した時期を引き継いで数えるのが原則です。</p></div>
</div>
<table class="lp-mini">
  <thead><tr><th scope="col">所有期間</th><th scope="col">所得税</th><th scope="col">住民税</th></tr></thead>
  <tbody>
    <tr><td>5年超（長期）</td><td>15％</td><td>5％</td></tr>
    <tr><td>5年以下（短期）</td><td>30％</td><td>9％</td></tr>
  </tbody>
</table>
<p class="lp-note">所得税には復興特別所得税などが上乗せされます（2026年までの売却は所得税額の2.1％、2027年以降の売却は復興特別所得税1.1％と防衛特別所得税1％）。所有期間は、売った年の1月1日時点で判定します。参考：<a href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/joto/3208.htm" target="_blank" rel="noopener">国税庁タックスアンサーNo.3208</a>／<a href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/joto/3270.htm" target="_blank" rel="noopener">No.3270（相続で取得した土地・建物の取得費）</a></p>
${next('税金が軽くなる特例の概要', 'tokurei')}`)}

${sec('tokurei', 'lp-sec-warm', `${kicker('特例の概要')}
<h2 class="lp-h2">条件を満たすと、<br>税金が軽くなる制度があります</h2>
<div class="lp-facts">
  <div><h3 class="lp-facts-h">住んでいた家を売る場合（3,000万円特別控除）</h3><p>自分が住んでいた家を売る場合、所有期間にかかわらず譲渡所得から最大3,000万円を差し引ける制度があります。住まなくなってから売るまでの期間など、要件があります。</p></div>
  <div><h3 class="lp-facts-h">相続した空き家を売る場合（空き家特例）</h3><p>相続した空き家についても、一定の要件を満たすと譲渡所得から最大3,000万円を差し引ける制度があります。売却の期限は、相続の開始があった日から3年を経過する日の属する年の12月31日までとされ、現行法では制度自体も2027年12月31日までの売却が対象です（2026年12月18日の与党税制改正大綱では、2028年1月1日以後の売却について適用期限を4年延長する方針が示されています。法改正の成立前です）。建物の建築時期や売却価格の上限などの要件もあります。</p></div>
  <div><h3 class="lp-facts-h">相続税を払った場合（取得費加算）</h3><p>相続税が課税された財産を一定期間内に売る場合、払った相続税の一部を取得費に加算できる制度があります。空き家特例とは併用できないなど、選び方で結果が変わります。</p></div>
</div>
<p class="lp-note">いずれも要件の確認が必要です。当社では「使えるかどうか」の判断や税額の計算は行いません。参考：<a href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/joto/3306.htm" target="_blank" rel="noopener">国税庁タックスアンサーNo.3306（空き家特例）</a>。詳しい解説コラムも順次公開しています。</p>
${next('売ったあとの手続き', 'after')}`)}

${sec('after', '', `${kicker('手続き')}
<h2 class="lp-h2">売った翌年に、<br>確定申告をします</h2>
<p class="lp-body">不動産を売って利益が出た場合、原則として売った翌年の2月16日から3月15日までの間に確定申告をします。特例を使う場合も、申告が前提になるものがあります。申告に必要な書類（売買契約書など）は、売却のときから保管しておくと安心です。</p>
<p class="lp-body">税金のことは、売る前に税理士へ相談しておくと、売り方や時期の判断材料になります。当社から税理士をご紹介することもできます。まずは「いくらで売れそうか」が分かると、相談も具体的になります。</p>
<h3 class="lp-h3">資産価値の目安：地区の取引相場</h3>
${districtWidget(D, { city: 'kawanishi', staticRows: 6 })}
${next('相談の入口', 'end')}`)}

${sec('end', 'lp-sec-navy', `<h2 class="lp-h2">税金の不安は、<br>数字が見えると小さくなります</h2>
${ctaBlock('end', '', [ctaLink('assess', 'end', { primary: true }), ctaLink('line', 'end'), ctaLink('phone', 'end')])}
<p class="lp-note">税金の判断・計算は当社では行いません。まずは相場の確認からどうぞ。相談だけでも大歓迎です。</p>
<p class="lp-links">あわせて見る：<a href="/akiya/">相続した実家の売却</a>／<a href="/lp/zeikin/">固定資産税と持ち続けるコスト</a>／<a href="/results/">成約実績</a></p>
<p class="lp-note">このページは一般的な制度の概要です。個別の税額や特例の適用可否は、税理士・税務署にご確認ください。</p>`)}
`;
  return page({ lp: 'baikyaku-zeikin', crumb: '売却時の税金の仕組み',
    title: '家を売ったときの税金の仕組みと特例の概要｜AGEnt-YeLL',
    desc: '不動産売却の税金は、売却価格ではなく利益（譲渡所得）にかかります。取得費・所有期間・税率、3,000万円特別控除や相続した空き家の特例の概要、確定申告の時期を一般的な制度として整理しました。個別の判断は税理士・税務署へ。相談・査定は無料です。',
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
  // 2026-12-26 担当I2: 条件別横棒+診断連動結果パネル+FV CTA初回表示内（lp/urenai/index.htmlと同期）
  const urStyle = `<style id="urenai-i2">
/* 2026-12-26 担当I2: 条件別横棒+診断連動CTA+FV CTA初回表示内（build-lp.js lpUrenaiと同期） */
/* 本番lp.css旧版ではFV文字が写真の下に隠れるため、このページで重なり順を固定 */
body[data-lp="urenai"] .lp-hero-photo .lp-in{position:static}
body[data-lp="urenai"] .lp-hero-photo .lp-in>*{position:relative;z-index:2}
body[data-lp="urenai"] .lp-hero-photo .lp-in>.lp-fig-hero{position:absolute;inset:0;z-index:0;margin:0}
body[data-lp="urenai"] .lp-fv{padding:30px 0 30px}
body[data-lp="urenai"] .lp-fv .lp-h1{margin-bottom:14px}
body[data-lp="urenai"] .lp-stats{margin:14px 0 12px}
body[data-lp="urenai"] .lp-stat-l{font-size:12.5px}
body[data-lp="urenai"] .lp-lead{line-height:1.75;margin-bottom:16px}
body[data-lp="urenai"] .lp-cta-fv{margin:0 0 16px}
body[data-lp="urenai"] .lp-offer{margin-top:0}
body[data-lp="urenai"] .lp-next{margin-top:22px}
/* 診断チェック */
body[data-lp="urenai"] .lp2-check{min-height:56px;font-size:16.5px}
body[data-lp="urenai"] .lp2-guide video{width:64px;height:64px;object-fit:contain;flex:none}
.ur-result{display:none;margin-top:16px;background:#fff;border:2px solid #1C3B8C;border-radius:14px;padding:16px 18px;line-height:1.7}
.ur-result.is-on{display:block}
.ur-result-h{margin:0 0 6px;font-weight:800;color:#0F2660;font-size:17px}
.ur-result-h b{color:#C93366;font-size:24px;font-variant-numeric:tabular-nums}
.ur-result p{margin:0}
.ur-result ul{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:6px}
.ur-result li{display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-weight:700;color:#0F2660}
.ur-result li a{font-size:14px;white-space:nowrap}
.ur-result li span b{color:#C93366;font-size:19px;font-variant-numeric:tabular-nums}
/* 条件別 横棒グラフ（軸0起点・長さは件数に比例・最大12件=100%） */
.ur-bars{list-style:none;margin:4px 0 0;padding:0;display:grid;gap:2px}
.ur-bar{display:grid;grid-template-columns:8.2em 1fr 3.4em;align-items:center;gap:10px;min-height:46px;padding:3px 2px;border-radius:8px;text-decoration:none}
a.ur-bar:hover,a.ur-bar:focus-visible{background:#fff}
.ur-bar-l{font-size:14.5px;font-weight:700;color:#0F2660;line-height:1.35}
.ur-bar-track{display:block;height:20px;background:#E7EBF5;border-radius:999px;overflow:hidden}
.ur-bar-fill{display:block;height:100%;width:var(--w);background:#1C3B8C;border-radius:999px}
.ur-bars.pre .ur-bar-fill{width:0}
.ur-bars.pre.is-in .ur-bar-fill{width:var(--w);transition:width .9s cubic-bezier(.2,.7,.2,1)}
.ur-bar-n{font-size:15px;font-weight:700;color:#0F2660;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.ur-bar-n b{font-size:22px;color:#C93366;margin-right:1px}
body[data-lp="urenai"] a:focus-visible,body[data-lp="urenai"] .lp2-check-in:focus-visible+.lp2-box{outline:3px solid #0F2660;outline-offset:2px;box-shadow:0 0 0 6px #FFD94D}
@media (max-width:430px){
 body[data-lp="urenai"] .lp-fv{padding:24px 0 26px}
 body[data-lp="urenai"] .lp-fv .lp-h1{font-size:33px;line-height:1.38}
 .ur-bar{grid-template-columns:7.4em 1fr 3.2em;gap:8px}
 .ur-bar-l{font-size:13.5px}
}
@media (prefers-reduced-motion:reduce){
 .ur-bars.pre .ur-bar-fill{width:var(--w)}
 .ur-bars.pre.is-in .ur-bar-fill{transition:none}
}
</style>`;
  const urScript = `<script>
(function(){
 var boxes=[].slice.call(document.querySelectorAll('.lp2-check-in[data-name]'));
 var panel=document.getElementById('ur-result');
 function render(){
  var sel=boxes.filter(function(b){return b.checked;});
  if(!sel.length){panel.className='ur-result';panel.innerHTML='';return;}
  var items=sel.map(function(b){
   return '<li><span>'+b.dataset.name+' <b>'+b.dataset.n+'</b>件</span><a href="'+b.dataset.href+'">成約例を見る</a></li>';
  }).join('');
  panel.innerHTML='<p class="ur-result-h">当てはまる条件 <b>'+sel.length+'</b>つ。当社で成約した例があります</p>'
   +'<ul>'+items+'</ul>'
   +'<p style="margin-top:10px">件数は成約実績17件の内訳で、1件に複数の条件が重なる場合はそれぞれに数えています。下のLINEで、そのまま相談できます。</p>';
  panel.className='ur-result is-on';
 }
 boxes.forEach(function(b){b.addEventListener('change',render);});
 var bars=document.querySelector('.ur-bars');
 var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(bars&&!reduce&&'IntersectionObserver' in window){
  bars.classList.add('pre');
  new IntersectionObserver(function(es,io){es.forEach(function(e){
   if(e.isIntersecting){bars.classList.add('is-in');io.disconnect();}
  });},{threshold:.25}).observe(bars);
 }
 var v=document.querySelector('.lp2-guide video');
 if(v&&!reduce&&'IntersectionObserver' in window){
  new IntersectionObserver(function(es){es.forEach(function(e){
   if(e.isIntersecting){v.play().catch(function(){});}else{v.pause();}
  });},{threshold:.3}).observe(v);
 }
})();
</script>`;
  const checkSec = sec('check', 'lp-sec-warm', `<div class="lp2-guide"><video aria-hidden="true" tabindex="-1" src="/taiken/eeru-loop-180.mp4" poster="/taiken/eeru-loop-poster-180.webp" width="64" height="64" muted loop playsinline preload="metadata"></video><p>まず、当てはまるか見てみよう。</p></div>
<h2 class="lp-h2">当てはまる？チェック</h2>
<ul class="lp2-checks">${types.map((t) => { const n = R.filter((r) => tagsOf(r).some((x) => t[1].includes(x.id))).length; const anchor = t[1].find((id) => groups.some((g) => g.id === id)); return `<li><label class="lp2-check"><input type="checkbox" class="lp2-check-in" data-name="${esc(t[0])}" data-n="${n}" data-href="${anchor ? '#tag-' + anchor : '#ev'}"><span class="lp2-box" aria-hidden="true"></span><span>${esc(t[0])}</span></label></li>`; }).join('')}</ul>
<p class="lp2-check-hint">当てはまるものにチェックしてみてください。</p>
<div class="ur-result" id="ur-result" aria-live="polite"></div>
<p class="lp2-ok"><b>1つでも当てはまれば、そのままで相談OKです。</b>断られた理由の診断だけでも大丈夫です。</p>
${ctaBlock('check', '', [ctaLink('line', 'check', { primary: true })])}
${next('なぜ「売れない」と言われるのか', 'why')}`);
  const barMax = Math.max(...tc.map((t) => t.count), 1);
  const barsHtml = `<ul class="ur-bars" aria-label="条件別の成約件数（成約実績${R.length}件の内訳・重複あり）">
${tc.slice().sort((a, b) => b.count - a.count).map((t) => { const inner = `<span class="ur-bar-l">${esc(t.label)}</span><span class="ur-bar-track" aria-hidden="true"><span class="ur-bar-fill" style="--w:${(t.count / barMax * 100).toFixed(1)}%"></span></span><span class="ur-bar-n"><b>${t.count}</b>件</span>`; return groups.some((g) => g.id === t.id) ? `<li><a class="ur-bar" href="#tag-${t.id}" aria-label="${esc(t.label)} 当社の成約${t.count}件、成約例を見る">${inner}</a></li>` : `<li><span class="ur-bar" aria-label="${esc(t.label)} 当社の成約${t.count}件">${inner}</span></li>`; }).join('\n')}
</ul>`;
  const main = `
${sec('fv', 'lp-fv lp-fv-urenai lp-hero lp-hero-photo', `${kicker('他社で断られた方・長く売れていない方へ')}
<h1 class="lp-h1"><em>“売れません”</em>と<br>言われた家こそ、<br>見せてください</h1>
${statBand([{ n: R.length, unit: '件', label: '成約実績' }, { n: wake, unit: '件', label: '訳あり条件の成約' }, { n: tc.length, unit: '種類', label: '条件の内訳' }])}
<p class="lp-lead">最後にたどり着く相談先でありたい。当社の成約実績<b>${R.length}件</b>のうち<b>${wake}件</b>は、再建築不可・私道負担・相続した空き家など、売りにくい条件を抱えた家と土地でした（条件別の内訳は下の「証拠」で全件分を紹介しています）。</p>
${lpFig('/assets/img/area-residential-street-1080.webp', '住宅が並ぶ街並み', true)}
${ctaBlock('fv', '', [ctaLink('phone', 'fv', { primary: true, label: '断られた家のことを電話で相談する' })])}
${lpOffer('urenai')}
${next('当てはまるか、チェックしてみる', 'check')}`)}

${checkSec}

${sec('why', '', `${kicker('売れない理由の類型')}
<h2 class="lp-h2">売れない家には、理由がある。<br>理由が分かれば、買い手の探し方が変わる</h2>
<div class="lp-types">
${types.map((t) => { const n = R.filter((r) => tagsOf(r).some((x) => t[1].includes(x.id))).length; const anchor = t[1].find((id) => groups.some((g) => g.id === id)); return `<div class="lp-type"><p class="lp-type-h">${esc(t[0])}</p><p>${esc(t[2])}</p>${n && anchor ? `<a href="#tag-${anchor}">当社の成約例を見る（${n}件）</a>` : ''}</div>`; }).join('\n')}
</div>
${marketPick.length ? `<p class="lp-body">当社だけの話ではありません。国の取引データにも、接道が難しい土地や小さな土地の取引が記録されています（例：${marketPick.slice(0, 3).map((x) => `${esc(x.city)}${esc(x.district)} ${num(x.area)}㎡ ${esc(man(x.priceMan))}`).join('／')}）。<small>${CASES_SOURCE}</small></p>` : ''}
${next('実際に成約した、訳あり条件の家', 'ev')}`)}

${sec('ev', 'lp-sec-warm', `${kicker('証拠')}
<h2 class="lp-h2">訳あり条件の、成約実績</h2>
${barsHtml}
<p class="lp-note">※ 件数は成約実績${R.length}件の「個別の事情」の記録と建築年（1985年以前を築古）から集計しています。1件に複数の条件が重なる場合はそれぞれに数えています。</p>
${groupHtml}
${RESULTS_NOTE}
<p class="lp-more"><a href="/results/">すべての成約実績を見る →</a></p>
${next('売れた理由', 'reason')}`)}

${sec('reason', '', `${kicker('売れた理由')}
${reasonSec}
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
<p class="lp-links">あわせて見る：<a href="/lp/norikae/">既に他社で販売中の方はこちら（売れない原因の診断）</a>／<a href="/results/">成約実績</a>／<a href="/voice/">お客様の声</a>／<a href="/form/" data-lp-cta="links" data-kind="assess">無料AI査定</a></p>`)}
${urStyle}
${urScript}
`;
  return page({ lp: 'urenai', crumb: '売れない家・断られた家の相談',
    title: '売れない家・他社で断られた家の売却相談｜再建築不可・無道路地・狭小地の成約実績 AGEnt-YeLL',
    desc: '他社で「売れません」と言われた家、長く売れていない家の売却相談。再建築不可・無道路地・市街化調整区域・私道負担・狭小地など、条件別の成約実績と件数を掲載しています。売れない理由の診断だけでも、無料でご相談いただけます。まずはお気軽にどうぞ。',
    main });
}

// =====================================================================
// LP1 相続した実家 /lp/sozoku/（改修雛形 v2 2026-12-12 Taki承認）
// 明るいFV＋5セクション・可視2,000字以下。白ヘッダー帯なし（ロゴ・電話はFV隅）。
// エールくんが各セクション冒頭で1行案内。決め台詞は締めのCTA内1回のみ（ctaBlock('end')）。
// 数値・事例・声は実データのみ。法務表現は従来の法務修正済み文面を流用し、
// 条件詳細・出典はコラムと脚注1行へ逃がす。
// =====================================================================
const eeruGuide = (text) => `<div class="lp2-guide"><p>${esc(text)}</p></div>`;

function lpSozoku(D) {
const R = D.results;
// 事例1件：記録に「相続」と明記されたものを優先。無ければ条件のある家の成約を、
// 相続事例とは呼ばずにそのまま出す（捏造しない）
const sozokuCase = R.find((r) => tagsOf(r).some((t) => t.id === 'sozoku'));
const ev = sozokuCase
|| R.find((r) => isWakeari(r) && Number(r.builtYear) > 0 && Number(r.builtYear) <= 1985)
|| R.find((r) => isWakeari(r))
|| R[0];
const evLabel = sozokuCase
? '相続と記録された成約です。'
: '条件のある家の成約です（相続物件かは未記録）。';
// 声1件：/voice/ 掲載原文から文単位で1文だけ切り取る
const voice = LP_VOICES[1];
const voiceOne = voice.text.split('。')[0] + '。';
const checks = [
'名義が親のまま（相続登記がまだ）',
'家財や仏壇が残っている',
'兄弟で意見がまとまらない',
'遠方で、なかなか通えない',
'雨漏り・再建築不可など、条件がある',
];
const compare = [
['価格', '相場に近い価格を目指せる場合がある', '相場より低くなりやすい'],
['期間', '買主が見つかるまで数か月かかることも', '契約までが早い傾向'],
['家財', '片付けが必要なことが多い', 'そのまま渡せることが多い'],
['近所に知られるか', '売出情報が出る', '出さずに進められることが多い'],
['手数料', '成約時に仲介手数料（法定上限内）', '仲介手数料はかからない'],
];
const faq = [
['名義が親のままでも査定できますか？',
'できます。登記の前でも価格の目安と進め方を整理できます。契約までには登記が必要なため、司法書士をご紹介します。'],
['家財や仏壇が残っていても大丈夫ですか？',
'大丈夫です。そのままでご相談ください。片付ける前の方が無駄な費用をかけずに済むことが多いです。仏壇の扱いも一緒に考えます。ただし、相続放棄も考えている方は、片付けの前に上の「放棄も考えている方は」をご覧ください。'],
['相談したら、売らなきゃいけないですか？',
'いいえ。相談・AI査定は無料で、売却の義務はありません。価格と選択肢を整理したうえで、売らないという結論でも構いません。'],
];
const main = `
${sec('fv', 'lp-fv lp2-fv', `<div class="lp2-fv-top">
<a href="/" class="lp2-logo" aria-label="AGEnt-YeLL トップへ"><picture><source srcset="/assets/img/logo.webp?v=20261226" type="image/webp"><img src="/assets/img/logo-400.png" alt="AGEnt-YeLL エージェントエール" width="400" height="115"></picture></a>
<a class="lp2-tel" href="tel:${TEL}" data-lp-cta="header" data-kind="phone">電話で相談 <b>${TEL_DISP}</b><small>10:00〜19:00／日曜・祝日休み</small></a>
</div>
<div class="lp2-fv-main">
<div class="lp2-fv-text">
${kicker('親の家を相続した方へ')}
<h1 class="lp-h1">相続した実家、<br><em>そのまま</em>で相談できます</h1>
<p class="lp-lead">売るかどうかは、価格と期限を知ってから決めてください。</p>
<p class="lp2-stat">成約実績 <b><span data-countup="${R.length}">${num(R.length, 0)}</span><small>件</small></b></p>
</div>
<img class="lp2-eeru" src="/assets/img/ailekun.webp" alt="エールくん" width="264" height="264" fetchpriority="high">
</div>
${lpSateiSwitch(true)}`)}

${sec('check', 'lp2-sec', `${eeruGuide('まず、当てはまるか見てみよう。')}
<h2 class="lp-h2">当てはまる？チェック</h2>
<ul class="lp2-checks">${checks.map((c) => `<li><label class="lp2-check"><input type="checkbox" class="lp2-check-in"><span class="lp2-box" aria-hidden="true"></span><span>${esc(c)}</span></label></li>`).join('')}</ul>
<p class="lp2-check-hint">当てはまるものにチェックしてみてください。</p>
<p class="lp2-ok"><b>1つでも当てはまれば、そのままで相談OKです。</b>済ませてからでなくて大丈夫です。</p>
${ctaBlock('check', '', [ctaLink('line', 'check', { primary: true })])}`)}

${sec('limit', 'lp2-sec lp-sec-warm', `${eeruGuide('次は期限の話だよ。')}
<h2 class="lp-h2">相続の期限は3つ。</h2>
<ol class="lp2-tl">
<li><p class="lp2-tl-when"><b>3</b>か月以内</p><p class="lp2-tl-what"><b>相続放棄</b><span>相続の開始を知った時から。家庭裁判所へ申述します。</span></p></li>
<li><p class="lp2-tl-when"><b>10</b>か月以内</p><p class="lp2-tl-what"><b>相続税の申告・納付</b><span>相続の開始を知った日の翌日から。対象になる場合のみ。</span></p></li>
<li><p class="lp2-tl-when"><b>3</b>年以内</p><p class="lp2-tl-what"><b>相続登記／3,000万円控除</b><span>登記は相続を知った日から3年以内。控除は相続から3年を経過する日の属する年の12月31日までの売却が条件です。</span></p></li>
</ol>
<div style="background:#fff;border:1.5px solid #f6c3d8;border-radius:16px;padding:14px 18px;margin:16px 0;text-align:left"><h3 style="margin:0 0 8px;font-weight:800;color:#0F2660;font-size:inherit">放棄も考えている方は、片付けの前に</h3><p style="margin:0;line-height:1.9;font-size:15px">借金や維持費が心配で相続放棄も考えている方は、家財の処分・解体・亡くなった方の預金の使用の前に、家庭裁判所・弁護士・司法書士へご相談ください。放棄の申述は、自分が相続人になったことを知ったときから3か月以内が原則です。遺産の一部を処分すると相続を承認したものとみなされ、放棄が認められない場合があります（傷みを防ぐ応急処置など財産を守るための行為は例外とされますが、判断は個別です）。3か月で決めきれないときは、期間内に家庭裁判所へ期間の延長を申し立てる方法もあります。当社が放棄の可否を判定することはできませんが、相談先の整理から一緒にできます。売る・売らないの判断は、その後で大丈夫です。</p></div>
<p class="lp-note">※ 特例が使えるのは、現行法では2027年12月31日までの売却です（2026年12月18日の与党税制改正大綱では、2028年1月1日以後の売却について適用期限を4年延長する方針が示されています。法改正の成立前です）。2024年4月1日より前の相続の登記期限は、2027年3月31日か取得を知った日から3年のいずれか遅い日で、正当な理由なく怠ると法務局からの催告を経て10万円以下の過料の対象になる場合があります。条件の詳細は<a href="/blog/sozoku-tokurei/">3,000万円特別控除のコラム</a>へ。個別の税務判断は税理士にご確認ください（参考：<a href="https://www.nta.go.jp/taxes/shiraberu/taxanswer/joto/3306.htm" target="_blank" rel="noopener">国税庁 No.3306</a>／<a href="https://www.moj.go.jp/MINJI/minji05_00599.html" target="_blank" rel="noopener">法務省</a>）。</p>`)}

${sec('compare', 'lp2-sec', `${eeruGuide('売り方は2つ。比べてみよう。')}
<h2 class="lp-h2">仲介と買取、違いはここ</h2>
<div class="lp2-vs">
<div class="lp2-vs-head"><p class="lp2-vs-a">仲介<small>一般の買主を探す</small></p><p class="lp2-vs-b">買取<small>不動産会社が直接買う</small></p></div>
${compare.map((r) => `<div class="lp2-vs-row"><h3 class="lp2-vs-label">${esc(r[0])}</h3><div class="lp2-vs-cells"><p class="lp2-vs-cell is-a">${esc(r[1])}</p><p class="lp2-vs-cell is-b">${esc(r[2])}</p></div></div>`).join('')}
</div>
<p class="lp-note">※ 一般的な傾向で、物件・地域・時期によって変わります。両方の手残りを並べてから選んでください。詳しくはコラム<a href="/blog/kaitori-chukai-1/">空き家売却は買取vs仲介どっちが得？</a>へ。</p>`)}

${sec('trust', 'lp2-sec lp-sec-warm', `${eeruGuide('うちのことも、少しだけ。')}
<h2 class="lp-h2">声の数より、成約の事実で</h2>
<p class="lp-body">${esc(evLabel)}</p>
<div class="lp-cases">${caseCard(ev, { big: true})}</div>
<p class="lp-note">※ 成約実績は、売主様・買主様の同意を得たものだけを掲載しています。所在地は町名までです。<a href="/results/">すべての成約実績を見る →</a></p>
<div class="lp-rep"><img src="/assets/img/koji-rep.jpg" srcset="/assets/img/koji-rep-252.webp 252w, /assets/img/koji-rep-336.webp 336w, /assets/img/koji-rep.jpg 504w" sizes="(max-width: 640px) 132px, 240px" alt="代表・瀧幸治" width="504" height="672" loading="lazy" decoding="async">
<div><p class="lp-rep-name">代表　瀧幸治<span>宅地建物取引士（国家資格）／兵庫県知事免許（1）第300618号</span></p>
<p>知識はAI、成約数は大手、経験は老舗に敵いません。「分からない」を調べずに終わらせないのが、うちの約束です。</p></div></div>
<figure class="lp-voice lp2-voice"><div class="lp2-voice-who"><span class="lp2-avatar" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="17" r="8" fill="#F5B8D0"/><path d="M8 42c2-8 8-12 16-12s14 4 16 12" fill="#1C3B8C"/></svg></span><figcaption>${esc(voice.kind)}　${esc(voice.name)}</figcaption></div><blockquote>${esc(voiceOne)}</blockquote><p class="lp2-voice-link"><a href="/voice/">すべてのお客様の声を見る →</a></p></figure>
${lpVideoFig()}`)}

${sec('faq', 'lp2-sec lp2-end', `${eeruGuide('最後に、よくある不安だよ。')}
<h2 class="lp-h2">気になること、3つ</h2>
<div class="lp-faq">${faq.map((f) => `<details open><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</div>
${ctaBlock('end', '相談だけでも大歓迎です。', [ctaLink('line', 'end', { primary: true}), ctaLink('assess', 'end')], callbackForm('end'))}`)}
`;
return page({ lp: 'sozoku', variant: 'v2', crumb: '相続した実家の売却相談',
title: '相続した実家を売るなら｜3,000万円特例の期限と仲介・買取の比較 AGEnt-YeLL',
desc: '相続した実家の売却相談。名義が親のまま・家財や仏壇が残っていても、そのままで相談できます。相続後の期限（放棄・相続税・登記と3,000万円控除）、仲介と買取の比較、成約事例をまとめました。相談・AI査定は無料で、売却の義務はありません。',
main});
}

// =====================================================================
// LP6 地区相場→AI査定  /lp/satei/
// =====================================================================
function lpSatei(D) {
  const st = D.stats;
  // 表記は関西全域の現状（183市区町村・6,361地区）に合わせる（2026-12-25修正。旧11市町・2,144地区は陳腐化）
  const kansai = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/kansai-district-stats.json'), 'utf8'));
  const cityKeys = Object.keys(kansai.cities);
  const totalDist = cityKeys.reduce((n, k) => n + kansai.cities[k].districts.length, 0);
  const slugOfCity = {};
  (D.areas || []).forEach((a) => { slugOfCity[a.city] = a.slug; });
  // 成約実績のうち、所在地の町名が地区データに見つかるもの（「二」「三」などの丁目表記を外して照合）
  const matched = [];
  D.results.forEach((r) => {
    const s = slugOfCity[r.city];
    if (!s || !st.cities[s] || !r.town || !landOf(r)) return;
    const name = String(r.town).replace(/[0-9０-９一二三四五六七八九十]+丁目$/, '').replace(/[一二三四五六七八九十]+$/, '');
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
<div class="lp-ledger-wrap"><table class="lp-ledger"><thead><tr><th scope="col">所在地</th><th scope="col">AI査定額</th><th scope="col">成約価格</th><th scope="col">差</th></tr></thead><tbody>
${near.map((x) => `<tr><td>${esc(placeOf(x.r))}</td><td class="num">${man(x.r.aiPriceMan)}</td><td class="num">${man(x.r.priceMan)}</td><td class="num">${x.pct > 0 ? '+' : ''}${x.pct.toFixed(1)}%</td></tr>`).join('')}
</tbody></table></div>`
    : '';
  const main = `
${sec('fv', 'lp-fv lp-fv-satei lp-hero lp-hero-data', `${kicker(`${cityKeys.length}市区町村・${totalDist.toLocaleString('ja-JP')}地区の取引データ`)}
<h1 class="lp-h1">あなたの地区の相場、<br><em>実取引データ</em>で出ます</h1>
<p class="lp-lead">売るかどうか決めていなくても大丈夫です。市と地区を選ぶだけで、その地区で実際に取引された価格の中央値と幅が分かります。</p>
${statBand([{ n: cityKeys.length, unit: '市区町村', label: '相場データの範囲' }, { n: totalDist, unit: '地区', label: '実取引データ' }, { n: diffs.length, unit: '件', label: 'AI査定と成約価格の記録' }])}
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
${next('相場と、実際の成約価格の関係', 'ev')}`)}

${ev.length ? sec('ev', '', `${kicker('証拠')}
<h2 class="lp-h2">地区の相場と、<br>当社の成約価格を並べると</h2>
<p class="lp-body">左は地区の中央値に土地面積を掛けた参考価格（当サイトの簡易計算と同じ方法）、右は実際の成約価格です。条件のある家は、相場から大きく離れることがあります。だから、査定には現地確認が欠かせません。</p>
<div class="lp-vs">
${ev.map((x) => `<div class="lp-vs-row">
  <h3 class="lp-vs-place">${esc(placeOf(x.r))}<span>${esc(x.r.type || '')}・土地${num(landOf(x.r))}㎡・${esc(ymText(x.r.date))}成約</span></h3>
  <div class="lp-vs-cols">
    <div><span>地区（${esc(x.d.name)}）の中央値×面積</span><b>約${manFromYen(x.d.median * landOf(x.r))}</b><small>中央値 ${yen(x.d.median)}円/㎡・取引${x.d.n}件</small></div>
    <div class="is-real"><span>実際の成約価格</span><b>${esc(x.r.priceText || man(x.r.priceMan))}</b><small>${esc((reasonOf(x.r) || {}).text || '')}</small></div>
  </div>
</div>`).join('\n')}
</div>
<p class="lp-note">地区相場：${esc(st.source)}（${esc(st.updated)}時点）を集計。成約実績は売主様・買主様の同意を得たものを掲載し、所在地は町名までとしています。</p>
${next('安心してお使いいただくために', 'safe')}`) : ''}

${sec('safe', 'lp-sec-warm', `${kicker('安心')}
<h2 class="lp-h2">査定だけのご相談も、<br>可能です</h2>
${lpFig('/assets/img/hero-residential-street.webp', '住宅街の街並み')}
<ul class="lp-checks">
  <li><b>費用はかかりません。</b>査定・相談は無料で、売却の義務もありません。</li>
  <li><b>ご連絡はご希望に合わせます。</b>方法・時間帯をお知らせください。</li>
  <li><b>個人情報の取り扱い</b>お預かりする情報の扱いは<a href="/privacy/">プライバシーポリシー</a>に定めています。</li>
</ul>
${next('AI査定へ', 'end')}`)}

${sec('end', 'lp-sec-navy', `<h2 class="lp-h2">地区の相場を確かめたら、<br>次はあなたの家の査定を</h2>
${ctaBlock('end', '', [ctaLink('assess', 'end', { primary: true, label: '無料でAI査定する（約60秒）' }), ctaLink('line', 'end')])}
<p class="lp-links">もっと地区を見る：${(D.areas || []).map((a) => `<a href="/area/${esc(a.slug)}/">${esc(a.city)}</a>`).join('／')}</p>`)}
`;
  return page({ lp: 'satei', crumb: '地区の相場から無料AI査定',
    title: `地区別の不動産相場から無料AI査定｜${cityKeys.length}市区町村・${totalDist.toLocaleString('ja-JP')}地区の実取引データ AGEnt-YeLL`,
    desc: `関西2府4県の${cityKeys.length}市区町村・${totalDist.toLocaleString('ja-JP')}地区について、国土交通省の実取引データから地区ごとの中央値・坪単価・価格の幅・取引件数を表示。相場を確認したら、そのまま無料AI査定へ進めます。名前や電話番号なしで、地区の相場だけの確認もできます。`,
    main });
}

// =====================================================================
// LP7 販売中なのに売れない家の原因診断  /lp/norikae/
//   他社と専任媒介で販売中だが売れない売主向け。切り口は他社批判ではなく
//   「制度とデータで自分で診断できる」。背骨は「3ヶ月」（査定マニュアルの
//   算出目安・専任媒介の有効期間・成約までの平均日数がすべて約3ヶ月）。
//   本丸はYESアンケート式の診断チェック（キリンのキャンペーン形式が原型）。
//   使う事実は research/lp-rescue-overpriced-brief-2026-12-06.md で
//   一次ソース裏取り済みのものだけ。表現不可リストの主張は入れない。
// =====================================================================
// YESアンケートの項目：[質問, 答えた後に見せる補足（制度の事実のみ）]
const NORIKAE_QUIZ = [
  ['すぐに売りたいのに、なかなか売れない',
   '売れない原因は、家の条件だけとは限りません。価格設定と売り方の側に原因があることも多いものです。このページの下の方で、順に答え合わせができます。'],
  ['販売を始めて3ヶ月以上たつのに、担当者からほとんど連絡がない',
   '専任媒介・専属専任媒介では、業務の処理状況を売主へ報告する頻度が法律で決まっています（専任は2週間に1回以上、専属専任は1週間に1回以上。宅地建物取引業法 第34条の2）。'],
  ['査定額がなぜその金額なのか、比べた取引事例などの根拠を示してもらえていない',
   '不動産会社が売買価格について意見を述べるときは、その根拠を明らかにしなければならないと法律で決まっています（宅地建物取引業法 第34条の2）。'],
  ['レインズの登録証明書を受け取っていない／自分の物件がどう登録されているか見たことがない',
   '専任媒介では、契約から7日以内（専属専任は5日以内）のレインズ登録と、登録証明書の交付が義務です。2025年1月からは、証明書の二次元コードで自分の物件のステータスを自分で確認できるようになりました。'],
  ['担当者から「値下げしましょう」と言われ始めた',
   '価格査定マニュアルの査定価格は「3ヶ月程度で買い手が付くこと」を目安に算出されるものです。最初の価格がその考え方で出されていたかは、地区の実取引相場と並べると答え合わせができます。'],
  ['道路が狭い・接道が弱いなど、物件に厳しい条件がある',
   '条件のある家は、買い手の探し方を変える必要があります。当社では、そうした条件の家も成約までお手伝いしてきました（下の成約実績をご覧ください）。'],
  ['空き家になっていて、早く手放したい',
   '空き家は、時間がたつほど傷みが進み、売り方の選択肢が減っていきます。仲介の見直しと買取、両方を並べて比べられます。'],
  ['固定資産税など、持ち続ける税金の負担が重い',
   '空き家の状態によっては、土地の固定資産税の軽減（住宅用地の特例）が外れて税額が上がる場合があります。仕組みは<a href="/lp/zeikin/">固定資産税のページ</a>で整理しています。'],
  ['住み替え先や施設への入居など、手放す時期が決まっている',
   '期限がある場合は、値下げを繰り返すのではなく、価格の見直しと買取の併用など、進め方自体を組み直す選択肢があります。'],
];
function quizHtml() {
  const items = NORIKAE_QUIZ.map((q, i) => `<div class="lp-quiz-item" data-quiz-item>
      <p class="lp-quiz-q"><span class="lp-quiz-no">${i + 1}</span>${esc(q[0])}</p>
      <div class="lp-quiz-btns" role="group" aria-label="質問${i + 1}への回答">
        <button type="button" class="lp-quiz-btn is-yes" data-quiz-a="yes">はい</button>
        <button type="button" class="lp-quiz-btn is-no" data-quiz-a="no">いいえ</button>
      </div>
      <p class="lp-quiz-note" hidden>${q[1]}</p>
    </div>`).join('\n    ');
  return `<div class="lp-quiz" data-lp-quiz>
    <p class="lp-quiz-intro">以下に当てはまる人はいますか？思い当たる項目に「はい」でお答えください。<span class="lp-quiz-count" data-quiz-count></span></p>
    <div class="lp-quiz-items">
    ${items}
    </div>
    <div class="lp-quiz-result" data-quiz-result>
      <p class="lp-quiz-msg" data-quiz-msg>1つでも「はい」があった方は、売れない原因が家そのものではなく、価格設定や売り方の側にある可能性があります。原因の診断は無料です。うちに相談してみたら？</p>
      ${ctaBlock('quiz', '', [ctaLink('line', 'quiz', { primary: true, label: 'LINEで売れない原因を診断する', sub: '今の担当者に知られずに相談できます' })])}
    </div>
  </div>`;
}
function lpNorikae(D) {
  const R = D.results;
  // 証拠：売出価格＝成約価格（値下げなし）の事例。APIが listPriceMan を返さない間は出さない
  const same = R.filter((r) => Number(r.listPriceMan) > 0 && Number(r.listPriceMan) === Number(r.priceMan));
  // 次善：AI査定額と成約価格の差（satei と同じ見せ方。誇大表示に使わない）
  const diffs = R.filter((r) => Number(r.aiPriceMan) > 0 && Number(r.priceMan) > 0)
    .map((r) => ({ r, pct: (Number(r.priceMan) - Number(r.aiPriceMan)) / Number(r.aiPriceMan) * 100 }));
  const near = diffs.slice().sort((a, b) => Math.abs(a.pct) - Math.abs(b.pct)).slice(0, 2);
  let evInner;
  if (same.length) {
    evInner = `<h2 class="lp-h2">値下げなしで成約した家もあります。<br>問題は価格の付け方だった</h2>
<p class="lp-body">下の事例は、売出価格のまま成約した当社の実績です。地区の相場に合った価格で出せば、値下げを繰り返さなくても買い手は付きます。</p>
<div class="lp-cases lp-cases-2">${same.slice(0, 2).map((r) => caseCard(r, { title: `売出価格 ${man(r.listPriceMan)} → 成約価格 ${man(r.priceMan)}` })).join('\n')}</div>`;
  } else if (diffs.length) {
    evInner = `<h2 class="lp-h2">査定額と成約価格には、<br>差が出るのが普通です</h2>
<p class="lp-body">当社の成約実績のうち、AI査定額と実際の成約価格の両方が記録されているのは<b>${diffs.length}件</b>です。差が小さかった例を2件挙げます（差が大きかった例もあります）。大切なのは、差が出たときに「なぜか」を説明できることです。</p>
<div class="lp-ledger-wrap"><table class="lp-ledger"><thead><tr><th scope="col">所在地</th><th scope="col">AI査定額</th><th scope="col">成約価格</th><th scope="col">差</th></tr></thead><tbody>
${near.map((x) => `<tr><td>${esc(placeOf(x.r))}</td><td class="num">${man(x.r.aiPriceMan)}</td><td class="num">${man(x.r.priceMan)}</td><td class="num">${x.pct > 0 ? '+' : ''}${x.pct.toFixed(1)}%</td></tr>`).join('')}
</tbody></table></div>`;
  } else {
    evInner = `<h2 class="lp-h2">条件のある家も、<br>成約までお手伝いしてきました</h2>
<div class="lp-cases lp-cases-2">${R.slice(0, 2).map((r) => caseCard(r)).join('\n')}</div>`;
  }
  const main = `
${sec('fv', 'lp-fv lp-hero lp-hero-photo', `${kicker('他社で販売中なのに売れない方へ')}
<h1 class="lp-h1">その査定額、<br><em>“3ヶ月で売れる価格”</em><br>でしたか？</h1>
${statBand([{ n: R.length, unit: '件', label: '成約実績' }, { n: totalDistricts(D), unit: '地区', label: '相場データ' }])}
<p class="lp-lead">不動産会社の査定価格は、本来「3ヶ月程度で買い手が付く価格」として算出されるものです。販売を始めて3ヶ月。売れない原因は、家ではなく<strong>価格と売り方</strong>にあるかもしれません。査定の根拠・レインズの登録状況・あなたの地区の実取引相場――3つの答え合わせで、原因が見えてきます。</p>
${lpFig('/assets/img/hero-residential-street.webp', '住宅が並ぶ街並み', true)}
${ctaBlock('fv', 'まず、原因の診断だけでも。', [ctaLink('line', 'fv', { primary: true, label: 'LINEで売れない原因を診断する', sub: '今の担当者に知られずに相談できます' })])}
${next('当てはまるものがないか、チェックしてみる', 'quiz')}`)}

${sec('quiz', 'lp-sec-warm', `${kicker('当てはまる人はいますか')}
<h2 class="lp-h2">売れない原因チェック<br>（全${NORIKAE_QUIZ.length}項目）</h2>
${quizHtml()}
<p class="lp-note">※ チェック項目は、宅地建物取引業法で決められた不動産会社の義務と、価格査定の仕組みをもとに作っています。回答はこのページの中だけで完結し、送信されることはありません。</p>
${next('なぜ「3ヶ月」が区切りなのか', 'three')}`)}

${sec('three', '', `${kicker('3ヶ月という区切り')}
<h2 class="lp-h2">「3ヶ月」は、制度と統計の<br>両方に出てくる区切りです</h2>
<div class="lp-facts">
  <div><h3 class="lp-facts-h">査定価格の設計目安は「3ヶ月」</h3><p>価格査定マニュアル（不動産流通推進センター）の査定価格は、「3ヶ月程度で買い手が付くこと」を目安に算出されます。根拠のある査定とは、本来そういう価格です。</p></div>
  <div><h3 class="lp-facts-h">専任媒介の有効期間も「3ヶ月」</h3><p>専任媒介契約の有効期間は3ヶ月以内と法律で決まっています（宅地建物取引業法 第34条の2）。更新は売主からの申出があった場合のみで、自動更新はありません。</p></div>
  <div><h3 class="lp-facts-h">成約までの平均も約3ヶ月</h3><p>近畿圏の中古戸建は、レインズ登録から成約まで平均91.7日（近畿圏不動産流通機構「市況レポート」特集・2020年実績）。首都圏の2025年統計でも平均100.9日と、成約までの平均は地域によらずおおむね3ヶ月です。3ヶ月は、見直しを考えるのに早すぎる区切りではありません。</p></div>
  <div><h3 class="lp-facts-h">売主には「確認する権利」があります</h3><p>2025年1月からは、レインズに登録された自分の物件のステータス（公開中／申込みあり／一時紹介停止中）を、登録証明書の二次元コードから自分で確認できるようになりました。国土交通省が2025年3月に実施した事業者向けアンケートでは、約7割の事業者がこの仕組みを売主へ説明していない場合があるという結果でした。</p></div>
</div>
${next('あなたの地区の相場で、答え合わせ', 'market')}`)}

${sec('market', 'lp-sec-warm', `${kicker('相場の答え合わせ')}
<h2 class="lp-h2">今の売出価格は、地区の相場と<br>比べてどの位置ですか</h2>
<p class="lp-body">あなたの地区で、実際に売れた家の価格帯です。今の売出価格がこの幅のどこにあるかを見ると、「価格の問題か、売り方の問題か」の切り分けができます。</p>
${districtWidget(D, { city: 'kawanishi', position: 'middle', staticRows: 6 })}
${next('価格が合えば、売れる事例', 'ev')}`)}

${sec('ev', '', `${kicker('証拠')}
${evInner}
${RESULTS_NOTE}
<p class="lp-more"><a href="/results/">すべての成約実績を見る →</a></p>
${next('今の契約は、どうなるのか', 'switch')}`)}

${sec('switch', 'lp-sec-warm', `${kicker('乗り換えの仕組み')}
<h2 class="lp-h2">媒介契約は、<br>売主の権利で見直せます</h2>
${lpFig('/assets/img/voice-consultation-hands.webp', '相談を受ける様子')}
<ul class="lp-checks">
  <li><b>媒介契約はいつでも解除できます。</b>媒介契約は準委任契約で、売主はいつでも解除できると民法第651条に定められています。</li>
  <li><b>更新は、売主の申出があった場合だけ。</b>専任媒介の有効期間（3ヶ月以内）が過ぎても、自動で更新されることはありません。</li>
  <li><b>会社に義務違反がある場合は、催告のうえ解除できます。</b>報告や登録など、法律で決まった義務が守られていない場合は、標準媒介契約約款にその扱いが定められています。</li>
  <li><b>売主都合の解除では、実費を請求される場合があります。</b>広告費などの実費が対象で、上限は約定報酬額の範囲です。乗り換えを決める前に、今の契約書で確認しましょう。</li>
  <li><b>診断だけ・相談だけでも、費用はかかりません。</b>乗り換えるかどうかは、答え合わせの結果を見てから決めてください。</li>
</ul>
${next('期限があって急ぐ方へ', 'hurry')}`)}

${sec('hurry', '', `${kicker('急ぐ人への選択肢')}
<h2 class="lp-h2">早く手放したい事情があるなら、<br>買取という進め方もあります</h2>
<p class="lp-body">仲介で価格を見直す以外に、不動産会社が直接買い取る「買取」なら、買主を探す期間を省けます。価格の目安は下がりますが、現金化までの早さと確実さが違います。どちらが向くかは、売却価格から手数料や待つ期間のコストを引いた「手残り」で比べられます。</p>
<p class="lp-more"><a href="/lp/kaitori/">買取と仲介の違いを「手残り」で比べる →</a></p>
${next('まずは診断から', 'end')}`)}

${sec('end', 'lp-sec-navy', `<h2 class="lp-h2">売れない原因の診断だけでも、<br>受けられます</h2>
${ctaBlock('end', '相談したからといって、乗り換えの義務はありません。', [ctaLink('line', 'end', { primary: true, label: 'LINEで原因診断を受ける', sub: '今の担当者に知られずに相談できます' }), ctaLink('assess', 'end', { label: '相場の答え合わせ（無料AI査定）' }), ctaLink('phone', 'end')])}
<p class="lp-links">あわせて見る：<a href="/lp/urenai/">まだ売り出していない・断られた家はこちら</a>／<a href="/results/">成約実績</a>／<a href="/data/">地区別の相場データ</a></p>`)}
`;
  return page({ lp: 'norikae', crumb: '販売中なのに売れない家の原因診断',
    title: '販売中なのに売れない家の原因診断｜専任媒介で3ヶ月売れないときの答え合わせ AGEnt-YeLL',
    desc: '他社と専任媒介で販売中なのに売れない方へ。査定額の根拠・レインズ登録・業務報告など、法律で決まった確認項目のYESチェックと、地区の実取引相場での答え合わせで、売れない原因を診断します。診断・相談は無料、乗り換えの義務はありません。',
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
${next(hasCases ? `${esc(cfg.cityName)}で取引された、古い家・小さい土地` : 'ご相談の進め方', hasCases ? 'market' : 'safe')}`)
    : sec('ev', '', `${kicker('実績')}
<h2 class="lp-h2">近隣エリアの成約実績</h2>
<p class="lp-body">${esc(cfg.cityName)}で掲載できる成約実績は、現在準備中です。兵庫・大阪・奈良・京都で成約した実績は、一覧でご覧いただけます。</p>
<p class="lp-more"><a href="/results/">成約実績の一覧を見る →</a></p>
${next(hasCases ? `${esc(cfg.cityName)}で取引された、古い家・小さい土地` : 'ご相談の進め方', hasCases ? 'market' : 'safe')}`);
  const main = `
${sec('fv', 'lp-fv lp-hero lp-hero-photo', `${kicker(`${esc(cfg.cityName)}で家・土地を売りたい方へ`)}
<h1 class="lp-h1">${esc(cfg.cityName)}の家、<br>いま売ると<em>いくらか</em></h1>
${statBand([{ n: R.length, unit: '件', label: `${cfg.cityName}での成約実績` }, { n: dists.length, unit: '地区', label: '市内の地区相場' }, { n: cases.length, unit: '件', label: '地域の訳あり取引事例' }])}
<p class="lp-lead">${R.length ? `${esc(cfg.cityName)}での当社の成約実績は<b>${R.length}件</b>。` : ''}${st ? `市内<b>${dists.length}地区</b>の実取引データから、地区ごとの相場をお見せします。` : ''}</p>
${lpFig(`/assets/img/area-${cfg.slug}.webp`, `${cfg.cityName}の街並み`, true)}
${ctaBlock('fv', '', [ctaLink('phone', 'fv')])}
${next('当てはまるか、チェックしてみる', 'check')}`)}

${lpCheckSec({ items: [cfg.cityName + 'に空き家がある', '相続した家をどうするか決まっていない', '他社で断られた／売れていない', 'まず価格だけ知りたい'], ok: '売るかどうかは、価格を知ってから決めてください。', nextText: cfg.cityName + 'はどんな街か', nextId: 'town' })}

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
  <thead><tr><th scope="col">地区</th><th scope="col">中央値（円/㎡）</th><th scope="col">坪単価（円）</th><th scope="col">中央の約半数の幅（円/㎡）</th><th scope="col">取引件数</th></tr></thead>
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
    desc: `${cfg.cityName}で家・土地の売却を考えている方へ。${st ? `市内${dists.length}地区の取引相場（国土交通省データ）、` : ''}${R.length ? `当社の${cfg.cityName}での成約実績${R.length}件、` : ''}地域の取引事例をまとめました。川西市火打に本拠を置く宅地建物取引士が直接対応します。相談・AI査定は無料です。`,
    main });
}

// ---------- 地区相場の市ごと分割（LPのクライアントは必要な市だけ読む。元ファイルは276KB） ----------
function writeDistrictSplit(outDir, stats) {
  const dir = path.join(outDir, 'assets/data/district');
  fs.mkdirSync(dir, { recursive: true });
  Object.keys(stats.cities).forEach((k) => {
    const c = stats.cities[k];
    const slim = { city: c.city, source: stats.source, updated: stats.updated, period: stats.period,
      districts: c.districts.map((d) => ({ name: d.name, n: d.n, q25: d.q25, median: d.median, q75: d.q75, tsubo: d.tsubo })) };
    fs.writeFileSync(path.join(dir, k + '.json'), JSON.stringify(slim));
  });
  // トップの全市横断検索用軽量インデックス（地区名・取引件数・坪単価中央値だけ。
  // 全量258KBのうち検索が使うのはこの3項目で、約72KBまで落とせる）
  const search = { updated: stats.updated, cities: {} };
  Object.keys(stats.cities).forEach((k) => {
    const c = stats.cities[k];
    search.cities[k] = { city: c.city, districts: c.districts.map((d) => [d.name, d.n, d.tsubo]) };
  });
  fs.writeFileSync(path.join(outDir, 'assets/data/district-search.json'), JSON.stringify(search));
}

// =====================================================================
// 外国人買主向けLP（3言語） /lp/buy-japan/(英語) /lp/buy-japan/zh/(簡体中文) /lp/buy-japan/ko/(한국어)
//   同じ内容の翻訳ではなく、各市場の需要動向（報道・公的統計・仲介大手の公開情報）に基づいて
//   訴求の軸と順序を言語ごとに変えている。根拠メモ: research/foreign-buyer-lp-2026-12-06.md
//   数字は日本語LPと同じく実データ（D.results / D.stats）から自動計算し、手書きしない。
//   価格は円建てが正。外貨は「参考換算（2025年12月時点の目安）」としてだけ添える。
//   主導線はメール（hello@agentyell.jp）。電話コールバックと日本語フォームは主導線にしない。
// =====================================================================
const FX_RATE = { usd: 150, cny: 21.5, krw100: 950 }; // 参考換算レート（2025年12月時点の目安）
const jpy = (manVal) => '¥' + Math.round(Number(manVal) * 10000).toLocaleString('en-US');
const fxRef = (manVal, lang) => {
  const v = Number(manVal) * 10000;
  if (lang === 'zh') return '≈ 人民币' + Math.round(v / FX_RATE.cny).toLocaleString('en-US') + '元';
  if (lang === 'ko') return '≈ ' + Math.round(v / 100 * FX_RATE.krw100).toLocaleString('en-US') + '원';
  return '≈ US$' + Math.round(v / FX_RATE.usd).toLocaleString('en-US');
};
function intlStats(D) {
  const R = D.results || [];
  const prices = R.map((r) => Number(r.priceMan)).filter((x) => x > 0);
  const houses = R.filter((r) => r.type === '戸建');
  const hp = houses.map((r) => Number(r.priceMan)).filter((x) => x > 0);
  return { total: R.length, houses: houses.length, minAll: Math.min.apply(null, prices), minHouse: Math.min.apply(null, hp), wake: R.filter(isWakeari).length };
}
const IX_TAGS = {
  en: { saikenchiku: 'Non-rebuildable lot', chosei: 'Urbanization-control area', mudoro: 'No road access', shido: 'Private-road share', kyosho: 'Narrow lot', chikko: 'Built in or before 1985', lifeline: 'Utilities not connected', kuikigai: 'Outside city-planning area', henkei: 'Irregular-shaped lot', kokuchi: 'Disclosure items apply', sozoku: 'Inherited property', akiya: 'Vacant house (akiya)', shakuchi: 'Leased land', jiko: 'Stigmatized property', reform: 'Renovated' },
  zh: { saikenchiku: '不可重建', chosei: '市街化调整区域', mudoro: '无道路接壤', shido: '含私道负担', kyosho: '狭小地块', chikko: '1985年以前建造', lifeline: '水电等未接通', kuikigai: '城市规划区域外', henkei: '不规则地块', kokuchi: '有告知事项', sozoku: '继承房产', akiya: '空置房', shakuchi: '借地（租赁土地）', jiko: '事故房', reform: '已翻新' },
  ko: { saikenchiku: '재건축 불가', chosei: '시가화조정구역', mudoro: '도로 접합 없음', shido: '사도 부담 있음', kyosho: '협소한 토지', chikko: '1985년 이전 건축', lifeline: '라이프라인 미연결', kuikigai: '도시계획구역 외', henkei: '부정형 토지', kokuchi: '고지사항 있음', sozoku: '상속 부동산', akiya: '빈집(아키야)', shakuchi: '차지(借地)', jiko: '사고 물건', reform: '리폼 완료' },
};
const IX_TYPE = {
  en: { '戸建': 'Detached house', '土地': 'Land', 'マンション': 'Condominium' },
  zh: { '戸建': '独栋住宅', '土地': '土地', 'マンション': '公寓' },
  ko: { '戸建': '단독주택', '土地': '토지', 'マンション': '콘도미니엄' },
};
function ymIntl(d, lang) {
  const m = String(d || '').match(/^(\d{4})-(\d{2})/);
  if (!m) return '';
  const mo = parseInt(m[2], 10);
  if (lang === 'zh') return `${m[1]}年${mo}月`;
  if (lang === 'ko') return `${m[1]}년 ${mo}월`;
  return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][mo - 1] + ' ' + m[1];
}
function ixCase(r, lang, L) {
  const tags = tagsOf(r).map((t) => IX_TAGS[lang][t.id]).filter(Boolean).slice(0, 4);
  const specs = [
    [L.cases.land, r.land ? num(r.land) + ' m²' : ''],
    [L.cases.building, r.bldg ? num(r.bldg) + ' m²' : ''],
    [L.cases.built, r.builtYear ? String(r.builtYear) : ''],
    [L.cases.sold, ymIntl(r.date, lang)],
  ].filter((x) => x[1]);
  return `<article class="ix-case">
  <div class="ix-case-top">
    <p class="ix-case-place">${esc(placeOf(r) || r.city)}${r.type ? `<span>${esc(IX_TYPE[lang][r.type] || r.type)}</span>` : ''}</p>
    <p class="ix-case-price"><small>${esc(L.cases.soldPrice)}</small>${esc(jpy(r.priceMan))}</p>
  </div>
  <dl class="ix-case-specs">${specs.map((x) => `<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>
  ${tags.length ? `<p class="ix-case-tags">${tags.map((t) => `<span>${esc(t)}</span>`).join('')}</p>` : ''}
</article>`;
}

// ---------- 外国人LPの枠（日本語サイトのヘッダー/フッターは使わず、言語ごとの最小クロームにする） ----------
const INTL_PATH_OF = { en: '/lp/buy-japan/', zh: '/lp/buy-japan/zh/', ko: '/lp/buy-japan/ko/' };
const INTL_BUILDERS = [
  { lang: 'en', path: 'buy-japan' },
  { lang: 'zh', path: 'buy-japan/zh' },
  { lang: 'ko', path: 'buy-japan/ko' },
];
const ixMailHref = (L) => 'mailto:hello@agentyell.jp?subject=' + encodeURIComponent(L.subject);
function ixMailBtn(L, position, primary) {
  return `<a class="ix-btn${primary ? ' is-primary' : ''}" href="${ixMailHref(L)}" data-lp-cta="${position}" data-kind="mail"><span class="ix-btn-main">${L.mailMain}</span><span class="ix-btn-sub">${L.mailSub}</span></a>`;
}
function ixFormBtn(L, position) {
  return `<a class="ix-btn" href="/form/" data-lp-cta="${position}" data-kind="assess"><span class="ix-btn-main">${L.formMain}</span><span class="ix-btn-sub">${L.formSub}</span></a>`;
}
function pageIntl(lang, L, main) {
  const p = INTL_PATH_OF[lang];
  const url = SITE + p;
  // 枠の head には track.js が既に入っている。末尾で足すと計測が二重になるため足さない。
  // 海外LPでは診断(diag.js)を出さない仕様で、メガメニューも使わないので読み込まない。
  const head = TPL.head.replace('<html lang="ja">', `<html lang="${L.htmlLang}">`)
    .replace(/<link[^>]*megamenu\.css[^>]*>\n?/g, '')
    .replace(/<script[^>]*megamenu\.js[^>]*><\/script>\n?/g, '')
    .replace(/<link[^>]*diag\.css[^>]*>\n?/g, '')
    .replace(/<script[^>]*diag\.js[^>]*><\/script>\n?/g, '')
    // 2026-12-26 性能P2: 診断は遅延ローダー化したので、海外LPではローダーごと外す
    .replace(/<!-- 診断シートは初期表示に不要なため[^\n]*\n<script data-diag-loader>[\s\S]*?<\/script>\n?/g, '')
    .replace(/<script src="\/assets\/diag-loader\.js[^"]*"><\/script>\n?/g, '')
    // 同意バナー圧縮（2026-12-26）反映のため consent.js の版を上げる（文言・同意ロジック不変）
    .replace('/assets/consent.js?v=20261217', '/assets/consent.js?v=20261226a');
  const hreflang = [['en', INTL_PATH_OF.en], ['zh-Hans', INTL_PATH_OF.zh], ['ko', INTL_PATH_OF.ko], ['x-default', INTL_PATH_OF.en]]
    .map(([hl, hp]) => `<link rel="alternate" hreflang="${hl}" href="${SITE}${hp}">`).join('\n');
  const meta = [
    `<title>${esc(L.title)}</title>`,
    // buy-japan 3言語はindex化（2026-12-25監査：日本語HPと競合せず機会損失が最大）
    '<meta name="robots" content="index,follow">',
    `<meta name="description" content="${esc(L.desc)}">`,
    `<link rel="canonical" href="${url}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${esc(L.title)}">`,
    `<meta property="og:description" content="${esc(L.desc)}">`,
    `<meta property="og:image" content="${SITE}/assets/og.png">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:locale" content="${{ en: 'en_US', zh: 'zh_CN', ko: 'ko_KR' }[lang] || 'ja_JP'}">`,
    '<meta property="og:site_name" content="AGEnt-YeLL">',
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(L.title)}">`,
    `<meta name="twitter:description" content="${esc(L.desc)}">`,
    `<meta name="twitter:image" content="${SITE}/assets/og.png">`,
    hreflang,
    L.font ? `<link rel="preload" as="style" href="${L.font}" onload="this.onload=null;this.rel='stylesheet'"><noscript><link href="${L.font}" rel="stylesheet"></noscript>` : '',
    L.heroImg ? `<link rel="preload" as="image" href="${L.heroImg}"${srcsetAttr(L.heroImg, true).replace(' srcset=', ' imagesrcset=').replace(' sizes=', ' imagesizes=')} fetchpriority="high">` : '',
    '<link rel="stylesheet" href="/assets/lp-intl.css?v=20261226b">',
    // site-polish は日本語LPの page() にだけ入っていて pageIntl に無く、英語版は手当て・
    // zh/koは未適用・再生成で英語版も消える状態だった（2026-12-26原因特定）。3言語共通で入れる
    '<link rel="stylesheet" href="/assets/site-polish.css?v=20261226l">',
    jld(crumbLd([['AGEnt-YeLL', '/'], [L.crumb, p]])),
  ].filter(Boolean).join('\n');
  const langNav = [['en', 'English'], ['zh', '简体中文'], ['ko', '한국어']]
    .map(([k, label]) => `<a href="${INTL_PATH_OF[k]}"${k === lang ? ' class="on" aria-current="page"' : ''}>${label}</a>`).join('');
  const header = `<header class="ix-head"><div class="ix-head-in">
<a href="/" class="ix-logo"><picture><source srcset="/assets/img/logo.webp?v=20261226" type="image/webp"><img src="/assets/img/logo-400.png" alt="AGEnt-YeLL" width="400" height="115"></picture></a>
<nav class="ix-lang" aria-label="Language">${langNav}</nav>
<a class="ix-head-mail" href="${ixMailHref(L)}" data-lp-cta="header" data-kind="mail">${L.headMail}</a>
</div></header>`;
  const footer = `<footer class="ix-foot"><div class="ix-in">
<p class="ix-foot-name">AGEnt-YeLL LLC（合同会社エージェントエール）</p>
<p>${L.foot.license}</p>
<p>${L.foot.address}</p>
<p>${L.foot.contact}</p>
<p class="ix-foot-note">${L.foot.note}</p>
</div></footer>`;
  const bar = `<nav class="ix-bar" aria-label="Contact">
<a class="ix-bar-mail" href="${ixMailHref(L)}" data-lp-cta="bar" data-kind="mail">${L.barMail}</a>
<a class="ix-bar-form" href="/form/" data-lp-cta="bar" data-kind="assess">${L.barForm}</a>
</nav>`;
  return `${head}\n${meta}\n</head>\n<body data-lp="buy-japan-${lang}">\n<a class="skip-link" href="#main">${{ en: 'Skip to main content', zh: '跳至主要内容', ko: '본문으로 건너뛰기' }[lang] || '本文へスキップ'}</a>\n${header}\n<main class="ix" id="main" tabindex="-1">\n${main}\n</main>\n${footer}\n${bar}\n<script src="/assets/lp.js?v=20261226a" defer></script>\n</body>\n</html>\n`;
}

// ---------- 外国人LPのセクション部品 ----------
const ixSec = (id, cls, inner) => `<section id="${id}" class="ix-sec ${cls || ''}"><div class="ix-in">\n${inner}\n</div></section>`;
const ixKick = (t) => `<p class="ix-kicker">${t}</p>`;
// ヒーロー順序: 見出し→主CTA→注記→リード（2026-12-26。長いリードがCTAを初回表示の外へ
// 押し出していたため。文言は不変で順序だけ変更。写真高さ圧縮は lp-intl.css スマホ側）
function ixHero(L) {
  return `<section class="ix-hero">
<figure class="ix-hero-fig"><img src="${L.heroImg}"${srcsetAttr(L.heroImg, true)}${dimAttr(L.heroImg)} alt="${esc(L.heroAlt)}" fetchpriority="high"><figcaption>${esc(L.imgNote)}</figcaption></figure>
<div class="ix-hero-body"><div class="ix-in">
${ixKick(L.kicker)}
<h1 class="ix-h1">${L.h1}</h1>
<div class="ix-cta-row">${ixMailBtn(L, 'fv', true)}${ixFormBtn(L, 'fv')}</div>
<p class="ix-form-note">${L.formNote}</p>
<p class="ix-lead">${L.lead}</p>
</div></div>
<div class="ix-stats"><div class="ix-in ix-stats-grid">
${L.stats.map((s) => `<div class="ix-stat"><b>${s.n}</b><span>${s.t}</span></div>`).join('')}
</div><p class="ix-fx">${L.fxNote}</p></div>
</section>`;
}
function ixCards(id, cls, head, cards) {
  return ixSec(id, cls, `${ixKick(head.kicker)}<h2 class="ix-h2">${head.h2}</h2>${head.lead ? `<p class="ix-body">${head.lead}</p>` : ''}
${head.img ? `<figure class="ix-fig"><img src="${head.img}"${srcsetAttr(head.img)}${dimAttr(head.img)} alt="${esc(head.imgAlt || '')}" loading="lazy" decoding="async"><figcaption>${esc(head.imgNote || '')}</figcaption></figure>` : ''}
<div class="ix-cards">${cards.map((c) => `<article class="ix-card"><h3>${c.h}</h3><p>${c.p}</p></article>`).join('')}</div>`);
}
function ixPrices(D, lang, L, cls) {
  const st = D.stats.cities[L.priceCity];
  if (!st) return '';
  const top = st.districts.slice().sort((a, b) => b.n - a.n).slice(0, 6);
  return ixSec('prices', cls, `${ixKick(L.prices.kicker)}<h2 class="ix-h2">${L.prices.h2}</h2><p class="ix-body">${L.prices.lead}</p>
<div class="ix-table-wrap"><table class="ix-table"><thead><tr><th scope="col">${L.prices.colD}</th><th scope="col">${L.prices.colM}</th><th scope="col">${L.prices.colT}</th><th scope="col">${L.prices.colN}</th></tr></thead>
<tbody>${top.map((d) => `<tr><td>${esc(st.city)} ${esc(d.name)}</td><td class="num">${yen(d.median)}</td><td class="num">${yen(d.tsubo)}</td><td class="num">${d.n}</td></tr>`).join('')}</tbody></table></div>
<p class="ix-note">${L.prices.src.replace('{updated}', esc(D.stats.updated))}</p>`);
}
function ixCases(D, lang, L, cls) {
  const R = D.results;
  const houses = R.filter((r) => r.type === '戸建');
  const picks = houses.slice(0, 3);
  const cheapest = R.reduce((a, r) => (Number(r.priceMan) > 0 && (!a || Number(r.priceMan) < Number(a.priceMan)) ? r : a), null);
  if (cheapest && !picks.includes(cheapest)) picks.push(cheapest);
  if (!picks.length) return '';
  return ixSec('cases', cls, `${ixKick(L.cases.kicker)}<h2 class="ix-h2">${L.cases.h2}</h2><p class="ix-body">${L.cases.lead}</p>
<div class="ix-cases">${picks.map((r) => ixCase(r, lang, L)).join('')}</div>
<p class="ix-note">${L.cases.note}</p>
<p class="ix-more"><a href="/results/">${L.cases.allLink} →</a></p>
<div class="ix-cta-row">${ixMailBtn(L, 'middle', true)}</div>`);
}
function ixMinpaku(L, cls) {
  if (!L.minpaku) return '';
  return ixSec('minpaku', cls, `${ixKick(L.minpaku.kicker)}<h2 class="ix-h2">${L.minpaku.h2}</h2>${L.minpaku.paras.map((p) => `<p class="ix-body">${p}</p>`).join('')}`);
}
function ixSteps(L, cls) {
  return ixSec('steps', cls, `${ixKick(L.steps.kicker)}<h2 class="ix-h2">${L.steps.h2}</h2>
<ol class="ix-steps">${L.steps.items.map((s, i) => `<li><span class="ix-step-n">${i + 1}</span><div><h3>${s.h}</h3><p>${s.p}</p></div></li>`).join('')}</ol>`);
}
function ixNotes(L, cls) {
  return ixSec('notes', cls, `${ixKick(L.notes.kicker)}<h2 class="ix-h2">${L.notes.h2}</h2>
<div class="ix-notes">${L.notes.items.map((n) => `<div class="ix-note-item"><h3>${n.h}</h3><p>${n.p}</p></div>`).join('')}</div>`);
}
function ixEnd(L) {
  return `<section class="ix-end"><div class="ix-in"><h2 class="ix-h2">${L.end.h2}</h2><p class="ix-body">${L.end.lead}</p>
<div class="ix-cta-row">${ixMailBtn(L, 'end', true)}${ixFormBtn(L, 'end')}</div>
<p class="ix-form-note">${L.formNote}</p>
<p class="ix-phone">${L.phoneLine}</p></div></section>`;
}

// ---------- 外国人LPの文面（言語ごとに訴求を変える。S = 実データ集計） ----------
const IX_COPY = {};
IX_COPY.en = (S) => ({
  htmlLang: 'en', font: '', priceCity: 'kawanishi',
  title: 'Buy a House in Japan | Akiya Homes near Osaka — AGEnt-YeLL',
  desc: 'Japan has about 9 million empty homes. AGEnt-YeLL sells akiya, inherited and non-rebuildable homes around Osaka, Kobe and Kyoto, with English support.',
  crumb: 'Buy a House in Japan',
  subject: 'Inquiry: buying property in Japan',
  headMail: 'Email us',
  heroImg: '/assets/img/akiya-old-wooden-house-1080.webp', heroAlt: 'An old wooden vacant house in Japan',
  imgNote: 'Representative image',
  kicker: 'FOR BUYERS OUTSIDE JAPAN — OSAKA · KOBE · KYOTO',
  h1: 'Japan’s “unsellable” houses are <em>the world’s opportunity</em>.',
  lead: 'About <b>9 million homes</b> in Japan stand empty — 13.8% of all housing (Ministry of Internal Affairs and Communications, 2023 survey). In the suburbs of Osaka, Kobe and Kyoto, solid houses are passed over by local buyers because they are old, oddly shaped, or hard to finance. Selling exactly those houses is our specialty — and everything is disclosed up front, in English.',
  stats: [
    { n: '9,000,000', t: 'empty homes (akiya) across Japan — 13.8% of all housing (MIC, 2023)' },
    { n: String(S.total), t: 'properties sold by AGEnt-YeLL (listed on our website, as of Dec 2026) — houses and land' },
    { n: jpy(S.minHouse), t: `the lowest price a detached house has sold for through us (${fxRef(S.minHouse, 'en')}*)` },
    { n: String(S.wake), t: 'of those listed sales carried “difficult” conditions — and closed anyway' },
  ],
  fxNote: '* Reference conversion at approximate December 2025 rates (US$1 ≈ ¥150). All prices are in Japanese yen.',
  mailMain: 'Email us — free, no obligation', mailSub: 'hello@agentyell.jp — we reply in English',
  formMain: 'Free AI valuation', formSub: 'Online form (in Japanese)',
  formNote: 'The valuation form is in Japanese. Email is the easiest way to reach us in English.',
  phoneLine: 'Office phone (Japanese only): +81-72-702-8043, 10:00–19:00 JST (closed Sundays & holidays)',
  barMail: 'Email us', barForm: 'AI valuation (JA form)',
  why: { kicker: 'WHY SO CHEAP', h2: 'Why these houses are cheap — and why now', cards: [
    { h: 'A shrinking population', p: 'Japan’s population peaked in 2008. Houses outlived their owners, and heirs often live in distant cities — so homes sit empty for years.' },
    { h: 'A new-build culture', p: 'Japanese buyers overwhelmingly prefer brand-new homes, so older houses lose market value fast — even when they are structurally sound.' },
    { h: 'A historically weak yen', p: 'The yen has traded near multi-decade lows. A house priced in yen costs far less in dollars, pounds or euros than it did five years ago.' },
    { h: 'No nationality rules', p: 'Anyone can buy and own Japanese real estate, whatever their nationality or residency. There is no foreign-buyer surcharge and no ownership restriction.' },
  ] },
  edge: { kicker: 'WHAT WE DO DIFFERENTLY', h2: 'Access and honesty that listing sites can’t give you',
    img: '/assets/img/blog-key-handover.webp', imgAlt: 'Handing over the keys after a completed purchase', imgNote: 'Representative image',
    cards: [
      { h: 'Off-market properties', p: 'Japanese agents share listings on REINS, a professionals-only network. Many properties — including ones whose owners want a quiet sale — never appear on public portals. We search REINS and our local network on your behalf.' },
      { h: 'Specialists in “difficult” houses', p: 'Non-rebuildable lots, landlocked plots, urbanization-control areas, inherited homes with the belongings still inside: these are the properties other agencies turn away — and where the price gaps are.' },
      { h: 'Problems stated up front', p: 'Conditions, defects and legal restrictions are explained before you commit. If a house is wrong for your purpose, we tell you that instead.' },
    ] },
  prices: { kicker: 'REAL TRANSACTION DATA', h2: 'What land actually trades for near our office',
    lead: 'Our office is in Kawanishi, Hyogo — a residential city within commuting range of Osaka. These are the districts with the most recorded transactions, at median prices per square metre.',
    colD: 'District', colM: 'Median (¥/m²)', colT: 'Per tsubo (¥)', colN: 'Deals',
    src: 'Source: Ministry of Land, Infrastructure, Transport and Tourism (MLIT), Real Estate Transaction Price Information (compiled {updated}). Medians of actual transactions — not asking prices.' },
  cases: { kicker: 'PROOF, NOT PROMISES', h2: 'Houses and land we have actually sold',
    lead: 'Not mock-ups and not other companies’ deals — properties we actually took from listing to closing.',
    note: 'Real transactions handled by AGEnt-YeLL, published with the parties’ consent. Locations are shown to district level only; condition tags come from our own records.',
    allLink: 'See all results (Japanese page)',
    land: 'Land', building: 'Building', built: 'Built', sold: 'Sold', soldPrice: 'Sold for' },
  minpaku: null,
  steps: { kicker: 'HOW IT WORKS', h2: 'Buying from overseas, step by step', items: [
    { h: 'Email us', p: 'Tell us your budget, preferred area and purpose — living in it, a second home, or renting it out. We reply in English with a frank first read on what is realistic.' },
    { h: 'Property proposals', p: 'We search REINS and our local network, including off-market properties, and send candidates with prices, conditions and known issues.' },
    { h: 'Viewing and questions', p: 'Come and see the property, or review photos, video and documents from home. Ask us anything — if a house has a defect, we name it.' },
    { h: 'Contract', p: 'A licensed agent gives the statutory explanation of important matters and walks you through the purchase agreement, with the key terms explained in English. You pay the deposit and sign.' },
    { h: 'Registration and handover', p: 'A judicial scrivener (shihō-shoshi) registers the ownership transfer in your name. For non-residents, we also support the Foreign Exchange Act report (due within 20 days of acquisition) and the appointment of a tax representative. Then the keys are yours.' },
  ] },
  notes: { kicker: 'READ THIS FIRST', h2: 'Honest notes before you buy', items: [
    { h: 'A house does not come with a visa', p: 'Buying property in Japan does not grant any residency status. If you plan to live in Japan, check your visa options separately — never buy on the assumption that ownership lets you stay.' },
    { h: 'Most overseas buyers pay cash', p: 'Mortgages for non-residents are very limited in Japan. Please plan on a cash purchase unless you live and work in Japan.' },
    { h: 'Paperwork after purchase', p: 'Non-resident buyers must file a report under the Foreign Exchange and Foreign Trade Act within 20 days of acquisition, and appoint a tax representative in Japan for property-tax notices. We handle both with the judicial scrivener.' },
    { h: 'Cheap to buy is not cheap to own', p: 'An older house may need renovation costing more than the purchase price, and property tax is billed every year. We disclose the known condition of every property before you buy.' },
    { h: 'Farmland and forest land are different', p: 'Some rural properties include land registered as farmland or forest, which follows separate transfer rules. We check the registry for every property before you commit.' },
    { h: 'Short-term rentals are regulated', p: 'Letting a house to tourists requires registration under the Residential Lodging Business Act (max. 180 operating days a year) or a special-zone licence where available, and rules differ by city. Never assume rental income until we confirm the property can legally operate.' },
  ] },
  end: { h2: 'Tell us what you are looking for.', lead: 'Budget, area, purpose — three lines in an email is enough to start. If we cannot find a fit, we will tell you that too.' },
  foot: {
    license: 'Licensed real estate agency — Hyogo Governor (1) No. 300618（宅地建物取引業者 兵庫県知事（1）第300618号）',
    address: '1-20-10-1105 Hiuchi, Kawanishi, Hyogo 669-1521, Japan',
    contact: 'Email: hello@agentyell.jp / Tel: +81-72-702-8043 (Japanese only)',
    note: 'Prices on this page are in Japanese yen; foreign-currency figures are reference conversions at approximate December 2025 rates. This page is general information, not an offer of any specific property.',
  },
});

IX_COPY.zh = (S) => ({
  htmlLang: 'zh-Hans', font: '/assets/fonts/fonts-zh.css?v=20261226', priceCity: 'osaka',
  title: '在日本买房｜大阪·神户·京都都市圈的非公开房源与空置房 — AGEnt-YeLL',
  desc: '日元处于历史低位，海外买家正在买入日本房产。AGEnt-YeLL 专营日本本地市场难以出售的房产——空置房、继承房、不可重建地块，并可介绍未在公开门户发布的非公开房源。我们提供中文咨询，从询价到登记全程协助，价格以日元为准。欢迎联系。',
  crumb: '在日本买房',
  subject: '咨询：在日本购买房产',
  headMail: '邮件咨询',
  heroImg: '/assets/img/area-osaka.webp', heroAlt: '大阪的住宅区街景',
  imgNote: '示意图片',
  kicker: '面向海外买家 · 大阪—神户—京都都市圈',
  h1: '被日本本地买家跳过的房子，<em>正是价格洼地</em>。',
  lead: '海外投资者在日本购买房地产的关注度在上升。原因很直接：日元便宜、利率低，而且日本对外国买家几乎没有限制。而真正有价格空间的，是本地买家不愿接手的房子——空置多年的老房、无法重建的地块、继承后无人居住的住宅。这正是我们的专长。',
  stats: [
    { n: '上升中', t: '海外投资者对日本房地产的关注' },
    { n: S.total + '件', t: '本公司已成交房产（官网掲載分・2026年12月時点）' },
    { n: jpy(S.minHouse), t: `本公司成交独栋住宅的最低价（${fxRef(S.minHouse, 'zh')}*）` },
    { n: S.wake + '件', t: '其中带有“难题”（不可重建、继承、长期空置等）的成交' },
  ],
  fxNote: '* 参考换算：按2025年12月的大致汇率（1元人民币 ≈ 21.5日元）。所有价格均以日元为准。',
  mailMain: '发邮件咨询（免费）', mailSub: 'hello@agentyell.jp — 我们用中文回复',
  formMain: '免费AI估价', formSub: '在线表格（日文页面）',
  formNote: '估价表为日文页面。用中文咨询，请直接给我们发邮件。',
  phoneLine: '公司电话（仅日语）：+81-72-702-8043（日本时间10:00–19:00，周日及节假日休息）',
  barMail: '邮件咨询', barForm: 'AI估价（日文）',
  why: { kicker: '为什么是现在', h2: '为什么海外买家都在看日本', cards: [
    { h: '日元的历史性低位', p: '日元兑美元、人民币长期处于低位。同一套房子，换算成人民币的实际支出比五年前低了一大截——这是全球资金流入日本房产的首要原因。' },
    { h: '资产分散的天然选项', p: '当国内房地产市场调整时，把一部分资产配置到制度稳定、产权清晰的市场，是许多买家的共同选择。日本的产权登记制度成熟，外国人与日本人享有同等的物权保护。' },
    { h: '没有针对外国人的限制', p: '无论国籍与居住地，都可以购买并持有日本的土地与建筑物，也没有针对外国买家的附加税。这一点在全球主要市场中并不常见。' },
    { h: '大阪都市圈的价格带', p: '东京核心区已被全球资金推高。大阪—神户—京都都市圈是日本第二大都市经济圈，租赁需求有真实的人口与访日游客支撑，而价格仍有空间。' },
  ] },
  edge: { kicker: '我们的不同之处', h2: '公开门户上找不到的房源，和不加掩饰的说明',
    img: '/assets/img/blog-key-handover.webp', imgAlt: '成交后交付钥匙', imgNote: '示意图片',
    cards: [
      { h: '非公开房源', p: '日本房产中介之间通过 REINS（业内专用网络）共享房源。许多房源——尤其是希望低调出售的——不会出现在公开门户上。我们可以从 REINS 和本地网络中为您寻找。' },
      { h: '专做“难卖”的房子', p: '不可重建、无道路接壤、市街化调整区域内、带残留物的继承房……其他公司回避的房产，正是价格空间所在。' },
      { h: '问题全部摊开说', p: '房产的状况、缺陷与法律限制在签约前全部说明。如果这套房不适合您的用途，我们会直接告诉您，而不是促成一笔后悔的交易。' },
    ] },
  prices: { kicker: '实际成交数据', h2: '先看价格：大阪市内的实际成交中间价',
    lead: '以下为大阪市内交易件数较多的地区，按每平方米的实际成交中间价排列。请注意：这是成交价，不是挂牌价。',
    colD: '地区', colM: '中间价（日元/㎡）', colT: '坪单价（日元）', colN: '成交件数',
    src: '数据来源：日本国土交通省房地产交易价格信息（{updated}汇总）。为各地区实际成交价格的中间值，非挂牌价。' },
  cases: { kicker: '真实记录', h2: '我们实际成交的房产',
    lead: '不是样板，也不是别家的交易——以下是我们实际经手、完成过户的房产。',
    note: '以上为本公司真实成交记录，经当事人同意后公开。地址仅显示到町名一级，条件标签来自本公司的内部记录。',
    allLink: '查看全部成交记录（日文页面）',
    land: '土地', building: '建筑', built: '建于', sold: '成交', soldPrice: '成交价' },
  minpaku: { kicker: '民宿运营', h2: '关于民宿：先讲规则，再谈可能', paras: [
    '大阪是访日游客住宿需求最旺盛的城市之一，确实有买家将房产用于民宿运营。但请先了解规则，再做决定：',
    '依据《住宅宿泊事业法》运营，须向自治体申报，全年营业天数上限为180天。大阪市内部分区域另有国家战略特区民宿制度（需取得认定，最短住宿天数等条件不同），各自治体还可能有额外条例。',
    '能否运营、适用哪种制度，必须逐栋确认。在确认之前，请不要以民宿收入为前提做购买决定——我们会在您购买前，为目标房产确认适用的规则。',
  ] },
  steps: { kicker: '购买流程', h2: '从海外购买的流程', items: [
    { h: '发邮件咨询', p: '告诉我们您的预算、意向区域和用途（自住、度假屋、出租或民宿）。我们会用中文回复，并坦率说明这个预算在当地能买到什么样的房产。' },
    { h: '房源提案', p: '我们从 REINS 和本地渠道中筛选，包括未在公开门户发布的非公开房源，并把价格、状况和已知问题一并告知。' },
    { h: '看房与确认', p: '您可以亲自来日本看房，也可以先通过照片、视频和文件远程确认。有任何疑问都可以问——房子有缺陷，我们会直说。' },
    { h: '签约', p: '由持牌的宅地建物取引士进行重要事项说明并签订买卖合同，关键条款我们会用中文为您讲解。支付定金后签约。' },
    { h: '过户与交付', p: '由司法书士办理所有权转移登记。非居民买家还需办理外汇法报告（取得后20天内）和纳税管理人的指定，我们会协助完成。之后，钥匙就交给您。' },
  ] },
  notes: { kicker: '购买前请先了解', h2: '这些话，我们先说在前面', items: [
    { h: '买房不会带来签证', p: '购买房产不会带来日本的在留资格（签证）。如需长期居住，请另行确认签证途径，切勿把购房当作移居的前提。' },
    { h: '请以全款购买为前提', p: '非居民在日本获得住房贷款的渠道非常有限。除非您在日本居住和工作，请以全款购买为前提做资金计划。' },
    { h: '购后的手续', p: '非居民买家在取得房产后20天内，须依据《外汇法》向财务大臣提交报告（经由日本银行）；同时须指定纳税管理人，接收固定资产税等税务文件。两项手续我们都会协助办理。' },
    { h: '买得便宜，不等于养得便宜', p: '老房子的翻新费用可能高于购房价本身，此外每年还要缴纳固定资产税。每套房的已知状况，我们都会在购买前如实说明。' },
    { h: '农地与山林另有规则', p: '部分房产附带登记为农地或山林的土地，这类土地有单独的转让规则与许可要求。我们会在购买前逐栋核查登记信息。' },
  ] },
  end: { h2: '把您的需求发给我们。', lead: '预算、区域、用途——一封邮件三行就够了。如果找不到合适的房源，我们也会如实告诉您。' },
  foot: {
    license: '持牌房地产中介 — 兵库县知事（1）第300618号（宅地建物取引業者 兵庫県知事（1）第300618号）',
    address: '日本兵库县川西市火打1-20-10-1105（邮编669-1521）',
    contact: '邮箱：hello@agentyell.jp / 电话：+81-72-702-8043（仅日语）',
    note: '本页价格均为日元标价，外币金额为按2025年12月大致汇率的参考换算。本页为一般性信息介绍，不构成对任何具体房产的要约。',
  },
});
IX_COPY.ko = (S) => ({
  htmlLang: 'ko', font: '/assets/fonts/fonts-ko.css?v=20261226', priceCity: 'osaka',
  title: '일본 부동산 구매｜오사카·고베·교토의 비공개 매물과 빈집 — AGEnt-YeLL',
  desc: '서울 집값과 엔저를 배경으로 일본 부동산을 찾는 한국인 구매자가 늘고 있습니다. AGEnt-YeLL은 일본 현지에서 팔기 어려운 집—빈집, 상속 주택, 재건축 불가 토지—을 전문으로 하며, 비공개 매물도 찾아드립니다. 한국어 문의 가능.',
  crumb: '일본에서 집 사기',
  subject: '일본 부동산 구매 문의',
  headMail: '이메일 문의',
  heroImg: '/assets/img/hero-residential-street-1080.webp', heroAlt: '일본 교외의 주택가',
  imgNote: '이미지 사진',
  kicker: '한국인 구매자를 위한 안내 · 오사카—고베—교토',
  h1: '서울에서는 부담, <em>오사카에서는 기회</em>입니다.',
  lead: '한국인의 일본 부동산 구매 송금액은 2023년 1,310만 달러에서 2024년 <b>3,920만 달러</b>로 약 3배 늘었습니다(기획재정부 자료). 서울의 높은 집값과 다주택 규제, 그리고 엔저가 배경입니다. 당사는 일본 현지 구매자들이 지나치는 집—오래된 빈집, 상속 주택, 재건축이 안 되는 토지—을 전문으로 취급합니다. 그런 집에 가격의 기회가 있습니다.',
  stats: [
    { n: '약 3배', t: '한국인의 일본 부동산 구매 송금액 증가 (2023년 → 2024년, 기획재정부 자료)' },
    { n: S.total + '건', t: '당사 성약 실적 (주택·토지)' },
    { n: jpy(S.minHouse), t: `당사에서 성약된 단독주택 최저가 (${fxRef(S.minHouse, 'ko')}*)` },
    { n: '약 2시간', t: '서울(인천공항)에서 오사카(간사이공항)까지 비행 시간' },
  ],
  fxNote: '* 참고 환산: 2025년 12월 기준 대략적인 환율(100엔 ≈ 950원)을 적용했습니다. 모든 가격은 엔화 기준입니다.',
  mailMain: '이메일 문의 (무료)', mailSub: 'hello@agentyell.jp — 한국어로 답장합니다',
  formMain: '무료 AI 시세', formSub: '온라인 폼 (일본어 페이지)',
  formNote: '시세 폼은 일본어 페이지입니다. 한국어로 문의하시려면 이메일을 이용해 주세요.',
  phoneLine: '회사 전화 (일본어만 가능): +81-72-702-8043 (일본 시간 10:00–19:00, 일요일·공휴일 휴무)',
  barMail: '이메일 문의', barForm: 'AI 시세 (일본어)',
  why: { kicker: '왜 지금인가', h2: '한국인 구매자가 일본을 보는 이유', cards: [
    { h: '서울과의 가격 차이', p: '서울에서는 교통·상권·병원이 가까운 입지의 아파트를 찾으려면 10억 원으로도 쉽지 않다는 것이 현지 전문가들의 공통된 평가입니다. 같은 예산으로 일본 대도시권에서는 선택지가 크게 넓어집니다.' },
    { h: '엔저가 만드는 할인', p: '엔화는 원화에 대해서도 수년간의 기준이던 100엔=1,000원보다 낮은 수준에서 거래되어 왔습니다. 같은 집을 더 싸게 살 수 있는 구간이 이어지고 있습니다.' },
    { h: '예측 가능한 제도', p: '일본은 부동산 정책이 갑자기 바뀌는 일이 드물고, 다주택자에 대한 과도한 중과세도 없습니다. 한국 자산가들이 일본을 찾는 이유로 은행 전문가들이 공통으로 꼽는 지점입니다.' },
    { h: '가까운 거리', p: '오사카는 서울에서 비행기로 약 2시간. 세컨드하우스로 직접 쓰면서, 쓰지 않는 기간의 활용을 검토하기에도 무리가 없는 거리입니다.' },
  ] },
  edge: { kicker: '당사가 다른 점', h2: '공개 포털에 없는 매물, 숨기지 않는 설명',
    img: '/assets/img/blog-key-handover.webp', imgAlt: '성약 후 열쇠를 인도하는 모습', imgNote: '이미지 사진',
    cards: [
      { h: '비공개 매물', p: '일본 중개사들은 REINS라는 업계 전용 네트워크로 매물을 공유합니다. 조용한 매각을 원하는 매물 등 상당수는 공개 포털에 오르지 않습니다. REINS와 현지 네트워크에서 찾아드립니다.' },
      { h: '‘팔기 어려운 집’ 전문', p: '재건축 불가, 도로에 접하지 않은 토지, 시가화조정구역, 잔존물이 남은 상속 주택. 다른 회사가 피하는 매물에 가격 차이가 있습니다.' },
      { h: '문제는 먼저 말씀드립니다', p: '매물의 상태, 하자, 법적 제한은 계약 전에 모두 설명합니다. 용도에 맞지 않는 매물이면 그렇다고 말씀드립니다.' },
    ] },
  prices: { kicker: '실제 거래 데이터', h2: '먼저 가격부터: 오사카 시내 실제 거래 중간값',
    lead: '오사카시 안에서 거래 건수가 많은 지구의, 실제 거래가격 중간값(㎡당)입니다. 호가가 아니라 성사된 가격입니다.',
    colD: '지구', colM: '중간값 (엔/㎡)', colT: '평단가 (엔)', colN: '거래 건수',
    src: '출처: 일본 국토교통성 부동산 거래가격 정보({updated} 집계). 각 지구 실제 거래가격의 중간값이며, 호가가 아닙니다.' },
  cases: { kicker: '실제 기록', h2: '당사가 실제로 성약한 매물',
    lead: '샘플이나 타사 거래가 아니라, 당사가 중개해 소유권 이전까지 마친 매물입니다.',
    note: '당사의 실제 성약 기록으로, 당사자 동의 하에 공개합니다. 주소는 정(町) 단위까지만 표시하며, 조건 태그는 당사 기록에 근거합니다.',
    allLink: '전체 성약 실적 보기 (일본어 페이지)',
    land: '토지', building: '건물', built: '건축', sold: '성약', soldPrice: '성약가' },
  minpaku: { kicker: '민박 운영', h2: '민박은 규칙 확인이 먼저입니다', paras: [
    '오사카는 방일 관광객의 숙박 수요가 큰 도시라, 민박 운영을 전제로 한 문의도 많습니다. 다만 규칙 확인이 먼저입니다.',
    '주택숙박사업법으로 운영하려면 지자체에 신고해야 하고, 연간 영업일수 상한은 180일입니다. 오사카시 일부 지역에는 국가전략특구 민박 제도(인정 필요, 최소 숙박일수 등 조건이 다름)도 있고, 지자체 조례가 추가로 적용될 수 있습니다.',
    '운영 가능 여부와 적용 제도는 매물마다 확인이 필요합니다. 확인 전에 민박 수입을 전제로 구매를 결정하지 마세요. 구매 전에 대상 매물에 적용되는 규칙을 확인해 드립니다.',
  ] },
  steps: { kicker: '구매 절차', h2: '해외에서 구매하는 절차', items: [
    { h: '이메일 문의', p: '예산, 희망 지역, 용도(거주·세컨드하우스·임대)를 알려주세요. 한국어로 답장하며, 그 예산으로 현지에서 무엇을 살 수 있는지 솔직하게 알려드립니다.' },
    { h: '매물 제안', p: 'REINS와 현지 네트워크에서, 공개 포털에 오르지 않은 비공개 매물을 포함해 찾고, 가격·상태·알려진 문제를 함께 보내드립니다.' },
    { h: '방문 또는 원격 확인', p: '직접 오셔서 보셔도 되고, 사진·영상·서류로 원격 확인도 가능합니다. 매물에 하자가 있으면 숨기지 않고 말씀드립니다.' },
    { h: '계약', p: '자격 있는 거래사가 중요사항 설명과 매매계약을 진행하고, 핵심 조건은 한국어로 설명해 드립니다. 계약금을 지급하고 계약서에 서명합니다.' },
    { h: '등기와 인도', p: '법무사(司法書士)가 소유권 이전 등기를 합니다. 비거주자는 외환법 보고(취득 후 20일 이내)와 납세관리인 지정이 필요한데, 법무사와 함께 절차를 지원합니다. 이후 열쇠를 인도합니다.' },
  ] },
  notes: { kicker: '구매 전에 확인', h2: '먼저 말씀드리는 것들', items: [
    { h: '집이 비자를 주지는 않습니다', p: '부동산을 산다고 일본 체류 자격(비자)이 생기지 않습니다. 장기 체류를 원하시면 비자 경로를 별도로 확인하세요. 소유를 체류의 전제로 삼지 마세요.' },
    { h: '현금 구매를 전제로', p: '비거주자가 일본에서 주택담보대출을 받기는 매우 제한적입니다. 일본에 거주하며 일하는 경우가 아니라면 현금 구매로 자금 계획을 세우세요.' },
    { h: '구매 후 절차', p: '비거주자 구매자는 취득 후 20일 이내에 외국환관리법에 따른 보고(일본은행 경유, 재무대신 앞)를 해야 하고, 고정자산세 등 세무 서류를 받을 납세관리인을 지정해야 합니다. 두 절차 모두 지원합니다.' },
    { h: '싸게 사도 유지비는 듭니다', p: '오래된 집은 구매가보다 리모델링 비용이 더 들 수 있고, 고정자산세는 매년 부과됩니다. 매물의 알려진 상태는 구매 전에 알려드립니다.' },
    { h: '농지·산림은 별도 규칙', p: '농지나 산림으로 등기된 토지가 딸린 매물은 이전 규칙과 허가가 별도로 적용됩니다. 구매 전에 등기를 확인합니다.' },
  ] },
  end: { h2: '찾으시는 조건을 알려주세요.', lead: '예산, 지역, 용도 — 이메일 세 줄이면 시작할 수 있습니다. 맞는 매물이 없으면 없다고 말씀드립니다.' },
  foot: {
    license: '공인 부동산 중개업 — 효고현 지사 (1) 제300618호（宅地建物取引業者 兵庫県知事（1）第300618号）',
    address: '일본 효고현 가와니시시 히우치 1-20-10-1105 (우편번호 669-1521)',
    contact: '이메일: hello@agentyell.jp / 전화: +81-72-702-8043 (일본어만 가능)',
    note: '이 페이지의 가격은 모두 엔화 기준이며, 외화 금액은 2025년 12월 기준 대략적인 환율로 환산한 참고값입니다. 이 페이지는 일반 정보 안내이며, 특정 매물에 대한 청약이 아닙니다.',
  },
});


// buy-japan: 代表写真＋FAQ（可能な範囲。声は原文性を守るため翻訳掲載しない）
const IX_TRUST = {
  en: { kicker: 'WHO YOU DEAL WITH', h2: 'A small, licensed agency — and the owner answers',
    rep: 'Koji Taki, representative and licensed real-estate agent. Honestly: our knowledge leans on AI, our deal count cannot match the majors, and our history cannot match the old firms. What we promise is to never leave a question unexamined, and to walk with you at your pace.',
    faq: [['Will I get pushy sales calls?', 'We will not keep calling you. We contact you the way and at the times you prefer. Tell us to stop and we will.'],
      ['Can I ask before deciding to buy?', 'Yes. A frank first read on what your budget can buy here is free, with no obligation.'],
      ['How fast do you reply?', 'In principle, we reply to email within one business day (office hours 10:00–19:00 JST, closed Sundays and holidays). Messages received outside office hours or during year-end/New Year holidays are answered from the next business day.']] },
  zh: { kicker: '与您对接的人', h2: '小型持牌中介，由代表亲自回复',
    rep: '代表瀧幸治，持牌宅地建物取引士。坦率地说：我们的知识靠AI，成交量比不过大公司，资历比不过老牌公司。我们承诺的是：不把“不知道”留着不管，并按您的节奏陪您走完全程。',
    faq: [['会接到强行推销的电话吗？', '我们不会反复打电话推销。首次联系后，按您希望的方式和频率联系。您说停，我们就停。'],
      ['还没决定买，可以先咨询吗？', '可以。我们会坦率告诉您这个预算在这里能买到什么样的房产，咨询免费，无任何义务。'],
      ['回复要多久？', '原则上在1个工作日内回复邮件（日本时间10:00–19:00，周日及节假日休息）。营业时间外或年末年初假期收到的邮件，将从下一个工作日起回复。']] },
  ko: { kicker: '상담 담당', h2: '작은 공인 중개사, 대표가 직접 답합니다',
    rep: '대표 다키 고지, 공인 택지건물거래사. 솔직히 말씀드리면 지식은 AI, 거래 건수는 대형사, 경력은 오래된 회사를 이길 수 없습니다. 대신 ‘모른다’를 그냥 두지 않고, 고객의 속도에 맞춰 함께 가는 것을 약속합니다.',
    faq: [['강매 전화가 오나요?', '반복해서 전화하지 않습니다. 첫 연락 이후에는 원하시는 방식과 빈도에 맞춰 연락합니다. 중단 요청 시 바로 멈춥니다.'],
      ['구매를 결정하기 전에 상담할 수 있나요?', '네. 예산으로 이곳에서 무엇을 살 수 있는지 솔직하게 알려드립니다. 상담은 무료이며 의무는 없습니다.'],
      ['답장은 얼마나 걸리나요?', '원칙적으로 영업일 기준 1일 이내에 이메일로 답장합니다(일본 시간 10:00–19:00, 일요일·공휴일 휴무). 영업시간 외나 연말연시 휴무 기간에 받은 메일은 다음 영업일 이후에 답장합니다.']] },
};
const IX_VIDEO = {
  en: { h: 'Who we are, in 15 seconds', cap: 'Company introduction (15 seconds, Japanese audio)', aria: 'Company introduction video (15 seconds, Japanese audio)' },
  zh: { h: '15秒了解我们', cap: '公司介绍（15秒，日语音频）', aria: '公司介绍视频（15秒，日语音频）' },
  ko: { h: '15초로 보는 저희 회사', cap: '회사 소개 (15초, 일본어 음성)', aria: '회사 소개 동영상 (15초, 일본어 음성)' },
};
function ixTrust(lang) {
  const T = IX_TRUST[lang];
  const V = IX_VIDEO[lang];
  return ixSec('trust', '', `${ixKick(T.kicker)}<h2 class="ix-h2">${T.h2}</h2>
<div class="ix-rep"><img src="/assets/img/koji-rep.jpg" srcset="/assets/img/koji-rep-252.webp 252w, /assets/img/koji-rep-336.webp 336w, /assets/img/koji-rep.jpg 504w" sizes="(max-width: 640px) 132px, 240px" alt="Koji Taki" width="504" height="672" loading="lazy" decoding="async"><p>${T.rep}</p></div>
<figure class="ix-video"><p class="ix-video-h">${V.h}</p><video class="ix-video-el" controls preload="none" playsinline poster="/assets/video/about-15s-poster-854.jpg?v=20261226" width="854" height="480" aria-label="${V.aria}"><source src="/assets/video/about-15s-854.mp4?v=20261226" type="video/mp4"></video><figcaption>${V.cap}</figcaption></figure>
<div class="ix-faq">${T.faq.map((f) => `<details open><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div>`);
}

// ---------- 外国人LPの組み立て ----------
function lpBuyIntl(D, lang) {
  if (!TPL) loadTemplate();
  const S = intlStats(D);
  const L = IX_COPY[lang](S);
  const order = {
    en: ['why', 'edge', 'cases', 'prices', 'steps', 'notes'],
    zh: ['why', 'prices', 'edge', 'cases', 'minpaku', 'steps', 'notes'],
    ko: ['why', 'prices', 'edge', 'cases', 'minpaku', 'steps', 'notes'],
  }[lang];
  const render = {
    why: (cls) => ixCards('why', cls, L.why, L.why.cards),
    prices: (cls) => ixPrices(D, lang, L, cls),
    edge: (cls) => ixCards('edge', cls, L.edge, L.edge.cards),
    cases: (cls) => ixCases(D, lang, L, cls),
    minpaku: (cls) => ixMinpaku(L, cls),
    steps: (cls) => ixSteps(L, cls),
    notes: (cls) => ixNotes(L, cls),
  };
  const main = ixHero(L) + '\n' + order.map((k, i) => render[k](i % 2 ? 'ix-sec-warm' : '')).join('\n') + '\n' + ixTrust(lang) + '\n' + ixEnd(L);
  return pageIntl(lang, L, main);
}

// ---------- 実行 ----------
const LP_ORDER = ['kaitori', 'zeikin', 'urenai', 'norikae', 'sozoku', 'satei', 'baikyaku-zeikin'];
const INTL_PATHS = ['buy-japan', 'buy-japan/zh', 'buy-japan/ko'];
const lpPaths = () => LP_ORDER.concat(LP_CITIES.map((c) => c.slug)).concat(INTL_PATHS).map((s) => `/lp/${s}/`);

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
  const builders = { kaitori: lpKaitori, zeikin: lpZeikin, urenai: lpUrenai, norikae: lpNorikae, sozoku: lpSozoku, satei: lpSatei, 'baikyaku-zeikin': lpBaikyakuZeikin };
  LP_ORDER.forEach((s) => { try { wr(s, builders[s](D)); } catch (e) { log.push(`LP ${s} 生成失敗: ${e.message}`); } });
  const cities = LP_CITIES.concat(process.env.LP_CITY_DEMO ? LP_CITY_DEMO : []);
  cities.forEach((c) => { try { wr(c.slug, lpCity(D, c)); } catch (e) { log.push(`LP ${c.slug} 生成失敗: ${e.message}`); } });
  INTL_BUILDERS.forEach((b) => { try { wr(b.path, lpBuyIntl(D, b.lang)); } catch (e) { log.push(`LP ${b.path} 生成失敗: ${e.message}`); } });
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
    type: '', land: null, bldg: null, areaText: m ? m[1] + '㎡' : '', note: s.desc || '', hitokoto: '', caseNo: s.caseNo || '', title: s.title || '',
    tags: [], listDate: '' };
}
module.exports.normalizeResults = normalizeResults;
module.exports.seedEntry = seedEntry;
