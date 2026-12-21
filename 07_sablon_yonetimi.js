// ===== ŞABLON YÖNETİMİ =====
var SABLON_LS='cnc_sablonlar';
var OP_TIPLER=['tarama','kaba','final','rayba','matkap','udrill','dis','diskalemi','havsa','yarimC','yarimU','yuzeyTarama','egimli','helikal','pocket','kontur'];
var SABIT_S_DEFAULT={
  't_f':      {ad:'Tarama → Final',         ikon:'⚡',aciklama:'B0+B180 Tarama → B0+B180 Final',
    ops:[{tip:'tarama',tr:'b0',tNo:1,ad:'B0 Tarama T1'},{tip:'tarama',tr:'b180',tNo:1,ad:'B180 Tarama T1'},
         {tip:'final',tr:'b180',tNo:8,ad:'B180 Final T8'},{tip:'final',tr:'b0',tNo:8,ad:'B0 Final T8'}]},
  't_f_h':    {ad:'Tarama → Final → Havşa', ikon:'🔶',aciklama:'Tarama + Final + Havşa',
    ops:[{tip:'tarama',tr:'b0',tNo:1,ad:'B0 Tarama T1'},{tip:'tarama',tr:'b180',tNo:1,ad:'B180 Tarama T1'},
         {tip:'final',tr:'b180',tNo:8,ad:'B180 Final T8'},{tip:'final',tr:'b0',tNo:8,ad:'B0 Final T8'},
         {tip:'havsa',tr:'b0',tNo:2,ad:'B0 Havşa T2'},{tip:'havsa',tr:'b180',tNo:2,ad:'B180 Havşa T2'}]},
  'k_t_f':    {ad:'Kaba → Tarama → Final',  ikon:'🔥',aciklama:'B180 Kaba + Tarama + Final',
    ops:[{tip:'kaba',tr:'b180',tNo:16,ad:'B180 Kaba T16'},{tip:'tarama',tr:'b0',tNo:1,ad:'B0 Tarama T1'},
         {tip:'tarama',tr:'b180',tNo:1,ad:'B180 Tarama T1'},{tip:'final',tr:'b180',tNo:8,ad:'B180 Final T8'},
         {tip:'final',tr:'b0',tNo:8,ad:'B0 Final T8'}]},
  'dis':      {ad:'Matkap → Diş',           ikon:'🔩',aciklama:'Matkap + G84/G74 Diş',
    ops:[{tip:'matkap',tr:'b0',tNo:5,ad:'B0 Matkap T5'},{tip:'dis',tr:'b0',tNo:3,ad:'B0 Diş T3'},
         {tip:'matkap',tr:'b180',tNo:5,ad:'B180 Matkap T5'},{tip:'dis',tr:'b180',tNo:3,ad:'B180 Diş T3'}]},
  'diskalemi':{ad:'Matkap → Diş Kalemi',    ikon:'🔧',aciklama:'Matkap + Döngülü Diş Kalemi',
    ops:[{tip:'matkap',tr:'b0',tNo:5,ad:'B0 Matkap T5'},{tip:'matkap',tr:'b180',tNo:5,ad:'B180 Matkap T5'},
         {tip:'diskalemi',tr:'b0',tNo:3,ad:'B0 Diş Kalemi T3'},{tip:'diskalemi',tr:'b180',tNo:3,ad:'B180 Diş Kalemi T3'}]},
  'rayba':    {ad:'Matkap → Rayba',          ikon:'⌀',aciklama:'Matkap + Rayba',
    ops:[{tip:'matkap',tr:'b0',tNo:5,ad:'B0 Matkap T5'},{tip:'matkap',tr:'b180',tNo:5,ad:'B180 Matkap T5'},
         {tip:'rayba',tr:'b0',tNo:6,ad:'B0 Rayba T6'},{tip:'rayba',tr:'b180',tNo:6,ad:'B180 Rayba T6'}]},
  'finebore': {ad:'Tarama → Final → Fine Boring',ikon:'◈',aciklama:'Tarama+Final+Fine Boring',
    ops:[{tip:'tarama',tr:'b0',tNo:1,ad:'B0 Tarama T1'},{tip:'tarama',tr:'b180',tNo:1,ad:'B180 Tarama T1'},
         {tip:'final',tr:'b180',tNo:8,ad:'B180 Final T8'},{tip:'final',tr:'b0',tNo:8,ad:'B0 Final T8'},
         {tip:'fineboring',tr:'b0',tNo:9,ad:'B0 Fine Boring T9'},{tip:'fineboring',tr:'b180',tNo:9,ad:'B180 Fine Boring T9'}]},
  'b0_once':  {ad:'B0 Önce',                ikon:'🔵',aciklama:'B0 Tarama/Final → B180 Tarama/Final',
    ops:[{tip:'tarama',tr:'b0',tNo:1,ad:'B0 Tarama T1'},{tip:'final',tr:'b0',tNo:8,ad:'B0 Final T8'},
         {tip:'tarama',tr:'b180',tNo:1,ad:'B180 Tarama T1'},{tip:'final',tr:'b180',tNo:8,ad:'B180 Final T8'}]},
  'b180_once':{ad:'B180 Önce',              ikon:'🟠',aciklama:'B180 Tarama/Final → B0 Tarama/Final',
    ops:[{tip:'tarama',tr:'b180',tNo:1,ad:'B180 Tarama T1'},{tip:'final',tr:'b180',tNo:8,ad:'B180 Final T8'},
         {tip:'tarama',tr:'b0',tNo:1,ad:'B0 Tarama T1'},{tip:'final',tr:'b0',tNo:8,ad:'B0 Final T8'}]},
  'helisel':  {ad:'Helisel Delik B0+B180', ikon:'🌀',aciklama:'Freze ile helisel delik (G2/G3+Z)',
    ops:[{tip:'helikal',tr:'b0',tNo:3,ad:'B0 Helisel Delik T3'},{tip:'helikal',tr:'b180',tNo:3,ad:'B180 Helisel Delik T3'}]},
  'helikal':  {ad:'Matkap → Helikal Diş',   ikon:'↻',aciklama:'Matkap + Helikal Diş',
    ops:[{tip:'matkap',tr:'b0',tNo:5,ad:'B0 Matkap T5'},{tip:'helikalDis',tr:'b0',tNo:4,ad:'B0 Helikal Diş T4'},
         {tip:'matkap',tr:'b180',tNo:5,ad:'B180 Matkap T5'},{tip:'helikalDis',tr:'b180',tNo:4,ad:'B180 Helikal Diş T4'}]},
  'pocket_tek':{ad:'Cep Frezeleme',         ikon:'▭', aciklama:'Dikdörtgen cep / havuz tarama',
    ops:[{tip:'pocket',tr:'b0',tNo:2,dev:800,ilr:400,ad:'Cep Frezeleme T2'}]},
  'grup_bazli':{ad:'Grup Bazlı',            ikon:'🔀',aciklama:'Her grup kendi sırasında işlenir',ops:[]}
};

