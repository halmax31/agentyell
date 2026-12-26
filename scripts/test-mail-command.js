// MailCommand.js ローカル検証（GASスタブ）: node scripts/test-mail-command.js
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const sheets = {};
function mkSheet(name) {
return { name, rows: [],
getLastRow() { return this.rows.length;},
getRange(r, c, nr, nc) { const self = this; return {
setValues(v) { v.forEach((row, i) => { self.rows[r - 1 + i] = self.rows[r - 1 + i] || [];
row.forEach((x, j) => self.rows[r - 1 + i][c - 1 + j] = x);});},
getValues() { const out = []; for (let i = 0; i < (nr || 1); i++) { const row = [];
for (let j = 0; j < (nc || 1); j++) row.push((self.rows[r - 1 + i] || [])[c - 1 + j]?? ''); out.push(row);} return out;},
getValue() { return (self.rows[r - 1] || [])[c - 1] ?? ''; },
setValue(v) { self.rows[r - 1] = self.rows[r - 1] || []; self.rows[r - 1][c - 1] = v;}, clearContent() { for(let i=0;i<(nr||1);i++) for(let j=0;j<(nc||1);j++){ if(self.rows[r-1+i]) self.rows[r-1+i][c-1+j]=''; } },
setDataValidation(rule) { self.validations = self.validations || []; self.validations.push({r,c,nr,nc,values:rule&&rule.values}); return this;},
setBackground() { return this;}, setFontColor() { return this;}, setFontWeight() { return this;}};},
appendRow(row) { this.rows.push(row.slice());}, setFrozenRows() {}, setColumnWidth() {}};
}
const sent = [], cases = [], linePushes = [];
let pollThreads = []; const pollLabel = { name: 'AY-CMD処理済' };
const ctx = {
console, Logger: { log() {}}, SS_ID: 'test', MAIL_FROM: 'hello@agentyell.jp',
Utilities: { getUuid: (() => { let n=0; return () => 'abcdef01'+String(++n).padStart(2,'0')+'-4567-89ab-cdef-0123456789ab'; })()},
LockService: { getScriptLock: () => ({ waitLock() {}, tryLock() { return true; }, releaseLock() {}})},
SpreadsheetApp: { openById: () => ({ getSheetByName: n => sheets[n] || null,
insertSheet: n => (sheets[n] = mkSheet(n))}),
newDataValidation: () => { const b = { values: [], requireValueInList(v) { b.values = v; return b; },
setAllowInvalid() { return b; }, setHelpText() { return b; }, build() { return b; } }; return b; }},
GmailApp: { sendEmail: (to, s, t, o) => sent.push({ to, s, t, html: o && o.htmlBody}),
getUserLabelByName: () => pollLabel, createLabel: () => pollLabel,
search: () => pollThreads},
Session: { getEffectiveUser: () => ({ getEmail: () => 'hello@agentyell.jp'})},
CacheService: { getScriptCache: () => { const m = ctx._cache || (ctx._cache = {});
return { get: k => m[k] || null, put: (k, v) => { m[k] = v; } }; }},
MailApp: { sendEmail: o => sent.push({ to: o.to, s: o.subject, t: o.body})},
cell_: v => v, mailFooter_: () => 'FOOTER', mailShell_: h => '<html>' + h + '</html>',
saveQuickAssessCase_: (...a) => { cases.push(a); return '042';},
PropertiesService: { getScriptProperties: () => { const p = ctx._props || (ctx._props = {});
return { getProperty: k => k === 'LINE_ACCESS_TOKEN' ? 'test-token' : (p[k] || null),
setProperty: (k, v) => { p[k] = v; } }; }},
quickAssessFromStats: (city,district,land) => district.includes('データなし') ? null :
({amount: land?12000000:0, lower:10000000, upper:14000000, unitPrice:200000, samples:20, level:district?'district':'city'}),
assessLimits_: () => ({minUnit:5000,maxUnit:1500000,minSamples:5,minCitySamples:30}),
UrlFetchApp: { fetch: (url, o) => {
if (url.includes('/v2/bot/followers/ids')) {
  const ids = ['U'+'1'.repeat(32), 'U'+'2'.repeat(32)];
  return { getResponseCode: () => 200, getContentText: () => JSON.stringify({ userIds: ids }) };
}
if (url.includes('/v2/bot/profile/')) {
  const id = decodeURIComponent(url.split('/').pop());
  if (id === 'U'+'9'.repeat(32)) return { getResponseCode: () => 404, getContentText: () => '{}' };
  return { getResponseCode: () => 200,
    getContentText: () => JSON.stringify({ displayName: '表示名' + id.slice(-2) }) };
}
linePushes.push({ url, body: JSON.parse(o.payload)}); return { getResponseCode: () => 200 };}},
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname + '/../gas-copy/CustomerDb.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync(__dirname + '/../gas-copy/LiffLp.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync(__dirname + '/../gas-copy/MailCommand.js', 'utf8'), ctx);

