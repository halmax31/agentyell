function kanjiDigits(s){var m={'〇':'0','零':'0','一':'1','二':'2','三':'3','四':'4','五':'5','六':'6','七':'7','八':'8','九':'9'};return String(s).replace(/[〇零一二三四五六七八九]/g,function(ch){return m[ch]})}/*電話・郵便番号の漢数字ゆれ（「〇九〇…」「六六六-〇〇一七」等）を1桁ずつ数字へ*/
function kanjiNum(s){var d='〇一二三四五六七八九',u={'十':10,'百':100,'千':1000,'万':10000};function kv(m){var n=0,c=0;for(var i=0;i<m.length;i++){var ch=m[i];if(u[ch]){n+=(c||1)*u[ch];c=0}else c=d.indexOf(ch)}return n+c}return String(s).replace(/(\d)([千百十])/g,function(m,a,b){return d[+a]+b}).replace(/(\d+(?:\.\d+)?)万(\d{1,4}(?![\d千百十])|[〇一二三四五六七八九十百千]+)?/g,function(m,a,b){return String(parseFloat(a)*10000+(b?(/^\d+$/.test(b)?parseInt(b,10):kv(b)):0))}).replace(/[〇一二三四五六七八九十百千万]+(\d{1,4}(?!\d))?/g,function(m,b){return String(kv(b?m.slice(0,m.length-b.length):m)+(b?parseInt(b,10):0))})}/*万表記ゆれ（「1万平米」「一万二千」等）・漢数字ゆれを数字へ*/
/* 夜通し第62弾: 動きを減らす設定ではJSのなめらかスクロールも止める（CSS側はsite-polishで対応済み） */
function aeScrollBehavior(){return (window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)?'auto':'smooth';}
// ====== GAS API エンドポイント ======
// 以下の URL を自分の Google Apps Script デプロイ URL に置き換えてください
// デプロイ URL の形式: https://script.google.com/macros/s/[SCRIPT_ID]/exec
var GAS_URL='https://script.google.com/macros/s/AKfycbznHcSClJjF6sqtZpcuzamX5Az1TSvjYMVKP4UPSVOqK7FEQK6VFmyNT2Z_EHiW8JG0/exec'; // AGEnt-YeLL Assessment API

// ====== GA4 ステップ計測（離脱地点の把握用。送信フローの挙動は変えない） ======
// form_start: 最初のフォーカス/入力で1回だけ / address_complete: 住所入力が揃った時点で1回だけ
// assess_result_view: 結果表示時（showResult内） / 送信地点は既存の assess_complete（showResult内）を維持
var formStarted=false;
function trackFormStart(){
  if(formStarted) return; formStarted=true;
  if(typeof gtag==='function')gtag('event','form_start',{page:location.pathname});
  if(typeof window.clarity==='function'){window.clarity('event','form-start');window.clarity('set','form_started','yes');}
}
var addressCompleted=false;
function trackAddressComplete(){
  if(addressCompleted) return; addressCompleted=true;
  if(typeof gtag==='function')gtag('event','address_complete',{page:location.pathname});
}
(function(){
  var fs=document.getElementById('form-section');
  if(fs){ fs.addEventListener('focusin',trackFormStart); fs.addEventListener('input',trackFormStart); }
  var cityEl=document.getElementById('f-city');
  if(cityEl){ cityEl.addEventListener('input',function(){ if(!cityEl.readOnly&&/[市区町村村]$/.test(cityEl.value.trim())) trackAddressComplete(); }); }
})();

// ====== GA4 項目別ファネル計測（どこで止まったかを実測する。入力値は一切送らない） ======
// form_field_focus: 項目に初めて触れた / form_field_complete: 項目が初めて埋まった
// form_section_view: セクション到達（必須/任意/送信ボタン）
// form_submit_click: 送信ボタン押下 / form_submit_error: 検証で止まった理由 / form_submit: 検証通過して送信
// form_email_toggle: メール受取のON/OFF / form_zip_lookup: 郵便番号検索の結果 / form_escape_click: 電話・LINE逃げ道
// form_abandon: 送信せず離脱（最後に触れた項目・埋まった項目数）
var funnelFields={
  'f-type':'property_type','f-zip':'zip','f-city':'city','f-addr':'address_detail',
  'f-email':'email','f-land':'land_area','f-bldg':'building_area','f-age-era':'age_era',
  'f-age-year':'age_year','f-struct':'structure','f-cond':'condition','f-name':'name','f-tel':'tel'
};
var funnelFocused={}, funnelCompleted={}, funnelLastField='', funnelSubmitted=false;
function funnelEvent(name,params){
  var p={page:location.pathname};
  if(params) for(var k in params) p[k]=params[k];
  if(typeof gtag==='function') gtag('event',name,p);
  // Clarity側: 主要ステップはイベント、最後に触れた項目はタグ（録画の絞り込み用。値は送らない）
  if(typeof window.clarity==='function'){
    if(name==='form_field_focus'&&params&&params.field) window.clarity('set','form_last_field',params.field);
    else if(name==='form_submit'||name==='form_submit_error'||name==='form_section_view') window.clarity('event',name.replace(/_/g,'-')+(params&&params.section?'-'+params.section:''));
  }
}
function funnelCompleteCount(){ return Object.keys(funnelCompleted).length; }
(function(){
  var fs=document.getElementById('form-section');
  if(!fs) return;
  fs.addEventListener('focusin',function(e){
    var name=funnelFields[e.target&&e.target.id];
    if(!name) return;
    funnelLastField=name;
    if(!funnelFocused[name]){ funnelFocused[name]=true; funnelEvent('form_field_focus',{field:name}); }
  });
  var onFill=function(e){
    var el=e.target, name=funnelFields[el&&el.id];
    if(!name||funnelCompleted[name]) return;
    if(el.value&&String(el.value).trim()!==''){
      funnelCompleted[name]=true;
      funnelEvent('form_field_complete',{field:name});
    }
  };
  fs.addEventListener('change',onFill);
  fs.addEventListener('focusout',onFill);
  // セクション到達（スクロールで見えた時点で1回だけ）
  if('IntersectionObserver' in window){
    var sections=[['required',fs.querySelector('.card-req')],['optional',fs.querySelector('.card-opt')],['submit',document.getElementById('assess-submit-btn')]];
    var seen={};
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(!en.isIntersecting) return;
        var sec=en.target.getAttribute('data-funnel-section');
        if(sec&&!seen[sec]){ seen[sec]=true; funnelEvent('form_section_view',{section:sec}); io.unobserve(en.target); }
      });
    },{threshold:0.3});
    sections.forEach(function(pair){ if(pair[1]){ pair[1].setAttribute('data-funnel-section',pair[0]); io.observe(pair[1]); } });
  }
  // メール受取トグル（inline onclick の後に実行されるため、切替後の状態が読める）
  var et=document.getElementById('email-toggle');
  if(et) et.addEventListener('click',function(){ funnelEvent('form_email_toggle',{mode:emailMode?'on':'off'}); });
  // 逃げ道（電話・LINE）
  var esc=fs.querySelectorAll('.escape-btn');
  if(esc[0]) esc[0].addEventListener('click',function(){ funnelEvent('form_escape_click',{kind:'phone'}); });
  if(esc[1]) esc[1].addEventListener('click',function(){ funnelEvent('form_escape_click',{kind:'line'}); });
  // 送信ボタン押下（検証で止まる分も含めて数える）
  var sb=document.getElementById('assess-submit-btn');
  if(sb) sb.addEventListener('click',function(){ funnelEvent('form_submit_click',{completed_fields:funnelCompleteCount()}); });
  // 離脱（入力を始めたのに送信しなかった場合だけ。値は送らない）
  window.addEventListener('pagehide',function(){
    if(!formStarted||funnelSubmitted) return;
    if(typeof gtag==='function') gtag('event','form_abandon',{
      page:location.pathname,last_field:funnelLastField||'none',
      completed_fields:funnelCompleteCount(),transport_type:'beacon'
    });
    if(typeof window.clarity==='function') window.clarity('event','form-abandon');
  });
})();

