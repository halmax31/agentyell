// =============================================
// Assess.js ― HPのAI査定(即時査定API)
//   統計キャッシュで査定 → 安全範囲チェック → 範囲外なら金額を出さず「担当者が個別にご連絡」
//   メールアドレスの入力があれば、案件DBに登録してメールを送る
//   ※ 査定ログは logAssessmentToSheet_ でスプレッドシートに一本化(2026-12-12 Supabase二重保存廃止)
// =============================================

var COND_COEFF = { '新築': 1.1, '良好': 1.0, '普通': 0.9, '要修繕': 0.75, 'ボロボロ': 0.6 };

// シートに書く文字列を無害にする(先頭が = + - @ のとき、数式として実行されないようにする)
function cell_(v) { return typeof v === 'string' ? safeCell_(v) : v; }

// 「兵庫県川西市」「大阪府大阪市 + 淀川区」などを、取引データの表記(市区町村名・地区名)に合わせる
function normalizeArea_(rawCity, rawDistrict) {
  var city = String(rawCity || '').replace(/^(北海道|東京都|京都府|大阪府|.{2,3}県)/, '').trim();
  // 郵便番号検索は「川辺郡猪名川町」と郡名付きで返すが、統計データは「猪名川町」。郡名を除いて合わせる(2026-12-12 猪名川町で査定が弾かれた件)
  city = (typeof normalizeCity_ === 'function') ? normalizeCity_(city) : city.replace(/^.{1,5}郡(?=.+[町村]$)/, '');
  var dist = String(rawDistrict || '').trim();
  var m = dist.match(/^(.+?区)(.*)$/);
  if (m && /市$/.test(city)) { city = city + m[1]; dist = m[2]; }
  var dm = dist.match(/^[^\d０-９\-－\s]+/);
  dist = dm ? dm[0].replace(/[一二三四五六七八九十]+丁目$/, '') : '';
  return { city: city, district: dist };
}

// 結果の妥当性チェック。問題があれば理由(文字列)を返す。問題なしは ''
function assessSanity_(r, land) {
  var L = assessLimits_();
  if (!r) return 'no_data';
  if (!(land > 0)) return 'no_land_area';
  var minN = r.level === 'city' ? L.minCitySamples : L.minSamples;
  if (!(r.samples >= minN)) return 'few_samples';
  if (!(r.unitPrice >= L.minUnit && r.unitPrice <= L.maxUnit)) return 'unit_out_of_range';
  if (!(r.amount >= L.minAmount && r.amount <= L.maxAmount)) return 'amount_out_of_range';
  if (!(r.lower > 0) || r.upper / r.lower > L.maxSpread) return 'spread_too_wide';
  return '';
}

// 査定の本体。戻り値 {ok, reason, result, area}
function runAssessment_(rawCity, rawDistrict, land, bldg, age, cond) {
  var area = normalizeArea_(rawCity, rawDistrict);
  var r = null;
  try { r = quickAssessFromStats(area.city, area.district, land, bldg, age); }
  catch (e) { Logger.log('runAssessment_: ' + e.message); }
  if (r) {
    var k = COND_COEFF[cond];
    if (k && k !== 1) {
      r.amount = Math.round(r.amount * k / 10000) * 10000;
      r.lower  = Math.round(r.lower  * k / 10000) * 10000;
      r.upper  = Math.round(r.upper  * k / 10000) * 10000;
    }
  }
  var reason = assessSanity_(r, land);
  return { ok: !reason, reason: reason, result: reason ? null : r, area: area };
}

// 旧名の互換(onFormSubmit が使う)
function quickAssessFromCache(city, district, land, bldg, age) {
  var o = runAssessment_(city, district, land, bldg, age, '');
  return o.ok ? o.result : null;
}

// 氏名は、フォームでは任意入力。未入力の案件には、この印を入れる(メールの宛名や書類では「お客様」と扱う)
var NO_NAME_ = '（氏名未入力）';
function nameMissing_(n) { var s = String(n || '').trim(); return !s || s === NO_NAME_ || s === '氏名未入力'; }
function honorific_(n) { return nameMissing_(n) ? 'お客様' : String(n).trim() + ' 様'; }


