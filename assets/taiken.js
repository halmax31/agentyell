function kanjiDigits(s){var m={'〇':'0','零':'0','一':'1','二':'2','三':'3','四':'4','五':'5','六':'6','七':'7','八':'8','九':'9'};return String(s).replace(/[〇零一二三四五六七八九]/g,function(ch){return m[ch]})}/*電話・郵便番号の漢数字ゆれ（「〇九〇…」「六六六-〇〇一七」等）を1桁ずつ数字へ*/
function kanjiNum(s){var d='〇一二三四五六七八九',u={'十':10,'百':100,'千':1000,'万':10000};function kv(m){var n=0,c=0;for(var i=0;i<m.length;i++){var ch=m[i];if(u[ch]){n+=(c||1)*u[ch];c=0}else c=d.indexOf(ch)}return n+c}return String(s).replace(/(\d)([千百十])/g,function(m,a,b){return d[+a]+b}).replace(/(\d+(?:\.\d+)?)万(\d{1,4}(?![\d千百十])|[〇一二三四五六七八九十百千]+)?/g,function(m,a,b){return String(parseFloat(a)*10000+(b?(/^\d+$/.test(b)?parseInt(b,10):kv(b)):0))}).replace(/[〇一二三四五六七八九十百千万]+(\d{1,4}(?!\d))?/g,function(m,b){return String(kv(b?m.slice(0,m.length-b.length):m)+(b?parseInt(b,10):0))})}/*万表記ゆれ（「1万平米」「一万二千」等）・漢数字ゆれを数字へ*/
(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
/* 夜通し第62弾: 動きを減らす設定ではJSのなめらかスクロールも止める */
var aeScrollBehavior=function(){return (window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)?"auto":"smooth";};
/* STEP遷移・結果表示はページ先頭ではなくウィザード／レシート位置へ戻す（スマホで質問・結果が画面外になるため） */
var aeScrollToEl=function(el){if(!el)return;var y=el.getBoundingClientRect().top+window.scrollY-12;window.scrollTo({top:Math.max(0,y),behavior:aeScrollBehavior()});};

/* ---------------- state ---------------- */
var state={
type:"house", // house | oldhouse | land
area:"suburb", // city | suburb | rural
land:40, // 坪
building:28, // 坪
age:"y31", // y10 y20 y30 y31 y41
condition:"normal", // good normal worn damaged
tops:{}
};
var step=0;
var aePicked={type:false,area:false};
var aeUnknown={}; /* 「わからない」は仮置きとして結果・家族コピーにも残す（パネルv3 2027-01-02専門家条件） */
function kari(g,label){return aeUnknown[g]?label+"（わからないため仮）":label;} /* STEP1は初期選択なし。2タップで自動進行（2027-01-02） */
/* 途中離脱計測（2026-12-31 Claude指摘）: STEP到達・戻る・入力開始まで数える。
   送るのは固定ラベルとSTEP番号だけ。住所・郵便番号・メール・入力値・金額は送らない。 */
var aeStage="step1", aeMaxStep=1, aeInputStarted={}, aeSliderUsed={};
function aeTrack(name,params){
if(typeof gtag!=="function")return;
var p={},a={}; try{a=aeAttr();}catch(e){}
for(var k in a)p[k]=a[k];
if(params)for(var k2 in params)p[k2]=params[k2];
gtag("event",name,p);
}
function aeStepView(){
aeStage="step"+(step+1); if(step+1>aeMaxStep)aeMaxStep=step+1;
aeTrack("taiken_step_view",{step:step+1});
}
window.addEventListener("pagehide",function(){
if(typeof gtag!=="function")return;
var p={stage:aeStage,max_step:aeMaxStep,transport_type:"beacon"},a={};
try{a=aeAttr();}catch(e){} for(var k in a)p[k]=a[k];
gtag("event","taiken_exit",p);
});

var TYPES={
house:{ico:"🏠",t:"まだ住める",d:"建物に値段がつくことがあります",form:"一戸建"},
oldhouse:{ico:"🏚️",t:"古くて傷んでる",d:"土地として売るイメージです",form:"一戸建"},
land:{ico:"🌱",t:"もう建物はない",d:"土地だけの査定です",form:"土地"}
};
var AREAS={
city:{ico:"🚉",t:"駅まで歩ける",d:"需要が高いエリアです",base:85},
suburb:{ico:"🏘️",t:"バスや車が便利な住宅地",d:"ふつうの住宅地です",base:45},
rural:{ico:"⛰️",t:"山や田畑が近い",d:"買い手は少なめです",base:12}
};
var AGES={
y10:{t:"築10年以内",f:.70,y:5}, y20:{t:"築11〜20年",f:.50,y:15},
y30:{t:"築21〜30年",f:.32,y:25}, y31:{t:"築31〜40年",f:.18,y:35}, y41:{t:"築41年以上",f:.08,y:45}
};
var CONDS={
good:{ico:"✨",t:"きれい",d:"手入れが行き届いている",f:1.15,form:"良好"},
normal:{ico:"🙂",t:"ふつう",d:"年相応。大きな傷みなし",f:1.00,form:"普通"},
worn:{ico:"🍂",t:"傷みあり",d:"外壁・水回りに直しが必要",f:.75,form:"要修繕"},
damaged:{ico:"💧",t:"雨漏り・傾き",d:"大きな修繕が必要な状態",f:.45,form:"ボロボロ"}
};
var TOPS=[
{id:"station",ico:"🚉",t:"駅から徒歩5分以内",d:"買い手が一気に増えます",pct:12,plus:true},
{id:"parking",ico:"🚗",t:"駐車場2台分あり",d:"郊外では特に強い味方",pct:8,plus:true},
{id:"corner",ico:"☀️",t:"角地・日当たり良好",d:"明るさは住まい選びの決め手",pct:6,plus:true},
{id:"reform",ico:"🛠️",t:"リフォーム済み",d:"水回りが新しいと印象アップ",pct:10,plus:true},
{id:"stuff",ico:"📦",t:"残置物が多い",d:"家具・荷物がそのまま残っている",pct:-7,plus:false},
{id:"shared",ico:"👨‍👩‍👧",t:"共有名義・相続未了",d:"売る前に権利の整理が必要です",pct:-5,plus:false},
{id:"boundary",ico:"📏",t:"境界があいまい",d:"隣地との境が確定していない",pct:-6,plus:false},
{id:"slope",ico:"🪜",t:"坂道・階段が多い",d:"車が入れない立地は苦戦しがち",pct:-8,plus:false}
];

/* ---------------- calculation (sample) ---------------- */
function calc(){
var base=AREAS[state.area].base; // 万円/坪（体験用サンプル）
var landVal=state.land*base;
var buildVal=0;
if(state.type==="house"){
buildVal=state.building*18*AGES[state.age].f*CONDS[state.condition].f;
}else if(state.type==="oldhouse"){
buildVal=-Math.min(150, state.building*3); // 解体費イメージ
}
var sub=landVal+buildVal;
var pct=0, lines=[];
TOPS.forEach(function(tp){
if(state.tops[tp.id]){ pct+=tp.pct; lines.push(tp);}
});
var total=Math.max(10, sub*(1+pct/100));
var spread = lines.filter(function(l){return!l.plus}).length>=2?.22:.15;
return {landVal:landVal, buildVal:buildVal, sub:sub, pct:pct, lines:lines,
total:total, low:total*(1-spread), high:total*(1+spread)};
}
function fmt(man){ // 万円 -> 表示
man=Math.round(man);
if(man>=10000){
var oku=Math.floor(man/10000), rest=man%10000;
return "¥"+oku+"億"+(rest?rest.toLocaleString()+"万":"")+"円";
}
return "¥"+man.toLocaleString()+"万円";
}
function fmtShort(man){
man=Math.round(man);
if(man>=10000){
var oku=(man/10000);
return (Math.round(oku*100)/100).toLocaleString()+"億円";
}
return man.toLocaleString()+"万円";
}

/* ---------------- owl + scene SVG ---------------- */
function owlSVG(size){
return '<svg viewBox="0 0 100 100" width="100%" height="100%" role="img" aria-label="エールくん">'
+'<ellipse cx="50" cy="56" rx="34" ry="38" fill="#8a5a33"/>'
+'<ellipse cx="50" cy="66" rx="22" ry="26" fill="#f3e2c2"/>'
+'<path d="M22 30 L34 14 L40 30 Z" fill="#8a5a33"/><path d="M78 30 L66 14 L60 30 Z" fill="#8a5a33"/>'
+'<circle cx="37" cy="44" r="12" fill="#fff"/><circle cx="63" cy="44" r="12" fill="#fff"/>'
+'<circle cx="37" cy="45" r="5.5" fill="#263238"/><circle cx="63" cy="45" r="5.5" fill="#263238"/>'
+'<circle cx="39" cy="43" r="1.8" fill="#fff"/><circle cx="65" cy="43" r="1.8" fill="#fff"/>'
+'<path d="M44 56 L56 56 L50 65 Z" fill="#f2a93b"/>'
+'<path d="M18 58 Q6 70 16 82 Q24 74 24 62 Z" fill="#75502c"/>'
+'<path d="M82 58 Q94 70 84 82 Q76 74 76 62 Z" fill="#75502c"/>'
+'<path d="M38 94 h10 M54 94 h10" stroke="#f2a93b" stroke-width="4" stroke-linecap="round"/>'
+'</svg>';
}
/* 案内役ループ: 画面外・動きを減らす設定では止める（表示のみ） */
(function(){
var v=$("eeruLoop"); if(!v) return;
if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches){ v.removeAttribute("autoplay"); v.pause(); return; }
var inView=true;
function syncLoop(){ if(inView&&!document.hidden){ var pr=v.play(); if(pr&&pr.catch)pr.catch(function(){}); } else v.pause(); }
document.addEventListener("visibilitychange",syncLoop);
if("IntersectionObserver" in window){
new IntersectionObserver(function(es){es.forEach(function(e){ inView=e.isIntersecting; syncLoop(); });},{threshold:.2}).observe(v);
}else syncLoop();
var nav=document.querySelector(".nav");
if(nav){
var ticking=false;
var onScroll=function(){ ticking=false; nav.classList.toggle("nav-stuck",window.scrollY>520); };
window.addEventListener("scroll",function(){ if(ticking)return; ticking=true; requestAnimationFrame(onScroll); },{passive:true}); onScroll();
}
})();

