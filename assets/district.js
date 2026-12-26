function kanjiNum(s){var d='〇一二三四五六七八九',u={'十':10,'百':100,'千':1000,'万':10000};function kv(m){var n=0,c=0;for(var i=0;i<m.length;i++){var ch=m[i];if(u[ch]){n+=(c||1)*u[ch];c=0}else c=d.indexOf(ch)}return n+c}return String(s).replace(/(\d)([千百十])/g,function(m,a,b){return d[+a]+b}).replace(/(\d+(?:\.\d+)?)万(\d{1,4}(?![\d千百十])|[〇一二三四五六七八九十百千]+)?/g,function(m,a,b){return String(parseFloat(a)*10000+(b?(/^\d+$/.test(b)?parseInt(b,10):kv(b)):0))}).replace(/[〇一二三四五六七八九十百千万]+(\d{1,4}(?!\d))?/g,function(m,b){return String(kv(b?m.slice(0,m.length-b.length):m)+(b?parseInt(b,10):0))})}/*万表記ゆれ（「1万平米」「一万二千」等）・漢数字ゆれを数字へ*/
/* 地区別相場（簡易計算＋地区別単価一覧）
 * データ: /assets/data/district/<slug>.json（市別分割。国土交通省「不動産情報ライブラリ」の取引価格情報を集計した統計キャッシュの焼き込み）
 * 使い方: 計算カードに data-district-calc data-city="<slug>"、一覧の section に data-district-table data-city="<slug>" を付ける。
 */