// ---------- 営業検知(2026-12-20) ----------
// 査定フォーム備考欄への営業文投入対策。弱いシグナル単独では止めず複合条件で判定し、
// 営業疑いは案件登録・メール・社内通知をせずログに理由付きで残すだけにする。
function salesSuspect_(name, note, cityRaw, addr) {
  var text = String(name || '') + '\n' + String(note || '');
  var strong = ['無料コンサルティング','無料コンサル','成果報酬','集客','見込み客','リード獲得','営業代行','テレアポ',
    '営業のご案内','サービスのご案内','ご提案させて','弊社','当社サービス','導入事例','ホームページ制作','Web制作','ウェブサイト制作',
    'SEO対策','広告運用','サポート終了','PHP','M&A','事業承継','経営者様','会社の価値','一括査定サイト','送客','反響獲得'];
  var medium = ['株式会社','有限会社','合同会社','営業','ご紹介','ご提案','キャンペーン','無料相談会','セミナー','資料をお送り','お打ち合わせ'];
  var reasons = [], score = 0, strongHits = 0;
  strong.forEach(function (w) { if (text.indexOf(w) >= 0) { strongHits++; score += 2; reasons.push('強:' + w); } });
  medium.forEach(function (w) { if (text.indexOf(w) >= 0) { score += 1; reasons.push('弱:' + w); } });
  var company = /(株式会社|有限会社|合同会社)/.test(text);
  // 物件所在地の都道府県が関西2府4県以外なら圏外シグナル(単独では止めない)
  var prefM = String(cityRaw || '').match(/^(北海道|東京都|京都府|大阪府|.{2,3}県)/);
  var outArea = !!(prefM && !/^(兵庫県|大阪府|京都府|奈良県|滋賀県|和歌山県)$/.test(prefM[1]));
  if (outArea) { score += 1; reasons.push('圏外:' + prefM[1]); }
  var suspect = score >= 4 || (strongHits >= 1 && (company || outArea)) || strongHits >= 2;
  return { suspect: suspect, score: score, reasons: reasons };
}

