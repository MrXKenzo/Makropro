// ===== STATE =====
var G=[
  {id:1,ad:'Grup 1',diag:0,yF:0,b0c:79,b0d:89,b180c:79,b180d:106},
  {id:2,ad:'Grup 2',diag:467,yF:60,b0c:79,b0d:89,b180c:79,b180d:106}
];
var O=[
  mkop(1,'tarama','b0',1,1800,3000,'B0 Tarama T1'),
  mkop(2,'tarama','b180',1,1800,3000,'B180 Tarama T1'),
  mkop(3,'final','b180',8,1000,100,'B180 Final T8'),
  mkop(4,'final','b0',8,1000,100,'B0 Final T8')
];
var TK=[
  {id:1,slot:1,ad:'T1 - 63.5 Tarama'},
  {id:2,slot:2,ad:'T2 - Havşa'},
  {id:3,slot:3,ad:'T3 - Diş Takımı'},
  {id:4,slot:4,ad:'T8 - 80 Final'},
  {id:5,slot:5,ad:'T16 - 84 Kaba'}
];
var gId=3,oId=5,tId=6,sonProg='',nNo=100;
var GEC=JSON.parse(localStorage.getItem('cncG8')||'[]');
var dxfDaireler=[];
var dragSrcIdx=null,dragType=null;

