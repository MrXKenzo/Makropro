// ===== DXF OKUMA =====
function dxfOku(input){
  var file=input.files[0];if(!file)return;
  var ext=file.name.split('.').pop().toLowerCase();
  var rd=new FileReader();
  rd.onload=function(e){
    if(ext==='dxf') parseDXF(e.target.result);
    else if(ext==='stp'||ext==='step') parseSTP(e.target.result);
    else toast('Desteklenmeyen format: .'+ext,'err');
  };
  rd.readAsText(file);
}

function parseDXF(txt){
  var refX=rn('dxfX'),refY=rn('dxfY');
  var daireler=[],lines=txt.split('\n').map(function(s){return s.trim();});
  var i=0;
  while(i<lines.length){
    if(lines[i]==='0'&&i+1<lines.length&&lines[i+1].toUpperCase()==='CIRCLE'){
      var cx=0,cy=0,cr=0,layer='',thick=0,j=i+2;
      while(j<lines.length&&!(lines[j]==='0'&&j+1<lines.length)){
        var k=parseInt(lines[j]),val=lines[j+1]||'';
        if(k===10)cx=parseFloat(val)||0;
        if(k===20)cy=parseFloat(val)||0;
        if(k===40)cr=parseFloat(val)||0;
        if(k===8)layer=val.trim();
        if(k===39)thick=Math.abs(parseFloat(val))||0;
        j+=2;
      }
      daireler.push({x:cx-refX,y:cy-refY,xAbs:cx,yAbs:cy,cap:cr*2,layer:layer,derinlik:thick});
      i=j;
    } else i++;
  }
  if(!daireler.length){toast('❌ DXF\'te daire bulunamadı.','err');return;}
  // diag ve yF: DXF koordinatlarından hesapla
  // Referans: dxf'teki ilk daire veya makina sıfırı
  // Kullanıcı ekleme sırasında düzeltebilir
  daireler=daireler.map(function(d){
    d.diag=parseFloat(Math.sqrt(d.x*d.x+d.y*d.y).toFixed(3));
    d.yF=parseFloat(Math.abs(d.y).toFixed(3));
    d.xRaw=d.x; d.yRaw=d.y; // ham koordinatları sakla
    return d;
  });
  dxfDaireler=daireler;
  dxfSecili=new Set();
  dxfFiltrele();
  toast('✅ '+daireler.length+' daire okundu');
}

function dxfFiltrele(){
  var minC=rn('dxfMinCap'),maxC=rn('dxfMaxCap');
  dxfFiltered=dxfDaireler.filter(function(d){return d.cap>=minC&&d.cap<=maxC;});
  // Yeni sette sadece hâlâ filtered'da olanlar kalsın
  var yeni=new Set();
  dxfSecili.forEach(function(i){if(dxfFiltered[i])yeni.add(i);});
  dxfSecili=yeni;
  if(dxfFiltered.length>0){
    // Bounds
    var xs=dxfFiltered.map(function(d){return d.x;});
    var ys=dxfFiltered.map(function(d){return d.y;});
    dxfRaw={minX:Math.min.apply(null,xs),maxX:Math.max.apply(null,xs),minY:Math.min.apply(null,ys),maxY:Math.max.apply(null,ys)};
    document.getElementById('dxfPreviewCard').style.display='block';
    document.getElementById('dxfAksiyonlar').style.display='block';
    dxfFitView();
    dxfRenderListe();
  } else {
    toast('Filtre sonucu boş.','warn');
  }
}

