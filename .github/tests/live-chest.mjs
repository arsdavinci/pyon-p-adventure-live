// Synthetic LIVE feed with real game UI and fixed probability quantiles.
const base='http://127.0.0.1:19335', tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
try {
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let i=0;const call=(method,params={})=>new Promise((r,j)=>{const id=++i; ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===id)(m.error?j:r)(m.error||m.result)};ws.send(JSON.stringify({id,method,params}))});
const ev=async expression=>{const res=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(res.exceptionDetails)throw Error(res.exceptionDetails.exception?.description||res.exceptionDetails.text);return res.result.value};
await call('Page.enable');await call('Network.setCacheDisabled',{cacheDisabled:true});await call('Page.bringToFront');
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

async function shot(id){
 if(!process.argv[3])return;
 await wait(140);const snap=await call('Page.captureScreenshot',{format:'png'});
 (await import('node:fs')).writeFileSync(process.argv[3]+'/chest-'+id+'.png',Buffer.from(snap.data,'base64'));
}
await wait(1000);
console.log(await run(`
 soundEnabled=false;window.speakLine=Voice.play;Voice.play=()=>{};play(1);updateHud();draw();
 window.sendBox=(gift='宝箱',name='そらうさぎ',count=1)=>stream.events.push({seq:++stream.seq,type:'gift',at:Date.now(),gift,name,count});
 window.frameChest=n=>{while(n--){LiveChest.update(.02);updateItems(.02);FX.frame(.02);Chat.update(.02)}updateHud();draw()};
 window.text=()=>[document.querySelector('#commSpeaker').innerText,document.querySelector('#commText').textContent];
 ensure(Gimmick.sprite('chestOpen')&&Gimmick.sprite('chestClosed'),'missing art');
 window.before=state.kakiTotal;state.mode='movie';sendBox();stream.events.push(stream.events.at(-1));await pump();advance(2);
 ensure(!state.liveChest&&document.querySelector('#giftReceipt').textContent.includes('宝箱'),'movie');
 state.mode='playing';advance();for(let i=0;i<10;i++){Chat.update(.05);Chat.next()}frameChest(46);
 ensure(state.liveChest&&!state.liveChest.opened,'arrival');ensure(getComputedStyle(document.querySelector('#connection')).visibility==='hidden','overlapping status');return 'paused delivery and receipt passed'`));
await shot('arrival');
console.log(await run(`
 pauseGame();LiveChest.update(2);ensure(!state.liveChest.opened,'pause');resumeGame();
 const savedRandom=Math.random;Math.random=()=>.86;frameChest(9);Math.random=savedRandom;
 frameChest(36);ensure(state.liveChest.opened&&state.kakiTotal===before+30&&state.items.length===1,'open');
 ensure(state.items[0].shopId==='magnet','reward');return text()`));
await shot('open');
console.log(await run(`
 for(let i=0;i<120&&!text()[1].includes('増えますよー');i++)Chat.update(.05);
 ensure(text()[0]==='ヤナビス'&&text()[1]==='宝箱ありがとうございます！これで視聴者が増えますよー','first '+text());
 Chat.next();frameChest(34);ensure(text()[1]==='より緊張するわぁ'&&text()[0]==='ぴょんぴー','reply '+text());return text()`));
await shot('reply');
console.log(await run(`
 frameChest(70);advance(5);ensure(!state.liveChest&&state.kakiTotal===before+30,'duplicate');
 const it=state.items[0];ensure(it.grounded,'landing');state.player.x=it.x;state.player.y=it.y;updateItems(.01);ensure(Shop.owns('magnet'),'pickup');
 Story.data.shop={};play(0);sendBox('Treasure Box');await pump();advance();LiveChest.update(.36);enterArea(1,90);for(let i=0;i<100;i++)FX.frame(.025);advance(3);LiveChest.update(1.2);
 ensure(state.kakiTotal===30&&state.items.length===1,'door');
 play(20);sendBox('Treasure Chest','viewer',100);await pump();
 const rand=Math.random,counts={};
 for(let i=0;i<100;i++){
   tick();Math.random=()=>(i+.5)/100;LiveChest.update(1.1);Math.random=rand;
   ensure(state.items.length===1,'burst '+i);let item=state.items.pop();const key=item.shopId||item.type;counts[key]=(counts[key]||0)+1;
   LiveChest.update(2.2);
 }
 ensure(state.kakiTotal===3000&&counts.manju===60&&counts.cushion===22&&counts.magnet===11&&counts.double===5&&counts.boots===2,'weights '+JSON.stringify(counts));
 Story.data.shop={cushion:true,magnet:true,double:true,boots:true};sendBox();await pump();tick();LiveChest.update(1.1);ensure(state.items[0].type==='manju','owned');
 ensure(!errors.length,errors.join(','));return counts`));
console.log(await run(`
 Voice.play=speakLine;const lines=[];window.speechSynthesis.speak=u=>{lines.push([u.text,u.pitch]);u.onend()};
 soundEnabled=true;Settings.setMaster(90);
 await Voice.play("chat","宝箱ありがとうございます！これで視聴者が増えますよー","yana");
 await Voice.play("chat","より緊張するわぁ","pyon");
 ensure(lines.length===2&&!Voice.busy(),'speech '+JSON.stringify(lines));return lines`));
ws.close();
}finally{await fetch(base+'/json/close/'+tab.id)}
