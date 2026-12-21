// ===== EKLE =====
function dxfSecilenEkle(){
  if(!dxfSecili.size){toast('Önce daire seçin!','warn');return;}
  var idxler=Array.from(dxfSecili).sort(function(a,b){return a-b;});
  var daireler=idxler.map(function(i){return dxfFiltered[i];});
  var ref=daireler[0];
  var TOL=5; // mm - aynı merkez toleransı

  // B0/B180 eşleştirme:
  // Aynı veya yakın koordinatta 2 daire varsa → aynı grup (B0+B180)
  // Farklı koordinatta → farklı grup
  var gruplar=[];
  var kullanildi=new Array(daireler.length).fill(false);

  daireler.forEach(function(d,i){
    if(kullanildi[i]) return;
    var grp={b0:d, b180:null};
    // Aynı merkeze yakın başka daire ara
    daireler.forEach(function(d2,j){
      if(i===j||kullanildi[j]) return;
      var dx=Math.abs(d.xRaw-d2.xRaw);
      var dy=Math.abs(d.yRaw-d2.yRaw);
      if(dx<TOL&&dy<TOL&&!grp.b180){
        grp.b180=d2;
        kullanildi[j]=true;
      }
    });
    kullanildi[i]=true;
    gruplar.push(grp);
  });

  // Referans: ilk grubun B0 deliği
  var refX=gruplar[0].b0.x||gruplar[0].b0.xRaw||0, refY=gruplar[0].b0.y||gruplar[0].b0.yRaw||0;

  gruplar.forEach(function(grp,gi){
    var d=grp.b0;
    var dx=(d.x||d.xRaw||0)-refX, dy=(d.y||d.yRaw||0)-refY;
    var diag=gi===0?0:parseFloat(Math.sqrt(dx*dx+dy*dy).toFixed(3));
    var yF=gi===0?0:parseFloat(Math.abs(dy).toFixed(3));
    var b0c=parseFloat(fm(d.cap));
    var b180c=grp.b180?parseFloat(fm(grp.b180.cap)):b0c;
    var b0d=(d.derinlik>0?d.derinlik:89);
    var b180d=(grp.b180&&grp.b180.derinlik>0?grp.b180.derinlik:(d.derinlik>0?d.derinlik:106));
    G.push({id:gId++,
      ad:'DXF Grup '+(gi+1),
      diag:diag, yF:yF,
      b0c:b0c, b0d:b0d,
      b180c:b180c, b180d:b180d});
  });

  toast('✅ '+gruplar.length+' grup eklendi!'+(gruplar.some(function(g){return g.b180;})?(' (B0+B180 eşleştirildi)'):''));
  dxfSecimTemizle();
  renderG();updateStats();
}
function dxfHepsiniEkle(){
  if(!dxfFiltered.length) return;
  var ref=dxfFiltered[0];
  dxfFiltered.forEach(function(d,i){
    var dx=d.xRaw-ref.xRaw, dy=d.yRaw-ref.yRaw;
    var diag=i===0?0:parseFloat(Math.sqrt(dx*dx+dy*dy).toFixed(3));
    var yF=i===0?0:parseFloat(Math.abs(dy).toFixed(3));
    G.push({id:gId++,
      ad:'DXF Ø'+fm(d.cap)+' ('+(i+1)+')',
      diag:diag, yF:yF,
      b0c:parseFloat(fm(d.cap)),b0d:(d.derinlik>0?d.derinlik:89),
      b180c:parseFloat(fm(d.cap)),b180d:(d.derinlik>0?d.derinlik:106)});
  });
  toast('✅ '+dxfFiltered.length+' grup eklendi!');
  renderG();goTab(2);
}

