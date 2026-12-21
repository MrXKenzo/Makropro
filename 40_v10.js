// ===== V10 =====
var G=[];
function mkgrup(id){return{id:id||1,ad:'Delik '+(id||1),diag:0,yF:0,b0d:89,b180d:106,b0c:79,b180c:79,b0zOff:0,b180zOff:0,v8:null,v9:null,open:true};}
function opToggle(id){var op=O.find(function(o){return o.id===id;});if(op){op._open=op._open===false?true:false;renderO();}}
function grupToggle(opId,gId2){var op=O.find(function(o){return o.id===opId;});if(!op)return;var g=op.gruplar.find(function(x){return x.id===gId2;});if(g){g.open=g.open===false?true:false;renderO();}}

