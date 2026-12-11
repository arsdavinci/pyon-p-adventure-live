(() => {

  const incoming=[], history=[];
  const visibleCount=3, highlightMs=20000;
  const box=document.createElement("section"), lane=document.createElement("div"), stack=document.createElement("div");
  box.className="live-chat-box";box.hidden=true;
  lane.className="live-chat-lane"; stack.className="live-chat-stack";
  lane.setAttribute("aria-label","視聴者コメント。上下にスクロールして読み返せます");lane.append(stack);box.append(lane);document.querySelector(".game-wrap").append(box);
  let reviewing=false,last=0,drag=null,historyDirty=false;
  const entry=e=>{
    const r=document.createElement("div"),face=document.createElement("span"),b=document.createElement("div"),n=document.createElement("strong"),line=document.createElement("p"),t=document.createElement("span");
    r.className="live-chat-line"+(e.type==="gift"?" gift-line":"");face.className="live-chat-face";face.textContent=[...e.name][0]||"★";
    if(/^https:\/\//i.test(e.avatar||"")){const img=new Image();img.alt="";img.loading="lazy";img.decoding="async";img.referrerPolicy="no-referrer";img.onerror=()=>img.remove();img.src=e.avatar;face.append(img);}
    b.className="live-chat-balloon";n.textContent=e.name;t.textContent=e.text;line.append(n," ",t);b.append(line);r.append(face,b);return r;
  };
  function review(on){
    reviewing=on;historyDirty=false;box.classList.toggle("review",on);
    stack.replaceChildren();
    const rows=on?history:history.slice(-visibleCount);
    for(const e of rows){const r=entry(e);r.dataset.at=e.at;stack.append(r);}
    if(on)lane.scrollTop=lane.scrollHeight;
    else highlight(performance.now());
  }
  function scrollByInput(delta){
    if(!delta)return;
    if(!reviewing){if(delta>0 || !history.length)return; review(true);}
    lane.scrollTop+=delta;
    if(delta>0 && lane.scrollHeight-lane.clientHeight-lane.scrollTop<=2)review(false);
  }
  lane.addEventListener("pointerdown",e=>{if(!e.isPrimary)return;drag={id:e.pointerId,y:e.clientY};lane.setPointerCapture(e.pointerId);});
  lane.addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId)return;const dy=e.clientY-drag.y;if(!reviewing&&Math.abs(dy)<3)return;scrollByInput(-dy);drag.y=e.clientY;});
  for(const type of ["pointerup","pointercancel","lostpointercapture"])lane.addEventListener(type,()=>drag=null);
  lane.addEventListener("wheel",e=>{scrollByInput(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?lane.clientHeight:1));e.preventDefault();},{passive:false});
  function highlight(now){
    const newest=stack.lastElementChild;
    stack.classList.toggle("fresh",!!newest && now-Number(newest.dataset.at)<highlightMs);
  }
  function visual(free){
    const now=performance.now();box.hidden=state.mode!=="playing"||(!history.length&&!incoming.length)||(!free&&!reviewing);
    if(!free)return;
    if(incoming.length && now-last>=(incoming.length>6?275:550)){
      last=now;const e=incoming.shift();e.at=now;history.push(e);
      if(history.length>500){history.shift();if(reviewing&&!historyDirty){const old=stack.firstElementChild;const h=old?.offsetHeight||0;old?.remove();lane.scrollTop=Math.max(0,lane.scrollTop-h);}}
      const r=entry(e);r.dataset.at=now;
      if(reviewing){if(!historyDirty)stack.append(r);}
      else{
        const old=[...stack.children];stack.append(r);const h=r.offsetHeight+4;
        if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
          for(const el of old)el.animate([{transform:"translateY("+h+"px)"},{transform:"none"}],{duration:270,easing:"ease-out"});
          r.animate([{opacity:0,transform:"translateY(8px) scale(.88)"},{opacity:1,transform:"scale(1.035)",offset:.7},{transform:"none"}],{duration:300});
        }
        while(stack.children.length>visibleCount)stack.firstChild.remove();
      }
    }
    if(!reviewing)highlight(now);
  }
  window.ViewerChat={
    enqueue(e){
      if(!e.text?.trim())return;
      // A busy room should show recent speech, not a long replay of old lines.
      // The skipped lines are still available by swiping up through history.
      if(incoming.length>=12){
        const old=incoming.shift();old.at=performance.now()-highlightMs;history.push(old);
        if(history.length>500)history.shift();
        if(reviewing)historyDirty=true;
      }
      incoming.push({type:e.type,name:e.name||"視聴者",avatar:e.avatar,text:e.text});
    },
    waiting:()=>incoming.length>0
  };
  setInterval(()=>visual(!document.hidden && state.mode==="playing"),80);
})();