// localStorage'dan düzenlenmiş şablonları oku, yoksa default kullan
var SABLON_EDIT_LS='cnc_sablon_edits';
function getSabitS(){
  try{
    var edits=JSON.parse(localStorage.getItem(SABLON_EDIT_LS)||'{}');
    var result={};
    Object.keys(SABIT_S_DEFAULT).forEach(function(k){
      result[k]=edits[k]||SABIT_S_DEFAULT[k];
    });
    return result;
  }catch(e){return SABIT_S_DEFAULT;}
}
var SABIT_S=getSabitS();

function sablonlariYukle(){try{return JSON.parse(localStorage.getItem(SABLON_LS)||'{}');}catch(e){return {};}}

function sablonListesiRender(){
  var el=document.getElementById('sablonListesi'); if(!el) return;
  // Her render'da güncel veriyi al
  SABIT_S=getSabitS();
  var h='';
  // Sabit şablonlar
  Object.keys(SABIT_S).forEach(function(k){
    var tmpl=SABIT_S[k];
    // localStorage'dan güncel ad ve açıklama al
    var edits=JSON.parse(localStorage.getItem(SABLON_EDIT_LS)||'{}');
    var gosterAd=edits[k]?edits[k].ad:tmpl.ad;
    var gosterAcik=edits[k]?(edits[k].ops.map(function(o){return o.tr.toUpperCase()+':'+o.tip;}).join(' → ')):tmpl.aciklama;
    var gosterIkon=edits[k]?edits[k].ikon:tmpl.ikon;
    h+='<div class="hi" data-sk="'+k+'" style="display:flex;align-items:center;gap:8px">';
    h+='<span style="font-size:1.2em" data-sk2="'+k+'" onclick="sablon(this.dataset.sk2)">'+gosterIkon+'</span>';
    h+='<div style="flex:1" data-sk3="'+k+'" onclick="sablon(this.dataset.sk3)"><div class="ht">'+gosterAd+'</div><div class="hd">'+gosterAcik+'</div></div>';
    h+='<span data-ek="'+k+'" onclick="event.stopPropagation();sablonDuzenle(this.dataset.ek)" style="color:#2a5070;cursor:pointer;padding:2px 6px;font-size:0.85em" title="Düzenle">✏️</span>';
    h+='</div>';
  });
  // Kullanıcı şablonları
  var usr=sablonlariYukle();
  Object.keys(usr).forEach(function(k){
    var s=usr[k];
    h+='<div class="hi" data-uk="'+k+'" onclick="sablonUygula(this.dataset.uk)" style="display:flex;align-items:center;gap:8px;border-left:2px solid #1a5090">';
    h+='<span style="font-size:1.2em">'+(s.ikon||'📋')+'</span>';
    h+='<div style="flex:1"><div class="ht">'+s.ad+'</div><div class="hd">'+s.ops.map(function(o){return o.ad;}).join(' → ')+'</div></div>';
    h+='<span data-dk="'+k+'" onclick="event.stopPropagation();sablonSil(this.dataset.dk)" style="color:#553333;cursor:pointer;padding:2px 6px">\U0001f5d1\ufe0f</span>';
    h+='</div>';
  });
  el.innerHTML=h;
}