// ---------- 即時査定API ----------
function assessApi_(p) {
  var cd = String(p.cityDistrict || ''), sep = cd.indexOf('_');
  var cityRaw = sep > 0 ? cd.substring(0, sep) : cd;
  var distRaw = sep > 0 ? cd.substring(sep + 1) : '';
  var land = parseFloat(p.land) || 0, bldg = parseFloat(p.bldg) || 0, age = parseFloat(p.age) || 0;
  // 公開フォームからの入力。改行などの制御文字を除き、長さを制限する(シートやメールの件名を壊されないように)
  var clean = function (s, n) { return String(s || '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n); };
  var name = clean(p.name, 100), email = clean(p.email, 254);
  var tel = clean(p.tel, 30), addr = clean(p.addr, 200);
  var type = clean(p.type, 20), cond = clean(p.cond, 20), struct = clean(p.struct, 30);
  // 備考・ご相談内容(固定資産税チェッカー結果の引き継ぎ含む)。改行は残し、その他の制御文字を除く
  var note = String(p.note || '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ').trim().slice(0, 1000);
  // 動作確認用: test=1 は案件登録・メール送信・社内通知を一切せず、ログに「テスト」と残すだけ
  // （2026-12-13: 本番確認の査定が査定数に混入し実反響と誤認したため。集計側でも除外する）
  var isTest = String(p.test || '') === '1';

  var o;
  try { o = runAssessment_(cityRaw, distRaw, land, bldg, age, cond); }
  catch (e) { Logger.log('assess exception: ' + e.message); o = { ok: false, reason: 'exception', result: null, area: { city: cityRaw, district: distRaw } }; }
  // マンション（区分所有）は土地統計ベースの即時査定が成立しない（土地面積の入力が持分と無関係で金額が大きく狂う）ため、金額を出さず個別対応にする
  if (type === 'マンション' && o.result) { o = { ok: false, reason: 'condo_manual', result: null, area: o.area }; }
  var res = o.result;
  var amount = res ? res.amount : 0, lower = res ? res.lower : 0, upper = res ? res.upper : 0;

  var sales = salesSuspect_(name, note, cityRaw, addr);
  var caseId = null, emailSent = false;
  // 同じ宛先は1時間に3件まで、全体は1時間に60件まで。これを超えた分は、案件の登録もメール送信もしない(連投・荒らし対策)
  // (査定ログには残るので、取りこぼしは分かる)
  if (!isTest && !sales.suspect && email && validEmail_(email) && allowEmail_(email)) {
    try {
      caseId = saveQuickAssessCase_(o.area.city, o.area.district, addr, land, bldg, age, type, struct, cond, name, email, tel, amount, lower, upper, note);
    } catch (e) { Logger.log('saveCase: ' + e.message); }
    try {
      var refillUrl = buildRefillUrl_(caseId || '-', { name: name, email: email, tel: tel, addr: addr, city: o.area.city + o.area.district, type: type, land: land, bldg: bldg, age: age, struct: struct, cond: cond });
      sendReceptionEmail(email, name, o.area.city + o.area.district, amount, lower, upper, caseId || '-', note || null, refillUrl);
      emailSent = true;
    } catch (e) { Logger.log('mail: ' + e.message); }
    try { sendAdminNotice_(name, email, tel, addr, o.area.city + o.area.district, amount, caseId, note); } catch (e) {}
  }
  try {
    logAssessmentToSheet_(cityRaw + '_' + distRaw, land, bldg, age, struct, cond, type, amount, lower, upper,
      name, email, tel, addr, caseId, isTest ? 'テスト' : (sales.suspect ? '営業疑い' : !!email),
      sales.suspect ? ((o.reason ? o.reason + '/' : '') + 'sales_suspect:' + sales.reasons.join(',')) : o.reason, note);
  } catch (e) { Logger.log('log: ' + e.message); }

  if (sales.suspect && email && validEmail_(email)) emailSent = true;
  if (!o.ok) {
    return { success: false, error: 'individual', reason: o.reason, district: o.area.city + o.area.district,
             emailSent: emailSent, caseId: caseId };
  }
  return { success: true, aiAmount: amount, aiLower: lower, aiUpper: upper, samples: res.samples,
           district: o.area.city + (res.level === 'city' ? '' : o.area.district), unitPrice: res.unitPrice,
           precScore: parseInt(p.precScore) || 0, emailSent: emailSent, caseId: caseId,
           timestamp: new Date().toISOString() };
}

function validEmail_(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 254; }

// メール送信の濫用対策: 同じ宛先は1時間に3通まで、全体は1時間に60通まで
function allowEmail_(email) {
  var cache = CacheService.getScriptCache();
  var kEmail = 'mail_' + Utilities.base64EncodeWebSafe(email.toLowerCase()).substring(0, 60);
  var n = parseInt(cache.get(kEmail) || '0'), all = parseInt(cache.get('mail_all') || '0');
  if (n >= 3 || all >= 60) return false;
  cache.put(kEmail, String(n + 1), 3600);
  cache.put('mail_all', String(all + 1), 3600);
  return true;
}

// 案件DBに登録(ID採番は排他制御)。フォルダは案件を開いたときに作る(HPの待ち時間を短くするため)
var CASE_COL_NOTE_ = 48; // AV:備考・ご相談内容
function saveQuickAssessCase_(city, district, addr, land, bldg, age, type, struct, cond, name, email, tel, amount, lower, upper, note, status) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = SpreadsheetApp.openById(SS_ID).getSheetByName('案件DB');
    if (!sh) { setupCaseDB(); sh = SpreadsheetApp.openById(SS_ID).getSheetByName('案件DB'); }
    var ids = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues() : [];
    var maxN = 0;
    ids.forEach(function (r) { var n = parseInt(r[0]) || 0; if (n > maxN) maxN = n; });
    var caseId = String(maxN + 1).padStart(3, '0');
    // 公開フォームの入力は、「=」「+」「-」「@」で始まると、シートが数式として実行するため、cell_ で無害にする
    if (!sh.getRange(1, CASE_COL_NOTE_).getValue()) sh.getRange(1, CASE_COL_NOTE_).setValue('AV:備考・ご相談内容');
    if (typeof CASE_COL_LINE_STATUS_ !== 'undefined') {
      if (!sh.getRange(1, CASE_COL_LINE_STATUS_).getValue()) sh.getRange(1, CASE_COL_LINE_STATUS_).setValue('AW:LINE追加状態');
      if (!sh.getRange(1, CASE_COL_CATEGORY_).getValue()) sh.getRange(1, CASE_COL_CATEGORY_).setValue('AX:顧客区分');
      customerDbApplyCaseDropdowns_(sh);
    }
    var row = new Array(typeof CASE_COL_CATEGORY_ !== 'undefined' ? CASE_COL_CATEGORY_ : CASE_COL_NOTE_).fill('');
    row[0] = caseId; row[1] = new Date();
    row[2] = cell_(nameMissing_(name) ? NO_NAME_ : name); row[3] = cell_(tel); row[4] = cell_(email);
    row[5] = cell_(city); row[6] = cell_(district); row[7] = cell_(addr);
    row[8] = land || ''; row[9] = bldg || ''; row[10] = age || '';
    row[11] = cell_(struct || type || ''); row[15] = cell_(cond || '');
    row[16] = amount; row[17] = lower; row[18] = upper;
    row[21] = status || 'AI査定完了';
    row[31] = cell_(caseId + '_' + (name || '氏名未入力') + '_' + (district || city));
    row[CASE_COL_NOTE_ - 1] = cell_(note || '');
    if (typeof CASE_COL_LINE_STATUS_ !== 'undefined') {
      var custInfo = (typeof customerDbInfoFor_ === 'function')
        ? customerDbInfoFor_(customerDbLookupMap_(), '', email, '') : null;
      row[CASE_COL_LINE_STATUS_ - 1] = custInfo ? custInfo.lineStatus : '未連携';
      row[CASE_COL_CATEGORY_ - 1] = custInfo ? custInfo.category : '売主';
    }
    sh.appendRow(row);
    return caseId;
  } finally { lock.releaseLock(); }
}

