/* 鑑定結果のシェア画像を、その場で組み立てる（1080×1350） */
(function(){
var W=1080,H=1350;
function mix(hex,to,t){var a=parseInt(hex.slice(1),16),b=parseInt(to.slice(1),16);
  var r=Math.round(((a>>16)&255)*(1-t)+((b>>16)&255)*t),g=Math.round(((a>>8)&255)*(1-t)+((b>>8)&255)*t),bl=Math.round((a&255)*(1-t)+(b&255)*t);
  return 'rgb('+r+','+g+','+bl+')';}
function load(src){return new Promise(function(res,rej){var i=new Image();i.onload=function(){res(i)};i.onerror=rej;i.src=src;});}
function pill(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function fit(c,text,px,max,font){var s=px;do{c.font='400 '+s+'px '+font;if(c.measureText(text).width<=max)break;s-=2;}while(s>18);return s;}
/* Google Fontsの日本語は文字ごとに分割配信されるため、
   描く文字を渡さないと一部の漢字だけ別のフォントになる */
function allChars(){
  var s='うちのはでをDNA16タイプ鑑定子性格素質無料できますinubti.jp・、';
  try{var T=window.TC||{};for(var k in T){s+=k+(T[k].pre||'')+(T[k].name||'')+((T[k].tags||[]).join(''));}}catch(e){}
  var u={},o='';for(var i=0;i<s.length;i++){if(!u[s[i]]){u[s[i]]=1;o+=s[i];}}return o;
}

function make(o){
  var T=(window.TC||{})[o.code]; if(!T)return Promise.reject(new Error('type'));
  var F='"Mochiy Pop One", sans-serif';
  var ink='#3A2414', cream='#FFF7E3';
  var base=T.color||'#FFB66B';
  var pale=mix(base,'#FFFFFF',.72), accent=mix(base,'#8A3B00',.45);
  var cap=function(p,ms){return Promise.race([p,new Promise(function(r){setTimeout(r,ms);})]);};
  var ready=(document.fonts&&document.fonts.load)?cap(document.fonts.load('400 78px "Mochiy Pop One"',allChars()).catch(function(){}),4000):Promise.resolve();
  return Promise.all([ready,cap(load(T.img),6000),cap(load('img/logo-b.webp'),6000),cap(load('img/pawtile.png').catch(function(){return null;}),6000)]).then(function(r){
    if(!r[1]||!r[2])throw new Error('image');
    var dog=r[1],logo=r[2],paw=r[3];
    var cv=document.createElement('canvas');cv.width=W;cv.height=H;
    var c=cv.getContext('2d');
    c.fillStyle=pale;c.fillRect(0,0,W,H);
    if(paw){var p=c.createPattern(paw,'repeat');c.save();c.globalAlpha=.10;c.fillStyle=p;c.fillRect(0,0,W,H);c.restore();}
    // 上の帯
    c.fillStyle=base;c.fillRect(0,0,W,76);
    c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
    c.font='400 32px '+F;
    c.fillText(o.kind==='dna'?'うちの子の素質、DNAで16タイプ鑑定':'うちの子の性格、16タイプ鑑定',W/2,40);
    // うちの ◯◯ は
    var y=200;
    if(o.name){
      var s=fit(c,'うちの '+o.name+' は',46,900,F);
      c.font='400 '+s+'px '+F;
      var w1=c.measureText('うちの ').width,w2=c.measureText(o.name).width,w3=c.measureText(' は').width;
      var x=(W-(w1+w2+w3))/2;c.textAlign='left';
      c.fillStyle=ink;c.fillText('うちの ',x,y);
      c.fillStyle=accent;c.fillText(o.name,x+w1,y);
      c.fillStyle=ink;c.fillText(' は',x+w1+w2,y);
      c.textAlign='center';
    }else{c.font='400 46px '+F;c.fillStyle=ink;c.fillText('うちの子は',W/2,y);}
    // タイプ名
    c.fillStyle=ink;
    var s1=fit(c,T.pre,52,940,F);c.font='400 '+s1+'px '+F;c.fillText(T.pre,W/2,y+84);
    var s2=fit(c,T.name,88,940,F);c.font='400 '+s2+'px '+F;c.fillText(T.name,W/2,y+160);
    // コード
    c.font='400 36px '+F;
    var cw=c.measureText(o.code).width+56;
    c.fillStyle=ink;pill(c,(W-cw)/2,y+228,cw,62,31);c.fill();
    c.fillStyle=cream;c.fillText(o.code,W/2,y+260);
    // キャラクター
    // 見た目の大きさを16タイプでそろえる（絵の面積から算出）
    var SC={"AIFB": 0.976, "AIFD": 1.093, "AISB": 1.032, "AISD": 0.973, "ALFB": 1.0, "ALFD": 0.984, "ALSB": 0.977, "ALSD": 1.12, "CIFB": 1.026, "CIFD": 0.947, "CISB": 1.005, "CISD": 1.044, "CLFB": 0.984, "CLFD": 0.95, "CLSB": 1.072, "CLSD": 1.026};
    var dh=Math.round(485*(SC[o.code]||1)),dw=dog.width*dh/dog.height;
    c.drawImage(dog,(W-dw)/2,1052-dh,dw,dh);
    // タグ
    var tags=(T.tags||[]).slice(0,3);
    c.font='400 28px '+F;
    var gap=14,ws=tags.map(function(t){return c.measureText(t).width+48;});
    var tot=ws.reduce(function(a,b){return a+b;},0)+gap*(tags.length-1);
    var tx=(W-tot)/2, ty=1052+30;
    tags.forEach(function(t,i){
      c.fillStyle=ink;pill(c,tx-5,ty-5,ws[i]+10,62,31);c.fill();
      c.fillStyle=cream;pill(c,tx,ty,ws[i],52,26);c.fill();
      c.fillStyle=ink;c.fillText(t,tx+ws[i]/2,ty+27);
      tx+=ws[i]+gap;});
    // 足もと
    c.fillStyle=cream;c.fillRect(0,H-196,W,196);
    c.fillStyle=ink;c.fillRect(0,H-196,W,8);
    var lh=90,lw=logo.width*lh/logo.height;
    c.drawImage(logo,(W-lw)/2,H-171,lw,lh);
    c.font='400 28px '+F;c.fillStyle=ink;
    c.fillText((window.INUBTI_URL||'inubti.jp')+' ・ 無料で鑑定できます',W/2,H-45);
    return cv;
  });
}

function makeDna(o){
  var T=(window.TC||{})[o.code]; if(!T)return Promise.reject(new Error('type'));
  var F='"Mochiy Pop One", sans-serif';
  var ink='#3A2414', cream='#FFF7E3', gold='#FFD23F';
  var cap=function(p,ms){return Promise.race([p,new Promise(function(r){setTimeout(r,ms);})]);};
  var ready=(document.fonts&&document.fonts.load)?cap(document.fonts.load('400 46px "Mochiy Pop One"',allChars()).catch(function(){}),4000):Promise.resolve();
  var card='img/card-'+o.code.toLowerCase()+'.webp';
  return Promise.all([ready,cap(load(card),6000),cap(load('img/logo-b.webp'),6000),cap(load('img/paw-brown.webp').catch(function(){return null;}),6000)]).then(function(r){
    var cd=r[1],logo=r[2],paw=r[3];
    if(!cd||!logo)throw new Error('image');
    var cv=document.createElement('canvas');cv.width=W;cv.height=H;
    var c=cv.getContext('2d');
    var g=c.createRadialGradient(W/2,470,80,W/2,470,860);
    g.addColorStop(0,'#3A4A8C');g.addColorStop(1,'#141C3C');
    c.fillStyle=g;c.fillRect(0,0,W,H);
    var hg=c.createRadialGradient(W/2,620,40,W/2,620,480);
    hg.addColorStop(0,'rgba(255,214,120,.40)');hg.addColorStop(1,'rgba(255,214,120,0)');
    c.fillStyle=hg;c.fillRect(0,0,W,H);
    // きらめき
    // 文字にかからない位置だけに置く
    [[165,232,14,'rgba(255,214,120,.95)'],[925,330,11,'rgba(255,186,222,.9)'],[140,772,10,'rgba(160,240,210,.9)'],
     [945,802,13,'rgba(255,214,120,.95)'],[118,100,8,'rgba(255,255,255,.85)'],[905,560,9,'rgba(255,214,120,.8)'],
     [150,1030,9,'rgba(255,186,222,.8)'],[930,1040,11,'rgba(255,214,120,.9)']].forEach(function(s){
      c.save();c.translate(s[0],s[1]);c.fillStyle=s[3];c.beginPath();
      c.moveTo(0,-s[2]*2.2);c.quadraticCurveTo(s[2]*.3,-s[2]*.3,s[2]*2.2,0);
      c.quadraticCurveTo(s[2]*.3,s[2]*.3,0,s[2]*2.2);c.quadraticCurveTo(-s[2]*.3,s[2]*.3,-s[2]*2.2,0);
      c.quadraticCurveTo(-s[2]*.3,-s[2]*.3,0,-s[2]*2.2);c.fill();c.restore();});
    if(paw){[[92,318,.2,-18],[988,262,.18,22],[122,906,.18,14],[958,884,.2,-12]].forEach(function(q){
      c.save();c.globalAlpha=q[2];c.translate(q[0],q[1]);c.rotate(q[3]*Math.PI/180);c.drawImage(paw,-44,-44,88,88);c.restore();});}
    c.textAlign='center';c.textBaseline='middle';
    c.font='400 30px '+F;
    var bt='DNA で 16タイプ鑑定';var bw=c.measureText(bt).width+90;
    c.fillStyle=gold;pill(c,(W-bw)/2,42,bw,52,26);c.fill();
    c.fillStyle=ink;c.fillText(bt,W/2,69);
    var y=136;
    if(o.name){
      var s=fit(c,'うちの '+o.name+' は',46,900,F);c.font='400 '+s+'px '+F;
      var w1=c.measureText('うちの ').width,w2=c.measureText(o.name).width,w3=c.measureText(' は').width;
      var x=(W-(w1+w2+w3))/2;c.textAlign='left';
      c.fillStyle=cream;c.fillText('うちの ',x,y);
      c.fillStyle=gold;c.fillText(o.name,x+w1,y);
      c.fillStyle=cream;c.fillText(' は',x+w1+w2,y);c.textAlign='center';
    }else{c.font='400 46px '+F;c.fillStyle=cream;c.fillText('うちの子の、生まれ持った役',W/2,y);}
    // カード
    var cw=630,ch=cd.height*cw/cd.width,cx=(W-cw)/2,cy=206;
    c.save();c.translate(cx+cw/2,cy+ch/2);c.rotate(-3*Math.PI/180);c.translate(-cw/2,-ch/2);
    c.save();c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=18;c.shadowOffsetY=14;
    c.drawImage(cd,0,0,cw,ch);c.restore();
    c.restore();
    // 足もと
    c.fillStyle=cream;c.fillRect(0,H-196,W,196);
    c.fillStyle=ink;c.fillRect(0,H-196,W,8);
    var lh=90,lw=logo.width*lh/logo.height;
    c.drawImage(logo,(W-lw)/2,H-171,lw,lh);
    c.font='400 28px '+F;c.fillStyle=ink;
    c.fillText(window.INUBTI_URL||'inubti.jp',W/2,H-45);
    return cv;
  });
}
window.INUBTI_SHARE={make:function(o){return (o.kind==='dna')?makeDna(o):make(o);}};
})();
