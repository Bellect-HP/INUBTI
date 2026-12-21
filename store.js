/* INUBTI: 端末に残す記録（タイプ記号と日付。検査の数値は、保存を選んだときだけ inubti.v1.dnavals に残す） */
(function(){
var K='inubti.v1';
function read(){try{var d=JSON.parse(localStorage.getItem(K));if(d&&d.dogs)return d;}catch(e){}return {v:1,dogs:[],cur:null};}
function write(d){try{localStorage.setItem(K,JSON.stringify(d));}catch(e){}}
function cur(d){
  var g=null;
  if(d.cur){for(var i=0;i<d.dogs.length;i++){if(d.dogs[i].id===d.cur)g=d.dogs[i];}}
  if(!g){g={id:'d'+Date.now()+Math.floor(Math.random()*1000),name:''};d.dogs.push(g);d.cur=g.id;}
  if(!g.aid)g.aid=rid();
  return g;
}
function rid(){var c='abcdefghijkmnpqrstuvwxyz23456789',s='';for(var i=0;i<10;i++)s+=c[Math.floor(Math.random()*c.length)];return s;}
function today(){var n=new Date();return n.getFullYear()+'-'+('0'+(n.getMonth()+1)).slice(-2)+'-'+('0'+n.getDate()).slice(-2);}
window.INUBTI={
  save:function(kind,res){
    var k=(kind==='dna')?'dna':'free';
    var d=read(),g=cur(d);
    g[k]={type:res.main,sub:res.sub,at:today()};
    write(d);return g;
  },
  setBreed:function(b){var d=read(),g=cur(d);if(b&&(b.breed||b.breed2))g.breed={b1:b.breed||'',b2:b.breed2||'',mix:!!b.mix};write(d);},
  aid:function(){var d=read(),g=cur(d);write(d);return g.aid;},
  get:function(){var d=read();if(!d.dogs.length)return null;
    var g=null;for(var i=0;i<d.dogs.length;i++){if(d.dogs[i].id===d.cur)g=d.dogs[i];}
    return g||d.dogs[d.dogs.length-1];},
  dogs:function(){return read().dogs;},
  select:function(id){var d=read();d.cur=id;write(d);},
  rename:function(id,name){var d=read();for(var i=0;i<d.dogs.length;i++){if(d.dogs[i].id===id)d.dogs[i].name=name;}write(d);},
  add:function(name){var d=read(),g={id:'d'+Date.now()+Math.floor(Math.random()*1000),name:name||'',aid:rid()};d.dogs.push(g);d.cur=g.id;write(d);return g;},
  remove:function(id){try{['inubti.v1.dnavals','inubti.v1.dnawords'].forEach(function(k){var o=JSON.parse(localStorage.getItem(k)||'{}');if(o&&o[id]!==undefined){delete o[id];localStorage.setItem(k,JSON.stringify(o));}});}catch(e){}try{var d=read();d.dogs=(d.dogs||[]).filter(function(g){return g.id!==id;});if(d.cur===id)d.cur=(d.dogs[0]||{}).id||null;write(d);}catch(e){}},
  clear:function(){try{localStorage.removeItem(K);localStorage.removeItem('inubti.v1.dnavals');localStorage.removeItem('inubti.v1.dnawords');}catch(e){}}
};
})();
window.INUBTI_ASK=function(msg,okLabel,onYes){
  var B='min-height:48px;display:flex;align-items:center;justify-content:center;padding:0 22px;border:3px solid #3A2414;border-radius:14px;box-shadow:0 3px 0 #3A2414;font-family:inherit;font-size:15px;font-weight:900;color:#3A2414;cursor:pointer';
  var ov=document.createElement('div');
  ov.setAttribute('style','position:fixed;inset:0;z-index:1000;background:rgba(26,16,8,.82);display:flex;align-items:center;justify-content:center;padding:24px');
  var box=document.createElement('div');
  box.setAttribute('style','background:#FFF7E3;border:3px solid #3A2414;border-radius:18px;box-shadow:0 6px 0 rgba(58,36,20,.4);padding:22px 20px;max-width:340px;display:flex;flex-direction:column;gap:16px;text-align:center');
  var p=document.createElement('p');
  p.setAttribute('style','margin:0;font-size:14px;font-weight:700;line-height:1.8;color:#3A2414');
  p.textContent=msg;
  var row=document.createElement('div');
  row.setAttribute('style','display:flex;gap:10px;justify-content:center;flex-wrap:wrap');
  var no=document.createElement('button');no.type='button';no.setAttribute('style',B+';background:#FFFFFF');no.textContent='やめる';
  var yes=document.createElement('button');yes.type='button';yes.setAttribute('style',B+';background:#FF9A9A');yes.textContent=okLabel||'消す';
  no.onclick=function(){ov.remove();};
  yes.onclick=function(){ov.remove();onYes();};
  row.appendChild(no);row.appendChild(yes);
  box.appendChild(p);box.appendChild(row);ov.appendChild(box);
  ov.addEventListener('click',function(e){if(e.target===ov)ov.remove();});
  document.body.appendChild(ov);
};
