/* プライバシーポリシー：この端末の記録をすべて消す */
(function(){
function go(){
  var box=document.getElementById('wipe');
  if(!box)return;
  var dogs=null;try{dogs=INUBTI.dogs();}catch(e){}
  if(!dogs||!dogs.length)return;
  box.style.display='flex';
  var p=document.createElement('p');
  p.setAttribute('style','margin:0;font-size:14px;font-weight:500;line-height:1.85');
  p.textContent='この端末には、鑑定の結果が保存されています。下のボタンでいつでも消せます。';
  var b=document.createElement('button');
  b.type='button';
  b.setAttribute('style','align-self:flex-start;min-height:46px;padding:0 18px;background:#FFFFFF;border:3px solid #3A2414;border-radius:14px;box-shadow:0 3px 0 #3A2414;font-family:inherit;font-size:14px;font-weight:900;color:#3A2414;cursor:pointer');
  b.textContent='この端末の記録をすべて消す';
  b.onclick=function(){
    INUBTI_ASK('この端末に保存されている鑑定の結果とお名前を、すべて消します。元には戻せません。','すべて消す',function(){
      try{INUBTI.clear();}catch(e){}
      box.innerHTML='';
      var d=document.createElement('p');
      d.setAttribute('style','margin:0;font-size:14px;font-weight:700;line-height:1.85');
      d.textContent='消しました。';
      box.appendChild(d);
    });
  };
  box.appendChild(p);box.appendChild(b);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
