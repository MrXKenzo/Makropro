// ===== TABS =====
function goTab(n){
  var pgMap={0:0,1:1,2:2,3:4,4:5,5:6,6:7,7:8,8:9};
  var realPg=pgMap[n]!==undefined?pgMap[n]:n;
  document.querySelectorAll('.pg').forEach(function(p){
    var pid=parseInt(p.id.replace('pg',''));
    p.classList.toggle('on',pid===realPg);
  });
  document.querySelectorAll('.tab').forEach(function(t,i){t.classList.toggle('on',i===n);});
  if(n===1){renderTK();autoOpenDetails();setTimeout(applyDetState,30);}
  if(n===2){setTimeout(function(){renderO();},0);}
  if(n===4){renderSim();}
  if(n===6){renderGec();}
  if(n===7){v3dSekmeAc();}
  updateStats();
}