function sceneSVG(){
var c=calc();
var weeds = state.condition==="worn"||state.condition==="damaged"||state.type!=="house";
var sparkle = state.condition==="good"||state.tops.reform;
var houseW = state.type==="land"? 0: 90+Math.min(70,state.building*1.4);
var hx = 200-houseW/2, hy=150, hh=78;
var s='<svg viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice" role="img" aria-label="選んだ家のイメージ">';
// sun / clouds
if(state.tops.corner){
s+='<circle cx="348" cy="38" r="22" fill="#ffd166"/><g stroke="#f2a93b" stroke-width="4" stroke-linecap="round">'
+'<path d="M348 4v8M348 64v8M314 38h8M374 38h8M324 14l6 6M366 56l6 6M372 14l-6 6M330 56l-6 6"/></g>';
}else{
s+='<g fill="#ffffff" opacity=".9"><ellipse cx="70" cy="36" rx="34" ry="14"/><ellipse cx="96" cy="28" rx="24" ry="12"/>'
+'<ellipse cx="322" cy="30" rx="28" ry="12"/></g>';
}
// distant houses / hills by area
if(state.area==="city"){
s+='<g fill="#9db8ad" opacity=".8"><rect x="8" y="62" width="34" height="68"/><rect x="48" y="44" width="28" height="86"/>'
+'<rect x="330" y="52" width="30" height="78"/><rect x="364" y="70" width="28" height="60"/></g>'
+'<g fill="#fff3c4"><rect x="16" y="74" width="7" height="9"/><rect x="56" y="58" width="7" height="9"/><rect x="340" y="66" width="7" height="9"/></g>';
}else if(state.area==="rural"){
s+='<path d="M0 130 Q70 70 140 118 T400 104 V132 H0 Z" fill="#5d8a5a" opacity=".75"/>'
+'<g fill="#3f6b45"><path d="M36 132 l12-34 12 34Z"/><path d="M338 132 l12-38 12 38Z"/><path d="M362 132 l10-28 10 28Z"/></g>';
}else{
s+='<g opacity=".85"><rect x="18" y="96" width="52" height="36" fill="#e8dcc4"/><path d="M12 98 L44 76 L76 98Z" fill="#8a6d4f"/>'
+'<rect x="332" y="96" width="52" height="36" fill="#e8dcc4"/><path d="M326 98 L358 76 L390 98Z" fill="#8a6d4f"/></g>';
}
// ground line
s+='<rect x="0" y="130" width="400" height="4" fill="#00000018"/>';
if(state.type==="land"){
s+='<g><rect x="140" y="96" width="120" height="44" rx="4" fill="#fffdf7" stroke="#8a5a33" stroke-width="3"/>'
+'<text x="200" y="116" text-anchor="middle" font-size="16" font-weight="900" fill="#17352c" font-family="sans-serif">売土地</text>'
+'<text x="200" y="134" text-anchor="middle" font-size="12" font-weight="700" fill="#5d7268" font-family="sans-serif">'+state.land+'坪</text>'
+'<rect x="196" y="140" width="8" height="26" fill="#8a5a33"/></g>';
}else{
var wall = state.type==="oldhouse"? "#cfc4ae": "#fff6e3";
var roof = state.type==="oldhouse"? "#7a6a55": "#b54434";
s+='<g>'
+'<rect x="'+hx+'" y="'+(hy-hh+26)+'" width="'+houseW+'" height="'+(hh-26)+'" fill="'+wall+'" stroke="#00000022"/>'
+'<path d="M'+(hx-14)+' '+(hy-hh+30)+' L200 '+(hy-hh-16)+' L'+(hx+houseW+14)+' '+(hy-hh+30)+' Z" fill="'+roof+'"/>'
+'<rect x="188" y="'+(hy-38)+'" width="24" height="38" rx="3" fill="#8a5a33"/>'
+'<circle cx="206" cy="'+(hy-19)+'" r="2.4" fill="#ffd166"/>'
+'<rect x="'+(hx+12)+'" y="'+(hy-hh+44)+'" width="24" height="22" rx="3" fill="'+(state.condition==="damaged"?"#9db8ad":"#ffe9a8")+'" stroke="#8a5a33" stroke-width="2"/>'
+'<rect x="'+(hx+houseW-36)+'" y="'+(hy-hh+44)+'" width="24" height="22" rx="3" fill="'+(state.condition==="damaged"?"#9db8ad":"#ffe9a8")+'" stroke="#8a5a33" stroke-width="2"/>';
if(state.condition==="damaged"){
s+='<path d="M'+(hx+houseW-30)+' '+(hy-hh+44)+' l8 10 l-6 8" stroke="#5d7268" stroke-width="2.4" fill="none"/>';
}
s+='</g>';
}
// weeds / flowers
if(weeds){
s+='<g stroke="#4e7d4a" stroke-width="3" stroke-linecap="round" fill="none">'
+'<path d="M96 168 q-4-16-10-22 M104 168 q0-18 6-26 M112 168 q4-14 12-20"/>'
+'<path d="M292 172 q-4-16-10-22 M300 172 q0-18 6-26 M308 172 q4-14 12-20"/></g>';
}else{
s+='<g><circle cx="100" cy="162" r="5" fill="#e4572e"/><circle cx="118" cy="170" r="5" fill="#ffd166"/>'
+'<circle cx="292" cy="164" r="5" fill="#ff8fab"/><circle cx="310" cy="172" r="5" fill="#ffd166"/></g>';
}
if(sparkle && state.type!=="land"){
s+='<g fill="#ffd166"><path d="M128 66 l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z"/>'
+'<path d="M272 52 l2.4 7 7 2.4-7 2.4-2.4 7-2.4-7-7-2.4 7-2.4Z"/></g>';
}
if(state.tops.parking){
s+='<g><rect x="300" y="158" width="64" height="20" rx="7" fill="#2a7a5f"/>'
+'<path d="M312 158 q6-14 20-14 q14 0 20 14Z" fill="#2a7a5f"/>'
+'<rect x="320" y="148" width="22" height="9" rx="2" fill="#bfe3ea"/>'
+'<circle cx="316" cy="179" r="7" fill="#263238"/><circle cx="348" cy="179" r="7" fill="#263238"/></g>';
}
if(state.tops.station){
s+='<g><rect x="26" y="140" width="46" height="30" rx="5" fill="#fffdf7" stroke="#17614c" stroke-width="3"/>'
+'<text x="49" y="161" text-anchor="middle" font-size="15" font-weight="900" fill="#17614c" font-family="sans-serif">駅</text>'
+'<rect x="46" y="170" width="6" height="20" fill="#5d7268"/></g>';
}
if(state.tops.stuff){
s+='<g fill="#c99a5b" stroke="#8a5a33" stroke-width="2"><rect x="58" y="156" width="26" height="22"/>'
+'<rect x="66" y="136" width="22" height="20"/><rect x="86" y="160" width="20" height="18"/></g>';
}
s+='</svg>';
return s;
}

