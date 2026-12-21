// ===== TARAMA ALAN STATE =====
var taramaRect={x1:null,y1:null,x2:null,y2:null,step:0};
var taramaLassoPts=[];
var taramaMod=0;// 0=manuel,1=rect,2=lasso

// Tarama canvas çiz (DXF arka plan + dikdörtgen çizim)
function dxfCizTarama(){
  var cv=document.getElementById('taramaCanvas');if(!cv)return;
  cv.width=cv.offsetWidth||320;cv.height=240;
  var ctx=cv.getContext('2d');
  ctx.clearRect(0,0,cv.width,cv.height);
  // DXF daireleri arka plan olarak
  if(dxfFiltered.length){
    var xs=dxfFiltered.map(function(d){return d.x;});
    var ys=dxfFiltered.map(function(d){return d.y;});
    var mnX=Math.min.apply(null,xs),mxX=Math.max.apply(null,xs),mnY=Math.min.apply(null,ys),mxY=Math.max.apply(null,ys);
    var pad=20,sc=Math.min((cv.width-2*pad)/(mxX-mnX||1),(cv.height-2*pad)/(mxY-mnY||1))*0.85;
    var offX=cv.width/2-(mnX+(mxX-mnX)/2)*sc,offY=cv.height/2+(mnY+(mxY-mnY)/2)*sc;
    dxfFiltered.forEach(function(d){
      var px=d.x*sc+offX,py=-d.y*sc+offY,r=Math.max(3,d.cap/2*sc);
      ctx.beginPath();ctx.arc(px,py,r,0,Math.PI*2);
      ctx.strokeStyle='#1e3a5f66';ctx.lineWidth=1;ctx.stroke();
    });
  }
  // Seçilen rect
  if(taramaRect.x1!==null&&taramaRect.x2!==null){
    ctx.strokeStyle='#00e5ff';ctx.lineWidth=2;ctx.setLineDash([]);
    var p1=taramaWtoC(taramaRect.x1,taramaRect.y1),p2=taramaWtoC(taramaRect.x2,taramaRect.y2);
    ctx.strokeRect(p1.x,p1.y,p2.x-p1.x,p2.y-p1.y);
    ctx.fillStyle='#00e5ff11';ctx.fillRect(p1.x,p1.y,p2.x-p1.x,p2.y-p1.y);
  }
  cv.onclick=function(e){
    var r=cv.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top;
    var w=taramaCtoW(sx,sy);
    if(taramaRect.step===0){taramaRect.x1=w.x;taramaRect.y1=w.y;taramaRect.step=1;document.getElementById('taramaRectInfo').textContent='İkinci köşeye tıklayın... (İlk: X='+fm(w.x)+' Y='+fm(w.y)+')';}
    else{taramaRect.x2=w.x;taramaRect.y2=w.y;taramaRect.step=0;
      document.getElementById('txMin').value=fm(Math.min(taramaRect.x1,taramaRect.x2));
      document.getElementById('txMax').value=fm(Math.max(taramaRect.x1,taramaRect.x2));
      document.getElementById('tyMin').value=fm(Math.min(taramaRect.y1,taramaRect.y2));
      document.getElementById('tyMax').value=fm(Math.max(taramaRect.y1,taramaRect.y2));
      document.getElementById('taramaRectInfo').textContent='✅ Alan seçildi: X['+fm(Math.min(taramaRect.x1,taramaRect.x2))+'→'+fm(Math.max(taramaRect.x1,taramaRect.x2))+'] Y['+fm(Math.min(taramaRect.y1,taramaRect.y2))+'→'+fm(Math.max(taramaRect.y1,taramaRect.y2))+']';
      dxfCizTarama();trHesapla();
    }
  };
}
function taramaRectTemizle(){taramaRect={x1:null,y1:null,x2:null,y2:null,step:0};document.getElementById('taramaRectInfo').textContent='İlk köşeye tıklayın...';dxfCizTarama();}

