
(function(){
  // 1) Programatik SVG -> PNG ikon üretici (192x192 ve 512x512)
  function makeIcon(size){
    var c=document.createElement('canvas');
    c.width=size;c.height=size;
    var ctx=c.getContext('2d');
    var r=Math.round(size*0.2);
    // Arka plan gradient
    var g=ctx.createLinearGradient(0,0,size,size);
    g.addColorStop(0,'#0a0e1a');
    g.addColorStop(1,'#111827');
    ctx.fillStyle=g;
    ctx.beginPath();
    ctx.moveTo(r,0);ctx.lineTo(size-r,0);ctx.quadraticCurveTo(size,0,size,r);
    ctx.lineTo(size,size-r);ctx.quadraticCurveTo(size,size,size-r,size);
    ctx.lineTo(r,size);ctx.quadraticCurveTo(0,size,0,size-r);
    ctx.lineTo(0,r);ctx.quadraticCurveTo(0,0,r,0);ctx.closePath();
    ctx.fill();
    // Çerçeve
    ctx.strokeStyle='#00e5ff';
    ctx.lineWidth=Math.max(2,size*0.025);
    ctx.stroke();
    // Dişli çark çizimi
    var cx=size/2,cy=size*0.44,outerR=size*0.26,innerR=size*0.18,holeR=size*0.08,teeth=8;
    ctx.save();
    ctx.fillStyle='#00e5ff';
    ctx.beginPath();
    for(var i=0;i<teeth*2;i++){
      var rad=(i%2===0)?outerR:innerR;
      var ang=(i*Math.PI)/teeth;
      var x=cx+Math.cos(ang)*rad;
      var y=cy+Math.sin(ang)*rad;
      if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.globalCompositeOperation='destination-out';
    ctx.beginPath();ctx.arc(cx,cy,holeR,0,Math.PI*2);ctx.fill();
    ctx.restore();
    // Metin: CNC
    ctx.fillStyle='#ff6b00';
    ctx.font='900 '+Math.round(size*0.16)+'px "Segoe UI",Arial,sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText('CNC',cx,size*0.82);
    return c.toDataURL('image/png');
  }

  try{
    var icon192=makeIcon(192);
    var icon512=makeIcon(512);
    var appleEl=document.getElementById('pwa-apple-icon');
    var favEl=document.getElementById('pwa-favicon');
    if(appleEl)appleEl.href=icon192;
    if(favEl)favEl.href=icon192;

    var startUrl=location.href.split('#')[0];
    var scopeUrl=location.origin && location.origin!=='null' ? location.origin+'/' : './';
    var manifest={
      name:'CNC Makro Pro v10',
      short_name:'CNC Makro',
      description:'Challenger HBM CNC Makro Program Üretici',
      start_url:startUrl,
      scope:scopeUrl,
      display:'standalone',
      orientation:'any',
      background_color:'#0a0e1a',
      theme_color:'#0a0e1a',
      icons:[
        {src:icon192,sizes:'192x192',type:'image/png',purpose:'any maskable'},
        {src:icon512,sizes:'512x512',type:'image/png',purpose:'any maskable'}
      ]
    };
    var mBlob=new Blob([JSON.stringify(manifest)],{type:'application/manifest+json'});
    var mUrl=URL.createObjectURL(mBlob);
    var mLink=document.getElementById('pwa-manifest-link');
    if(mLink)mLink.href=mUrl;
  }catch(e){}

  // 2) Offline Service Worker kaydı (HTTPS / localhost ortamında çalışır)
  if('serviceWorker' in navigator && (location.protocol==='https:' || location.hostname==='localhost' || location.hostname==='127.0.0.1')){
    var swCode=[
      "var CACHE='cnc-makro-v10-cache-1';",
      "self.addEventListener('install',function(e){",
      "  self.skipWaiting();",
      "  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll([self.registration.scope]);}).catch(function(){}));",
      "});",
      "self.addEventListener('activate',function(e){",
      "  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));}));",
      "  self.clients.claim();",
      "});",
      "self.addEventListener('fetch',function(e){",
      "  if(e.request.method!=='GET')return;",
      "  e.respondWith(caches.match(e.request).then(function(cached){",
      "    var net=fetch(e.request).then(function(res){",
      "      if(res&&res.status===200){var cl=res.clone();caches.open(CACHE).then(function(c){c.put(e.request,cl);});}",
      "      return res;",
      "    }).catch(function(){return cached;});",
      "    return cached||net;",
      "  }));",
      "});"
    ].join('\n');
    try{
      var swBlob=new Blob([swCode],{type:'application/javascript'});
      var swUrl=URL.createObjectURL(swBlob);
      navigator.serviceWorker.register(swUrl).catch(function(){
        // Blob SW engellenirse data URI dene
        navigator.serviceWorker.register('data:application/javascript;base64,'+btoa(swCode)).catch(function(){});
      });
    }catch(e){}
  }
})();
