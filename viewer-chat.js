(() => {
  const queue = [];

  const incoming=[], history=[];
  const box=document.createElement("section"), lane=document.createElement("div"), stack=document.createElement("div"), button=document.createElement("button");
  box.className="live-chat-box";box.hidden=true;
  lane.className="live-chat-lane"; stack.className="live-chat-stack";button.type="button";button.className="live-chat-history";
  button.textContent="↕ 履歴";button.setAttribute("aria-expanded","false");lane.append(stack);box.append(lane,button);document.querySelector(".game-wrap").append(box);
  let reviewing=false,last=0,unseen=0,drag=null;
  const entry=e=>{
    const r=document.createElement("div"),face=document.createElement("span"),b=document.createElement("div"),n=document.createElement("strong"),t=document.createElement("p");
    r.className="live-chat-line";face.className="live-chat-face";face.textContent=[...e.name][0]||"★";
    if(/^https:\/\//i.test(e.avatar||"")){const img=new Image();img.alt="";img.referrerPolicy="no-referrer";img.onerror=()=>img.remove();img.src=e.avatar;face.append(img);}
    b.className="live-chat-balloon";n.textContent=e.name;t.textContent=e.text;b.append(n,t);r.append(face,b);return r;
  };
  function review(on){
    reviewing=on;box.classList.toggle("review",on);button.setAttribute("aria-expanded",String(on));unseen=0;
    button.textContent=on?"↓ 最新へ":"↕ 履歴";stack.replaceChildren();
    const rows=on?history:history.filter(e=>performance.now()-e.at<8500).slice(-4);
    for(const e of rows){const r=entry(e);r.dataset.at=e.at;stack.append(r);}
    if(on)lane.scrollTop=lane.scrollHeight;
  }
  button.onclick=()=>review(!reviewing);
  lane.addEventListener("pointerdown",e=>{if(!e.isPrimary)return;drag={id:e.pointerId,y:e.clientY};lane.setPointerCapture(e.pointerId);});
  lane.addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId)return;const dy=e.clientY-drag.y;if(!reviewing&&Math.abs(dy)<3)return;if(!reviewing)review(true);lane.scrollTop-=dy;drag.y=e.clientY;});
  for(const type of ["pointerup","pointercancel","lostpointercapture"])lane.addEventListener(type,()=>drag=null);
  lane.addEventListener("wheel",e=>{if(!reviewing)review(true);lane.scrollTop+=e.deltaY;e.preventDefault();},{passive:false});
  function visual(free){
    const now=performance.now();box.hidden=state.mode!=="playing"||(!history.length&&!incoming.length)||(!free&&!reviewing);
    if(!free)return;
    if(incoming.length && now-last>=550){
      last=now;const e=incoming.shift();e.at=now;history.push(e);
      if(history.length>500){history.shift();if(reviewing){const old=stack.firstElementChild;const h=old?.offsetHeight||0;old?.remove();lane.scrollTop=Math.max(0,lane.scrollTop-h);}}
      const r=entry(e);r.dataset.at=now;
      if(reviewing){stack.append(r);button.textContent="↓ 最新へ +"+(++unseen);}
      else{
        const old=[...stack.children];stack.append(r);const h=r.offsetHeight+4;
        if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
          for(const el of old)el.animate([{transform:"translateY("+h+"px)"},{transform:"none"}],{duration:270,easing:"ease-out"});
          r.animate([{opacity:0,transform:"translateY(8px) scale(.88)"},{opacity:1,transform:"scale(1.035)",offset:.7},{transform:"none"}],{duration:300});
        }
        while(stack.children.length>4)stack.firstChild.remove();
      }
    }
    if(!reviewing)for(const r of [...stack.children]){
      const age=now-Number(r.dataset.at);if(age>8500)r.remove();else if(age>7450)r.classList.add("departing");
    }
  }
  let current, reading, timer, ready = false, audioStarted = false, mounted = false, serial = 0;
  const synth = window.speechSynthesis;
  const audioOn = () => !!synth && soundEnabled && Settings.level("voice") > 0;
  function unlock() {
    if (ready || !audioOn()) return;
    ready = true;
    try { const u = new SpeechSynthesisUtterance(" "); u.lang="ja-JP"; u.volume=0; synth.speak(u); } catch {}
  }
  for (const type of ["click","touchend","keydown"]) window.addEventListener(type,unlock);
  function enqueue(e) {
    if (!e.text?.trim()) return;
    // Each page is kept until it has been read. A character interruption replays the current page.
    const parts = [], chars = [...String(e.text)];
    for (let i=0; i<chars.length;) {
      let n=Math.min(24, chars.length-i);
      if (i+n<chars.length) {
        for(let j=n-1;j>=10;j--) if (/[。！？!?、，,\s]/u.test(chars[i+j])) { n=j+1; break; }
      }
      parts.push(chars.slice(i,i+n).join("")); i+=n;
    }
    incoming.push({name:e.name||"視聴者",avatar:e.avatar,text:e.text});
    queue.push({name:e.name || "視聴者", avatar:e.avatar, parts, page:0});
  }
  function hide() {
    serial++;
    clearTimeout(timer);
    if (reading) { reading = null; synth.cancel(); }
    mounted=false;
  }
  function mount() {
    mounted=true;const page=current.parts[current.page];
    const key=++serial, since=performance.now();
    const advance=()=>{if(key!==serial)return;hide();if(++current.page===current.parts.length)current=null;};
    const dwell=()=>{clearTimeout(timer);timer=setTimeout(advance,Math.max(450,1800+[...page].length*95-(performance.now()-since)));};
    audioStarted=audioOn() && ready;
    if (!audioStarted) { dwell(); return; }
    try {
      const u=reading=new SpeechSynthesisUtterance((current.page===0?current.name+"さん。":"")+page);
      u.lang="ja-JP";u.volume=Math.min(1,Settings.level("voice"));
      u.onend=u.onerror=()=>{if(key===serial){reading=null;dwell();}};
      timer=setTimeout(()=>{if(key===serial){if(reading){reading=null;synth.cancel();}dwell();}},45000);
      synth.speak(u);
    } catch {reading=null;dwell();}
  }
  function tick() {
    const free=!document.hidden && state.mode==="playing" && !Tutorial.muteChat() && Chat.viewerSlotFree();
    visual(free);
    if (!current && !queue.length) return;
    if(!free) {
      if(mounted) hide(); return;
    }
    if(mounted && audioStarted && !audioOn()) hide();
    if(!mounted){current ||= queue.shift();mount();}
  }

  window.ViewerChat={enqueue,waiting:()=>!!current||queue.length>0};
  setInterval(tick,80);
  document.addEventListener("visibilitychange",()=>{if(document.hidden && mounted)hide();});
})();
