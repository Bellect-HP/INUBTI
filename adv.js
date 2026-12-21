/* 確認用：DNAの結果ページに「冒険の書」「ふだんの顔との比較」を足し、共通の内容をたたむ */
(function(){
var L='#3A2414';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

/* ---------- 文言 ---------- */
var T={
 train:{label:'トレーニングのしやすさ',s:'ものおぼえの天才',a:'のみこみ上手',sk:'ものまねマスター',d:'見せたことを、すぐまねして覚えられる',k:'第31番染色体のマーカー',q:['新しい芸を、1つ覚えよう','芸を3つ続けて、決めてみよう']},
 family:{label:'家族への愛情',s:'家族だいすき',a:'家族思い',sk:'おかえりダッシュ',d:'家族の帰りを、だれよりも早く迎えに行く',k:'SEZ6L・MASP1',q:['家族でかくれんぼ。見つけられるかな？','家族全員の名前を呼んで、正しい人のところへ行けるかな？']},
 stranger:{label:'見知らぬ人への親しみやすさ',s:'みんなの人気者',a:'ごあいさつ上手',sk:'はじめましてスマイル',d:'初めて会う人とも、すぐに仲よくなれる',k:'OXTR',q:['初めて会う人に、ごあいさつしよう','お出かけ先で、3人とお友だちになろう']},
 focus:{label:'集中力',s:'夢中の達人',a:'集中上手',sk:'ロックオン',d:'夢中になったら、まわりが見えなくなるほど集中できる',k:'CDH2・DSC3',q:['中におやつを入れたおもちゃを、最後まで空っぽにしよう','「まて」を10秒、がんばろう']},
 intel:{label:'知能',s:'ひらめき名人',a:'考え上手',sk:'ひらめき',d:'仕かけやルールを、自分で考えて見抜ける',k:'HS3ST5・OR52E2',q:['知育トイの仕かけを、解いてみよう','部屋にかくしたおやつを、全部見つけよう']},
 hunting:{label:'狩猟能力',s:'追跡の名人',a:'追いかけ上手',sk:'においの追跡',d:'鼻と足で、ねらったものを追いかけられる',k:'TRPM3・ROBO1・CNIH',q:['手の中のおやつ、どっちの手か当てよう','部屋のどこかにかくしたおもちゃを、においで探そう']},
 herding:{label:'牧畜能力',s:'まとめ役の名人',a:'見守り上手',sk:'ひつじ番',d:'動くものを、追いつめずにうまくまとめられる',k:'CNIH',q:['大きなボールを、押して転がそう','ボールを決めた場所まで運ぼう']},
 fetch:{label:'ボール遊びの得意さ',s:'ボールの達人',a:'取ってこい上手',sk:'ブーメランキャッチ',d:'投げたものを、ちゃんと持って帰ってこられる',k:'ANKH',q:['投げたボールを、取ってこよう','広い場所で、フリスビーをキャッチしよう']},
 power:{label:'瞬発力',s:'ダッシュ王',a:'かけっこ上手',sk:'イナズマダッシュ',d:'一瞬で、全力のスピードを出せる',k:'筋肉のタイプ（パワー型）',q:['引っぱりっこで、力くらべしよう','名前を呼んだら、全力ダッシュで来られるかな？']},
 endurance:{label:'持久力',s:'疲れ知らず',a:'スタミナたっぷり',sk:'エンドレスウォーク',d:'長い道のりも、疲れ知らずで歩き続けられる',k:'MYH9・第19番染色体の領域',q:['いつもより1本長い道を、お散歩しよう','新しいお散歩コースを、1つ開拓しよう']},
 bold:{label:'大胆さ',s:'こわいもの知らず',a:'度胸の持ち主',sk:'どんとこい',d:'初めてのものにも、ひるまず近づける',k:'DRD1・IGF1',q:['段ボールのトンネルを、くぐってみよう','行ったことのない場所を、探検しよう']},
 bark:{label:'吠えやすさ'}
};
var ALL={title:'オールラウンダー',sk:'オールラウンド',d:'得意・不得意の差が小さく、どんな冒険にもついてこられる',k:'',q:['今日の遊びを、2つから選んでもらおう','1週間で、3種類の遊びを試そう']};
var PRI={
 AL:['power','stranger','family','fetch','endurance','train','hunting','bold','intel','focus','herding'],
 AI:['hunting','endurance','bold','power','herding','focus','fetch','intel','train','family','stranger'],
 CL:['family','stranger','train','intel','focus','fetch','bold','power','endurance','herding','hunting'],
 CI:['intel','focus','train','bold','herding','endurance','hunting','fetch','power','family','stranger']
};
var ORDER=['bark','family','stranger','focus','bold','train','intel','hunting','herding','fetch','power','endurance'];
var BEH=[['sep','ひとりぼっち'],['loud','大きな音'],['newdog','知らない犬'],['groom','お手入れ'],['vet','病院']];

/* ---------- 計算 ---------- */
function compute(c,v){
  var pri=PRI[c.slice(0,2)]||PRI.AL;
  var S=pri.filter(function(k){return v[k]===4;});
  var A=pri.filter(function(k){return v[k]===3;});
  var w={};
  if(S.length){w.title=T[S[0]].s;w.titleFrom=T[S[0]].label;w.others=S.slice(1).map(function(k){return T[k].s;});w.skills=S.slice(0,3);}
  else if(A.length){w.title=T[A[0]].a;w.titleFrom=T[A[0]].label;w.others=[];w.skills=[A[0]];}
  else{w.title=ALL.title;w.titleFrom='';w.others=[];w.skills=['_all'];}
  if(typeof v.wolf==='number'){w.stars=v.wolf>=85?3:(v.wolf>=50?2:1);}
  return w;
}

/* ---------- 総評・ステータスの一言 ---------- */
var GOOD={train:'教えたことをすぐ覚える',family:'家族への愛情がとても強い',stranger:'初めて会う人ともすぐ仲よくなれる',focus:'夢中になると集中がとぎれない',intel:'自分で考えて答えを見つける',hunting:'動くものやにおいへの反応が鋭い',herding:'まわりをよく見てまとめようとする',fetch:'取ってこい遊びに夢中になれる',power:'一瞬で全力を出せる',endurance:'長い散歩も疲れ知らずな',bold:'初めてのものにもひるまない'};
var CLOSE={AL:'いっしょに体を動かして遊ぶ時間が、いちばんのごほうびになりそうです。',AI:'自分のペースで夢中になれる時間を、たっぷりつくってあげると喜びそうです。',CL:'家族とのんびり過ごす時間が、いちばんの安心につながりそうです。',CI:'じっくり考えたり探したりする遊びが、心を満たしてくれそうです。'};
function summary(c,d,v,name){
  var N='<span class="advname">'+esc(name||'うちの子')+'</span>';
  var pri=PRI[c.slice(0,2)]||PRI.AL;
  var S=pri.filter(function(k){return v[k]===4;}),A=pri.filter(function(k){return v[k]===3;});
  var top=(S.length?S:A).slice(0,2);
  var t=N+'は、「'+d.pre+d.name+'」の素質を持つ子。';
  if(top.length)t+=(S.length?'とくに、':'どちらかといえば、')+top.map(function(k){return GOOD[k];}).join('ところと、')+(S.length?'ところが目立ちます。':'ところが強みです。');
  else t+='どの才能もバランスよく持っていて、いろいろなことを楽しめるタイプです。';
  var hi=[],mid=[];BEH.forEach(function(b){if(v[b[0]]===3)hi.push(b[1]);else if(v[b[0]]===2)mid.push(b[1]);});
  if(hi.length)t+='一方で、'+hi.slice(0,3).join('・')+(hi.length>3?'など':'')+'は苦手なほう。';
  else if(mid.length)t+=mid.slice(0,2).join('・')+(mid.length>2?'など':'')+'は、少し苦手なところがありそうです。';
  else t+='苦手なものが少なく、おおらかに過ごせそうです。';
  if(v.sep===3&&(v.family===4||v.stranger===4))t+=(c[1]==='L'?'にぎやかに見えて、':'マイペースに見えて、')+'じつは家族がそばにいる安心感を大切にする子かもしれません。';
  else if(v.bold===4&&(v.loud===3||v.newdog===3))t+='大胆なところと慎重なところ、両方をあわせ持った子です。';
  else t+=CLOSE[c.slice(0,2)]||'';
  return t;
}

/* ---------- 保存（この端末の中だけ） ---------- */
var KV='inubti.v1.dnavals',KW='inubti.v1.dnawords';
function rd(k){try{return JSON.parse(localStorage.getItem(k))||{};}catch(e){return {};}}
function wr(k,o){try{localStorage.setItem(k,JSON.stringify(o));}catch(e){}}

/* ---------- 見た目の部品 ---------- */
var BOX='background: #FFFFFF; border: 3px solid '+L+'; border-radius: 16px; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px';
var H='margin: 0; font-family: \'Mochiy Pop One\', sans-serif; font-weight: 400; font-size: 17px; color: #C2410C';
var TAG='<span style="font-size: 12px; font-weight: 700; background: #FF8A1F; border: 2px solid '+L+'; border-radius: 999px; padding: 1px 8px">検査結果から</span>';
function head(t,tag){return '<div style="display: flex; align-items: center; gap: 8px"><h2 style="'+H+'">'+t+'</h2>'+(tag===false?'':TAG)+'</div>';}
var CSS='<style>'
+'#adv .st{display:grid;grid-template-columns:166px 1fr 28px;align-items:center;gap:8px;font-size:12px;font-weight:900;white-space:nowrap}'
+'#adv .bar{height:12px;border:2.5px solid '+L+';border-radius:999px;background:#FFF7E3;overflow:hidden}#adv .bar i{display:block;height:100%;background:#FFA9CD}'
+'#adv .rk{display:inline-flex;width:24px;height:22px;align-items:center;justify-content:center;border:2.5px solid '+L+';border-radius:7px;font-family:\'Mochiy Pop One\',sans-serif;font-weight:400;font-size:12px}'
+'#adv .rk.S{background:#FFD23F}#adv .rk.A{background:#FFB66B}#adv .rk.B{background:#FFFFFF}'
+'#adv li.q{font-size:14px;font-weight:700;display:flex;align-items:flex-start;gap:10px;line-height:1.5}#adv li.q:before{content:"";margin-top:2px;width:16px;height:16px;flex:none;border-radius:50%;background:#FFA9CD;border:2.5px solid '+L+'}'
+'#adv .wk{display:flex;align-items:center;gap:10px;border:3px solid '+L+';border-radius:12px;padding:8px 12px;font-size:14px;font-weight:900}'
+'#adv .lv{margin-left:auto;white-space:nowrap;font-size:11px;font-weight:900;border:2px solid '+L+';border-radius:999px;padding:2px 9px;background:#FFF7E3}'
+'#adv .bd{font-size:12px;font-weight:900;background:#FFFFFF;border:2.5px solid '+L+';border-radius:999px;padding:3px 10px}'
+'details.role summary{list-style:none;cursor:pointer}details.role summary::-webkit-details-marker{display:none}'
+'details.role[open] .chev{transform:rotate(180deg)}'
+'@media (max-width:380px){#adv .st{grid-template-columns:140px 1fr 28px;font-size:11px}}'
+'</style>';

var WIN='background: #121A3D; border: 3px solid #FFD23F; border-radius: 14px; box-shadow: 0 0 0 3px '+L+', 0 5px 0 3px '+L+'; padding: 14px; display: flex; flex-direction: column; gap: 10px; color: #FFF7E3';
function wh(t){return '<div style="display: flex; align-items: center; gap: 8px; font-family: \'Mochiy Pop One\', sans-serif; font-size: 15px; color: #FFD23F"><span style="font-size: 10px">▶</span>'+t+'</div>';}
var CSS2='<style>'
+'#adv,#tc,details.role{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}#adv .gr{display:grid;grid-template-columns:176px 1fr 22px;gap:8px;align-items:center;font-size:13px;font-weight:700;white-space:nowrap}'
+'#adv .seg{display:flex;gap:3px}#adv .seg i{flex:1;height:11px;background:#2C3870;border-radius:3px}#adv .seg i.on{background:#7FE3FF}#adv .seg.s i.on{background:#FFD23F}'
+'#adv .rk2{font-family:\'Mochiy Pop One\',sans-serif;font-size:13px;text-align:center}#adv .rk2.S{color:#FFD23F}#adv .rk2.A{color:#7FE3FF}#adv .rk2.B{color:#9FB2FF}'
+'#adv li.q{font-size:14px;font-weight:700;display:flex;align-items:flex-start;gap:10px;line-height:1.5;color:'+L+'}#adv li.q:before{content:"";margin-top:2px;width:16px;height:16px;flex:none;border-radius:50%;background:#FFA9CD;border:2.5px solid '+L+'}'
+'#adv .wk2{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:14px;font-weight:700;padding:7px 0;border-bottom:1px dashed #3D4A8A}#adv .wk2:last-of-type{border-bottom:none}'
+'#adv .bd2{font-size:12px;font-weight:700;color:#121A3D;background:#7FE3FF;border-radius:999px;padding:3px 9px}'
+'@media (max-width:380px){#adv .gr{grid-template-columns:150px 1fr 20px;font-size:12px}}'
+'</style>';

function skillCard(key,i,v){
  var t=key==='_all'?ALL:T[key];
  var r=key==='_all'?'':(v&&v[key]===4?'S':(v&&v[key]===3?'A':''));
  var lab=key==='_all'?'':t.label+(r?' '+r:'');
  if(i===0){
    return '<div style="background: linear-gradient(#FFE58A,#FFD23F); border: 3px solid '+L+'; border-radius: 12px; padding: 14px; color: '+L+'; display: flex; flex-direction: column; gap: 6px; text-align: center">'
     +'<div style="font-size: 11px; font-weight: 700; letter-spacing: .1em">いちばんの得意技</div>'
     +'<div style="font-family: \'Mochiy Pop One\', sans-serif; font-size: 23px; line-height: 1.3">'+t.sk+'</div>'
     +'<div style="font-size: 14px; font-weight: 500; line-height: 1.6">'+t.d+'</div>'
     +(lab?'<div style="font-size: 11px; font-weight: 700; opacity: .75; line-height: 1.5">'+lab+'</div>':'')
     +'<div style="background: #FFF7E3; border: 2px dashed '+L+'; border-radius: 10px; padding: 8px 10px; text-align: left; margin-top: 4px"><div style="font-size: 12px; font-weight: 700; margin-bottom: 4px">やってみよう！クエスト</div>'
     +t.q.map(function(q){return '<div style="display: flex; gap: 6px; font-size: 13px; font-weight: 700; line-height: 1.6"><span style="flex: none; color: #E0457B">★</span><span>'+q+'</span></div>';}).join('')+'</div></div>';
  }
  return (i===1?'<div style="font-size: 12px; font-weight: 700; color: #9FB2FF; margin-top: 2px">ほかの得意技</div>':'')
   +'<div style="background: #1E2A5C; border: 2px solid #3D4A8A; border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; gap: 3px">'
   +'<div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px"><span style="font-family: \'Mochiy Pop One\', sans-serif; font-size: 15px; color: #FFD23F">'+t.sk+'</span><span style="font-size: 11px; font-weight: 700; color: #9FB2FF; text-align: right">'+lab+'</span></div>'
   +'<div style="font-size: 13px; font-weight: 500; line-height: 1.6">'+t.d+'</div>'
   +'<div style="display: flex; gap: 6px; font-size: 12px; font-weight: 700; color: #FFA9CD; line-height: 1.5"><span style="flex: none">★</span><span>'+t.q[0]+'</span></div></div>';
}

function bookHTML(c,d,v,w,full,name){
  var h=CSS2;
  /* プロフィール（称号） */
  h+='<div style="'+WIN+'">'+wh('プロフィール')
   +'<div style="display: flex; gap: 12px; align-items: center">'
   +'<div style="flex: none; width: 92px; height: 92px; background: #24316B; border: 3px solid #FFD23F; border-radius: 10px; display: flex; align-items: center; justify-content: center; overflow: hidden"><img src="'+d.img+'" alt="" style="width: 86px; height: 86px; object-fit: contain"></div>'
   +'<div style="display: flex; flex-direction: column; gap: 4px; min-width: 0">'
   +'<div style="margin-bottom: 4px; display: flex; align-items: center; gap: 8px"><span style="font-size: 11px; font-weight: 700; color: #121A3D; background: #9FB2FF; border-radius: 999px; padding: 1px 8px">称号</span><span style="font-family: \'Mochiy Pop One\', sans-serif; font-size: 16px; color: #FFD23F">'+w.title+'</span></div>'+'<div style="font-size: 13px; font-weight: 700; color: #FFF7E3">'+d.pre+'</div>'+'<div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap"><span style="font-family: \'Mochiy Pop One\', sans-serif; font-size: 27px; line-height: 1.15; color: #FFF7E3">'+d.name+'</span><span style="font-family: \'Mochiy Pop One\', sans-serif; font-size: 13px; color: #121A3D; background: '+(d.color||'#FFD23F')+'; border: 2px solid #3A2414; border-radius: 6px; padding: 0 6px">'+c+'</span></div>'
   +'</div></div>'
   ;
  if(w.others&&w.others.length){
    h+='<div style="border-top: 2px dashed #3D4A8A; padding-top: 10px; display: flex; flex-direction: column; gap: 8px"><div style="font-size: 12px; font-weight: 700; color: #9FB2FF">ほかに持っている称号</div><div style="display: flex; flex-wrap: wrap; gap: 6px">'
     +w.others.map(function(x){return '<span class="bd2">'+x+'</span>';}).join('')+'</div></div>';
  }
  h+='</div>';
  /* 総評 */
  if(full){
    h+='<div style="'+WIN+'; gap: 8px">'+wh('<span><span class="advname">'+esc(name||'うちの子')+'</span>はこんな子</span>')
     +'<p style="margin: 0; font-size: 14px; font-weight: 500; line-height: 1.85; color: #FFF7E3">'+summary(c,d,v,name)+'</p>'
     +'<p style="margin: 0; padding-top: 8px; border-top: 2px dashed #3D4A8A; font-size: 11.5px; font-weight: 500; line-height: 1.7; color: #9FB2FF">DNAでわかるのは、生まれ持った「なりやすさ」です。実際の性格は、育った環境や毎日の過ごし方でも変わります。</p></div>';
  }
  /* ステータス */
  if(full){
    h+='<div style="'+WIN+'; gap: 7px">'+wh('ステータス')
     +'<div style="display: flex; gap: 12px; font-size: 12px; font-weight: 500; color: #9FB2FF; margin-bottom: 2px"><span><b class="rk2 S">S</b> 非常に高い</span><span><b class="rk2 A">A</b> 高い</span><span><b class="rk2 B">B</b> 標準的</span></div>';
    ORDER.forEach(function(k){
      var r=v[k]===4?'S':(v[k]===3?'A':'B');var n={S:5,A:4,B:2}[r],g='';
      for(var i=0;i<5;i++)g+='<i'+(i<n?' class="on"':'')+'></i>';
      h+='<div class="gr"><span>'+T[k].label+'</span><div class="seg'+(r==='S'?' s':'')+'">'+g+'</div><b class="rk2 '+r+'">'+r+'</b></div>';
    });
    h+='</div>';
  }
  /* 固有スキル */
  h+='<div style="'+WIN+'">'+wh('固有スキル')+'<p style="margin: 0; font-size: 13px; font-weight: 500; line-height: 1.7; color: #C9D3FF">生まれ持った得意技と、それを活かして一緒に挑戦できるクエストです。</p>'+w.skills.map(function(k,i){return skillCard(k,i,v);}).join('')+'</div>';
  /* 弱点 */
  if(full){
    var hi=[],mid=[],ok=[];
    BEH.forEach(function(b){if(v[b[0]]===3)hi.push(b[1]);else if(v[b[0]]===2)mid.push(b[1]);else if(v[b[0]]===1)ok.push(b[1]);});
    h+='<div id="advwk" style="'+WIN+'; gap: 4px">'+wh('弱点');
    if(!hi.length&&!mid.length)h+='<p style="margin: 4px 0 0; font-size: 14px; font-weight: 900">苦手なものが見つからなかった、たのもしい子。</p>';
    hi.forEach(function(x){h+='<div class="wk2"><span>'+x+'が苦手</span><span style="color: #FF9DB8; font-size: 12px">よくある</span></div>';});
    mid.forEach(function(x){h+='<div class="wk2"><span>'+x+'がちょっと苦手</span><span style="color: #9FB2FF; font-size: 12px">ときどき</span></div>';});
    if(ok.length&&(hi.length||mid.length))h+='<p style="margin: 6px 0 0; font-size: 12px; font-weight: 700; color: #9FB2FF">へっちゃら：'+ok.join('・')+'</p>';
    h+='</div>';
  }
  /* オオカミのなごり */
  if(w.stars){
    var st='';for(var i=1;i<=3;i++)st+=i<=w.stars?'★':'☆';
    var nm=['','ほのかななごり','たしかななごり','色濃いなごり'][w.stars];
    h+='<div style="'+WIN+'">'+wh('オオカミのなごり')
     +'<p style="margin: 0; font-size: 13px; font-weight: 500; line-height: 1.75; color: #C9D3FF">イヌビティア王国の住人は、みんな森のオオカミの子孫。その面影が、今もどれだけ残っているかを見てみよう。</p>'
     +'<div style="display: flex; align-items: center; gap: 12px"><div style="font-size: 26px; letter-spacing: 3px; color: #FFD23F">'+st+'</div><div style="font-family: \'Mochiy Pop One\', sans-serif; font-size: 16px">'+nm+'</div></div>'
     +(full&&typeof v.wolf==='number'?'<div style="font-size: 12px; font-weight: 500; color: #9FB2FF">ウルフスコア　犬の'+v.wolf+'%より多い</div>':'')+'</div>';
  }
  if(!full)h+='<p style="margin: 0; font-size: 12px; font-weight: 700; color: #FFF7E3; line-height: 1.7; text-align: center">ステータスと弱点は、検査結果を保存したときだけ表示されます。</p>';
  return h;
}

function LOCKED(){
  var items=[['称号','いちばんの才能から決まる名前'],['ステータス','12の才能をS・A・Bで'],['固有スキル','生まれ持った特技とクエスト'],['弱点','苦手なもの'],['オオカミのなごり','祖先の面影の濃さ']];
  return '<div style="'+WIN+'; gap: 8px">'+wh('冒険の書でわかること')
   +items.map(function(x){return '<div style="display: flex; align-items: center; gap: 10px; padding: 7px 0; border-bottom: 1px dashed #3D4A8A"><span style="flex: none; width: 26px; height: 26px; border-radius: 8px; background: #24316B; border: 2px solid #FFD23F; display: flex; align-items: center; justify-content: center; font-size: 13px">🔒</span><span style="font-size: 14px; font-weight: 700">'+x[0]+'</span><span style="margin-left: auto; font-size: 12px; font-weight: 500; color: #9FB2FF">'+x[1]+'</span></div>';}).join('')
   +'<p style="margin: 4px 0 0; font-size: 13px; font-weight: 500; line-height: 1.7; color: #C9D3FF">DNAの検査結果を入力すると、すべて見られます。</p>'
   +'<div style="display: flex; gap: 8px; flex-wrap: wrap"><a href="dna.html" style="flex: 1; min-width: 140px; min-height: 46px; display: flex; align-items: center; justify-content: center; background: #FFD23F; border: 3px solid '+L+'; border-radius: 12px; box-shadow: 0 3px 0 '+L+'; font-size: 14px; font-weight: 700; text-decoration: none; color: '+L+'">DNAで鑑定する</a>'
   +'<a href="kit.html" style="flex: 1; min-width: 140px; min-height: 46px; display: flex; align-items: center; justify-content: center; background: #FFF7E3; border: 3px solid '+L+'; border-radius: 12px; box-shadow: 0 3px 0 '+L+'; font-size: 14px; font-weight: 700; text-decoration: none; color: '+L+'">検査キットを見る</a></div></div>';
}
window.INUBTI_LOCKED=function(){return CSS2+LOCKED();};
window.INUBTI_WIN=function(){return {WIN:WIN,wh:wh};};
/* ---------- 組み立て ---------- */
function go(){
  var R=window.INUBTI_RESULT;if(!R||!window.TC)return;
  var c=R.code,d=TC[c];
  var demo=window.ADV_DEMO||null;
  var S={};try{S=JSON.parse(sessionStorage.getItem('inubti')||'{}');}catch(e){}
  var g=null;try{g=INUBTI.get();}catch(e){}
  var id=g&&g.id;
  var fresh=!demo&&S.vals&&S.main===c;
  var owner=demo||fresh||!!(g&&g.dna&&g.dna.type===c);
  var v=demo?demo.vals:(fresh?S.vals:null);
  var savedV=rd(KV),savedW=rd(KW);
  if(!v&&owner&&id&&savedV[id])v=savedV[id];
  var w=v?compute(c,v):(owner&&id&&savedW[id]&&savedW[id].type===c?savedW[id]:null);
  if(fresh&&id&&w){savedW[id]=Object.assign({type:c},w);wr(KW,savedW);}
  try{if(fresh&&w&&window.INUBTI_LOG&&INUBTI_LOG.dnaTake()){var _br=(g&&g.breed)||{};INUBTI_LOG.done('dna',{dog:(g&&g.aid)||(window.INUBTI&&INUBTI.aid())||'',type:c,sub:R.sub||'',title:w.title||'',titles_other:(w.others||[]).join('・'),vals:v,breed:_br.b1||'',breed2:_br.b2||'',mix:!!_br.mix});}}catch(e){}
  var full=!!v;

  /* 冒険の書 */
  var sec=document.createElement('section');
  sec.id='adv';
  sec.setAttribute('style','background: #1B2550; border-top: 3px solid '+L+'; padding: 26px 20px 24px; display: flex; flex-direction: column; gap: 14px');
  var name=demo?demo.name:(g&&g.name);
  var top=CSS+'<div style="display: flex; flex-direction: column; align-items: center; gap: 8px"><span style="font-size: 13px; font-weight: 700; color: '+L+'; background: #FFD23F; border: 2px solid #FFF7E3; border-radius: 999px; padding: 3px 14px">DNAの鑑定だけでわかること</span>'
    +'<h2 id="advtitle" style="margin: 0; font-family: \'Mochiy Pop One\', sans-serif; font-weight: 400; font-size: 21px; color: #FFF7E3; text-align: center">'+esc(name||'うちの子')+'だけの冒険の書</h2></div>';
  var save='';
  if(fresh||demo||(owner&&id&&savedV[id])){
    var on=!!(id&&savedV[id]);
    save='<label style="display: flex; align-items: flex-start; gap: 12px; background: #121A3D; border: 3px solid #FFD23F; border-radius: 14px; box-shadow: 0 0 0 3px '+L+'; padding: 12px 14px; color: #FFF7E3; cursor: pointer">'
      +'<input id="advsave" type="checkbox"'+(on?' checked':'')+(demo?' disabled':'')+' style="flex: none; width: 22px; height: 22px; margin: 1px 0 0; accent-color: #FFD23F">'
      +'<span style="display: flex; flex-direction: column; gap: 3px"><span style="font-size: 14px; font-weight: 700">この冒険の書を、この端末に保存する</span>'
      +'<span style="font-size: 12px; font-weight: 500; color: #C9D3FF; line-height: 1.6">保存すると、あとでまた見返せます。検査結果は外部には送りません。</span>'
      +'<span id="advsavemsg" role="status" aria-live="polite" style="display: none; font-size: 13px; font-weight: 700; color: #FFD23F"></span></span></label>';
  }
  if(w){sec.innerHTML=top+bookHTML(c,d,v||{},w,full,name)+'<div style="background: #121A3D; border: 3px dashed #FFD23F; border-radius: 14px; padding: 12px 14px; color: #FFF7E3; display: flex; gap: 10px; align-items: center"><span style="display: flex; flex-direction: column; gap: 3px"><span style="font-size: 14px; font-weight: 700; color: #FFD23F">つづきのページは準備中</span><span style="font-size: 12px; font-weight: 500; line-height: 1.7; color: #C9D3FF">冒険の書には、ごはんやお散歩のアドバイスなど、これから新しいページを順番に増やしていく予定です。</span></span></div>'+save;}
  else if(owner){sec.innerHTML=top+'<div style="'+WIN+'; align-items: center; text-align: center"><p style="margin: 0; font-size: 14px; font-weight: 700; line-height: 1.7">冒険の書を見るには、検査結果をもう一度入力してください。</p>'
    +'<a href="dna.html'+(id?'?dog='+encodeURIComponent(id):'')+'" style="min-height: 44px; display: flex; align-items: center; padding: 0 18px; background: #FFD23F; border: 3px solid '+L+'; border-radius: 12px; box-shadow: 0 3px 0 '+L+'; font-size: 14px; font-weight: 700; text-decoration: none; color: '+L+'">検査結果を入力する</a></div>';}
  else{sec.innerHTML=CSS2+'<div style="display: flex; flex-direction: column; align-items: center; gap: 8px"><span style="font-size: 12px; font-weight: 700; color: '+L+'; background: #FFD23F; border: 2px solid #FFF7E3; border-radius: 999px; padding: 3px 14px">DNAの鑑定だけでわかること</span><h2 style="margin: 0; font-family: \'Mochiy Pop One\', sans-serif; font-weight: 400; font-size: 21px; color: #FFF7E3; text-align: center">うちの子だけの冒険の書</h2></div>'
    +LOCKED();}
  var nb=document.getElementById('namebox');
  nb.parentNode.insertBefore(sec,nb.nextSibling);
  try{var nx=sec.nextElementSibling;if(nx){sec.style.background=getComputedStyle(nx).backgroundColor;nx.style.borderTop='none';nx.style.paddingTop='0';}}catch(e){}
  var cb=document.getElementById('advsave');
  if(cb&&!demo)cb.onchange=function(){
    if(!id)return;var o=rd(KV);
    if(cb.checked&&v)o[id]=v;else delete o[id];
    wr(KV,o);
    var m=document.getElementById('advsavemsg');
    if(m){m.textContent=cb.checked?'✓ 保存しました':'保存を取り消しました';m.style.color=cb.checked?'#FFD23F':'#C9D3FF';m.style.display='block';}
  };
  /* 名前と連動 */
  if(!demo&&window.MutationObserver){
    new MutationObserver(function(){var gg=null;try{gg=INUBTI.get();}catch(e){}
      document.getElementById('advtitle').textContent=((gg&&gg.name)||'うちの子')+'だけの冒険の書';
      document.querySelectorAll('#adv .advname').forEach(function(e){e.textContent=(gg&&gg.name)||'うちの子';});
    }).observe(nb,{childList:true});
  }

  /* 共通の内容をたたむ・おすすめの遊びを外す・ふだんの顔との比較 */
  var tc=document.getElementById('tc');
  Array.prototype.slice.call(tc.children).forEach(function(el){
    if(el.textContent.indexOf('おすすめの遊び')>=0)el.remove();
    else if(el.tagName==='A'&&/^\/?result(\.html)?([?#]|$)/.test(el.getAttribute('href')||''))el.remove();
  });
  var hint=null;
  var rest=Array.prototype.slice.call(tc.children).filter(function(el){if(el.textContent.indexOf('暮らしのヒント')>=0){hint=el;return false;}return true;});
  var PD='green';
  var det=document.createElement('details');
  det.className='role';
  if(PD==='green'){
    var bgc=((d.html.match(/background: ?(#[0-9A-Fa-f]{6})/)||[])[1])||'#DDF4E6';
    var acc=d.color||'#43B97F';
    det.setAttribute('style','background: '+bgc+'; border: 3px solid '+L+'; border-radius: 16px; box-shadow: 0 4px 0 '+L+'; overflow: hidden; color: '+L);
    det.innerHTML='<summary style="display: flex; align-items: center; gap: 12px; min-height: 64px; padding: 10px 14px"><img src="'+d.img+'" alt="" style="flex: none; width: 54px; height: 54px; object-fit: contain"><span style="flex: 1; display: flex; flex-direction: column; gap: 2px"><span data-nobr="1" style="font-family: \'Mochiy Pop One\', sans-serif; font-size: 16px">'+d.name+'って<wbr>どんな役？</span><span style="font-size: 12px; font-weight: 500; opacity: .8">こんな子・得意なこと・仲間など</span></span><span class="chev" aria-hidden="true" style="flex: none; width: 34px; height: 34px; border-radius: 50%; background: '+acc+'; border: 3px solid '+L+'; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 12px; transition: transform .2s">▼</span></summary>';
  }
  var inner=document.createElement('div');
  if(PD==='green'){inner.setAttribute('style','display: flex; flex-direction: column; border-top: 3px solid '+L+'; background: '+bgc+'; color: '+L);}
  rest.forEach(function(el){
    if(el.textContent.indexOf('近いもう1つの役')>=0&&el.textContent.indexOf('こんな子')<0){
      var wr=document.createElement('div');
      wr.setAttribute('style','padding: 20px 16px 22px; border-top: 3px solid '+L);
      wr.appendChild(el);inner.appendChild(wr);
    }else inner.appendChild(el);
  });
  det.appendChild(inner);

  var gap='';
  var fr=demo?demo.free:(owner&&g&&g.free&&g.free.type);
  if(fr&&TC[fr]){
    var f=TC[fr],same=fr===c;
    gap='<div style="'+WIN+'">'+wh('ふだんの顔と、生まれ持った素質')
     +'<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; color: '+L+'">'
     +'<div style="background: #FFF7E3; border: 3px solid '+L+'; border-radius: 12px; padding: 10px 8px; display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center"><div style="font-size: 12px; font-weight: 700">ふだんの顔</div><img src="'+f.img+'" alt="" style="height: 72px"><div style="font-size: 13px; font-weight: 900; line-height: 1.4">'+f.pre+'<br>'+f.name+'</div><div style="font-size: 11px; font-weight: 500; opacity: .7">無料の鑑定</div></div>'
     +'<div style="background: #FFF2C2; border: 3px solid '+L+'; border-radius: 12px; padding: 10px 8px; display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center"><div style="font-size: 12px; font-weight: 700">生まれ持った素質</div><img src="'+d.img+'" alt="" style="height: 72px"><div style="font-size: 13px; font-weight: 900; line-height: 1.4">'+d.pre+'<br>'+d.name+'</div><div style="font-size: 11px; font-weight: 500; opacity: .7">DNAの鑑定</div></div></div>'
     +'<p style="margin: 0; font-size: 14px; font-weight: 500; line-height: 1.8">'+(same?'表も裏も'+d.name+'。生まれ持った素質のまま、のびのび育っている子です。':'ふだんは'+f.name+'の顔を見せていても、生まれ持った素質は'+d.name+'。家族との暮らしの中で、新しい一面が育っているのかもしれません。')+'</p></div>';
  }else{
    gap='<div style="'+WIN+'">'+wh('ふだんの顔は？')
     +'<p style="margin: 0; font-size: 13px; font-weight: 700; line-height: 1.7">ふだんどんな役に見えているか、無料の鑑定で比べてみよう。</p>'
     +'<a href="free.html'+(id?'?dog='+encodeURIComponent(id):'')+'" style="align-self: flex-start; min-height: 44px; display: flex; align-items: center; padding: 0 18px; background: #FFD23F; border: 3px solid '+L+'; border-radius: 12px; box-shadow: 0 3px 0 '+L+'; font-size: 14px; font-weight: 900; text-decoration: none; color: '+L+'">無料の鑑定で比べる</a></div>';
  }
  if(owner)tc.insertAdjacentHTML('afterbegin',gap);
  tc.appendChild(det);
  if(hint){
    hint.setAttribute('style',WIN);
    var hh=hint.querySelector('h2');if(hh){var row=hh.parentNode;row.outerHTML=wh('暮らしのヒント');}
    Array.prototype.forEach.call(hint.querySelectorAll('p'),function(p){p.style.color='#FFF7E3';});
    var wkb=document.getElementById('advwk');
    if(wkb)wkb.after(hint);else tc.appendChild(hint);
  }

  /* 下のボタン */
  var host=tc.parentNode;
  Array.prototype.forEach.call(host.querySelectorAll('a'),function(a){if(a.textContent.indexOf('ふだんの鑑定と比べてみる')>=0)a.remove();});
  host.insertAdjacentHTML('beforeend','<a href="https://member.geneusdna.com/" target="_blank" rel="noopener" style="box-sizing: border-box; min-height: 54px; display: flex; align-items: center; justify-content: center; background: #FFF7E3; border: 3px solid '+L+'; border-radius: 16px; box-shadow: 0 4px 0 '+L+'; font-size: 14px; font-weight: 900; text-decoration: none; color: '+L+'">健康のくわしい結果はGENEUSのレポートで ›</a>');
}
window.ADV_GO=go;
})();
