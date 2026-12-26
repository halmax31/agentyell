function kanjiNum(s){var d='〇一二三四五六七八九',u={'十':10,'百':100,'千':1000,'万':10000};function kv(m){var n=0,c=0;for(var i=0;i<m.length;i++){var ch=m[i];if(u[ch]){n+=(c||1)*u[ch];c=0}else c=d.indexOf(ch)}return n+c}return String(s).replace(/(\d)([千百十])/g,function(m,a,b){return d[+a]+b}).replace(/(\d+(?:\.\d+)?)万(\d{1,4}(?![\d千百十])|[〇一二三四五六七八九十百千]+)?/g,function(m,a,b){return String(parseFloat(a)*10000+(b?(/^\d+$/.test(b)?parseInt(b,10):kv(b)):0))}).replace(/[〇一二三四五六七八九十百千万]+(\d{1,4}(?!\d))?/g,function(m,b){return String(kv(b?m.slice(0,m.length-b.length):m)+(b?parseInt(b,10):0))})}/*万表記ゆれ（「1万平米」「一万二千」等）・漢数字ゆれを数字へ*/
document.addEventListener('DOMContentLoaded',function(){
        var input=document.getElementById('hdInput'),sug=document.getElementById('hdSuggest'),res=document.getElementById('hdResult'),data=null,loading=false;
        function trackSearch(result,via){ // 入力した地区名は送らない。ヒット/ミスと経路だけ
          if(typeof gtag==='function')gtag('event','district_search',{page:location.pathname,result:result,via:via});
          if(typeof window.clarity==='function')window.clarity('event','district-search-'+result);
        }
        var loadPromise=null;
        function load(){if(data)return Promise.resolve(data);if(loadPromise)return loadPromise;loading=true;var controller=('AbortController' in window)?new AbortController():null;var timer=controller?setTimeout(function(){controller.abort()},10000):null;loadPromise=fetch('/assets/data/district-search.json',controller?{signal:controller.signal}:undefined).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(function(j){clearTimeout(timer);data=j;loading=false;render(input.value.trim());return j}).catch(function(e){clearTimeout(timer);loading=false;loadPromise=null;throw e});return loadPromise}
        var hdFocused=false;
        input.addEventListener('focus',function(){load().catch(function(){});if(!hdFocused){hdFocused=true;trackSearch('focus','input')}});
        function norm(s){return String(s||'').normalize('NFKC').replace(/[\s\u3000]/g,'').replace(/[ァ-ヶ]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0x60)}).replace(/[ゖゕ]/g,'か').replace(/け/g,'か').replace(/[ぁぃぅぇぉっゃゅょゎ]/g,function(c){return 'あいうえおつやゆよわ'['ぁぃぅぇぉっゃゅょゎ'.indexOf(c)]}).replace(/ー/g,'').normalize('NFD').replace(/[\u3099\u309a]/g,'').toLowerCase()}
        function matches(q){var out=[],terms=String(q||'').split(/[\s\u3000、・,，\/／|｜+＋]+/).map(norm).filter(Boolean),nq=terms.join('');/*複数語AND検索・区切り記号ゆれ*/if(!data||!nq)return out;Object.keys(data.cities).forEach(function(slug){var c=data.cities[slug];c.districts.forEach(function(r){var nm=norm(r[0]);if(terms.every(function(t){return nm.indexOf(t)>-1}))out.push({slug:slug,city:c.city,d:{name:r[0],n:r[1],tsubo:r[2]}})})});out.sort(function(a,b){return (norm(a.d.name)===nq?0:1)-(norm(b.d.name)===nq?0:1)||b.d.n-a.d.n});return out.slice(0,6)}
        function extra(){var t=document.getElementById('hdType'),l=document.getElementById('hdLand'),e='';if(t&&t.value)e+='&type='+encodeURIComponent(t.value);var rawLv=l?kanjiNum(l.value.normalize('NFKC')):'';var lvNum=parseFloat(rawLv.replace(/[,、\s]|約|平方メートル|平米|m2|築|年|歳/g,''));var lv=lvNum>0?String(Math.round(lvNum*(/坪/.test(rawLv)?3.306:1)*100)/100):'';/*坪表記は選択単位より優先し㎡へ換算*/if(lv)e+='&land='+encodeURIComponent(lv);return e}
        function show(m){sug.hidden=true;res.hidden=false;
          res.innerHTML='<p class="hd-place">'+m.city+' '+m.d.name+'</p>'
          +'<p class="hd-price">取引価格の中央値 <b>'+Math.round(m.d.tsubo/10000)+'万円</b>／坪（取引'+m.d.n+'件）</p>'
          +'<div class="hd-btns"><a class="hd-go" data-track="hero-district-to-line" href="https://liff.line.me/1645278921-kWRPP32q/?accountId=181zlaqz" target="_blank" rel="noopener">LINEで相談する</a>'
          +'<a class="hd-more" data-track="hero-district-to-area" href="/area/'+m.slug+'/#calc">'+m.city+'の地区相場を見る</a></div>'
          +'<p class="hd-note">国土交通省「不動産情報ライブラリ」の実取引データ（'+data.updated+'時点）の中央値です。物件ごとの価格は条件で変わります。</p>'}
        function render(q){var ms=matches(q);if(!q||!ms.length){sug.hidden=true;return}
          sug.innerHTML=ms.map(function(m,i){return '<li><button type="button" data-i="'+i+'">'+m.city+' '+m.d.name+'</button></li>'}).join('');
          sug.hidden=false;
          Array.prototype.forEach.call(sug.querySelectorAll('button'),function(b){b.addEventListener('click',function(){trackSearch('hit','suggest');input.value=ms[+b.dataset.i].d.name;show(ms[+b.dataset.i])})})}
        input.addEventListener('input',function(){load().catch(function(){});render(input.value.trim())});
        document.getElementById('hdForm').addEventListener('submit',function(e){e.preventDefault();var q=input.value.trim();if(!q){input.focus();input.setAttribute('aria-invalid','true');return}input.removeAttribute('aria-invalid');
          function judge(){var ms=matches(q);if(ms.length){trackSearch('hit','submit');show(ms[0])}else{trackSearch('miss','submit');res.hidden=false;res.innerHTML='<p class="hd-place">「'+q.replace(/[<>&"]/g,'')+'」の地区データが見つかりませんでした</p><p class="hd-price">この検索はメイン11市・町分です。相場データ全体は関西183市区町村・6,361地区を公開しています。データがない地域の物件も、まずはご相談ください。</p><div class="hd-btns"><a class="hd-more" href="/area/">対応エリア・地区別相場を見る</a><a class="hd-go" data-track="hero-district-miss-to-line" href="https://liff.line.me/1645278921-kWRPP32q/?accountId=181zlaqz" target="_blank" rel="noopener">LINEで相談する</a></div>'}}
          if(data)judge();else{res.hidden=false;res.innerHTML='<p class="hd-place">地区データを読み込んでいます…</p>';load().then(judge).catch(function(){res.hidden=false;res.innerHTML='<p class="hd-place">地区データを読み込めませんでした。もう一度お試しください。</p><div class="hd-btns"><a class="hd-more" href="/area/">対応エリア・地区別相場を見る</a></div>'})}});
      });