function sablonUygula(k){
  var usr=sablonlariYukle(); if(!usr[k]) return;
  oId=0; gId=0;
  O=usr[k].ops.map(function(op,i){
    oId++;
    var yeni=mkop(oId,op.tip,op.tr,op.tNo||1,op.dev||1000,op.ilr||100,op.ad,op.grupId||-1);
    if(!yeni.gruplar)yeni.gruplar=[];
    if(yeni.gruplar.length===0){gId++;yeni.gruplar=[mkgrup(gId)];}
    return yeni;
  });
  oId=O.length+1;
  renderO();updateStats();toast('Şablon uygulandı: '+usr[k].ad,'ok');
}

function sablonSil(k){
  if(!confirm('Şablon silinsin mi?')) return;
  var usr=sablonlariYukle(); delete usr[k];
  localStorage.setItem(SABLON_LS,JSON.stringify(usr));
  sablonListesiRender(); sablonYonetimRender(); toast('Silindi','ok');
}

function sablonYonetimAc(){
  document.getElementById('sablonModal').style.display='block';
  document.body.style.overflow='hidden';
  document.getElementById('yeniSablonAd').value='';
  document.getElementById('yeniSablonIkon').value='📋';
  document.getElementById('yeniSablonOplar').innerHTML='';
  yeniOpN=0; sablonYonetimRender();
}

function sablonModalKapat(){
  document.getElementById('sablonModal').style.display='none';
  document.body.style.overflow='';
  // Güncelle butonunu Kaydet'e sıfırla
  var saveBtn=document.querySelector('[onclick*="yeniSablonGuncelle"]');
  if(saveBtn){
    saveBtn.setAttribute('onclick','yeniSablonKaydet()');
    saveBtn.textContent='💾 Kaydet';
  }
  window._sablonDuzenleKey=null;
}

