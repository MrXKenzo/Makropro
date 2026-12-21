// ===== OPERASYON =====
var TL={kaba:'Kaba (G86)',tarama:'Tarama (G1+G2)',egimli:'Eğimli Yüzey Zikzak Tarama',final:'Final (G86)',havsa:'Havşa (G3+G2)',matkap:'Matkap (G83)',udrill:'U-Drill (G83)',dis:'Diş (G84/G74)',diskalemi:'Diş Kalemi (Döngü)',rayba:'Rayba (G85)',fineboring:'Fine Boring (G76)',yarimC:'Yarım Delik C (G1+G2)',yarimU:'Yarım Delik U (G1+G2)',backboring:'Back Boring (G87)',helikal:'Helisel Delik (G2/G3+Z)',pocket:'Cep Frezeleme',kontur:'Kontur Frezeleme',helikalDis:'Helikal Diş (G2+Z)',durdurma:'Program Durdur (M00/M01)',makroCagri:'Makro Çağrısı (G65)',pcd:'PCD Delik Çemberi',yuzeyTarama:'Yüzey Tarama (G1 Sağa-Sola)',agizBicagi:'Ağız Bıçağı Tarama (G1 Açılı)'};
var TLC={tarama:'var(--ac3)',final:'var(--ac)',kaba:'var(--ac2)',havsa:'var(--warn)',matkap:'#ff88ff',udrill:'#ff44cc',dis:'var(--dn)',diskalemi:'#ff8844',rayba:'#88ffcc',fineboring:'#aa88ff',yarimC:'#00ffcc',yarimU:'#ffaa00',backboring:'#ff6688',helikal:'#44ffcc',pocket:'#88aaff',kontur:'#ffdd88',helikalDis:'#ff4488',durdurma:'#888888',makroCagri:'#cc88ff',pcd:'#ffdd44'};




