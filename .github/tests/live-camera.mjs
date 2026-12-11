import assert from 'node:assert/strict';
const base='http://127.0.0.1:19335', tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
try {
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let i=0;const call=(method,params={})=>new Promise((r,j)=>{const id=++i; ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===id)(m.error?j:r)(m.error||m.result)};ws.send(JSON.stringify({id,method,params}))});
const ev=async expression=>{const res=await call('Runtime.evaluate',{expression,returnByValue:true});if(res.exceptionDetails)throw Error(res.exceptionDetails.exception?.description||res.exceptionDetails.text);return res.result.value};
await call('Page.enable');await call('Page.bringToFront');
await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});await call('Emulation.setTouchEmulationEnabled',{enabled:true});
const {readFileSync}=await import('node:fs');const img64=readFileSync(process.argv[3]).toString('base64');
await call('Page.addScriptToEvaluateOnNewDocument',{source:`window.calls=[];Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async opts=>{calls.push(opts);if(window.deny)throw new DOMException('denied','NotAllowedError');const pic=new Image();pic.src='data:image/jpeg;base64,${img64}';await pic.decode();const a=document.createElement('canvas');a.width=288;a.height=360;const c=a.getContext('2d');c.drawImage(pic,0,0,288,360);window.fake=a.captureStream(12);window.ct=setInterval(()=>c.drawImage(pic,0,0,288,360),80);return fake}})`});
await call('Page.navigate',{url:process.argv[2]});const wait=t=>new Promise(r=>setTimeout(r,t));
for(let i=0;i<80;i++){await wait(150);if(await ev("!!document.querySelector('.face-switch')"))break}
await ev("startDirectCourse(0);Tutorial.reset();updateHud()");assert.equal(await ev('calls.length'),0);
async function checkEquipment(){
 for(const [width,height] of [[375,620],[390,710],[390,844]]){
 await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:2,mobile:true});await wait(250);
 const check=await ev(`(()=>{const rect=q=>document.querySelector(q)?.getBoundingClientRect(), gear=rect('.comm-gear button'), hint=rect('#commWeaponHint'), chat=rect('.comm-chat'),cam=rect('.face-dock'),guide=rect('#livePanel');return document.body.dataset.commSize==='full'&&gear?.width>0&&hint?.height>0&&document.querySelector('#commWeaponHint').textContent.length>0&&chat.bottom<=hint.top&&hint.right<=gear.left+2&&gear.right<=cam.left+2&&gear.bottom<guide.top})()`);
 assert(check,'equipment, hint, camera and gift strip at '+width+'x'+height);
 }}
await checkEquipment();
await ev("document.querySelector('.face-switch').click()");
for(let i=0;i<100;i++){await wait(200);if(await ev("!document.querySelector('.face-screen canvas').hidden"))break}
console.log(await ev("({calls:calls.length,ready:document.querySelector('video').readyState,cam:!!document.querySelector('.cam-active'),note:document.querySelector('.face-notice').textContent,mode:document.body.dataset.gameMode})"));
assert(await ev("!!document.querySelector('.cam-active')&&!document.querySelector('.face-screen canvas').hidden&&calls[0].audio===false"));
assert(await ev("document.querySelector('.comm-chat').getBoundingClientRect().right<=document.querySelector('.face-dock').getBoundingClientRect().left+1"));
await checkEquipment();
if(process.argv[4]){
 const clip=await ev("(()=>{const r=document.querySelector('#commPanel').getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,width:r.width,height:r.height,scale:2}})()");
 const shot=await call("Page.captureScreenshot",{format:"png",clip,captureBeyondViewport:true});
 (await import("node:fs")).writeFileSync(process.argv[4],Buffer.from(shot.data,"base64"));
}
assert(await ev("document.querySelectorAll('.face-dock button').length===1"));
await ev("document.querySelector('.face-switch').click();clearInterval(ct)");assert(await ev("fake.getTracks().every(t=>t.readyState==='ended')&&!document.querySelector('.cam-active')"));
await ev("window.deny=true;document.querySelector('.face-switch').click()");await wait(200);assert(await ev("document.querySelector('.face-notice').textContent.includes('許可')&&!document.querySelector('.cam-active')"));
console.log('Default off, audio excluded, detected face render, layout, automatic beauty without controls, track stop and denial passed');ws.close()
}finally{await fetch(base+'/json/close/'+tab.id)}