var emailMode=true; // 初期状態はチェックあり（お客様が外すと、メールなしで査定できる）
var precScore=0;
var lastAssessProps=null; // doAssess()で構築し、showResult()の表示分岐に使う

// 初期化時にメールモード OFF + チェック非表示 + クエリパラメータ自動入力
window.addEventListener('load',function(){
  emailMode=true;
  document.getElementById('tcheck').className='tcheck';
  document.getElementById('email-toggle').className='email-toggle';
  document.getElementById('email-fields').className='email-fields';
  document.getElementById('contact-opt').className='contact-opt';
  
  // ◆ URLクエリパラメータを解析して自動入力
  var params = new URLSearchParams(window.__AE_REFILL_PARAMS || window.location.search);
  var numParam=function(v){return kanjiNum(String(v||'').normalize('NFKC')).replace(/[,、\s]|約|平方メートル|平米|m2|築|年|歳/g,'');}; // 引き継ぎURLの全角数字・カンマゆれ吸収
  var areaParam=function(v){var s=kanjiNum(String(v||'').normalize('NFKC'));var n=parseFloat(s.replace(/[,、\s]|約|平方メートル|平米|m2|築|年|歳/g,''));if(isNaN(n))return numParam(v);return String(Math.round(n*(/坪/.test(s)?3.306:1)*100)/100);}; // 坪表記は選択単位より優先し㎡へ換算
  var district = params.get('district');    // 地区名
  var area = areaParam(params.get('area'));            // 土地面積
  var estimate = numParam(params.get('estimate'));    // 参考査定額
  
  // 土地面積を自動入力
  if(area && !isNaN(area)){
    document.getElementById('f-land').value = area;
    document.getElementById('f-land-unit').value = 'm2';
  }
  
  // 地区相場ページからの引き継ぎ（地区名を住所欄へ。郵便番号が分からなくても進める）
  var dCity = params.get('city') || '';
  if(district || dCity){
    if(dCity){ document.getElementById('f-city').value = dCity; }
    document.getElementById('city-f').style.display='';
    document.getElementById('addr-f').style.display='';
    var fAddr = document.getElementById('f-addr');
    if(fAddr && !fAddr.value){ fAddr.value = district; }
    var db = document.createElement('div');
    db.style.cssText = 'background:#EEF2FB;border-radius:8px;padding:11px;font-size:13px;color:#1C3B8C;margin-bottom:10px;border-left:3px solid #C93366;';
    var pinIc = document.createElement('span'); pinIc.setAttribute('aria-hidden','true'); pinIc.innerHTML = '<svg class="ae-ic" style="width:16px;height:16px;vertical-align:-.14em;flex:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-5.5-7-11a7 7 0 1 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/></svg> ';
    db.appendChild(pinIc);
    db.appendChild(document.createTextNode((dCity ? dCity + ' ' : '') + (district || '') + ' の相場ページから来ていただきました。' + (district ? '地区名を引き継いでいます。' : '') + '番地まで入れると精度が上がります。'));
    document.getElementById('form-section').insertBefore(db, document.getElementById('form-section').firstChild);
  }

  // 参考査定額をバナーとして表示（任意）
  if(estimate && !isNaN(estimate)){
    var estHTML = '<svg class="ae-ic" style="width:16px;height:16px;vertical-align:-.14em;flex:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-5.5-7-11a7 7 0 1 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/></svg> エリア計算から：<strong>¥' + Math.round(estimate/10000) + '万</strong>（参考値）';
    var banner = document.createElement('div');
    banner.style.cssText = 'background:#EEF2FB;border-radius:8px;padding:11px;font-size:13px;color:#1C3B8C;margin-bottom:10px;border-left:3px solid #C93366;';
    banner.innerHTML = estHTML;
    document.getElementById('form-section').insertBefore(banner, document.getElementById('form-section').firstChild);
  }

  // ◆ 再査定の引き継ぎ（受付メールのボタンから。入力済みを引き継ぎ、不足分だけ目立たせる）
  if(params.get('refill')==='1'){
    var setV=function(id,v){ if(v) document.getElementById(id).value=v; };
    setV('f-name', params.get('name'));
    setV('f-email', params.get('email'));
    setV('f-tel', params.get('tel'));
    setV('f-addr', params.get('addr'));
    setV('f-city', params.get('city'));
    if(params.get('city')){ document.getElementById('city-f').style.display=''; document.getElementById('addr-f').style.display=''; }
    setV('f-type', params.get('type'));
    setV('f-struct', params.get('struct'));
    setV('f-cond', params.get('cond'));
    if(params.get('land')){ document.getElementById('f-land').value=areaParam(params.get('land')); document.getElementById('f-land-unit').value='m2'; }
    if(params.get('bldg')){ document.getElementById('f-bldg').value=areaParam(params.get('bldg')); document.getElementById('f-bldg-unit').value='m2'; }
    var ageRaw=String(params.get('age')||'').normalize('NFKC').replace(/年\s*[0-9〇一二三四五六七八九十]{1,3}月.*$/,'年'); // 年月ゆれ（「昭和63年4月」「1985年4月」は月以降を落とす。年を消すと634・19854に連結され築0年化するため） var ageEra=/大正|大(?=[\d〇一二三四五六七八九十元])|T(?=[\d元])/i.test(ageRaw)?1911:(/明治|明(?=[\d〇一二三四五六七八九十元])|M(?=[\d元])/i.test(ageRaw)?1867:(/昭和|昭(?=[\d〇一二三四五六七八九十元])|S(?=[\d元])/i.test(ageRaw)?1925:(/平成|平(?=[\d〇一二三四五六七八九十元])|H(?=[\d元])/i.test(ageRaw)?1988:(/令和|令(?=[\d〇一二三四五六七八九十元])|R(?=[\d元])/i.test(ageRaw)?2018:0)))); var ageNum=parseInt(numParam(ageRaw.replace(/元年/g,'1').replace(/大正|明治|昭和|平成|令和|西暦|大|明|昭|平|令|[TMSHR]/gi,'').replace(/元/g,'1')),10); var ageY=/新築/.test(ageRaw)?0:(ageNum>=1900?new Date().getFullYear()-ageNum:(ageEra&&!isNaN(ageNum)?new Date().getFullYear()-(ageEra+ageNum):ageNum)); // 西暦併記ゆれ（「2003年（平成15年）」の引き継ぎは西暦を優先） // 新築・築0年ゆれ・元号略記ゆれ（S63・H15・昭63等）・大正・明治ゆれ（大正10・明治40・T10・M40等）・西暦の引き継ぎも落とさない
    if(params.get('age')&&!isNaN(ageY)&&ageY>=0){
      document.getElementById('f-age-era').value='w';
      var yIn=document.getElementById('f-age-year');
      yIn.style.display='';
      yIn.placeholder='西暦（例：1985）';
      yIn.value=new Date().getFullYear()-ageY;
    }
    var miss=[];
    var checkM=function(id,label){ var el=document.getElementById(id); if(el&&!el.value){ el.classList.add('miss'); miss.push({el:el,label:label}); } };
    checkM('f-city','住所');
    checkM('f-land','土地面積');
    checkM('f-bldg','建物面積');
    if(!document.getElementById('f-age-era').value){ document.getElementById('f-age-era').classList.add('miss'); miss.push({el:document.getElementById('f-age-era'),label:'築年数'}); }
    checkM('f-email','メールアドレス');
    var rb=document.createElement('div');
    rb.style.cssText='background:#FFF4F7;border:1.5px solid #C93366;border-radius:8px;padding:12px 14px;font-size:13.5px;color:#333;margin-bottom:12px;line-height:1.7';
    rb.innerHTML='前回の入力を引き継いでいます。'+(miss.length?('あとは <b>'+miss.map(function(m){return m.label;}).join('・')+'</b> を入力してください。ピンクの枠が不足分です。'):'不足分はすべて入力済みです。そのまま送信してください。');
    var fsec=document.getElementById('form-section');
    fsec.insertBefore(rb, fsec.firstChild);
    if(miss.length){
      var firstMiss=miss[0].el;
      setTimeout(function(){ try{ firstMiss.focus({preventScroll:true}); }catch(e){} firstMiss.scrollIntoView({block:'center',behavior:aeScrollBehavior()}); },400);
    }
  }

  // ◆ トップページのかんたん質問からの引き継ぎ（物件の種類だけ自動入力）
  if(params.get('quiz')==='1'){
    var qType=params.get('type');
    var ft=document.getElementById('f-type');
    var qMatch=false;
    if(qType&&ft){ for(var qi=0;qi<ft.options.length;qi++){ if(ft.options[qi].value===qType){ qMatch=true; break; } } }
    if(qMatch){
      ft.value=qType;
      var qb=document.createElement('div');
      qb.style.cssText='background:#EEF2FB;border-radius:8px;padding:11px;font-size:13px;color:#1C3B8C;margin-bottom:10px;border-left:3px solid #C93366;';
      qb.textContent='✓ トップページの質問で選んだ「物件の種類：'+qType+'」を引き継ぎました。あとは住所や面積を入れると、より正確な査定になります。';
      var qsec=document.getElementById('form-section');
      qsec.insertBefore(qb, qsec.firstChild);
    }
  }

  // ◆ 固定資産税チェッカーからの引き継ぎ（リスク判定＋回答を備考へ、物件状態へ反映）
  if(params.get('taxcheck')==='1'){
    var tcRisk=params.get('risk');
    var tcAns=(params.get('tc')||'').normalize('NFKC').split('-').map(function(v){return parseInt(numParam(v),10);});
    var tcLabels=[
      {q:'建物の状態',a:{2:'倒壊や大きな破損のおそれがある箇所がある',1:'傷みはあるが、倒壊のおそれはない',0:'目立つ傷みはない'}},
      {q:'管理の頻度',a:{2:'1年以上、ほとんど行けていない',1:'年に数回は様子を見に行っている',0:'月に1回以上、管理できている'}},
      {q:'周辺への影響',a:{2:'雑草や樹木のはみ出し、ゴミの放置などがある',1:'一部、気になるところがある',0:'周辺に迷惑はかかっていない'}},
      {q:'自治体からの連絡',a:{3:'「特定空家等」に関する通知や、指導・勧告を受けたことがある',1:'空き家に関する調査票や案内が届いたことがある',0:'何も届いていない'}},
      {q:'空き家になってからの期間',a:{2:'5年以上',1:'1〜5年',0:'1年未満'}}
    ];
    var tcRiskLabel={low:'低',mid:'中',high:'高'}[tcRisk]||'';
    var tcLines=[];
    tcAns.forEach(function(v,i){
      if(tcLabels[i]&&tcLabels[i].a[v]) tcLines.push('・'+tcLabels[i].q+'：'+tcLabels[i].a[v]);
    });
    if(tcRiskLabel||tcLines.length){
      var tcNote='【固定資産税チェッカー結果】リスク：'+(tcRiskLabel||'―')+'\n'+tcLines.join('\n');
      var noteEl=document.getElementById('f-note');
      if(noteEl&&!noteEl.value) noteEl.value=tcNote;
      // 物件種別は一戸建を初期値に（空き家前提。変更可）
      var typeEl=document.getElementById('f-type');
      if(typeEl&&!typeEl.value) typeEl.value='一戸建';
      // Q1（建物の状態）を物件状態へ反映
      var condEl=document.getElementById('f-cond');
      var condMap={2:'要修繕',1:'普通',0:'良好'};
      if(condEl&&!condEl.value&&condMap[tcAns[0]]) condEl.value=condMap[tcAns[0]];
      var tb=document.createElement('div');
      tb.style.cssText='background:#FFF4F7;border:1.5px solid #C93366;border-radius:8px;padding:12px 14px;font-size:13.5px;color:#333;margin-bottom:12px;line-height:1.7';
      tb.textContent='✓ 固定資産税チェッカーの結果（リスク：'+(tcRiskLabel||'―')+'）を引き継ぎました。回答内容は下の「備考・ご相談内容」に自動で入っています。あとは住所などを入れると査定できます。';
      var tsec=document.getElementById('form-section');
      tsec.insertBefore(tb, tsec.firstChild);
    }
  }

// ◆ エールくん診断からの引き継ぎ（回答を備考へ。個人情報は含まない）
if(params.get('diag')==='1'){
var dgQ1={sozoku:'親が亡くなって実家が残った',akiya:'空き家になって管理が大変',urenai:'売れるか分からない家がある',zeikin:'売ったら税金が心配'}[params.get('q1')]||'';
var dgQ2={'sozoku-within1y':'亡くなって1年以内','sozoku-1to3y':'亡くなって1〜3年','sozoku-over3y':'亡くなって3年以上/不明','akiya-luggage':'荷物が多い','akiya-far':'遠くて見に行けない','akiya-grass':'草木・近所が心配','urenai-rejected':'他社に断られた','urenai-rebuild':'再建築不可と言われた','urenai-none':'まだ未相談','zeikin-lived':'住んでいた家','zeikin-longempty':'空き家が長い','zeikin-undecided':'まだ未定'}[params.get('q1')+'-'+params.get('q2')]||'';
var dgQ3={price:'いくらか知りたい',talk:'話を聞いてほしい',learn:'税金・手順を知りたい'}[params.get('q3')]||'';
var dgCode=(params.get('ds')||'').replace(/[^A-Za-z0-9]/g,'').slice(0,12);
if(dgQ1){
var dgNote='【エールくん診断】'+dgQ1+(dgQ2?'／'+dgQ2:'')+(dgQ3?'／'+dgQ3:'')+(dgCode?'（診断コード：'+dgCode+'）':'');
var dgEl=document.getElementById('f-note');
if(dgEl&&!dgEl.value) dgEl.value=dgNote;
var dgb=document.createElement('div');
dgb.style.cssText='background:#FFF4F7;border:1.5px solid #C93366;border-radius:8px;padding:12px 14px;font-size:13.5px;color:#333;margin-bottom:12px;line-height:1.7';
dgb.textContent='✓ エールくん診断の回答を引き継ぎました。内容は下の「備考・ご相談内容」に入っています（送信するまでは当社に届きません）。';
var dgsec=document.getElementById('form-section');
dgsec.insertBefore(dgb, dgsec.firstChild);
if(typeof gtag==='function') gtag('event','diag_form_view',{diag_q1:params.get('q1'),diag_q2:params.get('q2'),diag_q3:params.get('q3'),diag_code:dgCode});
}
}

  // 任意項目に引き継ぎ入力済み（refill/税チェッカー/診断/面積など）や不足強調がある場合は折りたたみを開く
  var optDet=document.getElementById('opt-details');
  if(optDet&&!optDet.open){
    var optIds=['f-land','f-bldg','f-age-era','f-struct','f-cond','f-note','f-name','f-tel'];
    var optFilled=optIds.some(function(id){var el=document.getElementById(id);return el&&String(el.value||'').trim()!=='';});
    if(optFilled||optDet.querySelector('.miss')) optDet.open=true;
  }

  updatePrec();
});

