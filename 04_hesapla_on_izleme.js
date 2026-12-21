// ===== HESAPLA (ön izleme) =====
function onHesapla(){
  var v=getV();
  var kur=v.mZ-v.v999,tem=v.v10-2*kur;
  var dx=Math.sqrt(Math.max(0,v.v2*v.v2-v.v3*v.v3));
  var g0=G[0]||{b0d:89,b180d:106,b0c:79,b180c:79,diag:0};
  var rB0=(g0.zOff||0)+v.v8+v.emn;
  var pB0=Math.ceil((g0.b0d+v.v8+v.v9+v.emn)/v.v7);
  var rB180=v.v6>0?tem-v.v6+v.gp+v.emn:tem+(g0.zOff||0)+v.v18+v.emn;
  var pB180=v.v6>0?Math.round((g0.b180d+v.v19-v.gp)/v.v7):Math.ceil((g0.b180d+v.v18+v.v19+v.emn)/v.v7);
  var zB180=v.v6>0?tem-v.v6-g0.b180d-v.v19+v.v18:tem+(g0.zOff||0)-g0.b180d-v.v19;
  function row(l,val,clr){return '<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid var(--bd);font-size:0.82em"><span style="color:var(--tx2)">'+l+'</span><span style="color:'+(clr||'var(--ac3)')+';font-family:monospace;font-weight:700">'+val+'</span></div>';}
  document.getElementById('hres').innerHTML='<div style="background:var(--bg4);border-radius:8px;padding:10px">'+row('Kurulum Z',fm(kur))+row('Temel (#111)',fm(tem),'var(--ac)')+row('Diagonal X',fm(dx))+row('B0 R','+'+fm(rB0),'var(--ac3)')+row('B0 Z Bitiş',fm((g0.zOff||0)-(g0.b0d+v.v9)),'var(--warn)')+row('B0 Paso',pB0)+row('B180 R',fm(rB180),'var(--ac3)')+row('B180 Z Bitiş',fm(zB180),'var(--warn)')+row('B180 Paso',pB180)+'</div>';
}

