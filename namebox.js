/* 結果ページ：この子に名前をつける／別の子を鑑定する */
/* この結果ページが「どの子のものか」を判定する（サンプル・他人の結果に、端末の子の名前を出さない） */
window.INUBTI_WHOSE=function(){
  var isDna=/\/result-dna(\.html)?$/.test(location.pathname);
  if(isDna&&window.ADV_DEMO)return {mode:'demo',name:window.ADV_DEMO.name||''};
  var c=(new URLSearchParams(location.search).get('type')||'').toUpperCase();
  var S={};try{S=JSON.parse(sessionStorage.getItem('inubti')||'{}');}catch(e){}
  var g=null;try{g=INUBTI.get();}catch(e){}
  var fresh=S.main===c&&(isDna?S.kind==='dna':S.kind!=='dna');
  var saved=!!(g&&(isDna?(g.dna&&g.dna.type===c):(g.free&&g.free.type===c)));
  if(fresh||saved)return {mode:'own',name:(g&&g.name)||'',g:g};
  return {mode:'other',name:''};
};
(function(){
var DARK=document.body&&false;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function go(){
  var box=document.getElementById('namebox');
  if(!box)return;
  var dark=box.getAttribute('data-dark')==='1';
  var W=window.INUBTI_WHOSE();
  if(W.mode==='other'){box.style.display='none';return;}
  var demo=W.mode==='demo';
  var g=demo?{id:null,name:W.name}:(W.g||null);
  if(!g)g={id:null,name:''};
  var addPage=/\/result-dna(\.html)?$/.test(location.pathname)?'dna.html':'free.html';
  var ink=dark?'#FFF7E3':'#3A2414';
  var line=dark?'rgba(255,247,227,.35)':'#3A2414';
  var field=dark?'rgba(255,255,255,.12)':'#FFFFFF';

  function heroName(){
    var h=document.querySelector('#hero [data-whose]');
    if(h)h.textContent=h.getAttribute('data-whose').replace('うちの子',g.name?g.name:'うちの子');
    if(demo){if(window.ADV_DEMO)ADV_DEMO.name=g.name;var at=document.getElementById('advtitle');if(at)at.textContent=(g.name||'うちの子')+'だけの冒険の書';document.querySelectorAll('#adv .advname').forEach(function(e){e.textContent=g.name||'うちの子';});}
  }
  function render(){
    heroName();
    if(g.name){
      box.innerHTML='<div style="display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 8px">'+
        '<span style="font-size: 14px; font-weight: 900; color:'+ink+'">'+esc(g.name)+'の鑑定結果'+(demo?'（サンプル）':'')+'</span>'+
        '<button type="button" id="nb-edit" style="min-height: 32px; padding: 0 12px; background: transparent; border: 2px solid '+line+'; border-radius: 999px; font-size: 12px; font-weight: 900; color: '+ink+'; cursor: pointer">名前を変える</button>'+
        (demo?'':'<a href="'+addPage+'?dog=new" id="nb-add" style="min-height: 32px; display: inline-flex; align-items: center; padding: 0 12px; border: 2px solid '+line+'; border-radius: 999px; font-size: 12px; font-weight: 900; color: '+ink+'; text-decoration: none">別の子を鑑定する</a>'+
        '<button type="button" id="nb-del" style="min-height: 32px; padding: 0 12px; background: transparent; border: 2px solid '+line+'; border-radius: 999px; font-size: 12px; font-weight: 900; color: '+ink+'; opacity: .75; cursor: pointer">この子の記録を消す</button>')+'</div>';
      document.getElementById('nb-edit').onclick=function(){g.name='';edit();};
      if(!demo){
      document.getElementById('nb-del').onclick=function(){
        INUBTI_ASK((g.name||'うちの子')+'の鑑定結果とお名前を、この端末から消します。元には戻せません。','消す',function(){
          try{if(g.id)INUBTI.remove(g.id);}catch(err){}
          location.href='index.html';});};}
    }else edit();
  }
  function edit(){
    box.innerHTML='<div style="display: flex; flex-direction: column; align-items: center; gap: 8px">'+
      '<div style="font-family: \'Mochiy Pop One\', sans-serif; font-weight: 400; font-size: 16px; text-align: center; color:'+ink+'">'+(demo?'名前を入れてみる（サンプルなので保存されません）':'名前をつけて保存する')+'</div>'+
      '<div style="display: flex; gap: 8px; width: 100%; max-width: 320px">'+
      '<input id="nb-input" type="text" maxlength="12" placeholder="モカ" style="flex: 1 1 auto; min-width: 0; min-height: 44px; box-sizing: border-box; padding: 0 12px; background: '+field+'; color: '+ink+'; border: 3px solid '+line+'; border-radius: 12px; font-size: 15px; font-weight: 700">'+
      '<button type="button" id="nb-save" style="flex: none; min-height: 44px; padding: 0 18px; background: #FFD23F; border: 3px solid #3A2414; border-radius: 12px; box-shadow: 0 3px 0 #3A2414; font-size: 14px; font-weight: 900; color: #3A2414; cursor: pointer">決定</button>'+
      '</div>'+
      ((!demo&&g.id)?'<button type="button" id="nb-del" style="min-height: 32px; padding: 0 12px; background: transparent; border: 2px solid '+line+'; border-radius: 999px; font-size: 12px; font-weight: 900; color: '+ink+'; opacity: .75; cursor: pointer">この子の記録を消す</button>':'')+
      '</div>';
    var inp=document.getElementById('nb-input');
    var del=document.getElementById('nb-del');
    if(del)del.onclick=function(){
      INUBTI_ASK('この子の鑑定結果を、この端末から消します。元には戻せません。','消す',function(){
        try{INUBTI.remove(g.id);}catch(err){}
        location.href='index.html';});};
    function save(){
      var v=(inp.value||'').trim();
      if(!v)return;
      if(!demo){try{if(g.id)INUBTI.rename(g.id,v);else g.id=(INUBTI.add(v)||{}).id;}catch(e){}}
      g.name=v; render();
    }
    document.getElementById('nb-save').onclick=save;
    inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();save();}});
  }
  render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
