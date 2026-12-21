// ===== TARAMA SEKMESI =====
function taramaTab(n){
  [0,1,2].forEach(function(i){
    document.getElementById('taramaPane'+i).style.display=i===n?'block':'none';
    document.getElementById('ttab'+i).className='ctab'+(i===n?' on':'');
  });
  if(n===1)dxfCizTarama();
  if(n===2)dxfCizLasso();
  trHesapla();
}

