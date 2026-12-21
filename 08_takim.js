// ===== TAKIM =====
function detToggle(el){
  // Sadece det-header veya det-group'un kendisi tıklanınca toggle et
  // Input, select vs tıklanınca çalışmasın
  var target=event.target||el;
  if(target.tagName==='INPUT'||target.tagName==='SELECT'||
     target.tagName==='BUTTON'||target.tagName==='LABEL'||
     target.closest('input')||target.closest('select')){
    return; // input alanları için toggle etme
  }
  if(el.classList.contains('det-header')) el=el.parentElement;
  el.classList.toggle('open');
}
function autoOpenDetails(){
  window._detState={
    tarama:O.some(function(op){return op.tip==='tarama'||op.tip==='yuzeyTarama';}),
    havsa:O.some(function(op){return op.tip==='havsa';}),
    ek:O.some(function(op){return op.ekD1||op.ekD2||op.ekD3||op.ekD4||op.ekD5||op.ekD6;})
  };
  applyDetState();
}
function applyDetState(){
  var st=window._detState||{};
  document.querySelectorAll('#pg1 .det-group').forEach(function(d){
    if(d.classList.contains('det-tarama')){st.tarama?d.classList.add('open'):d.classList.remove('open');}
    if(d.classList.contains('det-havsa')){st.havsa?d.classList.add('open'):d.classList.remove('open');}
    if(d.classList.contains('det-ekdelik')){st.ek?d.classList.add('open'):d.classList.remove('open');}
  });
}

function renderTK(){
  var el=document.getElementById('tklist');if(!el)return;
  el.innerHTML=TK.map(function(t){
    return '<div class="item" style="display:grid;grid-template-columns:50px 1fr 32px;gap:6px;align-items:center;margin-bottom:6px;min-width:0">'+
      '<div style="position:relative"><div style="font-size:0.62em;color:var(--tx2);text-align:center;margin-bottom:2px">Mag.</div><input type="number" value="'+t.slot+'" style="width:100%;min-width:0;text-align:center;background:var(--bg4);border:1px solid var(--bd);color:var(--ac2);padding:4px;border-radius:6px;outline:none" onchange="tkSet('+t.id+',\'slot\',parseInt(this.value))"></div>'+
      '<input type="text" value="'+t.ad+'" style="min-width:0;text-align:left;background:var(--bg4);border:1px solid var(--bd);color:var(--tx);padding:6px 8px;border-radius:6px;font-size:0.85em;outline:none;width:100%" onchange="tkSet('+t.id+',\'ad\',this.value)">'+
      '<button class="btn d sm ic" onclick="tkSil('+t.id+')">✕</button></div>';
  }).join('');
  updateStats();
}
function tkEkle(){TK.push({id:tId++,slot:TK.length+1,ad:'T'+tId+' - Yeni'});renderTK();}
function tkSil(id){TK=TK.filter(function(t){return t.id!==id;});renderTK();}
function tkSet(id,k,v){var t=TK.find(function(x){return x.id===id;});if(t)t[k]=v;}