/* ---------------- steps ---------------- */
var STEPS=[
{q:"建物は、いまどんな感じ？",hint:"4つ選ぶだけ。金額を見るのに入力なし",bubble:"近いものを1つタップしてね。"},
{q:"場所はどんな感じ？",hint:"近いものを1つ",bubble:"場所で値段の大枠が決まるよ。"},
{q:"広さはどれくらい？",hint:"ざっくりで大丈夫",bubble:"分からなければ「わからない」でOK。"},
{q:"建ててから何年くらい？",hint:"最後の質問",bubble:"答えたら金額が出るよ。"}
];

function optBtn(group,key,data){
var pressed=(group==="type"||group==="area")?(aePicked[group]&&state[group]===key):state[group]===key;
return '<button type="button" class="opt" data-group="'+group+'" data-key="'+key+'" aria-pressed="'+pressed+'">'
+'<span class="ico" aria-hidden="true">'+data.ico+'</span>'
+'<span class="t">'+data.t+'</span><span class="d">'+data.d+'</span></button>';
}
function renderStep(){
var body=$("stepBody");
$("stepNo").textContent=(step+1)+" / 4";
$("stepHint").textContent=STEPS[step].hint;
$("stepQ").textContent=STEPS[step].q;
$("bubble").textContent=STEPS[step].bubble;
var segs=$("steps").children;
for(var i=0;i<segs.length;i++) segs[i].classList.toggle("done",i<=step);
$("backBtn").style.display=step===0?"none":"";
$("nextBtn").style.display="none";
function qBtn(group,key,ico,t){
return '<button type="button" class="opt" data-group="'+group+'" data-key="'+key+'" aria-pressed="false">'
+'<span class="ico" aria-hidden="true">'+ico+'</span><span class="t">'+t+'</span></button>';
}
if(step===0){
body.innerHTML='<div class="opts two">'
+qBtn("type","house","🏠","まだ住める")
+qBtn("type","oldhouse","🏚️","古くて傷んでる")
+qBtn("type","land","🌱","もう建物はない")
+qBtn("type","unknown","🤔","わからない")
+'</div><p style="font-size:14px;color:var(--muted);margin:12px 0 0">売る義務なし・無料。マンションの方はLINEへどうぞ。</p>';
}else if(step===1){
body.innerHTML='<div class="opts two">'
+qBtn("area","city","🚉","駅まで歩ける")
+qBtn("area","suburb","🏘️","バスや車が便利な住宅地")
+qBtn("area","rural","⛰️","山や田畑が近い")
+qBtn("area","unknown","🤔","わからない")
+'</div>';
}else if(step===2){
body.innerHTML='<div class="opts two">'
+qBtn("size","s1","🏡","30坪まで")
+qBtn("size","s2","🏠","30〜50坪")
+qBtn("size","s3","🌳","50坪より広い")
+qBtn("size","unknown","🤔","わからない")
+'</div>';
}else{
body.innerHTML='<div class="opts two">'
+qBtn("age","y20","✨","20年以内")
+qBtn("age","y31","🏠","21〜40年")
+qBtn("age","y41","🏚️","41年以上")
+qBtn("age","unknown","🤔","わからない")
+'</div>';
}
bindOpts();
}
function bindOpts(){
var btns=$("stepBody").querySelectorAll("[data-group]");
btns.forEach(function(b){
b.addEventListener("click",function(){
var g=b.dataset.group,k=b.dataset.key;
aeUnknown[g]=(k==="unknown");
aeTrack("taiken_select",{step:step+1,group:g,unknown:aeUnknown[g]?1:0});
if(g==="type"){state.type=(k==="unknown"?"oldhouse":k);aePicked.type=true;}
else if(g==="area"){state.area=(k==="unknown"?"suburb":k);aePicked.area=true;}
else if(g==="size"){
if(k==="s1"){state.land=25;state.building=20;}
else if(k==="s3"){state.land=65;state.building=35;}
else{state.land=40;state.building=28;}
}
else if(g==="age"){state.age=(k==="unknown"?"y31":k);}
b.setAttribute("aria-pressed","true");
priceTouched=true; refresh(true);
setTimeout(function(){
if(step<3){aeTrack("taiken_step_next",{from_step:step+1,to_step:step+2,auto:1});step++;renderStep();aeStepView();aeScrollToEl($("wizardPanel"));$("stepQ").focus({preventScroll:true});}
else{analyze();}
},300);
});
});
}
function bindSlider(id,key,valId){
var el=$(id);
function show(){
var tsubo=+el.value, sqm=Math.round(tsubo*3.30578);
$(valId).innerHTML=tsubo+"坪 <small>（約"+sqm+"㎡）</small>";
}
show();
el.addEventListener("input",function(){ if(!aeSliderUsed[key]){aeSliderUsed[key]=1;aeTrack("taiken_slider",{step:2,field:key});} state[key]=+el.value; show(); priceTouched=true; refresh(false);});
}

