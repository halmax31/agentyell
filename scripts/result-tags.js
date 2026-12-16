/*
 * 成約実績の「事情タグ」判定 — /results/・トップの実績ストリップ・各LP で共通に使う。
 * ここを1か所にしているのは、ページごとに件数がずれないようにするため（LP指示書 LP3 完成条件）。
 *
 * 判定の根拠は「実データに書かれている事実」だけ:
 *   - note（スプレッドシート「個別の事情」欄）に、そのキーワードが実際に含まれているか
 *   - 築古だけは数値で判定する（建築年1985年以前。builtYear は ?api=results が返す）
 * 文中に無い事情・数値が無い事情は付けない（推測でタグを付けない）。
 *
 * ※ 「訳あり件数」の集計（isWakeari）は、従来ページ（トップ実績ストリップ・/results/）の
 *   表示数字を変えないため、従来定義（note 内キーワード7種のみ）のまま据え置く。
 *   TAG_RULES 側の広い条件タグ（調整区域・無道路地・築古など）は LP の条件別内訳表示専用で、
 *   集計の「訳あり○件」には数えない。広い定義への切替はユーザー判断待ち（2026-12-06）。
 */

// wakeari: 「訳あり・売りにくい条件」に数えるか（リフォームは事情ではなく対応なので数えない）
// キーワードの直後に否定が続く言及（「相続ではない」「告知事項なし」等）は、その事情が
// 無いことの記載なのでタグにしない。単純な部分一致だと件数が水増しされる(2026-12-16 同型精査)。
const NEG_AFTER = /^(?:ではなく|ではない|じゃない|でない|ではありません|じゃありません|なし|無し|ありません|には当たらない|に当たらない|該当しない|該当なし)/;
function hasKw(n, kw) {
  let i = n.indexOf(kw);
  while (i >= 0) {
    if (!NEG_AFTER.test(n.slice(i + kw.length, i + kw.length + 10))) return true;
    i = n.indexOf(kw, i + kw.length);
  }
  return false;
}
const TAG_RULES = [
  { id: 'saikenchiku', label: '再建築不可', wakeari: true, test: (r, n) => hasKw(n, '再建築不可') },
  { id: 'chosei', label: '市街化調整区域', wakeari: true, test: (r, n) => hasKw(n, '調整区域') },
  { id: 'mudoro', label: '無道路地', wakeari: true, test: (r, n) => hasKw(n, '無道路地') },
  { id: 'shido', label: '私道負担', wakeari: true, test: (r, n) => hasKw(n, '私道負担') },
  { id: 'kyosho', label: '狭小地', wakeari: true, test: (r, n) => hasKw(n, '狭小地') },
  { id: 'chikko', label: '築古', wakeari: true, test: (r) => Number(r.builtYear) > 0 && Number(r.builtYear) <= 1985 },
  { id: 'lifeline', label: 'ライフラインなし', wakeari: true, test: (r, n) => hasKw(n, 'ライフラインなし') },
  { id: 'kuikigai', label: '都市計画区域外', wakeari: true, test: (r, n) => hasKw(n, '都市計画区域外') },
  { id: 'henkei', label: '変形地', wakeari: true, test: (r, n) => hasKw(n, '変形') },
  { id: 'kokuchi', label: '告知事項あり', wakeari: true, test: (r, n) => hasKw(n, '告知事項') },
  // 「現況確認済み」のような現況の言及だけでは現況渡しとは言えないため、渡し方を示す語に限る
  { id: 'genkyo', label: '現況渡し', wakeari: true, test: (r, n) => hasKw(n, '現況渡し') || hasKw(n, '現況のまま') || hasKw(n, '現状有姿') || hasKw(n, '現況有姿') },
  { id: 'sozoku', label: '相続', wakeari: true, test: (r, n) => hasKw(n, '相続') },
  { id: 'akiya', label: '空き家', wakeari: true, test: (r, n) => hasKw(n, '空き家') },
  { id: 'shakuchi', label: '借地', wakeari: true, test: (r, n) => hasKw(n, '借地') },
  { id: 'jiko', label: '事故物件', wakeari: true, test: (r, n) => hasKw(n, '事故物件') },
  { id: 'enpo', label: '遠方在住', wakeari: false, test: (r, n) => hasKw(n, '遠方') },
  { id: 'reform', label: 'リフォームあり', wakeari: false, test: (r, n) => hasKw(n, 'リフォームあり') || hasKw(n, 'リフォーム済') },
];

const noteOf = (r) => String((r && (r.note != null ? r.note : r.desc)) || '');

// r: { note, land, builtYear, ... } → 該当タグの配列
// 構造化タグ（r.tags = 条件タグのラベル配列、APIが返す）があればそれを優先する。
// ただし築古（chikko）だけはラベルに無くても builtYear<=1985 の数値判定で補う。
// r.tags が無い・空の場合は従来のキーワード判定（後方互換）。
function tagsOf(r) {
  r = r || {};
  if (Array.isArray(r.tags) && r.tags.length) {
    return TAG_RULES.filter((t) => {
      if (t.id === 'chikko') return t.test(r, noteOf(r));
      return r.tags.includes(t.label);
    });
  }
  const n = noteOf(r);
  return TAG_RULES.filter((t) => t.test(r, n));
}
const tagLabels = (r) => tagsOf(r).map((t) => t.label);

// 「訳あり・売りにくい条件の実績 ○件」の集計は従来定義のまま（note 内キーワード7種のみ）。
// TAG_RULES の広いタグ（調整区域・無道路地・築古…）は集計に入れない（表示数字を変えないため）。
const LEGACY_WAKEARI = ['再建築不可', '相続', '空き家', '私道負担', '狭小地', '借地', '事故物件'];
const isWakeari = (r) => LEGACY_WAKEARI.some((k) => hasKw(noteOf(r), k));

// 件数集計: [{id,label,wakeari,count,items}]（0件のタグは返さない）
function countTags(list) {
  return TAG_RULES.map((t) => {
    const items = (list || []).filter((r) => tagsOf(r).some((x) => x.id === t.id));
    return { id: t.id, label: t.label, wakeari: t.wakeari, count: items.length, items };
  }).filter((x) => x.count > 0);
}

module.exports = { TAG_RULES, tagsOf, tagLabels, isWakeari, countTags };
