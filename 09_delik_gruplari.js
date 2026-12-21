// ===== DELİK GRUPLARI =====
function delikTab(n){
  var p0=document.getElementById('delikPane0');if(p0)p0.style.display='block';
  var tg=document.getElementById('dtabG');if(tg)tg.className='ctab on';
}



// Y farkı değişken numarası - kalıcı mod (#998) veya normal (#3,#25..)
function yFarkVar(num){
  var kalici=document.getElementById('yKalici')&&document.getElementById('yKalici').checked;
  if(kalici){
    var km={2:998,3:997,4:996,5:995,6:994,7:993,8:992};
    return km[num]||998;
  }
  var nm={2:3,3:25,4:26,5:27};
  return nm[num]||3;
}


function yFarkInputHtml(g,gi,oid,gid){
  var ykM=document.getElementById('yKalici')&&document.getElementById('yKalici').checked;
  var h='<div class="rf"><label>Y Farkı</label><input type="number" value="'+(g.yF||0)+'" step="0.001" onchange="grupSet('+oid+','+gid+',\'yF\',parseFloat(this.value))"></div>';
  if(ykM&&gi>0){
    var kVars=['998','997','996','995','994','993','992'];
    var selV=g.yVarSec||'#998';
    var optH=kVars.map(function(vv){var val='#'+vv;return '<option value="'+val+'"'+(selV===val?' selected':'')+'>#'+vv+'</option>';}).join('');
    h+='<div class="rf"><label>Kalıcı Değişken</label><select onchange="grupSet('+oid+','+gid+',\'yVarSec\',this.value)">'+optH+'</select></div>';
  }
  return h;
}


// Eğimli yüzey tarama - HEDEFE KILITLI: referans yol noktaları (fazlalık + takım yarıçapı dahil)
// ölçülen Y farkına göre G54 sıfırı etrafında döndürülür. Açı fonksiyonu yok, sadece SQRT.
function egNum(op, k, def) {
  var val = op && op[k];
  return (val !== undefined && val !== null && val !== '' && !isNaN(parseFloat(val)))
    ? parseFloat(val)
    : def;
}

// Güvenlik payı (#6) kutusu - operasyon bazlı (op.tEmn), yoksa genel ayar (vEmn)
function guvenlikPayiHtml(op,oid){
  var gEl=document.getElementById('vEmn');
  var def=gEl&&gEl.value!==''?parseFloat(gEl.value):2;
  var val=op.tEmn!=null&&!isNaN(op.tEmn)?op.tEmn:def;
  return '<div class="row2"><div class="rf"><label>Güvenlik Payı (mm) #6</label><input type="number" value="'+val+'" step="0.1" min="0" onchange="oSet('+oid+',\'tEmn\',parseFloat(this.value))"></div></div>';
}

function egKademeEkle(opId) {
  var op = O.find(function(o) { return o.id === parseInt(opId, 10); });
  if (!op) return;
  if (!op.egKademeler) op.egKademeler = [];
  var son = op.egKademeler.length > 0 ? op.egKademeler[op.egKademeler.length - 1] : null;
  var sonDer = son ? egNum(son, 'der', egNum(op, 'egDer', 30)) : egNum(op, 'egDer', 30);
  var sonOff = son ? egNum(son, 'zOff', egNum(op, 'ytZOfset', 0)) : egNum(op, 'ytZOfset', 0);
  op.egKademeler.push({ zOff: sonOff, der: sonDer });
  renderO();
}

function egKademeSil(opId, idx) {
  var op = O.find(function(o) { return o.id === parseInt(opId, 10); });
  if (!op || !op.egKademeler) return;
  op.egKademeler.splice(idx, 1);
  renderO();
}

function egKademeSet(opId, idx, field, val) {
  var op = O.find(function(o) { return o.id === parseInt(opId, 10); });
  if (!op || !op.egKademeler || !op.egKademeler[idx]) return;
  if (typeof field === 'number') {
    op.egKademeler[idx].der = isNaN(field) ? 0 : field;
  } else {
    op.egKademeler[idx][field] = isNaN(val) ? 0 : val;
  }
  renderO();
}

