function kanjiNum(s){var d='〇一二三四五六七八九',u={'十':10,'百':100,'千':1000,'万':10000};function kv(m){var n=0,c=0;for(var i=0;i<m.length;i++){var ch=m[i];if(u[ch]){n+=(c||1)*u[ch];c=0}else c=d.indexOf(ch)}return n+c}return String(s).replace(/(\d)([千百十])/g,function(m,a,b){return d[+a]+b}).replace(/(\d+(?:\.\d+)?)万(\d{1,4}(?![\d千百十])|[〇一二三四五六七八九十百千]+)?/g,function(m,a,b){return String(parseFloat(a)*10000+(b?(/^\d+$/.test(b)?parseInt(b,10):kv(b)):0))}).replace(/[〇一二三四五六七八九十百千万]+(\d{1,4}(?!\d))?/g,function(m,b){return String(kv(b?m.slice(0,m.length-b.length):m)+(b?parseInt(b,10):0))})}/*万表記ゆれ（「1万平米」「一万二千」等）・漢数字ゆれを数字へ*/
(function(){var b=document.getElementById("mini-btn");if(!b)return;
var ds=document.currentScript.dataset;
var inp=document.getElementById("mini-area"),unit="sqm",CONV=3.30579;
var bs=document.getElementById("mini-unit-sqm"),bt=document.getElementById("mini-unit-tsubo");
function num(v){return parseFloat(kanjiNum(String(v||'').normalize('NFKC')).replace(/[,、\s]|約|平方メートル|平米|m2|築|年|歳/g,''));}function sqmOf(){var raw=String(inp.value||'').normalize('NFKC'),v=num(raw);/*坪表記は選択単位より優先*/if(/坪/.test(raw))return v*CONV;if(/平方メートル|平米|m2/.test(raw))return v;return unit==="sqm"?v:v*CONV;}function setUnit(u){if(u===unit)return;var raw=String(inp.value||'').normalize('NFKC'),v=num(raw);var cur=/坪/.test(raw)?"tsubo":(/平方メートル|平米|m2/.test(raw)?"sqm":unit);
if(v>0)inp.value=Math.round((cur===u?v:(u==="tsubo"?v/CONV:v*CONV))*100)/100;
unit=u;inp.placeholder=u==="sqm"?"例：132":"例：40";inp.max=u==="sqm"?"33058":"10000";
bs.classList.toggle("is-on",u==="sqm");bt.classList.toggle("is-on",u==="tsubo");
bs.setAttribute("aria-pressed",u==="sqm"?"true":"false");bt.setAttribute("aria-pressed",u==="tsubo"?"true":"false");}
bs.addEventListener("click",function(){setUnit("sqm");});
bt.addEventListener("click",function(){setUnit("tsubo");});
function calc(){var v=num(inp.value);var r=document.getElementById("mini-result");
var sqm=sqmOf();
if(!v||v<=0||!(sqm>0)||sqm>33058){document.getElementById("mini-next").hidden=true;r.textContent=unit==="sqm"?"土地の広さを㎡で入れてください（例：132）。":"土地の広さを坪で入れてください（例：40）。";return;}
var med=+ds.med,lo=+ds.lo,hi=+ds.hi;
var man=function(x){return Math.round(x/10000).toLocaleString("ja-JP");};
r.innerHTML="土地だけなら <strong>約"+man(med*sqm)+"万円</strong> 前後"+(ds.showRange==="1"?"（幅の目安：約"+man(lo*sqm)+"万円〜約"+man(hi*sqm)+"万円）":"");
var a=document.getElementById("mini-form-link");
a.href=ds.form+"&area="+Math.round(sqm*100)/100+"&estimate="+Math.round(med*sqm);
document.getElementById("mini-next").hidden=false;
if(typeof gtag==="function")gtag("event","data_mini_calc",{district:ds.district,unit:unit});}
b.addEventListener("click",calc);
inp.addEventListener("input",function(){document.getElementById("mini-next").hidden=true;});
inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();calc();}});})();