function sablonYonetimRender(){
  var el=document.getElementById('sablonYonetimListe'); if(!el) return;
  var h='';
  // Sabit şablonlar - düzenlenebilir
  h+='<div style="font-size:0.62em;color:#2a5070;margin-bottom:4px;letter-spacing:0.5px">SABİT ŞABLONLAR <span style="color:#1a3050">(düzenlenebilir)</span></div>';
  var ss=getSabitS();
  Object.keys(ss).forEach(function(k){
    var s=ss[k];
    h+='<div style="background:#0a1525;border:1px solid #1a3050;border-radius:5px;padding:6px 10px;margin-bottom:4px;display:flex;align-items:center;gap:6px">';
    h+='<span style="font-size:1em">'+(s.ikon||'⚡')+'</span>';
    h+='<div style="flex:1"><div style="font-size:0.7em;color:#4a8090">'+s.ad+'</div>';
    h+='<div style="font-size:0.58em;color:#2a4060">'+( s.ops&&s.ops.length?s.ops.map(function(o){return o.tr.toUpperCase()+':'+o.tip;}).join(' → '):'...' )+'</div></div>';
    h+='<button data-ek="'+k+'" onclick="sablonDuzenle(this.dataset.ek)" style="background:rgba(0,50,100,0.4);border:1px solid #1a4060;color:#4a8090;padding:2px 7px;border-radius:3px;cursor:pointer;font-size:0.62em">✏️</button>';
    if(localStorage.getItem(SABLON_EDIT_LS)){
      var edits=JSON.parse(localStorage.getItem(SABLON_EDIT_LS)||'{}');
      if(edits[k]) h+='<button data-rk="'+k+'" onclick="sablonSifirla(this.dataset.rk)" style="background:rgba(80,40,0,0.4);border:1px solid #553300;color:#aa6600;padding:2px 7px;border-radius:3px;cursor:pointer;font-size:0.62em">↺</button>';
    }
    h+='</div>';
  });
  // Kullanıcı şablonları
  var usr=sablonlariYukle(); var keys=Object.keys(usr);
  if(keys.length){
  h+='<div style="font-size:0.62em;color:#2a5070;margin:8px 0 4px;letter-spacing:0.5px">KULLANICI ŞABLONLARI</div>';
  keys.forEach(function(k){
    var s=usr[k];
    h+='<div style="background:#0a1525;border:1px solid #1a3050;border-radius:5px;padding:8px 10px;margin-bottom:6px;display:flex;align-items:center;gap:8px" data-mk="'+k+'">';
    h+='<span style="font-size:1.1em">'+(s.ikon||'📋')+'</span>';
    h+='<div style="flex:1"><div style="font-size:0.72em;color:#5a9ab0">'+s.ad+'</div>';
    h+='<div style="font-size:0.6em;color:#2a5070;margin-top:2px">'+s.ops.map(function(o){return o.tr.toUpperCase()+':'+o.tip;}).join(' → ')+'</div></div>';
    h+='<button data-dk2="'+k+'" onclick="sablonSil(this.dataset.dk2)" style="background:rgba(80,20,20,0.4);border:1px solid #552222;color:#aa4444;padding:3px 8px;border-radius:3px;cursor:pointer;font-size:0.65em">\U0001f5d1\ufe0f Sil</button>';
    h+='</div>';
  });
  } // if keys.length
  el.innerHTML=h;
}

var yeniOpN=0;
function yeniSablonOpEkle(){
  yeniOpN++;
  var el=document.getElementById('yeniSablonOplar');
  var d=document.createElement('div');
  d.id='yso'+yeniOpN;
  d.style.cssText='display:flex;gap:5px;margin-bottom:5px;align-items:center';
  var opts=OP_TIPLER.map(function(t){return '<option value="'+t+'">'+t+'</option>';}).join('');
  d.innerHTML='<select id="yt'+yeniOpN+'" style="flex:1.5;background:#0a1220;border:1px solid #1a3050;color:#8ab0d0;padding:5px;border-radius:4px;font-size:0.7em;font-family:inherit">'+opts+'</select>'
    +'<select id="yr'+yeniOpN+'" style="flex:1;background:#0a1220;border:1px solid #1a3050;color:#8ab0d0;padding:5px;border-radius:4px;font-size:0.7em;font-family:inherit">'
    +'<option value="b0">B0</option><option value="b180">B180</option><option value="her">B0+B180</option></select>'
    +'<input id="yn'+yeniOpN+'" type="number" value="1" min="1" max="99" style="width:42px;background:#0a1220;border:1px solid #1a3050;color:#8ab0d0;padding:5px;border-radius:4px;font-size:0.7em;text-align:center" title="Takım No">'
    +'<input id="ydev'+yeniOpN+'" type="number" value="1800" min="1" style="width:52px;background:#0a1220;border:1px solid #1a3050;color:#8ab0d0;padding:5px;border-radius:4px;font-size:0.7em;text-align:center" title="Devir (RPM)">'
    +'<input id="yilr'+yeniOpN+'" type="number" value="3000" min="1" style="width:52px;background:#0a1220;border:1px solid #1a3050;color:#8ab0d0;padding:5px;border-radius:4px;font-size:0.7em;text-align:center" title="İlerleme (F)">'
    +'<span data-rm="'+yeniOpN+'" onclick="document.getElementById(\'yso\'+this.dataset.rm).remove()" style="color:#aa4444;cursor:pointer;padding:0 4px;font-size:1.1em">✕</span>';
  el.appendChild(d);
}