/* ---------------- live tray ---------------- */
/* 初期選択（一戸建て・郊外）が入っている以上、価格欄も最初からその条件で出す。
   選び直さず進んでもSTEP4まで「選ぶと出ます」のまま固まらない（2026-12-31）。
   ラベルは「サンプル価格」明記で、初期金額のアンカー誤認を避ける。 */
var shownTotal=0, tweenId=null, priceTouched=true;
function tweenPrice(to){
var el=$("priceNow"), from=shownTotal, start=null;
if(tweenId) cancelAnimationFrame(tweenId);
function frame(ts){
if(!start) start=ts;
var p=Math.min(1,(ts-start)/450), e=1-Math.pow(1-p,3);
shownTotal=from+(to-from)*e;
el.textContent=fmt(shownTotal);
if(p<1) tweenId=requestAnimationFrame(frame);
}
tweenId=requestAnimationFrame(frame);
}
function refresh(pop){
var c=calc();
$("scene").innerHTML=sceneSVG();
if(!(aePicked.type&&aePicked.area)){
$("priceNow").textContent="？万円";
$("priceRange").textContent="2つ答えると仮の金額が出ます（サンプル価格）";
$("cartLines").innerHTML="";
return;
}
tweenPrice(c.total);
if(pop){
var el=$("priceNow");
el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
}
$("priceRange").textContent="だいたい "+fmtShort(c.low)+" 〜 "+fmtShort(c.high)+" の幅";
var rows=[
["メイン",TYPES[state.type].t],
["エリア",AREAS[state.area].t],
["土地",state.land+"坪 → "+fmtShort(c.landVal)]
];
if(state.type==="house") rows.push(["建物",state.building+"坪・"+AGES[state.age].t+" → "+fmtShort(c.buildVal)]);
if(state.type==="oldhouse") rows.push(["古家",AGES[state.age].t+"・解体費イメージ −"+fmtShort(-c.buildVal)]);
c.lines.forEach(function(tp){
rows.push([tp.t,(tp.pct>0?"+":"")+tp.pct+"%"]);
});
$("cartLines").innerHTML=rows.map(function(r){
var cls=r[1].indexOf("+")===0?"up":(r[1].indexOf("-")===0?"down":"");
return '<div class="row"><span class="k">'+r[0]+'</span><span class="v '+cls+'">'+r[1]+'</span></div>';
}).join("");
}

/* ---------------- nav / result ---------------- */
$("backBtn").addEventListener("click",function(){
if(step>0){ aeTrack("taiken_step_back",{from_step:step+1,to_step:step}); step--; renderStep(); aeStepView(); aeScrollToEl($("wizardPanel")); $("stepQ").focus({preventScroll:true});}
});
$("nextBtn").addEventListener("click",function(){
if(step<3){ aeTrack("taiken_step_next",{from_step:step+1,to_step:step+2}); step++; renderStep(); aeStepView(); aeScrollToEl($("wizardPanel")); $("stepQ").focus({preventScroll:true});}
else analyze();
});

function analyze(){
var ov=$("overlay"), items=$("checks").children;
ov.classList.add("show");
for(var i=0;i<items.length;i++) items[i].classList.remove("done");
items[0].classList.add("done");
[450,900,1350].forEach(function(ms,i){
setTimeout(function(){ items[i+1].classList.add("done");},ms);
});
setTimeout(function(){
ov.classList.remove("show");
showResult();
},1850);
}

function adviceList(c){
var out=[];
if(state.tops.shared) out.push(["👨‍👩‍👧","<b>相続・共有名義は、先に整理を。</b>売れるかどうかは権利関係で決まります。相続登記には期限もあるので、早めの相談がおすすめです。"]);
if(state.tops.stuff) out.push(["📦","<b>残置物は、片付ける前に相談を。</b>そのまま売れる場合もあれば、片付けた方が高く売れる場合もあります。見積もり前に捨てないでください。"]);
if(state.type==="oldhouse") out.push(["🏚️","<b>古家は、壊す前に査定を。</b>解体すると固定資産税が上がる場合があります。「古家付きのまま売る」選択肢も比べましょう。"]);
if(state.condition==="damaged") out.push(["💧","<b>雨漏り・傾きがあっても、土地の価値は残ります。</b>修繕して売るか、現況のまま売るか、両方の数字を出すのがおすすめです。"]);
if(state.tops.boundary) out.push(["📏","<b>境界は、売る前に確定を。</b>隣地との境があいまいだと、買い手がつきにくくなります。"]);
if(state.area==="rural") out.push(["⛰️","<b>地方の家は、探し方で結果が変わります。</b>空き家バンクや移住希望者への発信など、届け先を広げる工夫が効きます。"]);
if(state.tops.station||state.tops.parking) out.push(["🚉","<b>立地の強みは、しっかりアピールを。</b>駅近・駐車場は写真と説明の見せ方で反響が変わります。"]);
if(out.length<2) out.push(["🔍","<b>本当の査定は、現地を見てから。</b>接道・日当たり・周辺の成約事例で、金額は大きく動きます。まずは気軽にご相談ください。"]);
return out.slice(0,3);
}

/* ---------------- handoff to detailed assessment ----------------
   本査定フォーム（agentyell.jp/form/）の既存の引き継ぎ仕組みを使う。
   一戸建て・古家付きは refill（種類・状態・面積・築年数を初期入力）、
   空き地は建物面積の不足表示が出ない area+quiz 経路。
   条件トッピングとエリア感はフォーム側に受け口がないため、
   コピー文に含めて備考欄へ貼れる形にする。 */