// 発行→ブロック
const token = ctx.mailCmdIssue_('User@Example.jp', 'sozoku-jikka', 2, ['実家が空き家のままになっている']);
assert.match(token, /^AY[0-9A-Z]{10}$/);
const block = ctx.mailCmdBlock_('件名', token);
assert.ok(block.text.includes('このまま送信ください') && block.text.includes('AY-CMD ' + token + ' SOUDAN'));
assert.ok(block.html.includes('mailto:hello@agentyell.jp') && block.html.includes(encodeURIComponent('')));
assert.ok([...block.html.matchAll(/href="(mailto:[^"]+)"/g)].some(m => decodeURIComponent(m[1]).includes('お名前：')));

// HTMLメールへ埋め込み
block.token = token;
const mail = ctx.lpBuildMail_('sozoku-jikka', 2, ['実家が空き家のままになっている'], block, token);
assert.ok(!mail.html.includes('\uD83E\uDD89') && !mail.text.includes('\uD83E\uDD89'), 'メールに絵文字なし（文字化け防止）');
assert.ok(mail.html.includes('ailekun-mail.png'), 'エールくん画像');
assert.ok(!mail.html.includes('できたら押す'), 'メール内チェックは即送信しない');
assert.ok(![...mail.html.matchAll(/href="(mailto:[^"]+)"/g)].some(m => decodeURIComponent(m[1]).includes('TODO')), 'TODO mailtoなし');
assert.ok(mail.html.includes('押して進捗へ'), 'チェック行タップ案内');
assert.ok(mail.html.includes('href="https://agentyell.jp/progress/?t=' + token + '"'), 'チェック行→進捗ページ');
assert.ok(mail.html.includes('LINE友だち追加してね') && mail.html.includes('https://liff.line.me/2013154328-0TpJdzv3/?progress_token=' + token), 'LINE追加は顧客番号付きLIFF');
assert.ok(!mail.html.includes('mailto:') && !mail.text.includes('AY-CMD'), '相談等のメール送信HTMLなし');
assert.ok(!mail.html.includes('返信はこのまま送信ください') && !mail.html.includes('期限の目安')
  && !mail.html.includes('次の一手') && !mail.html.includes('tel:'), '簡素化: 期限/次の一手/電話なし');
assert.ok(mail.html.indexOf('やることリスト') < mail.html.indexOf('LINE友だち追加してね'), '順序: リスト→LINE追加');
const mailDone = ctx.lpBuildMail_('sozoku-jikka', 2, ['実家が空き家のままになっている','税金がいくらか分からない'], block, token, [0]);
assert.ok(mailDone.html.includes('line-through') && mailDone.html.includes('できたね'), '完了はグレー斜線');
// 進捗ページ: チェックで即送信せず、完了済みdisabled+斜線、一括送信、LINE、相談ボタン
const prog = fs.readFileSync(__dirname + '/../progress/index.html', 'utf8')
  + fs.readFileSync(__dirname + '/../assets/progress.css', 'utf8')
  + fs.readFileSync(__dirname + '/../assets/progress.js', 'utf8');
new Function(fs.readFileSync(__dirname + '/../assets/progress.js', 'utf8')); // 構文エラーで読み込み固まり再発防止
assert.ok(prog.includes('checked disabled') && prog.includes('line-through'), '進捗ページ完了表示');
assert.ok(prog.includes('進捗をまとめて送る') && prog.includes('progress_token'), '進捗ページ一括+LINE');
assert.ok(prog.indexOf('id="send"') < prog.indexOf('相談したいときは'), '進捗ページ順序');
assert.ok(!prog.includes('と返信する') && prog.includes('案内が不要な方はこちら'), '送信ボタン重なり整理・停止は小リンク');
assert.ok(prog.includes('max-width:680px') && prog.includes('font-size:25px'), '進捗ページ拡大');
assert.ok(prog.includes('qrbox') && prog.includes('M_181zlaqz'), 'PC QR表示');
const lpHtml = fs.readFileSync(__dirname + '/../lp-ad/sozoku-jikka/index.html', 'utf8');
assert.ok(lpHtml.includes('当てはまるものを確認する') && lpHtml.includes('id="final-line"') && lpHtml.includes('href="#check"'), '最後はチェックへジャンプとLINE両方');
assert.ok(lpHtml.includes('qrbox') && lpHtml.includes('メールで受け取る'), 'PCはQR+メール+LINE全部');
assert.ok(prog.includes("AY-CMD '+token+'"), 'progress consult cmd');
const liff = fs.readFileSync(__dirname + '/../liff/index.html', 'utf8')
  + fs.readFileSync(__dirname + '/../assets/liff.css', 'utf8')
  + fs.readFileSync(__dirname + '/../assets/liff.js', 'utf8');
new Function(fs.readFileSync(__dirname + '/../assets/liff.js', 'utf8')); // 構文エラーで送信画面固まり再発防止
assert.ok(liff.includes('progress_token') && liff.includes('/progress/?t='), 'LIFF進捗遷移');
assert.ok(liff.indexOf('liff.init') < liff.indexOf("q.get('progress_token')"), 'progress_tokenはliff.init後に読む');
assert.ok(liff.includes('progress_link') && liff.includes('liff.state'), 'LINEひも付け+stateフォールバック');
assert.ok(prog.includes('0TpJdzv3/?progress_token='), '進捗ページLIFF URLはスラッシュ形式');
assert.ok(prog.includes('id="linebtn" disabled') && prog.includes('チェックするとLINEで送れるよ'), 'LINEボタンはチェック前グレー無効');
assert.ok(prog.includes("lb.classList.toggle('on',!!fresh.length)"), '新規チェックでLINE緑有効');
assert.ok(prog.includes('viaLine&&!j.linePushed') && prog.includes('submit(true)'), 'LINE未通知時のみLIFFへ（成功通知の着地）');
assert.ok(prog.includes('LINEにも成功を伝えたよ'), '成功をLINEでも伝えた表示');
// progress_link: LINEひも付け
const linkToken = ctx.mailCmdIssue_('link@example.jp', 'sozoku-jikka', 1, ['実家が空き家のままになっている']);
const linkRes = ctx.mailCmdProgressLink_({token: linkToken, userId: 'U'+'c'.repeat(32)});
assert.ok(linkRes.ok && linkRes.linked && linkRes.linePushed, 'progress_linkで現在ステータス送信');
assert.ok(JSON.stringify(linePushes[linePushes.length-1].body.messages[0]).includes('顧客番号: ' + linkToken), 'LINEへ顧客番号');
assert.strictEqual(linePushes[linePushes.length-1].body.messages[0].type,'flex','LINEは画像付きFlexカード');
assert.ok(JSON.stringify(linePushes[linePushes.length-1].body.messages[0]).includes('progress-card.png'),'管理画面画像');
assert.ok(JSON.stringify(linePushes[linePushes.length-1].body.messages[0]).includes('管理画面で進捗を送る'),'ボタンタップで次へ');
assert.ok(JSON.stringify(linePushes[linePushes.length-1].body.messages[0]).includes('メールは送らず、LINEで連絡するね'),'LINE連携後はメール停止をLINEで連絡');
assert.ok(!ctx.mailCmdProgressLink_({token: linkToken, userId: 'bad'}).ok, 'progress_link bad_user');
const conflictRes = ctx.mailCmdProgressLink_({token: linkToken, userId: 'U'+'e'.repeat(32)});
assert.ok(conflictRes.conflict && !conflictRes.linePushed, '別LINE競合時は進捗を送らない');
assert.ok(prog.includes('AbortController') && prog.includes('もう一度読み込む'), '進捗ページ読み込みタイムアウト+再試行');
assert.ok(!ctx.mailCmdProgressLink_({token: 'AY0000000000', userId: 'U'+'b'.repeat(32)}).ok, 'progress_link bad_token');
assert.ok(liff.includes('lp_mail') && liff.includes('メールで受け取る'), 'LINEエラー時はメールへ');
assert.ok(!/>1\.</.test(mail.html), '番号列挙なし');
const lineText = ctx.lpChecklistText_('sozoku-jikka', 1, ['実家が空き家のままになっている']);
assert.ok(lineText.includes('流入元LP: 相続した実家の整理チェックリスト（sozoku-jikka）'), 'LINEに流入元LP表示');
assert.ok(lineText.includes('次にやることは1つだけ') && lineText.includes('「空き家の管理を決める」から'), 'LINE短文・次の一手のみ');
assert.ok(lineText.length<160 && !lineText.includes('□'), 'LINE文短縮・リスト列挙なし');
// 当てはまった数で項目数が増える＋やる順
const todos3 = ctx.lpTodosFor_(ctx.LP_CHECKLISTS_['sozoku-jikka'],
['遠方で管理に行けない','税金がいくらか分からない','兄弟姉妹と話がまとまっていない']);
assert.strictEqual(todos3.length, 3, '当てはまった数だけ増える');
assert.deepStrictEqual(JSON.parse(JSON.stringify(todos3.map(t=>t.title))), ['相続人を整理する','税金の期限を確認する','遠方の段取りを決める'], 'やる順');
assert.ok(todos3.every(t=>t.title && t.desc), 'タイトル+説明');
const mail3 = ctx.lpBuildMail_('sozoku-jikka', 3,
['遠方で管理に行けない','税金がいくらか分からない','兄弟姉妹と話がまとまっていない'], block, token);
assert.ok(mail3.html.indexOf('相続人を整理する') < mail3.html.indexOf('税金の期限を確認する')
  && mail3.html.indexOf('税金の期限を確認する') < mail3.html.indexOf('遠方の段取りを決める'), 'メールもやる順');
assert.ok(!mail3.html.includes('まず手をつけるなら') && !mail3.html.includes('当てはまったものと、一言'), '重複セクションなし');
assert.ok(!mail.text.includes('AY-CMD') && mail.text.includes('チェックボックスを押すと進捗ページ'));
assert.ok(mail.text.includes('progress_token=' + token), 'テキストも顧客番号付きLINE追加');

// パース
assert.deepStrictEqual(JSON.parse(JSON.stringify(ctx.mailCmdParse_('x' + ctx.mailCmdLine_(token, 'SHIRYO') + 'y'))),
{ token, verb: 'SHIRYO'});
assert.strictEqual(ctx.mailCmdParse_('AY-CMD ' + token + ' HACK'), null);

// 送信者不一致は発火しない
assert.strictEqual(ctx.mailCmdFire_({ token, verb: 'SOUDAN'}, 'evil@example.jp', '', ''), 'mismatch');
assert.strictEqual(cases.length, 0);

// TODO進捗（押せるチェック→記録→確認メール＋hello通知）
assert.deepStrictEqual(JSON.parse(JSON.stringify(ctx.mailCmdParse_(ctx.mailCmdLine_(token, 'TODO1')))), { token, verb: 'TODO1'});
assert.strictEqual(ctx.mailCmdFire_({ token, verb: 'TODO1'}, 'user@example.jp', '', ''), 'todo_done');
assert.strictEqual(ctx.mailCmdFire_({ token, verb: 'TODO1'}, 'user@example.jp', '', ''), 'todo_done');
assert.strictEqual(sheets['メールコマンド'].rows[1][11], '1', '進捗は重複なし');
assert.ok(sent.some(m => m.to === 'hello@agentyell.jp' && /\[進捗\]/.test(m.s)), '父へ進捗通知');
assert.ok(sent.some(m => m.to === 'user@example.jp' && /できたね：進捗 1\/1/.test(m.s)), '本人へ進捗確認（当てはまった1つ分）');

// 資料→相談（案件登録1回）→再相談（重複登録なし）→停止→停止後無効
assert.strictEqual(ctx.mailCmdFire_({ token, verb: 'SHIRYO'}, 'user@example.jp', '', ''), 'doc_sent');
const body = '\nお名前：山田\n電話番号：090-0000-0000';
assert.strictEqual(ctx.mailCmdFire_({ token, verb: 'SOUDAN'}, 'user@example.jp', body, ''), 'accepted');
assert.strictEqual(cases.length, 1); assert.strictEqual(cases[0][9], '山田'); assert.strictEqual(cases[0][16], 'LPメール相談');
assert.strictEqual(ctx.mailCmdFire_({ token, verb: 'DENWA'}, 'user@example.jp', body, ''), 'accepted');
assert.strictEqual(cases.length, 1, '案件は重複登録しない');
assert.strictEqual(ctx.mailCmdFire_({ token, verb: 'STOP'}, 'user@example.jp', '', ''), 'stopped');
assert.ok(sent.some(m => /ご案内を停止しました/.test(m.s) && /この確認メールが最後/.test(m.t || '')), '案内不要時の確認メール');
assert.strictEqual(ctx.mailCmdFire_({ token, verb: 'SOUDAN'}, 'user@example.jp', body, ''), 'stopped_skip');
assert.strictEqual(ctx.mailCmdFire_({ token: 'AY0000000000', verb: 'SOUDAN'}, 'user@example.jp', '', ''), 'unknown');


// --- 進捗管理再設計 ---
// 一括TODOS
const token2 = ctx.mailCmdIssue_('bulk@example.jp','sozoku-jikka',1,[]);
assert.strictEqual(ctx.mailCmdFire_({token:token2,verb:'TODOS'},'bulk@example.jp','できてる番号：1,3,5',''),'todo_done');
assert.strictEqual(sheets['メールコマンド'].rows.find(r=>r[0]===token2)[11],'1,3,5');
// LINE一致: 同じLINEユーザーで再発行しても同じ受付ID、メール追加で同一行
const lt1 = ctx.mailCmdIssue_('','sozoku-jikka',2,[],'U'+'a'.repeat(32));
const lt2 = ctx.mailCmdIssue_('line@example.jp','sozoku-jikka',2,[],'U'+'a'.repeat(32));
assert.strictEqual(lt1,lt2);
const lrow = sheets['メールコマンド'].rows.find(r=>r[0]===lt1);
assert.strictEqual(lrow[2],'line@example.jp'); assert.strictEqual(lrow[13],'LINE+メール');
// 進捗ページAPI 一括更新＋再送信
const pg = ctx.mailCmdProgressGet_({token:token2});
assert.strictEqual(pg.ok,true); assert.deepStrictEqual(JSON.parse(JSON.stringify(pg.done)),[1,3,5]);
const pu = ctx.mailCmdProgressUpdate_({token:token2,done:[1,2,3,4,5,6]});
assert.strictEqual(pu.ok,true); assert.strictEqual(pu.done.length,6); assert.strictEqual(pu.total,6);
assert.ok(sent.some(m=>m.to==='bulk@example.jp'&&/進捗 6\/6/.test(m.s)),'完了で進捗再送信');
// 開封・再開封
ctx.mailCmdOpen_(token2); ctx.mailCmdOpen_(token2);
const brow = sheets['メールコマンド'].rows.find(r=>r[0]===token2);
assert.strictEqual(brow[14],2,'開封回数');
// 顧客管理一覧
assert.ok(sheets['顧客管理一覧'] && sheets['顧客管理一覧'].rows.length>=3,'顧客一覧');
assert.ok(sheets['顧客管理一覧'].rows[0].includes('進捗バー'));
// メールに進捗ページ＋開封ピクセル＋進捗管理文
const mail2 = ctx.lpBuildMail_('sozoku-jikka',1,[],ctx.mailCmdBlock_('件名',token2),token2);
assert.ok(mail2.html.includes('agentyell.jp/progress/?t='+token2),'一括ボタン');
assert.ok(mail2.html.includes('action=mail_open'),'開封ピクセル');
assert.ok(mail2.text.includes('チェックボックスを押すと進捗ページ'));
// 追いかけ: 次回日を過去にすると送信され回数+1
const frow = sheets['メールコマンド'].rows.find(r=>r[0]===token);
frow[6]='資料送信済'; frow[18]=new Date(Date.now()-86400000); frow[19]=0; frow[11]='';
assert.strictEqual(ctx.mailCmdFollowDaily(),1);
assert.strictEqual(frow[19],1);


// 進捗送信成功→LINEでも成功を伝える（未連携→ひも付け時／連携後は更新時／二重防止／メール返信経由）
const lineToken = ctx.mailCmdIssue_('linepush@example.jp','sozoku-jikka',1,[]);
const puNoLine = ctx.mailCmdProgressUpdate_({token:lineToken,done:[1]});
assert.strictEqual(puNoLine.linePushed,false,'未連携ではLINE通知なし');
const pushesBefore = linePushes.length;
const linkPush = ctx.mailCmdProgressLink_({token:lineToken,userId:'U'+'d'.repeat(32)});
assert.strictEqual(linkPush.linePushed,true,'ひも付け時に成功をLINEへ');
assert.strictEqual(linePushes.length,pushesBefore+1);
assert.ok(JSON.stringify(linePushes[linePushes.length-1].body.messages[0]).includes('進捗の送信、成功したよ'),'成功文面');
ctx.mailCmdProgressLink_({token:lineToken,userId:'U'+'d'.repeat(32)});
assert.strictEqual(linePushes.length,pushesBefore+1,'同じ進捗は二重送信しない');
const puLine = ctx.mailCmdProgressUpdate_({token:lineToken,done:[1,2]});
assert.strictEqual(puLine.linePushed,true,'連携後の更新でもLINEへ成功通知');
assert.ok(!sent.some(m=>m.to==='linepush@example.jp'&&/進捗 2\/5/.test(m.s)),'LINE連携後は進捗メールを送らない');
assert.strictEqual(linePushes.length,pushesBefore+2);
assert.strictEqual(ctx.mailCmdFire_({token:lineToken,verb:'TODO3'},'linepush@example.jp','',''),'todo_done');
assert.strictEqual(linePushes.length,pushesBefore+3,'メール返信の進捗でもLINEへ成功通知');


// --- 発火チェック追加（2026-12-13）---
// 引用されたコマンド一覧だけでは発火しない／単独コマンド行は発火対象
assert.strictEqual(ctx.mailCmdParse_(ctx.mailCmdBlock_('件名', token).text), null, '引用一覧は発火しない');
assert.deepStrictEqual(JSON.parse(JSON.stringify(
ctx.mailCmdParse_(ctx.mailCmdBlock_('件名', token).text + '\n' + ctx.mailCmdLine_(token, 'DENWA')))),
{ token, verb: 'DENWA' });
// 4種すべて＋重複ガード
const t4 = ctx.mailCmdIssue_('four@example.jp', 'sozoku-jikka', 1, ['実家が空き家のままになっている']);
assert.strictEqual(ctx.mailCmdFire_({token:t4,verb:'SHIRYO'},'four@example.jp','',''),'doc_sent');
assert.strictEqual(ctx.mailCmdFire_({token:t4,verb:'SOUDAN'},'four@example.jp','お名前：四\n電話番号：090',''),'accepted');
const sentAfterSoudan = sent.length;
assert.strictEqual(ctx.mailCmdFire_({token:t4,verb:'SOUDAN'},'four@example.jp','お名前：四',''),'accepted');
assert.strictEqual(sent.length, sentAfterSoudan, '相談重複は再送しない');
assert.strictEqual(ctx.mailCmdFire_({token:t4,verb:'DENWA'},'four@example.jp','お名前：四\n電話番号：090',''),'accepted');
assert.strictEqual(ctx.mailCmdFire_({token:t4,verb:'STOP'},'four@example.jp','',''),'stopped');
const sentAfterStop = sent.length;
assert.strictEqual(ctx.mailCmdFire_({token:t4,verb:'STOP'},'four@example.jp','',''),'stopped_skip');
assert.strictEqual(sent.length, sentAfterStop, '停止重複は再送しない');
assert.strictEqual(ctx.mailCmdProgressGet_({token:t4}).error, 'stopped');
// 停止後の明示再請求で再開＋期限延長
const t4row = sheets['メールコマンド'].rows.find(r=>r[0]===t4);
t4row[10] = new Date(Date.now()-86400000);
assert.strictEqual(ctx.mailCmdIssue_('four@example.jp','sozoku-jikka',1,['実家が空き家のままになっている']), t4);
assert.strictEqual(t4row[6], '資料送信済'); assert.ok(new Date(t4row[10]).getTime() > Date.now(), '期限延長');
// 同一LINEでも別LPは別行／同一LPは項目union＋進捗remap
const ltA = ctx.mailCmdIssue_('','sozoku-jikka',1,['税金がいくらか分からない'],'U'+'e'.repeat(32));
ctx.mailCmdProgressUpdate_({token:ltA,done:[1]});
const ltB = ctx.mailCmdIssue_('','other-lp',1,[],'U'+'e'.repeat(32));
assert.notStrictEqual(ltA, ltB, '別LPは別顧客行');
assert.strictEqual(ctx.mailCmdIssue_('','sozoku-jikka',2,
['兄弟姉妹と話がまとまっていない','税金がいくらか分からない'],'U'+'e'.repeat(32)), ltA);
const ltArow = sheets['メールコマンド'].rows.find(r=>r[0]===ltA);
assert.strictEqual(ltArow[11], '2', '項目追加で進捗をタイトル基準remap');
// 進捗一括: 変化なし再送なし／後退しない
const sentBeforeUnchanged = sent.length;
const puSame = ctx.mailCmdProgressUpdate_({token:ltA,done:[2]});
assert.strictEqual(puSame.unchanged, true); assert.strictEqual(sent.length, sentBeforeUnchanged, '変化なしはメール再送なし');
const puBack = ctx.mailCmdProgressUpdate_({token:ltA,done:[1]});
assert.deepStrictEqual(JSON.parse(JSON.stringify(puBack.done)), [1,2], '進捗は後退しない');
// 期限切れは進捗APIも止まる
ltArow[10] = new Date(Date.now()-86400000);
assert.strictEqual(ctx.mailCmdProgressGet_({token:ltA}).error, 'expired');
assert.strictEqual(ctx.mailCmdProgressUpdate_({token:ltA,done:[1]}).error, 'expired');
ltArow[10] = new Date(Date.now()+86400000);
// 開封・再開封（24h超で再開封＋通知、直後は増えない）
const tOpen = ctx.mailCmdIssue_('open@example.jp','sozoku-jikka',1,['実家が空き家のままになっている']);
ctx.mailCmdOpen_(tOpen);
const orow = sheets['メールコマンド'].rows.find(r=>r[0]===tOpen);
assert.strictEqual(orow[14], 1); assert.strictEqual(orow[16], 0);
orow[15] = new Date(Date.now()-25*3600000);
ctx.mailCmdOpen_(tOpen);
assert.strictEqual(orow[14], 2); assert.strictEqual(orow[16], 1, '再開封カウント');
assert.ok(sent.some(m=>/\[再開封\]/.test(m.s)), '再開封通知');
ctx.mailCmdOpen_(tOpen);
assert.strictEqual(orow[16], 1, '直後の再開封は増えない');
// 追いかけ: 相談受付・期限切れは送らない
const tFollowSkip = ctx.mailCmdIssue_('fskip@example.jp','sozoku-jikka',1,['実家が空き家のままになっている']);
const fsrow = sheets['メールコマンド'].rows.find(r=>r[0]===tFollowSkip);
fsrow[6]='相談受付'; fsrow[18]=new Date(Date.now()-86400000); fsrow[19]=0;
assert.strictEqual(ctx.mailCmdFollowDaily(), 0, '相談受付後は追いかけない');
// ポーリング: 同一スレッドの2通目も発火し、処理済みは二重発火しない
const tPoll = ctx.mailCmdIssue_('poll@example.jp','sozoku-jikka',1,['実家が空き家のままになっている']);
const mkMsg = (id, verb, to) => ({ getId: () => id, getFrom: () => 'Poll <poll@example.jp>',
getTo: () => to || 'hello@agentyell.jp', getCc: () => '',
getPlainBody: () => ctx.mailCmdLine_(tPoll, verb) + '\nお名前：ポール\n電話番号：090',
getSubject: () => 'Re: チェックリスト' });
const pollMsgs = [mkMsg('msg1','SHIRYO')];
pollThreads = [{ getMessages: () => pollMsgs, addLabel() {} }];
ctx.mailCmdPoll();
assert.ok(sent.some(m=>m.to==='poll@example.jp'&&/次の資料/.test(m.s)), 'poll 1通目発火');
const sentAfterPoll1 = sent.length;
ctx.mailCmdPoll();
assert.strictEqual(sent.length, sentAfterPoll1, 'poll二重発火なし');
pollMsgs.push(mkMsg('msg2','SOUDAN'));
ctx.mailCmdPoll();
assert.ok(sent.some(m=>m.to==='poll@example.jp'&&/相談を受け付けました/.test(m.s)), '同一スレッド2通目も発火');
const sentAfterPoll2 = sent.length;
ctx.mailCmdPoll();
assert.strictEqual(sent.length, sentAfterPoll2, 'poll再実行で重複なし');
assert.ok(sheets['メールコマンドログ'].rows.some(r=>r[5]==='msg2'), 'メッセージID記録');
// 個人宛て（hello@以外）のAY-CMDは発火しない（2026-12-16営業メール誤通知の同型）
pollMsgs.push(mkMsg('msg3','STOP','halmax31@gmail.com'));
const sentBeforePersonal = sent.length;
ctx.mailCmdPoll();
assert.strictEqual(sent.length, sentBeforePersonal, '個人宛てAY-CMDは発火しない');
// 顧客一覧に期限・追いかけ回数
assert.ok(sheets['顧客管理一覧'].rows[0].includes('有効期限'));
assert.ok(sheets['顧客管理一覧'].rows[0].includes('追いかけ回数'));


// --- 実験機能（2026-12-13）: 相場段階/査定/予約/成約後/停滞一覧/スプシ進捗 ---
const tExp = ctx.mailCmdIssue_('exp@example.jp','sozoku-jikka',1,['実家が空き家のままになっている']);
assert.deepStrictEqual(JSON.parse(JSON.stringify(ctx.mailCmdParse_(ctx.mailCmdLine_(tExp,'MARKET')))),{token:tExp,verb:'MARKET'});
assert.strictEqual(ctx.mailCmdFire_({token:tExp,verb:'MARKET'},'exp@example.jp','地区：',''),'market_ask');
assert.strictEqual(ctx.mailCmdFire_({token:tExp,verb:'MARKET'},'exp@example.jp','地区：川西市南花屋敷',''),'market_sent');
assert.ok(sent.some(m=>m.to==='exp@example.jp'&&/坪単価の目安は約66\.1万円/.test(m.t)&&/保証するものではありません/.test(m.t)),'相場目安+注記');
assert.strictEqual(ctx.mailCmdFire_({token:tExp,verb:'SATEI'},'exp@example.jp','所在地：川西市南花屋敷\n土地面積（㎡）：100\n建物面積（㎡）：80\n築年数：40',''),'satei_sent');
assert.ok(sent.some(m=>m.to==='exp@example.jp'&&/1,200万円/.test(m.t)&&/正式な査定は現地/.test(m.t)),'査定目安+根拠注記');
assert.strictEqual(ctx.mailCmdFire_({token:tExp,verb:'YOYAKU3'},'exp@example.jp','お名前：実験\n電話番号：090\n希望日（あれば）：12/20',''),'yoyaku_done');
assert.ok(sent.some(m=>m.to==='exp@example.jp'&&/まだ予約確定ではない/.test(m.t)),'予約は希望受付のみ');
const sentYoyaku=sent.length;
assert.strictEqual(ctx.mailCmdFire_({token:tExp,verb:'YOYAKU3'},'exp@example.jp','希望日（あれば）：12/20',''),'yoyaku_done');
assert.strictEqual(sent.length,sentYoyaku,'予約希望重複は再送なし');
assert.strictEqual(ctx.mailCmdSendPostDeal_(tExp),'sent');
assert.strictEqual(ctx.mailCmdSendPostDeal_(tExp),'already_sent','成約後依頼は二重送信なし');
assert.ok(sent.some(m=>m.to==='exp@example.jp'&&/特典もありません/.test(m.t)&&/紹介料/.test(m.t)),'口コミ特典なし・紹介料なし');
assert.strictEqual(ctx.mailCmdFire_({token:tExp,verb:'REVIEW'},'exp@example.jp','お名前：実験',''),'review_done');
assert.strictEqual(ctx.mailCmdFire_({token:tExp,verb:'REFERRAL'},'exp@example.jp','紹介先のお名前：誰か',''),'referral_ask');
assert.strictEqual(ctx.mailCmdFire_({token:tExp,verb:'REFERRAL'},'exp@example.jp','紹介する方の同意：得ています\n紹介先のお名前：誰か',''),'referral_done');
const expRow=sheets['メールコマンド'].rows.find(r=>r[0]===tExp);
assert.strictEqual(expRow[22],'相場送信済'); assert.ok(/1,200万円/.test(expRow[23])); assert.strictEqual(expRow[25],'土曜（12/20）');
// 停滞一覧＋顧客一覧の実験列
const tStall=ctx.mailCmdIssue_('stall@example.jp','sozoku-jikka',1,['実家が空き家のままになっている']);
const stallRow=sheets['メールコマンド'].rows.find(r=>r[0]===tStall);
stallRow[17]=new Date(Date.now()-15*86400000); stallRow[6]='資料送信済'; stallRow[11]='';
ctx.mailCmdRefreshList_();
assert.ok(sheets['進捗止まり一覧'].rows.some(r=>r[0]===tStall&&r[19]==='停滞7日以上'),'進捗止まり一覧');
assert.ok(sheets['顧客管理一覧'].rows[0].includes('停滞判定')&&sheets['顧客管理一覧'].rows[0].includes('査定結果'),'一覧に停滞・実験列');
assert.ok(sheets['顧客管理一覧'].rows.some(r=>r[0]===tExp&&/1,200万円/.test(String(r[22]))),'スプシに査定進捗');

// シート状態・ログ
sheets['メールコマンド'].rows[1][6]='案内停止';
const main = sheets['メールコマンド'].rows;
assert.strictEqual(main[1][6], '案内停止'); assert.strictEqual(main[1][9], '042');
assert.ok(sheets['メールコマンドログ'].rows.length >= 7);
assert.ok(sent.some(m => m.to === 'hello@agentyell.jp' && /LPメール相談/.test(m.s)));

// --- LP3増産・税金期限2パターン・ビーコン・案件別止まり（2026-12-13）---
for (const slug of ['akiya-hochi','urenai-ie','zeikin-fuan']) {
  assert.ok(ctx.LP_CHECKLISTS_[slug], slug+' checklist');
  const items = Object.keys(ctx.LP_CHECKLISTS_[slug].itemAdvice);
  assert.ok(items.length >= 5, slug+' 5項目以上');
  const m = ctx.lpBuildMail_(slug, 2, items.slice(0,2), null, 'AYTEST000001');
  assert.ok(m.html.includes('action=mail_open') && m.html.includes('&b='), slug+' beacon id');
  assert.ok(m.html.includes('width="1" height="1"'), slug+' beacon 1x1');
  assert.ok((m.html.match(/href=/g)||[]).length <= 8, slug+' リンク過剰なし');
}
// 税金: 期限あり / 取得時期あり / 未入力
const taxItems=['いつまでに売るか期限が気になる'];
const mTaxD=ctx.lpBuildMail_('zeikin-fuan',1,taxItems,null,'AYTEST000002',null,{kind:'deadline',date:'2027-03-15'});
assert.ok(mTaxD.text.includes('期限は 2027-03-15') && mTaxD.html.includes('2027-03-15'),'税金期限あり');
const mTaxA=ctx.lpBuildMail_('zeikin-fuan',1,taxItems,null,'AYTEST000003',null,{kind:'acquired',date:'2020-04-01'});
assert.ok(mTaxA.text.includes('取得した時期は 2020-04-01'),'税金取得時期あり');
const mTaxN=ctx.lpBuildMail_('zeikin-fuan',1,taxItems,null,'AYTEST000004');
assert.ok(mTaxN.text.includes('分からなくても大丈夫'),'税金未入力');
assert.strictEqual(ctx.lpTaxInfo_({tax_kind:'deadline',tax_date:'bad'}),null,'税金日付検証');
// 案件別止まり基準
assert.strictEqual(ctx.mailCmdStallThreshold_('sozoku-jikka',[]),7);
assert.strictEqual(ctx.mailCmdStallThreshold_('akiya-hochi',[]),14);
assert.strictEqual(ctx.mailCmdStallThreshold_('urenai-ie',[]),10);
assert.strictEqual(ctx.mailCmdStallThreshold_('zeikin-fuan',[]),14,'税金未入力14日');
const soon=new Date(Date.now()+5*86400000).toISOString().slice(0,10);
assert.strictEqual(ctx.mailCmdStallThreshold_('zeikin-fuan',{29:'deadline',30:soon}),3,'税金期限近い3日');
// 税金トークン発行で期限保存＋次回追いかけが短くなる
const tTax=ctx.mailCmdIssue_('tax@example.jp','zeikin-fuan',1,taxItems,'',{kind:'deadline',date:soon});
const taxRow=sheets['メールコマンド'].rows.find(r=>r[0]===tTax);
assert.strictEqual(taxRow[29],'deadline'); assert.strictEqual(taxRow[30],soon);
assert.ok(new Date(taxRow[18]).getTime()-Date.now() < 4*86400000,'税金期限で追いかけ前倒し');
const pgTax=ctx.mailCmdProgressGet_({token:tTax});
assert.strictEqual(pgTax.slug,'zeikin-fuan'); assert.strictEqual(pgTax.taxDate,soon);
// 進捗ページから後から期限入力
const tTax2=ctx.mailCmdIssue_('tax2@example.jp','zeikin-fuan',1,taxItems);
ctx.mailCmdProgressUpdate_({token:tTax2,done:[],tax_kind:'acquired',tax_date:'2019-05-01'});
const tax2Row=sheets['メールコマンド'].rows.find(r=>r[0]===tTax2);
assert.strictEqual(tax2Row[29],'acquired'); assert.strictEqual(tax2Row[30],'2019-05-01');
// 再開封は無限に記録（24h超ごとに増え続ける）＋同一ビーコン短時間は二重カウントしない
const tRe=ctx.mailCmdIssue_('reopen@example.jp','akiya-hochi',1,['空き家のまま誰も住んでいない']);
ctx.mailCmdOpen_(tRe,'beacon1'); ctx.mailCmdOpen_(tRe,'beacon1');
const reRow=sheets['メールコマンド'].rows.find(r=>r[0]===tRe);
assert.strictEqual(reRow[14],1,'同一ビーコン短時間は1回');
for(let i=0;i<5;i++){ reRow[15]=new Date(Date.now()-25*3600000); ctx.mailCmdOpen_(tRe,'beacon'+(i+2)); }
assert.strictEqual(reRow[14],6,'開封は上限なし'); assert.strictEqual(reRow[16],5,'再開封は上限なし');
assert.ok(sent.filter(m=>/\[再開封\]/.test(m.s)).length>=5,'再開封通知も上限なし');
// 進捗止まりhello通知（案件別・同じ活動では再通知しない）
const tStallN=ctx.mailCmdIssue_('stalln@example.jp','akiya-hochi',1,['空き家のまま誰も住んでいない']);
const snRow=sheets['メールコマンド'].rows.find(r=>r[0]===tStallN);
snRow[17]=new Date(Date.now()-15*86400000); snRow[18]=new Date(Date.now()+86400000);
const beforeStall=sent.filter(m=>/進捗止まり/.test(m.s)&&m.s.includes('stalln@example.jp')).length;
ctx.mailCmdFollowDaily(); ctx.mailCmdFollowDaily();
assert.strictEqual(sent.filter(m=>/進捗止まり/.test(m.s)&&m.s.includes('stalln@example.jp')).length,beforeStall+1,'止まり通知は1回だけ');
// LP生成物
for (const slug of ['akiya-hochi','urenai-ie','zeikin-fuan']) {
  const html=fs.readFileSync(__dirname+'/../lp-ad/'+slug+'/index.html','utf8');
  assert.ok(html.includes('noindex') && html.includes('LINEで受け取る'),slug+' LP生成');
}
const zeikinHtml=fs.readFileSync(__dirname+'/../lp-ad/zeikin-fuan/index.html','utf8');
assert.ok(zeikinHtml.includes('id="taxdate"') && zeikinHtml.includes('任意'),'税金LP任意入力');
assert.ok(!fs.readFileSync(__dirname+'/../lp-ad/akiya-hochi/index.html','utf8').includes('id="taxdate"'),'税金以外に日付欄なし');

// --- 顧客DB（LINE友だち全員・区分プルダウン・案件DB同期）---
const custUid = 'U' + '3'.repeat(32);
ctx.customerDbUpsert_({lineUserId:custUid, category:'未分類', source:'LINE友だち追加',
  lineStatus:'友だち', activity:true, fetchProfile:true});
let custRow = sheets['顧客DB'].rows.find(r=>r[5]===custUid);
assert.ok(custRow && custRow[4]==='友だち' && custRow[3].includes('表示名'),'LINE友だち登録+表示名');
assert.ok(sheets['顧客DB'].validations.some(v=>v.c===2&&v.values.includes('売主')&&v.values.includes('買主')),'区分プルダウン');
custRow[1]='売主'; // 父が手で区分を直した想定
ctx.customerDbUpsert_({lineUserId:custUid, category:'相談者', source:'LP', lineStatus:'ブロック', activity:true});
custRow = sheets['顧客DB'].rows.find(r=>r[5]===custUid);
assert.strictEqual(custRow[1],'売主','手入力区分は同期で消えない');
assert.strictEqual(custRow[4],'ブロック','ブロック状態');
ctx.customerDbUpsert_({lineUserId:custUid, source:'LINEブロック解除', lineStatus:'友だち', activity:true, fetchProfile:true});
assert.strictEqual(sheets['顧客DB'].rows.find(r=>r[5]===custUid)[4],'友だち','ブロック解除で友だちに戻る');
// 案件DB既存行（売主+買主名+LINE ID）を壊さず同期
sheets['案件DB'] = mkSheet('案件DB');
const caseHead = new Array(50).fill(''); caseHead[0]='A:案件番号'; caseHead[44]='AS:流入元';
caseHead[45]='AT:LINEユーザーID'; caseHead[46]='AU:LINE入力状況';
sheets['案件DB'].rows.push(caseHead);
const caseRow = new Array(50).fill('');
caseRow[0]='099'; caseRow[2]='売主テスト'; caseRow[4]='seller@example.jp'; caseRow[26]='買主テスト';
caseRow[44]='LINE'; caseRow[45]=custUid;
sheets['案件DB'].rows.push(caseRow);
const sync1 = ctx.customerDbSyncAll_();
assert.strictEqual(sync1.followersApi,'ok'); assert.strictEqual(sync1.followers,2,'友だち一覧API');
assert.ok(sheets['顧客DB'].rows.some(r=>r[5]==='U'+'1'.repeat(32)&&r[4]==='友だち'),'友だち全員DB登録1');
assert.ok(sheets['顧客DB'].rows.some(r=>r[5]==='U'+'2'.repeat(32)&&r[4]==='友だち'),'友だち全員DB登録2');
assert.ok(sheets['顧客DB'].rows.some(r=>r[2]==='買主テスト'&&r[1]==='買主'),'買主区分');
assert.strictEqual(sheets['案件DB'].rows[1][48],'友だち','案件DB AW LINE追加状態');
assert.strictEqual(sheets['案件DB'].rows[1][49],'売主','案件DB AX 顧客区分');
assert.ok(sheets['案件DB'].validations.some(v=>v.c===50&&v.values.includes('買主')),'案件DB区分プルダウン');
const custCount1 = sheets['顧客DB'].rows.length;
ctx.customerDbSyncAll_();
assert.strictEqual(sheets['顧客DB'].rows.length,custCount1,'再同期で重複登録しない');
ctx.mailCmdRefreshList_();
assert.ok(sheets['顧客管理一覧'].rows[0].includes('LINE追加状態')&&sheets['顧客管理一覧'].rows[0].includes('区分'),'顧客一覧にLINE状態・区分');
assert.ok(sheets['顧客管理一覧'].rows.some(r=>r[0]===linkToken&&r[2]==='友だち'&&r[3]==='相談者'),'一覧に連携済み状態・区分');

// --- CMS（父）が顧客進捗をチェック／訂正 ---
const tStaff=ctx.mailCmdIssue_('staff@example.jp','akiya-kaitori',6,
 ['できるだけ早く手放したい','片付けや内覧の対応が負担に感じる','近所に売ることを知られたくない','価格より、手間と確実さを優先したい','仲介で何か月もかかるのが不安','まず買取価格だけ知りたい']);
const staffTodos=ctx.mailCmdTodos_('akiya-kaitori',sheets['メールコマンド'].rows.find(r=>r[0]===tStaff)[5]);
assert.strictEqual(staffTodos.length,6,'空き家買取6項目');
const sentBeforeStaff=sent.filter(m=>m.to==='staff@example.jp').length;
const staffRes=ctx.mailCmdStaffProgressUpdate_(tStaff,[1,2,99]);
assert.ok(staffRes.success&&staffRes.done.join(',')==='1,2'&&staffRes.notified,'担当チェックで保存+本人通知');
assert.strictEqual(sheets['メールコマンド'].rows.find(r=>r[0]===tStaff)[11],'1,2');
assert.strictEqual(sent.filter(m=>m.to==='staff@example.jp').length,sentBeforeStaff+1,'新規進捗だけメール通知');
const staffFix=ctx.mailCmdStaffProgressUpdate_(tStaff,[2]);
assert.ok(staffFix.success&&staffFix.done.join(',')==='2'&&!staffFix.notified,'訂正（外す）では通知しない');
assert.strictEqual(sent.filter(m=>m.to==='staff@example.jp').length,sentBeforeStaff+1);
assert.ok(!ctx.mailCmdStaffProgressUpdate_('AY0000000000',[1]).success,'担当更新 bad_token');
const adminHtml=fs.readFileSync(__dirname+'/../gas-prod/admin.html','utf8');
new Function(adminHtml.match(/<script>([\s\S]*)<\/script>/)[1]); // CMS JS構文エラーで固まらない
assert.ok(adminHtml.includes('顧客進捗')&&adminHtml.includes('cmsSetCustomerProgress')&&adminHtml.includes('進捗を保存する'),'CMS顧客進捗UI');
const lpGen=fs.readFileSync(__dirname+'/../scripts/build-ad-lp.js','utf8');
assert.ok(lpGen.includes('br-sp')&&lpGen.includes('br-pc')&&lpGen.includes('text-wrap:balance'),'LP改行PC/携帯');
for(const slug of ['sozoku-jikka','akiya-hochi','urenai-ie','zeikin-fuan','akiya-kaitori','nimotsu-sonomama']){
  const h=fs.readFileSync(__dirname+'/../lp-ad/'+slug+'/index.html','utf8');
  assert.ok(h.includes('text-wrap:balance')&&h.includes('br-sp'),'LP改行 '+slug);
}

console.log('test-mail-command: ALL PASS (' + sent.length + ' mails, log ' + sheets['メールコマンドログ'].rows.length + ' rows)');