function updatePrec(){
  var pts=0;
  
  // 住所：郵便番号 + 市区町村で確認
  if(document.getElementById('f-city').value) pts+=25;
  
  // 土地面積
  if(document.getElementById('f-land').value) pts+=25;
  
  // 建物面積
  if(document.getElementById('f-bldg').value) pts+=25;
  
  // 築年数（プルダウン）
  if(document.getElementById('f-age-era').value&&document.getElementById('f-age-year').value) pts+=25;
  
  precScore=pts;
  document.getElementById('prec-pct').textContent=pts+'%';
  document.getElementById('prec-fill').style.width=pts+'%';
  document.getElementById('prec-track').setAttribute('aria-valuenow',pts);
  
  // ピクトグラフ更新
  document.getElementById('pi-addr').className='pi'+(document.getElementById('f-city').value?' done':'');
  document.getElementById('pi-land').className='pi'+(document.getElementById('f-land').value?' done':'');
  document.getElementById('pi-bldg').className='pi'+(document.getElementById('f-bldg').value?' done':'');
  document.getElementById('pi-age').className='pi'+((document.getElementById('f-age-era').value&&document.getElementById('f-age-year').value)?' done':'');
}

// 住所の手入力モード（郵便番号が分からない・検索で見つからない場合の受け皿）
function enableManualAddr(focus){
  document.getElementById('city-f').style.display='';
  document.getElementById('addr-f').style.display='';
  var city=document.getElementById('f-city');
  city.readOnly=false;
  city.style.background='';
  city.placeholder='例：兵庫県川西市清和台西';
  document.getElementById('city-label').textContent='市区町村（手入力）';
  showMsg('市区町村から手入力できます。町名・番地も続けて入力してください','ok');
  if(focus!==false){ try{ city.focus({preventScroll:true}); }catch(e){} city.scrollIntoView({block:'center',behavior:aeScrollBehavior()}); }
}

