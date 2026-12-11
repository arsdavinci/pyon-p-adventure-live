(()=>{
 const panel=document.querySelector("#commPanel"),dock=document.createElement("div");
 dock.className="face-dock";dock.innerHTML='<button type="button" class="face-switch" aria-pressed="false" aria-label="顔カメラをオンにする">📷 OFF</button><div class="face-screen" hidden><video muted playsinline autoplay disablepictureinpicture></video><canvas hidden></canvas><button type="button" class="face-filter" aria-pressed="true">加工 ON</button></div>';
 panel.append(dock);const toggle=dock.querySelector(".face-switch"),screen=dock.querySelector(".face-screen"),video=screen.querySelector("video"),out=screen.querySelector("canvas"),filter=screen.querySelector("button");
 const note=document.createElement("div");note.className="face-notice";note.setAttribute("role","status");document.body.append(note);
 let noticeTimer;function say(s){note.textContent=s;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>note.textContent="",4200)}
 const src=document.createElement("canvas");let w=144,h=180;src.width=out.width=w;src.height=out.height=h;
 const c=src.getContext("2d",{willReadFrequently:true}),oc=out.getContext("2d");let epoch=0,stream,busy=false,beauty=true,frame=0,model,loaded=false,detecting=false,pts=null,last=0,lastScan=0,seen=0;
 function models(){if(!model)model=(async()=>{
  if(!window.faceapi)await new Promise((ok,no)=>{const s=document.createElement("script");s.src="assets/live-face/face-api.min.js";s.onload=ok;s.onerror=()=>{s.remove();no(Error())};document.head.append(s)});
  await Promise.all([faceapi.nets.tinyFaceDetector.loadFromUri("assets/live-face"),faceapi.nets.faceLandmark68TinyNet.loadFromUri("assets/live-face")]);loaded=true
 })().catch(e=>{model=null;throw e});return model}
 function filterState(on){beauty=on;pts=null;out.hidden=true;filter.textContent="加工 "+(on?"ON":"OFF");filter.setAttribute("aria-pressed",String(on));
 if(on&&stream){const id=epoch;models().catch(()=>{if(id===epoch&&beauty){filterState(false);say("加工を読み込めませんでした。通常映像を表示します。")}})}}
 function stop(){epoch++;busy=false;cancelAnimationFrame(frame);stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;pts=null;out.hidden=true;screen.hidden=true;panel.classList.remove("cam-active");toggle.textContent="📷 OFF";toggle.setAttribute("aria-pressed","false");toggle.setAttribute("aria-label","顔カメラをオンにする")}
 async function start(){const id=++epoch;busy=true;toggle.textContent="取消";
 try{if(!navigator.mediaDevices?.getUserMedia)throw Error("unsupported");
 const media=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:"user"},width:{ideal:320},height:{ideal:400},frameRate:{ideal:15,max:24}}});
 if(id!==epoch){media.getTracks().forEach(t=>t.stop());return}
 stream=media;panel.classList.add("cam-active");video.muted=true;screen.hidden=false;video.srcObject=media;
 media.getVideoTracks()[0].addEventListener("ended",()=>{if(id===epoch){stop();say("カメラが停止しました。")}}, {once:true});
 await video.play();if(id!==epoch)return;busy=false;toggle.textContent="📷 ON";toggle.setAttribute("aria-pressed","true");toggle.setAttribute("aria-label","顔カメラをオフにする");filterState(beauty);frame=requestAnimationFrame(draw)
 }catch(e){if(id!==epoch)return;stop();say(e.name==="NotAllowedError"?"カメラが許可されていません。Safariのサイト設定を確認してください。":"カメラを開けません。Safariのカメラ権限と、ほかのアプリのカメラ使用を確認してください。")}}
 function draw(now){if(!stream)return;frame=requestAnimationFrame(draw);
 if(!beauty||!loaded||video.readyState<2||now-last<80)return;last=now;
 const vw=video.videoWidth,vh=video.videoHeight;if(!vw||!vh)return;
 const nextH=Math.max(60,Math.min(360,Math.round(w*screen.clientHeight/Math.max(1,screen.clientWidth))));if(h!==nextH){h=nextH;src.height=out.height=h;pts=null}
 const scale=Math.max(w/vw,h/vh),sw=w/scale,sh=h/scale;c.drawImage(video,(vw-sw)/2,(vh-sh)/2,sw,sh,0,0,w,h);
 if(!detecting&&now-lastScan>250){detecting=true;lastScan=now;const id=epoch;
 faceapi.detectSingleFace(src,new faceapi.TinyFaceDetectorOptions({inputSize:160,scoreThreshold:.42})).withFaceLandmarks(true).then(r=>{if(id!==epoch||!beauty)return;pts=r?.landmarks.positions??null;seen=performance.now()}).catch(()=>{if(id===epoch){filterState(false);say("顔加工を停止しました。通常映像で続けます。")}}).finally(()=>detecting=false)}
 if(!pts||now-seen>750){out.hidden=true;return}
 const pixels=c.getImageData(0,0,w,h),raw=pixels.data,dst=oc.createImageData(w,h);dst.data.set(raw);
 const p=pts,mid=(i,j)=>[(p[i].x+p[j].x)/2,(p[i].y+p[j].y)/2],span=Math.max(12,Math.hypot(p[16].x-p[0].x,p[16].y-p[0].y));
 const nx=(p[16].x-p[0].x)/span,ny=(p[16].y-p[0].y)/span;
 const points=[...[[36,39],[42,45]].map(([a,b])=>[...mid(a,b),span*.155,-.16,0]),[...mid(31,35),span*.14,.19,1],[p[4].x,p[4].y,span*.25,-span*.035,2],[p[12].x,p[12].y,span*.25,span*.035,2]];
 const [cx,cy]=mid(2,14);for(let y=Math.max(1,Math.floor(cy-span*.67));y<Math.min(h-1,cy+span*.68);y++)for(let x=Math.max(1,Math.floor(cx-span*.64));x<Math.min(w-1,cx+span*.64);x++){
 let xx=x,yy=y;for(const [px,py,r,g,m] of points){const dx=x-px,dy=y-py,f=1-(dx*dx+dy*dy)/(r*r);if(f<=0)continue;
 if(m===0){xx+=dx*g*f*f;yy+=dy*g*f*f}else{const d=m===2?g:g*(dx*nx+dy*ny);xx+=nx*d*f*f;yy+=ny*d*f*f}}
 xx=Math.max(1,Math.min(w-2,xx));yy=Math.max(1,Math.min(h-2,yy));const ax=Math.floor(xx),ay=Math.floor(yy),i=(ay*w+ax)*4,o=(y*w+x)*4,fx=xx-ax,fy=yy-ay;
 const soft=Math.max(0,1-((x-cx)/(span*.49))**2-((y-cy)/(span*.64))**2)*.40;
 for(let k=0;k<3;k++){const at=i+k,v=(raw[at]*(1-fx)+raw[at+4]*fx)*(1-fy)+(raw[at+w*4]*(1-fx)+raw[at+w*4+4]*fx)*fy;
 const blur=(raw[at-4]+raw[at+4]+raw[at-w*4]+raw[at+w*4])/4;dst.data[o+k]=v+soft*(Math.max(-9,Math.min(9,blur-v))+3)}}
 oc.putImageData(dst,0,0);out.hidden=false
 }
 toggle.addEventListener("click",()=>{if(stream||busy)stop();else start()});
 filter.addEventListener("click",()=>filterState(!beauty));
 window.addEventListener("pagehide",stop);document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
 new MutationObserver(()=>{if((stream||busy)&&(!panel.offsetHeight||getComputedStyle(panel).opacity==="0"))stop()}).observe(document.body,{attributes:true,attributeFilter:["data-game-mode","data-layout","data-orient","data-comm"]});
})();
