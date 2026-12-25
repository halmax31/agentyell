// 悩みページ: 状況チェックのインタラクティブ化＋表ラベル付与（文言は既存本文をそのまま使う）
// チェックのbutton（aria-pressed）と結果領域（role=status）はHTMLに静的出力済み。
// JSなしでも未選択状態と「読み方」が読め、JSは静的部品を再利用して開閉だけ担う。
(function(){
  // 表: スマホで列見出しを各セルに表示
  document.querySelectorAll('.tbl-wrap table').forEach(function(t){
    var heads=[].map.call(t.querySelectorAll('tr:first-child th'),function(th){return th.textContent.trim()});
    t.querySelectorAll('tr').forEach(function(tr,i){
      if(i===0)return;
      [].forEach.call(tr.children,function(td,j){ if(heads[j]) td.setAttribute('data-label',heads[j]); });
    });
  });
  // 状況チェック: タップで選択→既存「読み方」から該当行を結果表示
  var list=document.querySelector('.check-list');
  if(!list)return;
  var items=[].slice.call(list.querySelectorAll('li'));
  // 読み方リストを探す（「読み方」を含むpの直後のulだけ。次の節h3を越えない）
  var readItems=[];
  var node=list.nextElementSibling, guard=0;
  while(node && guard++<8){
    if(node.tagName==='H3') break;
    if(node.tagName==='P' && node.textContent.indexOf('読み方')>-1){
      var readUl=node.nextElementSibling;
      if(readUl && readUl.tagName==='UL'){
        readItems=[].slice.call(readUl.querySelectorAll('li'));
        node.style.display='none'; readUl.style.display='none';
      }
      break;
    }
    node=node.nextElementSibling;
  }
  // 結果領域は静的出力分を再利用（無ければ従来どおり生成）
  var result=list.parentNode.querySelector('.check-result');
  if(!result){
    result=document.createElement('div');
    result.className='check-result';
    result.innerHTML='<h4><img src="/assets/img/ailekun.webp" alt="エールくん" width="40" height="40">当てはまるものから見た、進め方</h4><ul></ul>';
    list.parentNode.insertBefore(result, list.nextSibling);
  }
  if(!result.id) result.id='check-result';
  result.setAttribute('role','status');
  result.setAttribute('aria-live','polite');
  if(!result.querySelector('ul')) result.innerHTML='<h4><img src="/assets/img/ailekun.webp" alt="エールくん" width="40" height="40">当てはまるものから見た、進め方</h4><ul></ul>';
  var ul=result.querySelector('ul');
  function keyOf(text){ var m=text.match(/「([^」]+)」/); return m?m[1]:''; }
  function update(){
    var chosen=items.filter(function(li){return li.querySelector('button').getAttribute('aria-pressed')==='true'});
    ul.innerHTML='';
    if(!chosen.length){ result.classList.remove('show'); return; }
    var shown={};
    chosen.forEach(function(li){
      var txt=li.textContent;
      readItems.forEach(function(r){
        var k=keyOf(r.textContent);
        // 読み方のキーワードがチェック項目に含まれる、または共通語で照合
        var hit = k && (txt.indexOf(k)>-1 || k.split(/[・／]/).some(function(w){return w.length>=2 && txt.indexOf(w)>-1}));
        if(hit && !shown[r.textContent]){ shown[r.textContent]=1; var c=document.createElement('li'); c.textContent=r.textContent; ul.appendChild(c); }
      });
    });
    if(!ul.children.length){
      readItems.forEach(function(r){ var c=document.createElement('li'); c.textContent=r.textContent; ul.appendChild(c); });
    }
    result.classList.add('show');
  }
  items.forEach(function(li){
    // 静的出力済みbuttonを再利用（無ければ従来どおり生成）
    var btn=li.querySelector('button');
    if(!btn){
      var text=li.textContent.replace(/^\s*□\s*/,'').trim();
      btn=document.createElement('button');
      btn.textContent=text;
      li.textContent=''; li.appendChild(btn);
    }
    btn.type='button';
    if(!btn.hasAttribute('aria-pressed')) btn.setAttribute('aria-pressed','false');
    btn.setAttribute('aria-controls',result.id);
    btn.addEventListener('click',function(){
      btn.setAttribute('aria-pressed', btn.getAttribute('aria-pressed')==='true'?'false':'true');
      update();
    });
  });
  var hint=list.previousElementSibling;
  if(hint && hint.tagName==='P') hint.textContent='当てはまるものをタップしてください。下に進め方が出ます。';
})();
