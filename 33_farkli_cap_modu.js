// ===== FARKLI ÇAP MODU =====
function tekCapUygula(){
  var cap=parseFloat(document.getElementById('tekCap').value)||79;
  G.forEach(function(g){g.b0c=cap;g.b180c=cap;});
  renderG();
}