function tsuboToM2(tsubo){ return Math.round(tsubo*3.30578*10)/10; }
function ageYearsFrom(v){ // 元号表記は選択より優先。「昭和63年築」「1985年築」も築年数へ換算
var raw=String(v||"").normalize("NFKC").replace(/年\s*[0-9〇一二三四五六七八九十]{1,3}月.*$/,'年'); // 年月ゆれ（「昭和63年4月」「1985年4月」は月以降を落とす）
if(/新築/.test(raw)||/^\s*(築)?0(年|歳)?\s*$/.test(raw))return 0; // 新築・築0年ゆれは築0年として拾う
var era=/大正|大(?=[\d〇一二三四五六七八九十元])|T(?=[\d元])/i.test(raw)?1911:(/明治|明(?=[\d〇一二三四五六七八九十元])|M(?=[\d元])/i.test(raw)?1867:(/昭和|昭(?=[\d〇一二三四五六七八九十元])|S(?=[\d元])/i.test(raw)?1925:(/平成|平(?=[\d〇一二三四五六七八九十元])|H(?=[\d元])/i.test(raw)?1988:(/令和|令(?=[\d〇一二三四五六七八九十元])|R(?=[\d元])/i.test(raw)?2018:0)))); // 元号略記ゆれ（S63・H15・R5・昭63・平15・令5）・大正・明治ゆれ（大正10・明治40・大10・明40・T10・M40）も拾う
var cleaned=raw.replace(/元年/g,"1").replace(/大正|明治|昭和|平成|令和|西暦|大|明|昭|平|令|[TMSHR]/gi,"").replace(/元/g,"1");
var n=parseInt(kanjiNum(cleaned.normalize('NFKC')).replace(/[,、\s]|約|平方メートル|平米|m2|築|年|歳/g,''),10);
if(isNaN(n))return NaN;
if(n>=1900)return new Date().getFullYear()-n; // 西暦併記ゆれ（「2003年（平成15年）」は西暦を優先。元号側で計算すると負になる）
if(era)return new Date().getFullYear()-(era+n);
return n;
}
/* 予備フォームへのUTM引き継ぎ（2026-12-31）: 広告等から来た人は流入UTMを
   そのまま渡し、Meta経由の査定依頼がCRMで数えられるようにする。
   流入UTMが無い人だけ従来の taiken-satei を付ける。 */
function setUtm(p,mediumFallback){
var a=aeAttr();
if(a.attr_source&&a.attr_source!=="none"){
p.set("utm_source",a.attr_source);
p.set("utm_medium",(a.attr_medium&&a.attr_medium!=="none")?a.attr_medium:mediumFallback);
if(a.attr_campaign&&a.attr_campaign!=="none") p.set("utm_campaign",a.attr_campaign);
if(a.attr_post&&a.attr_post!=="none") p.set("utm_content",a.attr_post);
}else{
p.set("utm_source","taiken-satei");
p.set("utm_medium",mediumFallback);
}
}
function handoffURL(){
var p=new URLSearchParams();
setUtm(p,"cta");
if(state.type==="land"){
p.set("quiz","1");
p.set("type",TYPES.land.form);
p.set("area",String(tsuboToM2(state.land)));
}else{
p.set("refill","1");
p.set("type",TYPES[state.type].form);
p.set("land",String(tsuboToM2(state.land)));
p.set("bldg",String(tsuboToM2(state.building)));
p.set("age",String(AGES[state.age].y));
if(state.type==="house") p.set("cond",CONDS[state.condition].form);
}
return "https://agentyell.jp/form/?"+p.toString();
}
function carryChips(){
if(state.type==="house") return ["種類：一戸建",kari("size","土地 "+state.land+"坪"),kari("size","建物 "+state.building+"坪"),kari("age",AGES[state.age].t),"状態："+CONDS[state.condition].t];
if(state.type==="oldhouse") return ["種類：一戸建（古家付き）",kari("size","土地 "+state.land+"坪"),kari("size","建物 "+state.building+"坪"),kari("age",AGES[state.age].t)];
return ["種類：土地",kari("size","土地 "+state.land+"坪")];
}
function handoffHTML(c){
var chips=carryChips(), rest="";
if(state.type!=="land"){
rest="あとは物件の住所（郵便番号）とメールアドレスを入れるだけです。築年数は選んだ範囲の真ん中（築"+AGES[state.age].y+"年）で計算します。";
}else{
rest="あとは物件の住所（郵便番号）とメールアドレスを入れるだけです。";
}
var topNames=c.lines.map(function(tp){return tp.t;});
var topNote=topNames.length
?"<p>条件（"+topNames.join("、")+"）も、送信時に一緒に伝わります。書き直しは不要です。</p>"
:"";
return "<b>診断のやり直しはありません。あとは必須項目だけ。</b>"
+'<div class="carry">'+chips.map(function(s){return '<span class="chip">✓ '+s+"</span>";}).join("")+"</div>"
+"<p>"+rest+"別の診断はありません。体験の金額は引き継がず、住所をもとに計算し直します。</p>"
+topNote;
}


function aeAttr(){try{return (typeof window.__aeAttr==="function")?window.__aeAttr():{};}catch(e){return {};}}
function aeEvent(name){if(typeof gtag==="function")gtag("event",name,aeAttr());}
function showResult(){
var c=calc();
aeStage="result"; aeEvent("taiken_result");
var rows=[
["メイン",kari("type",TYPES[state.type].t)],
["エリア",kari("area",AREAS[state.area].t)],
[kari("size","土地 "+state.land+"坪"),fmtShort(c.landVal)]
];
if(state.type==="house"){
rows.push([kari("size","建物 "+state.building+"坪")+"（"+kari("age",AGES[state.age].t)+"・"+CONDS[state.condition].t+"）",fmtShort(c.buildVal)]);
}else if(state.type==="oldhouse"){
rows.push(["古家（"+kari("age",AGES[state.age].t)+"・解体費イメージ）","−"+fmtShort(-c.buildVal)]);
}
c.lines.forEach(function(tp){ rows.push([tp.t,(tp.pct>0?"+":"")+tp.pct+"%"]);});

$("receipt").innerHTML=
'<div class="stamp">体験<br>査定</div>'
+'<h3>ためし査定レシート</h3>'
+'<div class="sub">AGENT YELL 体験サイト ／ サンプル計算</div>'
+rows.map(function(r){return '<div class="r-row"><span class="k">'+r[0]+'</span><span class="v">'+r[1]+'</span></div>'}).join("")
+'<div class="r-total"><div class="lab">サンプル価格（幅）</div>'
+'<div class="amt">'+fmtShort(c.low)+' 〜 '+fmtShort(c.high)+'</div>'
+'<div class="note">真ん中あたりで '+fmt(c.total)+' 前後</div></div>'
+'<div class="barcode" aria-hidden="true"></div>'
+'<div class="sub">※実際の査定額・売却価格を保証するものではありません</div>';

$("advice").innerHTML=adviceList(c).map(function(a){
return '<div class="a"><span class="ico" aria-hidden="true">'+a[0]+'</span><span>'+a[1]+'</span></div>';
}).join("");

$("handoff").innerHTML=handoffHTML(c);
updateAuxLink();
/* 結果レシートをそのまま読めるよう、全画面は自動で出さない（2026-12-31 Claude判定） */
$("ctaBtn").textContent="住所とメールで、詳しい査定へ →";
prepareApply(c,2);
$("stickyRange").textContent=fmtShort(c.low)+" 〜 "+fmtShort(c.high);
$("stickySub").textContent="詳しい査定は、あとは住所とメールだけ（無料・売却義務なし）";
$("stage").style.display="none";
document.querySelector(".num-cards").style.display="none";
$("result").classList.add("show");
$("stickyCta").classList.add("show");
document.body.classList.add("has-sticky");
aeScrollToEl($("receipt"));
$("result").focus({preventScroll:true});
}

