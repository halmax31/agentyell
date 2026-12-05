/*
 * 成約実績の「事情タグ」判定 — /results/・トップの実績ストリップ・各LP で共通に使う。
 * ここを1か所にしているのは、ページごとに件数がずれないようにするため（LP指示書 LP3 完成条件）。
 *
 * 判定の根拠は「実データに書かれている事実」だけ:
 *   - note（スプレッドシート「個別の事情」欄）に、そのキーワードが実際に含まれているか
 *   - 数値で定義できるもの（狭小地＝土地面積50㎡未満、築古＝建築年1985年以前）は数値で判定
 *     ※ 建築年（builtYear）は 2026-12-05 時点の ?api=results に含まれない。API が返すようになれば自動で効く。
 * 文中に無い事情・数値が無い事情は付けない（推測でタグを付けない）。
 */

// wakeari: 「訳あり・売りにくい条件」に数えるか（リフォームは事情ではなく対応なので数えない）
const TAG_RULES = [
  { id: 'saikenchiku', label: '再建築不可', wakeari: true, test: (r, n) => n.includes('再建築不可') },
  { id: 'chosei', label: '市街化調整区域', wakeari: true, test: (r, n) => n.includes('調整区域') },
  { id: 'mudoro', label: '無道路地', wakeari: true, test: (r, n) => n.includes('無道路地') },
  { id: 'shido', label: '私道負担', wakeari: true, test: (r, n) => n.includes('私道負担') },
  { id: 'kyosho', label: '狭小地', wakeari: true, test: (r, n) => n.includes('狭小地') || (Number(r.land) > 0 && Number(r.land) < 50) },
  { id: 'chikko', label: '築古', wakeari: true, test: (r) => Number(r.builtYear) > 0 && Number(r.builtYear) <= 1985 },
  { id: 'lifeline', label: 'ライフラインなし', wakeari: true, test: (r, n) => n.includes('ライフラインなし') },
  { id: 'kuikigai', label: '都市計画区域外', wakeari: true, test: (r, n) => n.includes('都市計画区域外') },
  { id: 'henkei', label: '変形地', wakeari: true, test: (r, n) => n.includes('変形') },
  { id: 'kokuchi', label: '告知事項あり', wakeari: true, test: (r, n) => n.includes('告知事項') },
  { id: 'sozoku', label: '相続', wakeari: true, test: (r, n) => n.includes('相続') },
  { id: 'akiya', label: '空き家', wakeari: true, test: (r, n) => n.includes('空き家') },
  { id: 'shakuchi', label: '借地', wakeari: true, test: (r, n) => n.includes('借地') },
  { id: 'jiko', label: '事故物件', wakeari: true, test: (r, n) => n.includes('事故物件') },
  { id: 'enpo', label: '遠方在住', wakeari: false, test: (r, n) => n.includes('遠方') },
  { id: 'reform', label: 'リフォームあり', wakeari: false, test: (r, n) => /リフォーム(あり|済)/.test(n) },
];

const noteOf = (r) => String((r && (r.note != null ? r.note : r.desc)) || '');

// r: { note, land, builtYear, ... } → 該当タグの配列
function tagsOf(r) {
  const n = noteOf(r);
  return TAG_RULES.filter((t) => t.test(r || {}, n));
}
const tagLabels = (r) => tagsOf(r).map((t) => t.label);
const isWakeari = (r) => tagsOf(r).some((t) => t.wakeari);

// 件数集計: [{id,label,wakeari,count,items}]（0件のタグは返さない）
function countTags(list) {
  return TAG_RULES.map((t) => {
    const items = (list || []).filter((r) => t.test(r, noteOf(r)));
    return { id: t.id, label: t.label, wakeari: t.wakeari, count: items.length, items };
  }).filter((x) => x.count > 0);
}

module.exports = { TAG_RULES, tagsOf, tagLabels, isWakeari, countTags };
