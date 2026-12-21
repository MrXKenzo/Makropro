// ===== MOD =====
function dxfSetMod(m){
  dxfMod=m;
  ['tikla','rect','lasso'].forEach(function(t){
    var b=document.getElementById('dxfMod'+t.charAt(0).toUpperCase()+t.slice(1));
    if(b)b.style.background=(t===m)?'var(--ac)':'transparent',b.style.color=(t===m)?'#000':'var(--ac)';
  });
  dxfLasso=[];dxfLassoDrawing=false;
  dxfRect.drawing=false;
  dxfDraw();
}

