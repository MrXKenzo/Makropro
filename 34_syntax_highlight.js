// ===== SYNTAX HIGHLIGHT =====
function syntaxHL(kod){
  if(!kod)return '';
  return kod.split('\n').map(function(line){
    var e=line.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    if(e.trim().charAt(0)==='(')return '<span class="yorum">'+e+'</span>';
    e=e.replace(/^(N\d+)( )/,'<span class="n-no">$1</span>$2');
    e=e.replace(/\b(G\d+(?:\.\d+)?)\b/g,'<span class="g-kod">$1</span>');
    e=e.replace(/\b(M\d+)\b/g,'<span class="m-kod">$1</span>');
    e=e.replace(/(#\d+)/g,'<span class="degisken">$1</span>');
    return e;
  }).join('\n');
}
function progHL(){
  var el=document.getElementById('progout');
  if(!el||el.innerHTML.includes('<span'))return;
  var raw=el.textContent;
  if(raw&&raw.length>20){el.setAttribute('data-raw',raw);el.innerHTML=syntaxHL(raw);}
}
var _goTabHL=goTab;
goTab=function(n){_goTabHL(n);if(n===4)setTimeout(progHL,50);};
(function(){
  var el=document.getElementById('progout');
  if(!el)return;
  new MutationObserver(function(){
    if(el.textContent&&!el.innerHTML.includes('<span'))setTimeout(progHL,10);
  }).observe(el,{childList:true,subtree:true});
})();

function ekKoordKaydet(opId){
  var ta = document.getElementById('ekKoordTA_'+opId);
  if(!ta) return;
  var op = O.find(function(o){return o.id===parseInt(opId);});
  if(op){
    op.ekKoord = ta.value;
    toast('✅ Koordinatlar kaydedildi','');
  }
}



