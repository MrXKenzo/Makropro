// ===== PROGRAM DOĞRULAMA =====
function progDogrula(){
  var v=getV();
  if(!v||v.v11<=0||v.v7<=0){
    document.getElementById('hatalist').innerHTML='<div class="card"><div class="err">❌ Takım çapı (#11) ve paso (#7) sıfır olamaz!</div></div>';
    return;
  }
  var el = document.getElementById('progout');
  var panel = document.getElementById('dogrulamaPanel');
  if(!el || !panel) return;
  var prog = el.textContent;
  if(!prog || prog.trim() === 'Önce program oluşturun...'){
    panel.style.display = 'none'; return;
  }

  var hatalar = [];
  var uyarilar = [];
  var iyi = [];
  var lines = prog.split('\n');

  // Sistem değişkenleri kontrolü
  var yasak = ['#34','#50','#33'];
  yasak.forEach(function(v){
    lines.forEach(function(l, i){
      if(l.indexOf(v) >= 0 && !l.trim().startsWith('('))
        hatalar.push('Satır '+(i+1)+': Sistem değişkeni '+v+' kullanılmış!');
    });
  });

  // Parantez dengesi
  lines.forEach(function(l, i){
    if(l.trim().startsWith('(')) return;
    var ac = (l.match(/\[/g)||[]).length;
    var ka = (l.match(/\]/g)||[]).length;
    if(ac !== ka) hatalar.push('Satır '+(i+1)+': [ ] dengesi bozuk: '+l.trim().substring(0,40));
  });

  // G80 kontrolü - G83/G84/G85/G86 varsa G80 olmalı
  var donguler = ['G83','G84','G74','G85','G86','G82','G76','G87'];
  donguler.forEach(function(g){
    if(prog.includes(g) && !prog.includes('G80'))
      hatalar.push(g+' döngüsü var ama G80 bulunamadı!');
  });

  // IF GOTO eşleşmesi - her GOTO için N etiketi var mı
  var gotoler = (prog.match(/GOTO\s+(\d+)/g)||[]).map(function(m){return m.replace('GOTO','').trim();});
  var nler = (prog.match(/\bN(\d+)\b/g)||[]).map(function(m){return m.replace('N','').trim();});
  gotoler.forEach(function(g){
    if(nler.indexOf(g) < 0)
      hatalar.push('GOTO '+g+' için N'+g+' etiketi bulunamadı!');
  });
  // N etiketi sayısı ile GOTO sayısı uyumsuz mu
  var gotoCnt={};
  gotoler.forEach(function(g){gotoCnt[g]=(gotoCnt[g]||0)+1;});
  Object.keys(gotoCnt).forEach(function(g){
    if(gotoCnt[g]>1) uyarilar.push('N'+g+' etiketine '+gotoCnt[g]+' farklı GOTO var - kontrol et!');
  });

  // Takım çapı kontrolü: 63.5-65mm arası olmalı
  var tkCap=v.v11;
  if(tkCap>0&&(tkCap<63.5||tkCap>65))
    hatalar.push('Takım çapı 63.5mm ile 65mm arasında olmalı! ('+tkCap+'mm girilmiş)');
  // Paso kontrolü
  if(v.v7<=0) hatalar.push('#7 Paso 0 olamaz!');
  else if(v.v7>2) hatalar.push('#7 Paso maksimum 2mm olabilir! ('+v.v7+'mm girilmiş)');

  // Takım çapı kontrolü - delik çapından büyük olamaz
  if(v&&G.length>0){
    G.forEach(function(g){
      if(g.b0c>0&&v.v11>0&&g.b0c<=v.v11&&O.some(function(o){return o.tip==='tarama';}))
        hatalar.push(g.ad+' B0 çapı ('+g.b0c+'mm) takım çapından ('+v.v11+'mm) küçük veya eşit - takım sığmaz!');
      if(g.b180c>0&&v.v11>0&&g.b180c<=v.v11&&O.some(function(o){return o.tip==='tarama';}))
        hatalar.push(g.ad+' B180 çapı ('+g.b180c+'mm) takım çapından ('+v.v11+'mm) küçük veya eşit - takım sığmaz!');
      var b0off=(g.b0c-v.v11)/2;
      var b180off=(g.b180c-v.v11)/2;
      if(g.b0c>0&&v.v11>0&&b0off<2&&b0off>0&&O.some(function(o){return (o.tip==='tarama'||o.tip==='final')&&o.tr==='b0';}))
        uyarilar.push(g.ad+' B0 offset çok küçük: '+b0off.toFixed(2)+'mm (delik:'+g.b0c+'mm, takım:'+v.v11+'mm)');
      if(g.b180c>0&&v.v11>0&&b180off<2&&b180off>0&&O.some(function(o){return (o.tip==='tarama'||o.tip==='final')&&o.tr==='b180';}))
        uyarilar.push(g.ad+' B180 offset çok küçük: '+b180off.toFixed(2)+'mm (delik:'+g.b180c+'mm, takım:'+v.v11+'mm)');

    });
  }

  // Paso sıfır kontrolü
  if(v&&v.v7<=0) hatalar.push('#7 PASO değeri 0 olamaz - sonsuz döngü oluşur!');
  if(v&&v.v7>2) hatalar.push('#7 PASO maksimum 2mm olabilir! (Girilen: '+v.v7+'mm)');

  // B180 operasyonu var ama #103 tanımlı mı
  var hasB180=O.some(function(o){return o.tr==='b180' && o.tip!=='matkap' && o.tip!=='dis' && o.tip!=='diskalemi' && o.tip!=='rayba';});
  if(hasB180 && !prog.includes('#103 ='))
    hatalar.push('B180 operasyonu var ama #103 (B180 X bazı) hesaplanmamış! Delik grubu gerekli.');

  // #116 güvenli düzlem tanımlı mı
  if(!prog.includes('#116 ='))
    uyarilar.push('#116 güvenli düzlem tanımlanmamış - Z hareketi hatalı olabilir.');

  // M5 var mı
  if(!prog.includes('M5'))
    uyarilar.push('M5 (mil durdurma) bulunamadı!');

  // G54 var mı
  if(prog.includes('G54')) iyi.push('G54 koordinat sistemi aktif');

  // M30 var mı
  if(prog.includes('M30')) iyi.push('M30 mevcut');
  else hatalar.push('M30 bulunamadı!');

  // G5.1 AI kontur aktif mi
  if(prog.includes('G5.1 Q1')) iyi.push('G5.1 AI kontur aktif');

  // M9 soğutma kapanıyor mu
  if(prog.includes('M8') && prog.includes('M9')) iyi.push('Soğutma kapatma (M9) mevcut');
  else if(prog.includes('M8') && !prog.includes('M9')) uyarilar.push('M8 var ama M9 soğutma kapatma yok!');

  // Takım değişimi sayısı
  var tkDeg=(prog.match(/M6 T/g)||[]).length;
  if(tkDeg>0) iyi.push(tkDeg+' takım değişimi');

  // Program % ile başlayıp bitiyor mu
  var trimmed=prog.trim();
  if(!trimmed.startsWith('%')) hatalar.push('Program % ile başlamıyor!');
  if(!trimmed.endsWith('%')) hatalar.push('Program % ile bitmiyor!');
  if(prog.includes('M30')) iyi.push('M30 mevcut');
  if(prog.includes('G54')) iyi.push('G54 koordinat sistemi aktif');
  if(prog.includes('G5.1')) iyi.push('G5.1 AI kontur aktif');
  if(prog.includes('M9')) iyi.push('Soğutma kapatma (M9) mevcut');

  // Panel oluştur
  var html2 = '';
  if(hatalar.length === 0 && uyarilar.length === 0){
    html2 += '<div style="background:#05966920;border:1px solid #059669;border-radius:8px;padding:10px;margin-bottom:6px">';
    html2 += '<div style="color:#059669;font-weight:700;margin-bottom:6px">✅ Program doğrulandı - hata yok</div>';
    iyi.forEach(function(i){ html2 += '<div style="font-size:0.78em;color:#059669">• '+i+'</div>'; });
    html2 += '</div>';
  } else {
    if(hatalar.length > 0){
      html2 += '<div style="background:#dc262620;border:1px solid #dc2626;border-radius:8px;padding:10px;margin-bottom:6px">';
      html2 += '<div style="color:#dc2626;font-weight:700;margin-bottom:6px">❌ '+hatalar.length+' HATA bulundu</div>';
      hatalar.forEach(function(h){ html2 += '<div style="font-size:0.78em;color:#dc2626;margin-bottom:3px">• '+h+'</div>'; });
      html2 += '</div>';
    }
    if(uyarilar.length > 0){
      html2 += '<div style="background:#f59e0b20;border:1px solid #f59e0b;border-radius:8px;padding:10px;margin-bottom:6px">';
      html2 += '<div style="color:#f59e0b;font-weight:700;margin-bottom:6px">⚠️ '+uyarilar.length+' uyarı</div>';
      uyarilar.forEach(function(u){ html2 += '<div style="font-size:0.78em;color:#f59e0b;margin-bottom:3px">• '+u+'</div>'; });
      html2 += '</div>';
    }
  }
  panel.innerHTML = html2;
  panel.style.display = 'block';
}


