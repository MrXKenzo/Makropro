// ===== LİSTE =====
function dxfRenderListe(){
  var el=document.getElementById('dxfListeKart');if(!el)return;
  // Çap grupla
  var capGruplari={};
  dxfFiltered.forEach(function(d){
    var k=fm(d.cap);
    if(!capGruplari[k])capGruplari[k]={cap:d.cap,adet:0,layer:new Set()};
    capGruplari[k].adet++;if(d.layer)capGruplari[k].layer.add(d.layer);
  });
  var h='<div class="card"><div class="ctit">📊 ÇAP ÖZETI</div>';
  Object.values(capGruplari).sort(function(a,b){return a.cap-b.cap;}).forEach(function(g){
    h+='<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid var(--bd);font-size:0.81em">'+
       '<span style="color:var(--ac2)">Ø'+fm(g.cap)+' mm</span>'+
       '<span style="color:var(--tx2)">'+g.adet+' adet'+(g.layer.size?' | '+Array.from(g.layer).join(', '):'')+' </span></div>';
  });
  h+='</div>';
  el.innerHTML=h;
}

