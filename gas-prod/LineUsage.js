// =============================================
// LineUsage.js ― LINE利用カテゴリ記録 2026-12-21
// 記録項目は日付・カテゴリ・段階のみ。利用者ID・氏名・送信文・回答内容は記録しない。
// 個人を特定できる情報を含まないため、既存応答・確認リストの流れは変更しない（記録追加のみ）。
// 集計: シート「LINE利用ダッシュボード」（COUNTIFS式で自動集計、0件カテゴリも表示）
// 記録開始日はログ最古日付（記録開始前の件数は推定・補完しない）。
// =============================================

var LINE_USAGE_CATEGORIES_ = [
'確認リスト_実家じまい',
'確認リスト_共有名義',
'確認リスト_選択',
'手数料応答',
'メニュー_相談したいです',
'メニュー_査定したい',
'メニュー_相場を調べる',
'メニュー_売却の手順',
'メニュー_口コミ',
'キーワード_consult',
'キーワード_market_howto',
'キーワード_district_report',
'キーワード_tax',
'キーワード_inherit',
'キーワード_akiya',
'キーワード_hours',
'キーワード_place',
'キーワード_flow',
'キーワード_review',
'キーワード_company',
'キーワード_registration',
'キーワード_boundary',
'キーワード_dispute',
'キーワード_assess',
'キーワード_greeting',
'キーワード_thanks',
'キーワード_fallback',
'キーワード_cta_kaitai',
'キーワード_cta_houki',
'キーワード_cta_urenai',
'キーワード_cta_bank',
'キーワード_cta_nimotsu',
'キーワード_cta_saikenchiku',
'キーワード_cta_enpou',
'キーワード_cta_konkyo',
'キーワード_cta_tokurei'
];

// category: 上記いずれか / stage: '開始' | '途中' | '完了'
// ログ失敗で会話・webhook応答を止めない（全て握る）。
function lineUsageLog_(category, stage) {
try {
if (LINE_USAGE_CATEGORIES_.indexOf(category) < 0) return;
if (['開始', '途中', '完了'].indexOf(stage) < 0) return;
var ss = SpreadsheetApp.openById(SS_ID);
var sh = ss.getSheetByName('LINE利用カテゴリ');
if (!sh) {
sh = ss.insertSheet('LINE利用カテゴリ');
sh.appendRow(['日付', 'カテゴリ', '段階']);
try { sh.setFrozenRows(1); } catch (e) {}
lineUsageDashboardSetup_(ss);
}
var today = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');
sh.appendRow([today, category, stage]);
} catch (e) { Logger.log('line usage log: ' + e.message); }
}

// ダッシュボードシート作成（式のみ。値はログから自動集計）
function lineUsageDashboardSetup_(ss) {
try {
var dash = ss.getSheetByName('LINE利用ダッシュボード');
if (dash) return;
dash = ss.insertSheet('LINE利用ダッシュボード');
dash.getRange('A1').setValue('LINE利用状況（カテゴリ・段階・日付のみ記録。個人情報なし）');
dash.getRange('A2').setValue('記録開始日');
dash.getRange('B2').setFormula('=IF(COUNTA(\'LINE利用カテゴリ\'!A2:A)=0,"未開始",MIN(\'LINE利用カテゴリ\'!A2:A))');
dash.getRange('A3').setValue('更新は自動（式集計）');
var head = ['カテゴリ', '開始', '途中', '完了', '完了率（完了÷開始）'];
dash.getRange(5, 1, 1, head.length).setValues([head]);
for (var i = 0; i < LINE_USAGE_CATEGORIES_.length; i++) {
var row = 6 + i;
var cat = LINE_USAGE_CATEGORIES_[i];
dash.getRange(row, 1).setValue(cat);
['開始', '途中', '完了'].forEach(function (stage, j) {
dash.getRange(row, 2 + j).setFormula(
'=COUNTIFS(\'LINE利用カテゴリ\'!$B:$B,$A' + row + ',\'LINE利用カテゴリ\'!$C:$C,"' + stage + '")');
});
dash.getRange(row, 5).setFormula('=IF(B' + row + '=0,"-",D' + row + '/B' + row + ')');
dash.getRange(row, 5).setNumberFormat('0%');
}
try { dash.setFrozenRows(5); dash.autoResizeColumns(1, 5); } catch (e) {}
} catch (e2) { Logger.log('line usage dashboard: ' + e2.message); }
}

// テスト用: テスト環境でのみ手動実行する想定。本番集計に混ぜないため
// 本番では呼ばないこと。戻り値で記録内容を確認できる。
function lineUsageTest_() {
lineUsageLog_('確認リスト_実家じまい', '開始');
lineUsageLog_('確認リスト_実家じまい', '途中');
lineUsageLog_('確認リスト_実家じまい', '完了');
lineUsageLog_('手数料応答', '完了');
lineUsageLog_('メニュー_口コミ', '完了');
var ss = SpreadsheetApp.openById(SS_ID);
var sh = ss.getSheetByName('LINE利用カテゴリ');
var last = sh.getLastRow();
return sh.getRange(Math.max(1, last - 4), 1, Math.min(5, last), 3).getValues()
.map(function (r) { return r.join(' | '); }).join('\n');
}
