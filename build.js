// Kullanim: node build.js  ->  dist/index.html
const fs=require('fs'),p=require('path');
const rd=f=>fs.readFileSync(p.join(__dirname,f),'utf8');
const main=fs.readdirSync(p.join(__dirname,'src/js')).sort().map(f=>rd('src/js/'+f)).join('');
let t=rd('src/index.template.html');
t=t.replace('@@head@@',()=>rd('src/head.js')).replace('@@style@@',()=>rd('src/style.css')).replace('@@main@@',()=>main);
fs.mkdirSync(p.join(__dirname,'dist'),{recursive:true});
fs.writeFileSync(p.join(__dirname,'dist/index.html'),t);
console.log('dist/index.html',t.length,'byte');
