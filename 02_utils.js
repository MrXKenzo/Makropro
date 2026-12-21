// ===== UTILS =====
function rn(id){var e=document.getElementById(id);return e?parseFloat(e.value)||0:0;}
function rs(id){var e=document.getElementById(id);return e?e.value||'':'';}
function fm(n){return isNaN(n)?'?':String(Math.round(n*1000)/1000);}
function showM(id){document.getElementById(id).classList.add('on');}
function hideM(id){document.getElementById(id).classList.remove('on');}

function toast(msg,type){
  var t=document.getElementById('toast');
  t.textContent=msg;t.className='toast'+(type?' '+type:'');
  setTimeout(function(){t.classList.add('show');},10);
  setTimeout(function(){t.classList.remove('show');},2500);
}

function mTipDegis(){
  var tip=document.getElementById('mTip').value;
  var row=document.getElementById('nSatirRow');
  if(row)row.style.display=tip==='dik'?'flex':'none';
  // Dik makinada noktalı virgül varsayılan açık
  var nv=document.getElementById('mNokVir');
  if(nv&&tip==='dik')nv.value='1';
  else if(nv&&tip==='yatay')nv.value='0';
}

function updateStats(){
  document.getElementById('st-op').textContent=O.length;
  document.getElementById('st-grp').textContent=G.length;
  document.getElementById('st-tk').textContent=TK.length;
}

function getV(){
  var mTipEl=document.getElementById('mTip'),mNSatirEl=document.getElementById('mNSatir'),mNokVirEl=document.getElementById('mNokVir'),mW0El=document.getElementById('mW0');
  var hsbEl=document.getElementById('hesapSadeceBasta');
  var yKEl=document.getElementById('yKalici');return{hesapSadeceBasta:hsbEl?hsbEl.checked:false,yKalici:yKEl?yKEl.checked:false,v999:(rn('v999')||rn('simV999')),v2:rn('v2'),v3:rn('v3'),v23:parseFloat(rn('v23')||0),v24:parseFloat(rn('v24')||0),v25:parseFloat(rn('v25')||0),v26:rn('v26'),v27:rn('v27'),v28:rn('v28'),v29:rn('v29'),v40:rn('v40'),v41:rn('v41'),v42:rn('v42'),v43:rn('v43'),v36:rn('v36'),v37:rn('v37'),v38:rn('v38'),v39:rn('v39'),v6:rn('v6'),v116:parseFloat(rn('v116')||600),v7:parseFloat(rn('v7')||0),v8:rn('v8'),v9:rn('v9'),v10:rn('v10'),v11:parseFloat(rn('v11')||0),v13:rn('v13'),v14:rn('v14'),v21:parseFloat(rn('v21')||2.5),v15:rn('v15'),v16:rn('v16'),v17:rn('v17'),v18:rn('v18'),v19:rn('v19'),mZ:rn('mZ'),mX:rn('mX'),mMarka:(document.getElementById('mMarka')?document.getElementById('mMarka').value:'microcut'),mNo:rn('mNo')||1,mAd:rs('mAd'),mNot:rs('mNot'),emn:parseFloat(rn('vEmn'))||2,gp:5,
    mTip:mTipEl?mTipEl.value:'yatay',
    mNSatir:mNSatirEl?parseInt(mNSatirEl.value)||10:10,
    mNokVir:true,
    mW0:mTipEl?(mTipEl.value==='dik'?false:true):true
  };
}