// Şablon düzenleme
function sablonDuzenle(k){
  var ss=getSabitS();
  var usr=sablonlariYukle();
  var tmpl=ss[k]||usr[k];
  if(!tmpl) return;
  sablonYonetimAc();
  document.getElementById('yeniSablonAd').value=tmpl.ad;
  document.getElementById('yeniSablonIkon').value=tmpl.ikon||'📋';
  if(tmpl.ops&&tmpl.ops.length){
    tmpl.ops.forEach(function(op){
      yeniSablonOpEkle();
      var n=yeniOpN;
      document.getElementById('yt'+n).value=op.tip||'tarama';
      document.getElementById('yr'+n).value=op.tr||'b0';
      document.getElementById('yn'+n).value=op.tNo||1;
      var devEl3=document.getElementById('ydev'+n);
      var ilrEl3=document.getElementById('yilr'+n);
      if(devEl3) devEl3.value=op.dev||1000;
      if(ilrEl3) ilrEl3.value=op.ilr||100;
    });
  }
  // Güncelle butonu - data attribute ile sakla
  var saveBtn=document.querySelector('[onclick="yeniSablonKaydet()"]');
  if(saveBtn){
    saveBtn.setAttribute('onclick','yeniSablonGuncelle("'+k+'",'+(ss[k]?'true':'false')+')');
    saveBtn.textContent='💾 Güncelle';
    saveBtn.dataset.editKey=k;
    saveBtn.dataset.isBuiltin=ss[k]?'1':'0';
  }
  // Modal kapanınca butonu sıfırla
  window._sablonDuzenleKey=k;
  window._sablonDuzenleBuiltin=!!ss[k];
}