// 案件のDriveフォルダが無ければ作って、案件DBに書き戻す
function ensureCaseFolder_(detail) {
  if (!detail || detail.folderId) return detail;
  var id = createCaseFolder(detail.id, detail.name, detail.district || detail.city);
  var sh = SpreadsheetApp.openById(SS_ID).getSheetByName('案件DB');
  var rows = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i][0]) === String(detail.id)) { sh.getRange(i + 2, 23).setValue(id); break; }
  }
  detail.folderId = id;
  return detail;
}

// 全査定のログ(問い合わせ有無に関わらず)
function logAssessmentToSheet_(cityDistrict, land, bldg, age, struct, cond, type, amount, lower, upper,
                               name, email, tel, addr, caseId, isInquiry, reason, note) {
  var ss = SpreadsheetApp.openById(SS_ID);
  var sheet = ss.getSheetByName('AI査定フォーム回答ログ');
  if (!sheet) {
    sheet = ss.insertSheet('AI査定フォーム回答ログ');
    var headers = ['タイムスタンプ', '問い合わせ有無', '市区町村_地区', '土地面積(㎡)', '建物面積(㎡)', '築年数',
      '構造', '状態', '種別', 'AI査定額', 'AI下限', 'AI上限', '氏名', 'メール', '電話', '住所', '案件番号', '判定', '備考・ご相談内容'];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setBackground('#1a73e8').setFontColor('#ffffff').setFontWeight('bold');
    sheet.setFrozenRows(1);
  } else {
    if (!sheet.getRange(1, 18).getValue()) sheet.getRange(1, 18).setValue('判定');
    if (sheet.getRange(1, 17).getValue() === 'recordId') sheet.getRange(1, 17).setValue('案件番号');
    if (!sheet.getRange(1, 19).getValue()) sheet.getRange(1, 19).setValue('備考・ご相談内容');
  }
  sheet.appendRow([new Date(), typeof isInquiry === 'string' ? isInquiry : (isInquiry ? '問い合わせ' : 'サイレント'), cell_(cityDistrict), land, bldg, age,
    cell_(struct), cell_(cond), cell_(type), amount || '', lower || '', upper || '', cell_(name || ''), cell_(email || ''), cell_(tel || ''), cell_(addr || ''),
    cell_(caseId || ''), reason ? ('個別対応:' + reason) : 'OK', cell_(note || '')]);
}


