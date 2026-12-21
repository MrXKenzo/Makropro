// ===== DXF TAB SWITCH =====
function dxfTab(n){
  document.getElementById('dxfPane0').style.display=n===0?'block':'none';
  document.getElementById('dxfPane1').style.display=n===1?'block':'none';
  document.getElementById('dtab0').className='ctab'+(n===0?' on':'');
  document.getElementById('dtab1').className='ctab'+(n===1?' on':'');
  if(n===1){dxfCizTarama();trHesapla();}
}

