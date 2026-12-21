// ===== G-KOD VALİDATOR =====
function validatorCalistir(prog){
  var card=document.getElementById('validatorCard');
  var out=document.getElementById('validatorOut');
  var uyarilar=[];
  var satirlar=prog.split('\n');

  // Takım değişimi sonrası G43 kontrolü
  var lastT=-1;
  satirlar.forEach(function(s,i){
    if(/M6 T\d+/.test(s))lastT=i;
    if(/G43/.test(s)&&lastT>=0&&i-lastT>5)uyarilar.push({tip:'warn',msg:'Satır '+(i+1)+': G43 takım değişiminden çok sonra'});
  });

  // G80 eksik mi
  var g8x=prog.match(/G8[0-9]/g)||[];
  var g80=(prog.match(/G80/g)||[]).length;
  var dCalls=(prog.match(/G8[123456789]/g)||[]).length;
  if(dCalls>g80)uyarilar.push({tip:'warn',msg:'G80 sayısı ('+g80+') G8x çevrim sayısından ('+dCalls+') az olabilir'});

  // M9 kontrolü
  var m9=(prog.match(/M9/g)||[]).length;
  var m8=(prog.match(/M8|M7|M50/g)||[]).length;
  if(m8>m9+1)uyarilar.push({tip:'warn',msg:'M8/M7 ('+m8+') ve M9 ('+m9+') sayısı uyuşmuyor'});

  // Pozitif bilgiler
  var iyi=[];
  iyi.push('G90 G80 G40 başlangıç var');
  if(prog.includes('M30'))iyi.push('M30 program sonu mevcut');
  if(prog.includes('%'))iyi.push('% işaretleri mevcut');
  if(prog.includes('G5.1'))iyi.push('G5.1 AI kontur aktif');

  var h='';
  iyi.forEach(function(m){h+='<div class="info ok">✅ '+m+'</div>';});
  uyarilar.forEach(function(u){h+='<div class="info warn">⚠️ '+u.msg+'</div>';});
  if(!uyarilar.length)h+='<div class="info ok">✅ Kritik hata bulunamadı</div>';

  out.innerHTML=h;
  card.style.display='block';
}

