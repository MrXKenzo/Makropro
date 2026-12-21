// ===== 3D SEÇİCİ (CDN'siz, pure canvas) =====
var v3d={
  objs:[],sec:[],mod:'b0',
  ox:0,oy:0,scale:1,
  rotX:0.4,rotY:0.3,
  panX:0,panY:0,
  isDrag:false,isRightDrag:false,
  lastMX:0,lastMY:0,dragDist:0,
  inited:false
};

function v3dSekmeAc(){
  // İlk açılışta canvas boyutunu ayarla
  var cv=document.getElementById('v3dCanvas');
  if(cv&&!v3d.inited){
    cv.addEventListener('mousedown',v3dMD);
    cv.addEventListener('mousemove',v3dMM);
    cv.addEventListener('mouseup',v3dMU);
    cv.addEventListener('wheel',v3dWheel,{passive:false});
    cv.addEventListener('contextmenu',function(e){e.preventDefault();});
    v3d.inited=true;
  }
}

function v3dYukle(input,tip){
  var file=input.files[0];if(!file)return;
  var rd=new FileReader();
  rd.onload=function(e){
    if(tip==='step')v3dParseSTEP(e.target.result,file.name);
    else v3dParseDXF(e.target.result,file.name);
  };
  rd.readAsText(file);
  input.value='';
}

