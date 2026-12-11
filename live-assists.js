// Temporary, stage-local actions requested by viewers.
const LiveAssists=(()=>{
  const art={},icons={zap:"blue-bolt",storm:"red-bolt",punch:"boxing",fish:"rod",freeze:"frost",slow:"snail",train:"train"};
  for(const [k,v] of Object.entries(icons)){art[k]=new Image();art[k].src="assets/live-guide/"+v+"-icon.webp"}
  const center=e=>e.x+e.w/2, feet=e=>e.y+e.h;
  const view=()=>{const z=state.viewZoom??ZOOM;return {l:state.camera,r:state.camera+canvas.width/z,t:state.cameraY,b:state.cameraY+canvas.height/z}};
  function targets(){const v=view();return state.enemies.filter(e=>e.alive&&!e.boss&&!e.tutorialHidden&&!e.liveHold&&e.x<v.r&&e.x+e.w>v.l&&e.y<v.b&&feet(e)>v.t)}
  const floats=(x,y,s)=>FX.floater(x,y,s,{color:"#fff3bc",stroke:"#543565",size:15,life:1.5});
  function request(k,name,drop){const a=state.liveActions??={queue:[],active:null,gap:0};
    if(a.queue.length<20)a.queue.push({k,name,drop,wait:0});}
  function update(dt){
    const a=state.liveActions;if(!a||Tutorial.active())return;
    const p=state.player,v=view();
    a.prankRest=Math.max(0,(a.prankRest||0)-dt);
    if(!a.active){
      if((a.gap-=dt)>0||!a.queue.length)return;
      const slot=a.queue.findIndex(j=>!["slow","storm"].includes(j.k)||!a.prankRest);if(slot<0)return;
      const j=a.queue[slot],e=targets().sort((a,b)=>Math.abs(center(a)-center(p))-Math.abs(center(b)-center(p)))[0];
      if(!e&&["zap","punch","fish"].includes(j.k)&&(j.wait+=dt)<3)return;
      a.queue.splice(slot,1);const x=e?center(e):clamp(center(p)+95,v.l+28,v.r-28), y=e?e.y:p.y;
      Object.assign(j,{t:0,x,y,e,startY:y,lastX:v.l-90,touched:new Set()});
      if(["slow","storm"].includes(j.k)){j.x=center(p);j.y=feet(p)}
      j.end=({zap:1.05,storm:1.65,punch:1.15,fish:2.25,freeze:4,slow:2.4,train:1.5})[j.k];
      if(e&&["punch","fish","freeze"].includes(j.k))e.liveHold=j;
      a.active=j;
    }
    const j=a.active,e=j.e;j.t+=dt;const u=Math.min(1,j.t/j.end);
    if(j.k==="train"){
      const x=v.l-75+(v.r-v.l+150)*u;j.y=feet(p)-18;
      for(const n of targets())if(!j.touched.has(n)&&center(n)>=Math.min(j.lastX,x)-32&&center(n)<=Math.max(j.lastX,x)+32&&Math.abs(feet(n)-j.y)<95){j.touched.add(n);n.x=clamp(n.x+30,v.l,v.r-n.w);damageEnemy(n,2)}
      j.x=j.lastX=x;
    }else if(j.k==="zap"||j.k==="storm"){
      if(j.k==="zap"&&e?.alive&&!j.struck){j.x=center(e);j.y=feet(e)}
      if(!j.struck&&j.t>=(j.k==="zap"?.65:1.2)){j.struck=true;
        for(const n of targets())if(Math.abs(center(n)-j.x)<n.w/2+22&&Math.abs(feet(n)-j.y)<115)damageEnemy(n,1);
        if(j.k==="storm"&&Math.abs(center(p)-j.x)<p.w/2+18&&Math.abs(feet(p)-j.y)<90)damagePlayer(false);
      }
    }else if(e?.alive&&e.liveHold===j){
      if(j.k==="punch"||j.k==="fish"){e.y=j.startY-Math.sin(Math.PI*u)*(j.k==="fish"?90:64);j.y=e.y}
      e.vx=e.vy=0;
    }
    if(j.t>=j.end){
      if(e?.liveHold===j){delete e.liveHold;e.y=j.startY;e.stun=Math.max(e.stun||0,.35)}
      if(j.k==="train")j.drop();
      if(["slow","storm"].includes(j.k))a.prankRest=5;
      a.active=null;a.gap=.45;
    }
  }
  function support(p,old){const j=state.liveActions?.active;if(j?.k!=="freeze"||p.vy<0)return;
    if(old<=j.y+2&&feet(p)>=j.y&&p.x<j.x+30&&p.x+p.w>j.x-30){p.y=j.y-p.h;p.vy=0;p.grounded=true}}
  function combo(e){const j=e.liveHold;if(j?.k==="punch"&&!j.combo){j.combo=true;floats(e.x,e.y-18,j.name+" × ぴょんぴー　ナイスコンビ！")}}
  function draw(){const j=state.liveActions?.active;if(!j)return;
    const p=state.player,k=j.k,v=view(),x=k==="slow"?center(p):j.x,y=k==="slow"?feet(p):j.y;
    ctx.save();ctx.lineCap="round";ctx.lineJoin="round";const line=(pts,c,w)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()};
    let ix=x,iy=y-30,size=35;
    if(k==="train"){line([[v.l,y+14],[v.r,y+14]],"#cca2e6",3);for(let i=Math.floor(v.l/26)*26;i<v.r;i+=26)line([[i,y+10],[i+4,y+18]],"#ffc989",3);size=80;iy=y-16}
    if(k==="zap"||k==="storm"){iy=Math.max(v.t+20,y-108);const c=k==="storm"?"#ff6989":"#70dfff";
      ctx.fillStyle=c;ctx.globalAlpha=.35;ctx.fillRect(x-17,iy,34,y-iy);ctx.globalAlpha=1;
      line([[x-21,y],[x+21,y]],c,3);
      if(j.struck){const pts=[[x,iy],[x-11,iy+32],[x+8,iy+26],[x-5,y]];line(pts,c,8);line(pts,"#fff",3)}
    }
    if(k==="fish"){iy=Math.max(v.t+18,y-57);ix=x+20;line([[ix+10,iy-7],[x,y+5]],"#f8e9bb",2)}
    if(k==="punch"){ix=x-20;iy=y+5;size=44}
    if(k==="freeze"){ctx.globalAlpha=Math.min(1,(j.end-j.t)*2+.2);ctx.fillStyle="#9ce9ffe8";ctx.fillRect(x-30,y,60,10);line([[x-29,y],[x+29,y]],"#f8ffff",3);iy=y-15;size=25}
    if(k==="slow"){iy=y-14;ix=x-21}
    const img=art[k];if(img.complete&&img.naturalWidth)ctx.drawImage(img,ix-size/2,iy-size/2,size,size);
    ctx.font="bold 12px system-ui";ctx.textAlign="center";ctx.strokeStyle="#463353";ctx.lineWidth=3;ctx.fillStyle="white";
    const label=j.name, tx=clamp(ix,v.l+50,v.r-50),ty=clamp(iy-size/2-3,v.t+13,v.b-7);ctx.strokeText(label,tx,ty);ctx.fillText(label,tx,ty);ctx.restore();
  }
  return {request,update,draw,support,combo,slowed:()=>state.liveActions?.active?.k==="slow"};
})();
