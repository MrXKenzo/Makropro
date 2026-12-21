// ===== G-KOD ÜRETİCİ =====
function taramaGkod(){
  var xMin=rn('txMin'),xMax=rn('txMax'),yMin=rn('tyMin'),yMax=rn('tyMax');
  var paso=rn('trPaso'),cap=rn('trCap'),Z=rn('trZ'),Zgv=rn('trZGv'),ZR=rn('trZR');
  var dev=rn('trDev'),ilr=rn('trIlr'),fRapid=rn('trFRapid'),oNo=rn('trONo'),tNo=rn('trTakım');
  var cool=document.getElementById('trCool').value;
  var koseVal=String(document.getElementById('trKose').value).padStart(2,'0');

  var enX=xMax-xMin,enY=yMax-yMin;
  if(enX<=0||enY<=0){toast('Geçersiz alan boyutları!','err');return;}
  if(paso<=0){toast('Paso 0\'dan büyük olmalı!','err');return;}

  var yBasla=koseVal[1]==='1'?yMax:yMin;
  var yBitis=koseVal[1]==='1'?yMin:yMax;
  var dir=yBasla<yBitis?1:-1;
  var satirlar=Math.ceil(enY/paso)+1;
  var sola=koseVal[0]==='1';

  var prog='%\n';
  prog+='O'+oNo+' (YUZEY TARAMA - CNC MAKRO PRO v10)\n';
  prog+='(ALAN: X['+fm(xMin)+' - '+fm(xMax)+'] Y['+fm(yMin)+' - '+fm(yMax)+']\n';
  prog+='(PASO: '+paso+'mm  TAKIM: T'+tNo+' CAP:'+cap+'mm  F:'+ilr+' S:'+dev+'\n';
  prog+='\n';
  // Makro değişkenleri
  prog+='(===== MAKRO DEĞİŞKENLER =====)\n';
  prog+='#160 = '+fm(xMin)+'     (#160 = X MIN)\n';
  prog+='#161 = '+fm(xMax)+'     (#161 = X MAX)\n';
  prog+='#162 = '+fm(yMin)+'     (#162 = Y MIN)\n';
  prog+='#163 = '+fm(yMax)+'     (#163 = Y MAX)\n';
  prog+='#164 = '+fm(paso)+'     (#164 = PASO)\n';
  prog+='#165 = '+fm(Z)+'        (#165 = TALAŞ DER.)\n';
  prog+='#166 = '+fm(Zgv)+'      (#166 = GÜVENLİ Z)\n';
  prog+='#167 = '+fm(ZR)+'       (#167 = R SEVIYE)\n';
  prog+='\n';
  // Hesaplanan değişkenler
  prog+='(===== HESAPLAMALAR =====)\n';
  prog+='#170 = #163 - #162             (#170 = Y GENİŞLİĞİ)\n';
  prog+='#171 = #161 - #160             (#171 = X UZUNLUK)\n';
  prog+='#172 = FUP[#170 / #164]        (#172 = GEÇİŞ SAYISI)\n';
  prog+='\n';
  prog+='G90 G80 G40\n';
  prog+='G0 G90 G54\n';
  prog+='M6 T'+tNo+'\n';
  prog+='G43 H'+tNo+' Z#166.\n';
  prog+='M3 S'+dev+'\n';
  if(cool)prog+=cool+'\n';
  prog+='\n';

  // Makro döngüsü
  prog+='(===== TARAMA DÖNGÜSÜ =====)\n';
  var xIlk=sola?'#161':'#160';
  var xBit=sola?'#160':'#161';
  var yIlk=dir>0?'#162':'#163';
  prog+='G0 X'+xIlk+' Y'+yIlk+'.\n';
  prog+='G0 Z#167.\n';
  prog+='G1 Z-#165 F'+Math.round(ilr/3)+'.\n\n';
  prog+='#180 = 0          (#180 = GECIS SAYACI)\n';
  var nBase=nNo;
  prog+='N'+nBase+'\n';
  // Mevcut Y konumu
  prog+='#181 = #162 + [#180 * #164]   (#181 = MEVCUT Y)\n';
  prog+='IF [#181 GT #163] THEN #181 = #163\n';
  // X yönü (çift/tek geçişe göre)
  prog+='#182 = #180 - [2 * FIX[#180 / 2]]  (#182 = TEK/CİFT)\n';
  prog+='IF [#182 EQ 0] GOTO '+(nBase+10)+'\n';
  prog+='G0 Z#167.\nG0 X#160 Y#181.\nG1 Z-#165 F'+Math.round(ilr/3)+'.\nG1 X#161 F'+ilr+'.\nGOTO '+(nBase+20)+'\n';
  prog+='N'+(nBase+10)+'\n';
  prog+='G0 Z#167.\nG0 X#161 Y#181.\nG1 Z-#165 F'+Math.round(ilr/3)+'.\nG1 X#160 F'+ilr+'.\n';
  prog+='N'+(nBase+20)+'\n';
  prog+='#180 = #180 + 1\n';
  prog+='IF [#180 LE #172] GOTO '+nBase+'\n';
  nNo+=100;

  prog+='\nG0 Z#166.\n';
  prog+='M9\n';
  prog+='M5\n';
  prog+='G91 G28 Z0\n';
  prog+='G91 G28 Y0\n';
  prog+='M30\n%';

  var satirSayisi=prog.split('\n').length;
  var gecisSayisi=Math.ceil(enY/paso)+1;
  var toplamYol=gecisSayisi*enX;
  var sureDk=Math.round(toplamYol/ilr*10)/10;

  document.getElementById('taramaProg').textContent=prog;
  document.getElementById('tr-sat').textContent=satirSayisi;
  document.getElementById('tr-pas').textContent=gecisSayisi;
  document.getElementById('tr-sure').textContent=sureDk;
  document.getElementById('taramaProgKart').style.display='block';
  window._taramaProg=prog;window._taramaONo=oNo;
  toast('✅ Yüzey tarama programı oluşturuldu! ('+gecisSayisi+' geçiş)');
  trHesapla();
}

function taramaKopyala(){navigator.clipboard.writeText(window._taramaProg||'').then(function(){toast('✅ Kopyalandı!');});}
function taramaIndir(){
  var prog=window._taramaProg;if(!prog)return;
  var blob=new Blob([prog],{type:'text/plain'});
  var url=URL.createObjectURL(blob);
  var a=document.createElement('a');a.href=url;a.download='O'+(window._taramaONo||2)+'_YUZEY_TARAMA.TAP';
  document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);
  toast('✅ .TAP indirildi!');
}