function dxfCizLasso(){
  var cv=document.getElementById('lassoCanvas');if(!cv)return;
  cv.width=cv.offsetWidth||320;cv.height=240;
  var ctx=cv.getContext('2d');
  ctx.clearRect(0,0,cv.width,cv.height);
  if(dxfFiltered.length){
    var xs=dxfFiltered.map(function(d){return d.x;});
    var ys=dxfFiltered.map(function(d){return d.y;});
    var mnX=Math.min.apply(null,xs),mxX=Math.max.apply(null,xs),mnY=Math.min.apply(null,ys),mxY=Math.max.apply(null,ys);
    var pad=20,sc=Math.min((cv.width-2*pad)/(mxX-mnX||1),(cv.height-2*pad)/(mxY-mnY||1))*0.85;
    var offX=cv.width/2-(mnX+(mxX-mnX)/2)*sc,offY=cv.height/2+(mnY+(mxY-mnY)/2)*sc;
    dxfFiltered.forEach(function(d){
      var px=d.x*sc+offX,py=-d.y*sc+offY,r=Math.max(3,d.cap/2*sc);
      ctx.beginPath();ctx.arc(px,py,r,0,Math.PI*2);ctx.strokeStyle='#1e3a5f66';ctx.lineWidth=1;ctx.stroke();
    });
  }
  if(taramaLassoPts.length>1){
    ctx.beginPath();ctx.moveTo(taramaLassoPts[0].x,taramaLassoPts[0].y);
    taramaLassoPts.forEach(function(p){ctx.lineTo(p.x,p.y);});
    ctx.closePath();ctx.strokeStyle='#ff6b00';ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle='#ff6b0022';ctx.fill();
    // koordinatları forma yansıt
    var wxs=taramaLassoPts.map(function(p){return p.x;}),wys=taramaLassoPts.map(function(p){return p.y;});
    // Canvas koordinatları ham, world'e çevirmek için aynı transform lazım — basit yaklaşım: bbox al
    document.getElementById('lassoInfo').textContent='✅ '+taramaLassoPts.length+' nokta — Çift tıkla kapatmak için veya yeniden başla';
  }
  cv.ondblclick=function(e){
    if(taramaLassoPts.length>2){
      // bbox al, formlara yaz
      var xs2=taramaLassoPts.map(function(p){return p.x;}),ys2=taramaLassoPts.map(function(p){return p.y;});
      // ham canvas koordinatları → world: tersini uygula (yaklaşık)
      document.getElementById('lassoInfo').textContent='✅ Çokgen kapatıldı ('+taramaLassoPts.length+' nokta). G-kod üretilecek.';
      trHesapla();
    }
  };
  cv.onclick=function(e){
    var r=cv.getBoundingClientRect();
    taramaLassoPts.push({x:e.clientX-r.left,y:e.clientY-r.top});
    dxfCizLasso();
  };
}
function lassoTemizle(){taramaLassoPts=[];document.getElementById('lassoInfo').textContent='Tıklayarak başlayın. Çift tıkla kapatın.';dxfCizLasso();}

// World ↔ Canvas dönüşüm (tarama canvas için)
function taramaGetTransform(){
  var cv=document.getElementById('taramaCanvas');if(!cv)return{sc:1,ox:0,oy:0};
  var xs=dxfFiltered.length?dxfFiltered.map(function(d){return d.x;}):[0,100];
  var ys=dxfFiltered.length?dxfFiltered.map(function(d){return d.y;}):[0,100];
  var mnX=Math.min.apply(null,xs),mxX=Math.max.apply(null,xs),mnY=Math.min.apply(null,ys),mxY=Math.max.apply(null,ys);
  var pad=20,sc=Math.min((cv.width-2*pad)/(mxX-mnX||1),(cv.height-2*pad)/(mxY-mnY||1))*0.85;
  var ox=cv.width/2-(mnX+(mxX-mnX)/2)*sc,oy=cv.height/2+(mnY+(mxY-mnY)/2)*sc;
  return{sc:sc,ox:ox,oy:oy};
}
function taramaWtoC(wx2,wy2){var t=taramaGetTransform();return{x:wx2*t.sc+t.ox,y:-wy2*t.sc+t.oy};}
function taramaCtoW(cx2,cy2){var t=taramaGetTransform();return{x:(cx2-t.ox)/t.sc,y:-(cy2-t.oy)/t.sc};}

