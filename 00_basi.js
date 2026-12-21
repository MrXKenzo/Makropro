
function zOffStr(base,off){
  if(off>0)return '['+base+' + '+off+']';
  if(off<0)return '['+base+' - '+Math.abs(off)+']';
  return base;
}

function escapeHtml(t){
  if(t==null)return '';
  var r=String(t);
  r=r.replace(/&/g,'&amp;');
  r=r.replace(/</g,'&lt;');
  r=r.replace(/>/g,'&gt;');
  r=r.replace(/"/g,'&quot;');
  return r;
}
function opAdGuncelle(id){
  var op=O.find(function(o){return o.id===id;});
  if(!op)return;
  op.ad=(op.tr==='b180'?'B180 ':'B0 ')+(TL[op.tip]||op.tip)+' T'+op.tNo;
  renderO();
}




var lsTemizle=function(){
  if(!confirm("Kayitli veriler silinecek? Emin misiniz?")) return;
  // Şablonları koru
  var sablonEdits=localStorage.getItem('cnc_sablon_edits');
  var sablonlar=localStorage.getItem('cnc_sablonlar');
  localStorage.clear();
  if(sablonEdits) localStorage.setItem('cnc_sablon_edits',sablonEdits);
  if(sablonlar) localStorage.setItem('cnc_sablonlar',sablonlar);
  toast("Veriler temizlendi! (şablonlar korundu)","");
  setTimeout(function(){ location.reload(); }, 1500);
};