$("retryBtn").addEventListener("click",function(){
$("stickyCta").classList.remove("show");
document.body.classList.remove("has-sticky");
$("result").classList.remove("show");
$("apply").classList.remove("show");
document.querySelector(".hero").style.display="";
document.querySelector(".num-cards").style.display="";
resetApplyResult();
$("stage").style.display="";
step=0; aeUnknown={}; aeTrack("taiken_retry",{}); priceTouched=true; shownTotal=calc().total; renderStep(); refresh(false); aeStepView();
aeScrollToEl($("wizardPanel"));
$("stepQ").focus({preventScroll:true});
});
$("resultBackBtn").addEventListener("click",function(){
aeTrack("taiken_result_back",{to_step:4});
$("stickyCta").classList.remove("show");
document.body.classList.remove("has-sticky");
$("result").classList.remove("show");
$("apply").classList.remove("show");
document.querySelector(".hero").style.display="";
document.querySelector(".num-cards").style.display="";
$("stage").style.display="";
step=3; renderStep(); refresh(false); aeStepView();
aeScrollToEl($("wizardPanel"));
$("stepQ").focus({preventScroll:true});
});
$("copyBtn").addEventListener("click",function(){
var c=calc(), btn=$("copyBtn");
var lines=[
"【家族への共有用】古い実家のためし査定結果",
"売るかどうかは未定で、まずはためし査定のサンプル価格を確認した段階です。",
"種類："+kari("type",TYPES[state.type].t)+"／エリアの感じ："+kari("area",AREAS[state.area].t),
"土地："+kari("size",state.land+"坪（約"+tsuboToM2(state.land)+"㎡）")
+(state.type!=="land"?"／建物："+kari("size",state.building+"坪（約"+tsuboToM2(state.building)+"㎡）"):"")
];
if(state.type==="house") lines.push("築年数："+kari("age",AGES[state.age].t)+"／状態："+CONDS[state.condition].t);
if(state.type==="oldhouse") lines.push("築年数："+kari("age",AGES[state.age].t));
if(c.lines.length) lines.push("条件："+c.lines.map(function(tp){return tp.t;}).join("、"));
lines.push("サンプル価格："+fmtShort(c.low)+"〜"+fmtShort(c.high)+"（真ん中 "+fmt(c.total)+"前後）");
lines.push("※体験サイトのサンプル計算です");
lines.push("体験サイト：https://agentyell.jp/taiken/");
var text=lines.join("\n");
function done(){ btn.textContent="コピーしました ✓"; setTimeout(function(){btn.textContent="家族へコピー"},2000);}
if(navigator.clipboard&&navigator.clipboard.writeText){
navigator.clipboard.writeText(text).then(done,function(){fallback()});
}else fallback();
function fallback(){
var ta=document.createElement("textarea");
ta.value=text; document.body.appendChild(ta); ta.select();
try{document.execCommand("copy");done();}catch(e){btn.textContent="コピーできませんでした";}
document.body.removeChild(ta);
}
});

/* 家族へ画像で送る: レシートをPNG化して共有シート/保存（2027-01-02） */
$("shareImgBtn").addEventListener("click",function(){
var c=calc(), btn=$("shareImgBtn");
var cv=document.createElement("canvas"); cv.width=900; cv.height=1200;
var x=cv.getContext("2d");
x.fillStyle="#fffdf7"; x.fillRect(0,0,900,1200);
x.fillStyle="#17352c"; x.font="900 54px sans-serif"; x.fillText("古い実家のためし査定",60,110);
x.font="700 34px sans-serif"; x.fillStyle="#5d7268";
x.fillText("売るかどうかは未定。まずは価格の目安です。",60,170);
x.fillStyle="#17352c"; x.font="900 88px sans-serif";
x.fillText(fmt(c.total)+"前後",60,320);
x.font="700 40px sans-serif"; x.fillStyle="#5d7268";
x.fillText("幅："+fmtShort(c.low)+"〜"+fmtShort(c.high),60,400);
x.fillStyle="#17352c"; x.font="700 42px sans-serif";
var rows=[
"建物："+kari("type",TYPES[state.type].t),
"場所："+kari("area",AREAS[state.area].t),
"土地："+kari("size",state.land+"坪")
];
if(state.type!=="land")rows.push("築年数："+kari("age",AGES[state.age].t));
rows.forEach(function(r,i){x.fillText(r,60,540+i*80);});
x.font="700 34px sans-serif"; x.fillStyle="#5d7268";
x.fillText("※体験サイトのサンプル価格です",60,980);
x.fillText("合同会社エージェントエール",60,1050);
x.fillText("agentyell.jp/taiken/",60,1110);
cv.toBlob(function(blob){
if(!blob){btn.textContent="画像を作れませんでした";return;}
var file=new File([blob],"tameshi-satei.png",{type:"image/png"});
if(navigator.canShare&&navigator.canShare({files:[file]})){
navigator.share({files:[file],title:"古い実家のためし査定"}).catch(function(){});
}else{
var a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="tameshi-satei.png"; a.click();
btn.textContent="保存しました ✓"; setTimeout(function(){btn.textContent="家族へ画像で送る"},2000);
}
},"image/png");
});

/* ---------------- dedicated apply screen ----------------
   必須（住所=郵便番号・メール。築年数は診断で選択済み）だけを大きく入力し、
   既存の査定フォームと同じ受け口（GAS即時査定API）へそのまま送信する。
   診断で選んだ条件は小さな確認表示のみで、再入力はさせない。
   送信できない場合に備え、入力内容を引き継ぐ査定フォームへの
   補助リンク（個人情報はフラグメント形式で、フォーム側でURLから除去される）を残す。 */
var GAS_URL="https://script.google.com/macros/s/AKfycbznHcSClJjF6sqtZpcuzamX5Az1TSvjYMVKP4UPSVOqK7FEQK6VFmyNT2Z_EHiW8JG0/exec";
var addrCity="", addrTown="", lastZip="", applyPhase="idle", applyReqCount=2, applySeq=0;

function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(ch){
return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch];});}

function prepareApply(c,reqCount){
applyReqCount=reqCount;
$("applyTitle").innerHTML="あと"+reqCount+"つだけで、<br><span class=\"hl\">詳しい査定へ。</span>";
$("applyBubble").textContent="診断は終わり！あとは必須"+reqCount+"つだけ入れてね。";
$("applyRange").innerHTML="体験イメージは <b>"+fmtShort(c.low)+" 〜 "+fmtShort(c.high)+"</b>。住所をもとに、実取引データで計算し直します。";
$("applyChips").innerHTML=carryChips().map(function(s){return '<span class="chip">✓ '+esc(s)+"</span>";}).join("");
$("emailNum").textContent="2";
$("applySubmit").textContent="無料で詳しい査定を依頼する →";
updateAuxLink();
}
function openApply(source){
aeStage="apply"; aeTrack("taiken_apply_open",{source:source||"result"});
$("stickyCta").classList.remove("show");
document.body.classList.remove("has-sticky");
document.querySelector(".hero").style.display="none";
$("stage").style.display="none";
$("result").classList.remove("show");
$("apply").classList.add("show");
aeScrollToEl($("apply"));
if(applyPhase!=="done"){
setTimeout(function(){try{$("inZip").focus({preventScroll:true});}catch(e){}},350);
}
}
function closeApply(){
aeStage="result"; aeTrack("taiken_apply_back",{});
$("apply").classList.remove("show");
document.querySelector(".hero").style.display="";
$("result").classList.add("show");
$("stickyCta").classList.add("show");
document.body.classList.add("has-sticky");
aeScrollToEl($("receipt"));
}
$("ctaBtn").addEventListener("click",function(){openApply("result");});
$("stickyBtn").addEventListener("click",function(){openApply("sticky");});
$("applyBack").addEventListener("click",closeApply);