// Şablon düzenleme
function yeniSablonKaydetKey(k,isBuiltin){
  var ad=document.getElementById('yeniSablonAd').value.trim();
  var ikon=document.getElementById('yeniSablonIkon').value.trim()||'📋';
  if(!ad){toast('Şablon adı girin','war');return;}
  var ops=[];
  document.querySelectorAll('[id^="yso"]').forEach(function(d){
    var n=d.id.replace('yso','');
    var tip=document.getElementById('yt'+n).value;
    var tr=document.getElementById('yr'+n).value;
    var tno=parseInt(document.getElementById('yn'+n).value)||1;
    var devEl2=document.getElementById('ydev'+n);
    var ilrEl2=document.getElementById('yilr'+n);
    var dev2=devEl2?parseInt(devEl2.value)||1000:1000;
    var ilr2=ilrEl2?parseInt(ilrEl2.value)||100:100;
    ops.push({tip:tip,tr:tr,tNo:tno,ad:tr.toUpperCase()+' '+tip+' T'+tno,dev:dev2,ilr:ilr2});
  });
  if(!ops.length){toast('En az 1 operasyon ekleyin','war');return;}
  
  if(isBuiltin){
    // Sabit şablonu localStorage'a kaydet
    var edits=JSON.parse(localStorage.getItem(SABLON_EDIT_LS)||'{}');
    var orig=SABIT_S_DEFAULT[k];
    edits[k]={ad:ad,ikon:ikon,aciklama:ops.map(function(o){return o.tr.toUpperCase()+':'+o.tip;}).join(' → '),ops:ops};
    localStorage.setItem(SABLON_EDIT_LS,JSON.stringify(edits));
    SABIT_S=getSabitS(); // Yenile
  }else{
    var usr=sablonlariYukle();
    usr[k]={ad:ad,ikon:ikon,ops:ops};
    localStorage.setItem(SABLON_LS,JSON.stringify(usr));
  }
  toast('Şablon güncellendi: '+ad,'ok');
  sablonModalKapat();
  sablonListesiRender();
}

function yeniSablonKaydet(){
  var ad=document.getElementById('yeniSablonAd').value.trim();
  var ikon=document.getElementById('yeniSablonIkon').value.trim()||'📋';
  if(!ad){toast('Şablon adı girin','war');return;}
  var ops=[];
  document.querySelectorAll('[id^="yso"]').forEach(function(d){
    var n=d.id.replace('yso','');
    var tip=document.getElementById('yt'+n).value;
    var tr=document.getElementById('yr'+n).value;
    var tno=parseInt(document.getElementById('yn'+n).value)||1;
    var devEl=document.getElementById('ydev'+n);
    var ilrEl=document.getElementById('yilr'+n);
    var dev=devEl?parseInt(devEl.value)||1000:1000;
    var ilr=ilrEl?parseInt(ilrEl.value)||100:100;
    if(tr==='her'){
      ops.push({tip:tip,tr:'b0',  tNo:tno,ad:'B0 '  +tip+' T'+tno,dev:dev,ilr:ilr});
      ops.push({tip:tip,tr:'b180',tNo:tno,ad:'B180 '+tip+' T'+tno,dev:dev,ilr:ilr});
    }else{
      ops.push({tip:tip,tr:tr,tNo:tno,ad:tr.toUpperCase()+' '+tip+' T'+tno,dev:dev,ilr:ilr});
    }
  });
  if(!ops.length){toast('En az 1 operasyon ekleyin','war');return;}
  var usr=sablonlariYukle();
  usr['usr_'+Date.now()]={ad:ad,ikon:ikon,ops:ops};
  localStorage.setItem(SABLON_LS,JSON.stringify(usr));
  toast('Şablon kaydedildi: '+ad,'ok');
  document.getElementById('yeniSablonAd').value='';
  document.getElementById('yeniSablonOplar').innerHTML='';
  yeniOpN=0; sablonYonetimRender(); sablonListesiRender();
}

