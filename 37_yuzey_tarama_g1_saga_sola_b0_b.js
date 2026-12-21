// ===== YÜZEY TARAMA (G1 SAĞA-SOLA - B0 & B180) =====
function yuzeyTaramaKod(op,v,taraf){
  var s='';
  var isB180 = (taraf==='b180');
  var tkCap = parseFloat(op.ytTkCap) || parseFloat(v.v11) || 64;
  var xFazla = op.ytXFazla!=null ? parseFloat(op.ytXFazla) : 50;
  var diag1 = parseFloat(op.ytDiag) || 0;
  var yf1 = parseFloat(op.ytYF) || 0;
  var diag2 = (op.ytBitDiag!=null ? parseFloat(op.ytBitDiag) : diag1) || 0;
  var yf2 = (op.ytBitYF!=null ? parseFloat(op.ytBitYF) : (parseFloat(op.ytYBit)||0)) || 0;
  var zOff = parseFloat(op.zOff) || 0;
  var paso = parseFloat(op.ytPaso) || 1;
  var toplamDer = parseFloat(op.ytDer) || 10;

  var guvenli = isB180 ? 'Z#114.' : 'Z#116.';
  var rNok;
  if(zOff !== 0){
    var absOff = Math.abs(zOff);
    var sgn = zOff < 0 ? '- ' + fm(absOff) : '+ ' + fm(absOff);
    rNok = isB180 ? '[#111 ' + sgn + ' + #8 + #6]' : '[0 ' + sgn + ' + #8 + #6]';
  } else {
    rNok = isB180 ? '#112' : '#115';
  }

  var xBas = isB180 ? '[#103 - #153]' : '#153';
  var xBit = isB180 ? '[#103 - #155]' : '#155';

  var ytKademeList = [{zOff: zOff, der: toplamDer}];
  if(op.ytKademeler && op.ytKademeler.length > 0){
    op.ytKademeler.forEach(function(yk){
      ytKademeList.push({
        zOff: parseFloat(yk.zOff)||0,
        der: (yk.der!=null && yk.der!=='') ? parseFloat(yk.der) : toplamDer
      });
    });
  }

  s+='(YUZEY TARAMA G1 SAGA-SOLA - '+taraf.toUpperCase()+')\n';
  s+='(BasDiag:'+fm(diag1)+' BasYFark:'+fm(yf1)+' BitDiag:'+fm(diag2)+' BitYFark:'+fm(yf2)+' XFazla:'+fm(xFazla)+' TkCap:'+fm(tkCap)+' Z:'+fm(toplamDer)+'mm Paso:'+fm(paso)+'mm)\n';
  s+='#161 = '+fm(paso)+'             (YT Z PASO MIKTARI)\n';
  s+='G0 X'+xBas+' Y#154 '+guvenli+'\n\n';

  ytKademeList.forEach(function(kd, ki){
    var kOff = kd.zOff;
    var kDer = kd.der;
    var kRNok;
    if(kOff !== 0){
      var absOffK = Math.abs(kOff);
      var sgnK = kOff < 0 ? '- ' + fm(absOffK) : '+ ' + fm(absOffK);
      kRNok = isB180 ? '[#111 ' + sgnK + ' + #8 + #6]' : '[0 ' + sgnK + ' + #8 + #6]';
    } else {
      kRNok = isB180 ? '#112' : '#115';
    }
    s+='(--- YT '+(ki+1)+'. KADEME'+(kOff!==0?' [Z ofset:'+fm(kOff)+']':'')+' Der:'+fm(kDer)+'mm ---)\n';
    if(kOff !== 0) s+='#168 = '+fm(kOff)+'              (YT Z OFFSET)\n';
    s+='#160 = '+fm(kDer)+'            (YT HEDEF DERINLIK)\n';
    s+='#178 = '+kRNok+'                (AKTIF Z - R NOKTASINDAN BASLAR)\n';
    s+='#169 = ['+kRNok+' - [#8 + #6 + #160 + #9]]  (HEDEF Z)\n';
    s+='G0 Z'+kRNok+'.\n';
    s+='N'+nNo+'\n';
    s+='  #178 = #178 - #161\n';
    s+='  IF [#178 LT #169] THEN #178 = #169\n';
    s+='  G1 X'+xBas+' Y#154 Z#178 F'+op.ilr+'.\n';
    s+='  G1 X'+xBit+' Y#156 Z#178 F'+op.ilr+'.\n';
    s+='  IF [#178 LE #169] GOTO '+(nNo+10)+'\n';
    s+='  #178 = #178 - #161\n';
    s+='  IF [#178 LT #169] THEN #178 = #169\n';
    s+='  G1 X'+xBit+' Y#156 Z#178 F'+op.ilr+'.\n';
    s+='  G1 X'+xBas+' Y#154 Z#178 F'+op.ilr+'.\n';
    s+='  IF [#178 GT #169] GOTO '+nNo+'\n';
    s+='N'+(nNo+10)+'\n\n';
    nNo+=100;
  });
  s+='G0 '+guvenli+'\n';
  return s;
}


