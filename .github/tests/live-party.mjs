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
const snap=async id=>{
 if(!process.argv[3])return;
 await wait(200);await ev('draw()');
 const s=await call('Page.captureScreenshot',{format:'png'});
 (await import('node:fs')).writeFileSync(process.argv[3]+'/party-'+id+'.png',Buffer.from(s.data,'base64'));
};
console.log(await run(`
 soundEnabled=false;Voice.play=()=>{};play();updateHud();draw();
 const img=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
 Object.defineProperty(HTMLImageElement.prototype,'src',{...img,set(v){img.set.call(this,v.replace('https://avatar.invalid/','assets/live-guide/'))}});
 window.give=(id,name,icon)=>{send(id,1,name);Object.assign(stream.events.at(-1),{uid:name,avatar:'https://avatar.invalid/'+icon+'-icon.webp'})};
 window.step=n=>{while(n--){LiveParty.update(.02);updateEnemies(.02);FX.frame(.02)}updateHud();draw()};
 state.enemies=[];state.hp=1;
 const p=state.player;p.x=403;p.y=365;p.invincible=0;state.camera=0;state.cameraY=0;
 state.coinItems=[coin(p.x+50,p.y,'kaki')];const cash=state.kakiTotal;
 give(15232,'ルイス','cat');give(1462842,'月み','bunny');give(14488,'そら','turtle');give(5780,'ひまり','bee');give(1428886,'クロ','invader');
 await pump();advance(10);step(78);
 const s=state.liveParty;ensure(s?.pals.length===4&&s.bot?.alive,'arrival '+s?.pals.length);
 ensure(s.bot.hp<s.bot.maxHp,'cat attack');ensure(state.hp===2,'bunny');ensure(state.kakiTotal===cash+1,'bee');
 damagePlayer(false);ensure(state.hp===2&&p.invincible>0,'turtle');
 p.invincible=0;draw();return [s.bot.hp,s.pals.map(a=>a.k),s.people.size]
`));await snap('boss');
console.log(await run(`
 const s=state.liveParty;step(44);
 give(5655,'ひまり','bee');give(18157,'そら','turtle');await pump();advance(9);step(58);
 ensure(s.combo?.i===2,'sakura');return 'rose combo';
`));await snap('combo');
console.log(await run(`
 const s=state.liveParty;damageEnemy(s.bot,100);ensure(!s.bot.alive,'boss');
 step(115);give(59314,'クロ','invader');await pump();advance(14);step(10);ensure(s.prank?.t<0,'warning');
 pressTouchControl('Space');releaseTouchControl('Space');ensure(!s.prank&&s.returned,'reflect');step(65);
 state.hp=1;state.player.invincible=0;damagePlayer(false);ensure(state.mode==='rescue','rescue '+state.mode);
 give(7934,'なつ','heart');await pump();advance(10);ensure(!state.items.some(i=>i.giftSender==='なつ'),'held');
 for(let i=0;i<35;i++)update(.02);draw();return 'rescue';
`));await snap('rescue');
console.log(await run(`
 for(let i=0;i<5;i++){pressTouchControl('Space');releaseTouchControl('Space')}
 ensure(state.mode==='playing'&&state.hp===2,'free rescue');advance(2);
 const it=state.items.find(i=>i.giftSender==='なつ');ensure(it,'held release');await new Promise(r=>setTimeout(r,200));updateItems(1.4);state.player.x=it.x;state.player.y=it.y;updateItems(.01);
 ensure(state.hp===MAX_HP&&LiveParty.byName('なつ').scores[1]>0,'heart credit');
 step(1505);ensure(!state.liveParty.pals.length,'expiry');Story.beginStageClear();for(let i=0;i<28;i++)FX.frame(.022);Story.handleKey('Space');Story.handleKey('Space');draw();
 ensure(state.liveResult.page===0,'award');return state.liveResult.winners.map(w=>[w.title,w.m.name]);
`));await snap('awards');
console.log(await run(`
 Story.handleKey('Space');draw();
 const a=JSON.parse(localStorage.getItem('pyonAdventurePhotoV1:'+room));ensure(a.people.length===6&&a.people.some(m=>m.avatar.startsWith('data:image')),'photo');
 ensure(state.liveResult.page===1,'photo page');return a.people.map(m=>m.name)
`));await snap('photo');
console.log(await run(`
 state.mode='title';updateHud();draw();const btn=document.querySelector('#liveAlbumBtn');btn.click();ensure(LiveParty.albumOpen(),'photo reopen');document.querySelector('#liveAlbum').close();
 play();ensure(!state.liveParty?.pals.length,'reset');
 for(const [i,[a,b]] of [[5978,59511],[15849,54566],[5655,18157],[6007,59313],[15564,973132]].entries()){
   play();state.enemies=[flyerEnemy(300,270,200,400)];state.enemies[0].hp=24;
   send(a,1,'月');send(b,1,'星');await pump();advance(18);
   const c=state.liveParty.combo;ensure(c?.i===i,'duo '+i);step(21);ensure(c.x||c.done,'effect '+i);step(145);ensure(!state.liveParty.combo,'combo end');
 }
 play();send(5655,1,'同名');stream.events.at(-1).uid='a';send(18157,1,'同名');stream.events.at(-1).uid='b';await pump();advance(10);ensure(state.liveParty.combo?.i===2,'different viewers same nickname');
 play();send(5655,1,'月');send(18157,1,'月');await pump();advance(10);ensure(!state.liveParty.combo,'same viewer');
 play();send(5655,1,'月');stream.events.at(-1).at-=9001;send(18157,1,'星');await pump();advance(10);ensure(!state.liveParty.combo,'expired');return '5 pairs, same sender, time limit, album and reset OK'
`));
console.log(await run(`
 for(const [id,k] of [[59314,'banana'],[14382,'ink'],[15192,'ufo'],[7842,'skate'],[12316,'balloon'],[19448,'slow']]){
  play();send(id);await pump();advance(20);LiveAssists.update(.01);
  ensure(state.liveParty?.prank?.k===k,k);step(75);ensure(LiveParty.active(k),'trigger '+k);updatePlayer(.02);draw();step(185);ensure(!LiveParty.active(k),'end '+k);
 }
 window.danger=()=>{play();state.hp=1;state.player.invincible=0;damagePlayer(false);ensure(state.mode==='rescue','down')};
 danger();Story.data.manjuStock=1;pressTouchControl('KeyY');releaseTouchControl('KeyY');ensure(state.hp===MAX_HP&&!Shop.manjuCount(),'snack');
 danger();for(let i=0;i<255;i++)update(.02);ensure(state.mode==='dying','timer '+state.mode);
 play();for(let i=0;i<3;i++){stream.events.push({seq:++stream.seq,at:Date.now(),type:'comment',text:'応援',name:'ほし'});await pump();await new Promise(r=>setTimeout(r,670))}
 ensure(liveCheerReady(),'cheer ready');state.hp=1;state.player.invincible=0;damagePlayer(false);for(let i=0;i<252;i++)update(.02);
 ensure(state.hp===2&&!liveCheerReady(),'cheer revive');
 return '6 pranks, snack, timeout, cheers';
`));
console.log(await run(`
 for(const idx of [0,5,12,18,21]){
   play(idx);state.enemies=[];state.bossIntroPlayed=true;state.hp=MAX_HP;state.player.invincible=0;
   give(1428886,'クロ','invader');await pump();advance(22);
   const s=state.liveParty;ensure(s.bot?.alive,'invader '+idx);
   for(let frame=0;frame<240;frame++){
     LiveParty.update(.02);updateEnemies(.02);if(frame%24===0)draw();
   }
   ensure(s.bot.aim==null&&s.bot.cd<2.2&&state.hp<MAX_HP,'actual invasion '+idx+' / '+s.bot.cd+' '+state.hp);
   ensure(LiveParty.byName('クロ').scores[3]>0,'mischief credit');
   for(let frame=0;frame<2000&&s.bot.alive;frame++){state.player.invincible=.4;LiveParty.update(.02);updateEnemies(.02)}
   ensure(!s.bot.alive,'retreat');
 }
 play();state.enemies=[];LiveParty.connected(false,'fixture');
 for(let i=0;i<1000;i++)LiveParty.update(1);
 ensure(!state.liveParty.festival,'offline');LiveParty.connected(true,'fixture');
 const seen=[];let t=0;
 for(let i=0;i<5;i++){
   while(!state.liveParty.festival&&t++<905)LiveParty.update(1);
   const f=state.liveParty.festival;ensure(f&&t>=600&&t<=901,'schedule '+t);seen.push(f.i);draw();
   if(f.i===2||f.i===4){ensure(state.enemies.some(e=>e.alive&&(e.gold||e.festivalUfo)),'spawn');updateEnemies(.01)}
   t=0;while(state.liveParty.festival){LiveParty.update(1);t++}state.enemies=[];
 }
 play(0);give(15232,'ねこ','cat');give(1428886,'そら','invader');await pump();advance(20);
 const first=state.liveParty,door=level.doors.find(d=>d.to===1);
 enterArea(door.to,door.spawnX);for(let i=0;i<90;i++)FX.frame(.025);tick();
 ensure(first===state.liveParty&&first.pals.length===1&&state.enemies.includes(first.bot),'room carry');step(2);
 ensure(new Set(seen).size===5,'event rotation');ensure(!errors.length,'errors '+errors);return seen
`));ws.close();
}finally{await fetch(base+'/json/close/'+tab.id)}
