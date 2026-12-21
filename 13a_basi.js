// ===== PROGRAM OLUŞTUR =====
function hkHesap(op,g){
  // v10-4: tarama ile aynı alanlar: delik çapı/derinliği gruptan, takım çapı op.tCap (boşsa #11)
  var v=(typeof getV==='function')?getV():{v8:10,v9:10,v11:64,emn:2};
  var b180=op.tr==='b180';
  var cap=g?(parseFloat(b180?g.b180c:g.b0c)||0):0;
  var der=g?(parseFloat(b180?g.b180d:g.b0d)||0):0;
  if(!g){cap=parseFloat(op.hkCap)||50;der=parseFloat(op.hkDer)||50;}
  var d8=parseFloat(g&&g.v8!=null?g.v8:v.v8)||0,d9=parseFloat(g&&g.v9!=null?g.v9:v.v9)||0;
  var zo=parseFloat(g&&(b180?g.b180zOff:g.b0zOff))||0;
  var tk=parseFloat(op.tCap)||parseFloat(op.hkTkCap)||parseFloat(v.v11)||0,adim=parseFloat(op.hkPas)||0;
  var R=(cap-tk)/2,zTop=der+d8+((op.tEmn!=null&&!isNaN(op.tEmn))?op.tEmn:(v.emn||2))+d9;
  var tur=adim>0?Math.ceil(zTop/adim):0;
  var aci=R>0&&adim>0?Math.atan(adim/(2*Math.PI*R))*180/Math.PI:0;
  var u=[];
  if(!g)u.push({e:0,m:'Delik grubu seçilmedi: eski sabit çap/derinlik kullanılıyor.'});
  if(tk<=0)u.push({e:1,m:'Takım çapı girilmeli.'});
  if(cap>0&&tk>=cap)u.push({e:1,m:'Takım çapı delik çapına eşit/büyük: helisel yörünge oluşmaz.'});
  if(adim<=0)u.push({e:1,m:'Helis adımı 0\'dan büyük olmalı.'});
  if(op.hkFin&&R>0&&(parseFloat(op.hkFinPas)||0.1)>=R)u.push({e:1,m:'Finiş payı yörünge R\'den küçük olmalı.'});
  if(R>0&&tk<cap/2)u.push({e:0,m:'Takım çapı delik çapının yarısından küçük: merkezde maça (göbek) kalır, önceden delik açın veya daha büyük takım seçin.'});
  if(aci>5)u.push({e:0,m:'Rampa açısı 5°\'den büyük; takımın dalma kabiliyetini kontrol edin / adımı düşürün.'});
  if(adim>tk*0.5&&tk>0)u.push({e:0,m:'Adım takım çapının %50\'sinden büyük.'});
  return {cap:cap,der:der,tk:tk,adim:adim,R:R,zTop:zTop,tur:tur,aci:aci,uyari:u,d8:d8,d9:d9};
}
