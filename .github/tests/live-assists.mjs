import assert from 'node:assert/strict';
const base='http://127.0.0.1:19335', tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
try {
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let i=0;const call=(method,params={})=>new Promise((r,j)=>{const id=++i; ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===id)(m.error?j:r)(m.error||m.result)};ws.send(JSON.stringify({id,method,params}))});
const ev=async expression=>{const res=await call('Runtime.evaluate',{expression,returnByValue:true});if(res.exceptionDetails)throw Error(res.exceptionDetails.exception?.description||res.exceptionDetails.text);return res.result.value};
await call('Page.enable');await call('Page.bringToFront');
await call('Page.addScriptToEvaluateOnNewDocument',{source:`for(const key of ['localStorage','sessionStorage']){const m=new Map();Object.defineProperty(window,key,{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}})}window.events=[];const f=fetch;window.fetch=(u,...a)=>String(u).includes('api.github.com')?Promise.resolve(Response.json([{created_at:new Date().toISOString(),payload:{url:'https://fixture.trycloudflare.com',room:new URLSearchParams(location.search).get('live')||'moonians0422'}}])):String(u).includes('fixture.trycloudflare')?Promise.resolve(Response.json({session:'test',room:new URLSearchParams(location.search).get('live')||'moonians0422',seq:events.length,status:'connected',events})):f(u,...a);const si=setInterval;window.setInterval=(fn,t,...a)=>t===180?(window.tick=fn,0):si(fn,t,...a);window.requestAnimationFrame=()=>1`});
await call('Page.navigate',{url:process.argv[2]});
for(let i=0;i<30;i++){await new Promise(r=>setTimeout(r,400));if(await ev("typeof startDirectCourse==='function' && typeof tick==='function'"))break}
const rows=await ev(`(()=>{window.settle=()=>{Tutorial.reset();for(let f=0;f<90;f++)FX.frame(.025)};startDirectCourse(0);settle();window.shows=0;FX.firework=()=>shows++;return Array.from(document.querySelectorAll('.guideTrack ul:first-child li'),x=>[x.querySelector('.giftIcon').alt,x.lastElementChild.textContent])})()`);
const ids=[5655,15564,11960,7934,15849,232592,7168,11046,18157,9608,7481,1444208],names=['Rose','Suprised Fish','Choco Strawberries','Heart Me','Snow Rabbit','Tempo Flute','Money Gun','Galaxy','Exclusive Spark','White Wolf','Lights On','FEST World'],expected=['coin','enemy','manju','hp','ice',2,3,12,'fire',8,17,26];const ja=['バラ','びっくりした魚','いちごチョコ','ハートミー','雪うさぎ','テンポフルート','マネーガン','銀河','幕開けの花火','ホワイトウルフ','ライトオン','FESTバース','フィンガーハート','コーギー','列車','メリークリスマス','熱狂スタジアム'];
ids.push(5487,6267,5978,6099,105817);names.push('Finger Heart','Corgi','Train','Happy Holidays','Stadium');expected.push('bomb','cushion','magnet','double','boots');
ids.push(59511,6007,973132,54566,59313,19448);names.push('Blue Lightning','Boxing Gloves','Crystal Rod','Snow Bloom','Red Lightning','Slow motion');ja.push('青い稲妻','ボクシンググローブ','クリスタルロッド','スノーブルーム','赤い稲妻','スローモーション');expected[14]='train';expected.push('zap','punch','fish','freeze','storm','slow');
await ev("Promise.all([...document.querySelectorAll('.guideTrack ul:first-child img')].map(i=>i.decode()))");
assert.deepEqual(rows.map(row=>row[0]).sort(),[...ja,"宝箱",...await ev("LiveParty.gifts.map(g=>g[2])")].sort());
for(const mode of ['id','english','japanese']){
for(let k=0;k<ids.length;k++){let gift=mode==='english'?names[k]:mode==='japanese'?ja[k]:'',giftId=mode==='id'?ids[k]:0;await ev(`events.push({type:'gift',giftId:${giftId},gift:${JSON.stringify(gift)},seq:events.length+1,uid:'single-sender',name:'case${k}',at:Date.now(),count:1})`)}
await new Promise(r=>setTimeout(r,1450));
for(let k=0;k<ids.length;k++){const out=await ev(`(()=>{state.liveActions=null;state.enemies=[];state.waitingLiveEnemies=[];state.coinItems=[];state.items=[];shows=0;state.playClock=(state.playClock||0)+3;tick();const e=[...state.enemies,...state.waitingLiveEnemies][0],it=state.items[0];return state.liveActions?.queue[0]?.k??(shows>=4?'fire':state.coinItems.length?'coin':e?(${k}===4&&e.enemyKind===2?'ice':'enemy'):it?.shopId??it?.weaponPower??it?.type)})()`);assert.equal(out,expected[k],mode+' '+names[k])}
console.log(mode,expected.length,'passed')}
// Late-game pickups must survive landing and grant the actual inventory entry.
await ev("startDirectCourse(20);settle()");
for(const k of [0,2,3,5,6,7,9,10,11]){
 await ev(`events.push({at:Date.now(),seq:events.length+1,type:'gift',giftId:${ids[k]},count:1,name:'pickup'})`);
 await new Promise(r=>setTimeout(r,1350));
 const ok=await ev(`(()=>{state.items=[];state.coinItems=[];state.hp=1;state.lives=1;
 const power=${typeof expected[k]==='number'?expected[k]:0},old=state.weaponInventory[power-1]||0,manju=Story.data.manjuStock,wallet=state.kakiTotal;
 tick();if(${k}===0){const c=state.coinItems[0];c.throwAt=performance.now()-1100;state.player.x=c.landX;state.player.y=c.landY;collectCoins();return state.kakiTotal===wallet+1}
 const i=state.items[0];updateItems(1.26);state.player.x=i.x;state.player.y=i.y;updateItems(.01);
 return !state.items.includes(i)&&(power?(state.weaponInventory[power-1]===old+1):${k}===2?Story.data.manjuStock===manju+1:state.hp===MAX_HP&&state.lives===2)})()`);assert(ok,'4-6 pickup '+names[k]);
}
console.log('4-6 coin, snack, life star and all six weapon pickups passed');
// An outstanding event and the cheer meter belong to the course, across doors.
await ev(`startDirectCourse(0);settle();tick();window.eventCase=(type,data)=>events.push({at:Date.now(),seq:events.length+1,type,name:'QA',...data});
eventCase('comment',{text:'応援'});eventCase('gift',{giftId:5655,count:3})`);
await new Promise(r=>setTimeout(r,1500));
assert(await ev(`(()=>{tick();const token=state.liveRound;LiveAssists.request('fish','QA',()=>{});
 for(let i=0;i<90;i++)FX.frame(.025);const forward=level.doors.find(d=>d.to===1);enterArea(forward.to,forward.spawnX);
 for(let i=0;i<90;i++)FX.frame(.025);tick();
 return courses[currentCourse].areaNo===1&&state.liveRound===token&&state.liveActions.queue[0].k==='fish'&&
 document.querySelector('#meter').textContent.includes('1/5')&&state.coinItems.some(c=>c.giftSender==='QA')
})()`));
assert(await ev(`(()=>{startDirectCourse(20);settle();tick();return !state.liveActions&&!state.coinItems.some(c=>c.giftSender==='QA')&&document.querySelector('#meter').textContent.includes('0/5')})()`));
await ev(`eventCase('gift',{giftId:15564,gift:'Rose',count:1});eventCase('gift',{giftId:99999999,gift:'unknown fixture',count:1});eventCase('gift',{giftId:10354,count:1});eventCase('gift',{giftId:8419,count:1})`);
await new Promise(r=>setTimeout(r,1500));
assert(await ev(`(()=>{state.enemies=[];Tutorial.reset();state.items=[];state.coinItems=[];tick();tick();state.playClock=3;tick();tick();return state.enemies.some(e=>e.giftSender==='QA')&&state.items.length===1&&state.items[0].weaponPower===8&&!state.coinItems.length&&state.liveActions.queue.length===1&&state.liveActions.queue[0].k==='storm'})()`));
console.log('guide images, area transfer, fresh round, unknown gift, ID priority and alternate IDs passed');

