/* 無料の鑑定側：どの子の鑑定？（free.html）と、DNAの結果との比較・冒険の書の案内（result.html） */
(function(){
var L='#3A2414';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var BTN='min-height: 46px; display: flex; align-items: center; justify-content: center; padding: 0 16px; border: 3px solid '+L+'; border-radius: 12px; box-shadow: 0 3px 0 '+L+'; font-family: inherit; font-size: 14px; font-weight: 700; color: '+L+'; text-decoration: none; cursor: pointer';

/* ---------- free.html：どの子の鑑定？ ---------- */
function pick(){
  var dogs=[];try{dogs=(INUBTI.dogs()||[]).filter(function(g){return g.name||g.free||g.dna;});}catch(e){}
  if(!dogs.length)return;
  var want=new URLSearchParams(location.search).get('dog');
  if(want==='new'){try{INUBTI.add('');}catch(e){}return;}
  if(want&&dogs.some(function(g){return g.id===want;})){try{INUBTI.select(want);}catch(e){}return;}
  var ov=document.createElement('div');
  ov.setAttribute('style','position: fixed; inset: 0; z-index: 1000; background: rgba(26,16,8,.82); display: flex; align-items: center; justify-content: center; padding: 24px');
  var h='<div style="background: #FFF7E3; border: 3px solid '+L+'; border-radius: 18px; box-shadow: 0 6px 0 rgba(58,36,20,.4); padding: 22px 18px; max-width: 360px; width: 100%; display: flex; flex-direction: column; gap: 14px; text-align: center; color: '+L+'">'
   +'<div style="font-family: \'Mochiy Pop One\', sans-serif; font-size: 18px">どの子の鑑定？</div>'
   +'<p style="margin: 0; font-size: 13px; font-weight: 500; line-height: 1.7">DNAの鑑定の結果と比べられるように、同じ子を選んでください。</p>'
   +'<div style="display: flex; flex-direction: column; gap: 8px">';
  dogs.forEach(function(g){
    var sub=g.dna?'DNAの鑑定ずみ':(g.free?'ふだんの鑑定ずみ':'');
    h+='<button type="button" data-dog="'+esc(g.id)+'" style="'+BTN+'; background: #FFFFFF; flex-direction: column; gap: 0">'+esc(g.name||'名前なしの子')+(sub?'<span style="font-size: 11px; font-weight: 500; opacity: .75">'+sub+'</span>':'')+'</button>';
  });
  h+='<button type="button" data-dog="new" style="'+BTN+'; background: #FFD23F">＋ 新しい子を鑑定する</button></div></div>';
  ov.innerHTML=h;
  Array.prototype.forEach.call(ov.querySelectorAll('button[data-dog]'),function(b){
    b.onclick=function(){var id=b.getAttribute('data-dog');try{if(id==='new')INUBTI.add('');else INUBTI.select(id);}catch(e){}ov.remove();};
  });
  document.body.appendChild(ov);
}

/* ---------- result.html：比較と冒険の書の案内 ---------- */
function result(){
  var R=window.INUBTI_RESULT;if(!R||!window.TC)return;
  var c=R.code,d=TC[c];
  var sec=null;
  Array.prototype.some.call(document.querySelectorAll('section'),function(s){if(s.textContent.indexOf('素質から見ると')>=0){sec=s;return true;}return false;});
  if(!sec)return;
  var S={};try{S=JSON.parse(sessionStorage.getItem('inubti')||'{}');}catch(e){}
  var g=null;try{g=INUBTI.get();}catch(e){}
  var owner=(S.main===c&&S.kind==='quiz')||!!(g&&g.free&&g.free.type===c);
  var id=g&&g.id;
  var dn=owner&&g&&g.dna&&TC[g.dna.type]?g.dna:null;
  if(dn){
    var f=TC[dn.type],same=dn.type===c;
    var panel=function(lab,t,tag,bg){return '<div style="background: '+bg+'; border: 3px solid '+L+'; border-radius: 12px; padding: 10px 8px; display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center"><div style="font-size: 12px; font-weight: 700">'+lab+'</div><img src="'+t.img+'" alt="" style="height: 72px"><div style="font-size: 13px; font-weight: 700; line-height: 1.4">'+t.pre+'<br>'+t.name+'</div><div style="font-size: 11px; font-weight: 500; opacity: .75">'+tag+'</div></div>';};
    var nm=(g&&g.name)||'うちの子';
    var h2=sec.querySelector('h2');
    if(h2)h2.innerHTML='ふだんの顔と、<br>生まれ持った素質';
    Array.prototype.slice.call(sec.children).forEach(function(el){if(el!==h2)el.remove();});
    sec.insertAdjacentHTML('beforeend',
      '<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px">'+panel('ふだんの顔',d,'無料の鑑定','#FFFFFF')+panel('生まれ持った素質',f,'DNAの鑑定','#FFF2C2')+'</div>'
      +'<p style="margin: 0; background: #FFFFFF; border: 3px solid '+L+'; border-radius: 14px; padding: 12px 14px; font-size: 14px; font-weight: 500; line-height: 1.8; color: '+L+'">'+(same?'表も裏も'+d.name+'。生まれ持った素質のまま、のびのび育っている子です。':'ふだんは'+d.name+'の顔を見せていても、生まれ持った素質は'+f.name+'。家族との暮らしの中で、新しい一面が育っているのかもしれません。')+'</p>'
      +'<a href="result-dna.html?type='+encodeURIComponent(dn.type)+(dn.sub?'&sub='+encodeURIComponent(dn.sub):'')+'" style="'+BTN+'; background: #FFD23F">'+esc(nm)+'の冒険の書を見る</a>');
    return;
  }
  /* DNAの鑑定がまだ：何がわかるかを鍵つきで見せる */
  var a=Array.prototype.filter.call(sec.querySelectorAll('a[href]'),function(x){return /^\/?dna(\.html)?([?#]|$)/.test(x.getAttribute('href'));})[0];
  if(a&&id)a.setAttribute('href','dna.html?dog='+encodeURIComponent(id));
  var items=[['称号','いちばんの才能から決まる名前'],['ステータス','12の才能をS・A・Bで'],['固有スキル','生まれ持った特技とクエスト'],['弱点','苦手なもの'],['オオカミのなごり','祖先の面影の濃さ']];
  var box='<div style="background: #121A3D; border: 3px solid #FFD23F; border-radius: 14px; box-shadow: 0 0 0 3px '+L+'; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px; color: #FFF7E3">'
    +'<div style="font-family: \'Mochiy Pop One\', sans-serif; font-size: 14px; color: #FFD23F; margin-bottom: 4px">DNAで開く「冒険の書」</div>'
    +items.map(function(x){return '<div style="display: flex; align-items: center; gap: 10px; padding: 6px 0; border-bottom: 1px dashed #3D4A8A"><span style="flex: none; font-size: 13px">🔒</span><span style="font-size: 14px; font-weight: 700">'+x[0]+'</span><span style="margin-left: auto; font-size: 12px; font-weight: 500; color: #9FB2FF">'+x[1]+'</span></div>';}).join('')
    +'</div>';
  if(a)a.insertAdjacentHTML('beforebegin',box);else sec.insertAdjacentHTML('beforeend',box);
}

function go(){
  if(/\/free(\.html)?$/.test(location.pathname)||document.title.indexOf('無料で鑑定する')===0)pick();
  else result();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
