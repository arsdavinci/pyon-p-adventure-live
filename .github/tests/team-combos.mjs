// Browser integration checks. Real gift routing and beam collisions; controlled encounter positions.
import assert from 'node:assert/strict';
const base='http://127.0.0.1:19335',tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
try{
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let serial=0;const call=(method,params={})=>new Promise((r,j)=>{const id=++serial;ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===id)(m.error?j:r)(m.error||m.result)};ws.send(JSON.stringify({id,method,params}))});
const ev=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value};
await call('Page.enable');await call('Page.bringToFront');await call('Page.addScriptToEvaluateOnNewDocument',{source:`const store=new Map;for(const k of ['localStorage','sessionStorage'])Object.defineProperty(window,k,{value:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}});const fetch0=fetch;window.events=[];window.fetch=(u,...a)=>String(u).includes('api.github.com')?Promise.resolve(Response.json([{created_at:new Date().toISOString(),payload:{url:'https://fixture.trycloudflare.com'}}])):String(u).includes('fixture.trycloudflare')?Promise.resolve(Response.json({session:'qa',seq:events.length,events,status:'connected'})):fetch0(u,...a);const si=setInterval;window.setInterval=(fn,t,...a)=>t===180?(window.deliver=fn,0):si(fn,t,...a);window.requestAnimationFrame=()=>1`});
await call('Page.navigate',{url:process.argv[2]});for(let i=0;i<120;i++){await new Promise(r=>setTimeout(r,250));if(await ev("typeof deliver==='function'&&typeof LiveTeam==='object'"))break}
await ev(`soundEnabled=false;window.testBoss=(id)=>{startDirectCourse(id);Tutorial.reset();for(let f=0;f<90;f++)FX.frame(.025);deliver();const b=state.enemies.find(e=>e.boss);state.player.x=b.x-245;maybeStartBossIntro();let steps=0;while(state.mode==='bossIntro'&&steps++<8){updateBossIntro(.5);draw();advanceBossIntro()}window.b=b;window.p=state.player;updateCamera(0,true);return steps};
 window.gift=(id)=>events.push({at:Date.now(),type:'gift',seq:events.length+1,giftId:id,name:'そら',count:1});
 window.run=(n)=>{for(let i=0;i<n;i++){LiveTeam.update(.02);LiveAssists.update(.02)}};window.shot=(x,y)=>{shootBeam('player',x,y,1,0);updateBeams(.002)};window.check=(v,s)=>{if(!v)throw Error(s)}`);
