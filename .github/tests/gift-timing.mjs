import assert from 'node:assert/strict';
const base='http://127.0.0.1:19335', tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
try {
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let i=0;const call=(method,params={})=>new Promise((r,j)=>{const id=++i; ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===id)(m.error?j:r)(m.error||m.result)};ws.send(JSON.stringify({id,method,params}))});
const ev=async expression=>{const res=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(res.exceptionDetails)throw Error(res.exceptionDetails.exception?.description||res.exceptionDetails.text);return res.result.value};
await call('Page.enable');await call('Page.bringToFront');
await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
await call('Emulation.setTouchEmulationEnabled',{enabled:true});
await call('Page.addScriptToEvaluateOnNewDocument',{source:`
 const backing=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>backing.get(k)??null,setItem:(k,v)=>backing.set(k,String(v)),removeItem:k=>backing.delete(k)}});
 const room=new URLSearchParams(location.search).get('live')||'moonians0422';
 const net=fetch,si=setInterval,st=setTimeout;
 window.stream=performance.getEntriesByType('navigation')[0]?.type==='reload'?{room,status:'connected',session:'restarted',seq:6,events:[]}:{room,status:'connected',session:'timing',seq:0,events:[]};
 window.fetch=(u,...args)=>{
  if(String(u).includes('api.github.com'))return Promise.resolve(Response.json([{created_at:new Date().toISOString(),payload:{room,url:'https://fixture.trycloudflare.com'}}]));
  if(!String(u).includes('fixture.trycloudflare'))return net(u,...args);
  if(window.offline)return Promise.reject(Error('offline fixture'));
  const after=Number(new URL(u).searchParams.get('after'));return Promise.resolve(Response.json({...stream,events:stream.events.filter(e=>!e||e.seq>after)}));
 };
 window.requestAnimationFrame=()=>1;
 window.setInterval=(fn,t,...a)=>t===180?(window.tick=fn,0):si(fn,t,...a);
 window.setTimeout=(fn,t,...a)=>[1100,3500,10000].includes(t)?(window.advancePoll=fn,0):st(fn,t,...a);
 window.pump=async()=>{const next=window.advancePoll;if(!next)throw Error('no pending poll');window.advancePoll=null;next();for(let i=0;i<80&&!window.advancePoll;i++)await new Promise(r=>st(r,10));if(!window.advancePoll)throw Error('feed timed out')};
 window.send=(giftId,count=1,name='もも')=>stream.events.push({at:Date.now(),seq:++stream.seq,type:'gift',name,giftId,count});
 window.play=(n=1)=>{startDirectCourse(n);Tutorial.reset();for(let i=0;i<90;i++)FX.frame(.025);tick()};
 window.advance=(n=1)=>{while(n--){state.playClock=(state.playClock||0)+.18;tick()}};
 window.ensure=(v,s)=>{if(!v)throw Error(s)};
 window.errors=[];addEventListener('error',e=>{if(e.message)errors.push(e.message)});
`});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const load=async()=>{await call('Page.navigate',{url:process.argv[2]});for(let i=0;i<150;i++){await wait(150);if(await ev("typeof tick==='function'&&!!window.advancePoll"))return}throw Error("load")};
await load();
const run=async code=>await ev('(async()=>{'+code+'})()');
console.log(await run(`
 soundEnabled=false;play();updateHud();draw();Story.playMovie('bossdown0',()=>{});send(15564);send(5655,3);send(11960);await pump();advance(5);
 for(let t=0;t<200&&!document.querySelector('.game-wrap video');t++)await new Promise(r=>setTimeout(r,50));
 ensure(state.mode==='movie'&&!!document.querySelector('.game-wrap video'),'movie mounted');
 ensure(state.items.length===0&&!state.enemies.some(e=>e.liveMock)&&!state.coinItems.some(c=>c.giftSender),'movie changed game');
 const toast=document.querySelector('#giftReceipt'),r=toast.getBoundingClientRect(),v=document.querySelector('.game-wrap video');
 ensure(toast.textContent.includes('お届け')&&r.width&&getComputedStyle(toast).pointerEvents==='none'&&+getComputedStyle(toast).zIndex>+getComputedStyle(v).zIndex,'receipt coverage');
 return ['movie receipt',toast.textContent,r.width]`));
