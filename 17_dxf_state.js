// ===== DXF STATE =====
var dxfDaireler=[];
var dxfFiltered=[];
var dxfSecili=new Set();
var dxfMod='tikla';
var dxfView={ox:0,oy:0,scale:1};
var dxfRaw={minX:0,maxX:100,minY:0,maxY:100};
// rect sel
var dxfRect={active:false,sx:0,sy:0,ex:0,ey:0,drawing:false};
// lasso
var dxfLasso=[];var dxfLassoDrawing=false;

