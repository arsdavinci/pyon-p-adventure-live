import assert from 'node:assert/strict';
const base='http://127.0.0.1:19335', tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
try {
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let i=0;const call=(method,params={})=>new Promise((r,j)=>{const id=++i; ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===id)(m.error?j:r)(m.error||m.result)};ws.send(JSON.stringify({id,method,params}))});
const ev=async expression=>{const res=await call('Runtime.evaluate',{expression,returnByValue:true});if(res.exceptionDetails)throw Error(res.exceptionDetails.exception?.description||res.exceptionDetails.text);return res.result.value};
await call('Page.enable');await call('Page.bringToFront');
await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});await call('Emulation.setTouchEmulationEnabled',{enabled:true});
await call('Page.navigate',{url:process.argv[2]});const wait=t=>new Promise(r=>setTimeout(r,t));
let xy;
for(let n=0;n<35;n++){await wait(200);xy=await ev("(()=>{const v=document.querySelector('.guideWindow');if(!v||!v.querySelector('[aria-label]'))return null;const r=v.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.6]})()");if(xy)break}
const [x,y]=xy;const touch=(type,dx=0)=>call('Input.dispatchTouchEvent',{type,touchPoints:['touchEnd','touchCancel'].includes(type)?[]:[{x:x+dx,y,force:.5}]});
const visible=()=>ev("!!document.querySelector('.gift-help:not([hidden])')");
const anim=()=>ev("document.querySelector('.guideTrack').getAnimations()[0].playState");
await touch('touchStart');await wait(540);assert(await visible());assert(await ev("document.querySelector('.gift-help span').textContent.length>8"));assert.equal(await anim(),'paused');
await touch('touchEnd');await wait(80);assert(!(await visible()));assert.equal(await anim(),'running');
await touch('touchStart');await touch('touchMove',55);await wait(500);assert(!(await visible()));await touch('touchEnd');
await touch('touchStart');await wait(500);assert(await visible());await touch('touchCancel');await wait(60);assert(!(await visible()));assert.equal(await anim(),'running');
await touch('touchStart');await touch('touchEnd');await wait(500);assert(!(await visible()));
console.log('Mobile touch: hold, release, swipe, cancel, short tap and auto-resume passed');ws.close()
}finally{await fetch(base+'/json/close/'+tab.id)}
