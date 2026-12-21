// ===== KAYDET / YÜKLE =====
function otoKaydet(){
  try{var v=getV();localStorage.setItem('cncV9',JSON.stringify({O:O,TK:TK,G:G,v:v,m:{mAd:rs('mAd'),mNo:rn('mNo'),mZ:rn('mZ'),mX:rn('mX'),mNot:rs('mNot')}}));}catch(e){}
}
function otoYukle(){
  try{
    var d=JSON.parse(localStorage.getItem('cncV9')||localStorage.getItem('cncV7')||'null');if(!d)return;
    if(d.O)O=d.O;if(d.TK)TK=d.TK;if(d.G){G=d.G;G.forEach(function(g){g.id=parseInt(g.id)||g.id;});gId=Math.max.apply(null,G.map(function(g){return parseInt(g.id)||0;}))+1;}
    if(d.v)Object.entries(d.v).forEach(function(kv){var el=document.getElementById(kv[0]);if(el&&el.tagName==='INPUT'){if(el.type==='checkbox')el.checked=!!kv[1];else el.value=kv[1];}});
    // Checkbox ayarları (kalıcı Y, hesap sadece başta)
    if(d.v){var yk=document.getElementById('yKalici');if(yk)yk.checked=!!d.v.yKalici;var hsb=document.getElementById('hesapSadeceBasta');if(hsb)hsb.checked=!!d.v.hesapSadeceBasta;}
    if(d.m){['mAd','mNot'].forEach(function(k){var el=document.getElementById(k);if(el)el.value=d.m[k]||'';});if(d.m.mNo)document.getElementById('mNo').value=d.m.mNo;if(d.m.mZ)document.getElementById('mZ').value=d.m.mZ;if(d.m.mX)document.getElementById('mX').value=d.m.mX;}
    oId=Math.max.apply(null,O.map(function(o){return o.id;}).concat([0]))+1;
    tId=Math.max.apply(null,TK.map(function(t){return t.id;}).concat([0]))+1;
    gId=Math.max.apply(null,G.map(function(g){return g.id;}).concat([0]))+1;
  }catch(e){}
}
setInterval(otoKaydet,10000);

// Makina
function makinaKaydet(){var p=JSON.parse(localStorage.getItem('cncMak')||'[]');var ad=rs('mAd');var obj={ad:ad,mZ:rn('mZ'),mX:rn('mX')};var i=p.findIndex(function(x){return x.ad===ad;});if(i>=0)p[i]=obj;else p.push(obj);localStorage.setItem('cncMak',JSON.stringify(p));toast('✅ "'+ad+'" kaydedildi!');}
function renderML(){var p=JSON.parse(localStorage.getItem('cncMak')||'[]');var el=document.getElementById('mlist');if(!p.length){el.innerHTML='<div class="info">Kayıtlı makina yok.</div>';return;}el.innerHTML=p.map(function(x,i){return '<div class="hi" onclick="mkY('+i+')"><div class="ht">🏭 '+x.ad+'</div><div class="hd">Z:'+x.mZ+' X:'+x.mX+'</div></div>';}).join('');}
function mkY(i){var p=JSON.parse(localStorage.getItem('cncMak')||'[]')[i];document.getElementById('mAd').value=p.ad;document.getElementById('mZ').value=p.mZ;document.getElementById('mX').value=p.mX;hideM('mm');toast('✅ "'+p.ad+'" yüklendi!');}

