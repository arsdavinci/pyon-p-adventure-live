(()=>{
  const status=document.querySelector("#connection");
  const meter=document.querySelector("#meter");
  const note=document.querySelector("#thanks");
  const channel=new URLSearchParams(location.search).get("live")||"moonians0422";
  const environments=new Map([["moonians0422","live-rehearsal"],["louis_dezon","live-rehearsal-louis_dezon"]]);
  if(!environments.has(channel)){status.textContent="ギフト早見表・単体プレイ";return}
  let gauge=0,giantUntil=0,cheerAfter=0,lastState,endpoint="",session="",seq=null,epoch=0;
  let noteTimer,receiptTimer;
  const opened=Date.now(),cursorKey="pyonpy-live-cursor:"+channel;
  const receipt=document.createElement("div");
  receipt.id="giftReceipt";receipt.setAttribute("role","status");
  document.querySelector(".game-wrap").append(receipt);
  function showReceipt(e,effect){
    const icon=effect?.art, parts=[];
    if(icon){const img=new Image();img.src="assets/live-guide/"+icon+"-icon."+((icon==="rose"||icon==="gun")?"png":"webp");img.alt="";parts.push(img)}
    const caption=effect ? effect.label+" ×"+(e.count||1)+(playing()?"！":"（プレイ開始でお届け）") : (e.gift||"ギフト")+"（お礼のみ）";
    receipt.replaceChildren(...parts,document.createTextNode(String(e.name||"視聴者").slice(0,18)+" さんから "+caption));
    receipt.classList.remove("arrived");void receipt.offsetWidth;receipt.classList.add("arrived");
    clearTimeout(receiptTimer);receiptTimer=setTimeout(()=>receipt.classList.remove("arrived"),3600);
  }
  // Verified against Japanese gift listings. TikTok spells the fish "Suprised Fish".
  const catalog=[
    ["assist:zap", "blue-bolt", [59511], "青い稲妻", "Blue Lightning"],
    ["assist:punch", "boxing", [6007], "ボクシンググローブ", "Boxing Gloves"],
    ["assist:fish", "rod", [973132], "クリスタルロッド", "Crystal Rod"],
    ["assist:freeze", "frost", [54566], "スノーブルーム", "Snow Bloom"],
    ["assist:storm", "red-bolt", [59313, 8419], "赤い稲妻", "Red Lightning"],
    ["assist:slow", "snail", [19448], "スローモーション", "Slow motion"],

    ["shop:bomb", "finger-heart", [5487], "フィンガーハート", "Finger Heart"],
    ["shop:cushion", "corgi", [6267], "コーギー", "Corgi"],
    ["assist:train", "train", [5978], "列車", "Train", "電車"],
    ["shop:double", "happy-holidays", [6099], "メリークリスマス", "Happy Holidays"],
    ["shop:boots", "stadium", [105817], "熱狂スタジアム", "Stadium"],
    ["coin","rose",[5655],"バラ","Rose"],
    ["enemy","fish",[15564],"びっくりした魚","Suprised Fish","Surprised Fish","Surprised Fish!"],
    ["manju","berry",[11960],"いちごチョコ","Choco Strawberries","Chocolate Strawberry","Chocolate Strawberries"],
    ["hp","heart",[7934],"ハートミー","Heart Me"],
    ["ice","snow",[15849],"雪うさぎ","Snow Rabbit","Snow Bunny"],
    [2,"flute",[232592],"テンポフルート","Tempo Flute"],
    [3,"gun",[7168],"マネーガン","Money Gun"],
    [12,"galaxy",[11046],"銀河","Galaxy"],
    ["fire","fire",[18157],"幕開けの花火","Exclusive Spark","Opening Fireworks"],
    [8,"wolf",[10354,9608],"ホワイトウルフ","White Wolf"],
    [17,"light",[7481],"ライトオン","Lights On","Light On"],
    [26,"fest",[1444208],"FESTバース","FEST World","FESTverse","FEST Verse"]
  ];
  const byId=new Map(), byName=new Map();
  const normalize=s=>String(s||"").normalize("NFKC").trim().toLowerCase();
  for(const [effect,art,ids,label,...aliases] of catalog){
    const gift={effect,art,label};
    for(const id of ids)byId.set(id,gift);
    for(const name of [label,...aliases])byName.set(normalize(name),gift);
  }
  const pending=[]; const round=()=>state.liveRound??(state.liveRound={});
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
    // Swimming ignores the decorative seabed. Land gifts in reachable water
    // on our side of a gate rather than underneath the swimming bounds.
    if(isUnderwaterStage()){
      const gates=state.seaGates??[];
      for(const dx of [96*side,-96*side,0]){
        const x=clamp(center+dx,18,WORLD_WIDTH-18);
        if(gates.some(g=>g.x<Math.max(x+16,center)&&g.x+g.w>Math.min(x-16,center)))continue;
        return {x,y:clamp(p.y+p.h/2+14,86,worldBottom()-50)};
      }
      return {x:center,y:p.y+p.h/2+14};
    }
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
  function spawn(effect,name,value,origin,unit){
    if(typeof effect==="string"&&effect.startsWith("assist:")){LiveAssists.request(effect.slice(7),name,origin=>spawn("shop:magnet",name,1,origin),unit);return}
    LiveCues.play(effect,unit);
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
      const e=flyerEnemy(x,clamp(p.y-95-Math.random()*45,(state.cameraY??0)+24,(state.cameraY??0)+canvas.height/z-64),x-75,x+75);
      e.id=Math.max(0,...state.enemies.map(e=>e.id??0),...waiting.map(e=>e.id))+1;
      e.gunCooldown=1;e.enemyKind=effect==="ice"?2:Math.floor(Math.random()*5);e.liveMock=true;e.giftSender=name;
      (Tutorial.active()?waiting:state.enemies).push(e);return;
    }
    const target=landing(),fromX=origin?.x??(state.camera+w+16),fromY=origin?.y??(state.cameraY+canvas.height*.33/z);
    if(typeof effect==="string" && effect.startsWith("shop:")){
      state.items.push({type:"liveShop",shopId:effect.slice(5),giftSender:name,x:fromX,y:fromY,w:28,h:28,vx:0,vy:0,life:9999,
        delivery:{fromX,fromY,x:target.x-14,y:target.y-28,t:0}});
      return;
    }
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
  function syncRound(){if(lastState!==round()){lastState=round();reset()}}
  function accept(e){
    syncRound();
    const now=performance.now();
    if(e.type==="comment"){
      if(e.text) ViewerChat.enqueue(e);
      if((e.text ?? "応援").trim()!=="応援"||!playing()||now<cheerAfter||now<giantUntil)return;
      cheerAfter=now+650;
      if(++gauge===5){gauge=0;giantUntil=now+7000;notify("みんなの応援で巨大化！")}
      meter.textContent="「応援」とコメントしてね　"+gauge+"/5";return;
    }
    if(e.type!=="gift")return;
    const gift=byId.get(Number(e.giftId))??byName.get(normalize(e.gift));
    const count=Math.max(1,Math.floor(Number(e.count)||1));
    ViewerChat.enqueue({type:"gift",name:e.name,avatar:e.avatar,text:(gift?.label||e.gift||"ギフト")+" ×"+count+" を贈りました"});
    if(!playing())showReceipt(e,gift);
    const name=String(e.name||"視聴者").slice(0,18);
    if(gift)pending.push({unit:Number(e.unitCoins)||0,owner:playing()?round():null,effect:gift.effect,name,left:Math.max(1,Math.floor(Number(e.count)||1))});

  }
  setInterval(()=>{
    syncRound();
    if(!playing()||document.hidden||!pending.length)return;
    for(let i=pending.length-1;i>=0;i--)if(pending[i].owner&&pending[i].owner!==round())pending.splice(i,1);
    const pos=pending.findIndex(j=>!String(j.effect).startsWith("assist:")||LiveAssists.hasRoom(j.effect.slice(7)));
    if(pos<0)return;
    const job=pending[pos];job.owner=round();
    const value=String(job.effect).startsWith("assist:")?job.left:job.effect==="coin"?Math.max(1,Math.ceil(job.left/20)):1;
    spawn(job.effect,job.name,value,null,job.unit);
    job.left-=value;if(job.left<=0)pending.splice(pos,1);
  },180);
  const delay=ms=>new Promise(r=>setTimeout(r,ms));
  async function json(url){
    const c=new AbortController(),timer=setTimeout(()=>c.abort(),8000);
    try{const r=await fetch(url,{cache:"no-store",signal:c.signal});if(!r.ok)throw Error();return await r.json()}
    finally{clearTimeout(timer)}
  }
  document.addEventListener("visibilitychange",()=>{epoch++});
  window.liveFeedbackEndpoint=()=>endpoint?endpoint+"/feedback":"";
  async function poll(){
    let failures=0, lastGift="";
    while(true){
      if(document.hidden){await delay(1200);continue}
      try{
        if(!endpoint){
          const runs=await json("https://api.github.com/repos/arsdavinci/pyon-p-adventure-live/deployments?environment="+environments.get(channel)+"&per_page=1");
          const d=runs[0],p=typeof d?.payload==="string"?JSON.parse(d.payload):d?.payload;
          if(!p||(p.room??"moonians0422")!==channel||Date.now()-Date.parse(d.created_at)>65*60000||!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(p.url))throw Error();
          endpoint=p.url;seq=null;
        }
        const current=epoch;
        const f=await json(endpoint+"/feed?after="+(seq??0));
        if(document.hidden||current!==epoch)continue;
        if((f.room??"moonians0422")!==channel){endpoint="";throw Error("Wrong room")}
        const incoming=f.events.findLast ? f.events.findLast(e=>e.type==="gift") : [...f.events].reverse().find(e=>e.type==="gift");
        if(incoming)lastGift=" · #"+incoming.giftId;
        status.textContent=f.status==="connected"?"LIVE接続中 💬"+(f.counts?.comment??0)+" 🎁"+(f.counts?.gift??0)+lastGift:f.status==="error"?"LIVE受信エラー":"配信待ち @"+channel;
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
        status.textContent="LIVE未接続 @"+channel;
        if(++failures>=3){endpoint="";seq=null;failures=0}
        await delay(endpoint?3500:10000);
      }
    }
  }
  poll();
})();