// ---------- 空き家管理の相談フォーム ----------
// 指定法人としての受付ではなく、所有者等との契約に基づく民間サービスの相談として案件DBへ登録する。
// 入力内容は備考列(AV)に構造化して保存し、社内通知にも載せる。
function submitManagementInquiry_(b) {
  b = b || {};
  if (String(b.website || '') !== '' || !(parseFloat(b.elapsed) >= 2500)) return { ok: true };
  var clean = function (v, n) { return String(v || '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n); };
  var location = clean(b.location, 200);
  var condition = clean(b.condition, 100);
  var services = Array.isArray(b.services) ? b.services.map(function (v) { return clean(v, 60); }).filter(Boolean).slice(0, 8) : [clean(b.services, 200)].filter(Boolean);
  var name = clean(b.name, 100), email = clean(b.email, 254), tel = clean(b.tel, 30);
  var preferred = clean(b.preferred, 30);
  var noteText = String(b.note || '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ').trim().slice(0, 500);
  if (!location) return { ok: false, error: 'invalid', field: 'location' };
  if (!condition) return { ok: false, error: 'invalid', field: 'condition' };
  if (!services.length) return { ok: false, error: 'invalid', field: 'services' };
  if (email && !validEmail_(email)) return { ok: false, error: 'invalid', field: 'email' };
  var telDigits = tel.replace(/[^0-9]/g, '');
  if (tel && !/^0\d{9,10}$/.test(telDigits)) return { ok: false, error: 'invalid', field: 'tel' };
  if (!email && !telDigits) return { ok: false, error: 'invalid', field: 'contact' };
  if (email && !allowEmail_(email)) return { ok: false, error: 'rate_limited' };

  var note = '【空き家管理の相談】相談だけでもOKのページから受付（管理契約の申込ではありません）\n' +
    '物件所在地：' + location + '\n' +
    '現在の状態：' + condition + '\n' +
    '希望する管理内容：' + services.join('、') + '\n' +
    '連絡希望：' + (preferred || '指定なし') +
    (noteText ? '\n備考：' + noteText : '');
  note = note.slice(0, 1000);

  var caseId = saveQuickAssessCase_('', '', location, 0, 0, 0, '空き家管理相談', '', condition,
    name, email, tel, 0, 0, 0, note, '空き家管理相談');
  try {
    GmailApp.sendEmail(MAIL_FROM, '[空き家管理の相談] ' + location,
      '空き家管理の相談が届きました。相談だけでもOKの受付で、管理契約の申込ではありません。\n\n' +
      '■ お客様\n氏名：' + (name || '─') + '\nメール：' + (email || '─') + '\n電話：' + (tel || '─') + '\n連絡希望：' + (preferred || '指定なし') + '\n\n' +
      '■ 物件・希望内容\n' + note + '\n\n案件番号：' + caseId + '\n備考は案件DBのAV列に保存済みです。',
      { from: MAIL_FROM, name: 'AGEnt-YeLL' });
  } catch (e) { Logger.log('management notice: ' + e.message); }
  if (email) {
    try {
      GmailApp.sendEmail(email, '【AGEnt-YeLL】空き家管理のご相談を受け付けました',
        honorific_(name) + '\n\nAGEnt-YeLL（エージェントエール）です。空き家管理のご相談を受け付けました。\n' +
        'これは管理契約のお申込みではなく、相談の受付です。内容を確認し、担当者よりご連絡いたします。\n\n' +
        '■ ご相談内容\n' + note + '\n\n' +
        '※当社は空家等管理活用支援法人の指定を受けていません。管理を行う場合は、所有者等との合意・契約に基づく民間サービスとして、範囲と料金を事前に確認します。\n\n' +
        '合同会社エージェントエール\n〒666-0017 兵庫県川西市火打1-20-10-1105\nTEL 072-702-8043',
        { from: MAIL_FROM, name: '合同会社エージェントエール', replyTo: MAIL_FROM });
    } catch (e) { Logger.log('management reception: ' + e.message); }
  }
  return { ok: true, caseId: caseId };
}
