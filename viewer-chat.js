(() => {
  const queue = [];
  const row = document.querySelector(".comm-chat");
  const fallback = document.createElement("div");
  fallback.className = "viewer-toast";
  document.querySelector(".game-wrap").append(fallback);
  const avatar = document.createElement("div"), bubble = document.createElement("div");
  avatar.className = "comm-avatar viewer-avatar";
  bubble.className = "comm-bubble viewer-bubble";
  const speaker = document.createElement("strong"), message = document.createElement("p");
  bubble.append(speaker, message);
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
    queue.push({name:e.name || "視聴者", avatar:e.avatar, parts, page:0});
  }
  function hide() {
    serial++;
    clearTimeout(timer);
    if (reading) { reading = null; synth.cancel(); }
    avatar.remove(); bubble.remove(); row.classList.remove("viewer-active");
    fallback.hidden = true; mounted = false;
  }
  function mount() {
    const panel = Chat.usingPanel();
    if (panel) { row.insertBefore(avatar,row.firstChild); avatar.after(bubble); row.classList.add("viewer-active"); }
    else { fallback.append(avatar,bubble); fallback.hidden=false; }
    mounted = true;
    avatar.replaceChildren(document.createTextNode([...current.name][0] || "★"));
    if (/^https:\/\//i.test(current.avatar || "")) {
      const img = new Image(); img.alt=""; img.referrerPolicy="no-referrer"; img.onerror=()=>img.remove();
      img.src=current.avatar; avatar.append(img);
    }
    speaker.textContent="LIVE · "+current.name;
    const page=current.parts[current.page]; message.textContent=page;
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
    if (!current && !queue.length) return;
    if(document.hidden || state.mode!=="playing" || Tutorial.muteChat() || !Chat.viewerSlotFree()) {
      if(mounted) hide(); return;
    }
    if(mounted && (row.contains(avatar)!==Chat.usingPanel() || audioStarted && !audioOn())) hide();
    if(!mounted){current ||= queue.shift();mount();}
  }
  fallback.hidden=true;
  window.ViewerChat={enqueue,waiting:()=>!!current||queue.length>0};
  setInterval(tick,80);
  document.addEventListener("visibilitychange",()=>{if(document.hidden && mounted)hide();});
})();