// Profil
function profilKaydet(){
  var ad=document.getElementById('pad').value.trim();if(!ad){toast('Ad girin!','err');return;}
  var p=JSON.parse(localStorage.getItem('cncPV8')||'[]');
  var obj={ad:ad,tarih:new Date().toLocaleString('tr-TR'),O:JSON.parse(JSON.stringify(O)),TK:JSON.parse(JSON.stringify(TK)),G:JSON.parse(JSON.stringify(G)),v:getV(),m:{mAd:rs('mAd'),mNo:rn('mNo'),mZ:rn('mZ'),mX:rn('mX'),mNot:rs('mNot')}};
  var i=p.findIndex(function(x){return x.ad===ad;});if(i>=0)p[i]=obj;else p.unshift(obj);
  localStorage.setItem('cncPV8',JSON.stringify(p));renderPL();toast('✅ "'+ad+'" kaydedildi!');
}
function renderPL(){
  var p=JSON.parse(localStorage.getItem('cncPV8')||'[]');
  var el=document.getElementById('plist');
  if(!p.length){el.innerHTML='<div class="info">Kayıtlı profil yok.</div>';return;}
  el.innerHTML=p.map(function(x,i){
    return '<div class="hi" style="display:flex;justify-content:space-between;align-items:center">'+
      '<div onclick="pY('+i+')" style="flex:1;cursor:pointer"><div class="ht">📂 '+x.ad+'</div><div class="hd">🕐 '+x.tarih+'</div></div>'+
      '<button class="btn d sm ic" onclick="pSil('+i+')">✕</button></div>';
  }).join('');
}
function pSil(i){var p=JSON.parse(localStorage.getItem('cncPV8')||'[]');p.splice(i,1);localStorage.setItem('cncPV8',JSON.stringify(p));renderPL();}
function renderYL(){
  var p=JSON.parse(localStorage.getItem('cncPV8')||'[]');
  var el=document.getElementById('ylist');
  if(!p.length){el.innerHTML='<div class="info">Kayıtlı yok.</div>';return;}
  el.innerHTML=p.map(function(x,i){return '<div class="hi" onclick="pY('+i+')"><div class="ht">📂 '+x.ad+'</div><div class="hd">🕐 '+x.tarih+' | '+((x.O||[]).length)+' op | '+((x.G||[]).length)+' grup</div></div>';}).join('');
}
function pY(i){
  var p=JSON.parse(localStorage.getItem('cncPV8')||'[]')[i];
  if(p.O)O=JSON.parse(JSON.stringify(p.O));if(p.TK)TK=JSON.parse(JSON.stringify(p.TK));if(p.G)G=JSON.parse(JSON.stringify(p.G));
  if(p.v)Object.entries(p.v).forEach(function(kv){var el=document.getElementById(kv[0]);if(el&&el.tagName==='INPUT')el.value=kv[1];});
  if(p.m){['mAd','mNot'].forEach(function(k){var el=document.getElementById(k);if(el)el.value=p.m[k]||'';});if(p.m.mNo)document.getElementById('mNo').value=p.m.mNo;if(p.m.mZ)document.getElementById('mZ').value=p.m.mZ;if(p.m.mX)document.getElementById('mX').value=p.m.mX;}
  oId=Math.max.apply(null,O.map(function(o){return o.id;}).concat([0]))+1;
  hideM('my');hideM('mk');
  toast('✅ "'+p.ad+'" yüklendi!');
  updateStats();
}

// JSON Export/Import
function jsonExport(){
  var v=getV();
  var data={version:'v9',tarih:new Date().toLocaleString('tr-TR'),O:O,TK:TK,G:G,v:v,m:{mAd:rs('mAd'),mNo:rn('mNo'),mZ:rn('mZ'),mX:rn('mX'),mNot:rs('mNot')}};
  var blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  var url=URL.createObjectURL(blob);
  var a=document.createElement('a');a.href=url;
  a.download='CNC_'+(rs('mNot')||rs('mAd')||'program').replace(/\s+/g,'_')+'_v8.json';
  document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);
  toast('✅ JSON indirildi!');
}
function jsonImport(input){
  var file=input.files[0];if(!file)return;
  var rd=new FileReader();
  rd.onload=function(e){
    try{
      var d=JSON.parse(e.target.result);
      if(d.O)O=d.O;if(d.TK)TK=d.TK;if(d.G)G=d.G;
      if(d.v)Object.entries(d.v).forEach(function(kv){var el=document.getElementById(kv[0]);if(el&&el.tagName==='INPUT')el.value=kv[1];});
      if(d.m){['mAd','mNot'].forEach(function(k){var el=document.getElementById(k);if(el)el.value=d.m[k]||'';});if(d.m.mNo)document.getElementById('mNo').value=d.m.mNo;if(d.m.mZ)document.getElementById('mZ').value=d.m.mZ;if(d.m.mX)document.getElementById('mX').value=d.m.mX;}
      oId=Math.max.apply(null,O.map(function(o){return o.id;}).concat([0]))+1;
      toast('✅ JSON yüklendi!');updateStats();
    }catch(err){toast('❌ Geçersiz JSON dosyası','err');}
  };
  rd.readAsText(file);
  input.value='';
}

