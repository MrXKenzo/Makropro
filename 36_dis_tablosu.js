// ===== DİŞ TABLOSU =====
var disTablo=[
  {ad:'M1.0',cap:1.0,hatve:0.25,matkap:0.78,s:100},
  {ad:'M1.2',cap:1.2,hatve:0.25,matkap:0.93,s:100},
  {ad:'M1.4',cap:1.4,hatve:0.30,matkap:1.08,s:100},
  {ad:'M1.6',cap:1.6,hatve:0.35,matkap:1.22,s:100},
  {ad:'M2.0',cap:2.0,hatve:0.40,matkap:1.57,s:100},
  {ad:'M2.5',cap:2.5,hatve:0.45,matkap:2.01,s:100},
  {ad:'M3.0',cap:3.0,hatve:0.50,matkap:2.46,s:100},
  {ad:'M4.0',cap:4.0,hatve:0.70,matkap:3.24,s:100},
  {ad:'M5.0',cap:5.0,hatve:0.80,matkap:4.13,s:100},
  {ad:'M6.0',cap:6.0,hatve:1.00,matkap:4.92,s:100},
  {ad:'M8.0',cap:8.0,hatve:1.25,matkap:6.65,s:100},
  {ad:'M10.0',cap:10.0,hatve:1.50,matkap:8.38,s:100},
  {ad:'M12.0',cap:12.0,hatve:1.75,matkap:10.11,s:100},
  {ad:'M14.0',cap:14.0,hatve:2.00,matkap:11.84,s:100},
  {ad:'M16.0',cap:16.0,hatve:2.00,matkap:13.84,s:100},
  {ad:'M18.0',cap:18.0,hatve:2.50,matkap:15.29,s:100},
  {ad:'M20.0',cap:20.0,hatve:2.50,matkap:17.29,s:100},
  {ad:'M22.0',cap:22.0,hatve:2.50,matkap:19.29,s:100},
  {ad:'M24.0',cap:24.0,hatve:3.00,matkap:20.75,s:100},
  {ad:'M27.0',cap:27.0,hatve:3.00,matkap:23.75,s:100},
  {ad:'M30.0',cap:30.0,hatve:3.50,matkap:26.21,s:100},
  {ad:'M33.0',cap:33.0,hatve:3.50,matkap:29.21,s:100},
  {ad:'M36.0',cap:36.0,hatve:4.00,matkap:31.67,s:100},
  {ad:'M39.0',cap:39.0,hatve:4.00,matkap:34.67,s:100},
  {ad:'M42.0',cap:42.0,hatve:4.50,matkap:37.13,s:100},
  {ad:'M48.0',cap:48.0,hatve:5.00,matkap:42.59,s:100},
  {ad:'M56.0',cap:56.0,hatve:5.50,matkap:50.05,s:100},
  {ad:'M64.0',cap:64.0,hatve:6.00,matkap:57.51,s:100},
  {ad:'M68.0',cap:68.0,hatve:6.00,matkap:61.51,s:100}
];

function disTabloKapat(){
  var p=document.getElementById('disTabloPopup');
  var o=document.getElementById('disOv');
  if(p)p.remove();if(o)o.remove();
}

function disTabloSec(opId){
  disTabloKapat();
  var el=document.createElement('div');
  el.id='disTabloPopup';
  el.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:var(--bg2);border:1px solid var(--bd);border-radius:12px;padding:16px;z-index:500;width:320px;max-height:80vh;overflow-y:auto;box-shadow:0 8px 32px #000c';
  var rows='';
  disTablo.forEach(function(d,i){
    var devir=100; // S100 sabit
    var f=parseFloat((100*d.hatve).toFixed(3)); // F = S*hatve
    rows+='<tr onclick="disTabloUygula('+i+','+opId+')" style="cursor:pointer;border-bottom:1px solid var(--bd)" onmouseover="this.style.background=\'var(--bg3)\'" onmouseout="this.style.background=\'\'">';
    rows+='<td style="padding:6px 4px;font-weight:700;color:var(--ac2)">'+d.ad+'</td>';
    rows+='<td style="padding:6px 4px;text-align:center">'+d.hatve+'</td>';
    rows+='<td style="padding:6px 4px;text-align:center;color:var(--ac3)">'+d.matkap+'</td>';
    rows+='<td style="padding:6px 4px;text-align:center">'+d.s+'</td>';
    rows+='<td style="padding:6px 4px;text-align:center;color:var(--warn)">'+f+'</td>';
    rows+='</tr>';
  });
  el.innerHTML='<div style="font-weight:700;color:var(--ac);margin-bottom:10px;display:flex;justify-content:space-between;align-items:center"><span>🔩 DİŞ TABLOSU</span><button onclick="disTabloKapat()" style="background:none;border:none;color:var(--tx2);font-size:1.4em;cursor:pointer">✕</button></div>'
    +'<div style="font-size:0.72em;color:var(--tx2);margin-bottom:8px">ISO Metrik Kaba Diş — Seçince otomatik uygulanır</div>'
    +'<table style="width:100%;border-collapse:collapse;font-size:0.78em">'
    +'<tr style="background:var(--bg3);color:var(--ac)"><th style="padding:5px;text-align:left">Diş</th><th style="padding:5px">Hatve</th><th style="padding:5px">Matkap</th><th style="padding:5px">S</th><th style="padding:5px">F</th></tr>'
    +rows+'</table>';
  document.body.appendChild(el);
  var ov=document.createElement('div');
  ov.id='disOv';
  ov.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;z-index:499;background:#0005';
  ov.onclick=disTabloKapat;
  document.body.appendChild(ov);
}

function disTabloUygula(idx,opId){
  var d=disTablo[idx];
  var op=O.find(function(o){return o.id===parseInt(opId);});
  if(op){
    op.hatve=d.hatve;
    op.dev=100; // S100 sabit
    op.ilr=parseFloat((100*d.hatve).toFixed(3)); // F = S*hatve
    renderO();
  }
  disTabloKapat();
  toast('✅ '+d.ad+' - S:100 F:'+parseFloat((100*d.hatve).toFixed(3)),'');
}

