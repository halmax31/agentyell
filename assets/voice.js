if('IntersectionObserver' in window){const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('on');io.unobserve(x.target);}}),{threshold:.1});document.querySelectorAll('.rv').forEach(el=>io.observe(el));}else{document.querySelectorAll('.rv').forEach(el=>el.classList.add('on'));}

// ✅ 改善版：スクロール500px で表示 + transform アニメーション
(function(){var el=document.getElementById('float');if(!el)return;var ticking=false;function update(){ticking=false;el.classList.toggle('show',scrollY>500);}window.addEventListener('scroll',function(){if(ticking)return;ticking=true;requestAnimationFrame(update);},{passive:true});update();})();

const REVIEW_API='https://script.google.com/macros/s/AKfycbznHcSClJjF6sqtZpcuzamX5Az1TSvjYMVKP4UPSVOqK7FEQK6VFmyNT2Z_EHiW8JG0/exec';
const PAGE_LOADED=Date.now();
let submittedText='';let sending=false;
document.getElementById('review-form-el').addEventListener('submit',async(e)=>{
  e.preventDefault();if(sending)return;
  const f=e.target,btn=f.querySelector('.btn-submit');
  const v=(id)=>(document.getElementById(id).value||'').trim();
  const stars=(f.querySelector('input[name=stars]:checked')||{}).value||'';
  const rerr=document.getElementById('r-err'),rta=document.getElementById('r-comment');
  if(!v('r-comment')){rerr.textContent='ご感想を入力してください。一言でも大丈夫です。';rerr.hidden=false;rta.setAttribute('aria-invalid','true');rta.setAttribute('aria-describedby','r-err');rta.focus();return;}
  rta.removeAttribute('aria-invalid');rta.removeAttribute('aria-describedby');rerr.hidden=true;
  sending=true;btn.disabled=true;btn.innerHTML='送信中...';
  const controller=('AbortController' in window)?new AbortController():null;
  const timer=controller?setTimeout(()=>controller.abort(),15000):null;
  try{
    await fetch(REVIEW_API,{method:'POST',mode:'no-cors',signal:controller?controller.signal:undefined,headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify({type:'review',kind:v('r-type'),rating:stars,area:v('r-area'),age:v('r-age'),name:v('r-name'),
        text:v('r-comment'),website:v('r-website'),elapsed:Date.now()-PAGE_LOADED,caseId:(new URLSearchParams(location.search).get('case')||'')})});
    clearTimeout(timer);
    submittedText=v('r-comment');
    f.style.display='none';
    const sb=document.getElementById('success-box');sb.classList.add('show');sb.focus({preventScroll:true});
    if(typeof window.clarity==='function')window.clarity('event','voice-submitted');
  }catch(err){
    clearTimeout(timer);
    rerr.textContent='送信できませんでした。通信状況をご確認のうえ、もう一度お試しください。';rerr.hidden=false;rerr.focus();
  }
  sending=false;btn.disabled=false;btn.innerHTML='声を投稿する';
});

// 投稿完了後：感想文をコピーして Google口コミ投稿画面（g.page依頼リンク）を開く
const GMAP_URL='https://g.page/r/CRshGtYBdqaQECE/review';
document.getElementById('gmap-post-btn').addEventListener('click',()=>{
  const msg=document.getElementById('gmap-msg');
  let copied=false;
  if(submittedText){
    const ta=document.createElement('textarea');
    ta.value=submittedText;
    ta.style.position='fixed';ta.style.opacity='0';
    document.body.appendChild(ta);
    ta.focus();ta.select();
    try{copied=document.execCommand('copy');}catch(_){copied=false;}
    ta.remove();
    if(!copied&&navigator.clipboard)navigator.clipboard.writeText(submittedText).catch(()=>{});
  }
  msg.textContent=copied
    ? 'ご感想をコピーしました。開いた投稿画面に貼り付けて投稿してください。'
    : 'Googleの口コミ投稿画面を開きます。お手数ですが、ご感想の文面を貼り付けて投稿してください。';
  if(typeof window.clarity==='function')window.clarity('event','voice-gmap-click');
});