document.addEventListener('DOMContentLoaded',function(){sablonListesiRender();});

function sablon(s){
  // Önce localStorage'da düzenlenmiş versiyon var mı kontrol et
  var edits=JSON.parse(localStorage.getItem(SABLON_EDIT_LS)||'{}');
  if(edits[s]&&edits[s].ops&&edits[s].ops.length){
    var ops=edits[s].ops;
    var takimlar={};
    ops.forEach(function(op){
      if(!takimlar[op.tNo]) takimlar[op.tNo]={tNo:op.tNo,dev:op.dev||1000,ilr:op.ilr||100,tip:op.tip};
    });
    var tkBilgi={};
    var keys=Object.keys(takimlar);
    for(var i=0;i<keys.length;i++){
      var tk=takimlar[keys[i]];
      var label='T'+tk.tNo+' ('+tk.tip+')';
      var yeniNo=parseInt(prompt(label+' - Takım No:',tk.tNo)||tk.tNo);
      var yeniDev=parseInt(prompt(label+' - Devir (S):',tk.dev)||tk.dev);
      var yeniIlr=parseInt(prompt(label+' - İlerleme (F):',tk.ilr)||tk.ilr);
      tkBilgi[tk.tNo]={tNo:yeniNo,dev:yeniDev,ilr:yeniIlr};
    }
    O=ops.map(function(op,i){
      var tk=tkBilgi[op.tNo]||{tNo:op.tNo,dev:op.dev||1000,ilr:op.ilr||100};
      var newOp=Object.assign({},op,{id:i+1,tNo:tk.tNo,dev:tk.dev,ilr:tk.ilr});
      newOp.ad=newOp.ad.replace(/T\d+/,'T'+tk.tNo);
      return newOp;
    });
    oId=O.length+1;
    toast('✅ Şablon yüklendi! ('+O.length+' operasyon)');
    renderO();updateStats();
    return;
  }
  var ss={
    't_f':[mkop(1,'tarama','b0',1,1800,3000,'B0 Tarama T1'),mkop(2,'tarama','b180',1,1800,3000,'B180 Tarama T1'),mkop(3,'final','b180',8,1000,100,'B180 Final T8'),mkop(4,'final','b0',8,1000,100,'B0 Final T8')],
    't_f_h':[mkop(1,'tarama','b0',1,1800,3000,'B0 Tarama T1'),mkop(2,'tarama','b180',1,1800,3000,'B180 Tarama T1'),mkop(3,'final','b180',8,1000,100,'B180 Final T8'),mkop(4,'final','b0',8,1000,100,'B0 Final T8'),mkop(5,'havsa','b0',2,800,500,'B0 Havşa T2'),mkop(6,'havsa','b180',2,800,500,'B180 Havşa T2')],
    'k_t_f':[mkop(1,'kaba','b180',16,1000,100,'B180 Kaba T16'),mkop(2,'tarama','b0',1,1800,3000,'B0 Tarama T1'),mkop(3,'tarama','b180',1,1800,3000,'B180 Tarama T1'),mkop(4,'final','b180',8,1000,100,'B180 Final T8'),mkop(5,'final','b0',8,1000,100,'B0 Final T8')],
    'dis':[mkop(1,'matkap','b0',5,500,100,'B0 Matkap T5'),mkop(2,'dis','b0',3,100,175,'B0 Diş T3'),mkop(3,'matkap','b180',5,500,100,'B180 Matkap T5'),mkop(4,'dis','b180',3,100,175,'B180 Diş T3')],
    'diskalemi':[mkop(1,'matkap','b0',5,500,100,'B0 Matkap T5'),mkop(2,'matkap','b180',5,500,100,'B180 Matkap T5'),mkop(3,'diskalemi','b0',3,80,140,'B0 Diş Kalemi T3'),mkop(4,'diskalemi','b180',3,80,140,'B180 Diş Kalemi T3')],
    'rayba':[mkop(1,'matkap','b0',5,400,80,'B0 Matkap T5'),mkop(2,'matkap','b180',5,400,80,'B180 Matkap T5'),mkop(3,'rayba','b0',6,200,50,'B0 Rayba T6'),mkop(4,'rayba','b180',6,200,50,'B180 Rayba T6')],
    'finebore':[mkop(1,'tarama','b0',1,1800,3000,'B0 Tarama T1'),mkop(2,'tarama','b180',1,1800,3000,'B180 Tarama T1'),mkop(3,'final','b180',8,1000,100,'B180 Final T8'),mkop(4,'final','b0',8,1000,100,'B0 Final T8'),mkop(5,'fineboring','b0',9,500,30,'B0 Fine Boring T9'),mkop(6,'fineboring','b180',9,500,30,'B180 Fine Boring T9')],
    'b0_once':[mkop(1,'tarama','b0',1,1800,3000,'B0 Tarama T1'),mkop(2,'final','b0',8,1000,100,'B0 Final T8'),mkop(3,'tarama','b180',1,1800,3000,'B180 Tarama T1'),mkop(4,'final','b180',8,1000,100,'B180 Final T8')],
    'b180_once':[mkop(1,'tarama','b180',1,1800,3000,'B180 Tarama T1'),mkop(2,'final','b180',8,1000,100,'B180 Final T8'),mkop(3,'tarama','b0',1,1800,3000,'B0 Tarama T1'),mkop(4,'final','b0',8,1000,100,'B0 Final T8')],
    'yarimC_her':[mkop(1,'yarimC','b0',1,800,500,'B0 C Şekli T1'),mkop(2,'yarimC','b180',1,800,500,'B180 C Şekli T1')],
    'yarimU_her':[mkop(1,'yarimU','b0',1,800,500,'B0 U Şekli T1'),mkop(2,'yarimU','b180',1,800,500,'B180 U Şekli T1')],
    'helikal_her':[mkop(1,'helikal','b0',3,600,300,'B0 Helikal Delik T3'),mkop(2,'helikal','b180',3,600,300,'B180 Helikal Delik T3')],
    'pocket_tek':[mkop(1,'pocket','b0',2,800,400,'Cep Frezeleme T2')],
    'backboring':[mkop(1,'matkap','b0',5,400,80,'Matkap T5'),mkop(2,'backboring','b0',6,500,100,'Back Boring T6')],
    'helikal_dis':[mkop(1,'matkap','b0',5,400,80,'Matkap T5'),mkop(2,'helikalDis','b0',4,200,50,'Helikal Diş T4')]
  };
  if(ss[s]){
    var ops=ss[s];
    var takimlar={};
    ops.forEach(function(op){
      if(!takimlar[op.tNo]) takimlar[op.tNo]={tNo:op.tNo,dev:op.dev,ilr:op.ilr,tip:op.tip};
    });
    var tkBilgi={};
    var keys=Object.keys(takimlar);
    for(var i=0;i<keys.length;i++){
      var tk=takimlar[keys[i]];
      var label='T'+tk.tNo+' ('+tk.tip+')';
      var yeniNo=parseInt(prompt(label+' - Takım No:',tk.tNo)||tk.tNo);
      var yeniDev=parseInt(prompt(label+' - Devir (S):',tk.dev)||tk.dev);
      var yeniIlr=parseInt(prompt(label+' - İlerleme (F):',tk.ilr)||tk.ilr);
      tkBilgi[tk.tNo]={tNo:yeniNo,dev:yeniDev,ilr:yeniIlr};
    }
    O=ops.map(function(op,i){
      var tk=tkBilgi[op.tNo]||{tNo:op.tNo,dev:op.dev,ilr:op.ilr};
      var newOp=Object.assign({},op,{id:i+1,tNo:tk.tNo,dev:tk.dev,ilr:tk.ilr});
      newOp.ad=newOp.ad.replace(/T\d+/,'T'+tk.tNo);
      return newOp;
    });
    oId=O.length+1;
    toast('✅ Şablon yüklendi! ('+O.length+' operasyon)');
    renderO();updateStats();
    return;
  }
  // Dinamik şablonlar
  if(s==='grup_bazli') sablonGrupBazli();
}

