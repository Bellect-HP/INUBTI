/* INUBTI: 統計のための記録（名前は送らない） */
(function(){
var EP=/\.pages\.dev$/.test(location.hostname)?'/api/log':'https://inubti.pages.dev/api/log';
var off=location.protocol==='file:'||/[?&]demo=/.test(location.search)||!/(^|\.)inubti\.jp$|\.pages\.dev$/.test(location.hostname);
function sid(){
  try{var s=sessionStorage.getItem('inubti.sid');if(!s){s=Math.random().toString(36).slice(2,10)+Date.now().toString(36);sessionStorage.setItem('inubti.sid',s);}return s;}catch(e){return '';}
}
function page(){var p=location.pathname.replace(/^.*\//,'').replace(/\.html$/,'');return p||'index';}
function send(ev,data){
  if(off)return;
  try{
    var body=JSON.stringify(Object.assign({ev:ev,sid:sid(),page:page()},data||{}));
    if(navigator.sendBeacon&&navigator.sendBeacon(EP,new Blob([body],{type:'text/plain'})))return;
    fetch(EP,{method:'POST',body:body,keepalive:true,mode:'no-cors',headers:{'Content-Type':'text/plain'}}).catch(function(){});
  }catch(e){}
}
var started={};
window.INUBTI_LOG={
  send:send,
  start:function(kind){if(started[kind])return;started[kind]=1;send('start',{kind:kind});},
  /* 鑑定が終わったとき。DNAは結果ページで1回だけ送る */
  done:function(kind,d){send('done',Object.assign({kind:kind},d));},
  dnaPending:function(){try{sessionStorage.setItem('inubti.pending','1');}catch(e){}},
  dnaTake:function(){try{if(sessionStorage.getItem('inubti.pending')){sessionStorage.removeItem('inubti.pending');return true;}}catch(e){}return false;}
};
send('view');
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a,button');if(!a)return;
  var t=(a.textContent||'').replace(/\s+/g,'');
  var h=a.getAttribute('href')||'';
  if(/geneus-bellect\.jp/.test(h))send('kit_out',{to:/products/.test(h)?'product':'page'});
  else if(t.indexOf('画像を保存してシェアする')>=0)send('share_open');
  else if(t==='画像を保存')send('share_save');
  else if(t==='シェアする')send('share_send');
},true);
})();
