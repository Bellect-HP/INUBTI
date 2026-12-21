/* 確認用：DNAの鑑定ページに「どの子の鑑定？」とウルフスコアの入力を足す */
(function(){
var L='#3A2414',PINK='#f455a3';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var CHIP='min-height: 44px; padding: 0 14px; background: #FFF7E3; border: 3px solid '+L+'; border-radius: 12px; font-family: inherit; font-size: 13px; font-weight: 900; color: '+L+'; cursor: pointer';
var CARD='background: #FFFFFF; border: 3px solid '+L+'; border-radius: 16px; padding: 18px 14px 20px; display: flex; flex-direction: column; gap: 12px';
var H2='margin: 0; font-family: \'Mochiy Pop One\', sans-serif; font-weight: 400; font-size: 17px; display: flex; align-items: center; gap: 7px';
var PAW='<img src="img/paw-brown.webp" alt="" style="flex: none; width: 20px; height: auto">';

function go(){
  var sb=Array.prototype.filter.call(document.querySelectorAll('a,button'),function(b){return b.textContent.indexOf('素質を鑑定する')>=0;})[0];
  if(!sb)return;
  sb.setAttribute('href','result-dna.html');

  /* ウルフスコア */
  var w=document.createElement('div');
  w.setAttribute('style',CARD);
  w.innerHTML='<div style="display: flex; align-items: center; justify-content: space-between"><h2 style="'+H2+'">'+PAW+'ウルフスコア</h2>'
   +'<div style="font-size: 12px; font-weight: 900; background: #FFF7E3; border: 2px solid '+L+'; border-radius: 999px; padding: 2px 10px">任意</div></div>'
   +'<p style="margin: 0; font-size: 13px; font-weight: 700; line-height: 1.7">アプリのホームに出る「犬の<b>○</b>%より多くの古代DNAを保有」の数字を入れてください。</p>'
   +'<label style="display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 900">犬の'
   +'<input id="wolf" type="text" inputmode="decimal" placeholder="45.16" style="width: 110px; min-height: 44px; box-sizing: border-box; padding: 0 12px; background: #FFF7E3; border: 3px solid '+L+'; border-radius: 12px; font-family: inherit; font-size: 16px; font-weight: 900; color: '+L+'">'
   +'%より多い</label><p id="wolfnote" style="margin: 0; font-size: 12px; font-weight: 900; color: #B3261E; display: none">0〜100の数字で入れてください。</p>';
  sb.parentNode.insertBefore(w,sb);
  var inp=w.querySelector('#wolf'),note=w.querySelector('#wolfnote');
  function readWolf(){
    var t=(inp.value||'').replace(/[０-９．]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0xFEE0);}).replace(/[%％\s]/g,'');
    if(!t){note.style.display='none';try{delete window.V.wolf;}catch(e){}return true;}
    var n=parseFloat(t);
    if(isNaN(n)||n<0||n>100||!/^\d+(\.\d+)?$/.test(t)){note.style.display='block';return false;}
    note.style.display='none';window.V.wolf=n;return true;
  }
  inp.addEventListener('input',readWolf);

  /* 犬種（任意） */
  var bbox=null;
  if(window.INUBTI_BREED){
    var bc=document.createElement('div');
    bc.setAttribute('style',CARD);
    bc.innerHTML='<div style="display: flex; align-items: center; justify-content: space-between"><h2 style="'+H2+'">'+PAW+'犬種</h2>'
     +'<div style="font-size: 12px; font-weight: 900; background: #FFF7E3; border: 2px solid '+L+'; border-radius: 999px; padding: 2px 10px">任意</div></div>'
     +'<p style="margin: 0; font-size: 13px; font-weight: 700; line-height: 1.7">レポートの「犬種」で、割合が多かった犬種を選んでください。</p>';
    bbox=INUBTI_BREED.build('dna');bc.appendChild(bbox);
    var bn=document.createElement('p');bn.setAttribute('style','margin: 0; font-size: 12px; font-weight: 700; color: rgba(58,36,20,.7); line-height: 1.6');bn.textContent='役の判定には使いません。';bc.appendChild(bn);
    sb.parentNode.insertBefore(bc,sb);
  }
  /* 統計のお知らせ */
  var sn=document.createElement('p');
  sn.setAttribute('style','margin: 0; font-size: 12px; font-weight: 700; text-align: center; color: #C9D3FF; line-height: 1.6');
  sn.textContent='入力した内容は、名前など、どの子かわかる情報を除いて集計し、INUBTIの改善や、今後の企画の参考にします。';
  sb.parentNode.insertBefore(sn,sb.nextSibling);
  /* 入力を始めたら1回だけ記録 */
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button[data-k]');if(b&&window.INUBTI_LOG)INUBTI_LOG.start('dna');},true);

  /* どの子の鑑定？ */
  var dogs=[];try{dogs=(INUBTI.dogs()||[]).filter(function(g){return g.name||g.free||g.dna;});}catch(e){}
  var chosen=null;
  if(dogs.length){
    var want=new URLSearchParams(location.search).get('dog');
    var box=document.createElement('div');
    box.id='dogpick';
    box.setAttribute('style',CARD);
    var h='<h2 style="'+H2+'">'+PAW+'どの子の鑑定？</h2>'
      +'<p style="margin: 0; font-size: 13px; font-weight: 700; line-height: 1.7">ふだんの鑑定の結果と比べられるように、同じ子を選んでください。</p>'
      +'<div style="display: flex; flex-wrap: wrap; gap: 8px">';
    dogs.forEach(function(g){
      var sub=g.free?'ふだんの鑑定ずみ':(g.dna?'DNAの鑑定ずみ':'');
      h+='<button type="button" data-dog="'+esc(g.id)+'" style="'+CHIP+'">'+esc(g.name||'名前なしの子')+(sub?'<span style="display: block; font-size: 10px; font-weight: 700">'+sub+'</span>':'')+'</button>';
    });
    h+='<button type="button" data-dog="new" style="'+CHIP+'">＋ 新しい子</button></div>'
      +'<p id="picknote" style="margin: 0; font-size: 13px; font-weight: 900; color: #B3261E; display: none">どの子の鑑定か、選んでください。</p>';
    box.innerHTML=h;
    var first=document.querySelector('main h2, section h2');
    var anchor=null;
    Array.prototype.some.call(document.querySelectorAll('h2'),function(x){if(x.textContent.indexOf('才能')>=0){anchor=x;return true;}return false;});
    var card=anchor;while(card&&card.parentNode&&!(card.getAttribute&&/border: 3px solid/.test(card.getAttribute('style')||'')&&card!==anchor))card=card.parentNode;
    if(card&&card.parentNode)card.parentNode.insertBefore(box,card);else sb.parentNode.insertBefore(box,sb);
    var bs=box.querySelectorAll('button[data-dog]');
    function pick(id){
      chosen=id;
      Array.prototype.forEach.call(bs,function(b){var on=b.getAttribute('data-dog')===id;b.style.background=on?PINK:'#FFF7E3';b.style.color=on?'#FFFFFF':L;});
      box.querySelector('#picknote').style.display='none';
    }
    Array.prototype.forEach.call(bs,function(b){b.onclick=function(){pick(b.getAttribute('data-dog'));};});
    if(want==='new')pick('new');
    else if(want&&dogs.some(function(g){return g.id===want;}))pick(want);
  }

  /* 送信前の確認（本来の判定処理より先に動く） */
  document.addEventListener('click',function(e){
    if(!e.target.closest||e.target.closest('a,button')!==sb)return;
    if(!readWolf()){e.preventDefault();e.stopPropagation();inp.scrollIntoView({block:'center',behavior:'smooth'});return;}
    if(dogs.length){
      if(!chosen){e.preventDefault();e.stopPropagation();var n=document.getElementById('picknote');n.style.display='block';document.getElementById('dogpick').scrollIntoView({block:'center',behavior:'smooth'});return;}
      try{if(chosen==='new')INUBTI.add('');else INUBTI.select(chosen);}catch(err){}
    }
    try{if(bbox)INUBTI.setBreed(bbox.read());}catch(err){}
    try{if(window.INUBTI_LOG)INUBTI_LOG.dnaPending();}catch(err){}
  },true);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