function egimliPanelHtml(op, oid) {
  function f(lbl, key, val, st) {
    var cur = (op[key] !== undefined && op[key] !== null && op[key] !== '') ? op[key] : val;
    return '<div class="rf"><label>' + lbl + '</label><input type="number" value="' + cur + '" step="' + (st || '0.001') + '" onchange="oSet(' + oid + ',\'' + key + '\',parseFloat(this.value)||0)"></div>';
  }

  var h = '<div class="sep"></div><div class="lbl">EĞİMLİ YÜZEY ZİKZAK TARAMA (HEDEFE KİLİTLİ)</div>';
  h += '<div class="row2">' + f('Ölçülen Y Farkı (#3)', 'egYfark', 0) + f('Delikler Arası Mesafe (#181)', 'egMesafe', 420) + '</div>';
  h += '<div class="row2">' + f('Ref. Y Farkı (#180)', 'egRefYF', 0.022) + '<div class="rf"></div></div>';
  h += '<div class="row2">' + f('Ref. Başlangıç X (#182)', 'egRefBasX', 254.027) + f('Ref. Başlangıç Y (#183)', 'egRefBasY', 98.704) + '</div>';
  h += '<div class="row2">' + f('Ref. Bitiş X (#184)', 'egRefBitX', 473.537) + f('Ref. Bitiş Y (#185)', 'egRefBitY', 99.658) + '</div>';
  h += '<div class="row2">' + f('1. Kademe Z Derinlik (#160)', 'egDer', 30, '0.1') + f('1. Kademe Z Ofset (#170)', 'ytZOfset', 0) + '</div>';
  h += '<div class="row2">' + f('İlerleme F', 'egFeed', 3000, '100') + '<div class="rf" style="justify-content:flex-end"><label>&nbsp;</label><button class="btn o sm" style="width:100%" onclick="egKademeEkle(' + oid + ')">+ Z Kademesi Ekle</button></div></div>';

  if (op.egKademeler && op.egKademeler.length > 0) {
    op.egKademeler.forEach(function(kd, ki) {
      h += '<div style="background:var(--bg2);border:1px solid var(--br);border-radius:6px;padding:6px 8px;margin-bottom:6px">';
      h += '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">';
      h += '<span style="font-size:11px;font-weight:700;color:var(--ac3)">↳ ' + (ki + 2) + '. Kademe (Aynı Eğimli Hat / Farklı Z)</span>';
      h += '<button style="background:transparent;border:1px solid #f8514944;color:#f85149;border-radius:3px;padding:1px 6px;font-size:10px;cursor:pointer" onclick="egKademeSil(' + oid + ',' + ki + ')">✕</button>';
      h += '</div><div class="row2">';
      h += '<div class="rf"><label>Z Ofset (#170, mm)</label><input type="number" value="' + egNum(kd, 'zOff', 0) + '" step="0.001" onchange="egKademeSet(' + oid + ',' + ki + ',\'zOff\',parseFloat(this.value)||0)"></div>';
      h += '<div class="rf"><label>Z Derinlik (#160, mm)</label><input type="number" value="' + egNum(kd, 'der', 30) + '" step="0.1" onchange="egKademeSet(' + oid + ',' + ki + ',\'der\',parseFloat(this.value)||0)"></div>';
      h += '</div></div>';
    });
  }
  return h;
}

