// Simulate Heart Me with per-tab test storage. No account or real LIVE events.
const base='http://127.0.0.1:19335', tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
try {
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let i=0;const call=(method,params={})=>new Promise((r,j)=>{const id=++i; ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===id)(m.error?j:r)(m.error||m.result)};ws.send(JSON.stringify({id,method,params}))});
const ev=async expression=>{const res=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(res.exceptionDetails)throw Error(res.exceptionDetails.exception?.description||res.exceptionDetails.text);return res.result.value};
await call('Page.enable');await call('Network.setCacheDisabled',{cacheDisabled:true});await call('Page.bringToFront');
await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
await call('Emulation.setTouchEmulationEnabled',{enabled:true});
await call('Page.addScriptToEvaluateOnNewDocument',{source:`
 const backing=window.sessionStorage;
 Object.defineProperty(window,'localStorage',{value:{getItem:k=>backing.getItem('qa:'+k),setItem:(k,v)=>{if(window.noStorage)throw Error('Quota');backing.setItem('qa:'+k,v)},removeItem:k=>backing.removeItem('qa:'+k)}});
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

async function shot(id) {
  if(!process.argv[3])return;
  await wait(120);
  const r=await call('Page.captureScreenshot',{format:'png'});
  (await import('node:fs')).writeFileSync(process.argv[3]+'/'+id+'.png',Buffer.from(r.data,'base64'));
}
await wait(950);
console.log(await run(`
 soundEnabled=false;play(9);state.kakiTotal=86;
 window.saved=()=>JSON.parse(localStorage.getItem('pyonpLiveSaveV1'));
 window.getStar=(n)=>{
   tick();const i=state.items.find(i=>i.type==='hp'&&i.delivery);ensure(i,'missing star');
   state.hp=1;updateItems(1.26);state.player.x=i.x;state.player.y=i.y;updateItems(.01);updateHud();
   ensure(state.lives===n&&state.hp===MAX_HP,'pickup '+n);ensure(saved().keep.lives===n,'immediate save');
   ensure(lifeCount.textContent===(n>5?'★×'+n:'★'.repeat(n)),'label '+n);
 };
 send(7934,4);await pump();getStar(4);getStar(5);for(let f=0;f<80;f++)FX.frame(.025);draw();return lifeCount.textContent`));
await shot('lives-five');
await run(`openInventory();updateHud();draw()`);await shot('lives-inventory');
console.log(await run(`
 closeInventory();getStar(6);getStar(7);
 refillLife();eatBudouManju(state.player);ensure(state.lives===7,'ordinary healing');
 openInventory();openSaveMenu();saveToSlot(0);for(let f=0;f<80;f++)FX.frame(.025);draw();ensure(readSaveSlots()[0].data.keep.lives===7,'manual');return lifeCount.textContent`));
await shot('lives-slot');
console.log(await run(`
 closeSaveMenu();closeInventory();startDeathFall(true);ensure(saved().keep.lives===6,'spent');startMoonRespawn();
 state.kakiTotal=87;pauseGame();for(let f=0;f<80;f++)FX.frame(.025);updateHud();draw();
 ensure(state.livePauseSaved&&saved().keep.kakiTotal===87&&saved().keep.lives===6,'pause');
 ensure(lifeCount.textContent==='★×6'&&getComputedStyle(lifeCount).webkitTextStrokeWidth==='0px','compact');return [state.mode,state.lives,state.livePauseSaved]`));
await shot('lives-pause');
await call('Page.reload',{ignoreCache:true});await wait(400);
for(let i=0;i<100;i++){if(await ev("typeof tick==='function'&&!!window.advancePoll"))break;await wait(150)}
console.log(await run(`
 soundEnabled=false;window.flush=()=>{for(let i=0;i<75;i++)FX.frame(.032)};flush();startGame(false);flush();ensure(mapSelectedCourse===9&&state.lives===6&&state.kakiTotal===87,'continue');
 beginCourse(9);flush();ensure(state.lives===6,'stage entry');startDeathFall(true);startMoonRespawn();updateHud();ensure(lifeCount.textContent==='★★★★★','return to five');
 state.mode='playing';openInventory();openSaveMenu();loadFromSlot(0);flush();
 ensure(state.lives===7&&state.kakiTotal===86&&mapSelectedCourse===9,'slot load');
 play(1);noStorage=true;pauseGame();draw();ensure(!state.livePauseSaved,'false save');noStorage=false;saveLiveProgress();ensure(state.livePauseSaved,'retry');
 ensure(!errors.length,'page errors '+errors);return 'automatic continue, stage entry, reserve use, manual load, failure and retry passed'`));
for(const [width,height] of [[390,844],[667,375],[844,390]]) {
  await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true,screenOrientation:{type:width>height?'landscapePrimary':'portraitPrimary',angle:width>height?90:0}});
  await wait(250);
  console.log(await run(`
    for(const n of [5,6,10,1234]){
      state.lives=n;state.kakiTotal=12345;updateHud();draw();
      const box=id=>document.querySelector(id).getBoundingClientRect(),s=box('#lifeCount'),c=box('#kakiCount'),t=box('#timeLabel');
      ensure(s.width&&s.left>=c.right&&s.right<=t.left,'life overlap '+n);
      ensure(n===5?lifeCount.textContent==='★★★★★':lifeCount.textContent==='★×'+n,'counter');
    }return [innerWidth,innerHeight,'layout passed']`));
}
ws.close();
}finally{await fetch(base+'/json/close/'+tab.id)}
