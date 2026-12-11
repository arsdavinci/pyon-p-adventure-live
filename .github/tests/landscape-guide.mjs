import assert from 'node:assert/strict';
const base='http://127.0.0.1:19335', tab=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json();
try {
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let i=0;const call=(method,params={})=>new Promise((r,j)=>{const id=++i; ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===id)(m.error?j:r)(m.error||m.result)};ws.send(JSON.stringify({id,method,params}))});
const ev=async expression=>{const res=await call('Runtime.evaluate',{expression,returnByValue:true});if(res.exceptionDetails)throw Error(res.exceptionDetails.exception?.description||res.exceptionDetails.text);return res.result.value};
await call('Page.enable');await call('Page.bringToFront');
await call('Emulation.setTouchEmulationEnabled',{enabled:true});const wait=t=>new Promise(r=>setTimeout(r,t));
for(const [w,h] of [[844,390],[667,375],[932,430],[1024,768],[390,844]]){
await call('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true,screenOrientation:{type:w>h?'landscapePrimary':'portraitPrimary',angle:w>h?90:0}});
await call('Page.navigate',{url:process.argv[2]});
for(let n=0;n<50;n++){await wait(100);if(await ev("document.body?.dataset.orient==='"+(w>h?'land':'port')+"'"))break}
const v=await ev(`(()=>{const r=q=>{const t=document.querySelector(q).getBoundingClientRect();return [t.left,t.top,t.right,t.bottom]};return {mode:document.body.dataset.orient,p:r('#livePanel'),g:r('#game'),s:r('.hp-wrap'),t:r('#timeLabel'),b:r('.touch-small[data-key="Enter"]'),vol:r('.gb-status'),at:document.elementFromPoint(...(()=>{const [x,y,R,B]=r('.guideWindow');return [(x+R)/2,(y+B)/2]})())?.closest('.guideWindow')!=null}})()`);
console.log(w,h,v);if(w<h){assert.equal(v.mode,'port');continue}assert.equal(v.mode,'land');assert(v.at&&v.p[0]>w*.57&&v.p[2]<=w&&v.p[3]<=h);assert(v.p[1]>=v.g[3]-1&&v.p[1]>=v.b[3]);assert(v.t[2]<=v.p[0]&&v.s[2]<=v.p[0]&&v.vol[2]<=v.p[0]);
if(w===844){const box=await ev("document.querySelector('.guideWindow').getBoundingClientRect().toJSON()");await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});await wait(530);assert(await ev("!!document.querySelector('.gift-help:not([hidden])')"));await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
}ws.close()
}finally{await fetch(base+'/json/close/'+tab.id)}
