// ===== DRAG & DROP =====
function dStart(e,type,idx){dragSrcIdx=idx;dragType=type;e.dataTransfer.effectAllowed='move';}
function dOver(e,el){e.preventDefault();e.dataTransfer.dropEffect='move';el.classList.add('drag-over');}
function dLeave(el){el.classList.remove('drag-over');}
function dDrop(e,type,idx){
  e.preventDefault();
  if(dragType!==type||dragSrcIdx===null||dragSrcIdx===idx)return;
  var arr=type==='g'?G:O;
  var tmp=arr.splice(dragSrcIdx,1)[0];arr.splice(idx,0,tmp);
  dragSrcIdx=null;
  if(type==='g')renderG();else renderO();
}

