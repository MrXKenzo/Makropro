// ===== .TAP DOSYA İNDİR =====
function tapIndir(){
  var prog = sonProg || (document.getElementById('progout')||{}).textContent;
  if(!prog || prog.trim() === 'Önce program oluşturun...'){
    toast('❌ Önce program oluşturun!', 'err'); return;
  }
  var v = getV();
  var fname = 'O' + (v.mNo||1) + '_' + (rs('mAd')||'PROGRAM').replace(/[^A-Z0-9]/gi,'_').toUpperCase() + '.TAP';
  try {
    // .TAP olarak indir - application/octet-stream zorlar uzantıyı
    var blob = new Blob([prog], {type:'application/octet-stream'});
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = fname;
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ document.body.removeChild(a); URL.revokeObjectURL(url); }, 1000);
    toast('✅ ' + fname + ' indirildi', '');
  } catch(e) {
    var url2 = 'data:application/octet-stream;charset=utf-8,' + encodeURIComponent(prog);
    window.open(url2, '_blank');
    toast('✅ Yeni sekmede açıldı', '');
  }
}