function egimliZikzakKod(op, isB180) {
  var v      = getV();
  var feed   = egNum(op, 'egFeed', op.ilr || 3000);
  var paso   = egNum(op, 'egPaso', 1);
  var baseOff = egNum(op, 'ytZOfset', 0);
  var baseDer = egNum(op, 'egDer', 30);
  var yon    = isB180 ? 'B180' : 'B0';
  var nSayac = isB180 ? 200 : 100;

  var kademeler = [{ zOff: baseOff, der: baseDer }];
  if (op.egKademeler && op.egKademeler.length > 0) {
    op.egKademeler.forEach(function(k) {
      kademeler.push({
        zOff: egNum(k, 'zOff', 0),
        der:  egNum(k, 'der', baseDer)
      });
    });
  }

  function xE(val) { return isB180 ? '[#103 - ' + val + ']' : val; }
  var rBase    = isB180 ? '#112' : '#115';
  var gRef     = isB180 ? '#114' : '#116';
  var boyRef   = '#8';
  var tabanRef = '#6';

  var s = '(--- HEDEFE KILITLI PARCA VE REFERANS DEGISKENLERI ---)\n';
  s += '#3 = '   + egNum(op, 'egYfark', 0)         + '             (OLCULEN Y FARKI - HER PARCADA)\n';
  s += '#181 = ' + egNum(op, 'egMesafe', 420)      + '           (MERKEZ DELIK G54 0 - IKINCI DELIK MESAFESI)\n';
  s += '#180 = ' + egNum(op, 'egRefYF', 0.022)     + '         (REFERANS NOKTALARIN OLCULDUGU Y FARKI)\n';
  s += '#182 = ' + egNum(op, 'egRefBasX', 254.027) + '       (REF BASLANGIC X - B0)\n';
  s += '#183 = ' + egNum(op, 'egRefBasY', 98.704)  + '        (REF BASLANGIC Y)\n';
  s += '#184 = ' + egNum(op, 'egRefBitX', 473.537) + '       (REF BITIS X - B0)\n';
  s += '#185 = ' + egNum(op, 'egRefBitY', 99.658)  + '        (REF BITIS Y)\n';
  s += '(--- DONME: ACI FONKSIYONU YOK, SADECE SQRT ---)\n';
  s += 'IF [ABS[#3] GE #181] THEN #3000 = 1 (Y FARKI MESAFEDEN BUYUK OLAMAZ)\n';
  s += '#171 = #3 / #181                     (OLCULEN SIN)\n';
  s += '#172 = SQRT[1 - [#171 * #171]]       (OLCULEN COS)\n';
  s += '#173 = #180 / #181                   (REFERANS SIN)\n';
  s += '#174 = SQRT[1 - [#173 * #173]]       (REFERANS COS)\n';
  s += '#175 = [#171 * #174] - [#172 * #173] (DONME SIN)\n';
  s += '#176 = [#172 * #174] + [#171 * #173] (DONME COS)\n';
  s += '(--- G54 SIFIRI ETRAFINDA DONDURME - ' + yon + ' KOORDINATI ---)\n';
  s += '#190 = [#182 * #176] - [#183 * #175] (BASLANGIC X)\n';
  s += '#191 = [#182 * #175] + [#183 * #176] (BASLANGIC Y)\n';
  s += '#192 = [#184 * #176] - [#185 * #175] (BITIS X)\n';
  s += '#193 = [#184 * #175] + [#185 * #176] (BITIS Y)\n';
  s += '(HESAPLAR SONU)\n\n';
  if (v.mTip !== 'dik') {
    s += 'M11\n';
    s += 'G0 ' + yon + '.\n';
    s += 'G4 X1\n';
    s += 'M10\n';
  }
  s += 'G54\n';
  s += 'M6 T' + (op.tNo || 1) + '\n';
  s += 'G0 G90 X' + xE('#190') + ' Y#191' + (v.mW0 ? ' W0.' : '') + ' M3 S' + (op.dev || 1800) + '\n';
  s += 'G5.1 Q1\n';
  s += 'G43 H' + (op.tNo || 1) + ' Z' + gRef + '.\n';
  s += 'M8\n\n';
  s += '(EGIMLI YUZEY ZIKZAK TARAMA - ' + yon + ')\n';
  s += '#161 = ' + paso + '             (YT Z PASO MIKTARI)\n';
  s += 'G0 X' + xE('#190') + ' Y#191 Z' + gRef + '.\n\n';

  kademeler.forEach(function(kd, idx) {
    var kOff = kd.zOff;
    var kDer = kd.der;
    var kRNok;
    if (kOff !== 0) {
      var absOffK = Math.abs(kOff);
      var sgnK = kOff < 0 ? '- ' + fm(absOffK) : '+ ' + fm(absOffK);
      kRNok = isB180 ? '[#111 ' + sgnK + ' + #8 + #6]' : '[0 ' + sgnK + ' + #8 + #6]';
    } else {
      kRNok = rBase;
    }

    var nBas = nSayac;
    var nSon = nSayac + 10;
    nSayac += 20;

    s += '(--- EGIMLI ' + (idx + 1) + '. KADEME' + (kOff !== 0 ? ' [Z ofset:' + fm(kOff) + ']' : '') + ' Der:' + fm(kDer) + 'mm ---)\n';
    s += '#170 = ' + fm(kOff) + '            (YT Z OFSET)\n';
    s += '#160 = ' + fm(kDer) + '            (YT HEDEF DERINLIK)\n';
    s += '#178 = ' + kRNok + '                (AKTIF Z - R NOKTASINDAN BASLAR)\n';
    s += '#169 = [' + kRNok + ' - [' + boyRef + ' + ' + tabanRef + ' + #160 + #9]]  (HEDEF Z)\n';
    s += 'G0 Z' + kRNok + '.\n';
    s += 'N' + nBas + '\n';
    s += '  #178 = #178 - #161\n';
    s += '  IF [#178 LT #169] THEN #178 = #169\n';
    s += '  G1 X' + xE('#190') + ' Y#191 Z#178 F' + feed + '.\n';
    s += '  G1 X' + xE('#192') + ' Y#193 Z#178 F' + feed + '.\n';
    s += '  IF [#178 LE #169] GOTO ' + nSon + '\n';
    s += '  #178 = #178 - #161\n';
    s += '  IF [#178 LT #169] THEN #178 = #169\n';
    s += '  G1 X' + xE('#192') + ' Y#193 Z#178 F' + feed + '.\n';
    s += '  G1 X' + xE('#190') + ' Y#191 Z#178 F' + feed + '.\n';
    s += '  IF [#178 GT #169] GOTO ' + nBas + '\n';
    s += 'N' + nSon + '\n\n';
  });

  s += 'G0 Z' + gRef + '.\n';
  s += 'M9\n';
  return s;
}


