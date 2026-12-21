// Kullanim:  node build.js && node tests/run.js          (karsilastir)
//            node tests/run.js --update                    (yeni altin dosyalari yaz)
//            node tests/run.js matkap                      (sadece bir operasyon tipi)
const {JSDOM}=require('jsdom'),fs=require('fs'),p=require('path');
const html=fs.readFileSync(p.join(__dirname,'../dist/index.html'),'utf8');
const dom=new JSDOM(html,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,
  beforeParse(w){w.alert=w.confirm=()=>true;w.prompt=()=>'';w.scrollTo=()=>{};
    w.HTMLCanvasElement.prototype.getContext=()=>null;w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));}});
const W=dom.window;
const TIPLER=['tarama','final','kaba','rayba','havsa','matkap','udrill','dis','diskalemi','fineboring','yarimC','yarimU','helikal','backboring','helikalDis','pocket','kontur','yuzeyTarama','agizBicagi','egimli'];
const GSET={g1:[0],g2:[0,467],g4:[0,467,200,300]};
const VARYANT={temel:{},zOff:{zOff:5},gag:{gagAktif:true},diag:{dDiag:true,mDiag:100,mYF:20}};
function senaryo(tip,tr,gk,vk){
  W.eval(`G=${JSON.stringify(GSET[gk].map((d,i)=>({id:i+1,ad:'G'+(i+1),diag:d,yF:i*10,b0c:79,b0d:89,b180c:79,b180d:106})))};`+
    `O=[Object.assign(mkop(1,'${tip}','${tr}',1,1000,300,'T'),{gruplar:G.map(function(g){return g.id;})},${JSON.stringify(VARYANT[vk])})];`);
  try{W.hesapla();}catch(e){return 'EXCEPTION: '+e.message;}
  const out=W.document.getElementById('progout').textContent;
  const err=W.document.getElementById('hatalist').textContent.trim();
  return (err?'HATA: '+err+'\n':'')+out;
}
const arg=process.argv[2],upd=process.argv.includes('--update');
const sec=TIPLER.filter(t=>!arg||arg==='--update'||t===arg);
let toplam=0,bozuk=0;
for(const tip of sec){
  const yol=p.join(__dirname,'golden',tip+'.json');const yeni={};
  for(const tr of ['b0','b180'])for(const gk in GSET)for(const vk in VARYANT)
    yeni[`${tr}|${gk}|${vk}`]=senaryo(tip,tr,gk,vk);
  if(upd){fs.writeFileSync(yol,JSON.stringify(yeni,null,1));continue;}
  if(!fs.existsSync(yol)){console.log('ALTIN YOK:',tip);bozuk++;continue;}
  const eski=JSON.parse(fs.readFileSync(yol,'utf8'));
  for(const k in yeni){toplam++;if(yeni[k]!==eski[k]){bozuk++;
    const a=(eski[k]||'').split('\n'),b=yeni[k].split('\n');let i=0;while(a[i]===b[i])i++;
    console.log(`FARK ${tip} [${k}] satir ${i+1}:\n  beklenen: ${a[i]}\n  gelen   : ${b[i]}`);}}
}
console.log(upd?'altin dosyalar yazildi':`${toplam} senaryo, ${bozuk} fark`);
process.exit(bozuk?1:0);
