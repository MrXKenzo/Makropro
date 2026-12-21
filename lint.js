// Uretilen programlarda: hic atanmadan okunan makro degiskenlerini bulur (ornegin eski #23 hatasi).
// Kullanim: node tests/lint.js
const fs=require('fs'),p=require('path');
const SISTEM=n=>n>=500||n===0;           // #500+ ve sistem degiskenleri
let sorun=0;const ozet={};
for(const f of fs.readdirSync(p.join(__dirname,'golden'))){
  const d=JSON.parse(fs.readFileSync(p.join(__dirname,'golden',f),'utf8'));
  for(const k in d){
    const lines=d[k].split('\n'),atanan=new Set(),oku=new Map();
    lines.forEach((l,i)=>{
      const kod=l.replace(/\([^)]*\)/g,'');            // yorumlari at
      const m=kod.match(/^\s*(?:N\d+\s+)?(?:IF\s*\[.*?\]\s*THEN\s*)?#(\d+)\s*=/);
      const rhs=m?kod.slice(kod.indexOf('=')+1):kod;
      (rhs.match(/#\d+/g)||[]).forEach(v=>{const n=+v.slice(1);if(!oku.has(n))oku.set(n,i+1);});
      if(m)atanan.add(+m[1]);
      (kod.match(/#(\d+)\s*=/g)||[]).forEach(v=>atanan.add(+v.match(/\d+/)[0]));
    });
    for(const [n,satir] of oku)if(!atanan.has(n)&&!SISTEM(n)){
      const a=f.replace('.json','')+' #'+n;(ozet[a]=ozet[a]||[]).push(k+' (satir '+satir+')');sorun++;}
  }
}
for(const a in ozet)console.log(a.padEnd(22),ozet[a].length+' senaryo, ornek: '+ozet[a][0]);
console.log(sorun?`${sorun} atanmamis okuma`:'temiz');process.exit(sorun?1:0);