function yeniSablonGuncelle(k,isBuiltin){
  var ad=document.getElementById('yeniSablonAd').value.trim();
  var ikon=document.getElementById('yeniSablonIkon').value.trim()||'📋';
  if(!ad){toast('Şablon adı girin','war');return;}
  var ops=[];
  document.querySelectorAll('[id^="yso"]').forEach(function(d){
    var n=d.id.replace('yso','');
    var tipEl=document.getElementById('yt'+n);
    var trEl=document.getElementById('yr'+n);
    var tnoEl=document.getElementById('yn'+n);
    if(!tipEl) return;
    var tip=tipEl.value,tr=trEl.value,tno=parseInt(tnoEl.value)||1;
    var devEl=document.getElementById('ydev'+n);
    var ilrEl=document.getElementById('yilr'+n);
    var dev=devEl?parseInt(devEl.value)||1000:1000;
    var ilr=ilrEl?parseInt(ilrEl.value)||100:100;
    ops.push({tip:tip,tr:tr,tNo:tno,ad:tr.toUpperCase()+' '+tip+' T'+tno,dev:dev,ilr:ilr});
  });
  if(!ops.length){toast('En az 1 operasyon ekleyin','war');return;}
  if(isBuiltin){
    var edits=JSON.parse(localStorage.getItem(SABLON_EDIT_LS)||'{}');
    var orig=SABIT_S_DEFAULT[k];
    edits[k]={ad:ad,ikon:ikon,aciklama:orig?orig.aciklama:'',ops:ops};
    localStorage.setItem(SABLON_EDIT_LS,JSON.stringify(edits));
    SABIT_S=getSabitS();
  }else{
    var usr=sablonlariYukle();
    usr[k]={ad:ad,ikon:ikon,ops:ops};
    localStorage.setItem(SABLON_LS,JSON.stringify(usr));
  }
  toast('Güncellendi: '+ad,'ok');
  sablonModalKapat();
  sablonListesiRender();
  sablonYonetimRender();
}

