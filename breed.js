/* INUBTI: 犬種の入力（任意。役の判定には使わない） */
(function(){
var L='#3A2414';
var BREEDS=['トイ・プードル','チワワ','ミニチュア・ダックスフンド','ポメラニアン','ミニチュア・シュナウザー','マルチーズ','フレンチ・ブルドッグ','ヨークシャー・テリア','ビション・フリーゼ','シー・ズー','柴','ゴールデン・レトリーバー','パグ','ウェルシュ・コーギー・ペンブローク','ボーダー・コリー','ペキニーズ','キャバリア・キング・チャールズ・スパニエル','パピヨン','ラブラドール・レトリーバー','イタリアン・グレーハウンド','ジャック・ラッセル・テリア','ミニチュア・ピンシャー','シベリアン・ハスキー','シェットランド・シープドッグ','ボストン・テリア','アメリカン・コッカー・スパニエル','ビーグル','日本スピッツ','バーニーズ・マウンテン・ドッグ','ブルドッグ','サモエド','カニンヘン・ダックスフンド','プードル（トイ以外のサイズ）','日本犬（秋田・甲斐・北海道など）'];
var MIX='ミックス',OTHER='その他',UNKNOWN='わからない';
var ARROW="url(data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%2714%27%20height=%279%27%3E%3Cpath%20d=%27M1%201l6%206%206-6%27%20fill=%27none%27%20stroke=%27%233A2414%27%20stroke-width=%272.5%27/%3E%3C/svg%3E) no-repeat right 14px center";
var SEL='width: 100%; min-height: 48px; box-sizing: border-box; padding: 0 40px 0 14px; background: #FFF7E3 '+ARROW+'; border: 3px solid '+L+'; border-radius: 12px; font-family: inherit; font-size: 16px; font-weight: 900; color: '+L+'; -webkit-appearance: none; appearance: none';
var TXT='width: 100%; min-height: 44px; box-sizing: border-box; padding: 0 14px; background: #FFFFFF; border: 3px solid '+L+'; border-radius: 12px; font-family: inherit; font-size: 16px; font-weight: 900; color: '+L+'; display: none';
var LAB='font-size: 13px; font-weight: 900';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function opts(first,withMix){
  var h='<option value="">'+esc(first)+'</option>';
  BREEDS.forEach(function(b){h+='<option value="'+esc(b)+'">'+esc(b)+'</option>';});
  if(withMix)h+='<option value="'+MIX+'">'+MIX+'</option>';
  h+='<option value="'+OTHER+'">その他（自由に入力）</option><option value="'+UNKNOWN+'">'+UNKNOWN+'</option>';
  return h;
}
function field(id,first,withMix){
  return '<select id="'+id+'" style="'+SEL+'">'+opts(first,withMix)+'</select>'
    +'<input id="'+id+'x" type="text" maxlength="30" placeholder="犬種を入力" style="'+TXT+'">';
}
function val(root,id){
  var s=root.querySelector('#'+id);if(!s||!s.value)return '';
  if(s.value===OTHER){var t=(root.querySelector('#'+id+'x').value||'').trim().slice(0,30);return t?OTHER+'：'+t:OTHER;}
  return s.value;
}
function wireOther(root,id){
  var s=root.querySelector('#'+id),x=root.querySelector('#'+id+'x');
  s.addEventListener('change',function(){x.style.display=s.value===OTHER?'block':'none';});
}
/* mode: 'dna'（いちばん多い犬種＋2番目）／'free'（犬種。ミックスなら2つまで） */
function build(mode){
  var box=document.createElement('div');
  box.setAttribute('style','display: flex; flex-direction: column; gap: 8px');
  if(mode==='dna'){
    box.innerHTML='<div style="'+LAB+'">いちばん多い犬種</div>'+field('br1','選んでください',false)
      +'<div style="'+LAB+'">2番目に多い犬種 <span style="font-size: 11px; font-weight: 700; opacity: .7">（ミックスの子だけ）</span></div>'+field('br2','なし',false);
    wireOther(box,'br1');wireOther(box,'br2');
  }else{
    box.innerHTML=field('br1','選んでください',true)
      +'<div id="brmix" style="display: none; background: #FFF7E3; border: 2px dashed '+L+'; border-radius: 12px; padding: 10px 12px; flex-direction: column; gap: 8px">'
      +'<div style="'+LAB+'">入っている犬種（わかれば・2つまで）</div>'+field('br2','1つ目を選ぶ',false)+field('br3','2つ目を選ぶ',false)+'</div>';
    wireOther(box,'br1');wireOther(box,'br2');wireOther(box,'br3');
    box.querySelectorAll('select')[1].style.background=box.querySelectorAll('select')[2].style.background='#FFFFFF '+ARROW;
    var s=box.querySelector('#br1'),mx=box.querySelector('#brmix');
    s.addEventListener('change',function(){mx.style.display=s.value===MIX?'flex':'none';});
  }
  box.read=function(){
    /* 戻り値：{breed:主な犬種, breed2:2つ目, mix:true/false} */
    if(mode==='dna'){var a=val(box,'br1'),b=val(box,'br2');return {breed:a,breed2:b,mix:!!b};}
    var m=val(box,'br1');
    if(m===MIX){var p=val(box,'br2'),q=val(box,'br3');return {breed:p||MIX,breed2:q,mix:true};}
    return {breed:m,breed2:'',mix:false};
  };
  return box;
}
window.INUBTI_BREED={build:build,list:BREEDS};
})();
