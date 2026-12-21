/* 「画像を保存してシェアする」を実際に動かす */
(function(){
function el(tag,style,txt){var e=document.createElement(tag);if(style)e.setAttribute('style',style);if(txt!=null)e.textContent=txt;return e;}
function open(cv,fname,blob){
  var url=URL.createObjectURL(blob);
  var ov=el('div','position:fixed;inset:0;z-index:999;background:rgba(26,16,8,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;overflow:auto;-webkit-overflow-scrolling:touch');
  var img=new Image();img.src=url;
  /* 画像の比率(1080:1350=0.8)で幅を決める。縦も64vhに収まるよう 64*0.8=51.2vh で頭打ち */
  img.setAttribute('style','display:block;width:100%;height:auto');
  var box=el('div','flex:none;width:min(100%,420px,51.2vh);border:3px solid #3A2414;border-radius:12px;overflow:hidden;line-height:0');
  box.appendChild(img);
  var note=el('div','color:#FFF7E3;font-size:13px;font-weight:700;text-align:center','画像を長押しすると保存できます');
  var row=el('div','display:flex;gap:10px;flex-wrap:wrap;justify-content:center');
  var BTN='min-height:48px;display:flex;align-items:center;justify-content:center;padding:0 20px;border:3px solid #3A2414;border-radius:14px;box-shadow:0 3px 0 #3A2414;font-family:inherit;font-size:15px;font-weight:900;color:#3A2414;text-decoration:none;cursor:pointer';
  var dl=el('a',BTN+';background:#FFD23F','画像を保存');
  dl.href=url;dl.download=fname;
  row.appendChild(dl);
  if(navigator.canShare){
    var sh=el('button',BTN+';background:#8CCBFF','シェアする');
    sh.type='button';
    sh.onclick=function(){
      var f=new File([blob],fname,{type:'image/png'});
      try{if(navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(function(){});}catch(e){}
    };
    row.appendChild(sh);
  }
  var cl=el('button',BTN+';background:#FFF7E3','閉じる');cl.type='button';
  cl.onclick=function(){ov.remove();URL.revokeObjectURL(url);};
  row.appendChild(cl);
  ov.appendChild(box);ov.appendChild(note);ov.appendChild(row);
  ov.addEventListener('click',function(e){if(e.target===ov){ov.remove();URL.revokeObjectURL(url);}});
  document.body.appendChild(ov);
}
function go(){
  var btns=[].slice.call(document.querySelectorAll('a,button')).filter(function(b){return (b.textContent||'').indexOf('画像を保存してシェアする')>=0;});
  if(!btns.length)return;
  btns.forEach(function(b){
    b.addEventListener('click',function(e){
      e.preventDefault();
      var R=window.INUBTI_RESULT;if(!R)return;
      var name='';try{var W=window.INUBTI_WHOSE?INUBTI_WHOSE():null;if(W)name=W.name||'';else{var g=INUBTI.get();if(g&&g.name)name=g.name;}}catch(err){}
      b.disabled=true;var old=b.textContent;b.textContent='画像をつくっています…';
      INUBTI_SHARE.make({code:R.code,name:name,kind:R.kind}).then(function(cv){
        return new Promise(function(res,rej){cv.toBlob(function(bl){bl?res([cv,bl]):rej(new Error('blob'));},'image/png');});
      }).then(function(a){
        open(a[0],'inubti-'+R.code.toLowerCase()+'.png',a[1]);
      }).catch(function(){alert('画像をつくれませんでした。');})
      .then(function(){b.disabled=false;b.textContent=old;});
    });
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
