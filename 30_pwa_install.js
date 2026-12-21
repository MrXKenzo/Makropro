// ===== PWA INSTALL =====
var pwaPrompt=null;
function isStandalone(){
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}
window.addEventListener('beforeinstallprompt',function(e){
  e.preventDefault();pwaPrompt=e;
  var btn=document.getElementById('pwaBtn');
  if(btn){btn.style.display='flex';btn.style.animation='pulse 2s infinite';}
});
window.addEventListener('appinstalled',function(){
  var btn=document.getElementById('pwaBtn');if(btn)btn.style.display='none';
  toast('✅ CNC Makro uygulamaya kuruldu!');
});
window.addEventListener('DOMContentLoaded',function(){
  var btn=document.getElementById('pwaBtn');
  if(btn && !isStandalone()){
    // iOS Safari veya henüz prompt tetiklenmemiş tarayıcılarda da rehber butonu görünür olsun
    var isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    if(isIOS){btn.style.display='flex';}
  }
});
function pwaKur(){
  if(pwaPrompt){
    pwaPrompt.prompt();
    pwaPrompt.userChoice.then(function(r){
      if(r.outcome==='accepted'){toast('✅ Kuruluyor...');}
      pwaPrompt=null;
      var btn=document.getElementById('pwaBtn');if(btn)btn.style.display='none';
    });
  } else {
    var isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    if(isIOS){
      toast('Safari: Alt menüden Paylaş (⬆️) → Ana Ekrana Ekle','warn');
    } else if(location.protocol==='file:'){
      toast('PWA kurulumu için dosyayı HTTPS sunucuda açın','warn');
    } else {
      toast('Tarayıcı menüsü (⋮) → Uygulamayı Yükle / Ana Ekrana Ekle','warn');
    }
  }
}