function sablonSifirla(k){
  if(!confirm('"'+(SABIT_S_DEFAULT[k]?SABIT_S_DEFAULT[k].ad:k)+'" sıfırlansın mı?')) return;
  var edits=JSON.parse(localStorage.getItem(SABLON_EDIT_LS)||'{}');
  delete edits[k];
  localStorage.setItem(SABLON_EDIT_LS,JSON.stringify(edits));
  SABIT_S=getSabitS();
  toast('Sıfırlandı','ok');
  sablonYonetimRender();sablonListesiRender();
}


function parseSTP(txt){
  var daireler=[];
  var ents={};
  
  // Entity map - çok satırlı kayıtları da yakala
  var clean=txt.replace(/\r/g,'');
  var m2;
  var re2=/#(\d+)\s*=([^;]+);/g;
  while((m2=re2.exec(clean))!==null){
    ents[m2[1]]=m2[2].trim();
  }
  
  // Cartesian point haritası
  var pts={};
  Object.keys(ents).forEach(function(id){
    var v=ents[id];
    var m=v.match(/CARTESIAN_POINT\s*\('[^']*'\s*,\s*\(([\d.\-E+]+)\s*,\s*([\d.\-E+]+)\s*,\s*([\d.\-E+]+)/i);
    if(m) pts[id]={x:parseFloat(m[1]),y:parseFloat(m[2]),z:parseFloat(m[3])};
  });
  
  // CIRCLE bul
  var seen={};
  Object.keys(ents).forEach(function(id){
    var v=ents[id];
    var cm=v.match(/^CIRCLE\s*\('[^']*'\s*,\s*#(\d+)\s*,\s*([\d.E+\-]+)/i);
    if(!cm) return;
    var r=parseFloat(cm[2]), cap=parseFloat((r*2).toFixed(3));
    if(cap<5||cap>500) return;
    
    var axId=cm[1];
    var axVal=ents[axId]||'';
    var x=0,y=0,z=0;
    
    // AXIS2_PLACEMENT_3D → CARTESIAN_POINT
    var apm=axVal.match(/AXIS2_PLACEMENT_3D\s*\('[^']*'\s*,\s*#(\d+)/i);
    if(apm && pts[apm[1]]){
      x=pts[apm[1]].x; y=pts[apm[1]].y; z=pts[apm[1]].z;
    }
    
    // Aynı çap ve koordinatta tekrar var mı?
    var key=cap.toFixed(1)+'_'+x.toFixed(1)+'_'+y.toFixed(1)+'_'+z.toFixed(1);
    if(seen[key]) return;
    seen[key]=true;
    
    daireler.push({cap:cap,x:parseFloat(x.toFixed(3)),y:parseFloat(y.toFixed(3)),z:parseFloat(z.toFixed(3)),layer:'STEP'});
  });
  
  if(!daireler.length){toast('STEP: daire bulunamadı','err');return;}
  
  daireler=daireler.map(function(d){
    d.diag=parseFloat(Math.sqrt(d.x*d.x+d.y*d.y).toFixed(3));
    d.yF=parseFloat(Math.abs(d.y).toFixed(3));
    return d;
  });
  
  dxfDaireler=daireler;
  dxfSecili=new Set();
  dxfFiltrele();
  toast('STEP: '+daireler.length+' daire okundu');
}

