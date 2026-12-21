// ===== TARAMA HESAP VE ÖNİZLEME =====
function trHesapla(){
  var xMin=rn('txMin'),xMax=rn('txMax'),yMin=rn('tyMin'),yMax=rn('tyMax');
  var paso=rn('trPaso'),cap=rn('trCap'),ilr=rn('trIlr'),dev=rn('trDev');
  var enX=xMax-xMin,enY=yMax-yMin;
  if(enX<=0||enY<=0||paso<=0)return;
  var satirSayisi=Math.ceil(enY/paso)+1;
  var toplamYol=satirSayisi*enX+satirSayisi*paso;
  var sureDk=Math.round(toplamYol/ilr*10)/10;
  var oran=Math.round(paso/cap*100);

  document.getElementById('trBilgi').style.display='block';
  function bRow(l,v,c){return '<div style="font-size:0.78em"><span style="color:var(--tx2)">'+l+': </span><span style="color:'+(c||'var(--ac3)')+';font-weight:700">'+v+'</span></div>';}
  document.getElementById('trBilgiIc').innerHTML=
    bRow('Alan',fm(enX)+'×'+fm(enY)+' mm')+
    bRow('Paso adımı',paso+' mm (Ø'+cap+' = %'+oran+')',(oran>100?'var(--dn)':oran>80?'var(--warn)':'var(--ac3)'))+
    bRow('Geçiş sayısı',satirSayisi)+
    bRow('Toplam yol',fm(toplamYol)+' mm')+
    bRow('~Süre',sureDk+' dk','var(--warn)')+
    bRow('S × F',dev+' rpm × '+ilr+' mm/dk');

  // Önizleme canvas
  trCizOnizleme(xMin,xMax,yMin,yMax,paso);
}

function trCizOnizleme(xMin,xMax,yMin,yMax,paso){
  var cv=document.getElementById('trPrevCanvas');if(!cv)return;
  cv.width=cv.offsetWidth||320;cv.height=200;
  var ctx=cv.getContext('2d');
  ctx.clearRect(0,0,cv.width,cv.height);
  var pad=20,kose=rn('trKose')||0;
  var enX=xMax-xMin,enY=yMax-yMin;
  var sc=Math.min((cv.width-2*pad)/enX,(cv.height-2*pad)/enY)*0.9;
  var ox=cv.width/2-enX*sc/2,oy=cv.height/2-enY*sc/2;

  function px(x){return (x-xMin)*sc+ox;}
  function py(y){return cv.height-((y-yMin)*sc+oy);}

  // Alan
  ctx.fillStyle='#00e5ff0a';ctx.fillRect(px(xMin),py(yMax),enX*sc,enY*sc);
  ctx.strokeStyle='#00e5ff44';ctx.lineWidth=1.5;ctx.strokeRect(px(xMin),py(yMax),enX*sc,enY*sc);

  // Paso çizgileri
  var koseVal=String(rn('trKose')||0).padStart(2,'0');
  var yBasla=koseVal[1]==='1'?yMax:yMin;
  var yBitis=koseVal[1]==='1'?yMin:yMax;
  var dir=yBasla<yBitis?1:-1;
  var satirlar=Math.ceil(enY/paso)+1;
  var sola=koseVal[0]==='1';

  for(var si=0;si<satirlar;si++){
    var yy=yBasla+dir*si*paso;
    if((dir>0&&yy>yMax)||(dir<0&&yy<yMin))yy=yBitis;
    var x1=sola?xMax:xMin,x2=sola?xMin:xMax;
    ctx.beginPath();ctx.moveTo(px(x1),py(yy));ctx.lineTo(px(x2),py(yy));
    var t=si/Math.max(1,satirlar-1);
    ctx.strokeStyle='hsl('+(160+t*60)+',80%,55%)';ctx.lineWidth=1;ctx.stroke();
    // ok yönü
    var mx=(px(x1)+px(x2))/2,my=py(yy);
    var dx=(sola?-1:1)*6;
    ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(mx+dx,my-3);ctx.lineTo(mx+dx,my+3);ctx.closePath();
    ctx.fillStyle='#ffffff44';ctx.fill();
    sola=!sola;
  }

  // Boyutlar
  ctx.fillStyle='#64748b';ctx.font='9px monospace';ctx.textAlign='center';
  ctx.fillText(fm(enX)+' mm',px(xMin)+enX*sc/2,py(yMin)+14);
  ctx.save();ctx.translate(px(xMin)-12,py(yMin)-enY*sc/2);ctx.rotate(-Math.PI/2);
  ctx.fillText(fm(enY)+' mm',0,0);ctx.restore();
}

