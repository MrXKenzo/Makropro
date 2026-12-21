// ===== DXF B0/B180 GRUPLAMA =====
var dxfB0Listesi=[], dxfB180Listesi=[];

function dxfB0Sec(){
  if(!dxfSecili.size){toast('Önce daire seçin','war');return;}
  dxfB0Listesi=Array.from(dxfSecili).map(function(i){return dxfFiltered[i];});
  dxfSecimTemizle();
  document.getElementById('dxfEslestirInfo').style.display='block';
  document.getElementById('dxfB0Sayi').textContent=dxfB0Listesi.length;
  toast('🔵 '+dxfB0Listesi.length+' B0 deliği işaretlendi','ok');
}

function dxfB180Sec(){
  if(!dxfSecili.size){toast('Önce daire seçin','war');return;}
  dxfB180Listesi=Array.from(dxfSecili).map(function(i){return dxfFiltered[i];});
  dxfSecimTemizle();
  document.getElementById('dxfEslestirInfo').style.display='block';
  document.getElementById('dxfB180Sayi').textContent=dxfB180Listesi.length;
  toast('🟠 '+dxfB180Listesi.length+' B180 deliği işaretlendi','ok');
}

function dxfGruplaEkle(){
  if(!dxfB0Listesi.length&&!dxfB180Listesi.length){
    toast('Önce B0 ve B180 deliklerini işaretleyin','war');return;
  }
  // Grup sayısı = max(B0, B180)
  var nGrup=Math.max(dxfB0Listesi.length,dxfB180Listesi.length);
  // B0 listesini Y'ye göre sırala
  dxfB0Listesi.sort(function(a,b){return (a.y||a.yRaw||0)-(b.y||b.yRaw||0);});
  dxfB180Listesi.sort(function(a,b){return (a.y||a.yRaw||0)-(b.y||b.yRaw||0);});
  // Referans: B0'ın ilk deliği
  var ref=dxfB0Listesi[0]||dxfB180Listesi[0];
  var refX=ref.x||ref.xRaw||0, refY=ref.y||ref.yRaw||0;

  // B180'i B0'a Y koordinatına göre eşleştir
  var b180Eslestir=dxfB180Listesi.slice();
  var eslestirilmisB180=dxfB0Listesi.map(function(b0d){
    if(!b180Eslestir.length) return null;
    var b0y=b0d.y||b0d.yRaw||0;
    var enYakin=b180Eslestir.reduce(function(en,d){
      return Math.abs((d.y||d.yRaw||0)-b0y)<Math.abs((en.y||en.yRaw||0)-b0y)?d:en;
    });
    b180Eslestir.splice(b180Eslestir.indexOf(enYakin),1);
    return enYakin;
  });

  for(var gi=0;gi<nGrup;gi++){
    var b0=dxfB0Listesi[gi];
    var b180=eslestirilmisB180[gi]||dxfB180Listesi[gi]||null;
    var d=b0||b180;
    var dx=(d.x||d.xRaw||0)-refX, dy=(d.y||d.yRaw||0)-refY;
    var diag=gi===0?0:parseFloat(Math.sqrt(dx*dx+dy*dy).toFixed(3));
    var yF=gi===0?0:parseFloat(Math.abs(dy).toFixed(3));
    G.push({id:gId++,
      ad:'DXF Grup '+(gi+1),
      diag:diag, yF:yF,
      b0c:  b0  ?parseFloat(fm(b0.cap))  :0,  b0d:  (b0  &&b0.derinlik>0  ?b0.derinlik  :89),
      b180c:b180?parseFloat(fm(b180.cap)):0,  b180d:(b180&&b180.derinlik>0?b180.derinlik:106)
    });
  }
  var msg=nGrup+' grup eklendi (B0:'+dxfB0Listesi.length+' B180:'+dxfB180Listesi.length+')';
  toast('✅ '+msg,'ok');
  dxfB0Listesi=[];dxfB180Listesi=[];
  document.getElementById('dxfEslestirInfo').style.display='none';
  document.getElementById('dxfB0Sayi').textContent='0';
  document.getElementById('dxfB180Sayi').textContent='0';
  renderG();updateStats();
}