/* 補助リンク: 入力済みの個人情報があるときは、フォーム側が用意している
   フラグメント形式の引き継ぎ（サーバーへ送られず、読み込み前にURLから除去される）を使う */
function updateAuxLink(){
var email=$("inEmail").value.trim().normalize("NFKC").replace(/\s/g,"").replace(/[。、]/g,"."); // 句読点ゆれ（「agentyell。jp」等）はドットへ
var manual=$("inManualAddr").value.trim().normalize("NFKC");
var banchi=$("inBanchi").value.trim().normalize("NFKC"); // 番地の全角数字・全角ハイフンを半角へ。地区キー照合が外れないように
var city=manual||addrCity;
var addr=manual?"":(addrTown+banchi);
if(!email&&!city){ $("auxLink").href=handoffURL(); return; }
var p=new URLSearchParams();
p.set("refill","1");
p.set("type",TYPES[state.type].form);
p.set("land",String(tsuboToM2(state.land)));
if(state.type!=="land") p.set("bldg",String(tsuboToM2(state.building)));
if(state.type!=="land") p.set("age",String(AGES[state.age].y));
if(state.type==="house") p.set("cond",CONDS[state.condition].form);
if(city) p.set("city",city);
if(addr) p.set("addr",addr);
if(email) p.set("email",email);
var q=new URLSearchParams();
setUtm(q,"aux");
$("auxLink").href="https://agentyell.jp/form/?"+q.toString()+"#"+p.toString();
}

/* 郵便番号 -> 住所（既存フォームと同じ住所検索サービス） */
$("inZip").addEventListener("input",function(){
if(!aeInputStarted.zip){aeInputStarted.zip=1;aeTrack("taiken_apply_input_start",{field:"zip"});}
var zip=kanjiDigits(this.value.normalize("NFKC")).replace(/[^0-9]/g,"");
if(zip.length!==7){
lastZip="";
addrCity=""; addrTown="";
$("addrFound").classList.remove("show");
updateAuxLink();
return;
}
if(zip===lastZip&&addrCity) return;
lastZip=zip;
$("zipNote").textContent="住所を検索しています…";
var controller=("AbortController" in window)?new AbortController():null;
var timer=controller?setTimeout(function(){controller.abort();},10000):null;
fetch("https://zipcloud.ibsnet.co.jp/api/search?zipcode="+zip,controller?{signal:controller.signal}:undefined)
.then(function(r){clearTimeout(timer);if(!r.ok)throw new Error("HTTP "+r.status);return r.json();})
.then(function(d){
if(lastZip!==zip) return;
if(!d.results||!d.results[0]){
aeTrack("taiken_zip_not_found",{});
addrCity=""; addrTown="";
$("addrFound").classList.remove("show");
$("manualField").classList.add("show");
$("zipNote").textContent="郵便番号が見つかりませんでした。下の欄に市区町村から手入力してください。";
updateAuxLink();
return;
}
var r=d.results[0];
aeTrack("taiken_zip_found",{});
addrCity=r.address1+r.address2;
addrTown=r.address3||"";
$("addrFoundText").textContent="✓ "+addrCity+" "+addrTown;
$("addrFound").classList.add("show");
$("zipNote").textContent="住所が出ました。番地は任意です（入れると精度が上がります）。";
$("inZip").classList.remove("miss");
updateAuxLink();
})
.catch(function(){
clearTimeout(timer);
if(lastZip!==zip) return;
$("manualField").classList.add("show");
$("zipNote").textContent="住所検索に失敗しました。下の欄に市区町村から手入力してください。";
});
});
$("manualToggle").addEventListener("click",function(){
var f=$("manualField");
f.classList.toggle("show");
if(f.classList.contains("show")) $("inManualAddr").focus();
});
["inEmail","inBanchi","inManualAddr"].forEach(function(id){
$(id).addEventListener("input",function(){
var f=id==="inEmail"?"email":(id==="inBanchi"?"banchi":"manual_address");
if(!aeInputStarted[f]){aeInputStarted[f]=1;aeTrack("taiken_apply_input_start",{field:f});}
this.classList.remove("miss"); updateAuxLink(); });
});

function applyError(msg,el){
var box=$("applyErr");
box.textContent=msg;
box.classList.add("show");
if(el){
el.classList.add("miss");
try{el.focus({preventScroll:true});}catch(e){}
el.scrollIntoView({block:"center",behavior:aeScrollBehavior()});
}
}
function resetApplyResult(){
applySeq++;
applyPhase="idle";
$("applyResult").classList.remove("show");
$("applyResult").innerHTML="";
$("applyForm").style.display="";
$("applyErr").classList.remove("show");
var btn=$("applySubmit");
btn.disabled=false;
btn.textContent="無料で詳しい査定を依頼する →";
}
function renderApplyResult(html){
$("applyForm").style.display="none";
var box=$("applyResult");
box.innerHTML=html+'<p style="margin:18px 0 0"><button class="btn ghost" id="applyAgain" type="button" data-track="taiken-apply-again">入力に戻る</button></p>';
box.classList.add("show");
$("applyAgain").addEventListener("click",resetApplyResult);
aeScrollToEl(box);
}
function resultNextHTML(data){
if(data&&data.emailSent){
return '<div class="next">受け付けました。査定結果はメールにも送りました。このあと担当の宅建士が内容を確認し、メールでご連絡します。完全無料・売却義務はありません。</div>';
}
return '<div class="next">結果はこの画面でご確認ください。詳しく知りたい場合や、メールが届かない場合はお電話でご相談ください。</div>';
}
function resultCtaHTML(){
return '<a class="line-btn" href="https://liff.line.me/1645278921-kWRPP32q/?accountId=181zlaqz" target="_blank" rel="noopener" data-track="taiken-result-line">LINEで相談する<small>電話番号は不要です</small></a>'
+'<br><a class="tel" href="tel:0727028043" data-track="taiken-result-tel">☎ 072-702-8043</a>';
}

