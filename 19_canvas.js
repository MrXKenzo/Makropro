// ===== CANVAS =====
function dxfGetCanvas(){return document.getElementById('dxfCanvas');}

function dxfFitView(){
  var cv=dxfGetCanvas();if(!cv)return;
  if(!cv._bound){cv._bound=true;dxfBindCanvas();}
  cv.width=cv.offsetWidth||320;cv.height=Math.round(cv.width*0.65);
  var pad=30;
  var rw=dxfRaw.maxX-dxfRaw.minX||1,rh=dxfRaw.maxY-dxfRaw.minY||1;
  var sx=(cv.width-2*pad)/rw,sy=(cv.height-2*pad)/rh;
  dxfView.scale=Math.min(sx,sy)*0.9;
  dxfView.ox=cv.width/2-(dxfRaw.minX+rw/2)*dxfView.scale;
  dxfView.oy=cv.height/2+(dxfRaw.minY+rh/2)*dxfView.scale;
  dxfDraw();
}

function dxfZoom(f){
  var cv=dxfGetCanvas();
  dxfView.scale*=f;
  dxfView.ox=cv.width/2-(cv.width/2-dxfView.ox)*f;
  dxfView.oy=cv.height/2-(cv.height/2-dxfView.oy)*f;
  dxfDraw();
}

function wx(x){return x*dxfView.scale+dxfView.ox;}
function wy(y){return -y*dxfView.scale+dxfView.oy;}
function cx(sx){return (sx-dxfView.ox)/dxfView.scale;}
function cy2(sy){return -(sy-dxfView.oy)/dxfView.scale;}

function dxfDraw(){
  var cv=dxfGetCanvas();if(!cv||!dxfFiltered.length)return;
  var ctx=cv.getContext('2d');
  ctx.clearRect(0,0,cv.width,cv.height);

  // Grid
  ctx.strokeStyle='#1a2a3a';ctx.lineWidth=0.5;
  for(var gi=0;gi<cv.width;gi+=40){ctx.beginPath();ctx.moveTo(gi,0);ctx.lineTo(gi,cv.height);ctx.stroke();}
  for(var gi=0;gi<cv.height;gi+=40){ctx.beginPath();ctx.moveTo(0,gi);ctx.lineTo(cv.width,gi);ctx.stroke();}

  // Eksenler
  ctx.strokeStyle='#1e3a5f';ctx.lineWidth=1;
  var ox=wx(0),oy=wy(0);
  ctx.beginPath();ctx.moveTo(ox,0);ctx.lineTo(ox,cv.height);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,oy);ctx.lineTo(cv.width,oy);ctx.stroke();

  // Daireler
  dxfFiltered.forEach(function(d,i){
    var px=wx(d.x),py=wy(d.y),r=Math.max(4,d.cap/2*dxfView.scale);
    var sel=dxfSecili.has(i);
    ctx.beginPath();ctx.arc(px,py,r,0,Math.PI*2);
    ctx.fillStyle=sel?'#00ff8833':'#00e5ff11';
    ctx.fill();
    ctx.strokeStyle=sel?'#00ff88':'#00e5ff88';
    ctx.lineWidth=sel?2:1;ctx.stroke();
    // merkez
    ctx.beginPath();ctx.arc(px,py,3,0,Math.PI*2);
    ctx.fillStyle=sel?'#00ff88':'#00e5ff';ctx.fill();
    // çap etiketi (yeterince büyükse)
    if(r>14){
      ctx.fillStyle=sel?'#00ff88':'#94a3b8';
      ctx.font='9px monospace';ctx.textAlign='center';
      ctx.fillText('Ø'+fm(d.cap),px,py+r+10);
    }
  });

  // Rect seçim kutusu
  if(dxfRect.drawing){
    ctx.strokeStyle='#ffcc00';ctx.lineWidth=1;ctx.setLineDash([4,3]);
    ctx.strokeRect(dxfRect.sx,dxfRect.sy,dxfRect.ex-dxfRect.sx,dxfRect.ey-dxfRect.sy);
    ctx.setLineDash([]);
    ctx.fillStyle='#ffcc0011';
    ctx.fillRect(dxfRect.sx,dxfRect.sy,dxfRect.ex-dxfRect.sx,dxfRect.ey-dxfRect.sy);
  }

  // Lasso
  if(dxfLasso.length>1){
    ctx.beginPath();ctx.moveTo(dxfLasso[0].x,dxfLasso[0].y);
    dxfLasso.forEach(function(p){ctx.lineTo(p.x,p.y);});
    ctx.strokeStyle='#ff6b00';ctx.lineWidth=1.5;ctx.setLineDash([5,3]);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#ff6b0011';ctx.fill();
  }

  // Sayı güncelle
  document.getElementById('dxfSecCount').textContent=dxfSecili.size+' seçili';
  document.getElementById('dxfInfoTxt').textContent=dxfFiltered.length+' daire gösteriliyor';
}