(function () {
  'use strict';

  var calcRoot = document.querySelector('[data-district-calc]');
  var tableRoot = document.querySelector('[data-district-table]');
  if (!calcRoot && !tableRoot) return;

  var slug = (calcRoot || tableRoot).getAttribute('data-city');
  function trackDist(action, extra) {
    // 市スラッグと操作区分だけ。地区名・面積などの入力値は送らない
    if (typeof gtag === 'function') {
      var p = { page: location.pathname, city: slug, action: action };
      if (extra) for (var k in extra) p[k] = extra[k];
      gtag('event', 'district_calc', p);
    }
    if (typeof window.clarity === 'function') window.clarity('event', 'district-' + action);
  }
  var norm = function (s) { return String(s || '').normalize('NFKC').replace(/[\s\u3000]/g, '').replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }).replace(/[ゖゕ]/g,'か').replace(/け/g,'か').replace(/[ぁぃぅぇぉっゃゅょゎ]/g,function(c){return 'あいうえおつやゆよわ'['ぁぃぅぇぉっゃゅょゎ'.indexOf(c)]}).replace(/ー/g,'').normalize('NFD').replace(/[\u3099\u309a]/g,'').replace(/[、・,，\/／|｜+＋\-－‐‑‒–—―()（）「」『』【】［］\[\]〈〉《》"“”'‘’：:；;？?！!。…~〜＝=＆&＠@＃#＊*＿_＼\\]/g,'').replace(/[髙﨑澤濱邊邉齊齋桧蘆舘嶋嶌遙德廣惠靜寬乘龜龍櫻國圓萬兩條藏藥譯鐵錢關隱雜靈顏顯驅驗髮鹽麥黑點黨冨峯]/g,function(c){var m='髙高﨑崎澤沢濱浜邊辺邉辺齊斉齋斎桧檜蘆芦舘館嶋島嶌島遙遥德徳廣広惠恵靜静寬寛乘乗龜亀龍竜櫻桜國国圓円萬万兩両條条藏蔵藥薬譯訳鐵鉄錢銭關関隱隠雜雑靈霊顏顔顯顕驅駆驗験髮髪鹽塩麥麦黑黒點点黨党冨富峯峰';return m[m.indexOf(c)+1]}).replace(/(\d+(?:\.\d+)?)千/g,function(m,n){return String(Math.round(parseFloat(n)*1000))}).replace(/(\d+(?:\.\d+)?)百/g,function(m,n){return String(Math.round(parseFloat(n)*100))}).replace(/(\d+(?:\.\d+)?)十/g,function(m,n){return String(Math.round(parseFloat(n)*10))}).replace(/[〇一二三四五六七八九十百千]+/g,function(m){var d='〇一二三四五六七八九',u={'十':10,'百':100,'千':1000},n=0,c=0;for(var i=0;i<m.length;i++){var ch=m[i];if(u[ch]){n+=(c||1)*u[ch];c=0}else c=d.indexOf(ch)}return String(n+c)})/*漢数字ゆれ（「三千万円」「一丁目」等）*/.replace(/(\d+(?:\.\d+)?)億/g,function(m,n){return String(Math.round(parseFloat(n)*100000000))}).replace(/(\d+(?:\.\d+)?)万/g,function(m,n){return String(Math.round(parseFloat(n)*10000))})/*万・億ゆれ（「1万円」=「10000円」等）・小数単位ゆれ（「23.1万円」=「231000円」「1.5千円」=「1500円」等）*/.replace(/はせんと/g,'%').replace(/(\d+(?:\.\d+)?)割/g,function(m,n){return String(parseFloat(n)*10)+'%'}).replace(/平方めとる|平米/g,'m2')/*パーセント・割・平米ゆれ（「3パーセント」「3割」=「30%」・「100平米」=「100㎡」等）*/.replace(/空き家/g,'空家').replace(/買い取り|買取り/g,'買取').replace(/引き渡し|引渡し/g,'引渡').replace(/取り壊し|取壊し/g,'取壊').replace(/申し込み|申込み/g,'申込').replace(/受か付か|受付か/g,'受付')/*受け付けはけ→か変換後*//*送り仮名ゆれ（「空家」=「空き家」・「買取」=「買い取り」・「引渡」=「引き渡し」等）*/.replace(/らいん/g,'line').replace(/えあい/g,'ai').replace(/れいんす/g,'reins').replace(/固都税/g,'固定資産税').replace(/宅地建物取引士/g,'宅建士').replace(/宅地建物取引業/g,'宅建業').replace(/せろ円|零円/g,'0円')/*略語・英字読みゆれ（「ライン」=「LINE」・「エーアイ」=「AI」・「REINS」=「レインズ」・「固都税」=「固定資産税」等）*/.replace(/(明治|大正|昭和|平成|令和)(元|\d{1,2})年/g,function(m,e,n){var b={'明治':1867,'大正':1911,'昭和':1925,'平成':1988,'令和':2018};return String(b[e]+(n==='元'?1:parseInt(n,10)))+'年'}).replace(/[Mm](\d{1,2})年/g,function(m,n){return String(1867+parseInt(n,10))+'年'}).replace(/[Tt](\d{1,2})年/g,function(m,n){return String(1911+parseInt(n,10))+'年'}).replace(/[Ss](\d{1,2})年/g,function(m,n){return String(1925+parseInt(n,10))+'年'}).replace(/[Hh](\d{1,2})年/g,function(m,n){return String(1988+parseInt(n,10))+'年'}).replace(/[Rr](\d{1,2})年/g,function(m,n){return String(2018+parseInt(n,10))+'年'})/*元号ゆれ（「昭和56年」=「1981年」・「S56年」=「1981年」・「平成元年」=「1989年」等）*/.replace(/相続放棄/g,'そうそくほうき').replace(/再建築不可/g,'さいかんちくふか').replace(/固定資産税/g,'こていしさんせい').replace(/遺産分割/g,'いさんふんかつ').replace(/手数料/g,'てすうりよう').replace(/残置物/g,'さんちふつ').replace(/空家/g,'あきや').replace(/相続/g,'そうそく').replace(/査定/g,'さてい').replace(/売却/g,'はいきやく').replace(/登記/g,'とうき').replace(/抵当/g,'ていとう').replace(/共有/g,'きようゆう').replace(/媒介/g,'はいかい').replace(/借地/g,'しやくち').replace(/底地/g,'そこち').replace(/境界/g,'きようかい').replace(/解体/g,'かいたい').replace(/更地/g,'さらち').replace(/農地/g,'のうち')/*読み仮名ゆれ（「そうぞく」=「相続」・「あきや」=「空き家」・「さてい」=「査定」等）*/.replace(/souzokuhouki|sozokuhoki/g,'そうそくほうき').replace(/saikenchikufuka|saikenchikuhuka/g,'さいかんちくふか').replace(/koteishisanzei/g,'こていしさんせい').replace(/isanbunkatsu|isanbunkatu/g,'いさんふんかつ').replace(/tesuuryou|tesuryo/g,'てすうりよう').replace(/zanchibutsu|zanchibutu/g,'さんちふつ').replace(/souzoku|sozoku/g,'そうそく').replace(/akiya/g,'あきや').replace(/satei/g,'さてい').replace(/baikyaku/g,'はいきやく').replace(/touki|toki/g,'とうき').replace(/teitou|teito/g,'ていとう').replace(/kyouyuu|kyoyu/g,'きようゆう').replace(/baikai/g,'はいかい').replace(/shakuchi|shakuti/g,'しやくち').replace(/sokochi|sokoti/g,'そこち').replace(/kyoukai|kyokai/g,'きようかい').replace(/kaitai/g,'かいたい').replace(/sarachi|sarati/g,'さらち').replace(/nouchi|nochi/g,'のうち')/*ローマ字ゆれ（「souzoku」=「相続」・「akiya」=「空き家」・「satei」=「査定」等）*/.replace(/税金/g,'せいきん').replace(/inheritance/g,'そうそく').replace(/vacant/g,'あきや').replace(/appraisal|valuation|estimate/g,'さてい').replace(/selling|sell|sale/g,'はいきやく').replace(/registration/g,'とうき').replace(/commission|fee/g,'てすうりよう').replace(/demolition/g,'かいたい').replace(/farmland/g,'のうち').replace(/boundary/g,'きようかい').replace(/mortgage/g,'ていとう').replace(/shared/g,'きようゆう').replace(/tax/g,'せいきん')/*英語ゆれ（「inheritance」=「相続」・「vacant」=「空き家」・「appraisal」=「査定」・「tax」=「税金」等）*/.normalize('NFC')/*濁点除去のNFDで分解されたハングルを再合成*/.replace(/继承|繼承|상속/g,'そうそく').replace(/空置房屋|空置房|空房|빈집|공가/g,'あきや').replace(/估价|估價|评估|評估|감정평가|평가|감정/g,'さてい').replace(/出售|卖房|賣房|매각|판매/g,'はいきやく').replace(/手续费|手續費|수수료/g,'てすうりよう').replace(/拆除|拆房|철거/g,'かいたい').replace(/登记|등기/g,'とうき').replace(/抵押|저당/g,'ていとう').replace(/农地|농지/g,'のうち').replace(/边界|邊界|경계/g,'きようかい').replace(/공유/g,'きようゆう').replace(/税|세금/g,'せいきん')/*中国語・韓国語ゆれ（「继承」=「相続」・「空房」=「空き家」・「估价」=「査定」・「상속」=「相続」・「빈집」=「空き家」等）*/.replace(/実家|親の家|古家|古い家/g,'あきや').replace(/売りたい|売る|手放したい|手放す/g,'はいきやく').replace(/相場|値段|価格|金額|いくら/g,'そうは').replace(/費用|料金|こすと/g,'ひよう').replace(/壊す|こわす/g,'かいたい').replace(/名義変更|名義/g,'とうき')/*言い換えゆれ（「実家」=「空き家」・「売りたい」=「売却」・「いくら」=「相場」・「費用」=「料金」・「壊す」=「解体」・「名義」=「登記」等）*/.replace(/売れません|売れなかつた|売れにくい|売れない/g,'うれない').replace(/とうすれは|とうしたら|やり方|進め方|手順|流れ|方法/g,'ほうほう').replace(/遺品|不用品/g,'さんちふつ').replace(/県外|遠く/g,'遠方').replace(/無償/g,'無料').replace(/兄弟姉妹|きようたい/g,'兄弟').replace(/片付か/g,'かたつか')/*悩み表現ゆれ（「売れません」=「売れない」・「どうしたら」=「方法」・「遺品」=「残置物」・「県外」=「遠方」・「無償」=「無料」・「きょうだい」=「兄弟」・「かたづけ」=「片付け」等）*/.replace(/両親|お父さん|お母さん|父|母/g,'親').replace(/入院|ろうしんほむ|介護/g,'施設').replace(/草刈り|雑草|手入れ|見回り/g,'管理').replace(/近隣/g,'近所').replace(/雨もり|水漏れ/g,'雨漏り').replace(/火事/g,'火災').replace(/倒れそう|崩れそう/g,'危険')/*暮らし表現ゆれ（「両親」=「親」・「入院」=「施設」・「草刈り」=「管理」・「近隣」=「近所」・「火事」=「火災」等）*/.replace(/遺言書/g,'遺言').replace(/戸籍謄本|戸籍抄本|除籍謄本/g,'戸籍').replace(/とうき識別情報|権利証|権利書/g,'とうき').replace(/確定測量/g,'測量').replace(/借金|借り入れ|借入/g,'ろん').replace(/いつまて|締め切り|締切/g,'期限').replace(/身分証明書|身分証|免許証/g,'本人確認').replace(/印鑑証明書|印鑑証明/g,'実印').replace(/持ち物/g,'書類')/*手続き・書類表現ゆれ（「遺言書」=「遺言」・「戸籍謄本」=「戸籍」・「権利書」=「登記」・「確定測量」=「測量」・「借金」=「ローン」・「いつまで」=「期限」・「身分証」=「本人確認」等）*/.replace(/建替え|建て直し|立て替え|建て直す/g,'建て替え').replace(/増改築|改築/g,'増築').replace(/りのへしよん|りのへ/g,'りふおむ').replace(/のうち転用|農転/g,'のうち').replace(/田んほ|田畑/g,'畑').replace(/山林|雑種地/g,'土地').replace(/袋地|旗竿地|旗竿/g,'さいかんちくふか')/*土地・建て替え表現ゆれ（「建替え」=「建て替え」・「リノベ」=「リフォーム」・「農転」=「農地」・「田んぼ」=「畑」・「旗竿地」=「再建築不可」等）*/.replace(/はいきやく益のせいきん|譲渡所得せいきん|譲渡せいきん/g,'譲渡所得せいきん').replace(/あきや特例|30000000円控除/g,'特別控除').replace(/仲介てすうりよう/g,'てすうりよう').replace(/専任はいかい|1般はいかい|はいかい契約/g,'はいかい').replace(/両手取引/g,'両手').replace(/手付金/g,'手付').replace(/残代金/g,'残金').replace(/契約不適合責任|瑕疵担保責任|瑕疵担保/g,'契約不適合').replace(/のせいきん/g,'せいきん').replace(/登録免許せいきん/g,'とうきせいきん').replace(/印紙代/g,'印紙せいきん').replace(/値下け|指値|値引(?!き)/g,'値引き').replace(/売り出しそうは|売出そうは/g,'販売そうは').replace(/売れたそうは/g,'成約そうは').replace(/額/g,'そうは')/*税金・契約表現ゆれ（「売却益の税金」=「譲渡所得税」・「空き家特例」=「特別控除」・「仲介手数料」=「手数料」・「瑕疵担保」=「契約不適合」等）*/.replace(/問合せ|問い合せ/g,'問い合わせ').replace(/見学|内見/g,'内覧').replace(/訪問さてい|出張さてい/g,'さてい').replace(/定休日|休業日/g,'営業時間').replace(/あくせす|行き方/g,'住所').replace(/口こみ|れひゆ/g,'評判').replace(/対応地域|対応範囲/g,'対応えりあ').replace(/めるあとれす/g,'める').replace(/会社情報|会社案内/g,'会社概要').replace(/担当者|すたつふ/g,'担当').replace(/来店|来社/g,'相談').replace(/折り返し/g,'電話')/*相談・連絡表現ゆれ（「問合せ」=「問い合わせ」・「見学」=「内覧」・「訪問査定」=「査定」・「定休日」=「営業時間」・「アクセス」=「住所」・「口コミ」=「評判」等）*/.replace(/1戸建て|1戸建|戸建て|いつこたて|1軒家|いつかんや/g,'戸建').replace(/集合住宅/g,'まんしよん').replace(/駐車場|かれし/g,'車庫').replace(/間取り|まとり/g,'間取').replace(/坪あたり|坪当たり/g,'坪単価').replace(/ちくねんすう|築年(?!数)/g,'築年数').replace(/もくそう/g,'木造').replace(/てつこつ/g,'鉄骨').replace(/庭付き/g,'庭付').replace(/日当り|ひあたり/g,'日当たり').replace(/空き地|空地/g,'さらち').replace(/売地/g,'土地').replace(/駅から近い|駅徒歩/g,'駅近').replace(/あはと|借家|貸家/g,'賃貸').replace(/平家|ひらや/g,'平屋').replace(/りふおむ済み/g,'りふおむ済').replace(/自転車置き場|駐輪場/g,'自転車置場')/*物件・住まい表現ゆれ（「一戸建て」=「戸建」・「集合住宅」=「マンション」・「駐車場」=「車庫」・「間取り」=「間取」・「坪あたり」=「坪単価」・「空き地」=「更地」等）*/.replace(/お金|おかね|諸ひよう|実費|予算/g,'ひよう').replace(/銀行振込|振り込み|振込み/g,'振込').replace(/お支払い|支払い/g,'支払').replace(/現金1括/g,'現金').replace(/1括払い/g,'1括').replace(/分割払い/g,'分割').replace(/頭金/g,'手付').replace(/残そうは/g,'残金').replace(/代金/g,'そうは').replace(/収入|儲か/g,'利益').replace(/赤字/g,'損失').replace(/くれしつとかと|かと払い/g,'かと')/*お金・支払い表現ゆれ（「お金」=「費用」・「振り込み」=「振込」・「頭金」=「手付」・「残額」=「残金」等）*/.replace(/遺族/g,'そうそく人').replace(/亡くなつた|亡くなる|お亡くなり|他界|死去/g,'死亡').replace(/夫妻|夫婦|奥さん|奥様|こ主人|旦那|お嫁さん|妻/g,'配偶者').replace(/子供|子とも|息子|娘/g,'子').replace(/親戚|身内/g,'親族').replace(/1人暮らし|独身/g,'単身').replace(/遺産/g,'そうそく財産').replace(/お葬式|お通夜/g,'葬儀').replace(/仏壇|お墓/g,'墓')/*家族・相続人表現ゆれ（「遺族」=「相続人」・「亡くなった」=「死亡」・「奥さん」=「配偶者」・「子ども」=「子」・「親戚」=「親族」・「遺産」=「相続財産」等）*/.replace(/不動産屋/g,'不動産会社').replace(/(弁護士|司法書士|せいきん理士)(先生|さん)/g,'$1').replace(/市役所|区役所|町役場|役場|自治体|行政/g,'役所').replace(/銀行/g,'金融機関').replace(/士業/g,'専門家')/*専門家・相談先表現ゆれ（「不動産屋」=「不動産会社」・「弁護士先生」=「弁護士」・「市役所」=「役所」・「銀行」=「金融機関」・「士業」=「専門家」等）*/.replace(/売り時|たいみんく|いつ頃|いつころ/g,'時期').replace(/何か月|何日|とれくらい|とのくらい|売れるまて|長引く/g,'期間').replace(/急いて|急ぎ|早めに|早く/g,'すく').replace(/引つ越し|引越|買い替え|買替え|仮住まい/g,'住み替え').replace(/今年中|年内/g,'1年以内')/*時間・期間表現ゆれ（「売り時」=「時期」・「何ヶ月」=「期間」・「急いで」=「すぐ」・「引っ越し」=「住み替え」・「年内」=「1年以内」等）*/.replace(/購入希望者|購入者|買い手|買う人/g,'買主').replace(/売り手|はいきやく人/g,'売主').replace(/使い道|使いみち/g,'活用').replace(/家賃利益|家賃|貸したい|貸し出す/g,'賃貸').replace(/あける|譲る/g,'贈与').replace(/暮らす|移住|住みたい/g,'住む')/*相手・活用表現ゆれ（「買い手」=「買主」・「売り手」=「売主」・「使い道」=「活用」・「貸したい」=「賃貸」・「譲る」=「贈与」・「暮らす」=「住む」等）*/.replace(/ほろほろ|傷んて|傷み|劣化/g,'老朽化').replace(/白蟻/g,'しろあり').replace(/黴/g,'かひ').replace(/亀裂/g,'ひひ割れ').replace(/腐食/g,'腐つて').replace(/傾斜/g,'傾き').replace(/臭い|匂い/g,'におい').replace(/汚れ/g,'汚い').replace(/荒れ放題|荒れて/g,'荒れた')/*状態・劣化表現ゆれ（「ぼろぼろ」=「老朽化」・「白蟻」=「シロアリ」・「亀裂」=「ひび割れ」・「腐食」=「腐って」等）*/.replace(/お隣さん|お隣|隣の家|隣人|隣家/g,'隣地').replace(/きようかい(線|標|杭|石)/g,'きようかい').replace(/きようゆう私道|私道持分|私道負担/g,'私道').replace(/接道義務|接道条件|道路付か|道付か|路地/g,'接道').replace(/道路後退/g,'せつとはつく').replace(/上下水道|上水道/g,'水道').replace(/下水道/g,'下水').replace(/ふろはんかす|都市かす|ふろはん/g,'かす').replace(/合併浄化槽|単独浄化槽/g,'浄化槽').replace(/枝かはみ出している|はみ出している|はみ出し|はみ出て/g,'越境').replace(/事故物件|いわくつき|いわく付き|心理的瑕疵|告知事項/g,'告知').replace(/こみ屋敷|猫屋敷/g,'さんちふつ').replace(/騒音|くれむ/g,'とらふる').replace(/浸水想定|浸水|洪水|土砂災害/g,'はさと').replace(/電力会社|停電/g,'電気')/*境界・隣地・道路・設備表現ゆれ（「お隣さん」=「隣地」・「境界線」=「境界」・「私道持分」=「私道」・「道路後退」=「セットバック」・「プロパンガス」=「ガス」等）*/.replace(/建蔽率|かんへいりつ/g,'建へい率').replace(/ようせきりつ/g,'容積率').replace(/ちようせいくいき|調整区域/g,'市街化調整区域').replace(/農振地域|農振/g,'農業振興地域').replace(/れつとそん/g,'はさと特別警戒区域').replace(/いえろそん/g,'はさと警戒区域').replace(/急傾き地|かか地/g,'崖地').replace(/ようへき|よう壁/g,'擁壁').replace(/しはん/g,'地盤').replace(/えきしようか/g,'液状化').replace(/旧耐震基準/g,'旧耐震').replace(/新耐震基準/g,'新耐震').replace(/たいしん/g,'耐震').replace(/建築確認申請|確認申請/g,'建築確認').replace(/完了検査済証|検査済み証/g,'検査済証').replace(/既存不適格建築物/g,'既存不適格').replace(/違反建築物|違反建築/g,'違法建築').replace(/未とうき建物/g,'未とうき').replace(/ようとちいき|用途指定/g,'用途地域').replace(/絶対高さ/g,'高さ制限').replace(/道路斜線|隣地斜線|北側斜線/g,'斜線制限').replace(/防火指定/g,'防火地域').replace(/埋蔵文化財包蔵地|文化財包蔵地/g,'埋蔵文化財').replace(/景観条例|景観地区/g,'景観')/*法規制・防災表現ゆれ（「建蔽率」=「建ぺい率」・「調整区域」=「市街化調整区域」・「レッドゾーン」=「土砂災害特別警戒区域」・「ようへき」=「擁壁」・「確認申請」=「建築確認」等）*/.replace(/定期しやくち権|しやくち権|地代|そこち/g,'しやくち').replace(/共益費|修繕積立金|積立金|管理組合/g,'管理費').replace(/きようゆう持分|持分はいきやく/g,'持分').replace(/ろん残高|残高/g,'残債').replace(/任意はいきやく|競売物件/g,'競売').replace(/ていとう権/g,'ていとう').replace(/賃貸人|大家さん|大家|貸主|入居者/g,'賃貸')/*借地・管理・持分表現ゆれ（「地代」=「借地」・「共益費」=「管理費」・「共有持分」=「持分」・「ローン残高」=「残債」・「任意売却」=「競売」等）*/.replace(/助成金|給付金|支援金|奨励金/g,'補助金').replace(/減免|免除|軽減措置|軽減/g,'減せいきん').replace(/特定あきや等|管理不全あきや/g,'特定あきや').replace(/是正勧告/g,'勧告').replace(/役所代執行/g,'代執行').replace(/あきや等対策特別措置法|あきや対策特別措置法|あきや対策法/g,'あきや特措法').replace(/国庫帰属制度|国庫に帰属/g,'国庫帰属').replace(/耐震ちえつく/g,'耐震診断').replace(/耐震補強/g,'耐震改修').replace(/段差解消|手すり設置/g,'はりあふり').replace(/省えね|断熱改修/g,'断熱').replace(/そら発電|そらぱねる/g,'太陽光').replace(/蓄電池/g,'蓄電')/*補助金・支援制度表現ゆれ（「助成金」=「補助金」・「減免」=「減税」・「特定空家等」=「特定空き家」・「行政代執行」=「代執行」・「空き家対策法」=「空家特措法」等）*/.replace(/重説/g,'重要事項説明').replace(/契約書/g,'契約').replace(/申込書/g,'申込').replace(/買付証明書|買い付か/g,'買付').replace(/鍵渡し|鍵の引渡/g,'引渡').replace(/所有権移転/g,'移転とうき').replace(/融資特約|住宅ろん/g,'ろん')/*売買手続き表現ゆれ（「重説」=「重要事項説明」・「鍵渡し」=「引渡」・「買付証明書」=「買付」等）*/.replace(/いさんふんかつ協議書/g,'いさんふんかつ').replace(/家裁/g,'家庭裁判所').replace(/手続き/g,'手続').replace(/法定そうそく分/g,'そうそく分').replace(/遺留分侵害そうは請求|遺留分侵害/g,'遺留分').replace(/とうき簿謄本|とうき簿抄本|全部事項証明書|現在事項証明書/g,'とうき事項証明書').replace(/公証役所/g,'公正証書').replace(/小規模宅地等の特例/g,'小規模宅地特例').replace(/そうそく人の不存在/g,'そうそく人不存在').replace(/葬式ひよう/g,'葬儀ひよう').replace(/改葬/g,'墓しまい').replace(/認知機能低下/g,'認知症').replace(/そうそくほうき申述書|そうそくほうき申述/g,'そうそくほうき').replace(/そうそくほうきの期限|熟慮期間/g,'そうそくほうき期限').replace(/抹消とうき/g,'ていとう抹消').replace(/差し押さえ|差押さえ/g,'差押え').replace(/明か渡し/g,'明渡し').replace(/立ち退き/g,'立退き').replace(/現状回復/g,'原状回復').replace(/取得時効/g,'時効取得').replace(/さいかんちくふか通行権/g,'囲繞地通行権').replace(/賠償金/g,'損害賠償').replace(/示談/g,'和解').replace(/解約/g,'解除').replace(/ろん特約/g,'ろん').replace(/第3者のためにする契約/g,'3為契約').replace(/元付か/g,'元付').replace(/客付か/g,'客付').replace(/囲込み/g,'囲い込み').replace(/指定流通機構/g,'reins').replace(/重要事項説明書|35条書面/g,'重要事項説明').replace(/契約面/g,'37条書面').replace(/さてい報告書/g,'さてい書').replace(/指し値/g,'値引き').replace(/はいかい書/g,'はいかい')/*相続手続き・法務表現ゆれ（「遺産分割協議書」=「遺産分割」・「家裁」=「家庭裁判所」・「登記簿謄本」=「登記事項証明書」・「改葬」=「墓じまい」等）*/.replace(/かわにしし|かわにし|kawanishi/gi,'川西').replace(/たからつかし|たからつか|takarazuka/gi,'宝塚').replace(/いたみし|いたみ|itami/gi,'伊丹').replace(/あまかさきし|あまかさき|amagasaki/gi,'尼崎').replace(/にしのみやし|にしのみや|nishinomiya/gi,'西宮').replace(/こうへし|こうへ|kobe/gi,'神戸').replace(/いなかわちよう|いなかわまち|いなかわ|inagawa/gi,'猪名川').replace(/いかたし|いかた|ikeda/gi,'池田').replace(/おおさかし|おおさか|osaka/gi,'大阪').replace(/ねやかわし|ねやかわ|neyagawa/gi,'寝屋川').replace(/きようとし|きようと|kyoto/gi,'京都').replace(/ひようこかん|ひようこ|hyogo/gi,'兵庫').replace(/(川西|宝塚|伊丹|尼崎|西宮|神戸|池田|大阪|寝屋川|京都)市/g,'$1').replace(/猪名川町/g,'猪名川').replace(/兵庫県|兵庫かん/g,'兵庫').replace(/大阪府|大阪ふ/g,'大阪').replace(/京都府|京都ふ/g,'京都')/*地名・自治体表現ゆれ（「かわにし」=「川西市」・「たからづか」=「宝塚」・「kawanishi」=「川西」・「兵庫県」=「兵庫」等）*/.replace(/のせくち/g,'能勢口').replace(/なかやまかんのん/g,'中山観音').replace(/きよしこうしん/g,'清荒神').replace(/さかせかわ/g,'逆瀬川').replace(/にかわ/g,'仁川').replace(/きたくち/g,'北口').replace(/のせてんてつ|能勢電(?!鉄)/g,'能勢電鉄').replace(/はんきゆう/g,'阪急').replace(/はんしん/g,'阪神').replace(/けいはん/g,'京阪').replace(/(宝塚|神戸|京都)本線/g,'$1線').replace(/福知山線|ふくちやません/g,'JR宝塚線').replace(/東海道本線|とうかいとうほんせん/g,'JR神戸線').replace(/もよりえき|最寄駅|もよりの駅/g,'最寄り駅').replace(/こうりえん/g,'香里園').replace(/ひはりかおかはなやしき/g,'雲雀丘花屋敷').replace(/はなやしき/g,'花屋敷').replace(/めふしんしや/g,'売布神社').replace(/こうしえんくち/g,'甲子園口').replace(/こうしえん/g,'甲子園').replace(/むこのそう/g,'武庫之荘').replace(/しゆうそう/g,'13').replace(/かくえきていしや|各停/g,'各駅停車').replace(/えき/g,'駅').replace(/せん/g,'線').replace(/はすてい/g,'はす停').replace(/こうそくとうろ/g,'高速道路').replace(/こくとう/g,'国道').replace(/ふとう/g,'府道').replace(/かんとう/g,'県道').replace(/とほかん/g,'徒歩圏').replace(/とほ/g,'徒歩').replace(/つうきん/g,'通勤').replace(/つうかく/g,'通学').replace(/乗り換え|のりかえ/g,'乗換').replace(/かいさつ/g,'改札').replace(/きゆうこう/g,'急行').replace(/とつきゆう/g,'特急').replace(/かいそく/g,'快速').replace(/しゆうてん/g,'終電').replace(/しはつ/g,'始発')/*駅名・路線・交通表現ゆれ（「のせぐち」=「能勢口」・「なかやまかんのん」=「中山観音」・「はんきゅうたからづかせん」=「阪急宝塚線」・「福知山線」=「JR宝塚線」・「もよりえき」=「最寄り駅」等）*/.replace(/鉄筋こんくりと造|鉄筋こんくりと|[Rr][Cc]造/g,'鉄筋').replace(/軽量鉄骨|ふれはふ/g,'鉄骨').replace(/(\d)階建て/g,'$1階建').replace(/平屋建て/g,'平屋').replace(/吹き抜か|吹抜か/g,'吹抜').replace(/物置/g,'倉庫').replace(/井戸水/g,'井戸').replace(/えあこん/g,'冷暖房').replace(/給湯器/g,'給湯').replace(/追い焚き|おい焚き/g,'追焚').replace(/浴室|お風呂/g,'風呂').replace(/洗面台|洗面所/g,'洗面').replace(/押入れ/g,'押入').replace(/くろせつと/g,'収納').replace(/和室/g,'わしつ').replace(/洋室/g,'ようしつ').replace(/りひんく/g,'居間').replace(/たいにんく/g,'食堂').replace(/はるこに/g,'へらんた').replace(/玄関/g,'けんかん').replace(/といれ/g,'便所').replace(/きつちん/g,'台所').replace(/駐車すへす|かほと/g,'車庫').replace(/ゆかたんほう/g,'床暖房').replace(/おるてんか/g,'おる電化').replace(/屋根裏/g,'ろふと')/*構造・設備・間取り表現ゆれ（「RC造」=「鉄筋コンクリート」・「軽量鉄骨」=「鉄骨」・「2階建て」=「2階建」・「浴室」=「風呂」・「リビング」=「居間」等）*/.replace(/すはまかつと/g,'すは').replace(/こんひにえんすすとあ/g,'こんひに').replace(/お買い物|買い物/g,'買物').replace(/小学校|中学校|高等学校|高校/g,'学校').replace(/くりにつく|医療機関/g,'病院').replace(/保育園|幼稚園|こともの園/g,'保育所').replace(/郵便局/g,'郵便').replace(/図書館/g,'図書').replace(/緑地/g,'公園').replace(/治安/g,'安全').replace(/閑静/g,'静か').replace(/住宅街/g,'住宅地').replace(/眺望/g,'眺め').replace(/風通し/g,'通風').replace(/とらつくすとあ/g,'薬局').replace(/商店街/g,'商店').replace(/れすとらん/g,'飲食店').replace(/生活利便/g,'利便性').replace(/周辺環境/g,'環境').replace(/子育て/g,'育児').replace(/通学路/g,'通学').replace(/坂道/g,'坂').replace(/平坦/g,'平ら')/*周辺環境・生活利便表現ゆれ（「スーパーマーケット」=「スーパー」・「買い物」=「買物」・「小学校」=「学校」・「クリニック」=「病院」・「ドラッグストア」=「薬局」・「レストラン」=「飲食店」等）*/.replace(/火災保険|地震保険|損害保険|保険金|保険料/g,'保険').replace(/はさとまつふ|台風|地震|津波|豪雨|大雨|暴風|竜巻|落雷|水害|避難所|避難|被災|罹災/g,'はさと').replace(/断水/g,'水道').replace(/倒壊|全壊|半壊/g,'危険')/*災害・保険表現ゆれ（「台風」=「ハザード」・「地震」=「ハザード」・「水害」=「ハザード」・「火災保険」=「保険」・「断水」=「水道」等）*/.replace(/なんほ/g,'そうは').replace(/ほつたらかし|ほつといて|ほつとく/g,'放置').replace(/あかん/g,'てきない').replace(/しんとい/g,'大変').replace(/めつちや/g,'とても').replace(/ほちほち/g,'少しすつ').replace(/ほんまに/g,'本当に').replace(/ほんま/g,'本当').replace(/なんとかしたい|なんとか/g,'ほうほう').replace(/困つてる|困つて|かなわん|かなん/g,'困る').replace(/なんやかんや/g,'いろいろ').replace(/きようさん/g,'たくさん').replace(/ほろい/g,'老朽化').replace(/くさい/g,'におい').replace(/きたない/g,'汚い').replace(/良い/g,'よい').replace(/ええ/g,'よい').replace(/ちやう/g,'違う').replace(/やすう/g,'安く').replace(/やすい/g,'安い').replace(/たかい/g,'高い').replace(/ふるい/g,'古い').replace(/ちかい/g,'近い').replace(/とおい/g,'遠い').replace(/ひろい/g,'広い').replace(/せまい/g,'狭い').replace(/あかるい/g,'明るい').replace(/くらい/g,'暗い').replace(/しすか/g,'静か').replace(/やつはり/g,'やはり').replace(/とりあえす/g,'ます').replace(/あきらめる/g,'諦める').replace(/やんか|やねん/g,'').replace(/んか$/g,'')/*関西弁・口語表現ゆれ（「なんぼ」=「相場」・「ほったらかし」=「放置」・「あかん」=「できない」・「しんどい」=「大変」・「ほんま」=「本当」等）*/.replace(/を教えて|を知りたい|をしりたい|について|とは|つて何|とういうこと|てしようか|のてすか|てすか|ますか|くたさい|おねかいします|おしえて|知りたい|しりたい|てすね|ますね|てすよ|ますよ/g,'')/*質問・丁寧表現ゆれ（「空き家ですか」=「空き家」・「相続について」=「相続」・「査定を教えてください」=「査定」・「相場を知りたい」=「相場」等）*/.replace(/裁定/g,'さてい').replace(/冬季|動機/g,'とうき').replace(/教会/g,'きようかい').replace(/海底/g,'かいたい').replace(/空屋|秋や|秋屋/g,'あきや').replace(/倍却/g,'はいきやく').replace(/手数用/g,'てすうりよう').replace(/固定資産制/g,'こていしさんせい').replace(/残地物|三置物/g,'さんちふつ').replace(/皿地/g,'さらち').replace(/農知/g,'のうち').replace(/低当/g,'ていとう').replace(/共遊|協有/g,'きようゆう').replace(/借知/g,'しやくち').replace(/想続/g,'そうそく').replace(/再建築不下/g,'さいかんちくふか').replace(/そうそく財産分活/g,'いさんふんかつ')/*同音異義・誤変換表現ゆれ（「裁定」=「査定」・「冬季」=「登記」・「教会」=「境界」・「海底」=「解体」・「空屋」=「空き家」等）*/.replace(/(いち|に|さん|よん|し|こ|ろく|なな|しち|はち|きゆう|く)(万|億)/g,function(m,a,b){var d={'いち':1,'に':2,'さん':3,'よん':4,'し':4,'こ':5,'ろく':6,'なな':7,'しち':7,'はち':8,'きゆう':9,'く':9};return String(d[a]*(b==='万'?10000:100000000))}).replace(/(\d+(?:\.\d+)?)(まん|おく|ひやく|しゆう)/g,function(m,n,u){return String(Math.round(parseFloat(n)*({'まん':10000,'おく':100000000,'ひやく':100,'しゆう':10}[u])))}).replace(/万/g,'10000').replace(/億/g,'100000000').replace(/(?:しゆう|ひやく|きゆう|いち|さん|よん|ろく|なな|しち|はち|せろ|れい|まん|おく|線|いつ|はつ|ろつ|に(?!ち)|し|こ|く)+/g,function(m){var toks=m.match(/しゆう|ひやく|きゆう|いち|さん|よん|ろく|なな|しち|はち|せろ|れい|まん|おく|線|いつ|はつ|ろつ|に|し|こ|く/g);var digit={'せろ':0,'れい':0,'いち':1,'に':2,'さん':3,'よん':4,'し':4,'こ':5,'ろく':6,'なな':7,'しち':7,'はち':8,'きゆう':9,'く':9,'いつ':1,'はつ':8,'ろつ':6};var unit={'しゆう':10,'ひやく':100,'線':1000};var hasUnit=toks.some(function(t){return unit[t]||t==='まん'||t==='おく'});if(!hasUnit){if(toks.length===1&&digit[toks[0]]!==undefined&&toks[0].length>1)return String(digit[toks[0]]);return m}var total=0,section=0,cur=null;for(var i=0;i<toks.length;i++){var t=toks[i];if(digit[t]!==undefined)cur=digit[t];else if(unit[t]){section+=(cur===null?1:cur)*unit[t];cur=null}else if(t==='まん'){total+=(section+(cur||0)||1)*10000;section=0;cur=null}else if(t==='おく'){total+=(section+(cur||0)||1)*100000000;section=0;cur=null}}return String(total+section+(cur||0))}).replace(/(\d)えん/g,'$1円').replace(/(\d)ねん/g,'$1年').replace(/(\d)さい/g,'$1歳').replace(/(\d)かけつ/g,'$1か月').replace(/(\d)にち/g,'$1日')/*数字読み仮名ゆれ（「さんぜんまんえん」=「3000万円」・「よんじゅうご」=「45」・「いちまん」=「1万円」等）*/.replace(/老人ほむ|施設施設|特養|くるふほむ|ていさひす/g,'施設').replace(/高齢者|お年寄り|年寄り|老人|しにあ|老後/g,'高齢').replace(/生前整理|えんていんくのと/g,'終活').replace(/暦年贈与/g,'生前贈与').replace(/年金暮らし/g,'年金').replace(/物忘れ/g,'認知症').replace(/後見人|任意後見/g,'成年後見')/*高齢・終活表現ゆれ（「お年寄り」=「高齢者」・「生前整理」=「終活」・「特養」=「老人ホーム」・「物忘れ」=「認知症」・「後見人」=「成年後見」等）*/.replace(/3ちふつ整理業者|3ちふつ整理|3ちふつ回収業者|3ちふつ回収|家財処分|家財|粗大こみ|家具|電化製品|家電|こみ出し|こみ/g,'3ちふつ').replace(/供養|お焚き上け|焚き上け/g,'墓').replace(/廃棄/g,'処分').replace(/かたつか業者|整理業者/g,'かたつか').replace(/掃除|剪定|除草/g,'管理').replace(/庭木|植木/g,'庭').replace(/害虫|ねすみ/g,'しろあり').replace(/駐車(?!場)/g,'車庫').replace(/近所付き合い|自治会|町内会|回覧板/g,'近所')/*残置物・片付け・処分表現ゆれ（「遺品整理」=「残置物」・「粗大ごみ」=「残置物」・「供養」=「墓」・「掃除」=「管理」・「自治会」=「近所」等）*/.replace(/1括さてい|机上さてい|簡易さてい|無料さてい|不動産さてい|そうはさてい|そうさてい|いきやくさてい|比較さてい|さてい依頼|さてい書|相見積もり|相見積り|見積もり|見積り|見積書|見積/g,'さてい').replace(/買取業者|業者買取|直接買取|買取そう/g,'買取').replace(/現金化/g,'いきやく').replace(/無料相談|いきやく相談/g,'相談').replace(/最高値|高値/g,'そう')/*買取・査定方法表現ゆれ（「一括査定」=「査定」・「見積もり」=「査定」・「買取業者」=「買取」・「現金化」=「売却」・「無料相談」=「相談」・「高値」=「相場」等）*/.replace(/あきやはんく登録|あきやはんく掲載/g,'あきやはんく').replace(/移り住む|定住/g,'住む').replace(/2拠点生活|車庫経営/g,'活用').replace(/民泊|しえあはうす/g,'賃貸').replace(/太陽光発電/g,'太陽光').replace(/ほたるさい|[Ss][Uu][Uu][Mm][Oo]|すも|あつ徒歩む|ほむす/g,'ほたる').replace(/物件掲載|ねつと掲載/g,'掲載').replace(/ちらし配布|ほすていんく/g,'ちらし').replace(/広告宣伝|宣伝/g,'広告').replace(/ろん撮影|空撮|写真撮影/g,'写真').replace(/間取図/g,'間取').replace(/公図/g,'図面').replace(/地積測量図/g,'測量').replace(/物件情報/g,'物件').replace(/販売活動|売り出し/g,'販売').replace(/成約事例|取引事例|いきやく事例/g,'成約').replace(/実績紹介/g,'実績')/*空き家バンク・移住・活用・販売活動表現ゆれ（「空き家バンク登録」=「空き家バンク」・「定住」=「移住」・「民泊」=「賃貸」・「SUUMO」=「ポータル」・「ポスティング」=「チラシ」・「空撮」=「写真」等）*/.replace(/4004んさ|かりしんさ|ほんしんさ|事前審査|仮審査|本審査/g,'審査').replace(/へんとうきんり|こていきんり|変動金利|固定金利|利息|利子|きんり/g,'金利').replace(/くりあけへんさい|繰り上け返済|繰上返済|返済負担率|返済比率|へんさい/g,'返済').replace(/借り換え|借換え|かりかえ/g,'借換').replace(/たんたいしんようせいめいほけん|団体信用生命保険|団信|たんしん/g,'保険').replace(/ろん控除|こうしよ/g,'控除').replace(/しこしきん|自己資金/g,'手付').replace(/ほしようりよう|保証料|連帯保証人|保証人|ほしよう/g,'保証').replace(/事務てすうりよう/g,'てすうりよう').replace(/ふらつと35|りはほたるけし|融資|ゆうし/g,'ろん').replace(/りすはつく/g,'いきやく').replace(/しんさ/g,'審査')/*住宅ローン・審査・金利表現ゆれ（「事前審査」=「審査」・「変動金利」=「金利」・「繰り上げ返済」=「返済」・「借り換え」=「借換」・「団信」=「保険」・「住宅ローン控除」=「控除」・「自己資金」=「頭金」・「保証料」=「保証」・「融資」=「ローン」・「リースバック」=「売却」等）*/.replace(/訪問買取|押し買い|押し買/g,'訪問購入').replace(/悪徳業者|悪質業者|悪徳|悪質/g,'業者').replace(/詐欺|騙された|騙され|たまされた/g,'とらふる').replace(/飛ひ込み営業|訪問販売|電話勧誘|しつこい勧誘/g,'勧誘').replace(/消費者ほつとline|ほつとline/g,'消費者').replace(/消費者1000た/g,'消費生活1000た').replace(/特商法/g,'特定商取引法').replace(/きやんせる|返金|契約解除/g,'解除')/*訪問買取・消費者トラブル・解約表現ゆれ（「訪問買取」=「訪問購入」・「悪徳業者」=「業者」・「詐欺」=「トラブル」・「飛び込み営業」=「勧誘」・「消費者ホットライン」=「消費者」・「キャンセル」=「解約」等）*/.replace(/おねかいします|お願いします|たかても|たか|ても|ありま線|あります|てきない|てきる|てき|している|したい|した|して|する|なります|なる|ある|てす|ます|いい|のて|のに|から|まて|より|は|を|に|の|へ|と|も/g,'').replace(/([一-龠々ぁ-ん])か(?=[一-龠々])/g,'$1').replace(/([一-龠々])て(?=[一-龠々])/g,'$1')/*文章・助詞表現ゆれ（「空き家を売りたいです」=「空き家売却」・「相談だけでもいいですか」=「相談」・「実家が遠方にある」=「空き家遠方」・「兄弟で共有している家」=「兄弟共有家」等）*/.toLowerCase(); };
  var fmt = function (n) { return Math.round(n).toLocaleString('ja-JP'); };
  var man = function (yen) {
    var v = Math.round((yen / 10000) * 10) / 10;
    return v.toLocaleString('ja-JP', { minimumFractionDigits: (v % 1 === 0 ? 0 : 1), maximumFractionDigits: 1 }) + '万円';
  };

  var loading = false;
  function loadDistrict() {
    if (loading) return;
    loading = true;
    var controller = ('AbortController' in window) ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 10000) : null;
    fetch('/assets/data/district/' + encodeURIComponent(slug) + '.json', controller ? { signal: controller.signal } : undefined)
      .then(function (r) { if (!r.ok) throw new Error('district: HTTP ' + r.status); return r.json(); })
      .then(function (city) {
        clearTimeout(timer);
        loading = false;
        if (!city || !city.districts) return;
        if (calcRoot) { try { initCalc(calcRoot, city.districts, fmt, man, city.city); } catch (e) { /* 他の機能を止めない */ } }
        if (tableRoot) { try { initTable(tableRoot, city.districts, fmt); } catch (e) { /* 同上 */ } }
      })
      .catch(function () {
        clearTimeout(timer);
        loading = false;
        var note = tableRoot ? tableRoot.querySelector('.dist-count') : document.querySelector('.dist-count');
        if (!note) return;
        note.textContent = '地区データの読み込みに失敗しました。 ';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dist-retry-btn';
        btn.textContent = 'もう一度読み込む';
        btn.addEventListener('click', function () { btn.disabled = true; loadDistrict(); });
        note.appendChild(btn);
      });
  }
  loadDistrict();

  function initCalc(root, districts, fmt, man, cityName) {
    var sel = root.querySelector('.dist-select');
    var areaInput = root.querySelector('.dist-area');
    var elMedian = root.querySelector('.dist-median');
    var elTsubo = root.querySelector('.dist-tsubo');
    var elCount = root.querySelector('.dist-count');
    var elRange = root.querySelector('.dist-range');
    var result = root.querySelector('.dist-result');
    var elEstimate = root.querySelector('.dist-estimate');
    var elEstNote = root.querySelector('.dist-est-note');
    var cta = root.querySelector('.dist-cta');
    if (!sel) return;
    if (result) { result.setAttribute('role', 'status'); result.setAttribute('aria-live', 'polite'); result.setAttribute('aria-atomic', 'true'); }

    var byName = {};
    districts.forEach(function (d) { byName[d.name] = d; });
    districts.slice().sort(function (a, b) { return a.name.localeCompare(b.name, 'ja'); }).forEach(function (d) {
      var opt = document.createElement('option');
      opt.value = d.name;
      opt.textContent = d.name;
      sel.appendChild(opt);
    });

    function update() {
      var d = byName[sel.value];
      var rawArea = kanjiNum(String(areaInput ? areaInput.value : '').normalize('NFKC')); var area = parseFloat(rawArea.replace(/[,、\s]|約|平方メートル|平米|m2|築|年|歳/g,'')) * (/坪/.test(rawArea) ? 3.306 : 1); /*坪表記は選択単位より優先し㎡へ換算*/
      if (!d) {
        if (result) result.classList.remove('show');
        return;
      }
      if (elMedian) elMedian.textContent = fmt(d.median) + '円/㎡';
      if (elTsubo) elTsubo.textContent = fmt(d.tsubo) + '円/坪';
      if (elCount) elCount.textContent = d.n + '件' + (d.n < 5 ? '（参考値）' : '');
      if (elRange) elRange.textContent = fmt(d.q25) + '〜' + fmt(d.q75) + '円/㎡';
      if (!area || area <= 0) {
        if (result) result.classList.remove('show');
        return;
      }
      var est = d.median * area;
      if (elEstimate) elEstimate.textContent = '約' + man(est);
      if (elEstNote) {
        elEstNote.textContent = '中央値で計算した概算です。同じ地区の取引の中央の約半数は ' +
          man(d.q25 * area) + '〜' + man(d.q75 * area) + ' の範囲に収まります。' +
          (d.n < 5 ? 'この地区は取引事例が少ないため、参考値としてご覧ください。' : '');
      }
      if (!update.__estShown) { update.__estShown = true; trackDist('estimate'); }
      if (cta) cta.href = '/form/?city=' + encodeURIComponent(cityName || '') + '&district=' + encodeURIComponent(d.name) + '&area=' + encodeURIComponent(area) + '&estimate=' + Math.round(est);
      if (result) result.classList.add('show');
    }
    sel.addEventListener('change', function () { trackDist('select'); update(); });
    if (areaInput) areaInput.addEventListener('input', update);
  }

  function initTable(root, districts, fmt) {
    var tbody = root.querySelector('.dist-tbody');
    var search = root.querySelector('.dist-search');
    var count = root.querySelector('.dist-count');
    var wrap = root.querySelector('.dist-table-wrap');
    if (!tbody) return;
    if (count) { count.setAttribute('role', 'status'); count.setAttribute('aria-live', 'polite'); }

    var INITIAL = 12; // 初期表示は上位12地区＋展開ボタン（全件HTMLはSEO用に保持、JSで絞る）
    var expanded = false;
    var searching = false;
    var currentList = null;

    // 横スクロール明示: 右端フェード（スクロール可能な間だけ表示）
    var frame = null;
    if (wrap && wrap.parentNode) {
      frame = document.createElement('div');
      frame.className = 'dist-table-frame';
      wrap.parentNode.insertBefore(frame, wrap);
      frame.appendChild(wrap);
    }
    var fadeTicking = false;
    function updateFade() {
      fadeTicking = false;
      if (!frame || !wrap) return;
      var canX = wrap.scrollWidth > wrap.clientWidth + 4 &&
        wrap.scrollLeft < wrap.scrollWidth - wrap.clientWidth - 4;
      frame.classList.toggle('can-scroll-x', canX);
    }
    if (wrap) {
      var queueFade = function () {
        if (fadeTicking) return;
        fadeTicking = true;
        requestAnimationFrame(updateFade);
      };
      wrap.addEventListener('scroll', queueFade, { passive: true });
      window.addEventListener('resize', queueFade);
    }

    // 展開ボタン（地区数が初期表示を超える場合のみ）
    var expandBtn = null;
    if (districts.length > INITIAL && frame && frame.parentNode) {
      expandBtn = document.createElement('button');
      expandBtn.type = 'button';
      expandBtn.className = 'dist-expand-btn';
      expandBtn.setAttribute('aria-expanded', 'false');
      frame.parentNode.insertBefore(expandBtn, frame.nextSibling);
      expandBtn.addEventListener('click', function () {
        expanded = !expanded;
        if (expanded) trackDist('table_expand');
        if (!expanded && wrap) wrap.scrollTop = 0;
        render(currentList);
      });
    }

    var maxMedian = districts.reduce(function (m, d) { return Math.max(m, d.median); }, 0);
    var sorted = districts.slice().sort(function (a, b) { return b.median - a.median; });

    function render(list) {
      currentList = list;
      var shown = (searching || expanded) ? list : list.slice(0, INITIAL);
      tbody.textContent = '';
      shown.forEach(function (d) {
        var tr = document.createElement('tr');
        var tdName = document.createElement('td');
        tdName.textContent = d.name;
        if (d.n < 5) {
          var badge = document.createElement('span');
          badge.textContent = '参考値';
          badge.style.cssText = 'display:inline-block;margin-left:6px;padding:1px 7px;border:1px solid var(--pink);color:var(--pink);border-radius:99px;font-size:12.5px;font-weight:700;';
          tdName.appendChild(badge);
        }
        var tdMedian = document.createElement('td');
        tdMedian.textContent = fmt(d.median);
        var bar = document.createElement('span');
        bar.className = 'med-bar';
        bar.style.setProperty('--med-ratio', maxMedian ? (d.median / maxMedian).toFixed(3) : '0');
        bar.appendChild(document.createElement('i'));
        tdMedian.appendChild(bar);
        var tdTsubo = document.createElement('td');
        tdTsubo.textContent = fmt(d.tsubo);
        var tdN = document.createElement('td');
        tdN.textContent = d.n + '件';
        var tdRange = document.createElement('td');
        tdRange.textContent = fmt(d.q25) + '〜' + fmt(d.q75);
        tr.appendChild(tdName); tr.appendChild(tdMedian); tr.appendChild(tdTsubo); tr.appendChild(tdN); tr.appendChild(tdRange);
        tbody.appendChild(tr);
      });
      if (count) {
        if (searching) {
          count.textContent = sorted.length + '地区中 ' + list.length + '件を表示中。';
        } else if (expanded || list.length <= INITIAL) {
          count.textContent = '全' + sorted.length + '地区（中央値の高い順）。取引件数が5件未満の地区は「参考値」と表示しています。';
        } else {
          count.textContent = '全' + sorted.length + '地区のうち上位' + INITIAL + '地区を表示中（中央値の高い順）。取引件数が5件未満の地区は「参考値」と表示しています。';
        }
      }
      if (expandBtn) {
        expandBtn.style.display = searching ? 'none' : '';
        expandBtn.textContent = expanded
          ? '上位' + INITIAL + '地区だけ表示する ▲'
          : '全' + sorted.length + '地区を見る ▼';
        expandBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      }
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(updateFade);
      else updateFade();
    }
    render(sorted);
    if (search) {
      var searched = false;
      search.addEventListener('input', function () {
        var terms = search.value.split(/[\s\u3000、・,，\/／|｜+＋\-－‐‑‒–—―()（）「」『』【】［］\[\]〈〉《》"“”'‘’：:；;？?！!。…~〜＝=＆&＠@＃#＊*＿_＼\\]+/).map(norm).filter(Boolean); /* 複数語AND検索・区切り記号ゆれ・括弧・ハイフンゆれ・異体字ゆれ（「空き家（税金）」「清和台-西」「3000万円」等） */
        searching = !!terms.length;
        var list = terms.length ? sorted.filter(function (d) { var nm = norm(d.name); return terms.every(function (t) { return nm.indexOf(t) >= 0; }); }) : sorted;
        if (terms.length && !searched) { searched = true; trackDist('table_search'); }
        render(list);
      });
    }
  }
})();