$("applyForm").addEventListener("submit",function(e){
e.preventDefault();
if(applyPhase==="loading") return;
$("applyErr").classList.remove("show");
var manual=$("inManualAddr").value.trim().normalize("NFKC");
var banchi=$("inBanchi").value.trim().normalize("NFKC");
var useManual=$("manualField").classList.contains("show")&&manual;
var city=useManual?manual:addrCity;
var addr=useManual?"":(addrTown+banchi);
if(!city){
aeTrack("taiken_apply_validation",{reason:"address_missing"});
applyError("物件の住所が未入力です。郵便番号7桁を入れるか、「住所を手入力」から市区町村を入力してください。",
$("manualField").classList.contains("show")?$("inManualAddr"):$("inZip"));
return;
}
var ageYears=state.type!=="land"?String(AGES[state.age].y):"";
var email=$("inEmail").value.trim().normalize("NFKC").replace(/\s/g,"").replace(/[。、]/g,"."); // 句読点ゆれ（「agentyell。jp」等）はドットへ
if(!email){ aeTrack("taiken_apply_validation",{reason:"email_missing"}); applyError("メールアドレスを入力してください。",$("inEmail")); return; }
if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ aeTrack("taiken_apply_validation",{reason:"email_invalid"}); applyError("正しいメールアドレスを入力してください。",$("inEmail")); return; }

/* 市区町村と地区の分割は、既存フォームと同じ方式 */
var cityNoPref=city.replace(/^(北海道|東京都|京都府|大阪府|.{2,3}県)/,"");
var cityParts=cityNoPref.match(/^(.{2,}?[市区町村])(.*)/)||[cityNoPref,cityNoPref,""];
var mainCity=city.slice(0,city.length-cityNoPref.length)+(cityParts[1]||cityNoPref);
var districtKeyOf=function(v){var s=String(v||"").normalize("NFKC").trim().replace(/[〇零一二三四五六七八九十]+(?=[\-－番地号ノ])/g,function(m){return kanjiNum(m)});var m=s.match(/^[^\d\-－\s]+/);return m?m[0].replace(/[一二三四五六七八九十]+丁目$/,""):"";}; // 丁目・番地表記は地区名でない（数字だけ消すと「丁目番号」が残り照合が外れる）。漢数字番地ゆれ（「清和台西一-二-三」等）は数字へ直してから切る（一庫等の地区名の漢数字は残す）
var districtKey=districtKeyOf(cityParts[2])||districtKeyOf(addr)||"";
var cityDistrict=mainCity+"_"+districtKey;

var c=calc();
var noteLines=["【体験サイトから】種類："+TYPES[state.type].t+"／エリアの感じ："+AREAS[state.area].t];
if(c.lines.length) noteLines.push("条件："+c.lines.map(function(tp){return tp.t;}).join("、"));
noteLines.push("体験イメージ："+fmtShort(c.low)+"〜"+fmtShort(c.high)+"（サンプル計算）");
var aeA=aeAttr(); if(aeA.attr_source) noteLines.push("流入：utm_source="+aeA.attr_source+"／utm_medium="+(aeA.attr_medium||"")+"／utm_campaign="+(aeA.attr_campaign||""));
var prec=25+25+(state.type!=="land"?25:0)+(ageYears?25:0);
var params={
action:"assess",
cityDistrict:cityDistrict,
land:String(Math.round(tsuboToM2(state.land))),
bldg:state.type!=="land"?String(Math.round(tsuboToM2(state.building))):"",
age:ageYears,
struct:"",
cond:state.type==="house"?CONDS[state.condition].form:"",
type:TYPES[state.type].form,
note:noteLines.join("\n"),
precScore:String(prec),
name:"",
email:email,
tel:"",
addr:addr,
utm_source:(aeA.attr_source||""),
utm_medium:(aeA.attr_medium||""),
utm_campaign:(aeA.attr_campaign||"")
};
applyPhase="loading";
aeEvent('taiken_submit');
var btn=$("applySubmit");
btn.disabled=true;
btn.textContent="査定しています…（少し時間がかかる場合があります）";
updateAuxLink();

var settled=false;
var seq=++applySeq;
var cbName="__aeTaikenCb"+seq+"_"+Date.now();
var s=null;
function cleanupApplyJsonp(){try{delete window[cbName];}catch(e){window[cbName]=null;}if(s&&s.parentNode)s.parentNode.removeChild(s);}
var timer=setTimeout(function(){
if(settled||seq!==applySeq) return;
applyPhase="done";
if(typeof gtag==='function')gtag('event','taiken_timeout');
renderApplyResult(
'<div class="lab">詳しい査定</div>'
+'<div class="amt" style="font-size:clamp(24px,6.5vw,34px)">送信しました</div>'
+'<p class="meta">結果の表示に時間がかかっています。査定結果のメールが届いているかご確認ください。届かない場合は、下の補助リンクから査定フォームへ進むか、お電話でご相談ください。</p>'
+resultCtaHTML());
},30000);
window[cbName]=function(data){
if(settled||seq!==applySeq) return;
settled=true;
clearTimeout(timer);
applyPhase="done";
cleanupApplyJsonp();
if(data&&data.success&&data.aiAmount>0){
aeEvent('taiken_complete');
var meta="地区："+esc(data.district||"市区町村平均")+"　／　参照事例："+esc(data.samples)+"件";
if(data.samples&&data.samples<10) meta+="<br>※参照事例が少ないため、この金額は参考値としてご覧ください。";
meta+="<br>※国土交通省「不動産情報ライブラリ」の実取引データをもとにした机上査定の概算です。不動産鑑定士による鑑定評価ではなく、実際の成約価格を保証するものではありません。正式な査定は現地確認のうえでお知らせします。";
renderApplyResult(
'<div class="lab">詳しい査定額（中央値）</div>'
+'<div class="amt">'+fmt(data.aiAmount/10000)+'</div>'
+'<div class="range">目安の範囲　'+fmtShort(data.aiLower/10000)+' 〜 '+fmtShort(data.aiUpper/10000)+'</div>'
+'<p class="meta">'+meta+'</p>'
+resultNextHTML(data)
+resultCtaHTML());
}else{
if(typeof gtag==='function')gtag('event','taiken_no_amount');
renderApplyResult(
'<div class="lab">詳しい査定</div>'
+'<div class="amt" style="font-size:clamp(24px,6.5vw,34px)">個別に査定します</div>'
+'<p class="meta">この条件では自動で金額を出せませんでした。担当の宅建士が個別に確認します。'
+(data&&data.emailSent?"査定結果はメールでご連絡します。":"")+'</p>'
+resultNextHTML(data)
+resultCtaHTML());
}
};
var qs=Object.keys(params).map(function(k){return k+"="+encodeURIComponent(params[k]);}).join("&");
s=document.createElement("script");
s.onerror=function(){
if(settled||seq!==applySeq) return;
settled=true;
clearTimeout(timer);
cleanupApplyJsonp();
applyPhase="idle";
btn.disabled=false;
btn.textContent="無料で詳しい査定を依頼する →";
if(typeof gtag==='function')gtag('event','taiken_error');
applyError("送信できませんでした。通信環境をご確認のうえ、もう一度お試しください。うまくいかない場合は、下の「入力内容を引き継いだ査定フォーム」からどうぞ（入力済みの内容は引き継がれます）。",null);
};
s.src=GAS_URL+"?"+qs+"&callback="+cbName;
document.head.appendChild(s);
});


/* init */
/* LINE入口: q1パラメータで1問目回答済みとして2問目から開始（2027-01-02） */
try{
var q1=new URLSearchParams(location.search).get("q1");
if(q1&&["house","oldhouse","land","unknown"].indexOf(q1)>=0){
aeUnknown.type=(q1==="unknown");
state.type=(q1==="unknown"?"oldhouse":q1);
aePicked.type=true;
step=1;
aeTrack("taiken_select",{step:1,group:"type",unknown:aeUnknown.type?1:0,from:"line_q1"});
}
}catch(e){}
renderStep(); aeStepView();
shownTotal=calc().total;
refresh(false);
})();