// ---- 口コミチャット（2026-12-14）----
// 法務設計: エールくんは本人が書いた言葉を並べるだけで、褒め言葉・事実を足さない。
// 実体験のない方（ふらっと来ただけ）には投稿・マップ誘導をしない。星・内容の指定なし、特典なし。
(function(){
  const chat=document.getElementById('rvchat'),log=document.getElementById('rvc-log'),form=document.getElementById('review-form-el');
  if(!chat||!log||!form)return;
  const st={who:'',status:'',good:'',concern:'',draft:''};
  const esc=t=>t.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function progress(n){
    const fill=document.getElementById('rvc-bar-fill'),label=document.getElementById('rvc-step');
    if(fill)fill.style.width=(n/5*100)+'%';
    if(label)label.textContent=n+' / 5';
  }
  let interacted=false;
  function reveal(el){
    if(!interacted)return;
    const r=el.getBoundingClientRect();
    if(r.bottom>window.innerHeight-72)el.scrollIntoView({behavior:reduced?'auto':'smooth',block:'nearest'});
  }
  function bub(text,me){
    const row=document.createElement('div');row.className='rvc-row'+(me?' me':'');
    row.innerHTML=(me?'':'<img class="rvc-av" src="/assets/img/ailekun.webp" alt="エールくん" width="36" height="36">')+'<div class="rvc-bub">'+esc(text).replace(/\n/g,'<br>')+'</div>';
    log.appendChild(row);reveal(row);return row;
  }
  function opts(list,fn){
    const box=document.createElement('div');box.className='rvc-opts';
    list.forEach(o=>{const b=document.createElement('button');b.type='button';b.className='rvc-opt';b.textContent=o;
      b.onclick=()=>{interacted=true;if(box.dataset.done)return;box.dataset.done='1';b.classList.add('sel');
        setTimeout(()=>{box.remove();bub(o,true);fn(o);},reduced?0:180);};box.appendChild(b);});
    log.appendChild(box);reveal(box);
    if(interacted){const fb=box.querySelector('button,a');if(fb)fb.focus({preventScroll:true});}
  }
  function textIn(ph,btnLabel,allowSkip,fn){
    const box=document.createElement('div');box.className='rvc-input';
    box.innerHTML='<textarea rows="3" maxlength="600" aria-label="'+esc(ph)+'" placeholder="'+esc(ph)+'"></textarea><div class="rvc-actions"><button type="button" class="rvc-next">'+esc(btnLabel)+'</button>'+(allowSkip?'<button type="button" class="rvc-skip">ない・スキップ</button>':'')+'</div>';
    log.appendChild(box);reveal(box);
    const ta=box.querySelector('textarea');
    if(window.matchMedia&&matchMedia('(pointer: fine)').matches)ta.focus();
    box.querySelector('.rvc-next').onclick=()=>{interacted=true;const v=ta.value.trim();if(!v){ta.setAttribute('aria-invalid','true');ta.focus();return;}box.remove();bub(v,true);fn(v);};
    ta.addEventListener('input',()=>ta.removeAttribute('aria-invalid'));
    const sk=box.querySelector('.rvc-skip');if(sk)sk.onclick=()=>{interacted=true;box.remove();bub('（スキップ）',true);fn('');};
  }
  // 本人の文をそのまま並べるだけ。句点が無ければ付ける以外の加工はしない
  const sent=t=>{t=t.trim();return t?(/[。！？!?]$/.test(t)?t:t+'。'):'';};
  function kind(){
    if(st.who==='売主'&&st.status==='成約済み')return '売却(成約)';
    if(st.who==='買主'&&st.status==='成約済み')return '購入(成約)';
    if(['業者さん','売主・買主どちらも','家族・相続のことで相談した','査定だけ頼んだ','空き家・管理の相談をした','その他（やり取りした）'].includes(st.who))return 'その他';
    return '相談のみ';
  }
  function stepDraft(){
    progress(5);
    st.draft=[sent(st.good),sent(st.concern)].filter(Boolean).join('\n');
    bub('ありがとう。あなたの言葉をそのまま並べたよ。これでどう？\n直したいところは自由に直してね。ぼくが言葉を足したりはしないよ。');
    const box=document.createElement('div');box.className='rvc-input';
    box.innerHTML='<textarea rows="4" maxlength="1000" aria-label="口コミ文面"></textarea>'
      +'<label class="rvc-confirm"><input type="checkbox" id="rvc-agree"><span>これは自分の実体験で、文面は自分で確認しました。星の数や内容の指定・特典がないことも分かりました。</span></label>'
      +'<div class="rvc-actions"><button type="button" class="rvc-next" disabled>この文面で投稿する</button></div>'
      +'<p class="form-note" style="text-align:left">投稿内容を確認し、掲載の許可が確認できたものを掲載します。個人が特定される情報は掲載しません。</p>';
    log.appendChild(box);
    const ta=box.querySelector('textarea');ta.value=st.draft;
    const agree=box.querySelector('#rvc-agree'),btn=box.querySelector('.rvc-next');
    const sync=()=>{btn.disabled=!(agree.checked&&ta.value.trim());};
    agree.onchange=sync;ta.oninput=sync;
    btn.onclick=()=>{
      document.getElementById('r-type').value=kind();
      document.getElementById('r-comment').value=ta.value.trim();
      chat.style.display='none';
      form.style.display='';
      if(form.requestSubmit)form.requestSubmit();else form.dispatchEvent(new Event('submit',{cancelable:true}));
    };
    reveal(box);
    if(interacted){if(window.matchMedia&&matchMedia('(pointer: fine)').matches)ta.focus({preventScroll:true});else agree.focus({preventScroll:true});}
  }
  function stepConcern(){
    progress(4);
    bub('逆に、気になった点や直してほしい点はある？\nなければスキップで大丈夫だよ。');
    textIn('気になった点があれば、そのまま書いてください','次へ',true,v=>{st.concern=v;if(!st.good&&!st.concern){bub('一言だけでも大丈夫だよ。全体の印象を教えてほしいな。');textIn('全体の印象を一言で','文面を作る',false,w=>{st.good=w;stepDraft();});}else stepDraft();});
  }
  function stepGood(){
    progress(3);
    bub('どうだったか、簡単に教えてほしいな。\n良かった点があれば、あなたの言葉でそのまま書いてね。一言でも大丈夫。');
    textIn('一言でも大丈夫です。思いつかなければスキップしてね','次へ',true,v=>{st.good=v;stepConcern();});
  }
  function stepStatus(){
    progress(2);
    bub('いまのステータスはどれに近い？');
    const list=st.who==='業者さん'?['お取引・やり取りをした','相談・打ち合わせをした','言いたくない']:['成約済み','売却・購入の途中','相談だけ','成約にはならなかった','言いたくない・覚えていない'];
    opts(list,v=>{st.status=v;stepGood();});
  }
  function stepWho(){
    progress(1);
    bub('口コミを書いてほしいです。\nまずは、あなたはどちらですか？');
    opts(['売主','買主','売主・買主どちらも','家族・相続のことで相談した','査定だけ頼んだ','空き家・管理の相談をした','業者さん','その他（やり取りした）','ふらっと来た'],v=>{
      if(v==='ふらっと来た'){
        bub('来てくれてありがとう。当社と相談ややり取りをしたことはある？');
        opts(['相談ややり取りをした','まだない'],w=>{
          if(w==='まだない'){
            bub('そっか。口コミは実際に相談・お取引した方の声を載せているから、今日はここまでにするね。\n気になることがあれば、相談だけでも大丈夫だよ。');
            const box=document.createElement('div');box.className='rvc-opts';
            box.innerHTML='<a class="rvc-opt" style="text-decoration:none" href="https://lin.ee/lTGIkc2" target="_blank" rel="noopener">LINEで相談する</a>';
            log.appendChild(box);
          }else{st.who='売主';st.status='相談だけ';stepGood();}
        });
      }else{st.who=v;stepStatus();}
    });
  }
  // JS有効時のみチャットを既定にし、フォームは切替で表示（JSなしでもフォームが使える）
  chat.classList.add('on');form.style.display='none';stepWho();
  document.getElementById('rvc-to-form').onclick=()=>{
    chat.classList.remove('on');form.style.display='';
    const ff=form.querySelector('select,input,textarea');if(ff)ff.focus({preventScroll:true});
    const t=document.createElement('p');t.className='rvc-toggle';
    t.innerHTML='<button type="button" id="rvc-to-chat">エールくんとチャットで書く</button>';
    form.parentNode.insertBefore(t,form);
    document.getElementById('rvc-to-chat').onclick=()=>{t.remove();chat.classList.add('on');form.style.display='none';const fb=log.querySelector('.rvc-opts button,.rvc-input textarea,.rvc-input button');if(fb)fb.focus({preventScroll:true});};
  };
})();

// data-track 計測は assets/track.js の委譲リスナーに一本化（2026-12-11）
