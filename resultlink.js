/* ヘッダーまわりの小さな動き：結果への入口と、メニューの開け閉め */
(function(){
var ICON='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3A2414" stroke-width="2.4" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="12" cy="10" r="2.6"/><path d="M8 17c1-2 2.4-3 4-3s3 1 4 3"/></svg>';
var ITEM='display: flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 14px; border-radius: 10px; background: #FFFFFF; border: 2px solid #3A2414; font-size: 13px; font-weight: 900; color: #3A2414; text-decoration: none';
function q(r){return r&&r.type?'?type='+encodeURIComponent(r.type)+(r.sub?'&sub='+encodeURIComponent(r.sub):''):'';}
function go(){
  var dogs=[];try{dogs=INUBTI.dogs()||[];}catch(e){}
  var list=[];
  dogs.forEach(function(g){
    if(g.dna)list.push({id:g.id,name:g.name,page:'result-dna.html'+q(g.dna),label:'DNAの鑑定結果'});
    if(g.free)list.push({id:g.id,name:g.name,page:'result.html'+q(g.free),label:'ふだんの鑑定結果'});
  });
  if(!list.length)return;
  var sp=document.querySelector('header > span:empty');
  if(!sp)return;
  var here=(location.pathname.split('/').pop()||'index').replace(/\.html$/,'')+'.html';
  var multi=dogs.filter(function(g){return g.dna||g.free;}).length>1;

  var a=document.createElement('a');
  a.setAttribute('style','justify-self: start; min-height: 34px; box-sizing: border-box; display: flex; align-items: center; gap: 5px; padding: 0 11px 0 8px; background: #FFD23F; border: 3px solid #3A2414; border-radius: 999px; box-shadow: 0 3px 0 #3A2414; font-size: 13px; font-weight: 900; color: #3A2414; text-decoration: none; white-space: nowrap');
  a.innerHTML=ICON+'結果';

  if(list.length===1&&!multi){
    if(list[0].page.split('?')[0]===here)return;
    a.href=list[0].page; sp.replaceWith(a); return;
  }

  var wrap=document.createElement('div');
  wrap.setAttribute('style','position: relative; justify-self: start');
  a.href='#'; a.setAttribute('aria-expanded','false');
  wrap.appendChild(a);

  var menu=document.createElement('div');
  menu.setAttribute('style','display: none; position: absolute; left: 0; top: 44px; background: #FFF7E3; border: 3px solid #3A2414; border-radius: 14px; box-shadow: 0 4px 0 rgba(58,36,20,.4); padding: 6px; flex-direction: column; gap: 4px; white-space: nowrap; z-index: 40');
  var last=null;
  list.forEach(function(it){
    if(multi&&it.id!==last){
      last=it.id;
      var h=document.createElement('div');
      h.setAttribute('style','padding: 6px 8px 2px; font-size: 11px; font-weight: 900; color: rgba(58,36,20,.6)');
      h.textContent=it.name||'うちの子';
      menu.appendChild(h);
    }
    var b=document.createElement('a');
    b.href=it.page; b.setAttribute('style',ITEM); b.textContent=it.label;
    b.addEventListener('click',function(){try{INUBTI.select(it.id);}catch(e){}});
    menu.appendChild(b);
  });
  wrap.appendChild(menu);

  function open(v){menu.style.display=v?'flex':'none';a.setAttribute('aria-expanded',v?'true':'false');}
  a.addEventListener('click',function(e){e.preventDefault();open(menu.style.display==='none');});
  document.addEventListener('click',function(e){if(!wrap.contains(e.target))open(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')open(false);});
  sp.replaceWith(wrap);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();

/* メニュー：リンクを押したときと、外側を触ったときに閉じる */
(function(){
function wire(){
  var d=document.querySelector('details.menu');
  if(!d)return;
  d.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a');
    if(a&&d.contains(a))d.open=false;
  });
  document.addEventListener('click',function(e){
    if(d.open&&!d.contains(e.target))d.open=false;
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape')d.open=false;});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);else wire();
})();