// 郵便番号検索（連打・訂正時は最後の検索だけ反映し、古い応答で住所を上書きしない）
var zipLookupSeq=0;
function doZipLookup(){
  var zip=kanjiDigits(document.getElementById('f-zip').value.normalize('NFKC')).replace(/[^0-9]/g,'');
  if(zip.length!==7){showMsg('7桁の郵便番号を入力してください','err');document.getElementById('f-zip').focus();return;}

  var seq=++zipLookupSeq;
  var controller=('AbortController' in window)?new AbortController():null;
  var timer=controller?setTimeout(function(){controller.abort();},10000):null;
  fetch('https://zipcloud.ibsnet.co.jp/api/search?zipcode='+zip,controller?{signal:controller.signal}:undefined)
    .then(r=>{clearTimeout(timer);if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
    .then(d=>{
      if(seq!==zipLookupSeq)return;
      if(!d.results||!d.results[0]){funnelEvent('form_zip_lookup',{result:'not_found'});enableManualAddr(false);showMsg('郵便番号が見つかりませんでした。市区町村から手入力できます','err');return;}
      var r=d.results[0];
      document.getElementById('f-city').value=r.address1+r.address2;
      document.getElementById('f-addr').value=r.address3;
      document.getElementById('city-f').style.display='';
      document.getElementById('addr-f').style.display='';
      showMsg('✓ '+r.address1+r.address2+' '+r.address3,'ok');
      updatePrec();
      funnelEvent('form_zip_lookup',{result:'ok'});
      trackAddressComplete();
    })
    .catch(e=>{clearTimeout(timer);if(seq!==zipLookupSeq)return;funnelEvent('form_zip_lookup',{result:'error'});enableManualAddr(false);showMsg('検索に失敗しました。市区町村から手入力できます','err');});
}

function showMsg(t,cls){
  var e=document.getElementById('zip-msg');
  e.textContent=t;
  e.className='zip-msg'+(cls?' '+cls:'');
}

// 築年数セレクタ変更時に入力フィールドを表示
function updateAgeInput(){
  var era=document.getElementById('f-age-era').value;
  var yearInput=document.getElementById('f-age-year');
  
  if(era){
    yearInput.style.display='';
    // プレースホルダーを動的に変更
    if(era==='s'){
      yearInput.placeholder='昭和の年数（例：63）';
    } else if(era==='h'){
      yearInput.placeholder='平成の年数（例：15）';
    } else if(era==='r'){
      yearInput.placeholder='令和の年数（例：5）';
    } else if(era==='w'){
      yearInput.placeholder='西暦（例：1985）';
    }
    yearInput.value=''; // リセット
  } else {
    yearInput.style.display='none';
    yearInput.value='';
  }
  updatePrec();
}

// メール切り替え（必須ではない）
function toggleEmail(){
  emailMode=!emailMode;
  document.getElementById('tcheck').className='tcheck'+(emailMode?'':' off');
  document.getElementById('email-toggle').className='email-toggle'+(emailMode?'':' off');
  document.getElementById('email-fields').className='email-fields'+(emailMode?'':' hide');
  document.getElementById('contact-opt').className='contact-opt'+(emailMode?'':' hide');
  document.getElementById('email-toggle').setAttribute('aria-checked',emailMode?'true':'false');
  document.getElementById('f-email').setAttribute('aria-required',emailMode?'true':'false');
}

// 築年数変換（プルダウン対応 → 数字のみで統一）
function buildAge(){
  var era=document.getElementById('f-age-era').value;
  var rawAge=kanjiNum(String(document.getElementById('f-age-year').value).normalize('NFKC')).replace(/年\s*[0-9〇一二三四五六七八九十]{1,3}月.*$/,'年'); // 年月ゆれ（同上）
  if(/新築/.test(rawAge)||/^\s*(築)?0(年|歳)?\s*$/.test(rawAge))return '0'; // 新築・築0年ゆれは築0年として拾う
  // 元号表記は選択より優先（「昭和63」「平成15年築」「元年」と打っても拾う）
  if(/大正|大(?=[\d〇一二三四五六七八九十元])|T(?=[\d元])/i.test(rawAge))era='t';else if(/明治|明(?=[\d〇一二三四五六七八九十元])|M(?=[\d元])/i.test(rawAge))era='m';else if(/昭和|昭(?=[\d〇一二三四五六七八九十元])|S(?=[\d元])/i.test(rawAge))era='s';else if(/平成|平(?=[\d〇一二三四五六七八九十元])|H(?=[\d元])/i.test(rawAge))era='h';else if(/令和|令(?=[\d〇一二三四五六七八九十元])|R(?=[\d元])/i.test(rawAge))era='r'; // 元号略記ゆれ（S63・H15・R5・昭63・平15・令5）・大正・明治ゆれ（大正10・明治40・大10・明40・T10・M40）も拾う
  var year=parseInt(rawAge.replace(/元年/g,'1').replace(/大正|明治|昭和|平成|令和|西暦|大|明|昭|平|令|[TMSHR]/gi,'').replace(/元/g,'1').replace(/[,、\s]|約|平方メートル|平米|m2|築|年|歳/g,''))||0;
  if(year>=1900)era='w'; // 西暦4桁・西暦併記ゆれ（「2003年（平成15年）」）は元号選択・元号表記より優先
  
  if(!era||!year) return '';
  
  var y;
  if(era==='t') y=new Date().getFullYear()-(1911+year);
  else if(era==='m') y=new Date().getFullYear()-(1867+year);
  else if(era==='s') y=new Date().getFullYear()-(1925+year);
  else if(era==='h') y=new Date().getFullYear()-(1988+year);
  else if(era==='r') y=new Date().getFullYear()-(2018+year);
  else if(era==='w') y=new Date().getFullYear()-year;
  
  return String(Math.max(0,Math.round(y))); // 築年数を年数で返す（数字のみ）
}

// 単位を切り替えたら、入力中の数値を自動で換算する（㎡⇔坪）
function convertUnit(inputId, sel){
  var inp=document.getElementById(inputId);
  var raw=kanjiNum(String(inp.value).normalize('NFKC'));
  var v=parseFloat(raw.replace(/[,、\s]|約|平方メートル|平米|m2|築|年|歳/g,''));
  // 坪表記は選択単位より優先（表記の単位を現在の単位として換算）
  var cur=/坪/.test(raw)?'tsubo':(/(平方メートル|平米|m2)/.test(raw)?'m2':(sel.value==='tsubo'?'m2':'tsubo'));
  if(!isNaN(v)&&v>0){
    var nv = cur===sel.value ? v : (sel.value==='tsubo' ? v/3.306 : v*3.306);
    inp.value = Math.round(nv*10)/10;
  }
  updatePrec();
}

// 面積単位変換（m²に統一 → 数字のみで転送）
function convertArea(val,unit){
  // 全角・カンマ・単位付き入力（約１００㎡等）は正規化してから判定する（正規化前のisNaNでは全部弾かれる）
  var raw=kanjiNum(String(val||'').normalize('NFKC'));
  var n=parseFloat(raw.replace(/[,、\s]|約|平方メートル|平米|m2|築|年|歳/g,''));
  if(isNaN(n)) return '';
  // 坪表記は選択単位より優先。㎡表記も同様（1坪≈3.306m²）
  var effUnit=/坪/.test(raw)?'tsubo':(/(平方メートル|平米|m2)/.test(raw)?'m2':unit);
  if(effUnit==='tsubo') n=n*3.306;
  return String(Math.round(n)); // m²の数字のみ返す
}

// 査定の状態管理（二重送信の防止）
var assessPhase='idle'; // idle | loading | fallback | done
var assessSeq=0; // 査定ごとの通し番号。遅れて届いた前回応答が次の査定を上書きしない

// 査定の入力エラー表示（alertではなく、該当欄をピンク枠＋その場にメッセージ＋スクロールで示す）
function assessError(msg,el){
  var box=document.getElementById('assess-err');
  if(box){box.textContent=msg;box.hidden=false;}
  document.querySelectorAll('#form-section .miss').forEach(function(n){n.classList.remove('miss');n.removeAttribute('aria-invalid');n.removeAttribute('aria-describedby');});
  if(el){
    el.setAttribute('aria-invalid','true');
    el.setAttribute('aria-describedby','assess-err');
    var det=el.closest?el.closest('details'):null;
    if(det&&!det.open) det.open=true;
    el.classList.add('miss');
    try{ el.focus({preventScroll:true}); }catch(e){}
    el.scrollIntoView({block:'center',behavior:aeScrollBehavior()});
  } else if(box){
    box.scrollIntoView({block:'center',behavior:aeScrollBehavior()});
  }
}
function clearAssessError(){
  var box=document.getElementById('assess-err');
  if(box){box.hidden=true;box.textContent='';}
  document.querySelectorAll('#form-section .miss').forEach(function(n){n.classList.remove('miss');n.removeAttribute('aria-invalid');n.removeAttribute('aria-describedby');});
}

// 査定実行
function doAssess(){
  if(assessPhase==='loading') return;
  var type=document.getElementById('f-type').value;
  if(!type){funnelEvent('form_submit_error',{reason:'type_missing'});assessError('物件種別を選択してください',document.getElementById('f-type'));return;}

  var city=document.getElementById('f-city').value||'';
  var addr=document.getElementById('f-addr').value.trim().normalize('NFKC'); // 番地の全角数字・全角ハイフンを半角へ。地区キー照合が外れないように
  var tel=document.getElementById('f-tel').value.trim().normalize('NFKC');
  if(tel){var telDigits=kanjiDigits(tel).replace(/[^0-9]/g,'').replace(/^81(?=\d{9,10}$)/,'0');if(!/^0\d{9,10}$/.test(telDigits)){funnelEvent('form_submit_error',{reason:'tel_invalid'});assessError('電話番号を正しく入力してください（電話番号は任意のため、空欄でも査定できます）',document.getElementById('f-tel'));return;}tel=telDigits;}
  if(!city&&!addr){funnelEvent('form_submit_error',{reason:'address_missing'});assessError('住所が未入力です。郵便番号で検索するか、「住所を手入力」から市区町村を入力してください',document.getElementById('f-zip'));return;}

  // メール受取は必須ではない（emailModeがOFFでも査定可能）
  var em='';
  if(emailMode){
    // お名前・電話番号は任意。メールアドレスだけが必須
    var em=document.getElementById('f-email').value.trim().normalize('NFKC').replace(/\s/g,'').replace(/[。、]/g,'.'); // 句読点ゆれ（「agentyell。jp」等）はドットへ
    if(!em){funnelEvent('form_submit_error',{reason:'email_missing'});assessError('メールアドレスを入力してください（メールで受け取らない場合は、「査定結果をメールで受け取る」のチェックを外してください）',document.getElementById('f-email'));return;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){funnelEvent('form_submit_error',{reason:'email_invalid'});assessError('正しいメールアドレスを入力してください',document.getElementById('f-email'));return;}
  }
  clearAssessError();
  funnelSubmitted=true;
  funnelEvent('form_submit',{email_mode:emailMode?'on':'off',completed_fields:funnelCompleteCount()});
  
  // 市区町村と地区の分割。先頭の「市」等に反応しないよう、都道府県を除いたうえで
  // 2文字以上の市名+市区町村で切る(市川市・町田市などの誤分割防止)。
  // 地区名は切り詰めない(旧仕様の4文字切り詰めで東畦野山手→東畦野山となり別地区扱いになっていた)。
  var cityNoPref=city.replace(/^(北海道|東京都|京都府|大阪府|.{2,3}県)/,'');
  var cityParts=cityNoPref.match(/^(.{2,}?[市区町村])(.*)/)||[cityNoPref,cityNoPref,''];
  var mainCity=city.slice(0,city.length-cityNoPref.length)+(cityParts[1]||cityNoPref);
  // 丁目・番地表記は地区名でない（数字だけ消すと「清和台西丁目番号」が残り地区照合が外れるため、数字の手前までを地区名とする）
  var districtKeyOf=function(v){var s=String(v||'').normalize('NFKC').trim().replace(/[〇零一二三四五六七八九十]+(?=[\-－番地号ノ])/g,function(m){return kanjiNum(m)});var m=s.match(/^[^\d\-－\s]+/);return m?m[0].replace(/[一二三四五六七八九十]+丁目$/,''):'';}; // 漢数字番地ゆれ（「清和台西一-二-三」等）は数字へ直してから地区名を切る（一庫等の地区名の漢数字は残す）
  var districtKey=districtKeyOf(cityParts[2])||districtKeyOf(addr)||'';
  var cityDistrict=mainCity+'_'+districtKey;

  // 結果表示の分岐用（査定ログ自体はGASがスプレッドシートに記録する）
  var landM2=convertArea(document.getElementById('f-land').value,document.getElementById('f-land-unit').value);
  var bldgM2=convertArea(document.getElementById('f-bldg').value,document.getElementById('f-bldg-unit').value);
  var ageYears=buildAge();
  lastAssessProps={
    city_district:cityDistrict,
    property_type:type,
    land_area_m2:landM2?parseInt(landM2,10):null,
    building_area_m2:bldgM2?parseInt(bldgM2,10):null,
    age_years:ageYears?parseInt(ageYears,10):null,
    structure:document.getElementById('f-struct').value||null,
    condition:document.getElementById('f-cond').value||null,
    precision_score:precScore,
    is_inquiry:emailMode,
    user_name:emailMode?(document.getElementById('f-name').value.trim()||null):null,
    user_email:emailMode?em:null,
    user_phone:emailMode?(tel||null):null,
    property_address:emailMode?((city+' '+addr).trim()):null
  };

  var params={
    action:'assess',
    cityDistrict:cityDistrict,
    land:convertArea(document.getElementById('f-land').value,document.getElementById('f-land-unit').value),
    bldg:convertArea(document.getElementById('f-bldg').value,document.getElementById('f-bldg-unit').value),
    age:buildAge(),
    struct:document.getElementById('f-struct').value,
    cond:document.getElementById('f-cond').value,
    type:type,
    note:document.getElementById('f-note').value.trim().substring(0,1000),
    precScore:String(precScore)
  };
  
  if(emailMode){
    params.name=document.getElementById('f-name').value.trim();
    params.email=em;
    params.tel=tel;
    params.addr=addr;
  }
  
  assessPhase='loading';
  var seq=++assessSeq;
  // 2件目の査定でも完了・結果表示を計測できるよう、送信ごとに計測フラグを戻す
  window.__assessTracked=false;
  window.__assessResultViewed=false;
  var submitBtn=document.getElementById('assess-submit-btn');
  if(submitBtn){submitBtn.disabled=true;submitBtn.textContent='査定中…';}
  document.getElementById('form-section').style.display='none';
  document.getElementById('loading').className='loading show';

  var qs=Object.keys(params).map(k=>k+'='+encodeURIComponent(params[k])).join('&');
  // 査定ごとに固有のコールバックを使う。固定名だと、時間切れ後に別の物件を
  // 査定したとき、前回の遅延応答が今回の結果として表示されてしまう。
  var cbName='__aeFormCb'+seq+'_'+Date.now();
  var s=document.createElement('script');
  var timer=setTimeout(()=>{
    if(seq!==assessSeq||assessPhase!=='loading') return;
    assessPhase='fallback';
    showResult({success:false,error:'timeout',fallback:true,cityDistrict:params.cityDistrict});
    // 査定ログはGAS側でスプレッドシートに記録される（応答が遅れても記録は残る）
  },30000);
  window[cbName]=function(data){
    clearTimeout(timer);
    try{delete window[cbName];}catch(e){window[cbName]=null;}
    if(s.parentNode) s.parentNode.removeChild(s);
    if(seq!==assessSeq) return; // 前回の遅延応答は捨てる
    showResult(data);
  };
  s.onerror=function(){
    clearTimeout(timer);
    try{delete window[cbName];}catch(e){window[cbName]=null;}
    if(s.parentNode) s.parentNode.removeChild(s);
    if(seq===assessSeq&&assessPhase==='loading'){
      funnelEvent('form_submit_error',{reason:'network'});
      showResult({success:false,error:'network',fallback:true,cityDistrict:params.cityDistrict});
    }
  };
  s.src=GAS_URL+'?'+qs+'&callback='+cbName;
  document.head.appendChild(s);
}

// 結果表示
// 仲介手数料の法定上限（税込）。宅建業法46条・国交大臣告示の速算式:
// 200万円以下:5% / 200万超400万円以下:4%+2万円 / 400万円超:3%+6万円、いずれも+消費税。
// 800万円以下の「低廉な空家等」特例（上限33万円）は合意が前提のため、ここでは使わない。
function feeCap(price){
  var base=price<=2000000?price*0.05:price<=4000000?price*0.04+20000:price*0.03+60000;
  return Math.floor(base*1.1);
}
function showResult(data){
  var isFallback=!!(data&&data.fallback);
  var inquiry=!!(lastAssessProps&&lastAssessProps.is_inquiry);
  // 完了計測（GA4 assess_complete / Clarity / Meta Lead）は「査定額が出た」か
  // 「連絡先付きで個別査定を受け付けた」ときだけ送る。タイムアウト表示・匿名の
  // 金額なしエラーでは送らない（Lead誤発火防止。遅れて本応答が届けばその時に送る）。
  var assessDone=!isFallback&&!!data&&((data.success&&data.aiAmount>0)||inquiry);
  if(assessDone&&!window.__assessTracked){window.__assessTracked=true;if(typeof gtag==='function')gtag('event','assess_complete',{page:location.pathname});if(typeof window.clarity==='function'){window.clarity('event','assess-complete');window.clarity('set','form_completed','yes');}if(typeof fbq==='function')fbq('track','Lead',{content_name:'assess_complete',content_category:location.pathname});}
  if(assessPhase==='done') return; // 本物の結果を表示済みなら、二重応答は無視する
  if(!isFallback){
    assessPhase='done';
  }
  document.getElementById('loading').className='loading';
  document.getElementById('result-section').className='result-wrap show';
  document.getElementById('r-net').style.display='none'; // 金額が出たときだけ下で表示する
  if(!window.__assessResultViewed){window.__assessResultViewed=true;if(typeof gtag==='function')gtag('event','assess_result_view',{page:location.pathname});}
  var nsBox=document.getElementById('next-steps');
  if(nsBox){
    nsBox.style.display='block';
    document.getElementById('next-steps-inquiry').style.display=inquiry?'block':'none';
    document.getElementById('next-steps-anon').style.display=inquiry?'none':'block';
  }

  var fmt=n=>n&&!isNaN(n)?Math.round(n).toLocaleString():'-';
  
  if(data&&data.success&&data.aiAmount&&data.aiAmount>0){
    document.querySelector('.ac-label').textContent='査定額（中央値）';
    document.querySelector('.ac-value small').style.display='';
    document.getElementById('r-amount').textContent=fmt(data.aiAmount);
    document.getElementById('r-lower').textContent=fmt(data.aiLower)+'円';
    document.getElementById('r-upper').textContent=fmt(data.aiUpper)+'円';
    var barPct=Math.round(((data.aiAmount-data.aiLower)/(data.aiUpper-data.aiLower))*100);
    document.getElementById('r-bar').style.width=Math.max(5,barPct)+'%';
    
    var prec=data.precScore||precScore;
    document.getElementById('r-prec-fill').style.width=Math.max(5,prec)+'%';
    document.getElementById('r-prec-note').textContent=
      prec>=80?'入力情報が充実しています。ただし、日当たり・道路との関係など個別の事情は反映していません。':
      prec>=60?'面積・築年数が揃っています。建物の状態などは、現地確認で反映します。':
      prec>=40?'土地面積があるため概算を算出しました。築年数を追加すると、実際に近づきやすくなります。':
               '住所と土地面積のみの目安です。築年数などを追加すると、実際に近づきやすくなります。';
    
    var meta='参照事例：'+data.samples+'件　/　地区：'+(data.district||'市区町村平均')+
      (data.unitPrice?'<br>㎡単価の目安：'+fmt(data.unitPrice)+'円/㎡（坪単価に換算すると約'+fmt(Math.round(data.unitPrice*3.30579))+'円/坪）':'');
    // 参照事例が少ないときは、金額の弱さを正直に添える
    if(data.samples&&data.samples<10){
      meta+='<br><span style="color:#c0392b;font-weight:700;">※参照事例が'+data.samples+'件と少ないため、この金額は参考値としてご覧ください。</span>';
    }
    // 土地の統計で計算している種別は、その旨を明示する
    var ptype=lastAssessProps?lastAssessProps.property_type:'';
    if(['マンション','アパート','ビル','駐車場'].indexOf(ptype)>=0){
      meta+='<br>※この金額は土地取引の統計をもとにした概算です。'+ptype+'は専有面積や土地の持分などで評価が変わるため、正式な査定は担当者が個別に確認します。';
    }
    // メイン11エリア外は、目安であることを添える（対応は兵庫・大阪・京都中心、関西の他地域も相談可）
    var cd=lastAssessProps?String(lastAssessProps.city_district||''):'';
    if(cd&&!/^(兵庫県|大阪府|京都府|奈良県)/.test(cd)){
      meta+='<br>※メイン11市・町の地区データ外のため、この金額は目安としてご覧ください。対応は兵庫・大阪・京都を中心に、関西の他地域の物件もまずはご相談ください。';
    }
    document.getElementById('r-meta').innerHTML=meta;
    // 手残り目安: 算出価格レンジから仲介手数料上限のみ差し引く
    var netBox=document.getElementById('r-net');
    if(data.aiLower>0&&data.aiUpper>=data.aiLower){
      document.getElementById('r-net-value').textContent=
        '約'+fmt(data.aiLower-feeCap(data.aiLower))+'円 〜 約'+fmt(data.aiUpper-feeCap(data.aiUpper))+'円';
      netBox.style.display='block';
    } else { netBox.style.display='none'; }
  } else if(isFallback){
    // 時間切れ表示。連絡先を渡していない人に「ご連絡します」とは言わない
    document.querySelector('.ac-label').textContent='査定結果';
    document.querySelector('.ac-value small').style.display='none';
    document.getElementById('r-lower').textContent='─';
    document.getElementById('r-upper').textContent='─';
    document.getElementById('r-bar').style.width='50%';
    document.getElementById('r-prec-fill').style.width='10%';
    if(inquiry){
      document.getElementById('r-amount').textContent='受け付けました';
      document.getElementById('r-prec-note').textContent='計算に時間がかかっています。担当の宅建士より、メールで査定結果をご連絡いたします。';
      document.getElementById('r-meta').innerHTML=
        'ご入力いただいた物件情報を受け付けました。<br>'+
        '<strong style="color:var(--navy);">お急ぎの場合は TEL: 072-702-8043</strong>';
    } else {
      document.getElementById('r-amount').textContent='表示できませんでした';
      document.getElementById('r-prec-note').textContent='通信に時間がかかり、金額を表示できませんでした。時間をおいて再度お試しいただくか、お電話でご相談ください。';
      document.getElementById('r-meta').innerHTML=
        'お電話でのご相談：<strong style="color:var(--navy);">TEL: 072-702-8043</strong>（平日・土 10:00〜19:00）';
    }
    return; // ログはGAS側で記録済み（応答が遅れて届けばそちらを正とする）
  } else {
    document.querySelector('.ac-label').textContent='査定結果';
    document.querySelector('.ac-value small').style.display='none';
    document.getElementById('r-amount').textContent='個別に査定します';
    document.getElementById('r-lower').textContent='─';
    document.getElementById('r-upper').textContent='─';
    document.getElementById('r-bar').style.width='50%';
    document.getElementById('r-prec-fill').style.width='10%';
    if(inquiry){
      document.getElementById('r-prec-note').textContent='担当の宅建士より査定結果をご連絡いたします。';
      document.getElementById('r-meta').innerHTML=
        'ご入力いただいた物件情報を受け付けました。<br>'+
        '担当の宅建士より査定結果をご連絡いたします。<br>'+
        '<strong style="color:var(--navy);">TEL: 072-702-8043</strong>';
    } else {
      document.getElementById('r-prec-note').textContent='この条件では自動で金額を出せませんでした。詳しい査定をご希望の場合は、お電話またはLINEでご相談ください。';
      document.getElementById('r-meta').innerHTML=
        'お電話でのご相談：<strong style="color:var(--navy);">TEL: 072-702-8043</strong>（平日・土 10:00〜19:00）';
    }
  }
  
  if(data&&data.emailSent){
    document.getElementById('email-sent').style.display='block';
  }

}

function resetForm(){
  assessPhase='idle';
  var submitBtn=document.getElementById('assess-submit-btn');
  if(submitBtn){submitBtn.disabled=false;submitBtn.textContent='査定結果を表示';}
  document.querySelector('.ac-label').textContent='査定額（中央値）';
  document.querySelector('.ac-value small').style.display='';
  document.getElementById('form-section').style.display='';
  document.getElementById('result-section').className='result-wrap';
  document.getElementById('r-net').style.display='none';
  document.getElementById('email-sent').style.display='none';
  var nsBox=document.getElementById('next-steps'); if(nsBox) nsBox.style.display='none';
  updatePrec();
}

// エスケープハッチ
function callPhone(){
  var isTouch=('ontouchstart' in window)||(navigator.maxTouchPoints>0);
  if(!isTouch){
    // PC等（タッチ非対応）：tel:リンクは発信できないため、番号をコピーして案内する。
    // コピーの成否が分かるまでは「コピーしました」と表示しない。
    var success='お電話ありがとうございます。\n電話番号 072-702-8043 をコピーしました。\nお使いの電話からおかけください（平日・土 10:00〜19:00）。\n担当者がお聞きしながら入力をサポートします。';
    var failure='お電話ありがとうございます。\n電話番号 072-702-8043 へおかけください（平日・土 10:00〜19:00）。\nコピーできませんでした。担当者がお聞きしながら入力をサポートします。';
    if(window.__aeCopyPhoneNotice){
      window.__aeCopyPhoneNotice('0727028043',success,failure,document.activeElement);
      return;
    }
    var status=document.getElementById('phone-copy-status');
    var show=function(message){
      if(!status)return;
      status.textContent=message;
      status.hidden=false;
      status.focus({preventScroll:true});
    };
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText('0727028043').then(function(){show(success);},function(){show(failure);});
    }else{
      show(failure);
    }
    return;
  }
  window.location.href='tel:0727028043';
}

function sendViaLine(){
  var data={
    type:document.getElementById('f-type').value,
    city:document.getElementById('f-city').value,
    addr:document.getElementById('f-addr').value.trim().normalize('NFKC'),
    land:convertArea(document.getElementById('f-land').value,document.getElementById('f-land-unit').value),
    bldg:convertArea(document.getElementById('f-bldg').value,document.getElementById('f-bldg-unit').value),
    age:buildAge(),
    struct:document.getElementById('f-struct').value,
    cond:document.getElementById('f-cond').value
  };
  
  var msg='【AI査定 入力途中データ】\n\n'+
    '物件種別：'+data.type+'\n'+
    '市区町村：'+data.city+'\n'+
    '番地：'+data.addr+'\n'+
    '土地面積：'+data.land+'m²\n'+
    '建物面積：'+data.bldg+'m²\n'+
    '築年数：'+data.age+'年\n'+
    '構造：'+data.struct+'\n'+
    'コンディション：'+data.cond+'\n'+
    (document.getElementById('f-note').value.trim()?('備考：\n'+document.getElementById('f-note').value.trim()+'\n'):'')+
    '\n上記の情報をもとに、査定をお進めさせていただきます。';
  
  window.open('https://liff.line.me/1645278921-kWRPP32q/?accountId=181zlaqz&message='+encodeURIComponent(msg),'_blank');
}