await wait(650);
if(process.argv[3]){const snap=await call('Page.captureScreenshot',{format:'png'});(await import('node:fs')).writeFileSync(process.argv[3],Buffer.from(snap.data,'base64'))}
console.log(await run(`
 const v=document.querySelector('.game-wrap video'),time=v.currentTime;v.dispatchEvent(new Event('ended'));advance(6);
 ensure(state.items.some(i=>i.type==='manju')&&state.coinItems.filter(c=>c.giftSender).length===3,'arrival');
 ensure(!state.enemies.some(e=>e.liveMock),'unsafe attack');advance(11);ensure(state.enemies.filter(e=>e.liveMock).length===1,'late enemy');
 for(const m of ['title','paused','inventory','shop','worldMap','cutscene','bossIntro','bossDeath','bossOutro','dying','respawning','stageClear','ended','credits']){
   play();state.mode=m;send(7934);await pump();advance(3);ensure(!state.items.some(i=>i.type==='hp'),'early '+m);
   play();advance(3);ensure(state.items.filter(i=>i.type==='hp').length===1,'lost or doubled '+m);
 }
 return ['14 modes, movie end, grace passed',time]`));
console.log(await run(`
 play(0);const normal=Tutorial.active;Tutorial.active=()=>true;send(7168);await pump();advance(3);ensure(!state.items.length,'tutorial');Tutorial.active=normal;advance(1);ensure(state.items.length===1,'release');
 send(5655);await pump();advance(1);enterArea(1,90);send(11960);await pump();advance(2);
 for(let i=0;i<90;i++)FX.frame(.025);advance(2);ensure(state.items.filter(i=>i.weaponPower===3).length===1&&state.coinItems.some(c=>c.giftSender)&&state.items.some(i=>i.type==='manju'),'door carry');
 send(7934);await pump();state.mode='stageClear';nextCourse();play(1);advance(9);
 ensure(state.items.length===3&&state.coinItems.filter(c=>c.giftSender).length===1,'goal race');
 play();offline=true;send(11960);await pump();advance();ensure(!state.items.length,'offline');offline=false;await pump();advance();ensure(state.items.length===1,'retry');
 stream.session='restarted';stream.seq=0;stream.events=[];send(7934);await pump();await pump();advance(4);ensure(state.items.length===2,'relay restart');
 stream.events.push(null,{seq:++stream.seq,type:'comment',text:123});send(11960);stream.events.push(stream.events.at(-1));await pump();advance(5);ensure(state.items.length===3,'bad/duplicate packet');
 send(973132);await pump();advance();ensure(state.liveActions.queue.length===1,'queued assist');
 state.mode='paused';send(5655,6);await pump();advance(2);return 'tutorial, airborne room transfer, reconnect, session restart, malformed payload and duplicates passed'`));
await call('Page.reload',{ignoreCache:true});await wait(400);
for(let i=0;i<100;i++){if(await ev("typeof tick==='function'&&!!window.advancePoll"))break;await wait(150)}
console.log(await run(`
 // Rejoin the same stream with the same cursor, as the relay would after a refresh.
 play();advance(10);ensure(state.liveActions?.queue.length===1&&state.liveActions.queue[0].k==="fish","assist restored");ensure(state.coinItems.filter(c=>c.giftSender).length===6,"refresh pending");return [state.coinItems.filter(c=>c.giftSender).length,sessionStorage.length]`));
console.log(await run(`
 play();for(let i=0;i<500;i++)send(5655,2,'viewer'+i);send(11046);await pump();advance(2);ensure(state.items.some(i=>i.weaponPower===12),'starved gift');advance(298);
 const live=state.coinItems.filter(c=>c.giftSender);ensure(live.length<=24&&live.reduce((n,c)=>n+c.liveValue,0)===1000,'coin accounting');
 const before=state.kakiTotal,points=state.score;state.coinItems=live;
 let thanks=0;const fx=FX.floater;FX.floater=(x,y,msg)=>{if(msg.includes('ありがとう'))thanks++};
 for(const c of live){delete c.throwAt;c.x=state.player.x+5;c.y=state.player.y+5}collectCoins();collectCoins();FX.floater=fx;
 ensure(state.kakiTotal-before===1000&&state.score-points===10000&&thanks===1,'pickup or thanks');
 ensure(!errors.length,'browser errors '+errors);return ['500 streaks',live.length,'sprites',state.items.length,'item']`));ws.close();
}finally{await fetch(base+'/json/close/'+tab.id)}