// Geçmiş
function gecEkle(){if(!sonProg){toast('Önce program oluşturun!','err');return;}var ad=prompt('Program adı:',(rs('mNot')||'Program')+' '+new Date().toLocaleTimeString('tr-TR'));if(!ad)return;GEC.unshift({ad:ad,tarih:new Date().toLocaleString('tr-TR'),prog:sonProg,satirlar:sonProg.split('\n').length});if(GEC.length>20)GEC.pop();localStorage.setItem('cncG8',JSON.stringify(GEC));toast('✅ Geçmişe eklendi!');}
function renderGec(){
  var el=document.getElementById('geclist');if(!el)return;
  if(!GEC.length){el.innerHTML='<div class="info">Henüz geçmiş yok.</div>';return;}
  el.innerHTML=GEC.map(function(p,i){
    return '<div class="item"><div class="ih">'+
      '<div><div class="ht">📄 '+p.ad+'</div><div class="hd">🕐 '+p.tarih+(p.satirlar?' | '+p.satirlar+' satır':'')+'</div></div>'+
      '<div style="display:flex;gap:4px">'+
        '<button class="btn o sm" onclick="gAc('+i+')">👁 Aç</button>'+
        '<button class="btn o sm" onclick="gIn('+i+')">⬇️ TAP</button>'+
        '<button class="btn d sm ic" onclick="gSil('+i+')">✕</button>'+
      '</div></div>'+
      '<div class="pbar-wrap"><div class="pbar" style="width:'+Math.min(100,Math.round((p.satirlar||100)/5))+'%"></div></div>'+
    '</div>';
  }).join('');
}
function gAc(i){sonProg=GEC[i].prog;document.getElementById('progout').textContent=sonProg;goTab(4);}
function gIn(i){var p=GEC[i];var blob=new Blob([p.prog],{type:'text/plain'});var url=URL.createObjectURL(blob);var a=document.createElement('a');a.href=url;a.download=p.ad.replace(/\s+/g,'_')+'.TAP';document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);}
function gecSil(i){GEC.splice(i,1);localStorage.setItem('cncG8',JSON.stringify(GEC));renderGec();}

// Program araçları
var editorAcik=false;
function editorToggle(){
  editorAcik=!editorAcik;
  var view=document.getElementById('progout');
  var edit=document.getElementById('progEditor');
  var btn=document.getElementById('editorToggleBtn');
  if(editorAcik){
    edit.value=sonProg||'';
    view.style.display='none';
    edit.style.display='block';
    btn.textContent='👁 Görüntüle';
    btn.style.color='var(--ac3)';
    toast('Editör açık — düzenleyebilirsiniz');
  } else {
    sonProg=edit.value;
    view.textContent=sonProg;
    view.style.display='block';
    edit.style.display='none';
    btn.textContent='✏️ Düzenle';
    btn.style.color='';
    // İstatistikleri güncelle
    var sat=sonProg.split('\n').length;
    var tkd=(sonProg.match(/M6 T/g)||[]).length;
    document.getElementById('ps-satir').textContent=sat;
    document.getElementById('ps-tk').textContent=tkd;
    toast('Değişiklikler kaydedildi');
  }
}

function tamEkran(){
  if(!sonProg){toast('Önce program oluşturun!','err');return;}
  document.getElementById('tamEkranProg').textContent=sonProg;
  showM('mTamEkran');
}

function kopyala(){
  var prog = sonProg || (document.getElementById('progout')||{}).textContent || '';
  if(!prog || prog.trim()==='Önce program oluşturun...'){toast('❌ Önce program oluşturun!','err');return;}
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(prog).then(function(){
      toast('✅ Panoya kopyalandı!','');
    }).catch(function(){
      kopyalaFallback(prog);
    });
  } else {
    kopyalaFallback(prog);
  }
}
function kopyalaFallback(prog){
  var ta = document.createElement('textarea');
  ta.value = prog;
  ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try{document.execCommand('copy');toast('✅ Panoya kopyalandı!','');}
  catch(e){toast('❌ Kopyalama başarısız','err');}
  document.body.removeChild(ta);
}


// Modal kapatma
document.querySelectorAll('.modal').forEach(function(m){m.addEventListener('click',function(e){if(e.target===m)m.classList.remove('on');});});

// Canvas yeniden boyutlandırma
window.addEventListener('resize',function(){
  var v3cv=document.getElementById('v3dCanvas');
  if(v3cv){v3cv.width=0;}
});

