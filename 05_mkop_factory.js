// ===== MKop FACTORY =====
function mkop(id,tip,tr,tNo,dev,ilr,ad,grupId){
  return{id:id,tip:tip,tr:tr,tNo:tNo,dev:dev,ilr:ilr,ad:ad,grupId:grupId||-1,gruplar:[],cool:'M8',bek:0,
    dTip:'G84',hatve:1.75,vc:10,dX:0,dY:0,dDer:30,dDiag:false,
    dkP:2,dkG:'M4',dkF:500,fbQ:0.1,
    // Gagalama & Dalma Yöntemi
    gagAktif:false,gagQ:3,gagR:5,gagBek:0.1,
    kabaMod:'g86',raybaMod:'g85',havsaMod:'kademeli',hDipCap:0,
    zOff:0,mDiag:0,mYF:0,disP:0,
    ek1Diag:0,ek1YF:0,ek2Diag:0,ek2YF:0,ek3Diag:0,ek3YF:0,
    ek4Diag:0,ek4YF:0,ek5Diag:0,ek5YF:0,ek6Diag:0,ek6YF:0,
    // UDrill
    uCap:25,uQ:5,uBek:0,
    // Yarım Delik
    ydCap:80,ydDer:50,ydPaso:1,ydYon:'sag',ydFinal:false,ydFinPaso:0.1,ydDuz:40,
    agParcaBoy:2000,agTkCap:64,agFazla:50,agDer:30,agPaso:0.3,agAci:25,
    // Back boring G87
    bbCap:80,bbDer:30,bbQ:0.5,
    tYaklasim:'direkt',
    // Helikal delik
    hkCap:50,hkDer:50,hkPas:2,hkFin:false,hkFinPas:0.1,hkTkCap:20,hkYon:'G3',hkDipTur:true,hkFinF:0,hkGrupCap:true,hkYaklasim:'merkez',
    // Pocket
    pkX1:0,pkY1:0,pkX2:100,pkY2:100,pkDer:5,pkPasXY:10,pkPasZ:2,
    // Kontur
    knR:50,knDer:20,knPas:2,knBasAc:0,knBitAc:360,knYon:'dis',
    // Helikal diş
    hdHatve:2,hdDer:30,
    // Durdurma
    durTip:'M00',durMesaj:'KONTROL EDINIZ',
    // G65 Makro
    g65No:9001,g65A:'',g65B:'',g65C:'',
    ekKoord:'',ekD1:false,ekD2:false,ekD3:false,ekD4:false,
    ytDiag:467,ytYF:0,ytBitDiag:467,ytBitYF:200,ytXFazla:50,ytTkCap:64,ytDer:10,ytPaso:1,ytYBit:200,
    // Eğimli yüzey (hedefe kilitli) - referans yol noktaları Y farkı egRefYF iken ölçülür
    egYfark:0, egMesafe:420, egRefYF:0.022, egRefBasX:254.027, egRefBasY:98.704, egRefBitX:473.537, egRefBitY:99.658,
    egDer:30, egPaso:1, egFeed:3000,
  };
}

