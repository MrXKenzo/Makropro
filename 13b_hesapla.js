function hesapla(){
  var v=getV();
  var hatalar=[];
  if(v.v10<=0)hatalar.push('#10 Parça genişliği 0\'dan büyük olmalı');
  if(v.v11<=0&&O.some(function(o){return o.tip==='tarama';})) hatalar.push('#11 Takım çapı 0 olamaz!');
  if(O.some(function(o){return o.tip==='tarama';})&&v.v7<=0) hatalar.push('#7 Paso 0 olamaz - sonsuz döngü oluşur!');
  else if(O.some(function(o){return o.tip==='tarama';})&&v.v7>2) hatalar.push('#7 Paso maksimum 2mm olabilir! ('+v.v7+'mm girilmiş)');
  // Takım çapı 63.5-65mm kontrolü
  if(O.some(function(o){return o.tip==='tarama';})&&v.v11>0&&(v.v11<63.5||v.v11>65)) hatalar.push('Takım çapı 63.5mm ile 65mm arasında olmalı! ('+v.v11+'mm girilmiş)');
  if(O.length===0)hatalar.push('En az bir operasyon gerekli');
  O.forEach(function(o){var n=(o.gruplar&&o.gruplar.length)?o.gruplar.length:G.length,mx=o.tip==='tarama'?3:4;if(n>mx)hatalar.push((o.ad||o.tip)+': en fazla '+mx+' delik (değişken çakışması). Operasyonu bölün.');});
  var grubsuzTipler=['durdurma','makroCagri','matkap','udrill','dis','diskalemi','fineboring','yuzeyTarama','backboring','helikal','pocket','kontur','helikalDis'];
  var grubGerekli=O.some(function(op){return grubsuzTipler.indexOf(op.tip)<0;});
  // v10: ok
  var grubGerekliV7=O.some(function(op){return op.tip==='tarama';});
  if(grubGerekliV7&&v.v7<=0)hatalar.push('#7 Paso derinliği 0\'dan büyük olmalı');
  document.getElementById('hatalist').innerHTML=hatalar.map(function(h){return '<div class="err">❌ '+h+'</div>';}).join('');
  if(hatalar.length>0){
    toast('❌ '+hatalar.length+' hata var!','err');
    var hMsg='<div class="err" style="margin-bottom:8px">❌ PROGRAM OLUŞTURULAMADI - '+hatalar.length+' HATA:</div>';
    hatalar.forEach(function(h){hMsg+='<div style="color:#ff6b6b;padding:2px 0">• '+h+'</div>';});
    var hresEl=document.getElementById('hres');
    if(hresEl)hresEl.innerHTML='<div class="card">'+hMsg+'</div>';
    var hataEl=document.getElementById('hatalist');
    if(hataEl)hataEl.innerHTML='<div class="card">'+hMsg+'</div>';
    return;
  }

  nNo=100;var sTK=-1,sTr='',ilk=true;
  var g0=G[0]||{b0d:89,b180d:106,b0c:79,b180c:79,b0zOff:0,b180zOff:0};
  var prog='%\nO'+v.mNo+'('+v.mAd+')';
  if(v.mNot)prog+=' ('+v.mNot+')';
  prog+=' (.TAP)\nG90 G80 G40\nG0 G90 G54'+(v.mTip==='dik'?'':'  W0.')+'\n\n';

  // Her grup: #200+gi*10=X, #201+gi*10=Y, #202+gi*10=B0off, #203+gi*10=B180off
  function gVX(gi){return '#'+(130+gi*6);}

  function gVY(gi){return '#'+(131+gi*6);}
  function gVOff(gi,tr){return '#'+(tr==='b0'?132+gi*6:133+gi*6);}
  function gVPas(gi,tr){return '#'+(tr==='b0'?134+gi*6:135+gi*6);}
  // Delik bazli derinlik degiskeni: 1. delik #4/#5, 2+ delikler bos #152+ blok (ve tasma olursa #198/#199)
  var _ekDerPool=[152,153,154,155,156,157,158,159,198,199,113,118,121,122,129];
  function gVDer(gi,tr){
    if(gi<=0)return tr==='b180'?'#5':'#4';
    var idx=(gi-1)*2+(tr==='b180'?1:0);
    return '#'+(_ekDerPool[idx]!=null?_ekDerPool[idx]:(152+idx));
  }
  // Z = [R - [#8 + #6 + derinlik + #9]] : hedef Z, R noktasından türetilir (#6 görünür)
  function zR(r,d){return '['+r+' - [#8 + #6 + '+d+' + #9]]';}
  // B180 R tabanı: op.zOff varsa #112 yeniden tanımlıdır, o yüzden açık ifade kullan
  function r180(op){return ((parseFloat(op.zOff)||0)!==0&&op.tip!=='egimli')?'[#111 + #8 + #6]':'#112';}
  // #6 (guvenlik payi) ve #8+#9 sayisal degerleri - tur/paso sayilari icin (yH ile ayni kaynak)
  function opE(op){var v=getV();return (op.tEmn!=null&&!isNaN(op.tEmn))?parseFloat(op.tEmn):(parseFloat(v.emn)||2);}
  function d89(op){var v=getV();var g=(op.grupId>0?G.find(function(x){return x.id===op.grupId;}):null)||G[0];var a=(g&&g.v8!=null)?g.v8:(op.v8!=null?op.v8:v.v8);var b=(g&&g.v9!=null)?g.v9:(op.v9!=null?op.v9:v.v9);return (parseFloat(a)||0)+(parseFloat(b)||0);}

  function yH(op){
    var ek1d=op.ek1Diag||0,ek1y=op.ek1YF||0,ek2d=op.ek2Diag||0,ek2y=op.ek2YF||0;
    var ek3d=op.ek3Diag||0,ek3y=op.ek3YF||0,ek4d=op.ek4Diag||0,ek4y=op.ek4YF||0;
    var ek5d=op.ek5Diag||0,ek5y=op.ek5YF||0,ek6d=op.ek6Diag||0,ek6y=op.ek6YF||0;
    var g0=(op.grupId>0?G.find(function(g){return g.id===op.grupId;}):null)||G[0]||{b0d:89,b180d:106,b0c:79,b180c:79,b0zOff:0,b180zOff:0};
    var s='(HESAPLAR)\n';
    s+='#1 = #999              (ABSOLUTE Z)\n';
    // #3 Y FARKI - delik grubu varsa grup yazar
    // #3 Y FARKI - her operasyon kendi bölümünden alır
    // Ek delik Y farklarını #3'ün altına yaz
    if(v.v36)s+='#36 = '+v.v36+'             (EK DEL.1 Y FARKI)\n';
    if(v.v37)s+='#37 = '+v.v37+'             (EK DEL.2 Y FARKI)\n';
    if(v.v38)s+='#38 = '+v.v38+'             (EK DEL.3 Y FARKI)\n';
    if(v.v39)s+='#39 = '+v.v39+'             (EK DEL.4 Y FARKI)\n';
    if(v.v41)s+='#41 = '+v.v41+'             (EK DEL.5 Y FARKI)\n';
    if(v.v43)s+='#43 = '+v.v43+'             (EK DEL.6 Y FARKI)\n';

    // #6 artık op.zOff'tan yazılıyor
    if(op.tip==='tarama')s+='#7 = '+(op.tPaso||v.v7)+'               (PASO)\n';
    if(op.tip==='helikal')s+='#7 = '+(op.hkPas||2)+'               (HELIS PASO)\n';
    if(op.tip!=='havsa')s+='#8 = '+((g0&&g0.v8!=null)?g0.v8:(op.v8!=null?op.v8:v.v8))+'              (B0 DELTA +)\n';
    if(op.tip!=='havsa')s+='#9 = '+((g0&&g0.v9!=null)?g0.v9:(op.v9!=null?op.v9:v.v9))+'              (B0 DELTA -)\n';
    if(op.tr==='b180')s+='#10 = '+v.v10+'            (PARCA GENISLIGI)\n';
    if(op.tip==='tarama'||op.tip==='helikal')s+='#11 = '+(op.tCap||(op.tip==='helikal'&&op.hkTkCap)||v.v11)+'           (TAKIM CAPI)\n';
    if(op.tip==='havsa'){
      s+='#13 = '+(op.hCap||v.v13)+'           (HAVSA UST CAPI)\n';
      s+='#14 = '+(op.hTCap||v.v14)+'            (HAVSA TAKIM CAPI)\n';
      s+='#22 = '+(op.hKoseR!=null?op.hKoseR:v.v21)+'            (HAVSA ELMAS/KOSE RADYUS)\n';
      if(op.havsaMod==='heliselKonik')s+='#23 = '+(op.hDipCap||0)+'            (HAVSA DIP DELIK CAPI)\n';
      if(op.tr==='b0')s+='#15 = '+(op.hDerB0||v.v15)+'            (HAVSA DER. B0)\n';
      else s+='#16 = '+(op.hDerB180||v.v16)+'            (HAVSA DER. B180)\n';
      s+='#17 = '+(op.hPaso||v.v17)+'            (HAVSA PASO)\n';
    }
    // #9 için kontrol kaldırıldı
    // #9 B180 için aynı
    if(v.mTip!=='dik'&&op.tr==='b180'){
      if(v.mMarka==='doosan'){
        s+='#101 = #5221            (G54 X OFFSET)\n';
        s+='#103 = 0 - [#101 * 2]  (B180 X BAZI - DOOSAN)\n';
      } else {
        s+='#100 = '+v.mX+'        (MAKINA X SIFIRI)\n';
        s+='#101 = #5221            (G54 X OFFSET)\n';
        s+='#102 = #100 + #101      (TOPLAM X OFFSET)\n';
        s+='#103 = 0 - [#102 * 2]  (B180 X BAZI)\n';
      }
      s+='#110 = '+v.mZ+' + #1     (KURULUM Z)\n';
      s+='#111 = #10 - [2 * #110] (TEMEL DEGER)\n';
    }
    if(v.mTip!=='dik'&&op.tr==='b180')s+='#114 = #111 + '+fm(v.v116)+'       (B180 GUVENLI DUZLEM)\n';
    s+='#6 = '+((op.tEmn!=null&&!isNaN(op.tEmn))?op.tEmn:v.emn)+'               (GUVENLI PAY)\n';
    if(op.tip==='egimli')s+='#170 = '+(parseFloat(op.ytZOfset)||0)+'             (YT Z OFSET)\n';
    if(op.tr==='b0'){
      if(op.tip==='egimli')s+='#115 = #8 + #6 + #170      (B0 R NOKTASI)\n';
      else s+='#115 = #8 + #6             (B0 R NOKTASI)\n';
    }
    s+='#116 = '+fm(v.v116)+'           (GUVENLI DUZLEM)\n';

    if(op.ekD1 && v.v26>0){
      s+='#26 = '+v.v26+'              (EK DEL.1 DIAGONAL)\n';
      s+='#36 = '+v.v36+'              (EK DEL.1 Y FARKI)\n';
      s+='#131 = SQRT[#26*#26 - #36*#36]  (EK DEL.1 X)\n';
      s+='#132 = 0 - #36               (EK DEL.1 Y)\n';
    }
    if(op.ekD2 && v.v27>0){
      s+='#27 = '+v.v27+'              (EK DEL.2 DIAGONAL)\n';
      s+='#37 = '+v.v37+'              (EK DEL.2 Y FARKI)\n';
      s+='#133 = SQRT[#27*#27 - #37*#37]  (EK DEL.2 X)\n';
      s+='#134 = 0 - #37               (EK DEL.2 Y)\n';
    }
    if(op.ekD3 && v.v28>0){
      s+='#28 = '+v.v28+'              (EK DEL.3 DIAGONAL)\n';
      s+='#38 = '+v.v38+'              (EK DEL.3 Y FARKI)\n';
      s+='#135 = SQRT[#28*#28 - #38*#38]  (EK DEL.3 X)\n';
      s+='#136 = 0 - #38               (EK DEL.3 Y)\n';
    }
    if(op.ekD4 && v.v29>0){
      s+='#29 = '+v.v29+'              (EK DEL.4 DIAGONAL)\n';
      s+='#39 = '+v.v39+'              (EK DEL.4 Y FARKI)\n';
      s+='#137 = SQRT[#29*#29 - #39*#39]  (EK DEL.4 X)\n';
      s+='#138 = 0 - #39               (EK DEL.4 Y)\n';
    }
    if(op.ekD5 && v.v40>0){
      s+='#40 = '+v.v40+'              (EK DEL.5 DIAGONAL)\n';
      s+='#41 = '+v.v41+'              (EK DEL.5 Y FARKI)\n';
      s+='#141 = SQRT[#40*#40 - #41*#41]  (EK DEL.5 X)\n';
      s+='#142 = 0 - #41               (EK DEL.5 Y)\n';
    }
    if(op.ekD6 && v.v42>0){
      s+='#42 = '+v.v42+'              (EK DEL.6 DIAGONAL)\n';
      s+='#43 = '+v.v43+'              (EK DEL.6 Y FARKI)\n';
      s+='#143 = SQRT[#42*#42 - #43*#43]  (EK DEL.6 X)\n';
      s+='#144 = 0 - #43               (EK DEL.6 Y)\n';
    }
    // Operasyon bazlı derinlik değişkenleri
    if(op.tip==='matkap'||op.tip==='udrill'||op.tip==='fineboring'||op.tip==='dis'||op.tip==='diskalemi'){
      // Matkap/diş - op'dan diagonal ve Y farkı al
      // Delik grubu varsa ordan al, yoksa op'tan
      var matkGrup=op.grupId>0?G.find(function(g){return g.id===op.grupId;}):G.length>0?G[0]:null;
      var mD=matkGrup?matkGrup.diag:(op.mDiag||0);
      var mY=matkGrup?matkGrup.yF:(op.mYF||0);
      // #23 kaldırıldı - matkap G83 Z offset direkt sayı kullanır
      // Matkap/udrill #130 delik sistemini kullanır, #124 sadece diğerleri için
      if(op.tip!=='matkap'&&op.tip!=='udrill'&&op.tip!=='dis'){
        s+='(=============================)\n(KOORDİNATLAR)\n(=============================)\n';
        if(mD>0){
          s+='#2 = '+mD+'             (DIAGONAL)\n';
          if(mY) s+='#3 = '+mY+'              (Y FARKI)\n';
          s+='#124 = 0 + SQRT[#2*#2 - '+(mY?'#3*#3':'0')+']  (X KOORDINAT)\n';
          s+='#125 = '+(mY?'#3':'0')+'              (Y KOORDINAT)\n';
        } else {
          s+='#124 = 0  (X KOORDINAT)\n';
          s+='#125 = 0  (Y KOORDINAT)\n';
        }
      }
      if(mD>0){
        if(op.ekD1&&ek1d){s+='#26 = '+ek1d+'              (EK DEL.1 DIAGONAL)\n';if(ek1y)s+='#36 = '+ek1y+'              (EK DEL.1 Y FARKI)\n';s+='#131 = SQRT[#26*#26 - '+(ek1y?'#36*#36':'0')+']  (EK DEL.1 X)\n#132 = '+(ek1y?'0 - #36':'0')+'               (EK DEL.1 Y)\n';}
        if(op.ekD2&&ek2d){s+='#27 = '+ek2d+'              (EK DEL.2 DIAGONAL)\n';if(ek2y)s+='#37 = '+ek2y+'              (EK DEL.2 Y FARKI)\n';s+='#133 = SQRT[#27*#27 - '+(ek2y?'#37*#37':'0')+']  (EK DEL.2 X)\n#134 = '+(ek2y?'0 - #37':'0')+'               (EK DEL.2 Y)\n';}
        if(op.ekD3&&ek3d){s+='#28 = '+ek3d+'              (EK DEL.3 DIAGONAL)\n';if(ek3y)s+='#38 = '+ek3y+'              (EK DEL.3 Y FARKI)\n';s+='#135 = SQRT[#28*#28 - '+(ek3y?'#38*#38':'0')+']  (EK DEL.3 X)\n#136 = '+(ek3y?'0 - #38':'0')+'               (EK DEL.3 Y)\n';}
        if(op.ekD4&&ek4d){s+='#29 = '+ek4d+'              (EK DEL.4 DIAGONAL)\n';if(ek4y)s+='#39 = '+ek4y+'              (EK DEL.4 Y FARKI)\n';s+='#137 = SQRT[#29*#29 - '+(ek4y?'#39*#39':'0')+']  (EK DEL.4 X)\n#138 = '+(ek4y?'0 - #39':'0')+'               (EK DEL.4 Y)\n';}
        if(op.ekD5&&ek5d){s+='#40 = '+ek5d+'              (EK DEL.5 DIAGONAL)\n';if(ek5y)s+='#41 = '+ek5y+'              (EK DEL.5 Y FARKI)\n';s+='#141 = SQRT[#40*#40 - '+(ek5y?'#41*#41':'0')+']  (EK DEL.5 X)\n#142 = '+(ek5y?'0 - #41':'0')+'               (EK DEL.5 Y)\n';}
        if(op.ekD6&&ek6d){s+='#42 = '+ek6d+'              (EK DEL.6 DIAGONAL)\n';if(ek6y)s+='#43 = '+ek6y+'              (EK DEL.6 Y FARKI)\n';s+='#143 = SQRT[#42*#42 - '+(ek6y?'#43*#43':'0')+']  (EK DEL.6 X)\n#144 = '+(ek6y?'0 - #43':'0')+'               (EK DEL.6 Y)\n';}
      }
      s+='#20 = '+fm(op.dDer)+'              (DELIK DERINLIK)\n';
    }
    if(op.tip==='fineboring'){
      s+='#22 = '+fm(op.fbQ||0.1)+'           (FINE BORING Q)\n';
    }
    if(op.tip==='diskalemi'){
      s+='#20 = '+fm(op.dDer)+'              (DIS KALEMI DERINLIK)\n';
      s+='#22 = '+fm(op.dkP)+'              (DIS KALEMI PASO)\n';
    }
    if(op.tip==='yarimC'||op.tip==='yarimU'){
      var ydTk=op.ydTkCap||v.v11;
      s+='#20 = '+fm(((op.ydCap||80)-ydTk)/2)+'          (YARIM DEL. YARI CAP - TAKIM OFSETLI)\n';
      s+='#21 = '+fm(op.ydDuz||40)+'          (YARIM DEL. DUZ KISIM)\n';
      s+='#22 = '+fm(op.ydPaso||1)+'              (YARIM DEL. PASO)\n';
      s+='#23 = '+fm(op.ydDer)+'             (YARIM DEL. DERINLIK)\n';
      s+='#24 = '+fm(ydTk)+'              (YARIM DEL. TAKIM CAPI)\n';
    }
    if(op.tip==='backboring'){
      s+='#20 = '+fm(op.bbDer||30)+'             (BACK BORING DERINLIK)\n';
      s+='#22 = '+fm(op.bbQ||0.5)+'           (BACK BORING Q)\n';
    }
    if(op.tip==='egimli'){
      if(op.tr==='b180')s+='#112 = #111 + #8 + #6 + #170 (B180 R NOKTASI)\n';
    } else if(G.length>0){
      if(op.tr==='b180'&&op.zOff!==undefined&&op.zOff!==null&&op.zOff!==''&&parseFloat(op.zOff)!==0){
        s+='#16 = '+op.zOff+'               (B180 Z OFFSET)\n';
        s+='#112 = #111 - #16 + '+v.gp+' + #6  (B180 R NOKTASI)\n';
        s+='#117 = #111 - #16 + '+v.gp+'      (B180 BASLANGIC)\n';
      }else{
        if(op.tr==='b180')s+='#112 = #111 + #8 + #6    (B180 R NOKTASI)\n';
      }
    }
    if(op.tip==='havsa'){
      s+='#126 = [[#13 - #14] * 0.5] + [#22 / 2]   (HAVSA TARAMA OFFSET)\n';
      if(op.havsaMod==='heliselKonik'){
        s+='#129 = [[#23 - #14] * 0.5] + [#22 / 2]   (HAVSA DIP BITIS YARICAPI)\n';
        s+='IF [#129 LT 0] THEN #129 = 0\n';
        if(op.tr==='b0'){
          s+='#127 = [#15 + #6] / #17 (HELISEL KONIK TUR SAYISI B0)\n';
          s+='#135 = [#126 - #129] / #127 (TUR BASINA RADYAL DARALMA B0)\n';
        }else{
          s+='#128 = [#16 + #6] / #17 (HELISEL KONIK TUR SAYISI B180)\n';
          s+='#134 = [#126 - #129] / #128 (TUR BASINA RADYAL DARALMA B180)\n';
        }
      }else{
        if(op.tr==='b0')s+='#127 = [#15 + #6] / #17 (HAVSA PASO SAYISI B0)\n';
        else s+='#128 = [#16 + #6] / #17 (HAVSA PASO SAYISI B180)\n';
      }
    }
      if((op.hDiag||0)>0){
        s+='#2 = '+op.hDiag+'             (DIAGONAL)\n';
        s+='#136 = 0 + SQRT[#2*#2 - '+(op.hYF||0)+'*'+(op.hYF||0)+']  (X KOORDINAT)\n';
        s+='#137 = '+(op.hYF||0)+'             (Y KOORDINAT)\n';
      }
    // Grup koordinat başlığı matkap/diş için zaten yazılıyor
    // Grup Y farkı değişkenleri
    var yFVars=[3,23,24,25];
    var aktifG=op.gruplar&&op.gruplar.length>0?G.filter(function(g){return op.gruplar.some(function(x){return (x.id||x)===g.id;});}):G;
// (Eski GRUP Y FARKI bloğu kaldırıldı - koordinat bloğu hallediyor)

    if(op.tip==='yuzeyTarama'){
      var tkCap = parseFloat(op.ytTkCap) || parseFloat(v.v11) || 64;
      var takimR = tkCap / 2;
      var xFazla = op.ytXFazla!=null ? parseFloat(op.ytXFazla) : 50;
      var diag1 = parseFloat(op.ytDiag) || 0;
      var yf1 = parseFloat(op.ytYF) || 0;
      var diag2 = (op.ytBitDiag!=null ? parseFloat(op.ytBitDiag) : diag1) || 0;
      var yf2 = (op.ytBitYF!=null ? parseFloat(op.ytBitYF) : (parseFloat(op.ytYBit)||0)) || 0;
      s+='#174 = '+fm(diag1)+'            (YT BASLANGIC DIAGONAL)\n';
      s+='#175 = '+fm(yf1)+'              (YT BASLANGIC Y FARKI)\n';
      s+='#176 = SQRT[[#174 * #174] - [#175 * #175]]  (YT BASLANGIC X)\n';
      s+='#179 = '+fm(diag2)+'            (YT BITIS DIAGONAL)\n';
      s+='#118 = '+fm(yf2)+'              (YT BITIS Y FARKI)\n';
      s+='#129 = SQRT[[#179 * #179] - [#118 * #118]]  (YT BITIS X)\n';
      s+='#157 = '+fm(xFazla)+'             (YT FAZLALIK PAYI - HAT BOYU BASA VE SONA)\n';
      s+='#177 = '+fm(takimR)+'             (TAKIM YARICAPI - YUZEYE DIK OFSET)\n';
      s+='#113 = SQRT[[[#129 - #176] * [#129 - #176]] + [[#118 - #175] * [#118 - #175]]]  (YT HAT UZUNLUGU)\n';
      s+='#145 = [#129 - #176] / #113  (YT HAT BIRIM X)\n';
      s+='#146 = [#118 - #175] / #113  (YT HAT BIRIM Y)\n';
      s+='IF [#118 GE #175] THEN #147 = 0 - #146  (YT DIK OFSET BIRIM X)\n';
      s+='IF [#118 LT #175] THEN #147 = #146      (YT DIK OFSET BIRIM X)\n';
      s+='IF [#118 GE #175] THEN #148 = #145      (YT DIK OFSET BIRIM Y)\n';
      s+='IF [#118 LT #175] THEN #148 = 0 - #145  (YT DIK OFSET BIRIM Y)\n';
      s+='#153 = #176 - [#157 * #145] + [#177 * #147]  (YT BASLANGIC X - DIAGONAL VE TAKIM OFSETLI)\n';
      s+='#154 = #175 - [#157 * #146] + [#177 * #148]  (YT BASLANGIC Y - DIAGONAL VE TAKIM OFSETLI)\n';
      s+='#155 = #129 + [#157 * #145] + [#177 * #147]  (YT BITIS X - DIAGONAL VE TAKIM OFSETLI)\n';
      s+='#156 = #118 + [#157 * #146] + [#177 * #148]  (YT BITIS Y - DIAGONAL VE TAKIM OFSETLI)\n';
    }

    var deliksizTipler=['egimli','yuzeyTarama','pocket','agizBicagi','durdurma','makroCagri'];
    var aktifG=op.gruplar&&op.gruplar.length>0?G.filter(function(g){return op.gruplar.some(function(x){return (x.id||x)===g.id;});}):G;
    if(deliksizTipler.indexOf(op.tip)<0)aktifG.forEach(function(g){
      var gi=G.indexOf(g);
      var vx=130+gi*6,vy=131+gi*6,vob0=132+gi*6,vob180=133+gi*6,vpb0=134+gi*6,vpb180=135+gi*6;
      var opEmn=(op.tEmn!=null&&!isNaN(op.tEmn))?op.tEmn:v.emn;
      var pb0=Math.max(1,Math.round((g.b0d+v.v8+v.v9+opEmn)/v.v7));
      // B180 paso: makina #112'yi biliyor → [#112 + b180d + delta-] / paso
      // #112 = #111 + #8 + emniyet, makina hesaplar
      var pb180=Math.max(1,v.v6>0?Math.round((g.b180d+v.v19-v.gp)/v.v7):Math.round((g.b180d+v.v18+v.v19+opEmn)/v.v7));
      // Tarama için makina formülü, kaba/final için sabit sayı
      var isTarama=op&&op.tip==='tarama';
      
      
      var pb180str=pb180;
      if(op.tip==='havsa'){
        s+='(Delik '+(gi+1)+')\n';
      } else {
        var _cap=op.tr==='b180'?g.b180c:g.b0c; var _der=op.tr==='b180'?g.b180d:g.b0d;
        s+='(Delik '+(gi+1)+' - Cap:'+_cap+'mm  Derinlik:'+_der+'mm'+(g.zOff?'  Z Offset:'+g.zOff+'mm':'')+')\n';
      }
      // Tarama ve Helisel için her deliğe ayrı çap değişkeni (makinada düzenlenebilir)
      if(op.tip==='tarama'||op.tip==='helikal'){
        var capV=gi===0?12:144+gi;
        var capDeg=op.tr==='b0'?g.b0c:g.b180c;
        s+='#'+capV+' = '+capDeg+'           (DELIK '+(gi+1)+' CAPI)\n';
      }
      // Her delik icin kendi blogunda derinlik degiskeni ata (Delik 1: #4/#5, Delik 2+: #152+)
      if(op.tip!=='havsa'){
        var derVar=gVDer(gi,op.tr);
        var derVal=op.tr==='b180'?g.b180d:g.b0d;
        var derPad=derVar.length===2?'              ':'           ';
        s+=derVar+' = '+derVal+derPad+'(DELIK '+(gi+1)+' '+(op.tr==='b180'?'B180':'B0')+' DERINLIK)\n';
        var kArrYH=op.tr==='b180'?(g.b180Kademeler||[]):(g.b0Kademeler||[]);
        kArrYH.forEach(function(kd,ki){
          var kdVal=(kd.der!=null&&kd.der!=='')?parseFloat(kd.der):derVal;
          if(kdVal!==derVal){
            s+='#'+(162+gi*4+ki)+' = '+kdVal+'           (DELIK '+(gi+1)+' '+(ki+2)+'. KADEME DERINLIK)\n';
          }
        });
      }
      // X koordinat - makina hesaplar
      var yref=gVYF(gi,g);
      var gYfVal=gi===0?0:(g.yF||0);
      if(gi===0){
        // İlk delik: diagonal+Y farkı doluysa konumla, boşsa 0,0 referans
        if(g.diag&&parseFloat(g.diag)!==0){
          s+='#2 = '+g.diag+'             (DIAGONAL)\n';
          if(g.yF&&parseFloat(g.yF)!==0)s+='#3 = '+g.yF+'              (Y FARKI)\n';
          s+='#'+vx+' = 0 + SQRT[#2*#2 - '+(g.yF&&parseFloat(g.yF)!==0?'#3*#3':'0')+']  (X KOORDINAT)\n';
          s+='#'+vy+' = '+(g.yF&&parseFloat(g.yF)!==0?'#3':'0')+'  (Y KOORDINAT)\n';
        } else {
          s+='#'+vx+' = 0  (X KOORDINAT)\n';
          s+='#'+vy+' = 0  (Y KOORDINAT)\n';
        }
      } else {
        s+='#2 = '+g.diag+'             (DIAGONAL)\n';
        var ykMod=document.getElementById('yKalici')&&document.getElementById('yKalici').checked;
        var yfNum=gi+1; // delik adından değil, sıradan (çakışma önler)
        // Koordinatta kullanılacak Y referansı (tanımla AYNI olmalı)
        var yKoordRef;
        if(ykMod){ yKoordRef='#3'; }       // kalıcı: sol hep #3
        else { yKoordRef='#'+yFarkVarNormal(yfNum); }  // normal: #3,#25..
        // Delik 2 ve sonrası için Y farkı HER ZAMAN yazılsın (0 olsa bile)
        if(gi>0){
          var yfDeger=ykMod?(g.yVarSec||'#998'):(g.yF||0);
          s+='#'+yKoordRef.replace('#','')+' = '+yfDeger+'              (Y FARKI)\n';
        }
        var _gzOff=op.tr==='b180'?(g.b180zOff||g.zOff||0):(g.b0zOff||g.zOff||0);
        if(_gzOff)s+='#149 = '+_gzOff+'  (Z OFFSET)\n';
        s+='#'+vx+' = 0 + SQRT[#2*#2 - '+yKoordRef+'*'+yKoordRef+']  (X KOORDINAT)\n';
        s+='#'+vy+' = '+yKoordRef+'             (Y KOORDINAT)\n';
      }
      // Offset ve paso sadece tarama için gerekli (kaba ve final G86 - offset/paso yok)
      var isTaramaOp=op&&op.tip==='tarama';
      if(isTaramaOp){
        // Tarama için v11 ve v7 güncelle
        if(op.tCap) v.v11=op.tCap;
        if(op.tPaso) v.v7=op.tPaso;

        if(op.tr==='b0'){
          var capVb0=gi===0?12:144+gi;
          s+='#'+vob0+' = [#'+capVb0+' - #11] * 0.5  (B0 OFFSET)\n';
          var pb0str=pb0;
          s+='#'+vpb0+' = '+pb0str+'                (B0 PASO SAYISI)\n';
        } else {
          var capVb180=gi===0?12:144+gi;
          s+='#'+vob180+' = [#'+capVb180+' - #11] * 0.5 (B180 OFFSET)\n';
          s+='#'+vpb180+' = '+pb180str+'               (B180 PASO SAYISI)\n';
        }
      }
    });
    s+='(HESAPLAR SONU)\n';
    return s;
  }

  function yTK(op){
    var isDis=op.tip==='dis';
    var s='';
    if(op.tNo!==sTK){s+='M6 T'+op.tNo+'\n';sTK=op.tNo;}
    // İlk grup koordinatını kullan (konumlanma için)
    var aktifGArr=op.gruplar&&op.gruplar.length>0?G.filter(function(g){return op.gruplar.some(function(x){return (x.id||x)===g.id;});}):G;
    var g0=aktifGArr[0]||G[0]; var g0gi=G.indexOf(g0); if(g0gi<0)g0gi=0;
    var g0vx=gVX(g0gi),g0vy=gVY(g0gi),g0off=gVOff(g0gi,op.tr);
    var dm=op.tip==='dis'||op.tip==='matkap'||op.tip==='diskalemi'||op.tip==='fineboring'||op.tip==='udrill'||op.tip==='yarimC'||op.tip==='yarimU';
    var w0str=v.mW0?' W0.':'';
    if(op.tip==='egimli'){
      // Eğimli: XY pozisyonlama yok (blok kendi gidiyor), sadece spindle + Z güvenli
      s+='M3 S'+op.dev+'\n';
      s+='G5.1 Q1\n';
      s+='G43 H'+op.tNo+(op.tr==='b180'&&v.mTip!=='dik'?' Z#114.':' Z#116.')+'\n';
      s+='M8\n\n';
      return s;
    }
    if(op.tip==='yuzeyTarama'){
      var ytStartX = op.tr==='b180' ? '[#103 - #153]' : '#153';
      s+='G0 G90 X'+ytStartX+' Y#154'+w0str+' M3 S'+op.dev+'\n';
      s+='G5.1 Q1\n';
      s+='G43 H'+op.tNo+(op.tr==='b180'&&v.mTip!=='dik'?' Z#114.':' Z#116.')+'\n';
      s+='M8\n\n';
      return s;
    }
    if(op.tr==='b0'){
      if(op.tip==='tarama')s+='G0 G90 X'+(op.tYaklasim==='merkez'?g0vx:('['+g0vx+' + '+g0off+']'))+' Y'+g0vy+w0str+' M3 S'+op.dev+'\n';
      else if(op.tip==='helikal'&&op.hkYaklasim==='direkt')s+='G0 G90 X['+g0vx+' + [['+(g0gi===0?'#12':'#'+(144+g0gi))+' - #11] * 0.5'+(op.hkFin?(' - '+fm(parseFloat(op.hkFinPas)||0.1)):'')+']] Y'+g0vy+w0str+' M3 S'+op.dev+'\n';
      else if(op.tip==='havsa')s+='G0 G90 X['+g0vx+' + #126] Y'+g0vy+w0str+' M3 S'+op.dev+'\n';
      else if(dm){
        var isMatkapP=(op.tip==='matkap'||op.tip==='udrill'||op.tip==='dis');
        var pxB0=(op.dDiag||(G.length>0&&G[0].diag))?(isMatkapP&&G.length>0?g0vx:'#124'):(fm(op.dX)+'.');
        var pyB0=(op.dDiag||(G.length>0&&G[0].diag))?(isMatkapP&&G.length>0?g0vy:'#125'):(fm(op.dY)+'.');
        s+='G0 G90 X'+pxB0+' Y'+pyB0+w0str+' M3 S'+op.dev+'\n';
      }
      else if(op.tip==='pocket')s+='G0 G90 X'+fm(op.pkX1||0)+'. Y'+fm(op.pkY1||0)+'.'+w0str+' M3 S'+op.dev+'\n';
      else if(op.tip==='kontur')s+='G0 G90 X['+(G.length>0?g0vx:((op.dDiag||(!op.dX&&!op.dY))?'#124':(fm(op.dX)+'.')))+' + '+fm(op.knR||50)+'] Y'+(G.length>0?g0vy:((op.dDiag||(!op.dX&&!op.dY))?'#125':(fm(op.dY)+'.')))+w0str+' M3 S'+op.dev+'\n';
      else s+='G0 G90 X'+(G.length>0?g0vx:((op.dDiag||(!op.dX&&!op.dY))?'#124':(fm(op.dX)+'.')))+' Y'+(G.length>0?g0vy:((op.dDiag||(!op.dX&&!op.dY))?'#125':(fm(op.dY)+'.')))+w0str+' M3 S'+op.dev+'\n';
      s+='G5.1 Q'+(isDis?'0':'1')+'\nG43 H'+op.tNo+' Z#116.\n';
    } else {
      if(op.tip==='tarama')s+='G0 G90 X'+(op.tYaklasim==='merkez'?('[#103 - '+g0vx+']'):('[#103 - '+g0vx+' - '+g0off+']'))+' Y'+g0vy+w0str+' M3 S'+op.dev+'\n';
      else if(op.tip==='helikal'&&op.hkYaklasim==='direkt')s+='G0 G90 X[[#103 - '+g0vx+'] + [['+(g0gi===0?'#12':'#'+(144+g0gi))+' - #11] * 0.5'+(op.hkFin?(' - '+fm(parseFloat(op.hkFinPas)||0.1)):'')+']] Y'+g0vy+w0str+' M3 S'+op.dev+'\n';
      else if(op.tip==='havsa')s+='G0 G90 X[#103 - '+g0vx+' - #126] Y'+g0vy+w0str+' M3 S'+op.dev+'\n';
      else if(dm){
        var isMatkapP2=(op.tip==='matkap'||op.tip==='udrill'||op.tip==='dis');
        var pxB180=(op.dDiag||(G.length>0&&G[0].diag))?(isMatkapP2&&G.length>0?'[#103 - '+g0vx+']':'[#103 - #124]'):(fm(op.dX)+'.');
        var pyB180=(op.dDiag||(G.length>0&&G[0].diag))?(isMatkapP2&&G.length>0?g0vy:'#125'):(fm(op.dY)+'.');
        s+='G0 G90 X'+pxB180+' Y'+pyB180+w0str+' M3 S'+op.dev+'\n';
      }
      else if(op.tip==='pocket')s+='G0 G90 X[#103 - '+fm(op.pkX1||0)+'] Y'+fm(op.pkY1||0)+'.'+w0str+' M3 S'+op.dev+'\n';
      else if(op.tip==='kontur')s+='G0 G90 X['+(G.length>0?'[#103 - '+g0vx+']':((op.dDiag||(!op.dX&&!op.dY))?'[#103 - #124]':(fm(op.dX)+'.')))+' + '+fm(op.knR||50)+'] Y'+(G.length>0?g0vy:((op.dDiag||(!op.dX&&!op.dY))?'#125':(fm(op.dY)+'.')))+w0str+' M3 S'+op.dev+'\n';
      else s+='G0 G90 X'+(G.length>0?'[#103 - '+g0vx+']':((op.dDiag||(!op.dX&&!op.dY))?'[#103 - #124]':(fm(op.dX)+'.')))+' Y'+(G.length>0?g0vy:((op.dDiag||(!op.dX&&!op.dY))?'#125':(fm(op.dY)+'.')))+w0str+' M3 S'+op.dev+'\n';
      s+='G5.1 Q'+(isDis?'0':'1')+'\nG43 H'+op.tNo+(v.mTip==='dik'?' Z#116.':' Z#114.')+'\n';
    }
    s+='M8\n\n';
    return s;
  }

  function yB0(op){
  var qpStr='';
    var ek1d=op.ek1Diag||0,ek1y=op.ek1YF||0,ek2d=op.ek2Diag||0,ek2y=op.ek2YF||0;
    var ek3d=op.ek3Diag||0,ek3y=op.ek3YF||0,ek4d=op.ek4Diag||0,ek4y=op.ek4YF||0;
    var ek5d=op.ek5Diag||0,ek5y=op.ek5YF||0,ek6d=op.ek6Diag||0,ek6y=op.ek6YF||0;
    var s='',gC=op.bek>0?'G82':'G86',pS=op.bek>0?' P'+Math.round(op.bek*1000):'';
    if(op.tip==='egimli') return egimliZikzakKod(op, false);
        var ek1d=op.ek1Diag||0,ek1y=op.ek1YF||0,ek2d=op.ek2Diag||0,ek2y=op.ek2YF||0;
    var ek3d=op.ek3Diag||0,ek3y=op.ek3YF||0,ek4d=op.ek4Diag||0,ek4y=op.ek4YF||0;
    var ek5d=op.ek5Diag||0,ek5y=op.ek5YF||0;
    if(op.tip==='kaba'||op.tip==='final'){
      var gList=G;
      var kMod=op.kabaMod||'g86';
      if(gList.length>0){
        if(kMod==='g86'){
          gList.forEach(function(g,idx){
            var ri=G.indexOf(g),vx=gVX(ri),vy=gVY(ri);
            var baseDer=parseFloat(g.b0d)||0, baseDerV=gVDer(ri,'b0');
            var kList=gKademeList(g,false,op);
            kList.forEach(function(kd,ki){
              var derV=(ki===0||kd.der===baseDer)?baseDerV:('#'+(162+ri*4+(ki-1)));
              var rB0K=kd.zOff!==0?('['+(kd.zOff<0?'0 - '+Math.abs(kd.zOff):kd.zOff)+' + #8 + #6]'):'#115';
              var zbK=zR(rB0K,derV);
              s+='(--- '+(idx+1)+'. DELIK - STANDART G86'+(kList.length>1?' '+(ki+1)+'. KADEME [Z ofset:'+kd.zOff+']':'')+' ---)\n';
              s+='G0 X'+vx+' Y'+vy+' Z#116.\n';
              s+='G98 G86 X'+vx+' Y'+vy+' Z'+zbK+' R'+rB0K+' F'+op.ilr+'.\n';
              s+='G80\n\n';
            });
          });
        } else {
          gList.forEach(function(g,idx){
            var ri=G.indexOf(g),vx=gVX(ri),vy=gVY(ri);
            var baseDer=parseFloat(g.b0d)||0, baseDerV=gVDer(ri,'b0');
            var kList=gKademeList(g,false,op);
            kList.forEach(function(kd,ki){
              var derV=(ki===0||kd.der===baseDer)?baseDerV:('#'+(162+ri*4+(ki-1)));
              var rB0K=kd.zOff!==0?('['+(kd.zOff<0?'0 - '+Math.abs(kd.zOff):kd.zOff)+' + #8 + #6]'):'#115';
              var zbK=zR(rB0K,derV);
              s+='(--- '+(idx+1)+'. DELIK'+(kList.length>1?' '+(ki+1)+'. KADEME [Z ofset:'+kd.zOff+']':'')+' ---)\n';
              if(ki===0) s+='G0 X'+vx+' Y'+vy+' Z#116.\n';
              s+='G0 Z'+rB0K+'.\n';
              s+='G1 Z'+zbK+' F'+op.ilr+'.\n';
              if(op.bek>0) s+='G4 X'+op.bek+'.\n';
            });
            s+='G0 Z#116.\n\n';
          });
        }
        s+='M9\n';
      }
    } else if(op.tip==='rayba'){
      var gListR=G;
      var rMod=op.raybaMod||'g85';
      if(gListR.length>0){
        if(rMod==='g85'){
          gListR.forEach(function(g,idx){
            var ri=G.indexOf(g),vx=gVX(ri),vy=gVY(ri);
            var baseDer=parseFloat(g.b0d)||0, baseDerV=gVDer(ri,'b0');
            var kList=gKademeList(g,false,op);
            kList.forEach(function(kd,ki){
              var derV=(ki===0||kd.der===baseDer)?baseDerV:('#'+(162+ri*4+(ki-1)));
              var rB0K=kd.zOff!==0?('['+(kd.zOff<0?'0 - '+Math.abs(kd.zOff):kd.zOff)+' + #8 + #6]'):'#115';
              var zbK=zR(rB0K,derV);
              s+='(--- '+(idx+1)+'. DELIK - STANDART G85'+(kList.length>1?' '+(ki+1)+'. KADEME [Z ofset:'+kd.zOff+']':'')+' ---)\n';
              s+='G0 X'+vx+' Y'+vy+' Z#116.\n';
              s+='G98 G85 X'+vx+' Y'+vy+' Z'+zbK+' R'+rB0K+' F'+op.ilr+'.\n';
              s+='G80\n\n';
            });
          });
        } else {
          gListR.forEach(function(g,idx){
            var ri=G.indexOf(g),vx=gVX(ri),vy=gVY(ri);
            var baseDer=parseFloat(g.b0d)||0, baseDerV=gVDer(ri,'b0');
            var kList=gKademeList(g,false,op);
            kList.forEach(function(kd,ki){
              var derV=(ki===0||kd.der===baseDer)?baseDerV:('#'+(162+ri*4+(ki-1)));
              var rB0K=kd.zOff!==0?('['+(kd.zOff<0?'0 - '+Math.abs(kd.zOff):kd.zOff)+' + #8 + #6]'):'#115';
              var zbK=zR(rB0K,derV);
              s+='(--- '+(idx+1)+'. DELIK - G1 RAYBA'+(kList.length>1?' '+(ki+1)+'. KADEME [Z ofset:'+kd.zOff+']':'')+' ---)\n';
              if(ki===0) s+='G0 X'+vx+' Y'+vy+' Z#116.\n';
              s+='G0 Z'+rB0K+'.\n';
              s+='G1 Z'+zbK+' F'+op.ilr+'.\n';
              if(op.bek>0) s+='G4 X'+op.bek+'.\n';
              s+='G1 Z'+rB0K+'. F'+op.ilr+'.\n';
            });
            s+='G0 Z#116.\n\n';
          });
        }
        s+='M9\n';
      }
    } else if(op.tip==='tarama'){
      var gList=G;
      var tMerkez=op.tYaklasim==='merkez';
      var tFP=Math.max(1,Math.round(op.ilr/3));
      gList.forEach(function(g,gi){
        var ri=G.indexOf(g);
        var vx=gVX(ri),vy=gVY(ri),voff=gVOff(ri,'b0');
        var baseDer=parseFloat(g.b0d)||0, baseDerV=gVDer(ri,'b0');
        var kList=gKademeList(g,false,op);
        if(tMerkez) s+='G0 X'+vx+' Y'+vy+' Z#116.\n';
        kList.forEach(function(kd,ki){
          var b0z=kd.zOff;
          var zStB0=b0z!==0?('[0 '+(b0z<0?'- '+Math.abs(b0z):'+ '+Math.abs(b0z))+' + #8 + #6]'):'#115';
          var dVarB0=(ki===0||kd.der===baseDer)?baseDerV:('#'+(162+ri*4+(ki-1)));
          var zHdB0=zR(zStB0,dVarB0);
          s+='(--- B0 '+(gi+1)+'. DELIK'+(kList.length>1?' '+(ki+1)+'. KADEME':'')+(b0z!==0?' [Z ofset:'+b0z+']':'')+' ---)\n';
          s+='#123 = 0\n#109 = '+zHdB0+'  (HEDEF Z)\n';
          if(!tMerkez && ki===0) s+='G0 X['+vx+' + '+voff+'] Y'+vy+' Z#116.\n';
          s+='G0 Z'+zStB0+'.\n';
          if(tMerkez) s+='G1 X['+vx+' + '+voff+'] Y'+vy+' F'+tFP+'.\n';
          s+='N'+nNo+'\n#123 = #123 + 1\n#108 = '+zStB0+' - #123 * #7\nIF [#108 LT #109] THEN #108 = #109\nG1 Z#108 F'+op.ilr+'.\n'+(op.tYon==='climb'?'G3':'G2')+' I-'+voff+' J0.\nIF [#108 GT #109] GOTO '+nNo+'\n';
          if(tMerkez) s+='G1 X'+vx+' Y'+vy+' F'+op.ilr+'.\n';
          nNo+=100;
        });
        s+='G0 Z#116.\n\n';
      });
      s+='M9\n\n';
    } else if(op.tip==='havsa'){
      var gListH=G;
      gListH.forEach(function(g,gi){
        var ri=G.indexOf(g);var vx=gVX(ri),vy=gVY(ri);
        if(op.havsaMod==='heliselKonik'){
          s+='(Delik '+(gi+1)+' B0 HELISEL KONIK HAVSA )\n';
          s+='#121 = #126\n';
          s+='#122 = #6\n';
          s+='#123 = 0\n';
          s+='G0 X['+vx+' + #126] Y'+vy+' Z#116.\n';
          s+='G1 Z#6 F'+op.ilr+'.\n';
          s+='N'+nNo+'\n';
          s+='#123 = #123 + 1\n';
          s+='(1. YARIM TUR 0->180 DERECE)\n';
          s+='#122 = #122 - [#17 * 0.5]\n';
          s+='IF [#122 LT -#15] THEN #122 = -#15\n';
          s+='#139 = #121\n';
          s+='#121 = #121 - [#135 * 0.5]\n';
          s+='IF [#121 LT #129] THEN #121 = #129\n';
          s+='#138 = [#139 + #121] * 0.5\n';
          s+='G3 X['+vx+' - #121] Y'+vy+' Z#122 I-#138 J0. F'+op.ilr+'.\n';
          s+='(2. YARIM TUR 180->360 DERECE)\n';
          s+='#122 = #122 - [#17 * 0.5]\n';
          s+='IF [#122 LT -#15] THEN #122 = -#15\n';
          s+='#139 = #121\n';
          s+='#121 = #121 - [#135 * 0.5]\n';
          s+='IF [#121 LT #129] THEN #121 = #129\n';
          s+='#138 = [#139 + #121] * 0.5\n';
          s+='G3 X['+vx+' + #121] Y'+vy+' Z#122 I#138 J0. F'+op.ilr+'.\n';
          s+='IF [#123 LT #127] GOTO '+nNo+'\n';
          s+='(DIPTE TAM TUR TEMIZLEME)\n';
          s+='G3 X['+vx+' + #121] Y'+vy+' I-#121 J0. F'+op.ilr+'.\n';
          s+='G1 X'+vx+' Y'+vy+' F'+op.ilr+'.\n';
          s+='G0 Z#116.\n\n';
        }else{
          s+='(Delik '+(gi+1)+' B0 HAVSA)\n';
          s+='#120 = ['+vx+' + #126]\n';
          s+='#125 = #126\n';
          s+='#123 = 0\n';
          s+='G0 X['+vx+' + #126] Y'+vy+' Z#116.\n';
          s+='G0 Z#6\n';
          s+='N'+nNo+'\n';
          s+='#123 = #123 + 1\n';
          s+='#121 = #6 - #123 * #17\nIF [#121 LT -#15] THEN #121 = -#15\nG1 Z#121 F'+op.ilr+'.\n';
          s+='IF [#123 MOD 2 EQ 1] GOTO '+(nNo+50)+'\n';
          s+='G2 I-#125 J0.\n';
          s+='GOTO '+(nNo+60)+'\n';
          s+='N'+(nNo+50)+'\n';
          s+='G3 I-#125 J0.\n';
          s+='N'+(nNo+60)+'\n';
          s+='#120 = #120 - #17\n';
          s+='#125 = #125 - #17\n';
          s+='G0 X#120\n';
          s+='IF [#123 LT #127] GOTO '+nNo+'\n';
          s+='G0 Z#116.\n\n';
        }
        nNo+=100;
      });
      s+='M9\n';
    } else if(op.tip==='matkap'||op.tip==='udrill'){
      var xp='#124',yp='#125';
      var qVal=op.gagAktif?fm(op.gagQ||3):fm(v.v8);
      var pVal=op.gagBek>0?' P'+Math.round(op.gagBek*1000):'';
      if(op.gagAktif){
        // Makro döngüsü ile tam gagalama (her Q adımında Z=R'e çıkar)
        var toplamDer=op.dDer+v.v8+v.v9;
        var turSayisi=Math.ceil(toplamDer/(op.gagQ||3));
        s+='(GAGALAMA - '+turSayisi+' TUR Q='+qVal+'mm)\n';
        s+='G0 X'+xp+' Y'+yp+' Z#116.\nG0 Z#115.\n';
        s+='#130 = 0\n';
        s+='N'+nNo+'\n';
        s+='#130 = #130 + 1\n';
        s+='G1 Z[#115 - #130 * '+qVal+'] F'+op.ilr+'.\n';
        if(op.gagBek>0)s+='G4 X'+op.gagBek+'.\n';
        s+='G0 Z#115.\n';
        s+='IF [#130 LT '+turSayisi+'] GOTO '+nNo+'\n';
        s+='G0 Z#116.\n';
        nNo+=100;
      } else {
        s+='G0 X'+xp+' Y'+yp+' Z#116.\nG98 G83 Z'+(op.zOff?zR('['+(parseFloat(op.zOff)||0)+' + #8 + #6]','#20'):zR('#115','#20'))+' R'+(op.zOff?'['+(parseFloat(op.zOff)||0)+' + #8 + #6]':'#115')+qpStr+' F'+op.ilr+'.\n';
        if(op.ekD1 && ek1d)s+='    X#131 Y#132\n';
        if(op.ekD2 && ek2d)s+='    X#133 Y#134\n';
        if(op.ekD3 && ek3d)s+='    X#135 Y#136\n';
        if(op.ekD4 && ek4d)s+='    X#137 Y#138\n';
        if(op.ekD5)s+='    X#141 Y#142\n';
        if(op.ekD6)s+='    X#143 Y#144\n';
        if(op.ekKoord&&op.ekKoord.trim()){op.ekKoord.trim().split('\n').forEach(function(ln){var t=ln.trim();if(t)s+='    '+t+'\n';});}
        s+='G80\n';
      }
    } else if(op.tip==='rayba'){
      var xp='#124',yp='#125';
      s+='G0 X'+xp+' Y'+yp+' Z#116.\nG98 G85 Z'+zR('#115','#20')+' R#115 F'+op.ilr+'.\nG80\n';
    } else if(op.tip==='yarimC'){
      // C sekli (yatay): ust duz + sol yarim daire + alt duz (sag acik) - HER GIT/GEL 1 PASO (helis)
      var xpC=G.length>0?gVX(0):fm(op.dX||0)+'.';
      var ypC=G.length>0?gVY(0):fm(op.dY||0)+'.';
      var tkCapC=op.ydTkCap||v.v11; var r2C=((op.ydCap||80)-tkCapC)/2, duzC=(op.ydDuz||40)/2, pasoC=op.ydPaso||1;
      var pasoCntC=Math.ceil((op.ydDer+v.v8+v.v9+((op.tEmn!=null&&!isNaN(op.tEmn))?op.tEmn:v.emn))/pasoC);
      s+='(YARIM DELIK C B0 - O'+op.ydCap+'mm)\n';
      s+='G0 X['+xpC+' + '+fm(duzC)+'] Y['+ypC+' + '+fm(r2C)+'] Z#116.\n';
      s+='G0 Z#115.\n';
      s+='#109 = '+zR('#115','#23')+'  (HEDEF Z)\n';
      s+='#105=0\nN'+nNo+'\n';
      s+='  #105=#105+1\n';
      s+='  #106=#115-#105*'+fm(pasoC)+'\n';
      s+='  IF [#106 LT #109] THEN #106 = #109\n';
      s+='  G1 X['+xpC+' - '+fm(duzC)+'] Y['+ypC+' + '+fm(r2C)+'] Z#106 F'+op.ilr+'.\n';
      s+='  G2 X['+xpC+' - '+fm(duzC)+'] Y['+ypC+' - '+fm(r2C)+'] Z#106 I0 J[-'+fm(r2C)+'] F'+op.ilr+'.\n';
      s+='  G1 X['+xpC+' + '+fm(duzC)+'] Y['+ypC+' - '+fm(r2C)+'] Z#106 F'+op.ilr+'.\n';
      s+='  #105=#105+1\n';
      s+='  #106=#115-#105*'+fm(pasoC)+'\n';
      s+='  IF [#106 LT #109] THEN #106 = #109\n';
      s+='  G1 X['+xpC+' - '+fm(duzC)+'] Y['+ypC+' - '+fm(r2C)+'] Z#106 F'+op.ilr+'.\n';
      s+='  G3 X['+xpC+' - '+fm(duzC)+'] Y['+ypC+' + '+fm(r2C)+'] Z#106 I0 J['+fm(r2C)+'] F'+op.ilr+'.\n';
      s+='  G1 X['+xpC+' + '+fm(duzC)+'] Y['+ypC+' + '+fm(r2C)+'] Z#106 F'+op.ilr+'.\n';
      s+='IF [#105 LT '+pasoCntC+'] GOTO '+nNo+'\n';
      s+='G0 Z#116.\n';
      nNo+=100;
    } else if(op.tip==='yarimU'){
      // U sekli (dikey): sag duz + alt yarim daire + sol duz (ust acik) - HER GIT/GEL 1 PASO (helis)
      var xpU=G.length>0?gVX(0):fm(op.dX||0)+'.';
      var ypU=G.length>0?gVY(0):fm(op.dY||0)+'.';
      var tkCapU=op.ydTkCap||v.v11; var r2U=((op.ydCap||80)-tkCapU)/2, duzU=(op.ydDuz||40)/2, pasoU=op.ydPaso||1;
      var pasoCntU=Math.ceil((op.ydDer+v.v8+v.v9+((op.tEmn!=null&&!isNaN(op.tEmn))?op.tEmn:v.emn))/pasoU);
      s+='(YARIM DELIK U B0 - O'+op.ydCap+'mm)\n';
      s+='G0 X['+xpU+' + '+fm(r2U)+'] Y['+ypU+' + '+fm(duzU)+'] Z#116.\n';
      s+='G0 Z#115.\n';
      s+='#109 = '+zR('#115','#23')+'  (HEDEF Z)\n';
      s+='#105=0\nN'+nNo+'\n';
      s+='  #105=#105+1\n';
      s+='  #106=#115-#105*'+fm(pasoU)+'\n';
      s+='  IF [#106 LT #109] THEN #106 = #109\n';
      s+='  G1 X['+xpU+' + '+fm(r2U)+'] Y['+ypU+' - '+fm(duzU)+'] Z#106 F'+op.ilr+'.\n';
      s+='  G2 X['+xpU+' - '+fm(r2U)+'] Y['+ypU+' - '+fm(duzU)+'] Z#106 I[-'+fm(r2U)+'] J0 F'+op.ilr+'.\n';
      s+='  G1 X['+xpU+' - '+fm(r2U)+'] Y['+ypU+' + '+fm(duzU)+'] Z#106 F'+op.ilr+'.\n';
      s+='  #105=#105+1\n';
      s+='  #106=#115-#105*'+fm(pasoU)+'\n';
      s+='  IF [#106 LT #109] THEN #106 = #109\n';
      s+='  G1 X['+xpU+' - '+fm(r2U)+'] Y['+ypU+' - '+fm(duzU)+'] Z#106 F'+op.ilr+'.\n';
      s+='  G3 X['+xpU+' + '+fm(r2U)+'] Y['+ypU+' - '+fm(duzU)+'] Z#106 I['+fm(r2U)+'] J0 F'+op.ilr+'.\n';
      s+='  G1 X['+xpU+' + '+fm(r2U)+'] Y['+ypU+' + '+fm(duzU)+'] Z#106 F'+op.ilr+'.\n';
      s+='IF [#105 LT '+pasoCntU+'] GOTO '+nNo+'\n';
      s+='G0 Z#116.\n';
      nNo+=100;
    } else if(op.tip==='fineboring'){
      var xp=op.dDiag?gVX(0):fm(op.dX)+'.',yp=op.dDiag?gVY(0):fm(op.dY)+'.';
      s+='G0 X'+xp+' Y'+yp+' Z#116.\nG98 G76 Z'+zR('#115','#20')+' R#115 Q#22 F'+op.ilr+'.\nG80\n';
    } else if(op.tip==='dis'){
      var xp='#124',yp='#125';
      var pStr=op.disP?' P'+op.disP:'';
      var zStrD=(parseFloat(op.zOff)||0)!==0?zR('['+(parseFloat(op.zOff)||0)+' + #8 + #6]','#20'):'[#115 - [#8 + #6 + #20]]';
      var rStrD=(parseFloat(op.zOff)||0)!==0?'['+(parseFloat(op.zOff)||0)+' + #8 + #6]':'#115';
      s+='G0 X'+xp+' Y'+yp+' Z#116.\nG98 '+op.dTip+' Z'+zStrD+' R'+rStrD+pStr+' F['+op.dev+'*'+op.hatve+'].\n';
      if(op.ekD1 && ek1d)s+='    X#131 Y#132\n';
      if(op.ekD2 && ek2d)s+='    X#133 Y#134\n';
      if(op.ekD3 && ek3d)s+='    X#135 Y#136\n';
      if(op.ekD4 && ek4d)s+='    X#137 Y#138\n';
      if(op.ekD5)s+='    X#141 Y#142\n';
      if(op.ekD6)s+='    X#143 Y#144\n';
      if(op.ekKoord&&op.ekKoord.trim()){op.ekKoord.trim().split('\n').forEach(function(ln){var t=ln.trim();if(t)s+='    '+t+'\n';});}
      s+='G80\n';
    } else if(op.tip==='diskalemi'){
      var xp='#124',yp='#125';
      var tur=Math.ceil((op.dDer+d89(op)+opE(op))/op.dkP),fI=Math.round(op.dev*op.hatve),gr=op.dkG==='M5M4'?'M5\nG4 X0.1\nM4':'M4';
      s+='G0 X'+xp+' Y'+yp+' Z#116.\nG0 Z#115.\n#109 = [#115 - [#8 + #6 + #20 + #9]]  (HEDEF Z)\n#123 = 0\n';
      s+='N'+nNo+'\n#123 = #123 + 1\n#108 = [#115 - #123 * '+op.dkP+']\nIF [#108 LT #109] THEN #108 = #109\nG1 Z#108 F'+fI+'.\nG4 X0.1\n'+gr+'\n';
      s+='G1 Z#115 F'+op.dkF+'.\nG4 X0.1\nM3 S'+op.dev+'.\nIF [#123 LT '+tur+'] GOTO '+nNo+'\nG0 Z#116.\n';
      nNo+=100;
    } else {
      var gList=G;
      gList.forEach(function(g,gi){
        var ri=G.indexOf(g);var vx=gVX(ri),vy=gVY(ri);
        var rB0_=g.zOff?'['+g.zOff+' + #8 + #6]':'#115';
        var zb=zR(rB0_,gVDer(ri,'b0'));
        if(gi===0)s+='G0 X'+vx+' Y'+vy+' Z#116.\nG98 '+gC+' Z'+zb+pS+' R'+rB0_+' F'+op.ilr+'.\n';
        else if((parseFloat(g.b0d)||0)===(parseFloat(gList[0].b0d)||0) && (g.zOff||0)===(gList[0].zOff||0)) s+='    X'+vx+' Y'+vy+'\n';
        else s+='    X'+vx+' Y'+vy+' Z'+zb+' R'+rB0_+'\n';
      });
      s+='G80\n';
    }
        
    return s;
  }

  function helisGen(op,b180){
    // v10-4: Taramadaki alanlar (grup çapı/derinliği, op.tCap/#11, #8/#9, #115/#112, #116/#114) kullanılır.
    // Değişkenler #104-#107 (dosyada başka yerde kullanılmıyor; grup #130+gi*6 ile çakışmaz).
    var s='',yon=op.hkYon==='G2'?'G2':'G3';
    var fP=Math.max(1,Math.round(op.ilr/3)),fF=op.hkFinF>0?Math.round(op.hkFinF):Math.max(1,Math.round(op.ilr/2));
    var liste=G.length?G:[null];
    if(G.length&&op.gruplar&&op.gruplar.length&&op.gruplar[0]&&op.gruplar[0].id!=null){
      var sec=G.filter(function(g){return op.gruplar.some(function(x){return (x.id||x)===g.id;});});
      if(sec.length)liste=sec;
    }
    var gd=b180?'#114':'#116';
    var fin=op.hkFin?(parseFloat(op.hkFinPas)||0.1):0;
    liste.forEach(function(g){
      var gi=g?G.indexOf(g):-1,gg=g?((op.gruplar||[]).find(function(x){return x.id===g.id;})||g):null;
      var hk=hkHesap(op,gg);
      var vx=g?gVX(gi):'#124',vy=g?gVY(gi):'#125';
      var X=b180?'[#103 - '+vx+']':vx;
      if(hk.R<=0||hk.adim<=0){s+='(HATA: TAKIM CAPI >= DELIK CAPI VEYA ADIM 0 - ATLANDI)\n';return;}
      var capV=gi>=0?(gi===0?'#12':'#'+(144+gi)):fm(hk.cap);
      var baseDer=gg?(parseFloat(b180?gg.b180d:gg.b0d)||0):hk.der;
      var baseDerV=(g&&gi>=0)?gVDer(gi,b180?'b180':'b0'):fm(hk.der);
      var kList=gg?gKademeList(gg,b180,op):[{idx:0,zOff:0,der:hk.der}];
      var hkDirekt=op.hkYaklasim==='direkt';
      var R_init=fin>0?('[[['+capV+' - #11] * 0.5] - '+fm(fin)+']'):('[['+capV+' - #11] * 0.5]');
      if(!hkDirekt) s+='G0 X'+X+' Y'+vy+' Z'+gd+'.\n';
      kList.forEach(function(kd,ki){
        var zo=kd.zOff;
        var ref=b180?'#111':'0';
        var zb=zo?'['+ref+(zo<0?' - '+fm(Math.abs(zo)):' + '+fm(zo))+']':ref;
        var zSt=zo?'['+zb+' + #8 + #6]':(b180?'#112':'#115');
        var zRef=zo?zSt:(b180?r180(op):'#115');
        var derV=(g&&gi>=0)?((ki===0||kd.der===baseDer)?baseDerV:('#'+(162+gi*4+(ki-1)))):fm(kd.der);
        s+='(HELISEL DELIK '+(b180?'B180 ':'B0 ')+(g?'GRUP '+(gi+1)+' ':'')+(kList.length>1?(ki+1)+'. KADEME ':'')+'D'+fm(hk.cap)+' TAKIM D'+fm(hk.tk)+' ADIM '+fm(hk.adim)+')\n';
        s+='#104 = ['+capV+' - #11] * 0.5  (YORUNGE R)\n';
        s+='#105 = '+zSt+'  (BASLANGIC Z)\n';
        s+='#106 = '+zR(zRef,derV)+'  (HEDEF Z)\n';
        s+='#107 = #105\n';
        var R=fin>0?'[#104 - '+fm(fin)+']':'#104';
        if(hkDirekt && ki===0) s+='G0 X['+X+' + '+R+'] Y'+vy+' Z'+gd+'.\n';
        s+='G0 Z#105.\n';
        if(!hkDirekt) s+='G1 X['+X+' + '+R+'] Y'+vy+' F'+fP+'.\n';
        s+='N'+nNo+'\n';
        s+='  #107 = #107 - #7\n';
        s+='  IF [#107 LT #106] THEN #107 = #106\n';
        s+='  '+yon+' X['+X+' + '+R+'] Y'+vy+' Z#107 I-'+R+' J0 F'+op.ilr+'.\n';
        s+='IF [#107 GT #106] GOTO '+nNo+'\n';
        nNo+=100;
        if(op.hkDipTur!==false)s+=yon+' X['+X+' + '+R+'] Y'+vy+' I-'+R+' J0 F'+op.ilr+'.\n';
        if(fin>0){
          s+='G1 X['+X+' + #104] F'+fP+'.\n';
          s+=yon+' X['+X+' + #104] Y'+vy+' I-#104 J0 F'+fF+'.\n';
        }
        if(!hkDirekt) s+='G1 X'+X+' Y'+vy+' F'+op.ilr+'.\n';
      });
      s+='G0 Z'+gd+'.\n';
    });
    return s;
  }
  function yB0Yeni(op){
    var ek1d=op.ek1Diag||0,ek1y=op.ek1YF||0,ek2d=op.ek2Diag||0,ek2y=op.ek2YF||0;
    var ek3d=op.ek3Diag||0,ek3y=op.ek3YF||0,ek4d=op.ek4Diag||0,ek4y=op.ek4YF||0;
    var ek5d=op.ek5Diag||0,ek5y=op.ek5YF||0,ek6d=op.ek6Diag||0,ek6y=op.ek6YF||0;
    var v2=getV();
    var s='';
    var xp=G.length>0?(op.dDiag?gVX(0):fm(op.dX)+'.'):(op.dDiag||(!op.dX&&!op.dY))?'#124':(fm(op.dX)+'.');
    var yp=G.length>0?(op.dDiag?gVY(0):fm(op.dY)+'.'):(op.dDiag||(!op.dX&&!op.dY))?'#125':(fm(op.dY)+'.');
    if(G.length>0&&(op.tip==='helikalDis'||op.tip==='backboring')){xp=gVX(0);yp=gVY(0);}
    if(op.tip==='backboring'){
      s+='(G87 BACK BORING Ø'+(op.bbCap||80)+'mm)\n';
      s+='G0 X'+xp+' Y'+yp+' Z#116.\n';
      // G87 alttan kesme: R parcanin altinda (#4/#20 + #9 + #6 asagi), Z = kesim yuzeyi (R'den #6 ile turetilir)
      var bbD=G.length>0?'#4':'#20';
      s+='#119 = [0 - ['+bbD+' + #9 + #6]]  (G87 R NOKTASI - ALTTAN)'+'\n';
      s+='G98 G87 Z[#119 + ['+bbD+' + #9 + #6 - #20]] R#119 Q'+(op.bbQ||0.5)+' F'+op.ilr+'.\n';
      s+='G80\n';
    } else if(op.tip==='helikal'){
      s+=helisGen(op,false);
    } else if(op.tip==='pocket'){
      var px1=op.pkX1||0,px2=op.pkX2||100,py1=op.pkY1||0,py2=op.pkY2||100;
      var pder=op.pkDer||5,ppasZ=op.pkPasZ||2,ppasXY=op.pkPasXY||10;
      var zKat=Math.ceil((pder+d89(op)+opE(op))/ppasZ),yPas=Math.ceil((py2-py1)/ppasXY);
      s+='(CEP X['+fm(px1)+'-'+fm(px2)+'] Y['+fm(py1)+'-'+fm(py2)+'])\n';
      s+='G0 X'+fm(px1)+'. Y'+fm(py1)+'. Z#116.\nG0 Z#115.\n';
      s+='#109 = '+zR('#115',fm(pder))+'  (HEDEF Z)\n';
      s+='#140 = 0\nN'+nNo+'\n';
      s+='  #140 = #140 + 1\n';
      s+='  #108 = [#115 - [#140*'+fm(ppasZ)+']]\n  IF [#108 LT #109] THEN #108 = #109\n';
      s+='  G1 Z#108 F'+Math.round(op.ilr/3)+'.\n';
      s+='  #141 = 0\n  N'+(nNo+10)+'\n';
      s+='    #142 = '+fm(py1)+' + [#141*'+fm(ppasXY)+']\n';
      s+='    IF [#142 GT '+fm(py2)+'] THEN #142='+fm(py2)+'\n';
      s+='    G0 Z#115.\n';
      s+='    G0 X'+fm(px1)+'. Y#142.\n';
      s+='    G1 Z#108 F'+Math.round(op.ilr/3)+'.\n';
      s+='    G1 X'+fm(px2)+'. F'+op.ilr+'.\n';
      s+='    #141 = #141 + 1\n';
      s+='    IF [#141 LE '+yPas+'] GOTO '+(nNo+10)+'\n';
      s+='IF [#140 LT '+zKat+'] GOTO '+nNo+'\n';
      s+='G0 Z#116.\n';nNo+=100;
    } else if(op.tip==='kontur'){
      var kr=op.knR||50,kder=op.knDer||20,kpas=op.knPas||2;
      var kZkat=Math.ceil((kder+d89(op)+opE(op))/kpas);
      s+='(KONTUR R:'+fm(kr)+'mm DER:'+fm(kder)+'mm)\n';
      var kCx0=(G.length>0)?gVX(0):xp,kCy0=(G.length>0)?gVY(0):yp;
      s+='G0 X['+kCx0+' + '+fm(kr)+'] Y'+kCy0+' Z#116.\nG0 Z#115.\n';
      s+='#109 = '+zR('#115',fm(kder))+'  (HEDEF Z)\n';
      s+='#151 = 0\nN'+nNo+'\n';
      s+='  #151 = #151 + 1\n';
      s+='  #108 = [#115 - [#151*'+fm(kpas)+']]\n  IF [#108 LT #109] THEN #108 = #109\n';
      s+='  G1 Z#108 F'+Math.round(op.ilr/3)+'.\n';
      s+='  G2 I[-'+fm(kr)+'] J0. F'+op.ilr+'.\n';
      s+='IF [#151 LT '+kZkat+'] GOTO '+nNo+'\n';
      s+='G0 Z#116.\n';nNo+=100;
    } else if(op.tip==='helikalDis'){
      var hdr2=(op.dDer||50)/2,hdh=op.hdHatve||2,hdder=op.hdDer||30;
      var hdTur=Math.ceil((hdder+d89(op)+opE(op))/hdh);
      s+='(HELİKAL DİŞ Ø'+(op.dDer||50)+'mm H:'+fm(hdh)+'mm)\n';
      s+='G0 X'+xp+' Y'+yp+' Z#116.\nG0 Z#115.\n';
      s+='#109 = '+zR('#115',fm(hdder))+'  (HEDEF Z)\n';
      s+='G1 X['+xp+' + '+fm(hdr2)+'] F'+Math.round(op.ilr/3)+'.\n';
      s+='#105 = 0\nN'+nNo+'\n';
      s+='  #105 = #105 + 1\n';
      s+='  #108 = [#115 - [#105*'+fm(hdh)+']]\n  IF [#108 LT #109] THEN #108 = #109\n';
      s+='  G2 X['+xp+' + '+fm(hdr2)+'] I[-'+fm(hdr2)+'] Z#108 F'+fm((op.dev||500)*hdh)+'.\n';
      s+='IF [#105 LT '+hdTur+'] GOTO '+nNo+'\n';
      s+='G2 I[-'+fm(hdr2)+'] J0.\nG1 X'+xp+' F'+op.ilr+'.\nG0 Z#116.\n';
      nNo+=100;
      // Ek delikler - helikalDis B0
      var hdEkler=[
        {en:op.ekD1,ex:'#131',ey:'#132'},
        {en:op.ekD2,ex:'#133',ey:'#134'},
        {en:op.ekD3,ex:'#135',ey:'#136'},
        {en:op.ekD4,ex:'#137',ey:'#138'},
        {en:op.ekD5,ex:'#141',ey:'#142'},
        {en:op.ekD6,ex:'#143',ey:'#144'},
      ];
      hdEkler.forEach(function(ek){
        if(!ek.en)return;
        s+='G0 X'+ek.ex+' Y'+ek.ey+' Z#116.\nG0 Z#115.\n#109 = '+zR('#115',fm(hdder))+'  (HEDEF Z)\n';
        s+='G1 X['+ek.ex+' + '+fm(hdr2)+'] F'+Math.round(op.ilr/3)+'.\n';
        s+='#105 = 0\nN'+nNo+'\n';
        s+='  #105 = #105 + 1\n';
        s+='  #108 = [#115 - [#105*'+fm(hdh)+']]\n  IF [#108 LT #109] THEN #108 = #109\n';
      s+='  G2 X['+ek.ex+' + '+fm(hdr2)+'] I[-'+fm(hdr2)+'] Z#108 F'+fm((op.dev||500)*hdh)+'.\n';
        s+='IF [#105 LT '+hdTur+'] GOTO '+nNo+'\n';
        s+='G2 I[-'+fm(hdr2)+'] J0.\nG1 X'+ek.ex+' F'+op.ilr+'.\nG0 Z#116.\n';
        nNo+=100;
      });
    } else if(op.tip==='durdurma'){
      s+='('+op.durMesaj+')\n'+op.durTip+'\n';
    } else if(op.tip==='makroCagri'){
      var g65s='G65 P'+op.g65No;
      if(op.g65A)g65s+=' A'+op.g65A;
      if(op.g65B)g65s+=' B'+op.g65B;
      if(op.g65C)g65s+=' C'+op.g65C;
      s+='(MAKRO P'+op.g65No+')\n'+g65s+'\n';
    } else if(op.tip==='matkap'||op.tip==='udrill'){
      var mZoff=parseFloat(op.zOff)||0;
      var qVal=fm(op.gagQ||3);
      var pVal=op.gagBek>0?' P'+Math.round(op.gagBek*1000):'';
      var qpStr=op.gagAktif?(' Q'+qVal+pVal):'';
      var cevrim=op.gagAktif?'G83':'G81';
      if(G.length>0){
        var aktifG=op.gruplar&&op.gruplar.length>0?G.filter(function(g){return op.gruplar.some(function(x){return (x.id||x)===g.id;});}):G;
    aktifG.forEach(function(g){
          var gi=G.indexOf(g); var vx=gVX(gi),vy=gVY(gi);
          s+='(Delik '+(gi+1)+' B0)\n';
          s+='G0 X'+vx+' Y'+vy+' Z#116.\nG98 '+cevrim+' Z'+((function(){var z=parseFloat(g.b0zOff)||0;var dd=gVDer(gi,'b0');return zR(z?'['+(z<0?'0 - '+Math.abs(z):z)+' + #8 + #6]':'#115',dd);})())+' R'+((function(){var z=parseFloat(g.b0zOff)||0;return z?'['+(z<0?'0 - '+Math.abs(z):z)+' + #8 + #6]':'#115';})())+qpStr+' F'+op.ilr+'.\n';
          if(op.ekD1 && ek1d)s+='    X#131 Y#132\n';
          if(op.ekD2 && ek2d)s+='    X#133 Y#134\n';
          if(op.ekD3 && ek3d)s+='    X#135 Y#136\n';
          if(op.ekD4 && ek4d)s+='    X#137 Y#138\n';
          if(op.ekD5)s+='    X#141 Y#142\n';
          if(op.ekD6)s+='    X#143 Y#144\n';
          if(op.ekKoord&&op.ekKoord.trim()){op.ekKoord.trim().split('\n').forEach(function(ln){var t=ln.trim();if(t)s+='    '+t+'\n';});}
          s+='G80\n';
        });
      } else {
        var xp='#124',yp='#125';
        if(op.gagAktif){
          var toplamDer=op.dDer+v.v8+v.v9+((op.tEmn!=null&&!isNaN(op.tEmn))?op.tEmn:v.emn);
          var turSayisi=Math.ceil(toplamDer/(op.gagQ||3));
          s+='G0 X'+xp+' Y'+yp+' Z#116.\nG0 Z#115.\n';
          s+='#109 = '+zR('#115','#20')+'  (HEDEF Z)\n';
          s+='#130 = 0\nN'+nNo+'\n';
          s+='  #130 = #130 + 1\n';
          s+='  #108 = #115 - #130 * '+qVal+'\n';
          s+='  IF [#108 LT #109] THEN #108 = #109\n';
          s+='  G1 Z#108 F'+op.ilr+'.\n';
          if(op.gagBek>0)s+='  G4 X'+op.gagBek+'.\n';
          s+='  G0 Z#115.\n';
          s+='  IF [#130 LT '+turSayisi+'] GOTO '+nNo+'\nG0 Z#116.\n';
          nNo+=100;
        } else {
          s+='G0 X'+xp+' Y'+yp+' Z#116.\nG98 G83 Z'+(op.zOff?zR('['+(parseFloat(op.zOff)||0)+' + #8 + #6]','#20'):zR('#115','#20'))+' R'+(op.zOff?'['+(parseFloat(op.zOff)||0)+' + #8 + #6]':'#115')+qpStr+' F'+op.ilr+'.\n';
          if(op.ekD1 && ek1d)s+='    X#131 Y#132\n';
          if(op.ekD2 && ek2d)s+='    X#133 Y#134\n';
          if(op.ekD3 && ek3d)s+='    X#135 Y#136\n';
          if(op.ekD4 && ek4d)s+='    X#137 Y#138\n';
          if(op.ekD5)s+='    X#141 Y#142\n';
          if(op.ekD6)s+='    X#143 Y#144\n';
          if(op.ekKoord&&op.ekKoord.trim()){op.ekKoord.trim().split('\n').forEach(function(ln){var t=ln.trim();if(t)s+='    '+t+'\n';});}
          s+='G80\n';
        }
      }
    } else if(op.tip==='dis'){
      var isDis=true;
      var pStr=op.disP?' P'+op.disP:'';
      if(G.length>0){
        var aktifGd=op.gruplar&&op.gruplar.length>0?G.filter(function(g){return op.gruplar.some(function(x){return (x.id||x)===g.id;});}):G;
        aktifGd.forEach(function(g,idx){
          var gi=G.indexOf(g); var vx=gVX(gi),vy=gVY(gi);
          var rStrD=(function(){var z=parseFloat(g.b0zOff)||0;return z?'['+(z<0?'0 - '+Math.abs(z):z)+' + #8 + #6]':'#115';})();
          var zStrD=zR(rStrD,gVDer(gi,'b0'));
          s+='(Dis '+(gi+1)+' B0)\n';
          s+='G0 X'+vx+' Y'+vy+' Z#116.\n';
          s+='G98 '+op.dTip+' Z'+zStrD+' R'+rStrD+pStr+' F['+op.dev+'*'+op.hatve+']\nG80\n';
        });
      } else {
      var xp='#124',yp='#125';
      var dOff=parseFloat(op.zOff)||0;
      var rStrD=dOff!==0?'['+(dOff<0?'0 - '+Math.abs(dOff):dOff)+' + #8 + #6]':'#115';
      var zStrD=dOff!==0?zR(rStrD,'#20'):'['+rStrD+' - [#8 + #6 + #20]]';
      s+='G0 X'+xp+' Y'+yp+' Z#116.\nG98 '+op.dTip+' Z'+zStrD+' R'+rStrD+pStr+' F['+op.dev+'*'+op.hatve+'].\n';
      if(op.ekD1 && ek1d)s+='    X#131 Y#132\n';
      if(op.ekD2 && ek2d)s+='    X#133 Y#134\n';
      if(op.ekD3 && ek3d)s+='    X#135 Y#136\n';
      if(op.ekD4 && ek4d)s+='    X#137 Y#138\n';
      if(op.ekD5)s+='    X#141 Y#142\n';
      if(op.ekD6)s+='    X#143 Y#144\n';
      if(op.ekKoord&&op.ekKoord.trim()){op.ekKoord.trim().split('\n').forEach(function(ln){var t=ln.trim();if(t)s+='    '+t+'\n';});}
      s+='G80\n';
      }
    } else if(op.tip==='rayba'){
      var xp='#124',yp='#125';
      s+='G0 X'+xp+' Y'+yp+' Z#116.\nG98 G85 Z'+zR('#115','#20')+' R#115 F'+op.ilr+'.\nG80\n';
    } else if(op.tip==='fineboring'){
      var xp='#124',yp='#125';
      s+='G0 X'+xp+' Y'+yp+' Z#116.\nG98 G76 Z'+zR('#115','#20')+' R#115 Q#22 F'+op.ilr+'.\nG80\n';
    } else if(op.tip==='diskalemi'){
      var xp='#124',yp='#125';
      var tur=Math.ceil((op.dDer+d89(op)+opE(op))/op.dkP),fI=Math.round(op.dev*op.hatve);
      s+='G0 X'+xp+' Y'+yp+' Z#116.\nG0 Z#115.\n#109 = [#115 - [#8 + #6 + #20 + #9]]  (HEDEF Z)\n';
      s+='#123 = 0\nN'+nNo+'\n';
      s+='  #123 = #123 + 1\n';
      s+='  #108 = [#115 - #123 * #22]\n  IF [#108 LT #109] THEN #108 = #109\n  G1 Z#108 F'+fI+'.\n  G4 X0.1\n';
      s+='  IF [#123 LT '+tur+'] GOTO '+nNo+'\nG0 Z#116.\n';
      nNo+=100;
      // Ek delikler - diskalemi
      if(op.ekD1||op.ekD2||op.ekD3||op.ekD4){
        var tur2=Math.ceil((op.dDer+d89(op)+opE(op))/op.dkP);
        if(op.ekD1){s+='G0 X#131 Y#132 Z#116.\nG0 Z#115.\n#109 = [#115 - [#8 + #6 + #20 + #9]]  (HEDEF Z)\n#123=0\nN'+nNo+'\n  #123=#123+1\n  #108 = [#115 - #123 * #22]\n  IF [#108 LT #109] THEN #108 = #109\n  G1 Z#108 F'+fI+'.\n  G4 X0.1\n  IF [#123 LT '+tur2+'] GOTO '+nNo+'\nG0 Z#116.\n';nNo+=100;}
        if(op.ekD2){s+='G0 X#133 Y#134 Z#116.\nG0 Z#115.\n#109 = [#115 - [#8 + #6 + #20 + #9]]  (HEDEF Z)\n#123=0\nN'+nNo+'\n  #123=#123+1\n  #108 = [#115 - #123 * #22]\n  IF [#108 LT #109] THEN #108 = #109\n  G1 Z#108 F'+fI+'.\n  G4 X0.1\n  IF [#123 LT '+tur2+'] GOTO '+nNo+'\nG0 Z#116.\n';nNo+=100;}
        if(op.ekD3){s+='G0 X#135 Y#136 Z#116.\nG0 Z#115.\n#109 = [#115 - [#8 + #6 + #20 + #9]]  (HEDEF Z)\n#123=0\nN'+nNo+'\n  #123=#123+1\n  #108 = [#115 - #123 * #22]\n  IF [#108 LT #109] THEN #108 = #109\n  G1 Z#108 F'+fI+'.\n  G4 X0.1\n  IF [#123 LT '+tur2+'] GOTO '+nNo+'\nG0 Z#116.\n';nNo+=100;}
        if(op.ekD4){s+='G0 X#137 Y#138 Z#116.\nG0 Z#115.\n#109 = [#115 - [#8 + #6 + #20 + #9]]  (HEDEF Z)\n#123=0\nN'+nNo+'\n  #123=#123+1\n  #108 = [#115 - #123 * #22]\n  IF [#108 LT #109] THEN #108 = #109\n  G1 Z#108 F'+fI+'.\n  G4 X0.1\n  IF [#123 LT '+tur2+'] GOTO '+nNo+'\nG0 Z#116.\n';nNo+=100;}
        if(op.ekD5){s+='G0 X#141 Y#142 Z#116.\nG0 Z#115.\n#109 = [#115 - [#8 + #6 + #20 + #9]]  (HEDEF Z)\n#123=0\nN'+nNo+'\n  #123=#123+1\n  #108 = [#115 - #123 * #22]\n  IF [#108 LT #109] THEN #108 = #109\n  G1 Z#108 F'+fI+'.\n  G4 X0.1\n  IF [#123 LT '+tur2+'] GOTO '+nNo+'\nG0 Z#116.\n';nNo+=100;}
        if(op.ekD6){s+='G0 X#143 Y#144 Z#116.\nG0 Z#115.\n#109 = [#115 - [#8 + #6 + #20 + #9]]  (HEDEF Z)\n#123=0\nN'+nNo+'\n  #123=#123+1\n  #108 = [#115 - #123 * #22]\n  IF [#108 LT #109] THEN #108 = #109\n  G1 Z#108 F'+fI+'.\n  G4 X0.1\n  IF [#123 LT '+tur2+'] GOTO '+nNo+'\nG0 Z#116.\n';nNo+=100;}
      }
    } else if(op.tip==='yarimU'){
      // U-SLOT (dikey): sag duz + alt yarim daire + sol duz (ust acik) - HER GIT/GEL 1 PASO (helis)
      var xpU='#124',ypU='#125';
      var tkCapU=op.ydTkCap||v.v11; var r2U=((op.ydCap||80)-tkCapU)/2, duzU=(op.ydDuz||40)/2, pasoU=op.ydPaso||1;
      var pasoCntU=Math.ceil((op.ydDer+v.v8+v.v9+((op.tEmn!=null&&!isNaN(op.tEmn))?op.tEmn:v.emn))/pasoU);
      s+='G0 X['+xpU+'+'+fm(r2U)+'] Y['+ypU+'+'+fm(duzU)+'] Z#116.\nG0 Z#115.\n';
      s+='#109 = '+zR('#115','#23')+'  (HEDEF Z)\n';
      s+='#130=0\nN'+nNo+'\n';
      s+='  #130=#130+1\n';
      s+='  #131=#115-#130*'+fm(pasoU)+'\n';
      s+='  IF [#131 LT #109] THEN #131 = #109\n';
      s+='  G1 X['+xpU+'+'+fm(r2U)+'] Y['+ypU+'-'+fm(duzU)+'] Z#131 F'+op.ilr+'.\n';
      s+='  G2 X['+xpU+'-'+fm(r2U)+'] Y['+ypU+'-'+fm(duzU)+'] Z#131 I[-'+fm(r2U)+'] J0 F'+op.ilr+'.\n';
      s+='  G1 X['+xpU+'-'+fm(r2U)+'] Y['+ypU+'+'+fm(duzU)+'] Z#131 F'+op.ilr+'.\n';
      s+='  #130=#130+1\n';
      s+='  #131=#115-#130*'+fm(pasoU)+'\n';
      s+='  IF [#131 LT #109] THEN #131 = #109\n';
      s+='  G1 X['+xpU+'-'+fm(r2U)+'] Y['+ypU+'-'+fm(duzU)+'] Z#131 F'+op.ilr+'.\n';
      s+='  G3 X['+xpU+'+'+fm(r2U)+'] Y['+ypU+'-'+fm(duzU)+'] Z#131 I['+fm(r2U)+'] J0 F'+op.ilr+'.\n';
      s+='  G1 X['+xpU+'+'+fm(r2U)+'] Y['+ypU+'+'+fm(duzU)+'] Z#131 F'+op.ilr+'.\n';
      s+='  IF [#130 LT '+pasoCntU+'] GOTO '+nNo+'\nG0 Z#116.\n';
      nNo+=100;
    } else if(op.tip==='yarimC'){
      // U-SLOT: ust duz + sol yarim daire + alt duz (sag acik) - HER GIT/GEL 1 PASO INER (helis)
      var xpC='#124',ypC='#125';
      var tkCapC=op.ydTkCap||v.v11; var r2C=((op.ydCap||80)-tkCapC)/2, duzC=(op.ydDuz||40)/2, pasoC=op.ydPaso||1;
      var pasoCntC=Math.ceil((op.ydDer+v.v8+v.v9+((op.tEmn!=null&&!isNaN(op.tEmn))?op.tEmn:v.emn))/pasoC);
      s+='G0 X['+xpC+'+'+fm(duzC)+'] Y['+ypC+'+'+fm(r2C)+'] Z#116.\nG0 Z#115.\n';
      s+='#109 = '+zR('#115','#23')+'  (HEDEF Z)\n';
      s+='#130=0\nN'+nNo+'\n';
      s+='  #130=#130+1\n';
      s+='  #131=#115-#130*'+fm(pasoC)+'\n';
      s+='  IF [#131 LT #109] THEN #131 = #109\n';
      s+='  G1 X['+xpC+'-'+fm(duzC)+'] Y['+ypC+'+'+fm(r2C)+'] Z#131 F'+op.ilr+'.\n';
      s+='  G2 X['+xpC+'-'+fm(duzC)+'] Y['+ypC+'-'+fm(r2C)+'] Z#131 I0 J[-'+fm(r2C)+'] F'+op.ilr+'.\n';
      s+='  G1 X['+xpC+'+'+fm(duzC)+'] Y['+ypC+'-'+fm(r2C)+'] Z#131 F'+op.ilr+'.\n';
      s+='  #130=#130+1\n';
      s+='  #131=#115-#130*'+fm(pasoC)+'\n';
      s+='  IF [#131 LT #109] THEN #131 = #109\n';
      s+='  G1 X['+xpC+'-'+fm(duzC)+'] Y['+ypC+'-'+fm(r2C)+'] Z#131 F'+op.ilr+'.\n';
      s+='  G3 X['+xpC+'-'+fm(duzC)+'] Y['+ypC+'+'+fm(r2C)+'] Z#131 I0 J['+fm(r2C)+'] F'+op.ilr+'.\n';
      s+='  G1 X['+xpC+'+'+fm(duzC)+'] Y['+ypC+'+'+fm(r2C)+'] Z#131 F'+op.ilr+'.\n';
      s+='  IF [#130 LT '+pasoCntC+'] GOTO '+nNo+'\nG0 Z#116.\n';
      nNo+=100;
    } else if(op.tip==='yuzeyTarama'){
      s+=yuzeyTaramaKod(op,v,'b0');
    } else if(op.tip==='agizBicagi'){
      // AGIZ BICAGI TARAMA: X git-gel, her gecicte Y ve Z birlikte artiyor
      var agTk=op.agTkCap||v.v11;
      var agR2=agTk/2;
      var agFaz=op.agFazla||50;
      var agBoy=op.agParcaBoy||2000;
      var agDer=op.agDer||30;
      var agPas=op.agPaso||0.3;
      var agAciR=(op.agAci||25)*Math.PI/180;
      var agGecis=Math.ceil(agDer/agPas);
      var agX1=(0-agFaz-agR2), agX2=(agBoy+agFaz+agR2);
      var agYArtis=agPas*Math.tan(agAciR);
      s+='(AGIZ BICAGI TARAMA - Parca:'+agBoy+'mm Aci:'+(op.agAci||25)+' derece)\n';
      s+='#40 = '+fm(agX1)+'          (X BASLANGIC)\n';
      s+='#41 = '+fm(agX2)+'          (X BITIS)\n';
      s+='#42 = '+fm(agYArtis)+'        (Y ARTIS - HER GECIS)\n';
      s+='#43 = 0             (Y BASLANGIC)\n';
      s+='#120 = 0             (GECIS SAYAC)\n';
      var agB=op.tr==='b180'?'#111':'0', agG=op.tr==='b180'?'#114':'#116';
      s+='G0 X#40 Y#43 Z'+agG+'.\n';
      s+='G0 Z'+(op.tr==='b180'?'[#111 + #6]':'#6.')+'  (GUVENLI YAKLASMA)\n';
      s+='N'+nNo+'\n';
      s+='  #120 = #120 + 1\n';
      s+='  #43 = #43 + #42\n';
      s+='  G0 Y#43\n';
      s+='  G1 Z['+agB+' - [#120 * '+fm(agPas)+']] F'+op.ilr+'.\n';
      s+='  G1 X#41 F'+op.ilr+'.\n';
      s+='  #120 = #120 + 1\n';
      s+='  #43 = #43 + #42\n';
      s+='  G0 Y#43\n';
      s+='  G1 Z['+agB+' - [#120 * '+fm(agPas)+']] F'+op.ilr+'.\n';
      s+='  G1 X#40 F'+op.ilr+'.\n';
      s+='IF [#120 LT '+agGecis+'] GOTO '+nNo+'\n';
      s+='G0 Z'+agG+'.\n';
      nNo+=100;
    }
    s+='M9\n\n';
    return s;
  }

  function yB180Yeni(op){
    var ek1d=op.ek1Diag||0,ek1y=op.ek1YF||0,ek2d=op.ek2Diag||0,ek2y=op.ek2YF||0;
    var ek3d=op.ek3Diag||0,ek3y=op.ek3YF||0,ek4d=op.ek4Diag||0,ek4y=op.ek4YF||0;
    var ek5d=op.ek5Diag||0,ek5y=op.ek5YF||0,ek6d=op.ek6Diag||0,ek6y=op.ek6YF||0;
    // B180 versiyonu - koordinatlar ters (ayna)
    var v2=getV();
    var s='';
    var xp=G.length>0?(op.dDiag?'[#103 - '+gVX(0)+']':fm(op.dX)+'.'):((op.dDiag||(!op.dX&&!op.dY))?'[#103 - #124]':(fm(op.dX)+'.'));
    var yp=G.length>0?(op.dDiag?gVY(0):fm(op.dY)+'.'):((op.dDiag||(!op.dX&&!op.dY))?'#125':(fm(op.dY)+'.'));
    var zSt=v2.v6>0?'#117':'#112';

    if(G.length>0&&(op.tip==='helikalDis'||op.tip==='backboring')){xp=gVX(0);yp=gVY(0);}
    if(op.tip==='backboring'){
      s+='(G87 BACK BORING B180 Ø'+(op.bbCap||80)+'mm)\n';
      s+='G0 X'+xp+' Y'+yp+' Z#114.\n';
      // G87 alttan kesme (B180): R parcanin altinda, Z = #111 - #20
      var bbD=G.length>0?'#5':'#20';
      s+='#119 = [#111 - ['+bbD+' + #9 + #6]]  (G87 R NOKTASI - ALTTAN)'+'\n';
      s+='G98 G87 Z[#119 + ['+bbD+' + #9 + #6 - #20]] R#119 Q'+(op.bbQ||0.5)+' F'+op.ilr+'.\n';
      s+='G80\n';
    } else if(op.tip==='helikal'){
      s+=helisGen(op,true);
    } else if(op.tip==='pocket'){
      // B180'de X koordinatları ayna, güvenli düzlem #114
      var px1=op.pkX1||0,px2=op.pkX2||100,py1=op.pkY1||0,py2=op.pkY2||100;
      var pder=op.pkDer||5,ppasZ=op.pkPasZ||2,ppasXY=op.pkPasXY||10;
      var zKat=Math.ceil((pder+d89(op)+opE(op))/ppasZ),yPas=Math.ceil((py2-py1)/ppasXY);
      s+='(CEP B180 X['+fm(px1)+'-'+fm(px2)+'] Y['+fm(py1)+'-'+fm(py2)+'])\n';
      s+='G0 X[#103 - '+fm(px1)+'] Y'+fm(py1)+'. Z#114.\nG0 Z'+zSt+'.\n';
      s+='#109 = '+zR(r180(op),fm(pder))+'  (HEDEF Z)\n';
      s+='#140 = 0\nN'+nNo+'\n';
      s+='  #140 = #140 + 1\n';
      s+='  #108 = ['+zSt+' - [#140*'+fm(ppasZ)+']]\n  IF [#108 LT #109] THEN #108 = #109\n';
      s+='  G1 Z#108 F'+Math.round(op.ilr/3)+'.\n';
      s+='  #141 = 0\n  N'+(nNo+10)+'\n';
      s+='    #142 = '+fm(py1)+' + [#141*'+fm(ppasXY)+']\n';
      s+='    IF [#142 GT '+fm(py2)+'] THEN #142='+fm(py2)+'\n';
      s+='    G0 Z'+zSt+'.\n';
      s+='    G0 X[#103 - '+fm(px1)+'] Y#142.\n';
      s+='    G1 Z#108 F'+Math.round(op.ilr/3)+'.\n';
      s+='    G1 X[#103 - '+fm(px2)+'] F'+op.ilr+'.\n';
      s+='    #141 = #141 + 1\n';
      s+='    IF [#141 LE '+yPas+'] GOTO '+(nNo+10)+'\n';
      s+='IF [#140 LT '+zKat+'] GOTO '+nNo+'\n';
      s+='G0 Z#114.\n';nNo+=100;
    } else if(op.tip==='kontur'){
      var kr=op.knR||50,kder=op.knDer||20,kpas=op.knPas||2;
      var kZkat=Math.ceil((kder+d89(op)+opE(op))/kpas);
      var kCx=(G.length>0)?('[#103 - '+gVX(0)+']'):xp;
      var kCy=(G.length>0)?gVY(0):yp;
      s+='(KONTUR B180 R:'+fm(kr)+'mm DER:'+fm(kder)+'mm)\n';
      s+='G0 X['+kCx+' + '+fm(kr)+'] Y'+kCy+' Z#114.\nG0 Z'+zSt+'.\n';
      s+='#109 = '+zR(r180(op),fm(kder))+'  (HEDEF Z)\n';
      s+='#151 = 0\nN'+nNo+'\n';
      s+='  #151 = #151 + 1\n';
      s+='  #108 = ['+zSt+' - [#151*'+fm(kpas)+']]\n  IF [#108 LT #109] THEN #108 = #109\n';
      s+='  G1 Z#108 F'+Math.round(op.ilr/3)+'.\n';
      s+='  G2 I[-'+fm(kr)+'] J0. F'+op.ilr+'.\n';
      s+='IF [#151 LT '+kZkat+'] GOTO '+nNo+'\n';
      s+='G0 Z#114.\n';nNo+=100;
    } else if(op.tip==='helikalDis'){
      var hdr2=(op.dDer||50)/2,hdh=op.hdHatve||2,hdder=op.hdDer||30;
      var hdTur=Math.ceil((hdder+d89(op)+opE(op))/hdh);
      s+='(HELİKAL DİŞ B180 Ø'+(op.dDer||50)+'mm H:'+fm(hdh)+'mm)\n';
      s+='G0 X'+xp+' Y'+yp+' Z#114.\nG0 Z'+zSt+'.\n';
      s+='#109 = '+zR(r180(op),fm(hdder))+'  (HEDEF Z)\n';
      s+='G1 X['+xp+' - '+fm(hdr2)+'] F'+Math.round(op.ilr/3)+'.\n';
      s+='#105 = 0\nN'+nNo+'\n';
      s+='  #105 = #105 + 1\n';
      s+='  #108 = ['+zSt+' - [#105*'+fm(hdh)+']]\n  IF [#108 LT #109] THEN #108 = #109\n';
      s+='  G3 X['+xp+' - '+fm(hdr2)+'] I['+fm(hdr2)+'] Z#108 F'+fm((op.dev||500)*hdh)+'.\n';
      s+='IF [#105 LT '+hdTur+'] GOTO '+nNo+'\n';
      s+='G3 I['+fm(hdr2)+'] J0.\nG1 X'+xp+' F'+op.ilr+'.\nG0 Z#114.\n';
      nNo+=100;
      // Ek delikler - helikalDis B180
      var hdEkler=[
        {en:op.ekD1,ex:'[#103-#131]',ey:'#132'},
        {en:op.ekD2,ex:'[#103-#133]',ey:'#134'},
        {en:op.ekD3,ex:'[#103-#135]',ey:'#136'},
        {en:op.ekD4,ex:'[#103-#137]',ey:'#138'},
        {en:op.ekD5,ex:'[#103-#141]',ey:'#142'},
        {en:op.ekD6,ex:'[#103-#143]',ey:'#144'},
      ];
      hdEkler.forEach(function(ek){
        if(!ek.en)return;
        s+='G0 X'+ek.ex+' Y'+ek.ey+' Z#114.\nG0 Z#112.\n#109 = '+zR(r180(op),fm(hdder))+'  (HEDEF Z)\n';
        s+='G1 X['+ek.ex+' - '+fm(hdr2)+'] F'+Math.round(op.ilr/3)+'.\n';
        s+='#105 = 0\nN'+nNo+'\n';
        s+='  #105 = #105 + 1\n';
        s+='  #108 = ['+zSt+' - [#105*'+fm(hdh)+']]\n  IF [#108 LT #109] THEN #108 = #109\n';
      s+='  G3 X['+ek.ex+' - '+fm(hdr2)+'] I['+fm(hdr2)+'] Z#108 F'+fm((op.dev||500)*hdh)+'.\n';
        s+='IF [#105 LT '+hdTur+'] GOTO '+nNo+'\n';
        s+='G3 I['+fm(hdr2)+'] J0.\nG1 X'+ek.ex+' F'+op.ilr+'.\nG0 Z#114.\n';
        nNo+=100;
      });
    } else if(op.tip==='matkap'||op.tip==='udrill'){
      var mZoff=parseFloat(op.zOff)||0;
      var qVal=op.gagAktif?fm(op.gagQ||3):fm(v.v18);
      var pVal=op.gagBek>0?' P'+Math.round(op.gagBek*1000):'';
      var qpStr=op.gagAktif?(' Q'+qVal+pVal):'';
      var cevrim=op.gagAktif?'G83':'G81';
      if(G.length>0){
        var aktifG=op.gruplar&&op.gruplar.length>0?G.filter(function(g){return op.gruplar.some(function(x){return (x.id||x)===g.id;});}):G;
    aktifG.forEach(function(g){
          var gi=G.indexOf(g); var vx='[#103 - '+gVX(gi)+']',vy=gVY(gi);
          s+='(Delik '+(gi+1)+' B180)\n';
          s+='G0 X'+vx+' Y'+vy+' Z#114.\nG98 '+cevrim+' Z'+((function(){var z=parseFloat(g.b180zOff)||0;var dd=gVDer(gi,'b180');return zR(z?'[#111 '+(z<0?'- '+Math.abs(z):'+ '+z)+' + #8 + #6]':r180(op),dd);})())+' R'+((function(){var z=parseFloat(g.b180zOff)||0;return z?'[#111 '+(z<0?'- '+Math.abs(z):'+ '+z)+' + #8 + #6]':'#112';})())+qpStr+' F'+op.ilr+'.\n';
          if(op.ekD1 && ek1d)s+='    X[#103-#131] Y#132\n';
          if(op.ekD2 && ek2d)s+='    X[#103-#133] Y#134\n';
          if(op.ekD3)s+='    X[#103-#135] Y#136\n';
          if(op.ekD4)s+='    X[#103-#137] Y#138\n';
          if(op.ekD5)s+='    X[#103-#141] Y#142\n';
          if(op.ekD6)s+='    X[#103-#143] Y#144\n';
          if(op.ekKoord&&op.ekKoord.trim()){op.ekKoord.trim().split('\n').forEach(function(ln){var t=ln.trim();if(t)s+='    '+t+'\n';});}
          s+='G80\n';
        });
      } else {
        var xp=(op.dDiag||(!op.dX&&!op.dY))?'[#103 - #124]':(fm(op.dX)+'.'),yp='#125';
        if(op.gagAktif){
          var toplamDer=op.dDer+v.v18+v.v19+((op.tEmn!=null&&!isNaN(op.tEmn))?op.tEmn:v.emn);
          var turSayisi=Math.ceil(toplamDer/(op.gagQ||3));
          s+='G0 X'+xp+' Y'+yp+' Z#114.\nG0 Z#112.\n';
          s+='#109 = '+zR('#112','#20')+'  (HEDEF Z)\n';
          s+='#130 = 0\nN'+nNo+'\n';
          s+='  #130 = #130 + 1\n';
          s+='  #108 = #112 - #130 * '+qVal+'\n';
          s+='  IF [#108 LT #109] THEN #108 = #109\n';
          s+='  G1 Z#108 F'+op.ilr+'.\n';
          if(op.gagBek>0)s+='  G4 X'+op.gagBek+'.\n';
          s+='  G0 Z#112.\n';
          s+='  IF [#130 LT '+turSayisi+'] GOTO '+nNo+'\nG0 Z#114.\n';
          nNo+=100;
        } else {
          s+='G0 X'+(xp.indexOf('#103')>=0?xp:'[#103 - '+xp+']')+' Y'+yp+' Z#114.\nG98 G83 Z'+(op.zOff?zR('[#111 + '+(parseFloat(op.zOff)||0)+' + #8 + #6]','#20'):zR(r180(op),'#20'))+' R'+(op.zOff?'[#111 + '+(parseFloat(op.zOff)||0)+' + #8 + #6]':'#112')+qpStr+' F'+op.ilr+'.\n';
          if(op.ekD1 && ek1d)s+='    X[#103-#131] Y#132\n';
          if(op.ekD2 && ek2d)s+='    X[#103-#133] Y#134\n';
          if(op.ekD3)s+='    X[#103-#135] Y#136\n';
          if(op.ekD4)s+='    X[#103-#137] Y#138\n';
          if(op.ekD5)s+='    X[#103-#141] Y#142\n';
          if(op.ekD6)s+='    X[#103-#143] Y#144\n';
          if(op.ekKoord&&op.ekKoord.trim()){op.ekKoord.trim().split('\n').forEach(function(ln){var t=ln.trim();if(t)s+='    '+t+'\n';});}
          s+='G80\n';
        }
      }    } else if(op.tip==='dis'){
      var pStrBD2=op.disP?' P'+op.disP:'';
      if(G.length>0){
        var aktifGdB=op.gruplar&&op.gruplar.length>0?G.filter(function(g){return op.gruplar.some(function(x){return (x.id||x)===g.id;});}):G;
        aktifGdB.forEach(function(g,idx){
          var gi=G.indexOf(g); var vx=gVX(gi),vy=gVY(gi);
          var rB=(function(){var z=parseFloat(g.b180zOff)||0;return z?'[#111 '+(z<0?'- '+Math.abs(z):'+ '+z)+' + #8 + #6]':'#112';})();
          var zB=zR(rB==='#112'?r180(op):rB,gVDer(gi,'b180'));
          s+='(Dis '+(gi+1)+' B180)\n';
          s+='G0 X[#103 - '+vx+'] Y'+vy+' Z#114.\n';
          s+='G98 '+op.dTip+' Z'+zB+' R'+rB+pStrBD2+' F['+op.dev+'*'+op.hatve+']\nG80\n';
        });
      } else {
      var xp='[#103 - #124]',yp='#125';
      var zStrBD2=(parseFloat(op.zOff)||0)!==0?zR('[#111 + '+(parseFloat(op.zOff)||0)+' + #8 + #6]','#20'):'[#112 - [#8 + #6 + #20]]';
      var rStrBD2=(parseFloat(op.zOff)||0)!==0?'[#111 + '+(parseFloat(op.zOff)||0)+' + #8 + #6]':'#112';
      s+='G0 X'+xp+' Y'+yp+' Z#114.\nG98 '+op.dTip+' Z'+zStrBD2+' R'+rStrBD2+pStrBD2+' F['+op.dev+'*'+op.hatve+'].\n';
      if(op.ekD1 && ek1d)s+='    X[#103-#131] Y#132\n';
      if(op.ekD2 && ek2d)s+='    X[#103-#133] Y#134\n';
      if(op.ekD3)s+='    X[#103-#135] Y#136\n';
      if(op.ekD4)s+='    X[#103-#137] Y#138\n';
      if(op.ekD5)s+='    X[#103-#141] Y#142\n';
      if(op.ekD6)s+='    X[#103-#143] Y#144\n';
      if(op.ekKoord&&op.ekKoord.trim()){op.ekKoord.trim().split('\n').forEach(function(ln){var t=ln.trim();if(t)s+='    '+t+'\n';});}
      s+='G80\n';
      }
    } else if(op.tip==='rayba'){
      var xp=op.dDiag?'[#103 - #124]':fm(op.dX)+'.',yp=op.dDiag?'#125':fm(op.dY)+'.';
      s+='G0 X'+xp+' Y'+yp+' Z#114.\nG98 G85 Z'+zR(r180(op),'#20')+' R#112 F'+op.ilr+'.\nG80\n';
    } else if(op.tip==='fineboring'){
      var xp=op.dDiag?'[#103 - #124]':fm(op.dX)+'.',yp=op.dDiag?'#125':fm(op.dY)+'.';
      s+='G0 X'+xp+' Y'+yp+' Z#114.\nG98 G76 Z'+zR(r180(op),'#20')+' R#112 Q#22 F'+op.ilr+'.\nG80\n';
    } else if(op.tip==='diskalemi'){
      var xp=(op.dDiag||(!op.dX&&!op.dY))?'[#103 - #124]':(fm(op.dX)+'.'),yp='#125';
      var tur=Math.ceil((op.dDer+d89(op)+opE(op))/op.dkP),fI=Math.round(op.dev*op.hatve);
      s+='G0 X'+xp+' Y'+yp+' Z#114.\nG0 Z#112.\n#109 = '+zR(r180(op),'#20')+'  (HEDEF Z)\n';
      s+='#123 = 0\nN'+nNo+'\n';
      s+='  #123 = #123 + 1\n';
      s+='  #108 = [#112 - #123 * #22]\n  IF [#108 LT #109] THEN #108 = #109\n  G1 Z#108 F'+fI+'.\n  G4 X0.1\n';
      s+='  IF [#123 LT '+tur+'] GOTO '+nNo+'\nG0 Z#114.\n';
      nNo+=100;
      if(op.ekD1||op.ekD2||op.ekD3||op.ekD4){
        var tur2=Math.ceil((op.dDer+d89(op)+opE(op))/op.dkP);
        if(op.ekD1){s+='G0 X[#103-#131] Y#132 Z#114.\nG0 Z#112.\n#109 = '+zR(r180(op),'#20')+'  (HEDEF Z)\n#123=0\nN'+nNo+'\n  #123=#123+1\n  #108 = [#112 - #123 * #22]\n  IF [#108 LT #109] THEN #108 = #109\n  G1 Z#108 F'+fI+'.\n  G4 X0.1\n  IF [#123 LT '+tur2+'] GOTO '+nNo+'\nG0 Z#114.\n';nNo+=100;}
        if(op.ekD2){s+='G0 X[#103-#133] Y#134 Z#114.\nG0 Z#112.\n#109 = '+zR(r180(op),'#20')+'  (HEDEF Z)\n#123=0\nN'+nNo+'\n  #123=#123+1\n  #108 = [#112 - #123 * #22]\n  IF [#108 LT #109] THEN #108 = #109\n  G1 Z#108 F'+fI+'.\n  G4 X0.1\n  IF [#123 LT '+tur2+'] GOTO '+nNo+'\nG0 Z#114.\n';nNo+=100;}
        if(op.ekD3){s+='G0 X[#103-#135] Y#136 Z#114.\nG0 Z#112.\n#109 = '+zR(r180(op),'#20')+'  (HEDEF Z)\n#123=0\nN'+nNo+'\n  #123=#123+1\n  #108 = [#112 - #123 * #22]\n  IF [#108 LT #109] THEN #108 = #109\n  G1 Z#108 F'+fI+'.\n  G4 X0.1\n  IF [#123 LT '+tur2+'] GOTO '+nNo+'\nG0 Z#114.\n';nNo+=100;}
        if(op.ekD4){s+='G0 X[#103-#137] Y#138 Z#114.\nG0 Z#112.\n#109 = '+zR(r180(op),'#20')+'  (HEDEF Z)\n#123=0\nN'+nNo+'\n  #123=#123+1\n  #108 = [#112 - #123 * #22]\n  IF [#108 LT #109] THEN #108 = #109\n  G1 Z#108 F'+fI+'.\n  G4 X0.1\n  IF [#123 LT '+tur2+'] GOTO '+nNo+'\nG0 Z#114.\n';nNo+=100;}
        if(op.ekD5){s+='G0 X[#103-#141] Y#142 Z#114.\nG0 Z#112.\n#109 = '+zR(r180(op),'#20')+'  (HEDEF Z)\n#123=0\nN'+nNo+'\n  #123=#123+1\n  #108 = [#112 - #123 * #22]\n  IF [#108 LT #109] THEN #108 = #109\n  G1 Z#108 F'+fI+'.\n  G4 X0.1\n  IF [#123 LT '+tur2+'] GOTO '+nNo+'\nG0 Z#114.\n';nNo+=100;}
        if(op.ekD6){s+='G0 X[#103-#143] Y#144 Z#114.\nG0 Z#112.\n#109 = '+zR(r180(op),'#20')+'  (HEDEF Z)\n#123=0\nN'+nNo+'\n  #123=#123+1\n  #108 = [#112 - #123 * #22]\n  IF [#108 LT #109] THEN #108 = #109\n  G1 Z#108 F'+fI+'.\n  G4 X0.1\n  IF [#123 LT '+tur2+'] GOTO '+nNo+'\nG0 Z#114.\n';nNo+=100;}
      }    } else if(op.tip==='yarimU'){
      // U-SLOT B180 (dikey): sag duz + alt yarim daire + sol duz (ust acik) - HER GIT/GEL 1 PASO
      var xpU=op.dDiag?'[#103 - #124]':fm(op.dX)+'.',ypU=op.dDiag?'#125':fm(op.dY)+'.';
      var tkCapU=op.ydTkCap||v.v11; var r2U=((op.ydCap||80)-tkCapU)/2, duzU=(op.ydDuz||40)/2, pasoU=op.ydPaso||1;
      var pasoCntU=Math.ceil((op.ydDer+v.v18+v.v19+((op.tEmn!=null&&!isNaN(op.tEmn))?op.tEmn:v.emn))/pasoU);
      s+='G0 X['+xpU+'+'+fm(r2U)+'] Y['+ypU+'+'+fm(duzU)+'] Z#114.\nG0 Z#112.\n';
      s+='#109 = '+zR(r180(op),'#23')+'  (HEDEF Z)\n';
      s+='#130=0\nN'+nNo+'\n';
      s+='  #130=#130+1\n';
      s+='  #131=#112-#130*'+fm(pasoU)+'\n';
      s+='  IF [#131 LT #109] THEN #131 = #109\n';
      s+='  G1 X['+xpU+'+'+fm(r2U)+'] Y['+ypU+'-'+fm(duzU)+'] Z#131 F'+op.ilr+'.\n';
      s+='  G2 X['+xpU+'-'+fm(r2U)+'] Y['+ypU+'-'+fm(duzU)+'] Z#131 I[-'+fm(r2U)+'] J0 F'+op.ilr+'.\n';
      s+='  G1 X['+xpU+'-'+fm(r2U)+'] Y['+ypU+'+'+fm(duzU)+'] Z#131 F'+op.ilr+'.\n';
      s+='  #130=#130+1\n';
      s+='  #131=#112-#130*'+fm(pasoU)+'\n';
      s+='  IF [#131 LT #109] THEN #131 = #109\n';
      s+='  G1 X['+xpU+'-'+fm(r2U)+'] Y['+ypU+'-'+fm(duzU)+'] Z#131 F'+op.ilr+'.\n';
      s+='  G3 X['+xpU+'+'+fm(r2U)+'] Y['+ypU+'-'+fm(duzU)+'] Z#131 I['+fm(r2U)+'] J0 F'+op.ilr+'.\n';
      s+='  G1 X['+xpU+'+'+fm(r2U)+'] Y['+ypU+'+'+fm(duzU)+'] Z#131 F'+op.ilr+'.\n';
      s+='  IF [#130 LT '+pasoCntU+'] GOTO '+nNo+'\nG0 Z#114.\n';
      nNo+=100;
    } else if(op.tip==='yarimC'){
      // U-SLOT B180: ust duz + sol yarim daire + alt duz (sag acik) - HER GIT/GEL 1 PASO
      var xpC=op.dDiag?'[#103 - #124]':fm(op.dX)+'.',ypC=op.dDiag?'#125':fm(op.dY)+'.';
      var tkCapC=op.ydTkCap||v.v11; var r2C=((op.ydCap||80)-tkCapC)/2, duzC=(op.ydDuz||40)/2, pasoC=op.ydPaso||1;
      var pasoCntC=Math.ceil((op.ydDer+v.v18+v.v19+((op.tEmn!=null&&!isNaN(op.tEmn))?op.tEmn:v.emn))/pasoC);
      s+='G0 X['+xpC+'+'+fm(duzC)+'] Y['+ypC+'+'+fm(r2C)+'] Z#114.\nG0 Z#112.\n';
      s+='#109 = '+zR(r180(op),'#23')+'  (HEDEF Z)\n';
      s+='#130=0\nN'+nNo+'\n';
      s+='  #130=#130+1\n';
      s+='  #131=#112-#130*'+fm(pasoC)+'\n';
      s+='  IF [#131 LT #109] THEN #131 = #109\n';
      s+='  G1 X['+xpC+'-'+fm(duzC)+'] Y['+ypC+'+'+fm(r2C)+'] Z#131 F'+op.ilr+'.\n';
      s+='  G2 X['+xpC+'-'+fm(duzC)+'] Y['+ypC+'-'+fm(r2C)+'] Z#131 I0 J[-'+fm(r2C)+'] F'+op.ilr+'.\n';
      s+='  G1 X['+xpC+'+'+fm(duzC)+'] Y['+ypC+'-'+fm(r2C)+'] Z#131 F'+op.ilr+'.\n';
      s+='  #130=#130+1\n';
      s+='  #131=#112-#130*'+fm(pasoC)+'\n';
      s+='  IF [#131 LT #109] THEN #131 = #109\n';
      s+='  G1 X['+xpC+'-'+fm(duzC)+'] Y['+ypC+'-'+fm(r2C)+'] Z#131 F'+op.ilr+'.\n';
      s+='  G3 X['+xpC+'-'+fm(duzC)+'] Y['+ypC+'+'+fm(r2C)+'] Z#131 I0 J['+fm(r2C)+'] F'+op.ilr+'.\n';
      s+='  G1 X['+xpC+'+'+fm(duzC)+'] Y['+ypC+'+'+fm(r2C)+'] Z#131 F'+op.ilr+'.\n';
      s+='  IF [#130 LT '+pasoCntC+'] GOTO '+nNo+'\nG0 Z#114.\n';
      nNo+=100;
    } else if(op.tip==='yuzeyTarama'){
      s+=yuzeyTaramaKod(op,v,'b180');
    }
    s+='M9\n\n';
    return s;
  }

  function yB180(op){
  var qpStr='';
    var ek1d=op.ek1Diag||0,ek1y=op.ek1YF||0,ek2d=op.ek2Diag||0,ek2y=op.ek2YF||0;
    var ek3d=op.ek3Diag||0,ek3y=op.ek3YF||0,ek4d=op.ek4Diag||0,ek4y=op.ek4YF||0;
    var ek5d=op.ek5Diag||0,ek5y=op.ek5YF||0,ek6d=op.ek6Diag||0,ek6y=op.ek6YF||0;
    var s='',gC=op.bek>0?'G82':'G86',pS=op.bek>0?' P'+Math.round(op.bek*1000):'';
    if(op.tip==='egimli') return egimliZikzakKod(op, true);
        var ek1d=op.ek1Diag||0,ek1y=op.ek1YF||0,ek2d=op.ek2Diag||0,ek2y=op.ek2YF||0;
    var ek3d=op.ek3Diag||0,ek3y=op.ek3YF||0,ek4d=op.ek4Diag||0,ek4y=op.ek4YF||0;
    var ek5d=op.ek5Diag||0,ek5y=op.ek5YF||0;
    var zSt='#112'; // Grup bazlı b180zOff ile override edilecek
    if(op.tip==='kaba'||op.tip==='final'){
      var gList=op.gruplar&&op.gruplar.length>0?G.filter(function(g){return op.gruplar.some(function(x){return (x.id||x)===g.id;});}):(op.grupId>0?G.filter(function(g){return g.id===op.grupId;}):G);
      var kMod=op.kabaMod||'g86';
      if(gList.length>0){
        if(kMod==='g86'){
          gList.forEach(function(g,idx){
            var ri=G.indexOf(g),vx=gVX(ri),vy=gVY(ri);
            var baseDer=parseFloat(g.b180d)||0, baseDerV=gVDer(ri,'b180');
            var kList=gKademeList(g,true,op);
            kList.forEach(function(kd,ki){
              var derV=(ki===0||kd.der===baseDer)?baseDerV:('#'+(162+ri*4+(ki-1)));
              var rK180=kd.zOff!==0?('[#111 '+(kd.zOff<0?'- '+Math.abs(kd.zOff):'+ '+Math.abs(kd.zOff))+' + #8 + #6]'):'#112';
              var zbK180=kd.zOff!==0?zR(rK180,derV):zR(r180(op),derV);
              s+='(--- B180 '+(idx+1)+'. DELIK - STANDART G86'+(kList.length>1?' '+(ki+1)+'. KADEME [Z ofset:'+kd.zOff+']':'')+' ---)\n';
              s+='G0 X[#103 - '+vx+'] Y'+vy+' Z#114.\n';
              s+='G98 G86 X[#103 - '+vx+'] Y'+vy+' Z'+zbK180+' R'+rK180+' F'+op.ilr+'.\n';
              s+='G80\n\n';
            });
          });
        } else {
          gList.forEach(function(g,idx){
            var ri=G.indexOf(g),vx=gVX(ri),vy=gVY(ri);
            var baseDer=parseFloat(g.b180d)||0, baseDerV=gVDer(ri,'b180');
            var kList=gKademeList(g,true,op);
            kList.forEach(function(kd,ki){
              var derV=(ki===0||kd.der===baseDer)?baseDerV:('#'+(162+ri*4+(ki-1)));
              var rK180=kd.zOff!==0?('[#111 '+(kd.zOff<0?'- '+Math.abs(kd.zOff):'+ '+Math.abs(kd.zOff))+' + #8 + #6]'):'#112';
              var zbK180=kd.zOff!==0?zR(rK180,derV):zR(r180(op),derV);
              s+='(--- B180 '+(idx+1)+'. DELIK'+(kList.length>1?' '+(ki+1)+'. KADEME [Z ofset:'+kd.zOff+']':'')+' ---)\n';
              if(ki===0) s+='G0 X[#103 - '+vx+'] Y'+vy+' Z#114.\n';
              s+='G0 Z'+rK180+'.\n';
              s+='G1 Z'+zbK180+' F'+op.ilr+'.\n';
              if(op.bek>0) s+='G4 X'+op.bek+'.\n';
            });
            s+='G0 Z#114.\n\n';
          });
        }
        s+='M9\n';
      }
    } else if(op.tip==='rayba'){
      var gListR=op.gruplar&&op.gruplar.length>0?G.filter(function(g){return op.gruplar.some(function(x){return (x.id||x)===g.id;});}):(op.grupId>0?G.filter(function(g){return g.id===op.grupId;}):G);
      var rMod=op.raybaMod||'g85';
      if(gListR.length>0){
        if(rMod==='g85'){
          gListR.forEach(function(g,idx){
            var ri=G.indexOf(g),vx=gVX(ri),vy=gVY(ri);
            var baseDer=parseFloat(g.b180d)||0, baseDerV=gVDer(ri,'b180');
            var kList=gKademeList(g,true,op);
            kList.forEach(function(kd,ki){
              var derV=(ki===0||kd.der===baseDer)?baseDerV:('#'+(162+ri*4+(ki-1)));
              var rK180=kd.zOff!==0?('[#111 '+(kd.zOff<0?'- '+Math.abs(kd.zOff):'+ '+Math.abs(kd.zOff))+' + #8 + #6]'):'#112';
              var zbK180=kd.zOff!==0?zR(rK180,derV):zR(r180(op),derV);
              s+='(--- B180 '+(idx+1)+'. DELIK - STANDART G85'+(kList.length>1?' '+(ki+1)+'. KADEME [Z ofset:'+kd.zOff+']':'')+' ---)\n';
              s+='G0 X[#103 - '+vx+'] Y'+vy+' Z#114.\n';
              s+='G98 G85 X[#103 - '+vx+'] Y'+vy+' Z'+zbK180+' R'+rK180+' F'+op.ilr+'.\n';
              s+='G80\n\n';
            });
          });
        } else {
          gListR.forEach(function(g,idx){
            var ri=G.indexOf(g),vx=gVX(ri),vy=gVY(ri);
            var baseDer=parseFloat(g.b180d)||0, baseDerV=gVDer(ri,'b180');
            var kList=gKademeList(g,true,op);
            kList.forEach(function(kd,ki){
              var derV=(ki===0||kd.der===baseDer)?baseDerV:('#'+(162+ri*4+(ki-1)));
              var rK180=kd.zOff!==0?('[#111 '+(kd.zOff<0?'- '+Math.abs(kd.zOff):'+ '+Math.abs(kd.zOff))+' + #8 + #6]'):'#112';
              var zbK180=kd.zOff!==0?zR(rK180,derV):zR(r180(op),derV);
              s+='(--- B180 '+(idx+1)+'. DELIK - G1 RAYBA'+(kList.length>1?' '+(ki+1)+'. KADEME [Z ofset:'+kd.zOff+']':'')+' ---)\n';
              if(ki===0) s+='G0 X[#103 - '+vx+'] Y'+vy+' Z#114.\n';
              s+='G0 Z'+rK180+'.\n';
              s+='G1 Z'+zbK180+' F'+op.ilr+'.\n';
              if(op.bek>0) s+='G4 X'+op.bek+'.\n';
              s+='G1 Z'+rK180+'. F'+op.ilr+'.\n';
            });
            s+='G0 Z#114.\n\n';
          });
        }
        s+='M9\n';
      }
    } else if(op.tip==='tarama'){
      var gList=op.gruplar&&op.gruplar.length>0?G.filter(function(g){return op.gruplar.some(function(x){return (x.id||x)===g.id;});}):(op.grupId>0?G.filter(function(g){return g.id===op.grupId;}):G);
      var tMerkez180=op.tYaklasim==='merkez';
      var tFP180=Math.max(1,Math.round(op.ilr/3));
      gList.forEach(function(g,gi){
        var ri=G.indexOf(g);
        var vx=gVX(ri),vy=gVY(ri),voff=gVOff(ri,'b180');
        var baseDer=parseFloat(g.b180d)||0, baseDerV=gVDer(ri,'b180');
        var kList=gKademeList(g,true,op);
        if(tMerkez180) s+='G0 X[#103 - '+vx+'] Y'+vy+' Z#114.\n';
        kList.forEach(function(kd,ki){
          var b180z=kd.zOff;
          var zStB180=b180z!==0?('[#111 '+(b180z<0?'- '+Math.abs(b180z):'+ '+Math.abs(b180z))+' + #8 + #6]'):'#112';
          var dVarB180=(ki===0||kd.der===baseDer)?baseDerV:('#'+(162+ri*4+(ki-1)));
          var zHdB180=zR(zStB180,dVarB180);
          s+='(--- B180 '+(gi+1)+'. DELIK'+(kList.length>1?' '+(ki+1)+'. KADEME':'')+(b180z!==0?' [Z ofset:'+b180z+']':'')+' ---)\n';
          s+='#123 = 0\n#109 = '+zHdB180+'  (HEDEF Z)\n';
          if(!tMerkez180 && ki===0) s+='G0 X[#103 - '+vx+' - '+voff+'] Y'+vy+' Z#114.\n';
          s+='G0 Z'+zStB180+'.\n';
          if(tMerkez180) s+='G1 X[#103 - '+vx+' - '+voff+'] Y'+vy+' F'+tFP180+'.\n';
          s+='N'+nNo+'\n#123 = #123 + 1\n#108 = '+zStB180+' - #123 * #7\nIF [#108 LT #109] THEN #108 = #109\nG1 Z#108 F'+op.ilr+'.\n'+(op.tYon==='climb'?'G3':'G2')+' I'+voff+' J0.\nIF [#108 GT #109] GOTO '+nNo+'\n';
          if(tMerkez180) s+='G1 X[#103 - '+vx+'] Y'+vy+' F'+op.ilr+'.\n';
          nNo+=100;
        });
        s+='G0 Z#114.\n\n';
      });
      s+='M9\n\n';
    } else if(op.tip==='havsa'){
      var gListH=G;
      gListH.forEach(function(g,gi){
        var ri=G.indexOf(g);var vx=gVX(ri),vy=gVY(ri);
        if(op.havsaMod==='heliselKonik'){
          s+='(Delik '+(gi+1)+' B180 HELISEL KONIK HAVSA )\n';
          s+='#121 = #126\n';
          s+='#122 = [#111 + #6]\n';
          s+='#123 = 0\n';
          s+='G0 X[#103 - '+vx+' - #126] Y'+vy+' Z#114.\n';
          s+='G1 Z[#111 + #6] F'+op.ilr+'.\n';
          s+='N'+nNo+'\n';
          s+='#123 = #123 + 1\n';
          s+='(1. YARIM TUR 0->180 DERECE)\n';
          s+='#122 = #122 - [#17 * 0.5]\n';
          s+='IF [#122 LT [#111 - #16]] THEN #122 = [#111 - #16]\n';
          s+='#139 = #121\n';
          s+='#121 = #121 - [#134 * 0.5]\n';
          s+='IF [#121 LT #129] THEN #121 = #129\n';
          s+='#138 = [#139 + #121] * 0.5\n';
          s+='G3 X[#103 - '+vx+' + #121] Y'+vy+' Z#122 I#138 J0. F'+op.ilr+'.\n';
          s+='(2. YARIM TUR 180->360 DERECE)\n';
          s+='#122 = #122 - [#17 * 0.5]\n';
          s+='IF [#122 LT [#111 - #16]] THEN #122 = [#111 - #16]\n';
          s+='#139 = #121\n';
          s+='#121 = #121 - [#134 * 0.5]\n';
          s+='IF [#121 LT #129] THEN #121 = #129\n';
          s+='#138 = [#139 + #121] * 0.5\n';
          s+='G3 X[#103 - '+vx+' - #121] Y'+vy+' Z#122 I-#138 J0. F'+op.ilr+'.\n';
          s+='IF [#123 LT #128] GOTO '+nNo+'\n';
          s+='(DIPTE TAM TUR TEMIZLEME)\n';
          s+='G3 X[#103 - '+vx+' - #121] Y'+vy+' I#121 J0. F'+op.ilr+'.\n';
          s+='G1 X[#103 - '+vx+'] Y'+vy+' F'+op.ilr+'.\n';
          s+='G0 Z#114.\n\n';
        }else{
          s+='(Delik '+(gi+1)+' B180 HAVSA)\n';
          s+='#120 = [#103 - '+vx+' - #126]\n';
          s+='#125 = #126\n';
          s+='#123 = 0\n';
          s+='G0 X[#103 - '+vx+' - #126] Y'+vy+' Z#114.\n';
          s+='G0 Z[#111 + #6]\n';
          s+='N'+nNo+'\n';
          s+='#123 = #123 + 1\n';
          s+='#121 = #111 + #6 - #123 * #17\nIF [#121 LT [#111 - #16]] THEN #121 = #111 - #16\nG1 Z#121 F'+op.ilr+'.\n';
          s+='IF [#123 MOD 2 EQ 1] GOTO '+(nNo+50)+'\n';
          s+='G2 I#125 J0.\n';
          s+='GOTO '+(nNo+60)+'\n';
          s+='N'+(nNo+50)+'\n';
          s+='G3 I#125 J0.\n';
          s+='N'+(nNo+60)+'\n';
          s+='#120 = #120 + #17\n';
          s+='#125 = #125 - #17\n';
          s+='G0 X#120\n';
          s+='IF [#123 LT #128] GOTO '+nNo+'\n';
          s+='G0 Z#114.\n\n';
        }
        nNo+=100;
      });
      s+='M9\n';
    } else if(op.tip==='matkap'||op.tip==='udrill'){
      var matkGrupB=op.grupId>0?G.find(function(g){return g.id===op.grupId;}):null;
      var mDDB=matkGrupB?matkGrupB.diag:(op.mDiag||0);
      var xp=mDDB>0?'#124':'0.',yp=mDDB>0?'#125':'0.';
      var qVal=op.gagAktif?fm(op.gagQ||3):fm(v.v8);
      var pVal=op.gagBek>0?' P'+Math.round(op.gagBek*1000):'';
      if(op.gagAktif){
        var toplamDer=op.dDer+v.v8+v.v9;
        var turSayisi=Math.ceil(toplamDer/(op.gagQ||3));
        s+='(GAGALAMA - '+turSayisi+' TUR Q='+qVal+'mm)\n';
        var bxp='[#103 - '+xp+']';
        s+='G0 X'+bxp+' Y'+yp+' Z#114.\nG0 Z#112.\n';
        s+='#130 = 0\n';
        s+='N'+nNo+'\n';
        s+='#130 = #130 + 1\n';
        s+='G1 Z[#115 - #130 * '+qVal+'] F'+op.ilr+'.\n';
        if(op.gagBek>0)s+='G4 X'+op.gagBek+'.\n';
        s+='G0 Z#115.\n';
        s+='IF [#130 LT '+turSayisi+'] GOTO '+nNo+'\n';
        s+='G0 Z#116.\n';
        nNo+=100;
      } else {
        s+='G0 X[#103 - '+xp+'] Y'+yp+' Z#114.\nG98 G83 Z'+(op.zOff?zR('[#111 + '+(parseFloat(op.zOff)||0)+' + #8 + #6]','#20'):zR(r180(op),'#20'))+' R'+(op.zOff?'[#111 + '+(parseFloat(op.zOff)||0)+' + #8 + #6]':'#112')+qpStr+' F'+op.ilr+'.\n';
        if(op.ekD1 && ek1d)s+='    X#131 Y#132\n';
        if(op.ekD2 && ek2d)s+='    X#133 Y#134\n';
        if(op.ekD3 && ek3d)s+='    X#135 Y#136\n';
        if(op.ekD4 && ek4d)s+='    X#137 Y#138\n';
        if(op.ekD5)s+='    X#141 Y#142\n';
        if(op.ekD6)s+='    X#143 Y#144\n';
        if(op.ekKoord&&op.ekKoord.trim()){op.ekKoord.trim().split('\n').forEach(function(ln){var t=ln.trim();if(t)s+='    '+t+'\n';});}
        s+='G80\n';
      }
    } else if(op.tip==='rayba'){
      var xp=op.dDiag?'[#103 - #124]':fm(op.dX)+'.',yp=op.dDiag?'#125':fm(op.dY)+'.';
      s+='G0 X'+xp+' Y'+yp+' Z#114.\nG98 G85 Z'+zR(r180(op),'#20')+' R#112 F'+op.ilr+'.\nG80\n';
    } else if(op.tip==='yarimC'){
      // C sekli B180 (yatay, ayna): ust duz + sol yarim daire + alt duz - HER GIT/GEL 1 PASO
      var xpC=G.length>0?'[#103 - '+gVX(0)+']':fm(op.dX||0)+'.';
      var ypC=G.length>0?gVY(0):fm(op.dY||0)+'.';
      var tkCapC=op.ydTkCap||v.v11; var r2C=((op.ydCap||80)-tkCapC)/2, duzC=(op.ydDuz||40)/2, pasoC=op.ydPaso||1;
      var pasoCntC=v.v6>0?Math.ceil((op.ydDer+v.v19-v.gp)/pasoC):Math.ceil((op.ydDer+v.v18+v.v19+((op.tEmn!=null&&!isNaN(op.tEmn))?op.tEmn:v.emn))/pasoC);
      s+='(YARIM DELIK C B180 - O'+op.ydCap+'mm)\n';
      s+='G0 X['+xpC+' + '+fm(duzC)+'] Y['+ypC+' + '+fm(r2C)+'] Z#114.\n';
      s+='G0 Z#112.\n';
      s+='#109 = '+zR(r180(op),'#23')+'  (HEDEF Z)\n';
      s+='#105=0\nN'+nNo+'\n';
      s+='  #105=#105+1\n';
      s+='  #106=#112-#105*'+fm(pasoC)+'\n';
      s+='  IF [#106 LT #109] THEN #106 = #109\n';
      s+='  G1 X['+xpC+' - '+fm(duzC)+'] Y['+ypC+' + '+fm(r2C)+'] Z#106 F'+op.ilr+'.\n';
      s+='  G2 X['+xpC+' - '+fm(duzC)+'] Y['+ypC+' - '+fm(r2C)+'] Z#106 I0 J[-'+fm(r2C)+'] F'+op.ilr+'.\n';
      s+='  G1 X['+xpC+' + '+fm(duzC)+'] Y['+ypC+' - '+fm(r2C)+'] Z#106 F'+op.ilr+'.\n';
      s+='  #105=#105+1\n';
      s+='  #106=#112-#105*'+fm(pasoC)+'\n';
      s+='  IF [#106 LT #109] THEN #106 = #109\n';
      s+='  G1 X['+xpC+' - '+fm(duzC)+'] Y['+ypC+' - '+fm(r2C)+'] Z#106 F'+op.ilr+'.\n';
      s+='  G3 X['+xpC+' - '+fm(duzC)+'] Y['+ypC+' + '+fm(r2C)+'] Z#106 I0 J['+fm(r2C)+'] F'+op.ilr+'.\n';
      s+='  G1 X['+xpC+' + '+fm(duzC)+'] Y['+ypC+' + '+fm(r2C)+'] Z#106 F'+op.ilr+'.\n';
      s+='IF [#105 LT '+pasoCntC+'] GOTO '+nNo+'\n';
      s+='G0 Z#114.\n';
      nNo+=100;
    } else if(op.tip==='yarimU'){
      // U sekli B180 (dikey, ayna): sag duz + alt yarim daire + sol duz - HER GIT/GEL 1 PASO
      var xpU=G.length>0?'[#103 - '+gVX(0)+']':fm(op.dX||0)+'.';
      var ypU=G.length>0?gVY(0):fm(op.dY||0)+'.';
      var tkCapU=op.ydTkCap||v.v11; var r2U=((op.ydCap||80)-tkCapU)/2, duzU=(op.ydDuz||40)/2, pasoU=op.ydPaso||1;
      var pasoCntU=v.v6>0?Math.ceil((op.ydDer+v.v19-v.gp)/pasoU):Math.ceil((op.ydDer+v.v18+v.v19+((op.tEmn!=null&&!isNaN(op.tEmn))?op.tEmn:v.emn))/pasoU);
      s+='(YARIM DELIK U B180 - O'+op.ydCap+'mm)\n';
      s+='G0 X['+xpU+' + '+fm(r2U)+'] Y['+ypU+' + '+fm(duzU)+'] Z#114.\n';
      s+='G0 Z#112.\n';
      s+='#109 = '+zR(r180(op),'#23')+'  (HEDEF Z)\n';
      s+='#105=0\nN'+nNo+'\n';
      s+='  #105=#105+1\n';
      s+='  #106=#112-#105*'+fm(pasoU)+'\n';
      s+='  IF [#106 LT #109] THEN #106 = #109\n';
      s+='  G1 X['+xpU+' + '+fm(r2U)+'] Y['+ypU+' - '+fm(duzU)+'] Z#106 F'+op.ilr+'.\n';
      s+='  G2 X['+xpU+' - '+fm(r2U)+'] Y['+ypU+' - '+fm(duzU)+'] Z#106 I[-'+fm(r2U)+'] J0 F'+op.ilr+'.\n';
      s+='  G1 X['+xpU+' - '+fm(r2U)+'] Y['+ypU+' + '+fm(duzU)+'] Z#106 F'+op.ilr+'.\n';
      s+='  #105=#105+1\n';
      s+='  #106=#112-#105*'+fm(pasoU)+'\n';
      s+='  IF [#106 LT #109] THEN #106 = #109\n';
      s+='  G1 X['+xpU+' - '+fm(r2U)+'] Y['+ypU+' - '+fm(duzU)+'] Z#106 F'+op.ilr+'.\n';
      s+='  G3 X['+xpU+' + '+fm(r2U)+'] Y['+ypU+' - '+fm(duzU)+'] Z#106 I['+fm(r2U)+'] J0 F'+op.ilr+'.\n';
      s+='  G1 X['+xpU+' + '+fm(r2U)+'] Y['+ypU+' + '+fm(duzU)+'] Z#106 F'+op.ilr+'.\n';
      s+='IF [#105 LT '+pasoCntU+'] GOTO '+nNo+'\n';
      s+='G0 Z#114.\n';
      nNo+=100;
    } else if(op.tip==='fineboring'){
      var xp=op.dDiag?'[#103 - '+gVX(0)+']':fm(op.dX)+'.',yp=op.dDiag?gVY(0):fm(op.dY)+'.';
      s+='G0 X'+xp+' Y'+yp+' Z#114.\nG98 G76 Z'+zR(r180(op),'#20')+' R#112 Q#22 F'+op.ilr+'.\nG80\n';
    } else if(op.tip==='dis'){
      var xp='[#103 - #124]',yp='#125';
      var pStrBD=op.disP?' P'+op.disP:'';
      var zStrBD=(parseFloat(op.zOff)||0)!==0?zR('[#111 + '+(parseFloat(op.zOff)||0)+' + #8 + #6]','#20'):'[#112 - [#8 + #6 + #20]]';
      var rStrBD=(parseFloat(op.zOff)||0)!==0?'[#111 + '+(parseFloat(op.zOff)||0)+' + #8 + #6]':'#112';
      s+='G0 X'+xp+' Y'+yp+' Z#114.\nG98 '+op.dTip+' Z'+zStrBD+' R'+rStrBD+pStrBD+' F['+op.dev+'*'+op.hatve+'].\n';
      if(op.ekD1 && ek1d)s+='    X#131 Y#132\n';
      if(op.ekD2 && ek2d)s+='    X#133 Y#134\n';
      if(op.ekD3 && ek3d)s+='    X#135 Y#136\n';
      if(op.ekD4 && ek4d)s+='    X#137 Y#138\n';
      if(op.ekD5)s+='    X#141 Y#142\n';
      if(op.ekD6)s+='    X#143 Y#144\n';
      if(op.ekKoord&&op.ekKoord.trim()){op.ekKoord.trim().split('\n').forEach(function(ln){var t=ln.trim();if(t)s+='    '+t+'\n';});}
      s+='G80\n';
    } else if(op.tip==='diskalemi'){
      var xp=op.dDiag?'[#103 - #124]':fm(op.dX)+'.',yp=op.dDiag?'#125':fm(op.dY)+'.';
      var tur=Math.ceil((op.dDer+d89(op)+opE(op))/op.dkP),fI=Math.round(op.dev*op.hatve),gr=op.dkG==='M5M4'?'M5\nG4 X0.1\nM4':'M4';
      s+='G0 X'+xp+' Y'+yp+' Z#114.\nG0 Z#112.\n#109 = '+zR(r180(op),'#20')+'  (HEDEF Z)\n#123 = 0\n';
      s+='N'+nNo+'\n#123 = #123 + 1\n#108 = [#112 - #123 * '+op.dkP+']\nIF [#108 LT #109] THEN #108 = #109\nG1 Z#108 F'+fI+'.\nG4 X0.1\n'+gr+'\n';
      s+='G1 Z#112 F'+op.dkF+'.\nG4 X0.1\nM3 S'+op.dev+'.\nIF [#123 LT '+tur+'] GOTO '+nNo+'\nG0 Z#114.\n';
      nNo+=100;
    } else {
      var gList=op.gruplar&&op.gruplar.length>0?G.filter(function(g){return op.gruplar.some(function(x){return (x.id||x)===g.id;});}):(op.grupId>0?G.filter(function(g){return g.id===op.grupId;}):G);
      gList.forEach(function(g,gi){
        var ri=G.indexOf(g);var vx=gVX(ri),vy=gVY(ri);
        var derV=gVDer(ri,'b180');
        var zb=(parseFloat(op.zOff)||0)!==0?'[#112 - ['+v.gp+' + #6 + '+derV+' + #9]]':g.zOff?zR('[#111 + #149 + #8 + #6]',derV):zR('#112',derV);
        var rVal=(g.zOff?'[#111 + #150 + #8 + #6]':'#112');
        if(gi===0)s+='G0 X[#103 - '+vx+'] Y'+vy+' Z#114.\nG98 '+gC+' Z'+zb+pS+' R'+rVal+' F'+op.ilr+'.\n';
        else if((parseFloat(g.b180d)||0)===(parseFloat(gList[0].b180d)||0) && (g.zOff||0)===(gList[0].zOff||0)) s+='    X[#103 - '+vx+'] Y'+vy+'\n';
        else s+='    X[#103 - '+vx+'] Y'+vy+' Z'+zb+' R'+rVal+'\n';
      });
      s+='G80\n';
    }
    if(op.tr==='b0')s+='M9\n\n';
        
    return s;
  }

  O.forEach(function(op){
    G=op.gruplar||[];
    prog+='(=============================)\n('+op.ad.toUpperCase()+')\n(=============================)\n';
    // Hesaplar: her operasyonda mı sadece başta mı?
    if(!v.hesapSadeceBasta||(v.hesapSadeceBasta&&ilk)){
      prog+=yH(op);
    }
    if(op.tip==='egimli'){
      if(!ilk && v.mTip!=='dik') prog+='Y500.\n';
      sTr=op.tr;
      sTK=op.tNo;
    } else {
      if(ilk||sTr!==op.tr){if(v.mTip!=='dik'){if(!ilk)prog+='Y500.\n';prog+='M11\nG0 '+(op.tr==='b0'?'B0':'B180')+'.\nG4 X1\nM10\n';}if(ilk)prog+='G54\n';sTr=op.tr;}
      prog+=yTK(op);
    }
    var grubsuz=['durdurma','makroCagri','matkap','udrill','dis','diskalemi','fineboring','yuzeyTarama','backboring','helikal','pocket','kontur','helikalDis','agizBicagi'];
    var trBagımsız=['durdurma','makroCagri','agizBicagi'];
    if(grubsuz.indexOf(op.tip)>=0){
      if(trBagımsız.indexOf(op.tip)>=0) prog+=yB0Yeni(op);
      else if(op.tr==='b0') prog+=yB0Yeni(op);
      else prog+=yB180Yeni(op);
    }
    else if(op.tr==='b0')prog+=yB0(op);
    else prog+=yB180(op);
    ilk=false;
  });
  if(v.mTip==='dik'){prog+='M5\nG91 G28 Z0\nG91 G28 Y0\nM30\n%';}else{prog+='M5\nM11\nG91 G28 Z0\nG91 G28 Y0\nG91 G28 B0\nM30\n%';}
  // Son operasyondan sonra gereksiz Y500 kaldır
  prog = prog.replace(/Y500\.\n\nM5/g, '\nM5');
  prog = prog.replace(/Y500\.\nM5/g, 'M5');
  sonProg=prog;

  // Çıktı
  // ===== POST PROCESS =====
  // Türkçe karakter temizle (makina okuyamaz)
  prog=prog.replace(/[şŞ]/g,'S').replace(/[ğĞ]/g,'G').replace(/[üÜ]/g,'U').replace(/[ıİ]/g,'I').replace(/[öÖ]/g,'O').replace(/[çÇ]/g,'C');

  // Noktalı virgül ekle (yorum satırları hariç)
  if(v.mNokVir){
    prog=prog.split('\n').map(function(ln){
      var t=ln.trim();
      if(t===''||t==='%'||t.startsWith('(')||t.endsWith(';'))return ln;
      return ln+';';
    }).join('\n');
  }

  // N satır numarası ekle (sadece dik makina, yorum ve % hariç)
  if(v.mTip==='dik'){
    var nStep=v.mNSatir||10,nCur=nStep;
    prog=prog.split('\n').map(function(ln){
      var t=ln.trim();
      if(t===''||t==='%'||t.startsWith('('))return ln;
      var nStr='N'+nCur+' ';
      nCur+=nStep;
      return nStr+ln;
    }).join('\n');
  }

  document.getElementById('progout').textContent=prog;

  // İstatistikler
  var satirlar=prog.split('\n').length;
  var tkDeg=(prog.match(/M6 T/g)||[]).length;
  var sureTahmini=Math.round((satirlar*0.3+tkDeg*2)/60*10)/10;
  document.getElementById('ps-satir').textContent=satirlar;
  document.getElementById('ps-tk').textContent=tkDeg;
  document.getElementById('ps-sure').textContent=sureTahmini;
  document.getElementById('progStats').style.display='block';

  // Validator
  validatorCalistir(prog);

  otoKaydet();
  goTab(3);
  progDogrula();
  toast('✅ Program oluşturuldu! ('+satirlar+' satır)','');
}

