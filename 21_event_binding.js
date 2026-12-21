// ===== EVENT BINDING =====
function dxfBindCanvas(){
  var cv=dxfGetCanvas();if(!cv)return;
  cv.onmousedown=dxfMD;cv.onmousemove=dxfMM;cv.onmouseup=dxfMU;cv.ondblclick=dxfDbl;
  cv.ontouchstart=function(e){e.preventDefault();var t=e.touches[0],r=cv.getBoundingClientRect();dxfMD({offsetX:t.clientX-r.left,offsetY:t.clientY-r.top,button:0});};
  cv.ontouchmove=function(e){e.preventDefault();var t=e.touches[0],r=cv.getBoundingClientRect();dxfMM({offsetX:t.clientX-r.left,offsetY:t.clientY-r.top});};
  cv.ontouchend=function(e){e.preventDefault();dxfMU({});};
}

function dxfMD(e){
  if(e.button!==0)return;
  var sx=e.offsetX,sy=e.offsetY;
  if(dxfMod==='tikla'){
    // en yakın daireyi bul
    var best=-1,bd=999;
    dxfFiltered.forEach(function(d,i){
      var dist=Math.hypot(wx(d.x)-sx,wy(d.y)-sy);
      if(dist<bd){bd=dist;best=i;}
    });
    if(best>=0&&bd<Math.max(20,dxfFiltered[best].cap/2*dxfView.scale+10)){
      if(dxfSecili.has(best))dxfSecili.delete(best);else dxfSecili.add(best);
      dxfDraw();
    }
  } else if(dxfMod==='rect'){
    dxfRect={active:true,sx:sx,sy:sy,ex:sx,ey:sy,drawing:true};
  } else if(dxfMod==='lasso'){
    if(!dxfLassoDrawing){dxfLasso=[];dxfLassoDrawing=true;}
    dxfLasso.push({x:sx,y:sy});dxfDraw();
  }
}
function dxfMM(e){
  if(dxfMod==='rect'&&dxfRect.active){dxfRect.ex=e.offsetX;dxfRect.ey=e.offsetY;dxfDraw();}
}
function dxfMU(e){
  if(dxfMod==='rect'&&dxfRect.drawing){
    dxfRect.drawing=false;
    var x1=Math.min(cx(dxfRect.sx),cx(dxfRect.ex)),x2=Math.max(cx(dxfRect.sx),cx(dxfRect.ex));
    var y1=Math.min(cy2(dxfRect.sy),cy2(dxfRect.ey)),y2=Math.max(cy2(dxfRect.sy),cy2(dxfRect.ey));
    dxfFiltered.forEach(function(d,i){if(d.x>=x1&&d.x<=x2&&d.y>=y1&&d.y<=y2)dxfSecili.add(i);});
    dxfRect.active=false;dxfDraw();
  }
}
function dxfDbl(e){
  if(dxfMod==='lasso'&&dxfLasso.length>2){
    // nokta-çokgen testi
    dxfFiltered.forEach(function(d,i){
      if(pointInPoly({x:wx(d.x),y:wy(d.y)},dxfLasso))dxfSecili.add(i);
    });
    dxfLasso=[];dxfLassoDrawing=false;dxfDraw();
  }
}
function pointInPoly(pt,poly){
  var inside=false;
  for(var i=0,j=poly.length-1;i<poly.length;j=i++){
    var xi=poly[i].x,yi=poly[i].y,xj=poly[j].x,yj=poly[j].y;
    if(((yi>pt.y)!=(yj>pt.y))&&(pt.x<(xj-xi)*(pt.y-yi)/(yj-yi)+xi))inside=!inside;
  }
  return inside;
}

function dxfTumSec(){dxfFiltered.forEach(function(d,i){dxfSecili.add(i);});dxfDraw();}
function dxfSecimTemizle(){dxfSecili=new Set();dxfDraw();}


