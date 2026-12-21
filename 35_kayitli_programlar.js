// ===== KAYITLI PROGRAMLAR =====
var kayitlar = JSON.parse(localStorage.getItem('cncV9_kayitlar')||'[]');

function kayitlariGoster(){
  var el = document.getElementById('kayitListesi');
  if(!el) return;
  if(kayitlar.length === 0){
    el.innerHTML = '<div class="info">Henüz kayıtlı program yok. Program oluşturup "➕ Mevcut Kaydet" butonuna basın.</div>';
    return;
  }
  el.innerHTML = kayitlar.map(function(k, i){
    var tarih = new Date(k.tarih).toLocaleDateString('tr-TR') + ' ' + new Date(k.tarih).toLocaleTimeString('tr-TR', {hour:'2-digit',minute:'2-digit'});
    return '<div style="background:var(--bg3);border:1px solid var(--bd);border-radius:10px;padding:12px;margin-bottom:8px">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">' +
      '<div><div style="font-weight:700;color:var(--ac2)">'+k.ad+'</div>' +
      '<div style="font-size:0.75em;color:var(--tx2)">'+tarih+' · '+k.satir+' satır</div></div>' +
      '<div style="display:flex;gap:6px">' +
      '<button onclick="kayitYukle('+i+')" class="btn g sm">📂 Yükle</button>' +
      '<button onclick="kayitSil('+i+')" style="background:#dc2626;color:#fff;border:none;border-radius:6px;padding:4px 10px;font-size:0.8em;cursor:pointer">🗑️</button>' +
      '</div></div>' +
      '<div style="font-size:0.72em;color:var(--tx2);font-family:monospace;background:var(--bg);border-radius:4px;padding:4px 6px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">'+
      k.prog.split('\n').slice(0,3).join(' | ')+'</div>' +
      '</div>';
  }).join('');
}

function kayitEkle(){
  var prog = sonProg;
  if(!prog || prog.trim()===''){toast('❌ Önce program oluşturun!','err');return;}
  var ad = prompt('Program adı:', rs('mAd')||'Program '+(kayitlar.length+1));
  if(!ad) return;
  kayitlar.unshift({
    ad: ad,
    tarih: Date.now(),
    satir: prog.split('\n').length,
    prog: prog,
    state: JSON.stringify({O:O,TK:TK,G:G})
  });
  if(kayitlar.length > 20) kayitlar = kayitlar.slice(0,20);
  localStorage.setItem('cncV9_kayitlar', JSON.stringify(kayitlar));
  kayitlariGoster();
  toast('✅ '+ad+' kaydedildi','');
  goTab(9);
}

function kayitYukle(i){
  var k = kayitlar[i];
  if(!k) return;
  if(!confirm(k.ad+' yüklensin mi? Mevcut program değişecek.')) return;
  try{
    var st = JSON.parse(k.state);
    if(st.O) O = st.O;
    if(st.TK) TK = st.TK;
    if(st.G) G = st.G;
    sonProg = k.prog;
    document.getElementById('progout').textContent = k.prog;
    renderO(); renderG(); renderTK();
    toast('✅ '+k.ad+' yüklendi','');
    goTab(4);
  }catch(e){ toast('❌ Yükleme hatası','err'); }
}

function kayitSil(i){
  if(!confirm('Silinsin mi?')) return;
  kayitlar.splice(i,1);
  localStorage.setItem('cncV9_kayitlar', JSON.stringify(kayitlar));
  kayitlariGoster();
  toast('🗑️ Silindi','');
}

// pg9 açılınca listele
var _goTab2 = goTab;
goTab = function(n){ _goTab2(n); if(n===9) kayitlariGoster(); };