function gVYF(gi,g){
  var yVal=g&&g.yF!==undefined?g.yF:0;
  var num=gi+1; // sıradan (delik adından değil)
  var kalici=document.getElementById('yKalici')&&document.getElementById('yKalici').checked;
  if(gi===0) return '0';
  // Kalıcı modda yF=0 olsa bile değişken kullan (köprü için)
  if(kalici) return '#'+yFarkVarNormal(num);
  if(yVal===0) return '0';
  return '#'+yFarkVarNormal(num);
}
// Normal Y farkı değişken numarası (#3,#25,#26,#27) - HEP AYNI
function yFarkVarNormal(num){
  var nm={2:3,3:25,4:26,5:27,6:24,7:18,8:19};
  return nm[num]||3;
}

// Köprü için kalıcı değişken numarası (delik sırasına göre)
function yKaliciVar(num){
  var km={2:998,3:997,4:996,5:995,6:994,7:993,8:992};
  return km[num]||998;
}

function renderG(){
  var el=document.getElementById('glist');if(!el)return;
  var farkliMod=document.getElementById('farkliCapMod')&&document.getElementById('farkliCapMod').checked;
  var yF3=parseFloat(document.getElementById('v3').value)||0;
  el.innerHTML=G.map(function(g,idx){
    var gYf=g.yF||0;
    var x=Math.sqrt(Math.max(0,g.diag*g.diag-gYf*gYf));
    return '<div class="item" draggable="true" data-gidx="'+idx+'" ondragstart="dStart(event,\'g\','+idx+')" ondragover="dOver(event,this)" ondrop="dDrop(event,\'g\','+idx+')" ondragleave="dLeave(this)">'+
      '<div class="ih"><div style="display:flex;align-items:center;gap:6px"><span class="drag-handle">⠿</span><span class="it">🔩 '+g.ad+'</span></div><button class="btn d sm ic" onclick="gSil('+g.id+')">✕</button></div>'+
      '<div class="row2">'+
        '<div class="rf"><label>Grup Adı</label><input type="text" value="'+g.ad+'" onchange="gSet('+g.id+',\'ad\',this.value)"></div>'+
        '<div class="rf"><label>Diagonal (mm)</label><input type="number" value="'+g.diag+'" step="0.001" onchange="gSet('+g.id+',\'diag\',parseFloat(this.value)||0)"></div>'+
      '<div class="rf"><label>Y Farkı (mm)</label><input type="number" value="'+(g.yF!==undefined?g.yF:yF3)+'" step="0.001" onchange="gSet('+g.id+',\'yF\',parseFloat(this.value))"></div>'+
      '<div class="rf"><label>Z Offset (mm)</label><input type="number" value="'+(g.zOff||0)+'" step="0.001" title="Sıfır noktasından Z uzaklığı" onchange="gSet('+g.id+',\'zOff\',parseFloat(this.value)||0)"></div>'+
      '</div>'+
      '<div class="info" style="font-size:0.78em;padding:4px 8px;margin-bottom:4px">X = <b style="color:var(--ac3)">'+fm(x)+'mm</b> &nbsp;|&nbsp; Y = <b style="color:var(--ac3)">'+fm(0-gYf)+'mm</b> &nbsp;<span style="color:var(--tx3)">'+(gYf===0?'Y=0':(gVYF(idx,g)+' Değişkeninden'))+'</span></div>'+
      '<div class="sep"></div>'+
      (farkliMod?'<div class="row2">'+
        '<div class="rf"><label>🔵 B0 Çap</label><input type="number" value="'+g.b0c+'" step="0.001" onchange="gSet('+g.id+',\'b0c\',parseFloat(this.value)||0)"></div>'+
        '<div class="rf"><label>🟣 B180 Çap</label><input type="number" value="'+g.b180c+'" step="0.001" onchange="gSet('+g.id+',\'b180c\',parseFloat(this.value)||0)"></div>'+
      '</div>':'<div class="info" style="font-size:0.75em;padding:4px 8px;margin-bottom:4px">Çap: <b>'+g.b0c+'mm</b></div>')+
      '<div class="row2">'+
        '<div class="rf"><label>🔵 B0 Derinlik</label><input type="number" value="'+g.b0d+'" step="0.001" onchange="gSet('+g.id+',\'b0d\',parseFloat(this.value)||0)"></div>'+
        '<div class="rf"><label>🟣 B180 Derinlik</label><input type="number" value="'+g.b180d+'" step="0.001" onchange="gSet('+g.id+',\'b180d\',parseFloat(this.value)||0)"></div>'+
        '<div class="rf"><label>🔵 B0 Z Offset</label><input type="number" value="'+(g.b0zOff||0)+'" step="0.001" onchange="gSet('+g.id+',\'b0zOff\',parseFloat(this.value)||0)"></div>'+
        '<div class="rf"><label>🟣 B180 Z Offset</label><input type="number" value="'+(g.b180zOff||0)+'" step="0.001" onchange="gSet('+g.id+',\'b180zOff\',parseFloat(this.value)||0)"></div>'+
        '<div class="row2">'+
        '<div class="rf"><label>Delta+</label><input type="number" value="'+(g.v8!=null?g.v8:10)+'" step="0.001" onchange="gSet('+g.id+',\'v8\',parseFloat(this.value)||0)"></div>'+
        '<div class="rf"><label>Delta-</label><input type="number" value="'+(g.v9!=null?g.v9:10)+'" step="0.001" onchange="gSet('+g.id+',\'v9\',parseFloat(this.value)||0)"></div>'+
        '</div>'+
        ''+
        ''+
        ''+
        ''+
        ''+
    '</div>';
  }).join('');
  updateStats();
}
function gEkle(){G.push({id:gId++,ad:'Grup '+(gId-1),diag:467,yF:60,zOff:0,b0c:79,b0d:89,b180c:79,b180d:106,v8:10,v9:10,v18:10,v19:10});renderG();updateGrupYF();}
function gSil(id){id=parseInt(id);G=G.filter(function(g){return g.id!==id;});renderG();updateGrupYF();}
function gSet(id,k,v){id=parseInt(id);var g=G.find(function(x){return x.id===id;});if(g){g[k]=v;renderG();updateGrupYF();}}
function updateGrupYF(){
  var el23=document.getElementById('grupYF23');
  var el25=document.getElementById('grupYF25');
  if(el23)el23.style.display=G.length>=3?'':'none';
  if(el25)el25.style.display=G.length>=5?'':'none';
}