if(process.argv.includes('--controls')){
for(const [course,k,act,id] of [[4,'punch','bounce',6007],[9,'train','wave',5978],[14,'storm','icicle',59313],[21,'fish','ring',973132],[21,'zap','stream',59511]]){
await ev(`testBoss(${course});gift(${id})`);await new Promise(r=>setTimeout(r,1550));
const out=await ev(`(()=>{deliver();b.script.action='${act}';bossStartAction(b);const original=b.hp;let ride=false,log=[],tick=0;const dt=.016;
for(;tick<680&&state.mode==='playing';tick++){
 const o=state.teamPlay?.opening,j=state.liveActions?.active,px=p.x+p.w/2,py=p.y+p.h/2,dist=o?o.x-px:0;
 keys.clear();keys.add('ShiftLeft');
 if(j?.k==='punch'){if(Math.abs(dist)>11)keys.add(dist>0?'ArrowRight':'ArrowLeft');if(Math.abs(dist)<45&&tick%45<28)keys.add('Space')}
 else if(j?.k==='train'){ride||=!!j.rider;if(!j.rider&&j.dir*(px-j.x)<200&&j.dir*(px-j.x)>15)keys.add('Space');
 if(j.rider){if(dist*p.facing<0)keys.add(dist>0?'ArrowRight':'ArrowLeft');if(tick%6<3)keys.add('KeyX');}}
 else if(j?.k==='storm'){const d=j.t<1.55?dist:(px>o.x?160:-160);if(Math.abs(d)>9)keys.add(d>0?'ArrowRight':'ArrowLeft')}
 else if(o?.claimed&&o.ttl>0&&['fish','zap'].includes(o.k)){
 const dy=o.y-(p.y+p.h*.45);if(Math.abs(dy)>8)keys.add(dy>0?'ArrowDown':'ArrowUp');
 if(Math.abs(dist)>210||dist*p.facing<0)keys.add(dist>0?'ArrowRight':'ArrowLeft');if(Math.abs(dy)<20&&tick%6<3)keys.add('KeyX');}
 const d=FX.frame(dt);Story.update(dt);Chat.update(dt);if(d>0)update(d);if(tick%30===0){draw();log.push([tick,Math.round(px),Math.round(py),Math.round(o?.x||0),Math.round(o?.y||0),Math.round(j?.x||0),Math.round(j?.deckY||0),!!j?.rider])}
 if(state.teamPlay.hint?.text?.includes('ナイス連携'))break;
}keys.clear();return {tick,ok:!!state.teamPlay.hint?.text?.includes('ナイス連携'),ride,mode:state.mode,delta:original-b.hp,log:log.slice(0,12)}})()`);assert(out.ok,k+' failed using controls '+JSON.stringify(out));assert(await ev('LiveParty.byName("そら").scores[2]>0'),k+' award');console.log(k,'triggered by movement and shooting controls',out.tick,'frames')
}
}else{
const arr=[[4,'punch','bounce',6007],[9,'train','wave',5978],[14,'storm','icicle',59313],[21,'fish','ring',973132],[21,'zap','stream',59511]];
for(const [course,k,action,id] of arr){
 const steps=await ev(`testBoss(${course})`);assert.equal(steps,k==='zap'?2:k==='fish'?4:3);
 await ev(`gift(${id})`);await new Promise(r=>setTimeout(r,1450));
 await ev(`deliver();run(3);check(!state.liveActions.active&&state.liveActions.queue.length===1,'early gift held');b.script.action='${action}';bossStartAction(b);run(2);window.o=state.teamPlay.opening;window.j=state.liveActions.active;check(j?.team===o&&o.claimed,'gift claimed');window.hp0=b.hp;draw();`);
 let x={
 punch:`check(b.hp===hp0,'no free hit');p.x=o.x-p.w/2;p.y=o.y+3;p.grounded=false;p.vy=50;run(1);check(!state.teamPlay.objects.length,'falling head does not count');p.vy=-190;run(32);check(b.hp<hp0,'head return')`,
 train:`run(47);p.x=j.x-p.w/2;p.y=j.deckY-p.h+2;p.vy=125;LiveAssists.support(p,j.deckY-2);check(j.rider&&LiveAssists.carry(p)!==0,'ride');j.rider=false;const before=b.hp;shot(o.x,o.y);check(o.ttl>0,'shot from ground');j.rider=true;shot(o.x,o.y);check(o.ttl===0&&b.hp<before,'vent');run(150);check(state.items.filter(i=>i.shopId==='magnet').length===1,'one magnet')`,
 storm:`p.x=o.x-p.w/2;run(78);const locked=j.x;p.x+=150;run(78);check(Math.abs(j.x-locked)<1&&b.hp<hp0,'lure and shatter');`,
 fish:`run(45);shot(o.x,o.y);check(b.teamOpen>3&&o.ttl===0,'opened shell');const old=b.hp;damageEnemy(b,3);check(old-b.hp===6,'exposed damage');run(220);check(b.teamOpen<=0,'closed shell')`,
 zap:`run(35);check(b.hp===hp0,'bubble awaits player');shot(o.x,o.y);run(30);check(b.hp<hp0&&o.ttl===0,'reflected shot')`
 }[k];await ev(x);console.log(k,'boss combo, instructions and timing passed');
}
await ev(`startDirectCourse(1);Tutorial.reset();for(let f=0;f<90;f++)FX.frame(.025);deliver();state.camera=state.cameraY=0;state.player.x=70;state.player.y=110;const e1=flyerEnemy(130,145,90,180),e2=flyerEnemy(238,78,200,280);e1.id=100;e2.id=101;e1.hp=e2.hp=5;state.enemies=[e1,e2];window.e1=e1;window.e2=e2;gift(973132)`);
await new Promise(r=>setTimeout(r,1450));await ev(`deliver();run(74);check(e1.liveHold?.k==='fish','hooked');shot(e1.x+5,e1.y+8);check(state.teamPlay.objects[0]?.kind==='star','star launched by beam');run(61);check(!e1.alive&&e2.hp<5,'knock-on damage');startDirectCourse(1);check(!state.teamPlay&&!state.liveActions,'clean restart')`);console.log('regular rod hit, collateral, reset passed')}ws.close()
}finally{await fetch(base+'/json/close/'+tab.id)}