for(let k=12;k<17;k++){
 await ev(`events.push({at:Date.now(),seq:events.length+1,type:'gift',giftId:${ids[k]},count:1,name:'test'})`);await new Promise(r=>setTimeout(r,1450));
 const actual=await ev(`(()=>{state.liveActions=null;state.items=[];tick();if(state.liveActions){Tutorial.active=()=>false;LiveAssists.update(.01);LiveAssists.update(3.51)}const i=state.items[0],d=i.delivery;updateItems(.3);drawItems();if(d.t<=0||d.t>=1)throw Error('no flight');updateItems(1.25);state.player.x=i.x;state.player.y=i.y;updateItems(.01);if(state.items.includes(i))throw Error('not collected');return i.shopId==='bomb'?bombStock():Shop.has(i.shopId)})()`);
 assert.equal(actual,k===12?1:true);console.log('picked up',expected[k]);
 if(k===12)assert(await ev("(()=>{keys.add('KeyC');updateBombThrow(state.player);keys.delete('KeyC');return bombStock()===0&&state.beams.some(b=>b.bomb)})()"));
}
assert(await ev("Shop.owns('double')&&!Shop.has('double')&&Shop.has('boots')"));
console.log('throw and shoe switching OK');
console.log(await ev(`(()=>{
 const ok=(v,t)=>{if(!v)throw Error(t)},p=state.player;
 const setup=(k)=>{state.liveActions=null;state.camera=0;state.cameraY=0;p.x=110;p.y=140;p.invincible=0;state.hp=100;
 const e=flyerEnemy(126,140,90,180);e.id=999;e.hp=10;state.enemies=[e];LiveAssists.request(k,'テスト',()=>{});LiveAssists.update(.02);LiveAssists.draw();return e};
 Tutorial.active=()=>true;setup('storm');ok(!state.liveActions.active,'tutorial');Tutorial.active=()=>false;
 let e=setup('zap');LiveAssists.update(.7);ok(e.hp===9,'ally strike');
 e=setup('storm');p.x+=120;LiveAssists.update(1.22);ok(e.hp===9&&state.hp===100,'dodge and lure');
 e=setup('storm');LiveAssists.update(1.22);const hp=state.hp;ok(hp<100,'hit');LiveAssists.update(.12);ok(state.hp===hp,'one hit');
 e=setup('punch');LiveAssists.update(.5);ok(e.y<110,'uppercut');LiveAssists.combo(e);ok(e.liveHold.combo,'combo');
 e=setup('fish');LiveAssists.update(1.6);ok(e.y<90,'lift');LiveAssists.update(1.6);ok(e.y===140&&!e.liveHold,'release');
 e=setup('freeze');p.x=e.x;p.y=e.y-p.h+3;p.vy=40;LiveAssists.support(p,e.y-3);ok(p.grounded&&p.y+p.h===e.y,'ice floor');LiveAssists.update(4);ok(!e.liveHold&&!state.liveActions.active,'melt');
 setup('fish');state.liveActions=null;state.enemies=[];LiveAssists.request('fish','angler',()=>{});LiveAssists.request('train','rail',()=>{});LiveAssists.update(.02);
 ok(state.liveActions.active.k==='train'&&state.liveActions.queue[0].k==='fish','no empty cast or blocked train');LiveAssists.update(3.6);LiveAssists.update(6);ok(!state.liveActions.active&&state.liveActions.queue.length===1,'hold until target');
 state.enemies=[flyerEnemy(126,140,90,180)];LiveAssists.update(.14);ok(state.liveActions.active.k==='fish','late target');
 e=setup('train');for(let i=0;i<185;i++)LiveAssists.update(.02);ok(e.hp===8,'train once');
 setup('slow');ok(!LiveAssists.slowed(),'warning');LiveParty.update(1.5);ok(LiveAssists.slowed(),'slow');LiveAssists.update(4);LiveParty.update(3);ok(!LiveAssists.slowed(),'release slow');startDirectCourse(0);ok(!state.liveActions,'round reset');
 return 'tutorial, lightning, dodge, combo, fishing, ice platform, train, slow and reset passed'
})()`));ws.close()
}finally{await fetch(base+'/json/close/'+tab.id)}
