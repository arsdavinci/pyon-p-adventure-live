// Temporary, stage-local actions requested by viewers.
const LiveAssists=(()=>{
  const art={};
  for(const k of ["train","fish","punch","zap","storm","slow","freeze"]){art[k]=new Image();art[k].src="assets/live-assists/"+k+".webp"}
  const ramp=(t,a,b)=>{const n=Math.max(0,Math.min(1,(t-a)/(b-a)));return n*n*(3-2*n)};
  const center=e=>e.x+e.w/2, feet=e=>e.y+e.h;
  const view=()=>{const z=state.viewZoom??ZOOM;return {l:state.camera,r:state.camera+canvas.width/z,t:state.cameraY,b:state.cameraY+canvas.height/z}};
  function targets(boss=false){const v=view();return state.enemies.filter(e=>e.alive&&(!e.boss||(boss&&state.bossIntroPlayed&&state.mode==="playing"))&&!e.tutorialHidden&&!e.liveHold&&e.x<v.r&&e.x+e.w>v.l&&e.y<v.b&&feet(e)>v.t)}
  const floats=(x,y,s)=>FX.floater(x,y,s,{color:"#fff3bc",stroke:"#543565",size:15,life:1.5});
  const hasRoom=k=>(state.liveActions?.queue??[]).filter(j=>j.k===k).length<4;
  function request(k,name,drop,unit,sender){const a=state.liveActions??={queue:[],active:null,gap:0};
    a.queue.push({k,name,drop,unit,uid:sender?.uid,avatar:sender?.avatar});a.scanDelay=0;
    if(LiveTeam.eligible(k)===false)LiveTeam.hint("連携を受付　次の対応する技で発動します","Team gift ready for the next matching move");}
  function update(dt){
    const a=state.liveActions;if(!a||Tutorial.active())return;
    const p=state.player,v=view();
    a.prankRest=Math.max(0,(a.prankRest||0)-dt);
    if(!a.active){
      if((a.gap-=dt)>0||!a.queue.length)return;
      const opening=state.teamPlay?.opening;
      if(a.scanDelay>0&&(a.scanDelay-=dt)>0&&a.lastOpening===opening)return;
      a.lastOpening=opening;
      const normal=targets(),withBoss=targets(true);
      const slot=a.queue.findIndex(j=>{
        if(["slow","storm"].includes(j.k)&&a.prankRest)return false;
        const chance=LiveTeam.eligible(j.k);if(chance!==null)return chance;
        if(j.k==="zap")return withBoss.length>0;
        return !["punch","fish"].includes(j.k)||normal.length>0;
      });if(slot<0){a.scanDelay=.12;return}
      const j=a.queue[slot],e=(j.k==="zap"?withBoss:normal).sort((a,b)=>Math.abs(center(a)-center(p))-Math.abs(center(b)-center(p)))[0];
      a.queue.splice(slot,1);const x=e?center(e):clamp(center(p)+95,v.l+28,v.r-28), y=e?e.y:p.y;
      Object.assign(j,{t:0,x,y,e,startY:y,lastX:v.l-90,touched:new Set()});
      if(["slow","storm"].includes(j.k)){j.x=center(p);j.y=feet(p)}
      j.end=({zap:1.05,storm:1.65,punch:1.15,fish:3.15,freeze:4,slow:2.4,train:1.5})[j.k];
      if(e&&["punch","fish","freeze"].includes(j.k))e.liveHold=j;
      if(j.k==="slow"){LiveParty.start("slow",LiveParty.byName(j.name,j.uid)??j);j.end=3.8}
      LiveTeam.start(j);
      if(!j.team&&j.k==="fish")LiveTeam.hint("釣り上げた敵の星を撃って！","Shoot the star on the lifted enemy!");
      if(!j.team&&j.k==="train")LiveTeam.hint("ジャンプで列車の屋根に乗れます","Jump onto the train roof!");
      a.active=j;window.liveAssistStarted?.();try{LiveCues.play("assist:"+j.k,j.unit)}catch{ /* Safari audio may be interrupted. */ }
    }
    const j=a.active,e=j.e;j.t+=dt;LiveTeam.attach(j,dt);const u=Math.min(1,j.t/j.end);
    if(j.k==="train"){
      const x=j.from+(j.to-j.from)*u;j.dx=x-j.lastX;
      for(const n of targets(true))if(!j.touched.has(n)&&center(n)>=Math.min(j.lastX,x)-32&&center(n)<=Math.max(j.lastX,x)+32&&Math.abs(feet(n)-j.y)<95){j.touched.add(n);if(!n.boss)n.x=clamp(n.x+j.dir*30,v.l,v.r-n.w);damageEnemy(n,n.boss?Math.ceil(n.maxHp*.025):2)}
      j.x=j.lastX=x;
      if(!j.dropped&&u>=.75){j.dropped=true;j.drop({x:j.x-j.dir*82,y:j.y-25})}
    }else if(j.k==="zap"||j.k==="storm"){
      if(j.k==="zap"&&e?.alive&&!j.struck){j.x=center(e);j.y=feet(e)}
      if(!j.struck&&j.t>=(j.k==="zap"?.65:j.team?2.55:1.2)){j.struck=true;
        if(j.k==="storm"&&j.team)LiveTeam.ice(j);
        if(j.k!=="zap"||!j.team)for(const n of targets(true))if(Math.abs(center(n)-j.x)<n.w/2+22&&Math.abs(feet(n)-j.y)<115)damageEnemy(n,n.boss?Math.ceil(n.maxHp*.012):1);
        if(j.k==="storm"&&Math.abs(center(p)-j.x)<p.w/2+18&&Math.abs(feet(p)-j.y)<90)damagePlayer(false);
      }
    }else if(e?.alive&&e.liveHold===j){
      if(j.k==="punch"){e.y=j.startY-64*Math.sin(Math.PI*u);j.y=e.y}
      if(j.k==="fish"){const lift=ramp(u,.22,.49)*(1-ramp(u,.66,.78));e.y=j.startY-lift*Math.min(88,Math.max(18,j.startY-v.t-66));e.x=j.x-e.w/2+3*Math.sin(45*j.t)*lift;j.y=e.y;
        if(u>=.79){delete e.liveHold;e.x=j.x-e.w/2;e.stun=.4}}

      e.vx=e.vy=0;
    }
    if(j.t>=j.end){
      if(e?.liveHold===j){delete e.liveHold;e.y=j.startY;e.stun=Math.max(e.stun||0,.35)}

      if(["slow","storm"].includes(j.k))a.prankRest=5;
      a.active=null;a.gap=.45;
    }
  }
  function carry(p){const j=state.liveActions?.active;return j?.k==="train"&&j.rider&&p.vy>=0?j.dx||0:0}
  function support(p,old){const j=state.liveActions?.active;
    if(j?.k==="train"){j.rider=false;if(p.vy>=0&&old<=j.deckY+4&&feet(p)>=j.deckY&&Math.abs(center(p)-j.x)<90){p.y=j.deckY-p.h;p.vy=0;p.grounded=true;j.rider=true}return}
    if(j?.k!=="freeze"||p.vy<0)return;
    if(old<=j.y+2&&feet(p)>=j.y&&p.x<j.x+30&&p.x+p.w>j.x-30){p.y=j.y-p.h;p.vy=0;p.grounded=true}}
  function combo(e){const j=e.liveHold;if(j?.k==="punch"&&!j.combo){j.combo=true;floats(e.x,e.y-18,j.name+" × ぴょんぴー　ナイスコンビ！")}}
  function draw(){const j=state.liveActions?.active;if(!j)return;
    const p=state.player,k=j.k,v=view(),x=k==="slow"?center(p):j.x,y=k==="slow"?feet(p):j.y;
    ctx.save();ctx.lineCap="round";ctx.lineJoin="round";const line=(pts,c,w)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()};
    let ix=x,iy=y-30,size=35,angle=0;
    const u=Math.min(1,j.t/j.end),wave=Math.sin(Math.PI*u);
    if(k==="train"){
      for(const dy of [12,16])line([[v.l,y+dy],[v.r,y+dy]],dy===12?"#9a7acb":"#b6fffc",2);
      for(let i=Math.floor(v.l/26)*26;i<v.r;i+=26)line([[i,y+12],[i+5,y+17]],"#ffd48e",3);
      for(let i=0;i<4;i++)line([[x-128-i*9,y-1-i*6],[x-85,y-1-i*6]],i%2?"#ffd7fb":"#bafcff",2);
      size=236;iy=y-22;
    }
    if(k==="zap"||k==="storm"){
      size=62;iy=Math.max(v.t+32,y-125);const c=k==="storm"?"#ff699f":"#66dcff";
      ctx.beginPath();ctx.ellipse(x,y,19+4*Math.sin(j.t*12),5,0,0,Math.PI*2);ctx.strokeStyle=c;ctx.lineWidth=3;ctx.stroke();
      if(j.struck){const h=y-iy;const pts=[[x,iy+12],[x-10,iy+h*.44],[x+7,iy+h*.4],[x-8,iy+h*.72],[x+4,iy+h*.66],[x,y]];line(pts,c,9);line(pts,"#fff8da",3);
        line([[x-8,iy+h*.72],[x-22,iy+h*.76],[x-31,iy+h*.91]],c,2)}
    }
    if(k==="fish"){
      size=110;
      const tipX=clamp(x,v.l+112,v.r-25),hover=Math.max(v.t+50,j.startY-116);
      ix=tipX-size*.48-(1-ramp(u,0,.16))*(tipX-v.l+100)+ramp(u,.78,1)*(v.r-tipX+170);
      iy=hover+3*Math.sin(j.t*5);const tx=ix+size*.48,ty=iy-size*.188;
      const reach=ramp(u,.13,.23)*(1-ramp(u,.77,.88)), hx=tx+(x-tx)*reach,hy=ty+(y+4-ty)*reach;
      if(reach>.01){ctx.beginPath();ctx.moveTo(tx,ty);ctx.quadraticCurveTo((tx+hx)/2+3,(ty+hy)/2,hx,hy);ctx.strokeStyle="#645477";ctx.lineWidth=2;ctx.stroke();ctx.lineWidth=1;ctx.strokeStyle="#fff4be";ctx.stroke();
        ctx.beginPath();ctx.arc(hx-3,hy,3,0,Math.PI);ctx.stroke()}
      if(u>.32&&u<.71){ctx.font="bold 17px system-ui";ctx.fillStyle="#91558d";ctx.fillText("♪",x+20,y-5+4*Math.sin(j.t*12));ctx.fillText("♫",x-30,y+5)}
    }
    if(k==="punch"){size=61+12*wave;ix=x-28;iy=y+16+(1-wave)*24;angle=-.42+.48*wave;
      for(let i=0;i<3;i++)line([[ix-23+i*7,iy+32],[ix-13+i*7,iy+14]],i===1?"#fff8cf":"#f3a5dd",2)}
    if(k==="freeze"){size=66;iy=y+10;ctx.globalAlpha=Math.min(1,Math.max(.1,(j.end-j.t)*2))}
    if(k==="slow"){size=40;ix=x-28;iy=y-14+2*Math.sin(j.t*8)}
    const img=art[k];const h=img.naturalWidth?size*img.naturalHeight/img.naturalWidth:size;
    if(img.complete&&img.naturalWidth){ctx.save();ctx.translate(ix,iy);ctx.rotate(angle);if(k==="train"&&j.dir<0)ctx.scale(-1,1);ctx.drawImage(img,-size/2,-h/2,size,h);ctx.restore()}
    ctx.font="bold 12px system-ui";ctx.textAlign="center";ctx.strokeStyle="#463353";ctx.lineWidth=3;ctx.fillStyle="white";
    const label=j.name, tx=clamp(ix,v.l+50,v.r-50),ty=clamp(iy-h/2-3,v.t+13,v.b-7);ctx.strokeText(label,tx,ty);ctx.fillText(label,tx,ty);ctx.restore();
  }
  return {hasRoom,request,update,draw,carry,support,combo,slowed:()=>window.LiveParty?.active("slow")};
})();
