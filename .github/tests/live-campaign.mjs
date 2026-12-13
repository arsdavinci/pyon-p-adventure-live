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
await ev("startDirectCourse(0);Tutorial.reset()");
const bosses=await ev("courses.slice(0,lastPlayableCourse()+1).filter(c=>c.bossStage).map(c=>c.level.enemies.find(e=>e.boss).hp)");
assert.deepEqual(bosses,[195,580,900,1280]);assert(await ev("lastPlayableCourse()===21&&TrialEnd.isTrialEnd(21)&&!TrialEnd.isTrialEnd(20)"));
const save=await ev("startDirectCourse(9);state.kakiTotal=47;saveLiveProgress();localStorage.getItem('pyonpLiveSaveV1')");
assert.equal(JSON.parse(save).liveCourse,9);assert.equal(JSON.parse(save).keep.kakiTotal,47);
await call('Page.addScriptToEvaluateOnNewDocument',{source:"localStorage.setItem('pyonpLiveSaveV1',"+JSON.stringify(save)+")"});
await call('Page.reload');for(let n=0;n<30;n++){await new Promise(r=>setTimeout(r,250));if(await ev("typeof Story!=='undefined'&&Story.data.liveCourse===9"))break}
console.log(await ev("for(let i=0;i<75;i++)FX.frame(.032);startGame(false);for(let i=0;i<75;i++)FX.frame(.032);[state.mode,mapSelectedCourse,state.kakiTotal,unlockedCourse,Story.data.liveCourse]"));assert(await ev("['worldMap','cutscene'].includes(state.mode)&&mapSelectedCourse===9&&state.kakiTotal===47"));
const effects=['chest','coin','enemy','manju','hp','ice',2,3,12,'fire',8,17,26,'shop:bomb','shop:cushion','assist:train','shop:double','shop:boots','assist:zap','assist:punch','assist:fish','assist:freeze','assist:storm','assist:slow'];
const signatures=await ev(`(async()=>{startDirectCourse(0);soundEnabled=true;const original=audioOut,old=audioCtx,fx=FX.firework;let bursts=0;
 FX.firework=()=>bursts++;const signatures=[];
 try{for(const key of ${JSON.stringify(effects)}){await new Promise(r=>setTimeout(r,145));const ac=new OfflineAudioContext(1,48000,32000);audioCtx={state:"running",currentTime:0,createGain:()=>ac.createGain(),createOscillator:()=>ac.createOscillator()};audioOut=()=>ac.destination;LiveCues.play(key);const pcm=(await ac.startRendering()).getChannelData(0);if(!pcm.some(n=>Math.abs(n)>.003))throw Error("silent "+key);signatures.push(pcm.reduce((n,v,i)=>n+Math.round(v*10000)*(i%31),0))}
 if(!bursts)throw Error("no celebration");return signatures}finally{audioOut=original;audioCtx=old;FX.firework=fx}})()`);
assert.equal(new Set(signatures).size,24);
await ev("startDirectCourse(21);nextCourse();if(!TrialEnd.isOpen())throw Error('missing form');document.querySelector('[name=good]').value='fixture';document.querySelector('[name=good]').dispatchEvent(new Event('input',{bubbles:true}));window.liveFeedbackEndpoint=()=>'';");
await new Promise(r=>setTimeout(r,2600));await ev("document.querySelector('.trial-form').requestSubmit()");
assert(await ev("document.querySelector('.trial-result').textContent.includes('未送信')&&JSON.parse(localStorage.getItem('pyonpLiveFeedbackDraftV1')).good==='fixture'"));
await ev("window.liveFeedbackEndpoint=()=>'/feedback-fixture';window.fetch=(url)=>{if(url!=='/feedback-fixture')throw Error();return Promise.resolve(new Response(null,{status:204}))};document.querySelector('.trial-form').requestSubmit()");assert(await ev("document.querySelector('.trial-result').classList.contains('ok')&&!localStorage.getItem('pyonpLiveFeedbackDraftV1')"));
console.log('4 bosses, final gate, fresh page continue, 24 distinct rendered audio cues, celebration, feedback offline and accepted fixture passed');ws.close()
}finally{await fetch(base+'/json/close/'+tab.id)}