function v3dParseSTEP(txt,fname){
  var ents={};
  txt.split('\n').forEach(function(l){
    var m=l.match(/^#(\d+)\s*=\s*(.+)/);
    if(m)ents['#'+m[1]]=m[2].trim().replace(/;$/,'');
  });
  function pArgs(val){
    var m=val.match(/\((.+)\)$/s);if(!m)return[];
    var inn=m[1],args=[],d=0,cur='';
    for(var i=0;i<inn.length;i++){var c=inn[i];if(c==='(')d++;else if(c===')')d--;
      if(c===','&&d===0){args.push(cur.trim());cur='';}else cur+=c;}
    if(cur.trim())args.push(cur.trim());return args;
  }
  function getPos(ref){
    var r={x:0,y:0,z:0};if(!ref||!ents[ref])return r;
    var v2=ents[ref];
    if(v2.toUpperCase().indexOf('AXIS2_PLACEMENT_3D')===0){
      var a=pArgs(v2);
      if(a[1]&&ents[a[1]]){var p=pArgs(ents[a[1]]);
        if(p.length>=3){r.x=parseFloat(p[1])||0;r.y=parseFloat(p[2])||0;r.z=parseFloat(p[3])||0;}}
    } else if(v2.toUpperCase().indexOf('CARTESIAN_POINT')===0){
      var a=pArgs(v2);var ns=(a[1]||'').replace(/[()]/g,'').split(',').map(parseFloat);
      if(ns.length>=3){r.x=ns[0];r.y=ns[1];r.z=ns[2];}
    }
    return r;
  }
  var cyls=[];
  Object.entries(ents).forEach(function(kv){
    var val=kv[1];
    if(val.toUpperCase().indexOf('CYLINDRICAL_SURFACE')===0){
      var a=pArgs(val);if(a.length>=3){var r2=parseFloat(a[2]);
        if(!isNaN(r2)&&r2>0.5&&r2<500){var pos=getPos(a[1]);cyls.push({x:pos.x,y:pos.y,z:pos.z,cap:r2*2,h:60,id:cyls.length});}}
    }
  });
  // Duplicate temizle
  var uniq=[];
  cyls.forEach(function(c){if(!uniq.find(function(u){return Math.abs(u.x-c.x)<1&&Math.abs(u.y-c.y)<1&&Math.abs(u.cap-c.cap)<0.5;}))uniq.push(c);});
  v3dSahneKur(uniq,fname);
}

function v3dParseDXF(txt,fname){
  var lines=txt.split('\n').map(function(s){return s.trim();});
  var objs=[],i=0;
  while(i<lines.length){
    if(lines[i]==='0'&&(lines[i+1]||'').toUpperCase()==='CIRCLE'){
      var cx=0,cy=0,cr=0,thk=0,j=i+2;
      while(j<lines.length&&lines[j]!=='0'){
        var k=parseInt(lines[j]),v2=lines[j+1]||'';
        if(k===10)cx=parseFloat(v2)||0;if(k===20)cy=parseFloat(v2)||0;
        if(k===40)cr=parseFloat(v2)||0;
        if(k===39)thk=Math.abs(parseFloat(v2))||0;j+=2;
      }
      objs.push({x:cx,y:cy,z:0,cap:cr*2,h:(thk>0?thk:40),derinlik:thk,id:objs.length});i=j;
    } else i++;
  }
  v3dSahneKur(objs,fname);
  // Delikleri global sakla + seçim ekranı göster
  dxfDelikler=objs.map(function(o,idx){return {no:idx+1,x:Math.round(o.x*1000)/1000,y:Math.round(o.y*1000)/1000,cap:Math.round(o.cap*100)/100,sec:false};});
  dxfSecimGoster(fname);
}

// DXF delik seçim sistemi
var dxfDelikler=[];
var dxfRefIdx=-1; // referans delik (ilk seçilen)

function dxfSecimGoster(fname){
  var box=document.getElementById('dxfSecimCard');
  if(!box)return;
  box.style.display='block';
  document.getElementById('dxfDosyaAd').textContent=fname+' - '+dxfDelikler.length+' delik';
  dxfListeRender();
}

function dxfListeRender(){
  var liste=document.getElementById('dxfDelikListe');
  if(!liste)return;
  var secililer=dxfDelikler.filter(function(d){return d.sec;});
  var h='';
  dxfDelikler.forEach(function(d,i){
    var secSira=secililer.indexOf(d);
    var rozet=d.sec?(secSira===0?'<span style=\'background:var(--ac);color:#000;padding:1px 6px;border-radius:8px;font-size:0.7em;font-weight:700\'>REF (0,0)</span>':'<span style=\'background:var(--ac4);color:#fff;padding:1px 6px;border-radius:8px;font-size:0.7em\'>'+(secSira+1)+'. delik</span>'):'';
    h+='<div onclick=\'dxfTikla('+i+')\' style=\'display:flex;align-items:center;gap:10px;padding:10px;background:'+(d.sec?'#1e3a5f':'#0f172a')+';border:1px solid '+(d.sec?'var(--ac)':'#1f2937')+';border-radius:8px;margin-bottom:6px;cursor:pointer\'>';
    h+='<div style=\'width:22px;height:22px;border-radius:5px;border:2px solid '+(d.sec?'var(--ac)':'#475569')+';background:'+(d.sec?'var(--ac)':'transparent')+';display:flex;align-items:center;justify-content:center;color:#000;font-weight:700;font-size:0.8em\'>'+(d.sec?'✓':'')+'</div>';
    h+='<div style=\'flex:1\'><b>Delik '+d.no+'</b> <span style=\'color:#94a3b8\'>Ø'+d.cap.toFixed(0)+'mm</span><div style=\'font-size:0.78em;color:#64748b\'>X='+d.x.toFixed(1)+'  Y='+d.y.toFixed(1)+'</div></div>';
    h+=rozet+'</div>';
  });
  liste.innerHTML=h;
  document.getElementById('dxfSeciliSayi').textContent=secililer.length;
}

function dxfTikla(i){
  dxfDelikler[i].sec=!dxfDelikler[i].sec;
  dxfListeRender();
}

function dxfTemizle(){
  dxfDelikler.forEach(function(d){d.sec=false;});
  dxfListeRender();
}

// Seçili delikleri B0 veya B180 operasyonuna ekle
function dxfOpEkle(){
  var secililer=dxfDelikler.filter(function(d){return d.sec;});
  if(secililer.length===0){toast('⚠️ Önce delik seç','warn');return;}
  var tip=document.getElementById('dxfTip').value||'tarama';
  var tr=document.getElementById('dxfYon').value||'b0';
  var der=parseFloat(document.getElementById('dxfDer').value)||40;
  // İlk seçilen = referans (0,0)
  var ref=secililer[0];
  oId++;gId++;
  var devVarsayilanD=(tip==='final'||tip==='kaba'||tip==='rayba')?1000:1800;
  var ilrVarsayilanD=(tip==='final'||tip==='kaba'||tip==='rayba')?100:3000;
  var op=mkop(oId,tip,tr,1,devVarsayilanD,ilrVarsayilanD,(tr==='b180'?'B180 ':'B0 ')+(TL[tip]||tip)+' T1');
  op.gruplar=[];
  secililer.forEach(function(d,idx){
    gId++;
    var g=mkgrup(gId);
    g.ad='Delik '+(idx+1);
    if(idx===0){
      g.diag=0; g.yF=0; // referans
    } else {
      var dx=d.x-ref.x, dy=d.y-ref.y;
      g.diag=Math.round(Math.sqrt(dx*dx+dy*dy)*1000)/1000;
      g.yF=Math.round(dy*1000)/1000;
    }
    // Çapları DXF'ten
    g.b0c=d.cap; g.b180c=d.cap;
    // Derinliği yöne göre uygula
    if(tr==='b0'){g.b0d=der;}else{g.b180d=der;}
    op.gruplar.push(g);
  });
  // İlk deliğin çapını operasyon seviyesine de yaz (matkap/diş/havşa çapı için başlangıç)
  if(ref.cap){op.dCap=ref.cap; op.hCap=ref.cap;}
  // Matkap/diş/havşa derinliği (operasyon seviyesi)
  op.dDer=der; op.hDerB0=der; op.hDerB180=der;
  O.push(op);
  toast('✅ '+secililer.length+' delik '+(tr==='b180'?'B180':'B0')+' '+(TL[tip]||tip)+' operasyonuna eklendi','');
  // Seçimi temizle (sonraki grup için)
  dxfTemizle();
  renderO();
  goTab(2); // Operasyon sekmesine geç ki eklenen görünsün
}

function v3dSahneKur(objs,fname){
  v3d.objs=objs.map(function(o,i){return Object.assign({},o,{id:i,sel:false,selMod:null});});
  v3d.sec=[];
  // Merkezi bul, scale ve kamera ayarla
  if(objs.length>0){
    var xs=objs.map(function(o){return o.x;}),ys=objs.map(function(o){return o.y;});
    var cx=(Math.min.apply(null,xs)+Math.max.apply(null,xs))/2;
    var cy=(Math.min.apply(null,ys)+Math.max.apply(null,ys))/2;
    var rng=Math.max(Math.max.apply(null,xs)-Math.min.apply(null,xs),Math.max.apply(null,ys)-Math.min.apply(null,ys),100);
    v3d.panX=-cx;v3d.panY=-cy;
    v3d.scale=200/rng;
    v3d.rotX=0.5;v3d.rotY=0.3;
  }
  document.getElementById('v3dViewCard').style.display='block';
  document.getElementById('v3dStat').textContent=objs.length+' obje | '+fname;
  document.getElementById('v3dSecKart').style.display='none';
  v3dSekmeAc();
  v3dDraw();
  toast('✅ '+fname+' | '+objs.length+' silindir');
}

// 3D → 2D projeksiyon (izometrik benzeri)
function v3dProject(x,y,z){
  var cx=Math.cos(v3d.rotY),sx=Math.sin(v3d.rotY);
  var cy2=Math.cos(v3d.rotX),sy2=Math.sin(v3d.rotX);
  // Y ekseni rotasyon
  var x2=x*cx+z*sx;
  var z2=-x*sx+z*cx;
  // X ekseni rotasyon
  var y2=y*cy2-z2*sy2;
  var z3=y*sy2+z2*cy2;
  var sc=v3d.scale/(1+z3*0.001+0.5);
  var cv=document.getElementById('v3dCanvas');
  var w=cv?cv.width:300,h=cv?cv.height:200;
  return{
    px:w/2+x2*sc+v3d.ox,
    py:h/2-y2*sc+v3d.oy,
    z:z3,sc:sc
  };
}

function v3dDraw(){
  var cv=document.getElementById('v3dCanvas');if(!cv)return;
  var newW=cv.offsetWidth||320;
  if(cv.width!==newW){cv.width=newW;cv.height=Math.round(newW*0.62);}
  var ctx=cv.getContext('2d');
  ctx.clearRect(0,0,cv.width,cv.height);

  // Arka plan grid
  ctx.strokeStyle='#0d1e30';ctx.lineWidth=0.5;
  for(var gx=0;gx<cv.width;gx+=30){ctx.beginPath();ctx.moveTo(gx,0);ctx.lineTo(gx,cv.height);ctx.stroke();}
  for(var gy=0;gy<cv.height;gy+=30){ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(cv.width,gy);ctx.stroke();}

  // Eksenler
  var o=v3dProject(0,0,0),ax=v3dProject(50,0,0),ay=v3dProject(0,50,0),az=v3dProject(0,0,50);
  [[ax,'#ff4444','X'],[ay,'#44ff44','Y'],[az,'#4488ff','Z']].forEach(function(e){
    ctx.strokeStyle=e[1];ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(o.px,o.py);ctx.lineTo(e[0].px,e[0].py);ctx.stroke();
    ctx.fillStyle=e[1];ctx.font='10px monospace';ctx.fillText(e[2],e[0].px+3,e[0].py-3);
  });

  // Z'ye göre sırala (arkadakiler önce)
  var sorted=v3d.objs.slice().sort(function(a,b){
    var pa=v3dProject(a.x+v3d.panX,a.z/2,a.y+v3d.panY);
    var pb=v3dProject(b.x+v3d.panX,b.z/2,b.y+v3d.panY);
    return pa.z-pb.z;
  });

  sorted.forEach(function(o){
    var top=v3dProject(o.x+v3d.panX,o.z/2+o.h/2,o.y+v3d.panY);
    var bot=v3dProject(o.x+v3d.panX,o.z/2-o.h/2,o.y+v3d.panY);
    var r=Math.max(3,o.cap/2*top.sc);
    var selClr=o.sel?(o.selMod==='b0'?'#00e5ff':o.selMod==='b180'?'#a78bfa':'#00ff88'):null;
    var baseClr=selClr||'#00e5ff';
    var fillClr=selClr?selClr+'33':'#00e5ff11';

    // Silindir gövdesi (üst-alt elips bağlantısı)
    ctx.strokeStyle=baseClr+'66';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(top.px-r,top.py);ctx.lineTo(bot.px-r,bot.py);ctx.stroke();
    ctx.beginPath();ctx.moveTo(top.px+r,top.py);ctx.lineTo(bot.px+r,bot.py);ctx.stroke();

    // Alt elips
    ctx.beginPath();ctx.ellipse(bot.px,bot.py,r,r*0.3,0,0,Math.PI*2);
    ctx.fillStyle=fillClr;ctx.fill();
    ctx.strokeStyle=baseClr+'44';ctx.stroke();

    // Üst elips
    ctx.beginPath();ctx.ellipse(top.px,top.py,r,r*0.3,0,0,Math.PI*2);
    ctx.fillStyle=selClr?selClr+'55':'#00e5ff22';ctx.fill();
    ctx.strokeStyle=selClr||'#00e5ff';ctx.lineWidth=selClr?2:1;ctx.stroke();

    // Merkez nokta
    ctx.beginPath();ctx.arc(top.px,top.py,3,0,Math.PI*2);
    ctx.fillStyle=selClr||'#00e5ff';ctx.fill();

    // Çap etiketi
    if(r>12){
      ctx.fillStyle=selClr||'#94a3b8';ctx.font='9px monospace';ctx.textAlign='center';
      ctx.fillText('Ø'+Math.round(o.cap*10)/10,top.px,top.py-r-4);
    }
    ctx.textAlign='left';
  });
}

// Mouse olayları
function v3dMD(e){v3d.isDrag=true;v3d.isRightDrag=e.button===2;v3d.dragDist=0;v3d.lastMX=e.clientX;v3d.lastMY=e.clientY;}
function v3dMM(e){
  if(!v3d.isDrag)return;
  var dx=e.clientX-v3d.lastMX,dy=e.clientY-v3d.lastMY;
  v3d.dragDist+=Math.abs(dx)+Math.abs(dy);
  if(v3d.isRightDrag){v3d.ox+=dx;v3d.oy+=dy;}
  else{v3d.rotY+=dx*0.008;v3d.rotX=Math.max(-1.4,Math.min(1.4,v3d.rotX+dy*0.008));}
  v3d.lastMX=e.clientX;v3d.lastMY=e.clientY;
  v3dDraw();
}
function v3dMU(e){
  if(v3d.isDrag&&v3d.dragDist<6){
    if(e.button===0)v3dTikla(e,false);
    else if(e.button===2)v3dTikla(e,true);
  }
  v3d.isDrag=false;
}
function v3dWheel(e){e.preventDefault();v3d.scale=Math.max(0.1,v3d.scale*(e.deltaY>0?0.9:1.1));v3dDraw();}

function v3dTikla(e,kaldir){
  var cv=document.getElementById('v3dCanvas');if(!cv)return;
  var rect=cv.getBoundingClientRect();
  var mx=e.clientX-rect.left,my=e.clientY-rect.top;
  var best=null,bestD=999;
  v3d.objs.forEach(function(o){
    var p=v3dProject(o.x+v3d.panX,o.z/2+o.h/2,o.y+v3d.panY);
    var r=Math.max(8,o.cap/2*p.sc);
    var d=Math.hypot(p.px-mx,p.py-my);
    if(d<r+10&&d<bestD){bestD=d;best=o;}
  });
  if(!best)return;
  if(kaldir){
    best.sel=false;best.selMod=null;
    v3d.sec=v3d.sec.filter(function(s){return s.id!==best.id;});
  } else {
    if(best.sel)return;
    best.sel=true;best.selMod=v3d.mod;
    var refX=parseFloat(document.getElementById('v3dRefX').value)||0;
    var refY=parseFloat(document.getElementById('v3dRefY').value)||0;
    var x=best.x-refX,y=best.y-refY;
    v3d.sec.push({id:best.id,tip:v3d.mod,cap:best.cap,x:fm(x),y:fm(y),
      diag:fm(Math.sqrt(x*x+y*y)),yF:fm(Math.abs(y)),
      derinlik:(best.derinlik>0?best.derinlik:(v3d.mod==='b0'?89:106)),
      ad:'Ø'+fm(best.cap)+' '+(v3d.mod==='b0'?'B0':'B180')});
    toast('✅ '+v3d.sec[v3d.sec.length-1].ad+' seçildi');
  }
  v3dDraw();v3dRenderSec();
  document.getElementById('v3dSecKart').style.display=v3d.sec.length?'block':'none';
}

function v3dSetMod(m){
  v3d.mod=m;
  var renk={b0:'var(--ac)',b180:'var(--ac4)',tarama:'var(--ac3)'};
  var bilgi={b0:'Tıkla → B0 deliği. Sağ tık → kaldır.',b180:'Tıkla → B180 deliği. Sağ tık → kaldır.',tarama:'Tıkla → Yüzey tarama bölgesi.'};
  ['B0','B180','Tar'].forEach(function(t){
    var mm=t==='B0'?'b0':t==='B180'?'b180':'tarama';
    var el=document.getElementById('v3dMod'+t);if(!el)return;
    el.style.background=mm===m?(mm==='b0'?'var(--ac)':mm==='b180'?'var(--ac4)':'var(--ac3)'):'transparent';
    el.style.color=mm===m?'#000':renk[mm];
  });
  document.getElementById('v3dModBilgi').textContent=bilgi[m]||'';
}

function v3dRenderSec(){
  var el=document.getElementById('v3dSecListe');
  document.getElementById('v3dSayi').textContent=v3d.sec.length;
  if(!v3d.sec.length){el.innerHTML='<div class="info">Seçim yok</div>';return;}
  var refX=parseFloat(document.getElementById('v3dRefX').value)||0;
  var refY=parseFloat(document.getElementById('v3dRefY').value)||0;
  el.innerHTML=v3d.sec.map(function(s,i){
    var o=v3d.objs.find(function(x){return x.id===s.id;});
    var x=o?o.x-refX:parseFloat(s.x);var y=o?o.y-refY:parseFloat(s.y);
    s.diag=fm(Math.sqrt(x*x+y*y));s.yF=fm(Math.abs(y));
    var clr=s.tip==='b0'?'var(--ac)':s.tip==='b180'?'var(--ac4)':'var(--ac3)';
    return '<div class="item" style="margin-bottom:6px;padding:8px;border-left:3px solid '+clr+'">'+
      '<div style="display:flex;justify-content:space-between">'+
        '<span style="font-size:0.82em;font-weight:700;color:var(--ac2)">'+s.ad+'</span>'+
        '<button onclick="v3dSil('+i+')" style="background:none;border:none;color:#ff6666;cursor:pointer;font-size:1em">✕</button>'+
      '</div>'+
      '<div style="font-size:0.74em;color:var(--tx2)">Diag:'+s.diag+' | YF:'+s.yF+' | Ø'+s.cap+'mm</div>'+
      '<div style="display:flex;gap:4px;margin-top:5px">'+
        '<input type="number" value="'+s.derinlik+'" style="width:60px;padding:4px;background:var(--bg3);border:1px solid var(--bd);color:var(--tx);border-radius:4px;font-size:0.78em;outline:none" onchange="v3d.sec['+i+'].derinlik=parseFloat(this.value)" title="Derinlik (mm)">'+
        '<select style="flex:1;padding:4px;background:var(--bg3);border:1px solid var(--bd);color:var(--tx);border-radius:4px;font-size:0.76em;outline:none" onchange="v3dSecTip('+i+',this.value)">'+
          '<option value="b0"'+(s.tip==='b0'?' selected':'')+'>B0 Delik</option>'+
          '<option value="b180"'+(s.tip==='b180'?' selected':'')+'>B180 Delik</option>'+
          '<option value="tarama"'+(s.tip==='tarama'?' selected':'')+'>Yüzey Tarama</option>'+
        '</select>'+
      '</div>'+
    '</div>';
  }).join('');
}

function v3dSil(i){
  var s=v3d.sec[i];
  var o=v3d.objs.find(function(x){return x.id===s.id;});
  if(o){o.sel=false;o.selMod=null;}
  v3d.sec.splice(i,1);v3dDraw();v3dRenderSec();
  document.getElementById('v3dSecKart').style.display=v3d.sec.length?'block':'none';
}

function v3dSecTip(i,t){
  v3d.sec[i].tip=t;
  var o=v3d.objs.find(function(x){return x.id===v3d.sec[i].id;});
  if(o)o.selMod=t;
  v3dDraw();v3dRenderSec();
}

function v3dTemizle(){
  v3d.objs.forEach(function(o){o.sel=false;o.selMod=null;});
  v3d.sec=[];v3dDraw();v3dRenderSec();
  document.getElementById('v3dSecKart').style.display='none';
}

function v3dGrubEkle(){
  if(!v3d.sec.length){toast('Seçim yok!','err');return;}
  var eklenen=0;
  v3d.sec.filter(function(s){return s.tip!=='tarama';}).forEach(function(s){
    G.push({id:gId++,ad:s.ad,
      diag:parseFloat(s.diag)||0,yF:parseFloat(s.yF)||0,
      b0c:s.tip==='b0'?parseFloat(s.cap)||79:79,
      b0d:s.tip==='b0'?s.derinlik:89,
      b180c:s.tip==='b180'?parseFloat(s.cap)||79:79,
      b180d:s.tip==='b180'?s.derinlik:106});
    eklenen++;
  });
  toast('✅ '+eklenen+' delik grubu eklendi!');
  updateStats();goTab(2);
}


