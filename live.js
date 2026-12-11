(()=>{
  const status=document.querySelector("#connection");
  const meter=document.querySelector("#meter");
  const note=document.querySelector("#thanks");
  const channel=new URLSearchParams(location.search).get("live")||"moonians0422";
  if(channel!=="moonians0422"){status.textContent="ギフト早見表・単体プレイ";return}
  let gauge=0,giantUntil=0,cheerAfter=0,lastState,endpoint="",session="",seq=null,epoch=0;
  let noteTimer,receiptTimer;
  const opened=Date.now(),cursorKey="pyonpy-live-cursor:"+channel;
  const receipt=document.createElement("div");
  receipt.id="giftReceipt";receipt.setAttribute("role","status");
  document.querySelector(".game-wrap").append(receipt);
  function showReceipt(e,effect){
    const art={coin:"rose",enemy:"fish",ice:"snow",hp:"heart",manju:"berry",2:"flute",3:"gun",12:"galaxy",fire:"fire",8:"wolf",17:"light",26:"fest"};
    const key=art[effect]||"rose",img=new Image();img.src="assets/live-guide/"+key+".webp";img.alt="";
    receipt.replaceChildren(img,document.createTextNode(String(e.name||"視聴者").slice(0,18)+" さんから "+String(e.gift||"ギフト").slice(0,24)+" ×"+(e.count||1)+(playing()?"！":"（プレイ開始でお届け）")));
    receipt.classList.remove("arrived");void receipt.offsetWidth;receipt.classList.add("arrived");
    clearTimeout(receiptTimer);receiptTimer=setTimeout(()=>receipt.classList.remove("arrived"),3600);
  }
  const aliases=[
    ["coin","バラ","Rose"],["enemy","びっくりした魚","Surprised Fish","Surprised Fish!"],
    ["manju","いちごチョコ","Chocolate Strawberry","Chocolate Strawberries"],
    ["hp","ハートミー","Heart Me"],["ice","雪うさぎ","Snow Bunny","Snow Rabbit"],
    [2,"テンポフルート","Tempo Flute"],[3,"マネーガン","Money Gun"],[12,"銀河","Galaxy"],
    ["fire","幕開けの花火","Opening Fireworks"],[8,"ホワイトウルフ","White Wolf"],
    [17,"ライトオン","Light On","Lights On"],[26,"FESTバース","FESTverse","FEST Verse"]
  ];
  const normalize=s=>String(s||"").normalize("NFKC").trim().toLowerCase();
  const effects=new Map(aliases.flatMap(([effect,...names])=>names.map(n=>[normalize(n),effect])));
  const pending=[];
  const playing=()=>typeof state!=="undefined"&&state.mode==="playing";
  window.liveGiant=()=>playing()&&performance.now()<giantUntil;
  function notify(text){
    clearTimeout(noteTimer);note.textContent=text;
    noteTimer=setTimeout(()=>note.textContent="",2600);
  }
  function reset(){
    gauge=0;giantUntil=cheerAfter=0;
    meter.textContent="「応援」とコメントしてね　0/5";
  }
  function landing(){
    const p=state.player,zoom=state.viewZoom??ZOOM,width=canvas.width/zoom;
    const center=p.x+p.w/2,side=center-state.camera<width*.65?1:-1;
    for(const sign of [side,-side]){
      for(const delta of [155,105,70,205,36,0]){
        const x=center+delta*sign;
        if(x<state.camera+16||x>state.camera+width-16)continue;
        const y=surfaceBelow(courses[currentCourse],x,p.y-25);
        if(y!==null&&y<=worldBottom())return {x,y};
      }
    }
    return {x:center,y:p.y+p.h};
  }
  function spawn(effect,name,value){
    const p=state.player,z=state.viewZoom??ZOOM,w=canvas.width/z;
    if(effect==="fire"){
      for(let i=0;i<4;i++)FX.firework(canvas.width*(.25+i*.16),canvas.height*(.22+.11*(i%2)),FX.PASTEL);
      return;
    }
    if(effect==="enemy"||effect==="ice"){
      const waiting=state.waitingLiveEnemies??=[];
      const live=state.enemies.filter(e=>e.liveMock&&e.alive);
      if(live.length+waiting.length>=10){
        if(live.length)state.enemies=state.enemies.filter(e=>e!==live[0]);else waiting.shift();
      }
      const side=p.x-state.camera<w/2?1:-1;
      const x=clamp(p.x+side*(145+Math.random()*90),state.camera+22,state.camera+w-52);
      const e=flyerEnemy(x,Math.max(state.cameraY+24,p.y-95-Math.random()*45),x-75,x+75);
      e.id=Math.max(0,...state.enemies.map(e=>e.id??0),...waiting.map(e=>e.id))+1;
      e.gunCooldown=1;e.enemyKind=effect==="ice"?2:Math.floor(Math.random()*5);e.liveMock=true;e.giftSender=name;
      (Tutorial.active()?waiting:state.enemies).push(e);return;
    }
    const target=landing(),fromX=state.camera+w+16,fromY=state.cameraY+canvas.height*.33/z;
    if(effect==="coin"){
      const c=coin(fromX,fromY,"kaki");
      state.coinItems.push({...c,throwAt:performance.now(),landX:target.x,landY:target.y-18,fromX,fromY,giftSender:name,liveValue:value});
    }else if(typeof effect==="number"){
      state.items.push({type:"power",weaponPower:effect,giftSender:name,x:fromX,y:fromY,w:28,h:28,vx:0,vy:0,life:9999,
        delivery:{fromX,fromY,x:target.x-14,y:target.y-28,t:0}});
    }else{
      spawnItem(fromX,fromY,effect);
      const item=state.items.at(-1);item.type=effect;item.giftSender=name;item.delivery={fromX,fromY,x:target.x-14,y:target.y-28,t:0};
    }
  }
  function accept(e){
    const now=performance.now();
    if(e.type==="comment"){
      if(!playing()||now<cheerAfter||now<giantUntil)return;
      cheerAfter=now+650;
      if(++gauge===5){gauge=0;giantUntil=now+7000;notify("みんなの応援で巨大化！")}
      meter.textContent="「応援」とコメントしてね　"+gauge+"/5";return;
    }
    if(e.type!=="gift")return;
    const effect=effects.get(normalize(e.gift))??"coin";
    showReceipt(e,effect);
    const name=String(e.name||"視聴者").slice(0,18);
    pending.push({effect,name,left:Math.max(1,Math.floor(Number(e.count)||1))});
    notify(name+"さん、ありがとう！");
  }
  setInterval(()=>{
    if(lastState!==state){lastState=state;reset()}
    if(!playing()||document.hidden||!pending.length)return;
    const job=pending[0];
    const value=job.effect==="coin"?Math.max(1,Math.ceil(job.left/20)):1;
    spawn(job.effect,job.name,value);
    job.left-=value;if(job.left<=0)pending.shift();
  },180);
  const delay=ms=>new Promise(r=>setTimeout(r,ms));
  async function json(url){
    const c=new AbortController(),timer=setTimeout(()=>c.abort(),8000);
    try{const r=await fetch(url,{cache:"no-store",signal:c.signal});if(!r.ok)throw Error();return await r.json()}
    finally{clearTimeout(timer)}
  }
  document.addEventListener("visibilitychange",()=>{epoch++});
  async function poll(){
    let failures=0;
    while(true){
      if(document.hidden){await delay(1200);continue}
      try{
        if(!endpoint){
          const runs=await json("https://api.github.com/repos/arsdavinci/pyon-p-adventure-live/deployments?environment=live-rehearsal&per_page=1");
          const d=runs[0],p=typeof d?.payload==="string"?JSON.parse(d.payload):d?.payload;
          if(!p||Date.now()-Date.parse(d.created_at)>65*60000||!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(p.url))throw Error();
          endpoint=p.url;seq=null;
        }
        const current=epoch;
        const f=await json(endpoint+"/feed?after="+(seq??0));
        if(document.hidden||current!==epoch)continue;
        status.textContent=f.status==="connected"?"LIVE接続中 @"+channel:f.status==="error"?"受信エラー":"配信接続待ち @"+channel;
        if(seq===null||f.session!==session){
          seq=0;session=f.session;
          try{const saved=JSON.parse(sessionStorage.getItem(cursorKey));
            if(saved?.session===session&&Date.now()-saved.time<120000)seq=saved.seq;
            else for(const e of f.events)if(e.at<opened)seq=Math.max(seq,e.seq);
          }catch{}
        }
        for(const e of f.events)if(e.seq>seq){accept(e);seq=e.seq}
        seq=Math.max(seq,f.seq);
        try{sessionStorage.setItem(cursorKey,JSON.stringify({session,seq,time:Date.now()}))}catch{}
        failures=0;await delay(1100);
      }catch{
        status.textContent="LIVE未接続";
        if(++failures>=3){endpoint="";seq=null;failures=0}
        await delay(endpoint?4000:60000);
      }
    }
  }
  poll();
})();

