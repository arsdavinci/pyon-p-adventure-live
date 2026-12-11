import assert from 'node:assert/strict';
const base='http://127.0.0.1:19335', tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
try {
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let i=0;const call=(method,params={})=>new Promise((r,j)=>{const id=++i; ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===id)(m.error?j:r)(m.error||m.result)};ws.send(JSON.stringify({id,method,params}))});
const ev=async expression=>{const res=await call('Runtime.evaluate',{expression,returnByValue:true});if(res.exceptionDetails)throw Error(res.exceptionDetails.exception?.description||res.exceptionDetails.text);return res.result.value};
await call('Page.enable');await call('Page.bringToFront');
await call('Page.addScriptToEvaluateOnNewDocument',{source:`for(const key of ['localStorage','sessionStorage']){const m=new Map();Object.defineProperty(window,key,{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}})}window.events=[];const f=fetch;window.fetch=(u,...a)=>String(u).includes('api.github.com')?Promise.resolve(Response.json([{created_at:new Date().toISOString(),payload:{url:'https://fixture.trycloudflare.com'}}])):String(u).includes('fixture.trycloudflare')?Promise.resolve(Response.json({session:'test',seq:events.length,status:'connected',events})):f(u,...a);const si=setInterval;window.setInterval=(fn,t,...a)=>t===180?(window.tick=fn,0):si(fn,t,...a);window.requestAnimationFrame=()=>1`});
await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:3,mobile:true});await call('Emulation.setTouchEmulationEnabled',{enabled:true});await call('Page.navigate',{url:process.argv[2]});
for(let i=0;i<30;i++){await new Promise(r=>setTimeout(r,400));if(await ev("typeof startDirectCourse==='function' && typeof tick==='function'"))break}
const {writeFileSync,mkdirSync}=await import('node:fs');mkdirSync('live-shots',{recursive:true});

await new Promise(r=>setTimeout(r,1300));
for(const [k,id,t] of [['fish',973132,1.78],['train',5978,1.17],['punch',6007,.59],['zap',59511,.77],['storm',59313,1.25],['freeze',54566,1],['slow',19448,1]]){
 await ev(`startDirectCourse(0);Tutorial.reset();for(let f=0;f<100;f++)FX.frame(.032);updateHud();Tutorial.active=()=>false;state.camera=0;state.cameraY=cameraYMax();const screenW=canvas.width/(state.viewZoom??ZOOM);state.player.x=screenW*.27;state.player.y=surfaceBelow(courses[0],state.player.x,0)-state.player.h;state.player.invincible=0;const ex=screenW*.49;const ey=state.player.y-9;state.enemies=[flyerEnemy(ex,ey,ex-80,ex+80)];state.enemies[0].id=543;state.enemies[0].hp=12;events.push({at:Date.now(),seq:events.length+1,type:'gift',giftId:${id},count:1,name:'そらうさぎ'});`.replaceAll('const ','var '));
 await new Promise(r=>setTimeout(r,1400));await ev(`tick();for(let n=0;n<Math.round(${t}*60);n++){LiveAssists.update(1/60);updateItems(1/60)}draw();if(state.liveActions.active?.k!=='${k}')throw Error('effect missing')`);
 const clip=await ev('(()=>{const r=canvas.getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()');
 const pic=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip});writeFileSync('live-shots/'+k+'.png',Buffer.from(pic.data,'base64'));console.log(k,clip.width,clip.height)
}ws.close()
}finally{await fetch(base+'/json/close/'+tab.id)}


