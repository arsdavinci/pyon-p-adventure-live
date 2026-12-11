import assert from 'node:assert/strict';
const base='http://127.0.0.1:19335', tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
try {
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let i=0;const call=(method,params={})=>new Promise((r,j)=>{const id=++i; ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===id)(m.error?j:r)(m.error||m.result)};ws.send(JSON.stringify({id,method,params}))});
const ev=async expression=>{const res=await call('Runtime.evaluate',{expression,returnByValue:true});if(res.exceptionDetails)throw Error(res.exceptionDetails.exception?.description||res.exceptionDetails.text);return res.result.value};
await call('Page.enable');await call('Page.bringToFront');
await call('Page.addScriptToEvaluateOnNewDocument',{source:`for(const key of ['localStorage','sessionStorage']){const m=new Map();Object.defineProperty(window,key,{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}})}window.events=[];const f=fetch;window.fetch=(u,...a)=>String(u).includes('api.github.com')?Promise.resolve(Response.json([{created_at:new Date().toISOString(),payload:{url:'https://fixture.trycloudflare.com'}}])):String(u).includes('fixture.trycloudflare')?Promise.resolve(Response.json({session:'test',seq:events.length,status:'connected',events})):f(u,...a);const si=setInterval;window.setInterval=(fn,t,...a)=>t===180?(window.tick=fn,0):si(fn,t,...a);window.requestAnimationFrame=()=>1`});
await call('Page.navigate',{url:process.argv[2]});
for(let i=0;i<30;i++){await new Promise(r=>setTimeout(r,400));if(await ev("typeof startDirectCourse==='function' && typeof tick==='function'"))break}
const rows=await ev(`(()=>{startDirectCourse(0);window.shows=0;FX.firework=()=>shows++;return Array.from(document.querySelectorAll('.guideTrack ul:first-child li'),x=>[x.querySelector('.giftIcon').alt,x.lastElementChild.textContent])})()`);
const ids=[5655,15564,11960,7934,15849,232592,7168,11046,18157,9608,7481,1444208],names=['Rose','Suprised Fish','Choco Strawberries','Heart Me','Snow Rabbit','Tempo Flute','Money Gun','Galaxy','Exclusive Spark','White Wolf','Lights On','FEST World'],expected=['coin','enemy','manju','hp','ice',2,3,12,'fire',8,17,26];const ja=['バラ','びっくりした魚','いちごチョコ','ハートミー','雪うさぎ','テンポフルート','マネーガン','銀河','幕開けの花火','ホワイトウルフ','ライトオン','FESTバース','フィンガーハート','コーギー','列車','メリークリスマス','熱狂スタジアム'];
ids.push(5487,6267,5978,6099,105817);names.push('Finger Heart','Corgi','Train','Happy Holidays','Stadium');expected.push('bomb','cushion','magnet','double','boots');
ids.push(59511,6007,973132,54566,59313,19448);names.push('Blue Lightning','Boxing Gloves','Crystal Rod','Snow Bloom','Red Lightning','Slow motion');ja.push('青い稲妻','ボクシンググローブ','クリスタルロッド','スノーブルーム','赤い稲妻','スローモーション');expected[14]='train';expected.push('zap','punch','fish','freeze','storm','slow');
assert.deepEqual(rows.map(row=>row[0]).sort(),[...ja].sort());
for(const mode of ['id','english','japanese']){
for(let k=0;k<ids.length;k++){let gift=mode==='english'?names[k]:mode==='japanese'?ja[k]:'',giftId=mode==='id'?ids[k]:0;await ev(`events.push({type:'gift',giftId:${giftId},gift:${JSON.stringify(gift)},seq:events.length+1,name:'case${k}',at:Date.now(),count:1})`)}
await new Promise(r=>setTimeout(r,1450));
for(let k=0;k<ids.length;k++){const out=await ev(`(()=>{state.liveActions=null;state.enemies=[];state.waitingLiveEnemies=[];state.coinItems=[];state.items=[];shows=0;tick();const e=[...state.enemies,...state.waitingLiveEnemies][0],it=state.items[0];return state.liveActions?.queue[0]?.k??(shows>=4?'fire':state.coinItems.length?'coin':e?(${k}===4&&e.enemyKind===2?'ice':'enemy'):it?.shopId??it?.weaponPower??it?.type)})()`);assert.equal(out,expected[k],mode+' '+names[k])}
console.log(mode,expected.length,'passed')}
for(let k=12;k<17;k++){
 await ev(`events.push({at:Date.now(),seq:events.length+1,type:'gift',giftId:${ids[k]},count:1,name:'test'})`);await new Promise(r=>setTimeout(r,1450));
 const actual=await ev(`(()=>{state.liveActions=null;state.items=[];tick();if(state.liveActions){Tutorial.active=()=>false;LiveAssists.update(.01);LiveAssists.update(1.51)}const i=state.items[0],d=i.delivery;updateItems(.3);drawItems();if(d.t<=0||d.t>=1)throw Error('no flight');updateItems(1.25);state.player.x=i.x;state.player.y=i.y;updateItems(.01);if(state.items.includes(i))throw Error('not collected');return i.shopId==='bomb'?bombStock():Shop.has(i.shopId)})()`);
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
 e=setup('train');for(let i=0;i<100;i++)LiveAssists.update(.02);ok(e.hp===8,'train once');
 setup('slow');ok(LiveAssists.slowed(),'slow');LiveAssists.update(3);ok(!LiveAssists.slowed(),'release slow');startDirectCourse(0);ok(!state.liveActions,'round reset');
 return 'tutorial, lightning, dodge, combo, fishing, ice platform, train, slow and reset passed'
})()`));ws.close()
}finally{await fetch(base+'/json/close/'+tab.id)}