function sablonGrupBazli(){
  if(G.length===0){toast('❌ Önce delik grubu ekleyin!','err');return;}

  // Her grup için takım bilgileri topla
  var grupBilgi=[];
  for(var i=0;i<G.length;i++){
    var g=G[i];
    var tT=parseInt(prompt(g.ad+' - Tarama takım No:',String(i+1))||String(i+1));
    var sT=parseInt(prompt(g.ad+' - Tarama devir (S):','1800')||'1800');
    var fT=parseInt(prompt(g.ad+' - Tarama ilerleme (F):','3000')||'3000');
    var tF=parseInt(prompt(g.ad+' - Final takım No:',String(i+8))||String(i+8));
    var sF=parseInt(prompt(g.ad+' - Final devir (S):','1000')||'1000');
    var fF=parseInt(prompt(g.ad+' - Final ilerleme (F):','100')||'100');
    grupBilgi.push({g:g,tT:tT,sT:sT,fT:fT,tF:tF,sF:sF,fF:fF});
  }

  O=[]; oId=1;
  // Sıra: B0 G1 → B180 G1 → B180 G2 → B0 G2 → B0 G3 → B180 G3...
  // Tarama - ilk grup B0+B180, sonraki gruplar B180+B0 şeklinde dönüşümlü
  grupBilgi.forEach(function(b,gi){
    if(gi===0){
      O.push(mkop(oId++,'tarama','b0',b.tT,b.sT,b.fT,'B0 Tarama '+b.g.ad+' T'+b.tT,b.g.id));
      O.push(mkop(oId++,'tarama','b180',b.tT,b.sT,b.fT,'B180 Tarama '+b.g.ad+' T'+b.tT,b.g.id));
    } else if(gi%2===1){
      // Tek index: B180 önce (B180'de kalıyoruz)
      O.push(mkop(oId++,'tarama','b180',b.tT,b.sT,b.fT,'B180 Tarama '+b.g.ad+' T'+b.tT,b.g.id));
      O.push(mkop(oId++,'tarama','b0',b.tT,b.sT,b.fT,'B0 Tarama '+b.g.ad+' T'+b.tT,b.g.id));
    } else {
      // Çift index: B0 önce (B0'da kalıyoruz)
      O.push(mkop(oId++,'tarama','b0',b.tT,b.sT,b.fT,'B0 Tarama '+b.g.ad+' T'+b.tT,b.g.id));
      O.push(mkop(oId++,'tarama','b180',b.tT,b.sT,b.fT,'B180 Tarama '+b.g.ad+' T'+b.tT,b.g.id));
    }
  });
  // Final - aynı mantık
  grupBilgi.forEach(function(b,gi){
    if(gi===0){
      O.push(mkop(oId++,'final','b0',b.tF,b.sF,b.fF,'B0 Final '+b.g.ad+' T'+b.tF,b.g.id));
      O.push(mkop(oId++,'final','b180',b.tF,b.sF,b.fF,'B180 Final '+b.g.ad+' T'+b.tF,b.g.id));
    } else if(gi%2===1){
      O.push(mkop(oId++,'final','b180',b.tF,b.sF,b.fF,'B180 Final '+b.g.ad+' T'+b.tF,b.g.id));
      O.push(mkop(oId++,'final','b0',b.tF,b.sF,b.fF,'B0 Final '+b.g.ad+' T'+b.tF,b.g.id));
    } else {
      O.push(mkop(oId++,'final','b0',b.tF,b.sF,b.fF,'B0 Final '+b.g.ad+' T'+b.tF,b.g.id));
      O.push(mkop(oId++,'final','b180',b.tF,b.sF,b.fF,'B180 Final '+b.g.ad+' T'+b.tF,b.g.id));
    }
  });
  renderO();updateStats();
  toast('✅ Grup bazlı şablon oluşturuldu! ('+O.length+' operasyon)');
}

