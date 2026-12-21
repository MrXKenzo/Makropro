// ===== GAGALAMA UI =====
function gagalamaUI(op){
  var h='<div class="sep"></div>';
  h+='<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">';
  h+='<div class="lbl" style="margin:0;color:#ffaa44">🔨 GAGALAMA</div>';
  h+='<label style="display:flex;align-items:center;gap:6px;font-size:0.8em;color:var(--tx2);cursor:pointer">';
  h+='<input type="checkbox"'+(op.gagAktif?' checked':'')+' onchange="oSet('+op.id+',\'gagAktif\',this.checked)" style="accent-color:var(--ac2);width:16px;height:16px"> Aktif</label></div>';
  if(op.gagAktif){
    h+='<div class="info" style="border-color:#ffaa4433;background:#ffaa4408;color:#ffaa44">G83 içinde her Q adımında Z=R\'e çıkılır (tam gagalama). Talaş kırma için idealdir.</div>';
    h+='<div class="row2">';
    h+='<div class="rf"><label>Q — Gagalama Adımı (mm)</label><input type="number" value="'+(op.gagQ||3)+'" step="0.1" min="0.1" onchange="oSet('+op.id+',\'gagQ\',parseFloat(this.value))"></div>';
    h+='<div class="rf"><label>R — Geri çıkış (mm)</label><input type="number" value="'+(op.gagR||5)+'" step="0.1" onchange="oSet('+op.id+',\'gagR\',parseFloat(this.value))"></div>';
    h+='</div>';
    h+='<div class="row"><label>Dip Bekleme (sn)</label><input type="number" value="'+(op.gagBek||0)+'" step="0.1" min="0" onchange="oSet('+op.id+',\'gagBek\',parseFloat(this.value))"></div>';
    var tur=Math.ceil((op.dDer||30)/(op.gagQ||3));
    h+='<div class="info ok">'+tur+' tur gagalama | Her turda '+fm(op.gagQ||3)+'mm ilerleme</div>';
  } else {
    h+='<div class="info" style="color:var(--tx3);font-size:0.75em">Gagalama kapalı — standart G83 chip-break</div>';
  }
  return h;
}

