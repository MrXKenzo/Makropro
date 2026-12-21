// ===== SİMÜLASYON =====
function renderSim(){
  var el=document.getElementById('simlist');if(!el)return;
  if(!sonProg){el.innerHTML='<div class="info">Önce Program sekmesinden program oluşturun.</div>';return;}
  var v=getV();
  var kur=v.v999>0?v.mZ-v.v999:0;
  var tem=v.v10-2*kur;
  var h='';
  O.forEach(function(op,idx){
    var clr=TLC[op.tip]||'#fff';
    var dlt=(op.v8!=null?op.v8:(v.v8!=null?parseFloat(v.v8):10)), dlm=(op.v9!=null?op.v9:(v.v9!=null?parseFloat(v.v9):10));
    var rB0=dlt+v.emn;
    var temGecerli=v.v999>0;
    var rB180=tem+dlt+v.emn;
    h+='<div class="item" style="border-left:3px solid '+clr+';margin-bottom:10px">';
    h+='<div style="font-weight:700;color:'+clr+';margin-bottom:8px;font-size:0.85em">'+(idx+1)+'. '+op.ad+' <span class="badge '+(op.tr==='b0'?'b0':'b180')+'">'+(op.tr==='b0'?'B0':'B180')+'</span></div>';
    h+='<div style="background:var(--bg4);border-radius:7px;padding:9px;font-size:0.77em;font-family:monospace">';
    // Delik grubu yoksa matkap/diş için sanal grup oluştur
    var aktifGSim=op.gruplar&&op.gruplar.length>0?G.filter(function(g){return op.gruplar.some(function(x){return (x.id||x)===g.id;});}):G;
    var simGrups=aktifGSim.length>0?aktifGSim:[{ad:'Ana Delik',diag:op.mDiag||0,yF:op.mYF||0,zOff:0,b0d:op.dDer||0,b180d:op.dDer||0,b0c:0,b180c:0}];
    simGrups.forEach(function(g){
      var dx=Math.sqrt(Math.max(0,g.diag*g.diag-g.yF*g.yF));
      if(op.tr==='b0'){
        if(op.tip==='tarama'){
          var zOf=op.tr==='b0'?(g.b0zOff||0):(g.b180zOff||0);
          var derT=op.tr==='b0'?g.b0d:g.b180d;
          var paso=Math.round((derT+dlt+dlm)/v.v7);
          var off=((op.tr==='b0'?g.b0c:g.b180c)-(op.tCap||v.v11))/2;
          var basZ=zOf!=0?('offset '+Math.abs(zOf)+'mm, '+(Math.abs(zOf)-dlt)+'mm derinden başlar'):'yüzeyden başlar';
          h+='<div style="color:var(--ac2)">'+op.ad+'</div><div style="color:var(--tx2);padding-left:8px">X='+fm(dx+off)+' Y='+fm(-g.yF)+'  |  Paso='+paso+(zOf!=0?'  |  Z ofset:'+zOf+' ('+basZ+')':'')+'</div>';
        }
        else if(op.tip==='matkap'||op.tip==='udrill'||op.tip==='rayba'||op.tip==='dis'){
          var zoff=(parseFloat(op.zOff)||0)!==0?op.zOff:(g.zOff||0); var zMat=zoff-(op.dDer+dlm);
          var rMat=zoff+dlt+v.emn;
          var dx2=Math.sqrt(Math.max(0,g.diag*g.diag-g.yF*g.yF));
          if(op.tr==='b0'){
            h+='<div style="color:var(--ac2)">'+(G.length>0?g.ad:'')+'</div><div style="color:var(--tx2);padding-left:8px">'+(dx2>0?'X='+fm(dx2)+' Y='+fm(-g.yF)+'  |  ':'')+'R='+fm(rMat)+'  Z='+fm(zMat)+'</div>';
            // Ek delikler
            var ekler=[{d:op.ek1Diag,y:op.ek1YF},{d:op.ek2Diag,y:op.ek2YF},{d:op.ek3Diag,y:op.ek3YF},{d:op.ek4Diag,y:op.ek4YF},{d:op.ek5Diag,y:op.ek5YF},{d:op.ek6Diag,y:op.ek6YF}];
            ekler.forEach(function(ek,ei){if(!ek.d)return;var ex=Math.sqrt(Math.max(0,ek.d*ek.d-ek.y*ek.y));h+='<div style="color:var(--tx2);padding-left:8px">Ek'+(ei+1)+': X='+fm(ex)+' Y='+fm(-ek.y)+'  |  R='+fm(rMat)+'  Z='+fm(zMat)+'</div>';});
          } else {
            var kur=v.mZ-v.v999, tem=v.v10-2*kur;
            var rB180mat=tem+zoff+dlt+v.emn;
            var zB180mat=tem+zoff-(op.dDer+dlm);
            h+='<div style="color:var(--ac2)">'+(G.length>0?g.ad:'')+'</div><div style="color:var(--tx2);padding-left:8px">'+(dx2>0?'X='+fm(dx2)+' Y='+fm(-g.yF)+'  |  ':'')+'R='+fm(rB180mat)+'  Z='+fm(zB180mat)+'</div>';
            var ekler2=[{d:op.ek1Diag,y:op.ek1YF},{d:op.ek2Diag,y:op.ek2YF},{d:op.ek3Diag,y:op.ek3YF},{d:op.ek4Diag,y:op.ek4YF},{d:op.ek5Diag,y:op.ek5YF},{d:op.ek6Diag,y:op.ek6YF}];
            ekler2.forEach(function(ek,ei){if(!ek.d)return;var ex=Math.sqrt(Math.max(0,ek.d*ek.d-ek.y*ek.y));h+='<div style="color:var(--tx2);padding-left:8px">Ek'+(ei+1)+': X='+fm(ex)+' Y='+fm(-ek.y)+'  |  R='+fm(rB180mat)+'  Z='+fm(zB180mat)+'</div>';});
          }
        }
        else if(op.tip==='final'||op.tip==='kaba'||op.tip==='rayba'){h+='<div style="color:var(--ac2)">'+g.ad+'</div><div style="color:var(--tx2);padding-left:8px">X='+fm(dx)+' Y='+fm(-g.yF)+'  |  R=+'+fm(rB0)+'  Z='+fm(-(g.b0d+dlm))+'</div>';}
      } else {
        if(op.tip==='tarama'){var paso=v.v6>0?Math.round((g.b180d-v.v6+dlt+dlm)/v.v7):Math.round((dlt+g.b180d+dlm)/v.v7);var zb=v.v6>0?tem-v.v6-g.b180d-dlm:tem-g.b180d-dlm;h+='<div style="color:var(--ac2)">'+g.ad+'</div>'+(temGecerli?'<div style="color:var(--tx2);padding-left:8px">R='+fm(rB180)+'  Z='+fm(zb)+'  Paso='+paso+'</div>':'<div style="color:#aa4444;padding-left:8px">⚠️ #999 girilmedi</div>');}
        else if(op.tip==='matkap'||op.tip==='udrill'||op.tip==='rayba'||op.tip==='dis'){
          var zMatB180=tem+(g.zOff||0)-op.dDer-dlm;
          var rMatB180=tem+(g.zOff||0)+v.v18+v.emn;
          h+='<div style="color:var(--ac2)">'+g.ad+'</div><div style="color:var(--tx2);padding-left:8px">R='+fm(rMatB180)+'  Z='+fm(zMatB180)+'</div>';
        }
        else if(op.tip==='final'||op.tip==='kaba'||op.tip==='rayba'){var zb=v.v6>0?tem-v.v6-g.b180d-dlm:tem+(g.zOff||0)-g.b180d-dlm;h+='<div style="color:var(--ac2)">'+g.ad+'</div><div style="color:var(--tx2);padding-left:8px">R='+fm(rB180)+'  Z='+fm(zb)+'</div>';}
      }
    });
    if(op.tip==='dis'){var S=Math.round(op.vc*1000/(3.14159*v.v11));h+='<div style="color:var(--ac2)">Diş Parametreleri</div><div style="color:var(--tx2);padding-left:8px">S='+S+'  F='+Math.round(S*op.hatve)+'  Derinlik='+op.dDer+'mm</div>';}
    if(op.tip==='diskalemi'){h+='<div style="color:var(--ac2)">Diş Kalemi</div><div style="color:var(--tx2);padding-left:8px">S='+op.dev+'  F='+Math.round(op.dev*op.hatve)+'  Tur='+Math.ceil(op.dDer/op.dkP)+'  Paso='+op.dkP+'mm</div>';}
    if(op.tip==='fineboring'){h+='<div style="color:var(--ac2)">Fine Boring</div><div style="color:var(--tx2);padding-left:8px">Q='+op.fbQ+'mm shift  F='+op.ilr+'</div>';}
    if(op.tip==='rayba'){h+='<div style="color:var(--ac2)">Rayba (G85)</div><div style="color:var(--tx2);padding-left:8px">S='+op.dev+'  F='+op.ilr+'  Derinlik='+op.dDer+'mm</div>';}
    if(op.tip==='yarimC'||op.tip==='yarimU'){
      var r2=op.ydCap/2;
      var paso2=op.ydPaso||1;
      var pasoCnt=op.tr==='b0'?Math.ceil((op.ydDer+v.v8+v.v9)/paso2):Math.ceil((op.ydDer+v.v18+v.v19)/paso2);
      h+='<div style="color:var(--ac2)">'+(op.tip==='yarimC'?'🌙 C Şekli':'⋂ U Şekli')+'</div>';
      h+='<div style="color:var(--tx2);padding-left:8px">Ø'+op.ydCap+'mm (R='+r2+'mm) | Der:'+op.ydDer+'mm | Paso:'+paso2+'mm | '+pasoCnt+' tur</div>';
      h+='<div style="color:var(--tx2);padding-left:8px">S='+op.dev+'  F='+op.ilr+'  Yön:'+(op.ydYon==='sol'?'G3 Sol':'G2 Sağ')+(op.ydFinal?' | +Final':'')+'</div>';
    }
    h+='</div></div>';
  });
  el.innerHTML=h||'<div class="info">Operasyon bulunamadı.</div>';
}
