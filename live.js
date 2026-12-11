(()=>{
  const el=id=>document.getElementById(id);
  const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
  let round=uid(),stream,online=false,flower=null,nextGift=0,nextCheer=0,giant=0,gauge=0;
  const seen=new Set();
  const playing=()=>round&&state.mode==="playing"&&currentCourse===0;
  function receive(e){
    if((e.type!=="flower"&&!playing())||document.hidden||e.round!==round||seen.has(e.id))return;
    seen.add(e.id);
    const now=performance.now();
    if(e.type==="flower"&&el("gifts").checked&&now>=nextGift){
      el("thanks").textContent="花束が飛んできた！";
      flower={start:now,name:String(e.name||"お花").slice(0,12)};nextGift=now+6000;
    }
    if(e.type==="comment"&&e.text?.trim()==="応援"&&now>=nextCheer&&now>=giant){
      nextCheer=now+650;if(++gauge===5){giant=now+7000;gauge=0}
      el("meter").textContent="「応援」とコメントしてね　"+gauge+"/5";
    }
  }
  window.liveGiant=()=>playing()&&performance.now()<giant;
  const layer=document.createElement("canvas");
  layer.setAttribute("aria-hidden","true");
  layer.style.cssText="position:fixed;pointer-events:none;z-index:999;border-radius:8px;display:none";
  document.body.append(layer);
  const c=layer.getContext("2d");
  function animate(){
    requestAnimationFrame(animate);
    if(!flower||document.hidden){layer.style.display="none";return}
    const r=canvas.getBoundingClientRect();
    if(!r.width||!r.height)return;
    layer.style.display="block";layer.style.left=r.left+"px";layer.style.top=r.top+"px";
    layer.style.width=r.width+"px";layer.style.height=r.height+"px";
    if(layer.width!==canvas.width||layer.height!==canvas.height){layer.width=canvas.width;layer.height=canvas.height}
    c.clearRect(0,0,layer.width,layer.height);
    const z=state.viewZoom??ZOOM;
    const t=(performance.now()-flower.start)/1000;
    if(t>=3.6){flower=null;el("thanks").textContent="";return}
    const p=state.player,u=Math.min(1,t/1.2);
    const sx=canvas.width*.86,sy=canvas.height*.25;
    const tx=playing()?(p.x+p.w*.85-state.camera)*z:canvas.width*.48;
    const ty=playing()?(p.y+p.h*.5-(state.cameraY??0))*z:canvas.height*.60;
    const x=sx+(tx-sx)*u,y=sy+(ty-sy)*u-4*u*(1-u)*canvas.height*.22;
    c.save();c.font="bold 24px system-ui";c.textAlign="center";c.lineWidth=4;c.strokeStyle="#392441";c.fillStyle="#fff4cf";c.strokeText(flower.name,x,y-82,200);c.fillText(flower.name,x,y-82,200);c.restore();
    c.save();c.translate(x,y);const scale=Math.max(1.5,canvas.width*.085/30);c.scale(scale,scale);c.rotate(-2*(1-u)+.14*Math.sin(t*5));
    if(u===1){
      el("thanks").textContent=flower.name+"さん、お花ありがとだじょ！";
      const age=t-1.2;
      if(age<1){c.globalAlpha=1-age;c.fillStyle="#ffe3e5";
        for(let i=0;i<10;i++){const a=i*2.4;c.beginPath();c.ellipse(Math.cos(a)*age*65,Math.sin(a)*age*50+age*age*22,4,2,a+age,0,Math.PI*2);c.fill()}}
    }
    c.globalAlpha=Math.min(1,t*6,(3.6-t)*2);c.strokeStyle="#277449";c.lineWidth=3;
    for(let j=-1;j<=1;j++){
      const dx=j*9,dy=-17+Math.abs(j)*5;c.beginPath();c.moveTo(0,7);c.lineTo(dx,dy);c.stroke();
      c.fillStyle=j?"#ffdf91":"#ff82a8";
      for(let i=0;i<5;i++){const a=i*Math.PI*2/5;c.beginPath();c.arc(dx+4*Math.cos(a),dy+4*Math.sin(a),4,0,Math.PI*2);c.fill()}
      c.fillStyle="#bd7726";c.beginPath();c.arc(dx,dy,2.5,0,Math.PI*2);c.fill();
    }
    c.restore();
  };
  requestAnimationFrame(animate);
  el("launch").onclick=()=>{
    if(FX.transitioning())return;
    unlockAudio();resetStageAreas(0);startDirectCourse(0);
    round=uid();nextPreset=0;el("priceStatus").textContent="金額は仮設定。すべて無料です";seen.clear();flower=null;nextGift=nextCheer=giant=gauge=0;
    el("launch").textContent="1-1を再挑戦";el("thanks").textContent="";el("meter").textContent="「応援」とコメントしてね　0/5";
    stream?.close();online=false;
    if(false){
      const s=new EventSource("/events/"+round);stream=s;
      s.onopen=()=>{if(s===stream)online=true};s.onerror=()=>{if(s===stream)online=false};
      s.onmessage=m=>{try{receive(JSON.parse(m.data))}catch{}};
    }
  };
  // Local rehearsal controls never consume coins or subscribe to paid events.
  let nextPreset=0;
  const presets=[
    {price:100,level:1},{price:500,level:4},{price:1000,level:8},
    {price:100,count:1},{price:300,count:3},{price:500,count:5}
  ];
  const sender=()=>el("giftSender").value.trim()||"月うさぎ";
  for(const event of ["keydown","keyup"])el("giftSender").addEventListener(event,e=>e.stopPropagation());
  function tryPreset(preset){
    if(!playing()){el("priceStatus").textContent="先に「1-1を遊ぶ」を押してください";return}
    const now=performance.now();
    if(preset.level&&now<nextPreset){el("priceStatus").textContent="次の疑似ギフトまであと"+Math.ceil((nextPreset-now)/1000)+"秒";return}
    const p=state.player;
    if(preset.level){
      const zoom=state.viewZoom??ZOOM, width=canvas.width/zoom;
      const left=state.camera+26,right=state.camera+width-26;
      const center=p.x+p.w/2;
      const direction=center-left<width*.65?1:-1;
      let landing=null;
      for(const sign of [direction,-direction]){
        for(const distance of [165,130,100,195,75,225]){
          const x=center+sign*distance;
          if(x<left||x>right)continue;
          const floor=surfaceBelow(courses[currentCourse],x,p.y-24);
          if(floor!==null && floor<=Math.min(worldBottom(),state.cameraY+canvas.height/zoom+8)){
            landing={x:x-14,y:floor-28};break;
          }
        }
        if(landing)break;
      }
      if(!landing){el("priceStatus").textContent="着地できる地面の近くで試してください";return}
      const fromX=state.camera+width+22,fromY=state.cameraY+canvas.height*.35/zoom;
      state.items.push({giftSender:sender(),type:"power",weaponPower:preset.level,x:fromX,y:fromY,w:28,h:28,
        vx:0,vy:0,life:9999,delivery:{fromX,fromY,...landing,t:0}});
      el("priceStatus").textContent="月の武器 Lv."+preset.level+" を投げた！ 地面で拾おう";
    }else{
      const waiting=state.waitingLiveEnemies??=[];
      const count=preset.count;
      const active=state.enemies.filter(e=>e.liveMock&&e.alive);
      const excess=Math.max(0,active.length+waiting.length+count-10);
      const oldest=new Set(active.slice(0,excess));
      state.enemies=state.enemies.filter(e=>!oldest.has(e));
      waiting.splice(0,Math.max(0,excess-oldest.size));
      const width=canvas.width/(state.viewZoom??ZOOM);
      const side=p.x-state.camera<width/2?1:-1;
      for(let i=0;i<count;i++){
        const x=clamp(p.x+side*(width*.23+i*34),state.camera+16,state.camera+width-48);
        const y=Math.max(state.cameraY+24,p.y-100-(i%2)*35);
        const foe=flyerEnemy(x,y,x-72,x+72);
        foe.id=Math.max(0,...state.enemies.map(e=>e.id??0),...waiting.map(e=>e.id))+1;
        foe.gunCooldown=1;foe.enemyKind=0;foe.liveMock=true;foe.giftSender=sender();
        if(Tutorial.active())waiting.push(foe);
        else state.enemies.push(foe);
      }
      el("priceStatus").textContent=waiting.length?"右で待機中："+waiting.length+"体（自由操作で出発）":"敵が"+count+"体やってきた！";
    }
    if(preset.level)nextPreset=now+1500;
  }
  for(const preset of presets){
    const b=document.createElement("button");
    b.type="button";b.textContent=(preset.level?"武器 Lv."+preset.level:"敵 ＋"+preset.count+"体")+"　"+preset.price+"円";
    b.onclick=()=>tryPreset(preset);el("priceButtons").append(b);
  }
  async function send(type){
    const e={round,id:uid(),type,text:"応援",name:sender()};
    receive(e);
    if(online){try{const r=await fetch("/mock/"+round,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(e)});if(r.ok)return}catch{}}
  }
  el("flower").onclick=()=>send("flower");el("cheer").onclick=()=>send("comment");
  el("gifts").onchange=()=>{flower=null;el("thanks").textContent=""};
  setInterval(()=>{const wait=Math.ceil((nextGift-performance.now())/1000);
    el("flower").disabled=!el("gifts").checked||wait>0;
    el("flower").textContent=!el("gifts").checked?"花 OFF":wait>0?"あと"+wait+"秒":"花を投げる";el("cheer").disabled=!playing()},160);
})();


