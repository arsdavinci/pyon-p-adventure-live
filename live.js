(()=>{
  const status=document.querySelector("#connection");
  const meter=document.querySelector("#meter");
  const note=document.querySelector("#thanks");
  const channel=new URLSearchParams(location.search).get("live")||"moonians0422";
  const environments=new Map([["moonians0422","live-rehearsal"],["louis_dezon","live-rehearsal-louis_dezon"]]);
  if(!environments.has(channel)){status.textContent="ギフト早見表・単体プレイ";return}
  let gauge=0,giantUntil=0,cheerAfter=0,lastState,endpoint="",session="",seq=null,epoch=0;
  let noteTimer,receiptTimer,receiptBurst=0,connection="LIVE接続確認中";
  const opened=Date.now(),cursorKey="pyonpy-live-cursor:"+channel;
  const receipt=document.createElement("div");
  receipt.id="giftReceipt";receipt.setAttribute("role","status");
  document.querySelector(".game-wrap").append(receipt);
  function showReceipt(e,gift,reason){
    const parts=[], icon=gift?.art;
    if(icon){const img=new Image();img.src=icon==="chest"?"assets/gimmick-chest-closed.png":"assets/live-guide/"+icon+"-icon."+((icon==="rose"||icon==="gun")?"png":"webp");img.alt="";parts.push(img)}
    const line=document.createElement("span"),title=document.createElement("b"),sub=document.createElement("small");
    title.textContent=e.name+"さん　"+(gift?.label||e.gift||"ギフト")+" ×"+e.count;
    sub.textContent=reason+(receiptBurst>1?"　ほか"+(receiptBurst-1)+"件":"");
    receipt.classList.toggle("movie",state.mode==="movie");
    line.append(title,sub);receipt.replaceChildren(...parts,line);
    receipt.classList.add("arrived");
    clearTimeout(receiptTimer);receiptTimer=setTimeout(clearReceipt,3100);
  }
  function clearReceipt(){receipt.classList.remove("arrived");receiptBurst=0;clearTimeout(receiptTimer)}
  function renderStatus(){
    const n=pending.length+(playing()?state.liveActions?.queue?.length||0:0);
    const message=n?connection.split(" ")[0]+" · お届け待ち "+n+"件":connection;
    if(status.textContent!==message)status.textContent=message;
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
    ["chest","chest",[],"宝箱","Treasure Box","Treasure Chest","TreasureBox","TreasureChest"],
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
  for(const [k,id,label,en] of LiveParty.gifts)catalog.push(["party:"+k,k,[id],label,en]);
  const byId=new Map(), byName=new Map();
  const normalize=s=>String(s||"").normalize("NFKC").trim().toLowerCase();
  for(const [effect,art,ids,label,...aliases] of catalog){
    const gift={effect,art,label};
    for(const id of ids)byId.set(id,gift);
    for(const name of [label,...aliases])byName.set(normalize(name),gift);
  }
  const pending=[]; const round=()=>state.liveRound??(state.liveRound={});
  const playing=()=>typeof state!=="undefined"&&state.mode==="playing";
  // A frame in "playing" can still be the wipe, a tutorial or a modal.
  const ready=()=>playing()&&!document.hidden&&!state.titleAsk&&!pendingCourseStart&&
    overlay.classList.contains("hidden")&&!FX.transitioning()&&!Tutorial.active()&&!TrialEnd.isOpen()&&state.hp>0;
  window.liveGiant=()=>playing()&&lastState===round()&&(state.playClock||0)<giantUntil;
  const text=(v,n)=>typeof v==="string"?v.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g," ").trim().slice(0,n):"";
  const countOf=v=>Number.isSafeInteger(+v)&&+v>0?Math.min(+v,100000):1;
  const assist=k=>typeof k==="string"&&k.startsWith("assist:");
  const special=k=>typeof k==="string"&&/^(party|duo):/.test(k);
  const hazard=k=>special(k)&&LiveParty.hurtful(k.slice(6))||["enemy","ice","assist:storm","assist:slow"].includes(k);
  const maxPending=128;
  // Leave room for every effect even if only one kind is being sent.
  // A long burst shares a parcel, while the chat keeps individual names.
  const burstLimit=8;
  let wasReady=false,safeUntil=0,interrupted=false;
  function checkpoint(){
    if(!session||seq===null)return;
    try{
      const jobs=pending.map(({name,left,unit,effect,uid,avatar,mate})=>[name,left,unit,effect,uid,avatar,mate]);
      if(!state.liveHandedOff)for(const a of state.liveActions?.queue??[])jobs.push([a.name,1,a.unit,"assist:"+a.k,a.uid,a.avatar]);
      sessionStorage.setItem(cursorKey,JSON.stringify({session,seq,time:Date.now(),jobs}));
    }catch{}
  }
  window.liveAssistStarted=checkpoint;
  window.addEventListener("pagehide",checkpoint);
  function syncRound(){
    const token=round();
    if(lastState!==token){
      if(lastState&&wasReady)LiveParty.resetPairs();
      lastState=token;reset();wasReady=false;safeUntil=0;lastEffect=undefined;
      for(let i=pending.length-1;i>=0;i--)if(pending[i].owner&&pending[i].owner!==token)pending.splice(i,1);
      checkpoint();
    }
  }
  function notify(text){
    clearTimeout(noteTimer);note.textContent=text;
    status.style.visibility="hidden";
    noteTimer=setTimeout(()=>{note.textContent="";status.style.visibility=""},2600);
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
  function spawn(effect,name,value,origin,unit,sender){
    if(typeof effect==="string"&&effect.startsWith("assist:")){LiveAssists.request(effect.slice(7),name,origin=>spawn("shop:magnet",name,1,origin),unit,sender);return}
    try{if(!origin?.chest)LiveCues.play(effect,unit)}catch{ /* iOS can suspend audio independently. */ }
    const p=state.player,z=state.viewZoom??ZOOM,w=canvas.width/z;
    if(effect==="fire"){
      for(let i=0;i<4;i++)FX.firework(canvas.width*(.25+i*.16),canvas.height*(.22+.11*(i%2)),FX.PASTEL);
      return;
    }
    if(effect==="enemy"||effect==="ice"){
      const waiting=state.waitingLiveEnemies??=[];
      state.enemies=state.enemies.filter(e=>!e.liveMock||e.alive||e.defeated>0);
      const live=state.enemies.filter(e=>e.liveMock&&e.alive);
      if(live.length+waiting.length>=10){
        if(live.length)state.enemies=state.enemies.filter(e=>e!==live[0]);else waiting.shift();
      }
      const side=p.x-state.camera<w/2?1:-1;
      const x=clamp(p.x+side*(145+Math.random()*90),state.camera+22,state.camera+w-52);
      const e=flyerEnemy(x,clamp(p.y-95-Math.random()*45,(state.cameraY??0)+24,(state.cameraY??0)+canvas.height/z-64),x-75,x+75);
      state.liveEnemyId=Math.max(state.liveEnemyId||0,...state.enemies.map(e=>e.id??0))+1;
      e.id=state.liveEnemyId;
      e.gunCooldown=1;e.enemyKind=effect==="ice"?2:Math.floor(Math.random()*5);e.liveMock=true;e.giftSender=name;
      (Tutorial.active()?waiting:state.enemies).push(e);return;
    }
    const target=landing(),fromX=origin?.x??(state.camera+w+16),fromY=origin?.y??(state.cameraY+canvas.height*.33/z);
    if(origin?.chest){
      const toward=state.player.x+state.player.w/2<target.x?-1:1;
      const x=target.x+60*toward;
      if(!isUnderwaterStage()){
        const y=surfaceBelow(courses[currentCourse],x,state.player.y-25);
        if(y!==null&&Math.abs(y-target.y)<56){target.x=x;target.y=y}
      }
    }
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
  // Leave a closed chest in the delivery queue until it really opens.
  // This makes door changes, movie interruptions and reloads safe.
  const chestLoot=[["manju",60],["cushion",22],["magnet",11],["double",5],["boots",2]];
  const chestCoins=30;
  function chooseLoot(){
    const options=chestLoot.filter(([id])=>id==="manju"||(!Shop.owns(id)&&!state.items.some(i=>i.shopId===id)));
    let roll=Math.random()*options.reduce((n,[,w])=>n+w,0);
    for(const [id,weight] of options)if((roll-=weight)<0)return id==="manju"?id:"shop:"+id;
    return "manju";
  }
  function beginChest(job){
    const {x,y}=landing();
    state.liveChest={job,x,y,t:0,opened:false,name:job.name};
    lastEffect="chest";
  }
  function updateChest(dt){
    const b=state.liveChest;
    if(!b||!ready())return;
    b.t+=dt;
    if(!b.opened){
      const z=state.viewZoom??ZOOM;
      if(b.x<state.camera+36||b.x>state.camera+canvas.width/z-36||
         b.y<state.cameraY+70||b.y>state.cameraY+canvas.height/z)Object.assign(b,landing());
      if(b.t<1.08)return;
      const i=pending.indexOf(b.job);
      if(i<0){state.liveChest=null;return}
      b.opened=true;
      const item=chooseLoot();
      spawn(item,b.name,1,{x:b.x-14,y:b.y-66,chest:true},0);
      Object.assign(state.items.at(-1),{chestDelay:.68,fromChest:true});
      state.kakiTotal+=chestCoins;state.coinTotal+=chestCoins;state.score+=10*chestCoins;
      pending.splice(i,1);
      if(--b.job.left>0)pending.push(b.job);
      checkpoint();saveLiveProgress();renderStatus();
      Chat.chestThanks();
      FX.radial(b.x,b.y-52,22,{type:"confetti",speed:[115,260],life:[.65,1.1],r:[3,6],colors:FX.PASTEL,g:420,spin:8,vy:-170});
      try{playSfx("unlock",b.x);LiveCues.play("chest",0)}catch{}
    }
    if(b.t>3.15)state.liveChest=null;
  }
  function drawChest(){
    const b=state.liveChest;if(!b)return;
    const t=b.t,age=t-1.08,e=clamp(t/.72,0,1);
    const bounce=t<.72?0:16*Math.abs(Math.sin((t-.72)*13))*Math.max(0,1-(t-.72)*3);
    const x=b.x+68*(1-e),y=b.y-(b.y-state.cameraY+90)*(1-e*e)-bounce;
    const a=Gimmick.sprite(b.opened?"chestOpen":"chestClosed");
    ctx.save();
    ctx.globalAlpha*=clamp((3.15-t)/.45,0,1);
    ctx.translate(x,y);
    if(b.opened){
      const glow=ctx.createRadialGradient(0,-44,8,0,-44,100);
      glow.addColorStop(0,"#fffbddec");glow.addColorStop(.45,"#ffe27983");glow.addColorStop(1,"#ffbce300");
      ctx.fillStyle=glow;ctx.fillRect(-100,-144,200,200);
    }
    ctx.save();
    ctx.rotate((1-e)*-.48+(!b.opened&&t>.72?.075*Math.sin(46*t):0));
    const h=b.opened?98+10*Math.exp(-9*age):83,w=a?h*a.naturalWidth/a.naturalHeight:h;
    if(a)ctx.drawImage(a,-w/2,-h+5,w,h);
    else{ctx.font="52px system-ui";ctx.textAlign="center";ctx.fillText("🎁",0,-6)}
    ctx.restore();
    if(b.opened){
      const p=state.player;
      for(let n=0;n<chestCoins;n++){
        const u=(age-n*.026)/.94;
        if(u<=0||u>=1)continue;
        const fan=((n*13)%31-15)*9;
        const arc=Math.sin(Math.PI*u);
        const cx=fan*arc+(p.x+p.w/2-x)*u*u;
        const cy=-50-(93+(n%6)*16)*arc+(p.y+p.h*.5-y+50)*u*u;
        ctx.save();ctx.translate(cx,cy);ctx.scale(.35+.65*Math.abs(Math.cos(u*11+n)),1);
        drawLunaCoin(0,0,10+n%3);ctx.restore();
      }
    }
    ctx.font="900 17px system-ui";ctx.textAlign="center";ctx.lineJoin="round";ctx.lineWidth=5;
    const label=b.opened?"＋"+chestCoins+" ルナコイン":b.name;
    ctx.strokeStyle="#552868";ctx.fillStyle=b.opened?"#ffed8c":"#fff";
    const labelY=b.opened?-40:-h-6;
    ctx.strokeText(label,0,labelY,164);ctx.fillText(label,0,labelY,164);
    ctx.restore();
  }
  window.LiveChest={draw:drawChest,update:updateChest};
  // During a door wipe migrate only airborne deliveries. Already collected
  // or grounded objects stay behind, and a new attempt gets a clean room.
  window.liveDoorArrivals=old=>{
    const z=state.viewZoom??ZOOM,fromX=state.camera+canvas.width/z+16,fromY=state.cameraY+canvas.height*.33/z;
    for(const it of old.items)if(it.giftSender&&it.delivery?.t<1&&it.life>0){
      const {x,y}=landing();
      state.items.push({...it,x:fromX,y:fromY,delivery:{fromX,fromY,x:x-14,y:y-28,t:0}});
    }
    for(const c of old.coinItems)if(c.giftSender&&!c.taken&&c.throwAt!=null){
      const {x,y}=landing();state.coinItems.push({...c,fromX,fromY,x:fromX,y:fromY,landX:x,landY:y-18,throwAt:performance.now()});
    }
  };
  // Treat a recognised streak as a single show for effects; preserve the
  // exact quantity of coins and consumables. Large bursts use small batches.
  function queueGift(gift,e,wait){
    const owner=wait?null:round(),effect=gift.effect;
    const prev=pending.at(-1);
    if(prev&&!e.mate&&prev.uid===e.uid&&prev.owner===owner&&prev.name===e.name&&prev.effect===effect){
      prev.left+=e.count;delete prev.batch;return true;
    }
    const same=pending.filter(j=>j.effect===effect&&j.owner===owner);
    if(same.length>=burstLimit||pending.length>=maxPending){
      const shared=same.at(-1);
      if(shared){
        if(shared.name!==e.name||shared.uid!==e.uid){shared.name="みんな";shared.uid="";shared.avatar="";if(e.mate)shared.mate={name:"仲間たち"}}
        shared.left+=e.count;delete shared.batch;return true;
      }
      // One extra slot per previously absent effect/owner pair.
    }
    pending.push({unit:e.unitCoins,owner,effect,name:e.name,left:e.count,uid:e.uid,avatar:e.avatar,mate:e.mate});return true;
  }
  // A successful clear may race the delivery tick. Transfer only parcels
  // that have not landed or started. A manual retry still resets the round.
  window.liveStageCleared=()=>{
    if(state.liveHandedOff)return;
    state.liveHandedOff=true;LiveParty.resetPairs();
    for(const j of pending)if(j.owner===round())j.owner=null;
    const carry=(effect,name,count=1,unitCoins=0,sender={})=>queueGift({effect},{name,count,unitCoins,uid:sender.uid,avatar:sender.avatar},true);
    for(const it of state.items)if(it.giftSender&&it.delivery?.t<1&&it.life>0){
      carry(it.type==="liveShop"?"shop:"+it.shopId:it.type==="power"?it.weaponPower:it.type,it.giftSender);
    }
    for(const c of state.coinItems)if(c.giftSender&&!c.taken&&c.throwAt!=null)carry("coin",c.giftSender,c.liveValue??1);
    for(const j of state.liveActions?.queue??[])carry("assist:"+j.k,j.name,1,j.unit,j);
    const a=state.liveActions?.active;
    if(a?.k==="train"&&!a.dropped)carry("shop:magnet",a.name);
    if(pending.length){interrupted=true;checkpoint()}
  };
  let banner;
  window.liveCheerReady=()=>gauge>=3;
  window.spendLiveCheer=()=>{
    if(gauge<3)return false;
    gauge=0;meter.textContent="「応援」とコメントしてね　0/5";return true;
  };
  function accept(raw){
    const e={name:text(raw.name,18)||"視聴者",gift:text(raw.gift,48),count:countOf(raw.count),type:raw.type,
      uid:text(raw.uid,48),at:Number.isFinite(raw.at)?raw.at:Date.now(),avatar:text(raw.avatar,1024),unitCoins:Math.max(0,Math.min(1000000,Number(raw.unitCoins)||0))};
    if(e.type==="comment"){
      e.text=text(raw.text,300);if(!e.text)return;
      if(playing()||state.mode==="rescue")LiveParty.person(e);
      ViewerChat.enqueue(e);
      const now=performance.now();
      if(e.text!=="応援"||!ready()||now<cheerAfter||window.liveGiant())return;
      cheerAfter=now+650;LiveParty.cheer(e);
      if(++gauge===5){gauge=0;giantUntil=(state.playClock||0)+7;notify("みんなの応援で巨大化！")}
      meter.textContent="「応援」とコメントしてね　"+gauge+"/5";return;
    }
    if(e.type!=="gift")return;
    const gift=byId.get(Number(raw.giftId))??byName.get(normalize(e.gift));
    const wait=!ready(), ok=gift&&queueGift(gift,e,wait);
    if(ok){
      const duo=LiveParty.pair(gift.effect,e);
      if(duo)queueGift(duo,{...e,count:1,mate:duo.mate},wait);
    }
    if(wait&&ok){interrupted=true;wasReady=false}
    const reason=!ok?"ありがとう！ お礼のみ":wait?"受取済み · 操作開始後にお届け":"";
    if(reason){if(!banner)receiptBurst=0;receiptBurst++;banner=[e,gift,reason]}
    ViewerChat.enqueue({...e,text:(gift?.label||e.gift||"ギフト")+" ×"+e.count+" を贈りました"});
  }
  let lastEffect;
  function tick(){
    syncRound();
    if(!ready()){
      if(wasReady||pending.length)interrupted=true;
      wasReady=false;renderStatus();return
    }
    if(!wasReady){
      if(interrupted||pending.some(j=>!j.owner)){
        safeUntil=(state.playClock||0)+2.5;
        if(pending.length)notify("お届け開始！　"+pending.length+"件");
        clearReceipt();
      }
      wasReady=true;interrupted=false;
    }
    renderStatus();
    if(!pending.length)return;
    const clock=state.playClock||0;
    const canDeliver=j=>{
      if(hazard(j.effect)&&(clock<safeUntil||clock<(state.liveHazardAfter||0)))return false;
      if(special(j.effect))return LiveParty.can(j.effect.replace(/^party:/,""));
      if(j.effect==="assist:slow"&&!LiveParty.can(j.effect))return false;
      if(j.effect==="enemy"||j.effect==="ice")return state.enemies.filter(e=>e.liveMock&&e.alive).length<10;
      if(j.effect==="chest")return roomForItems&&!state.liveChest;
      if(assist(j.effect))return LiveAssists.hasRoom(j.effect.slice(7));
      if(j.effect==="coin"||j.effect==="fire"||hazard(j.effect))return true;
      return roomForItems;
    };
    const roomForItems=state.items.filter(i=>i.giftSender).length<28;
    let slot=pending.findIndex(j=>j.effect!==lastEffect&&canDeliver(j));
    if(slot<0)slot=pending.findIndex(canDeliver);
    if(slot<0)return;
    const job=pending[slot],k=job.effect;
    LiveParty.person(job);
    if(k==="chest"){beginChest(job);return}
    const repeatable=k==="coin"||k==="hp"||k==="manju"||k==="shop:bomb"||typeof k==="number"||k==="enemy"||k==="ice";
    let value=k==="coin"?Math.min(job.left,job.batch??=Math.ceil(job.left/20)):repeatable?1:job.left;
    if(special(k))LiveParty.start(k.replace(/^party:/,""),job);
    else if(k==="coin"){
      state.coinItems=state.coinItems.filter(c=>!c.giftSender||!c.taken);
      const active=state.coinItems.filter(c=>c.giftSender);
      if(active.length>=24){
        const c=active.find(c=>c.giftSender===job.name)||active.at(-1);
        if(c.giftSender!==job.name)c.giftSender="みんな";
        c.liveValue+=job.left;value=job.left;
        const at=landing();c.x=c.landX=at.x;c.y=c.landY=at.y-18;
      }else spawn(k,job.name,value,null,job.unit,job);
    }else spawn(k,job.name,value,null,job.unit,job);
    if(k==="hp")state.items.at(-1).giftUid=job.uid;
    if(hazard(k))state.liveHazardAfter=clock+1.2;
    lastEffect=k;job.left-=value;job.owner=round();pending.splice(slot,1);
    if(job.left>0)pending.push(job);
    renderStatus();checkpoint();
  }
  setInterval(tick,180);
  const delay=ms=>new Promise(r=>setTimeout(r,ms));
  async function json(url){
    const c=new AbortController(),timer=setTimeout(()=>c.abort(),8000);
    try{const r=await fetch(url,{cache:"no-store",signal:c.signal});if(!r.ok)throw Error();return await r.json()}
    finally{clearTimeout(timer)}
  }
  document.addEventListener("visibilitychange",()=>{epoch++;if(document.hidden){checkpoint();interrupted=true;wasReady=false}});
  window.liveFeedbackEndpoint=()=>endpoint?endpoint+"/feedback":"";
  async function poll(){
    let failures=0,restored=false;
    while(true){
      if(document.hidden){await delay(1200);continue}
      try{
        if(!endpoint){
          const runs=await json("https://api.github.com/repos/arsdavinci/pyon-p-adventure-live/deployments?environment="+environments.get(channel)+"&per_page=1");
          const d=runs[0],p=typeof d?.payload==="string"?JSON.parse(d.payload):d?.payload;
          if(!p||(p.room??"moonians0422")!==channel||Date.now()-Date.parse(d.created_at)>65*60000||!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(p.url))throw Error();
          endpoint=p.url;
        }
        const current=epoch;
        const f=await json(endpoint+"/feed?after="+(seq??0)+"&session="+encodeURIComponent(session));
        if(document.hidden||current!==epoch)continue;
        if((f.room??"moonians0422")!==channel){endpoint="";throw Error("Wrong room")}
        if(!Array.isArray(f.events)||typeof f.session!=="string"||!f.session||!Number.isSafeInteger(f.seq)||f.seq<0)throw Error("Malformed feed");
        if(session&&session!==f.session&&seq>0&&!f.reset){
          // Older relay may have filtered with the previous session’s high cursor.
          seq=0;continue;
        }
        syncRound();
        LiveParty.connected(f.status==="connected",f.session);
        const newSession=session!==f.session;
        if(seq===null||newSession){
          const first=!session;seq=0;session=f.session;
          if(first){
            let saved;try{saved=JSON.parse(sessionStorage.getItem(cursorKey))}catch{}
            if(saved?.session===session&&Date.now()-saved.time<120000&&Number.isSafeInteger(saved.seq)&&saved.seq>=0&&saved.seq<=f.seq){
              seq=saved.seq;
              if(Array.isArray(saved.jobs))for(const row of saved.jobs.slice(0,maxPending+catalog.length*2+28)){
                if(!Array.isArray(row))continue;
                const [name,left,unit,effect,uid,avatar,mate]=row;
                if(((/^duo:[0-4]$/.test(effect)&&mate&&typeof mate.name==="string")||effect==="shop:magnet"||catalog.some(g=>g[0]===effect))&&Number.isSafeInteger(left)&&left>0)pending.push({owner:null,effect,uid:text(uid,48),avatar:text(avatar,1024),mate,name:text(name,18)||"視聴者",left,unit:Number(unit)||0});
              }
            }else for(const e of f.events)if(e&&Number.isSafeInteger(e.seq)&&e.seq<=f.seq&&e.at<opened)seq=Math.max(seq,e.seq);
          }
        }
        if(f.seq<seq)throw Error("Outdated feed");
        const before=seq;
        for(const e of f.events.filter(e=>e&&Number.isSafeInteger(e.seq)&&e.seq>seq&&e.seq<=f.seq).sort((a,b)=>a.seq-b.seq)){
          if(e.seq<=seq)continue;
          try{accept(e)}catch{console.warn("Skipped invalid LIVE event",e.seq)}
          seq=e.seq;
        }
        seq=f.seq;
        if(!restored||newSession||seq!==before||failures){checkpoint();restored=true}
        if(banner){showReceipt(...banner);banner=null}
        connection=f.status==="connected"?"LIVE接続中 💬"+(f.counts?.comment??0)+" 🎁"+(f.counts?.gift??0):f.status==="error"?"LIVE受信エラー":"配信待ち @"+channel;
        renderStatus();
        failures=0;await delay(1100);
      }catch{
        LiveParty.connected(false,session);
        connection="LIVE未接続 @"+channel;renderStatus();
        if(++failures>=3){endpoint="";failures=0}
        await delay(endpoint?3500:10000);
      }
    }
  }
  poll();
})();

