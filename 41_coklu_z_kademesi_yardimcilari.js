// ===== ÇOKLU Z KADEMESİ YARDIMCILARI =====
function gKademeList(g, isB180, op){
  var baseOff = isB180 ? (parseFloat(g.b180zOff)||0) : (parseFloat(g.b0zOff)||0);
  var baseDer = isB180 ? (parseFloat(g.b180d)||0) : (parseFloat(g.b0d)||0);
  var res = [{idx:0, zOff:baseOff, der:baseDer}];
  var arr = isB180 ? (g.b180Kademeler||[]) : (g.b0Kademeler||[]);
  arr.forEach(function(k, i){
    res.push({
      idx: i+1,
      zOff: parseFloat(k.zOff)||0,
      der: (k.der!=null && k.der!=='') ? parseFloat(k.der) : baseDer
    });
  });
  return res;
}
function kademeEkle(opId, gId2){
  gId2 = parseInt(gId2);
  var op = O.find(function(o){return o.id===opId;});
  if(!op) return;
  var g = op.gruplar.find(function(x){return x.id===gId2;});
  if(!g) return;
  var isB180 = op.tr==='b180';
  var key = isB180 ? 'b180Kademeler' : 'b0Kademeler';
  if(!g[key]) g[key] = [];
  var defDer = isB180 ? (g.b180d||0) : (g.b0d||0);
  g[key].push({zOff:0, der:defDer});
  renderO();
}
function kademeSil(opId, gId2, kIdx){
  gId2 = parseInt(gId2);
  var op = O.find(function(o){return o.id===opId;});
  if(!op) return;
  var g = op.gruplar.find(function(x){return x.id===gId2;});
  if(!g) return;
  var key = op.tr==='b180' ? 'b180Kademeler' : 'b0Kademeler';
  if(g[key]) g[key].splice(kIdx, 1);
  renderO();
}
function kademeSet(opId, gId2, kIdx, field, val){
  gId2 = parseInt(gId2);
  var op = O.find(function(o){return o.id===opId;});
  if(!op) return;
  var g = op.gruplar.find(function(x){return x.id===gId2;});
  if(!g) return;
  var key = op.tr==='b180' ? 'b180Kademeler' : 'b0Kademeler';
  if(g[key] && g[key][kIdx]) g[key][kIdx][field] = val;
  renderO();
}
function ytKademeEkle(opId){
  var op = O.find(function(o){return o.id===opId;});
  if(!op) return;
  if(!op.ytKademeler) op.ytKademeler = [];
  op.ytKademeler.push({zOff:0, der:(op.ytDer!=null?op.ytDer:10)});
  renderO();
}
function ytKademeSil(opId, kIdx){
  var op = O.find(function(o){return o.id===opId;});
  if(!op || !op.ytKademeler) return;
  op.ytKademeler.splice(kIdx, 1);
  renderO();
}
function ytKademeSet(opId, kIdx, field, val){
  var op = O.find(function(o){return o.id===opId;});
  if(!op || !op.ytKademeler || !op.ytKademeler[kIdx]) return;
  op.ytKademeler[kIdx][field] = val;
  renderO();
}

function grupEkle(opId){var op=O.find(function(o){return o.id===opId;});if(!op)return;gId++;op.gruplar.push(mkgrup(gId));renderO();}
function grupSil(opId,gId2){gId2=parseInt(gId2);var op=O.find(function(o){return o.id===opId;});if(!op)return;op.gruplar=op.gruplar.filter(function(g){return g.id!==gId2;});renderO();}
function grupYukari(opId,gId2){gId2=parseInt(gId2);var op=O.find(function(o){return o.id===opId;});if(!op)return;var i=op.gruplar.findIndex(function(g){return g.id===gId2;});if(i>0){var t=op.gruplar[i];op.gruplar[i]=op.gruplar[i-1];op.gruplar[i-1]=t;renderO();}}
function grupAsagi(opId,gId2){gId2=parseInt(gId2);var op=O.find(function(o){return o.id===opId;});if(!op)return;var i=op.gruplar.findIndex(function(g){return g.id===gId2;});if(i>=0&&i<op.gruplar.length-1){var t=op.gruplar[i];op.gruplar[i]=op.gruplar[i+1];op.gruplar[i+1]=t;renderO();}}
function grupSet(opId,gId2,k,v){gId2=parseInt(gId2);var op=O.find(function(o){return o.id===opId;});if(!op)return;var g=op.gruplar.find(function(x){return x.id===gId2;});if(g){g[k]=v;renderO();}}
function opSil2(id){O=O.filter(function(o){return o.id!==id;});renderO();}
function opKopya2(id){var op=O.find(function(o){return o.id===id;});if(!op)return;oId++;var yeni=JSON.parse(JSON.stringify(op));yeni.id=oId;yeni.gruplar.forEach(function(g){gId++;g.id=gId;});O.splice(O.indexOf(op)+1,0,yeni);renderO();}
function opYukan2(id){var i=O.findIndex(function(o){return o.id===id;});if(i>0){var t=O[i];O[i]=O[i-1];O[i-1]=t;renderO();}}
function opAsagi2(id){var i=O.findIndex(function(o){return o.id===id;});if(i<O.length-1){var t=O[i];O[i]=O[i+1];O[i+1]=t;renderO();}}
var _ds=-1;
function dragStart(e,i){_ds=i;}
function dragDrop(e,i){e.preventDefault();if(_ds===i||_ds<0)return;var t=O[_ds];O[_ds]=O[i];O[i]=t;_ds=-1;renderO();}
function opEkleV10(){
  var tip=document.getElementById('yeniTip').value||'tarama';
  var tr=document.getElementById('yeniTr').value||'b0';
  oId++;gId++;
  var devVarsayilan=(tip==='final'||tip==='kaba'||tip==='rayba')?1000:1800;
  var ilrVarsayilan=(tip==='final'||tip==='kaba'||tip==='rayba')?100:3000;
  var op=mkop(oId,tip,tr,1,devVarsayilan,ilrVarsayilan,(tr==='b180'?'B180 ':'B0 ')+(TL[tip]||tip)+' T1');
  var deliksizOp=['yuzeyTarama','egimli','pocket','agizBicagi'];
  op.gruplar=deliksizOp.indexOf(tip)>=0?[]:[mkgrup(gId)];
  O.push(op);renderO();
}
function opEkle(){opEkleV10();}
document.addEventListener('DOMContentLoaded',function(){
  O.forEach(function(op){if(!op.gruplar)op.gruplar=[];if(op.gruplar.length===0){gId++;op.gruplar=[mkgrup(gId)];}});
  renderO();
});
