(()=>{
  const el=id=>document.getElementById(id);
  const guide=document.getElementById("giftGuide");
  const examples=Array.from(guide.querySelectorAll("li"),row=>
    row.querySelector("b").textContent+" → "+row.lastChild.textContent.replace(/^↳ /,""));
  let example=0;
  setInterval(()=>{
    if(document.hidden||guide.open)return;
    example=(example+1)%examples.length;
    document.getElementById("giftExample").textContent=examples[example];
  },6000);
  const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
  let round=uid(),flower=null,nextGift=0,nextCheer=0,giant=0,gauge=0;
  const seen=new Set();
  const playing=()=>round&&state.mode==="playing"&&currentCourse===0;
  function receive(e){
    if((e.type!=="flower"&&!playing())||document.hidden||e.round!==round||seen.has(e.id))return;
    seen.add(e.id);
    const now=performance.now();
    if(e.type==="flower"&&now>=nextGift){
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
    round=uid();seen.clear();flower=null;nextGift=nextCheer=giant=gauge=0;
    el("launch").textContent="1-1を再挑戦";el("thanks").textContent="";el("meter").textContent="「応援」とコメントしてね　0/5";
  };
})();