function renderO(){
  var el=document.getElementById('oplist');if(!el)return;
  var h='';
  O.forEach(function(op,oi){
    var clr=TLC[op.tip]||'var(--tx)';
    var trB=op.tr==='b180'?'badge-b180':'badge-b0';
    if(!op.gruplar)op.gruplar=[];
    var oid=op.id;
    h+='<div class="opcard">';
    h+='<div class="opcard-head" onclick="opToggle('+oid+')" style="border-left:3px solid '+clr+'">';
    h+='<span style="color:var(--tx3);font-size:14px;cursor:grab" draggable="true" ondragstart="dragStart(event,'+oi+')" ondragover="event.preventDefault()" ondrop="dragDrop(event,'+oi+')">⠿</span>';
    h+='<span style="background:var(--bg);color:var(--tx3);border-radius:50%;width:20px;height:20px;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;flex-shrink:0">'+(oi+1)+'</span>';
    h+='<span style="flex:1;font-weight:700;font-size:0.85em;color:'+clr+'">'+(op.ad||op.tip)+'</span>';
    h+='<span class="badge '+trB+'">'+(op.tr==='b180'?'B180':'B0')+'</span>';
    h+='<span style="background:var(--bg);color:var(--tx3);border-radius:4px;padding:1px 5px;font-size:10px">'+op.gruplar.length+'G</span>';
    h+='</div>';
    if(op._open!==false){
      h+='<div style="padding:10px 12px">';
      h+='<div class="row2"><div class="rf" style="flex:2"><label>Başlık</label>';
      h+='<input type="text" value="'+escapeHtml(op.ad||'')+'" onchange="oSet('+oid+',\'ad\',this.value)"></div></div>';
      h+='<div class="row2">';
      h+='<div class="rf"><label>Tip</label><select onchange="oSet('+oid+',\'tip\',this.value);opAdGuncelle('+oid+')">';
      OP_TIPLER.forEach(function(t){h+='<option value="'+t+'"'+(op.tip===t?' selected':'')+'>'+( TL[t]||t)+'</option>';});
      h+='</select></div>';
      h+='<div class="rf"><label>Yön</label><select onchange="oSet('+oid+',\'tr\',this.value);opAdGuncelle('+oid+')">';
      h+='<option value="b0"'+(op.tr==='b0'?' selected':'')+'>B0</option>';
      h+='<option value="b180"'+(op.tr==='b180'?' selected':'')+'>B180</option>';
      h+='</select></div>';
      h+='<div class="rf"><label>T No</label><input type="number" value="'+op.tNo+'" onchange="oSet('+oid+',\'tNo\',parseInt(this.value)||1);opAdGuncelle('+oid+')"></div>';
      h+='</div>';
      h+='<div class="row2">';
      h+='<div class="rf"><label>Devir (S)</label><input type="number" value="'+op.dev+'" onchange="oSet('+oid+',\'dev\',parseInt(this.value))"></div>';
      h+='<div class="rf"><label>İlerleme (F)</label><input type="number" value="'+op.ilr+'" onchange="oSet('+oid+',\'ilr\',parseFloat(this.value))"></div>';
      h+='</div>';
      if(op.tip==='egimli'){
        h+='<div class="row2">';
        h+='<div class="rf"><label>Z Paso (#161)</label><input type="number" value="'+(op.egPaso!==undefined&&op.egPaso!==null&&op.egPaso!==''?op.egPaso:1)+'" step="0.05" onchange="oSet('+oid+',\'egPaso\',parseFloat(this.value)||0)"></div>';
        h+='<div class="rf"></div>';
        h+='</div>';
      }
      if(op.tip==='tarama'){
        h+='<div class="sep"></div><div class="lbl">🔄 TARAMA</div>';
        h+='<div class="row2">';
        h+='<div class="rf"><label>Takım Çapı (mm)</label><input type="number" value="'+(op.tCap||64)+'" step="0.1" onchange="oSet('+oid+',\'tCap\',parseFloat(this.value))"></div>';
        h+='<div class="rf"><label>Paso (mm)</label><input type="number" value="'+(op.tPaso||1)+'" step="0.1" onchange="oSet('+oid+',\'tPaso\',parseFloat(this.value))"></div>';
        h+='</div>';
        h+='<div class="row2">';
        h+='<div class="rf"><label>Dönüş Yönü (G2/G3)</label><select onchange="oSet('+oid+',\'tYon\',this.value)"><option value="conv"'+(op.tYon!=="climb"?" selected":"")+'>G2 - Saat yönü (Konvansiyonel)</option><option value="climb"'+(op.tYon==="climb"?" selected":"")+'>G3 - Saat yönü tersi (Tırmanma)</option></select></div>';
        h+='<div class="rf"><label>Parçaya Yaklaşma</label><select onchange="oSet('+oid+',\'tYaklasim\',this.value)"><option value="direkt"'+(op.tYaklasim!=='merkez'?' selected':'')+'>Direkt Ofsete (Mevcut)</option><option value="merkez"'+(op.tYaklasim==='merkez'?' selected':'')+'>Önce Merkez → G1 Yana Kay (Helisel Tarzı)</option></select></div>';
        h+='</div>';
      }
      if(op.tip==='kaba'||op.tip==='final'){
        var kMod=op.kabaMod||'g86';
        h+='<div class="sep"></div><div class="lbl">'+(op.tip==='kaba'?'⚙️ KABA':'✅ FİNAL')+'</div>';
        h+='<div class="row2">';
        h+='<div class="rf"><label>Dip Bekleme (sn)</label><input type="number" value="'+(op.bek||0)+'" step="0.1" onchange="oSet('+oid+',\'bek\',parseFloat(this.value))"></div>';
        h+='<div class="rf"><label>Dalma Yöntemi</label><select onchange="oSet('+oid+',\'kabaMod\',this.value)">';
        h+='<option value="g86"'+(kMod==='g86'?' selected':'')+'>Kapalı — Standart G86 Çevrimi (Merkezden)</option>';
        h+='<option value="g1"'+(kMod==='g1'?' selected':'')+'>Açık — G1 Kontrollü Dalma (Kademe Uyumlu)</option>';
        h+='</select></div>';
        h+='</div>';
      }
      if(op.tip==='rayba'){
        var rMod=op.raybaMod||'g85';
        h+='<div class="sep"></div><div class="lbl">⌀ RAYBA (G85)</div>';
        h+='<div class="row2">';
        h+='<div class="rf"><label>Dip Bekleme (sn)</label><input type="number" value="'+(op.bek||0)+'" step="0.1" onchange="oSet('+oid+',\'bek\',parseFloat(this.value))"></div>';
        h+='<div class="rf"><label>Dalma Yöntemi</label><select onchange="oSet('+oid+',\'raybaMod\',this.value)">';
        h+='<option value="g85"'+(rMod==='g85'?' selected':'')+'>Kapalı — Standart G85 Çevrimi (Merkezden)</option>';
        h+='<option value="g1"'+(rMod==='g1'?' selected':'')+'>Açık — G1 Kontrollü Dalma / Geri Çıkış</option>';
        h+='</select></div>';
        h+='</div>';
      }
      if(op.tip==='matkap'){
        h+='<div class="sep"></div><div class="lbl">🔩 MATKAP (G83)</div>';
        h+=gagalamaUI(op);
      }
      if(op.tip==='helikal'){
        var _hk=hkHesap(op,(op.gruplar&&op.gruplar[0])||null);
        h+='<div style="background:#151a28;border:1px solid #2a3550;border-radius:6px;padding:8px;margin:6px 0"><div class="lbl" style="color:#44ffcc">🌀 HELİSEL DELİK PARAMETRELERİ</div>';
        h+='<div style="font-size:11px;color:#9fb3d9;margin-bottom:4px">Delik çapı ve derinlik, taramada olduğu gibi seçili delik grubundan (B0: Çap/Derinlik, B180: Çap/Derinlik) ve #8/#9 deltalarından alınır.</div>';
        h+='<div class="row2"><div class="rf"><label>Takım Çapı (mm)</label><input type="number" value="'+(op.tCap||op.hkTkCap||getV().v11||64)+'" step="0.1" onchange="oSet('+oid+',\'tCap\',parseFloat(this.value))"></div>';
        h+='<div class="rf"><label>Helis Adımı / Paso (mm/tur)</label><input type="number" step="0.1" value="'+(op.hkPas||2)+'" onchange="oSet('+oid+',\'hkPas\',parseFloat(this.value)||0)"></div></div>';
        h+='<div class="row2"><div class="rf"><label>Yön</label><select onchange="oSet('+oid+',\'hkYon\',this.value)"><option value="G3"'+(op.hkYon!=='G2'?' selected':'')+'>G3 - Tırmanma (önerilen)</option><option value="G2"'+(op.hkYon==='G2'?' selected':'')+'>G2 - Geleneksel</option></select></div>';
        h+='<div class="rf"><label>Parçaya Yaklaşma</label><select onchange="oSet('+oid+',\'hkYaklasim\',this.value)"><option value="merkez"'+(op.hkYaklasim!=='direkt'?' selected':'')+'>Önce Merkez → G1 Yana Kay (Mevcut)</option><option value="direkt"'+(op.hkYaklasim==='direkt'?' selected':'')+'>Direkt Ofsete (Tarama Tarzı)</option></select></div></div>';
        h+='<div class="row2"><div class="rf"><label>Dipte düz tam tur</label><select onchange="oSet('+oid+',\'hkDipTur\',this.value===\'1\')"><option value="1"'+(op.hkDipTur!==false?' selected':'')+'>Evet</option><option value="0"'+(op.hkDipTur===false?' selected':'')+'>Hayır</option></select></div>';
        h+='<div class="rf"><label>Finiş turu</label><select onchange="oSet('+oid+',\'hkFin\',this.value===\'1\')"><option value="0"'+(!op.hkFin?' selected':'')+'>Yok</option><option value="1"'+(op.hkFin?' selected':'')+'>Var</option></select></div></div>';
        if(op.hkFin){h+='<div class="row2"><div class="rf"><label>Finiş Payı (radyal mm)</label><input type="number" step="0.01" value="'+(op.hkFinPas||0.1)+'" onchange="oSet('+oid+',\'hkFinPas\',parseFloat(this.value)||0)"></div><div class="rf"><label>Finiş İlerleme (0=İlerleme/2)</label><input type="number" step="1" value="'+(op.hkFinF||0)+'" onchange="oSet('+oid+',\'hkFinF\',parseFloat(this.value)||0)"></div></div>';}
        h+='<div style="font-size:11px;line-height:1.6;margin-top:6px;color:#9fb3d9">Ø'+fm(_hk.cap)+' delik · Ø'+fm(_hk.tk)+' freze → Yörünge R = <b style="color:#44ffcc">'+fm(_hk.R)+' mm</b> · Toplam Z (emniyet+derinlik+#9) = '+fm(_hk.zTop)+' mm · Tur ≈ <b>'+_hk.tur+'</b> · Rampa açısı ≈ <b>'+_hk.aci.toFixed(2)+'°</b></div>';
        _hk.uyari.forEach(function(u){h+='<div style="font-size:11px;color:'+(u.e?'#ff5566':'#ffcc44')+'">'+(u.e?'❌ ':'⚠️ ')+u.m+'</div>';});
        h+='</div>';
      }
      if(op.tip==='udrill'){
        h+='<div class="sep"></div><div class="lbl" style="color:#ff44cc">🟣 U-DRILL (G83)</div>';
        h+='<div class="row2">';
        h+='<div class="rf"><label>Takım Çapı (mm)</label><input type="number" value="'+(op.uCap||25)+'" step="0.1" onchange="oSet('+oid+',\'uCap\',parseFloat(this.value))"></div>';
        
        h+='</div>';
        h+='<div class="row2"><div class="rf"><label>Z Offset (mm)</label><input type="number" value="'+(op.zOff||0)+'" step="0.001" onchange="oSet('+oid+',\'zOff\',parseFloat(this.value))"></div></div>';
            h+=gagalamaUI(op);
      }
      if(op.tip==='dis'){
        h+='<div class="sep"></div><div class="lbl">🔩 DİŞ (G84/G74)</div>';
        h+='<div class="row2">';
        h+='<div class="rf"><label>Diş Tipi</label><select onchange="oSet('+oid+',\'dTip\',this.value)">';
        h+='<option value="G84"'+(op.dTip==='G84'?' selected':'')+'>G84 İç (Sağ)</option>';
        h+='<option value="G74"'+(op.dTip==='G74'?' selected':'')+'>G74 İç (Sol)</option>';
        h+='</select></div>';
        h+='<div class="rf"><label>Hatve (mm)</label><input type="number" value="'+(op.hatve||1.75)+'" step="0.001" onchange="oSet('+oid+',\'hatve\',parseFloat(this.value))"></div>';
        h+='</div>';
        h+='<button class="btn o sm" style="width:100%;margin:4px 0" onclick="disTabloSec('+oid+')">📋 Diş Tablosundan Seç</button>';
        h+='<div class="row2">';
        h+='<div class="rf"><label>Vc (m/dak)</label><input type="number" value="'+(op.vc||15)+'" step="0.1" onchange="oSet('+oid+',\'vc\',parseFloat(this.value))"></div>';
        
        h+='</div><div class="row2">';
        h+='<div class="rf"><label>P Bekleme (ms)</label><input type="number" value="'+(op.disP||0)+'" onchange="oSet('+oid+',\'disP\',parseInt(this.value))"></div>';
        h+='</div><div class="row2"></div>';
      }
      if(op.tip==='diskalemi'){
        h+='<div class="sep"></div><div class="lbl">🔧 DİŞ KALEMİ</div>';
        h+='<div class="row2">';
        h+='<div class="rf"><label>Hatve (mm)</label><input type="number" value="'+(op.hatve||1.75)+'" step="0.001" onchange="oSet('+oid+',\'hatve\',parseFloat(this.value))"></div>';
        h+='<div class="rf"><label>Diş Derinliği (mm)</label><input type="number" value="'+(op.dDer||2)+'" step="0.001" onchange="oSet('+oid+',\'dDer\',parseFloat(this.value))"></div>';
        h+='</div><div class="row2">';
        h+='<div class="rf"><label>Paso (mm)</label><input type="number" value="'+(op.dkP||0.3)+'" step="0.001" onchange="oSet('+oid+',\'dkP\',parseFloat(this.value))"></div>';
        h+='<div class="rf"><label>Geri Dönüş (mm)</label><input type="number" value="'+(op.dkGeri||5)+'" step="0.1" onchange="oSet('+oid+',\'dkGeri\',parseFloat(this.value))"></div>';
        h+='</div><div class="row2">';
        h+='<div class="rf"><label>Geri Çıkış F</label><input type="number" value="'+(op.dkGeriF||2000)+'" onchange="oSet('+oid+',\'dkGeriF\',parseFloat(this.value))"></div>';
        h+='<div class="rf"><label>Z Offset (mm)</label><input type="number" value="'+(op.zOff||0)+'" step="0.001" onchange="oSet('+oid+',\'zOff\',parseFloat(this.value))"></div>';
        h+='</div>';
      }
      if(op.tip==='havsa'){
        h+='<div class="sep"></div><div class="lbl">🔶 HAVŞA</div>';
        h+='<div class="row2">';
        h+='<div class="rf"><label>Havşa Yöntemi</label><select onchange="oSet('+oid+',\'havsaMod\',this.value)"><option value="kademeli"'+(op.havsaMod!=='heliselKonik'?' selected':'')+'>Kademeli Dairesel (G2/G3)</option><option value="heliselKonik"'+(op.havsaMod==='heliselKonik'?' selected':'')+'>Helisel Konik (Yuvarlak/Üçgen Elmas)</option></select></div>';
        if(op.havsaMod==='heliselKonik'){
          h+='<div class="rf"><label>Dip Delik Çapı (mm)</label><input type="number" value="'+(op.hDipCap||0)+'" step="0.001" onchange="oSet('+oid+',\'hDipCap\',parseFloat(this.value)||0)"></div>';
        }
        h+='</div><div class="row2">';
        h+='<div class="rf"><label>'+(op.havsaMod==='heliselKonik'?'Üst Havşa Çapı (mm)':'Havşa Çapı (mm)')+'</label><input type="number" value="'+(op.hCap||20)+'" step="0.001" onchange="oSet('+oid+',\'hCap\',parseFloat(this.value))"></div>';
        h+='<div class="rf"><label>Takım Çapı (mm)</label><input type="number" value="'+(op.hTCap||10)+'" step="0.001" onchange="oSet('+oid+',\'hTCap\',parseFloat(this.value))"></div>';
        h+='</div><div class="row2">';
        if(op.tr==='b0'){
          h+='<div class="rf"><label>🔵 B0 Derinlik (mm)</label><input type="number" value="'+(op.hDerB0||5)+'" step="0.001" onchange="oSet('+oid+',\'hDerB0\',parseFloat(this.value))"></div>';
        }else{
          h+='<div class="rf"><label>🟣 B180 Derinlik (mm)</label><input type="number" value="'+(op.hDerB180||5)+'" step="0.001" onchange="oSet('+oid+',\'hDerB180\',parseFloat(this.value))"></div>';
        }
        h+='<div class="rf"><label>Paso (mm)</label><input type="number" value="'+(op.hPaso||0.5)+'" step="0.001" onchange="oSet('+oid+',\'hPaso\',parseFloat(this.value))"></div>';
        h+='<div class="rf"><label>'+(op.havsaMod==='heliselKonik'?'Elmas Radyüsü R (mm)':'Köşe R (mm)')+'</label><input type="number" value="'+(op.hKoseR||0)+'" step="0.001" onchange="oSet('+oid+',\'hKoseR\',parseFloat(this.value))"></div>';
        h+='</div><div class="row2">';
        h+='<div class="rf"><label>Z Offset (mm)</label><input type="number" value="'+(op.zOff||0)+'" step="0.001" onchange="oSet('+oid+',\'zOff\',parseFloat(this.value))"></div>';
        h+='</div>';
      }
      if(op.tip==='yarimC'||op.tip==='yarimU'){
        h+='<div class="sep"></div><div class="lbl">⊙ YARIM DELİK ('+(op.tip==='yarimC'?'C':'U')+')</div>';
        h+='<div class="row2">';
        h+='<div class="rf"><label>Çap (mm)</label><input type="number" value="'+(op.ydCap||80)+'" step="0.1" onchange="oSet('+oid+',\'ydCap\',parseFloat(this.value))"></div>';
        if(op.tip==='yarimC'||op.tip==='yarimU')h+='<div class="rf"><label>Düz Kısım Uzunluğu (mm)</label><input type="number" value="'+(op.ydDuz||40)+'" step="0.1" onchange="oSet('+oid+',\'ydDuz\',parseFloat(this.value))"></div>';
        if(op.tip==='yarimC'||op.tip==='yarimU')h+='<div class="rf"><label>Takım Çapı (mm)</label><input type="number" value="'+(op.ydTkCap||'')+'" placeholder="varsayılan: '+(document.getElementById('v11')?document.getElementById('v11').value:64)+'" step="0.1" onchange="oSet('+oid+',\'ydTkCap\',parseFloat(this.value)||0)"></div>';
        h+='<div class="rf"><label>Derinlik (mm)</label><input type="number" value="'+(op.ydDer||50)+'" step="0.1" onchange="oSet('+oid+',\'ydDer\',parseFloat(this.value))"></div>';
        h+='</div><div class="row2">';
        h+='<div class="rf"><label>Kaba Paso (mm)</label><input type="number" value="'+(op.ydPaso||1)+'" step="0.1" onchange="oSet('+oid+',\'ydPaso\',parseFloat(this.value))"></div>';
        h+='<div class="rf"><label>Z Offset (mm)</label><input type="number" value="'+(op.zOff||0)+'" step="0.001" onchange="oSet('+oid+',\'zOff\',parseFloat(this.value))"></div>';
        h+='</div>';
      }
      if(op.tip==='agizBicagi'){
        h+='<div class="sep"></div><div class="lbl">🔪 AĞIZ BIÇAĞI TARAMA (B0)</div>';
        h+='<div class="row2">';
        h+='<div class="rf"><label>Parça Boyu (mm)</label><input type="number" value="'+(op.agParcaBoy||2000)+'" step="0.1" onchange="oSet('+oid+',\'agParcaBoy\',parseFloat(this.value))"></div>';
        h+='<div class="rf"><label>Takım Çapı (mm)</label><input type="number" value="'+(op.agTkCap||'')+'" placeholder="varsayılan: '+(document.getElementById('v11')?document.getElementById('v11').value:64)+'" step="0.1" onchange="oSet('+oid+',\'agTkCap\',parseFloat(this.value)||0)"></div>';
        h+='</div><div class="row2">';
        h+='<div class="rf"><label>Fazlalık (mm)</label><input type="number" value="'+(op.agFazla||50)+'" step="0.1" onchange="oSet('+oid+',\'agFazla\',parseFloat(this.value))"></div>';
        h+='<div class="rf"><label>Z Derinlik (mm)</label><input type="number" value="'+(op.agDer||30)+'" step="0.1" onchange="oSet('+oid+',\'agDer\',parseFloat(this.value))"></div>';
        h+='</div><div class="row2">';
        h+='<div class="rf"><label>Z Paso (mm)</label><input type="number" value="'+(op.agPaso||0.3)+'" step="0.01" onchange="oSet('+oid+',\'agPaso\',parseFloat(this.value))"></div>';
        h+='<div class="rf"><label>Y Açısı (derece)</label><input type="number" value="'+(op.agAci||25)+'" step="0.01" onchange="oSet('+oid+',\'agAci\',parseFloat(this.value))"></div>';
        h+='</div>';
        var agR2=(op.agTkCap||64)/2;
        var agGecis=Math.ceil((op.agDer||30)/(op.agPaso||0.3));
        var agYArtis=(op.agPaso||0.3)*Math.tan((op.agAci||25)*Math.PI/180);
        var agYToplam=agYArtis*agGecis;
        h+='<div style="background:#151a28;border:1px solid #2a3550;border-radius:6px;padding:10px;margin-top:8px;font-size:0.82em;color:#8899bb">';
        h+='Geçiş sayısı: '+agGecis+' &nbsp; Y artış/geçiş: '+agYArtis.toFixed(4)+'mm &nbsp; Toplam Y: '+agYToplam.toFixed(3)+'mm';
        h+='</div>';
      }
      if(op.tip==='pocket'){
        h+='<div class="sep"></div><div class="lbl" style="color:#88aaff">▭ CEP FREZELEME (POCKET)</div>';
        h+='<div class="row2">';
        h+='<div class="rf"><label>X1 Başlangıç (mm)</label><input type="number" value="'+(op.pkX1!=null?op.pkX1:0)+'" step="0.1" onchange="oSet('+oid+',\'pkX1\',parseFloat(this.value)||0)"></div>';
        h+='<div class="rf"><label>X2 Bitiş (mm)</label><input type="number" value="'+(op.pkX2!=null?op.pkX2:100)+'" step="0.1" onchange="oSet('+oid+',\'pkX2\',parseFloat(this.value)||0)"></div>';
        h+='</div><div class="row2">';
        h+='<div class="rf"><label>Y1 Başlangıç (mm)</label><input type="number" value="'+(op.pkY1!=null?op.pkY1:0)+'" step="0.1" onchange="oSet('+oid+',\'pkY1\',parseFloat(this.value)||0)"></div>';
        h+='<div class="rf"><label>Y2 Bitiş (mm)</label><input type="number" value="'+(op.pkY2!=null?op.pkY2:100)+'" step="0.1" onchange="oSet('+oid+',\'pkY2\',parseFloat(this.value)||0)"></div>';
        h+='</div><div class="row2">';
        h+='<div class="rf"><label>Derinlik (mm)</label><input type="number" value="'+(op.pkDer!=null?op.pkDer:5)+'" step="0.1" onchange="oSet('+oid+',\'pkDer\',parseFloat(this.value)||0)"></div>';
        h+='<div class="rf"><label>Z Paso (mm)</label><input type="number" value="'+(op.pkPasZ!=null?op.pkPasZ:2)+'" step="0.1" onchange="oSet('+oid+',\'pkPasZ\',parseFloat(this.value)||0.1)"></div>';
        h+='</div><div class="row2">';
        h+='<div class="rf"><label>Y Yanal Paso (mm)</label><input type="number" value="'+(op.pkPasXY!=null?op.pkPasXY:10)+'" step="0.1" onchange="oSet('+oid+',\'pkPasXY\',parseFloat(this.value)||0.1)"></div>';
        h+='<div class="rf"></div>';
        h+='</div>';
      }
      if(op.tip==='kontur'){
        h+='<div class="sep"></div><div class="lbl" style="color:#ffdd88">⭕ KONTUR FREZELEME</div>';
        h+='<div class="row2">';
        h+='<div class="rf"><label>Kontur Yarıçapı R (mm)</label><input type="number" value="'+(op.knR!=null?op.knR:50)+'" step="0.1" onchange="oSet('+oid+',\'knR\',parseFloat(this.value)||0)"></div>';
        h+='<div class="rf"><label>Derinlik (mm)</label><input type="number" value="'+(op.knDer!=null?op.knDer:20)+'" step="0.1" onchange="oSet('+oid+',\'knDer\',parseFloat(this.value)||0)"></div>';
        h+='</div><div class="row2">';
        h+='<div class="rf"><label>Z Paso (mm)</label><input type="number" value="'+(op.knPas!=null?op.knPas:2)+'" step="0.1" onchange="oSet('+oid+',\'knPas\',parseFloat(this.value)||0.1)"></div>';
        h+='<div class="rf"></div>';
        h+='</div>';
      }
      if(op.tip==='egimli'){ h+=egimliPanelHtml(op,oid); h+=guvenlikPayiHtml(op,oid); }
      if(op.tip==='yuzeyTarama'){
        var ytTk=op.ytTkCap||v.v11||64;
        var ytR=ytTk/2;
        var ytXFazla=op.ytXFazla!=null?parseFloat(op.ytXFazla):50;
        var ytD1=parseFloat(op.ytDiag)||0;
        var ytY1=parseFloat(op.ytYF)||0;
        var ytD2=(op.ytBitDiag!=null?parseFloat(op.ytBitDiag):ytD1)||0;
        var ytY2=(op.ytBitYF!=null?parseFloat(op.ytBitYF):(parseFloat(op.ytYBit)||0))||0;
        var ytX1=Math.sqrt(Math.max(0, ytD1*ytD1 - ytY1*ytY1));
        var ytX2=Math.sqrt(Math.max(0, ytD2*ytD2 - ytY2*ytY2));
        var ytDx=ytX2-ytX1, ytDy=ytY2-ytY1;
        var ytL=Math.sqrt(ytDx*ytDx + ytDy*ytDy);
        var ytUx=ytL>0?ytDx/ytL:1, ytUy=ytL>0?ytDy/ytL:0;
        var ytPx=(ytDy>=0?-ytUy:ytUy), ytPy=(ytDy>=0?ytUx:-ytUx);
        var ytOfsX1=ytX1 - ytUx*ytXFazla + ytPx*ytR;
        var ytOfsY1=ytY1 - ytUy*ytXFazla + ytPy*ytR;
        var ytOfsX2=ytX2 + ytUx*ytXFazla + ytPx*ytR;
        var ytOfsY2=ytY2 + ytUy*ytXFazla + ytPy*ytR;
        var ytMesafe=ytL;
        h+='<div class="sep"></div><div class="lbl" style="color:var(--ac3)">🟦 YÜZEY TARAMA (G1 SAĞA-SOLA)</div>';
        h+='<div class="row2">';
        h+='<div class="rf"><label>Başlangıç Diagonal (mm)</label><input type="number" value="'+(op.ytDiag!=null?op.ytDiag:467)+'" step="0.001" onchange="oSet('+oid+',\'ytDiag\',parseFloat(this.value)||0)"></div>';
        h+='<div class="rf"><label>Başlangıç Y Farkı (mm)</label><input type="number" value="'+(op.ytYF!=null?op.ytYF:0)+'" step="0.001" onchange="oSet('+oid+',\'ytYF\',parseFloat(this.value)||0)"></div>';
        h+='</div><div class="row2">';
        h+='<div class="rf"><label>Bitiş Diagonal (mm)</label><input type="number" value="'+(op.ytBitDiag!=null?op.ytBitDiag:(op.ytDiag!=null?op.ytDiag:467))+'" step="0.001" onchange="oSet('+oid+',\'ytBitDiag\',parseFloat(this.value)||0)"></div>';
        h+='<div class="rf"><label>Bitiş Y Farkı (mm)</label><input type="number" value="'+(op.ytBitYF!=null?op.ytBitYF:(op.ytYBit!=null?op.ytYBit:200))+'" step="0.001" onchange="oSet('+oid+',\'ytBitYF\',parseFloat(this.value)||0)"></div>';
        h+='</div><div class="row2">';
        h+='<div class="rf"><label>X Fazlalık (Baş/Son mm)</label><input type="number" value="'+(op.ytXFazla!=null?op.ytXFazla:50)+'" step="0.1" onchange="oSet('+oid+',\'ytXFazla\',parseFloat(this.value)||0)"></div>';
        h+='<div class="rf"><label>Takım Çapı (mm)</label><input type="number" value="'+(op.ytTkCap||v.v11||64)+'" step="0.1" onchange="oSet('+oid+',\'ytTkCap\',parseFloat(this.value)||0)"></div>';
        h+='</div><div class="row2">';
        h+='<div class="rf"><label>Z Derinlik (mm)</label><input type="number" value="'+(op.ytDer!=null?op.ytDer:10)+'" step="0.1" onchange="oSet('+oid+',\'ytDer\',parseFloat(this.value)||0)"></div>';
        h+='<div class="rf"><label>Z Paso (mm)</label><input type="number" value="'+(op.ytPaso!=null?op.ytPaso:1)+'" step="0.05" onchange="oSet('+oid+',\'ytPaso\',parseFloat(this.value)||0.1)"></div>';
        h+='</div><div class="row2">';
        h+='<div class="rf"><label>1. Kademe Z Offset (mm)</label><input type="number" value="'+(op.zOff||0)+'" step="0.001" onchange="oSet('+oid+',\'zOff\',parseFloat(this.value)||0)"></div>';
        h+='<div class="rf" style="justify-content:flex-end"><label>&nbsp;</label><button class="btn o sm" style="width:100%" onclick="ytKademeEkle('+oid+')">+ Z Kademesi Ekle</button></div>';
        h+='</div>';
        if(op.ytKademeler && op.ytKademeler.length>0){
          op.ytKademeler.forEach(function(yk, yki){
            h+='<div style="background:var(--bg2);border:1px solid var(--br);border-radius:6px;padding:6px 8px;margin-bottom:6px">';
            h+='<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">';
            h+='<span style="font-size:11px;font-weight:700;color:var(--ac3)">↳ '+(yki+2)+'. Kademe (Aynı Hat / Farklı Z)</span>';
            h+='<button style="background:transparent;border:1px solid #f8514944;color:#f85149;border-radius:3px;padding:1px 6px;font-size:10px;cursor:pointer" onclick="ytKademeSil('+oid+','+yki+')">✕</button>';
            h+='</div><div class="row2">';
            h+='<div class="rf"><label>Z Offset (mm)</label><input type="number" value="'+(yk.zOff||0)+'" step="0.001" onchange="ytKademeSet('+oid+','+yki+',\'zOff\',parseFloat(this.value)||0)"></div>';
            h+='<div class="rf"><label>Z Derinlik (mm)</label><input type="number" value="'+(yk.der!=null?yk.der:(op.ytDer!=null?op.ytDer:10))+'" step="0.1" onchange="ytKademeSet('+oid+','+yki+',\'der\',parseFloat(this.value)||0)"></div>';
            h+='</div></div>';
          });
        }
        h+=guvenlikPayiHtml(op,oid);
        h+='<div class="info" style="font-size:0.78em;margin-top:6px">Ham Baş: <b>('+fm(ytX1)+', '+fm(ytY1)+')</b> → Bit: <b>('+fm(ytX2)+', '+fm(ytY2)+')</b> | Ofsetli Baş: <b>('+fm(ytOfsX1)+', '+fm(ytOfsY1)+')</b> → Bit: <b>('+fm(ytOfsX2)+', '+fm(ytOfsY2)+')</b> (X±<b>'+fm(ytXFazla)+'</b>, Y±R:<b>'+fm(ytR)+'</b>)</div>';
      }
      // DELİKLER - yüzey tarama, eğimli ve cep hariç hepsi (kontur merkez koordinatı için grup kullanabilir)
      if(op.tip!=='yuzeyTarama'&&op.tip!=='egimli'&&op.tip!=='pocket'){
        h+='<div class="sep"></div><div class="lbl">📍 DELİKLER</div>';
        op.gruplar.forEach(function(g,gi){
          var isB0=op.tr==='b0';
          var gid=g.id;
          var dep=isB0?(g.b0d||0):(g.b180d||0);
          h+='<div style="background:var(--bg);border:1px solid var(--br);border-radius:6px;margin-bottom:6px;overflow:hidden">';
          h+='<div style="display:flex;align-items:center;gap:6px;padding:7px 10px;cursor:pointer;background:var(--bg2)" onclick="grupToggle('+oid+','+gid+')">';
          h+='<span style="font-size:9px;color:var(--tx3)">'+(g.open===false?'▶':'▼')+'</span>';
          h+='<span style="background:#0f3d1e;color:#3fb950;border-radius:50%;width:18px;height:18px;display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:700">'+(gi+1)+'</span>';
          var kSayi=(isB0?(g.b0Kademeler||[]):(g.b180Kademeler||[])).length;
          h+='<span style="flex:1;font-size:11px;color:var(--tx2)">Ø'+(g.b0c||79)+'mm | '+dep+'mm'+(g.diag>0?' D:'+g.diag:'')+(kSayi>0?' | '+(kSayi+1)+' Kademe':'')+'</span>';
          h+='<button style="background:transparent;border:1px solid var(--br);color:var(--tx2);border-radius:3px;padding:1px 5px;font-size:10px;cursor:pointer" onclick="event.stopPropagation();grupYukari('+oid+','+gid+')">↑</button>';
          h+='<button style="background:transparent;border:1px solid var(--br);color:var(--tx2);border-radius:3px;padding:1px 5px;font-size:10px;cursor:pointer" onclick="event.stopPropagation();grupAsagi('+oid+','+gid+')">↓</button>';
          h+='<button style="background:transparent;border:1px solid #f8514944;color:#f85149;border-radius:3px;padding:1px 5px;font-size:10px;cursor:pointer" onclick="event.stopPropagation();grupSil('+oid+','+gid+')">✕</button>';
          h+='</div>';
          if(g.open!==false){
            var isHavsa=op.tip==='havsa';
            h+='<div style="padding:8px 10px;border-top:1px solid var(--br)">';
            h+='<div class="row2">';
            h+='<div class="rf"><label>Diagonal</label><input type="number" value="'+(g.diag||0)+'" step="0.001" onchange="grupSet('+oid+','+gid+',\'diag\',parseFloat(this.value))"></div>';
            h+=yFarkInputHtml(g,gi,oid,gid);
            if(!isHavsa)h+='<div class="rf"><label>Çap</label><input type="number" value="'+(g.b0c||79)+'" step="0.001" onchange="grupSet('+oid+','+gid+',\'b0c\',parseFloat(this.value));grupSet('+oid+','+gid+',\'b180c\',parseFloat(this.value))"></div>';
            h+='</div><div class="row2">';
            if(!isHavsa){
              if(isB0){
                h+='<div class="rf"><label>Derinlik</label><input type="number" value="'+(g.b0d||0)+'" step="0.001" onchange="grupSet('+oid+','+gid+',\'b0d\',parseFloat(this.value))"></div>';
              }else{
                h+='<div class="rf"><label>Derinlik</label><input type="number" value="'+(g.b180d||0)+'" step="0.001" onchange="grupSet('+oid+','+gid+',\'b180d\',parseFloat(this.value))"></div>';
              }
            }
            h+='</div><div class="row2">';
            h+='<div class="rf"><label>Delta+</label><input type="number" value="'+(g.v8!=null?g.v8:10)+'" step="0.001" onchange="grupSet('+oid+','+gid+',\'v8\',parseFloat(this.value))"></div>';
            h+='<div class="rf"><label>Delta-</label><input type="number" value="'+(g.v9!=null?g.v9:10)+'" step="0.001" onchange="grupSet('+oid+','+gid+',\'v9\',parseFloat(this.value))"></div>';
            h+='</div><div class="row2">';
            if(isB0){
              h+='<div class="rf"><label>1. Kademe Z Offset</label><input type="number" value="'+(g.b0zOff||0)+'" step="0.001" onchange="grupSet('+oid+','+gid+',\'b0zOff\',parseFloat(this.value))"></div>';
            }else{
              h+='<div class="rf"><label>1. Kademe Z Offset</label><input type="number" value="'+(g.b180zOff||0)+'" step="0.001" onchange="grupSet('+oid+','+gid+',\'b180zOff\',parseFloat(this.value))"></div>';
            }
            h+='</div>';
            var kademeDestek=['kaba','final','rayba','tarama','helikal'];
            if(kademeDestek.indexOf(op.tip)>=0){
              var kArr=isB0?(g.b0Kademeler||[]):(g.b180Kademeler||[]);
              kArr.forEach(function(kd,ki){
                h+='<div style="background:var(--bg2);border:1px solid var(--br);border-radius:5px;padding:6px 8px;margin-top:6px">';
                h+='<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">';
                h+='<span style="font-size:10px;font-weight:700;color:var(--ac)">↳ '+(ki+2)+'. Kademe (Aynı X-Y)</span>';
                h+='<button style="background:transparent;border:1px solid #f8514944;color:#f85149;border-radius:3px;padding:0px 5px;font-size:10px;cursor:pointer" onclick="kademeSil('+oid+','+gid+','+ki+')">✕</button>';
                h+='</div><div class="row2">';
                h+='<div class="rf"><label>Z Offset (mm)</label><input type="number" value="'+(kd.zOff||0)+'" step="0.001" onchange="kademeSet('+oid+','+gid+','+ki+',\'zOff\',parseFloat(this.value)||0)"></div>';
                h+='<div class="rf"><label>Derinlik (mm)</label><input type="number" value="'+(kd.der!=null?kd.der:dep)+'" step="0.001" onchange="kademeSet('+oid+','+gid+','+ki+',\'der\',parseFloat(this.value)||0)"></div>';
                h+='</div></div>';
              });
              h+='<button class="btn o sm" style="width:100%;margin-top:6px;font-size:11px;padding:4px" onclick="kademeEkle('+oid+','+gid+')">+ Aynı Eksende Z Kademesi Ekle</button>';
            }
            h+='</div>';
          }
          h+='</div>';
        });
        // Güvenlik payı (#6) - tüm delik operasyonlarında
        h+=guvenlikPayiHtml(op,oid);
        h+='<button class="btn g sm" style="width:100%;margin-top:4px" onclick="grupEkle('+oid+')">+ Delik Ekle</button>';
      }
      h+='<div style="display:flex;gap:6px;margin-top:8px;padding-top:8px;border-top:1px solid var(--br)">';
      h+='<button class="btn d sm" onclick="opSil2('+oid+')">🗑</button>';
      h+='<button class="btn o sm" onclick="opKopya2('+oid+')">⧉</button>';
      if(oi>0)h+='<button class="btn o sm" onclick="opYukan2('+oid+')">↑</button>';
      if(oi<O.length-1)h+='<button class="btn o sm" onclick="opAsagi2('+oid+')">↓</button>';
      h+='</div></div>';
    }
    h+='</div>';
  });
  el.innerHTML=h;
}

function oSetGrup(opId,gId,checked){
  opId=parseInt(opId); gId=parseInt(gId);
  var op=O.find(function(o){return o.id===opId;});
  if(!op)return;
  if(!op.gruplar)op.gruplar=[];
  if(checked){if(op.gruplar.indexOf(gId)<0)op.gruplar.push(gId);}
  else{op.gruplar=op.gruplar.filter(function(x){return x!==gId;});}
  renderO();
}
function oSet(id,k,v){id=parseInt(id);var op=O.find(function(o){return o.id===id;});if(op){op[k]=v;renderO();if(k==='tip')autoOpenDetails();}}
function oSetSilent(id,k,v){id=parseInt(id);var op=O.find(function(o){return o.id===id;});if(op){op[k]=v;}}

function oSil(id){id=parseInt(id);O=O.filter(function(o){return o.id!==id;});renderO();autoOpenDetails();}

