import assert from 'node:assert/strict';
const base='http://127.0.0.1:19335', tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
try {
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let i=0;const call=(method,params={})=>new Promise((r,j)=>{const id=++i; ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===id)(m.error?j:r)(m.error||m.result)};ws.send(JSON.stringify({id,method,params}))});
const ev=async expression=>{const res=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(res.exceptionDetails)throw Error(res.exceptionDetails.exception?.description||res.exceptionDetails.text);return res.result.value};
await call('Page.enable');await call('Page.bringToFront');
await call('Page.addScriptToEvaluateOnNewDocument',{source:`for(const key of ['localStorage','sessionStorage']){const m=new Map();Object.defineProperty(window,key,{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}})}window.events=[];const f=fetch;window.fetch=(u,...a)=>String(u).includes('api.github.com')?Promise.resolve(Response.json([{created_at:new Date().toISOString(),payload:{url:'https://fixture.trycloudflare.com'}}])):String(u).includes('fixture.trycloudflare')?Promise.resolve(Response.json({session:'test',seq:events.length,status:'connected',events})):f(u,...a);const si=setInterval;window.setInterval=(fn,t,...a)=>t===180?(window.tick=fn,0):si(fn,t,...a);window.requestAnimationFrame=()=>1`});
await call('Page.navigate',{url:process.argv[2]});
for(let i=0;i<30;i++){await new Promise(r=>setTimeout(r,400));if(await ev("typeof startDirectCourse==='function' && typeof tick==='function'"))break}
await ev(`startDirectCourse(0);Tutorial.reset();soundEnabled=false;window.stepFX=()=>{for(let i=0;i<90;i++)FX.frame(1/40)};Story.playMovie=(id,done)=>done?.();window.totalDoors=0;window.inputFrames=0;`);
for(let idx=0;idx<22;idx++){
const msg=await ev(`(()=>{const check=(v,s)=>{if(!v)throw Error(s+" in "+currentCourse+"/"+(courses[currentCourse].areaNo||0)+" mode "+state.mode)};
if(${idx}){check(unlockedCourse===${idx},"unlock");beginCourse(${idx});Tutorial.reset()}
stepFX();const doorsAt=totalDoors;
if(!courses[currentCourse].bossStage){
 for(let area=0;area<10;area++){stepFX();Tutorial.reset();const p=state.player;
 keys.add("ArrowRight");keys.add("KeyX");for(let f=0;f<48&&state.mode==="playing";f++){if(f%48<18)keys.add("Space");else keys.delete("Space");update(1/60);inputFrames++}keys.clear();draw();check(state.mode==="playing","control");
 if(level.flag.x>=0){p.x=level.flag.x;p.y=level.flag.y+34;checkGoal();break}
 const d=level.doors.find(d=>d.to===(courses[currentCourse].areaNo??0)+1);check(d,"door");
 if(d.needsClear){for(const e of state.enemies)if(e.alive)damageEnemy(e,999,true);state.enemies.push({...flyerEnemy(180,120,130,210),liveMock:true})}
 if(d.locked){for(const k of state.keyItems){if(!k.taken){p.x=k.x;p.y=k.y;Gimmick.update(.016)}}check(state.keys>0,"key unavailable");}
 p.x=d.x+10;p.y=d.y+24;p.grounded=true;state.doorHold=false;keys.add("ArrowUp");updateDoors();updateDoors();keys.clear();stepFX();check(courses[currentCourse].areaNo===d.to,"door transition");totalDoors++}
}else{
 const e=state.enemies.find(e=>e.boss);state.player.x=e.x-250;check(maybeStartBossIntro(),"intro");
 const dialogue=()=>{for(let i=0;i<20&&["bossIntro","bossOutro"].includes(state.mode);i++){updateBossIntro(.4);advanceBossIntro()}};dialogue();check(state.mode==="playing","intro finished");
 for(let i=0;i<1800&&e.alive;i++){state.playClock=(state.playClock??0)+.05;updateBossScript(e,.05);if(i%5===0)damageEnemy(e,30);if(i%80===0)draw()}
 check(!e.alive&&state.mode==="bossDeath"&&e.script.stage===2,"boss fight");for(let i=0;i<110&&state.mode==="bossDeath";i++)updateBossDeath(.032);if(state.mode==="movie")Story.movieAbort();stepFX();dialogue();if(state.mode==="movie")Story.movieAbort();stepFX()
}
check(state.mode==="stageClear","clear");stepFX();Story.handleKey("Space");Story.handleKey("Space");stepFX();check(completedCourses.has(${idx}),"record");return {stage:${idx}+1,doors:totalDoors-doorsAt,mode:state.mode}
})()`);console.log(msg)
}
assert(await ev("TrialEnd.isOpen()&&completedCourses.size===22&&unlockedCourse===21"));console.log(await ev("({doors:totalDoors,inputFrames})"));ws.close()
}finally{await fetch(base+'/json/close/'+tab.id)}



