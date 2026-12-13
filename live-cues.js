// Frequencies, envelope, tone colour and fallback presentation tier per gift.
const LiveCues=(()=>{
 const scores={
 chest:["sine",.082,[523,659,784,1046,1318,1568,2093],1],
 coin:["sine",.065,[1046,1568],0], enemy:["triangle",.09,[520,330,242],0], manju:["sine",.085,[440,554,659],0], hp:["sine",.12,[523,0,784,988],0],
 ice:["triangle",.07,[1397,1046,1760],0],fire:["sawtooth",.095,[220,440,880,1760],2],
 "shop:bomb":["triangle",.065,[130,147,98],0],"shop:cushion":["sine",.12,[294,440,330],1],"shop:magnet":["sine",.07,[740,988,1480],0],
 "shop:double":["triangle",.085,[392,784,523,1046],2],"shop:boots":["square",.09,[262,392,523,784,1046],3],
 2:["sine",.08,[587,740,880],1],3:["square",.06,[330,494,660],1],12:["sine",.12,[392,494,587,784],2],
 8:["triangle",.11,[220,330,440,659],3],17:["sine",.085,[659,830,988,1318],3],26:["sawtooth",.12,[196,294,392,587,784],3],
 "assist:zap":["sawtooth",.045,[1760,880,440],0],"assist:storm":["sawtooth",.075,[220,110,73],0],
 "assist:punch":["triangle",.05,[150,80,420],1],"assist:fish":["sine",.095,[880,1175,784,1046],3],
 "assist:freeze":["sine",.085,[1568,1976,1318],1],"assist:slow":["triangle",.15,[349,294,233],0],"assist:train":["triangle",.11,[392,523,392,659],1]
 };
 let last=-Infinity, flourish=-Infinity,lastTier=0;
 function play(key,unit){
  const s=scores[key];if(!s||document.hidden)return;
  const tier=unit>0?(unit>=3999?3:unit>=1000?2:unit>=99?1:0):s[3],now=performance.now();
  if(now-last<135&&tier<=lastTier)return;last=now;
  const rich=tier>0&&(now-flourish>1250||tier>lastTier);
  if(rich){flourish=now;lastTier=tier;const p=state.player;
    FX.radial(p.x+p.w/2,p.y,6+tier*5,{type:"star",speed:[60,120+tier*32],life:[.38,.65+tier*.07],r:[2,4+tier],colors:tier===3?FX.GOLD:FX.PASTEL,spin:4});
    if(tier>=2)FX.firework(canvas.width*.72,canvas.height*.26,tier===3?FX.GOLD:FX.PASTEL);
    if(tier===3)FX.firework(canvas.width*.27,canvas.height*.3,FX.PASTEL);
  }
  if(!soundEnabled)return;
  const out=audioOut(),ac=audioCtx;if(!out||!ac||ac.state!=="running")return;
  function note(hz,start,len,type,gain,end){if(!hz)return;const o=ac.createOscillator(),g=ac.createGain();
    o.type=type;o.frequency.setValueAtTime(hz,start);if(end)o.frequency.exponentialRampToValueAtTime(end,start+len*.9);
    g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(gain,start+.012);g.gain.exponentialRampToValueAtTime(.0001,start+len);
    o.connect(g);g.connect(out);o.onended=()=>{o.disconnect();g.disconnect()};o.start(start);o.stop(start+len+.012)}
  const t=ac.currentTime+.015;
  s[2].forEach((hz,i)=>note(hz,t+i*s[1],s[1]*1.8,s[0],s[0]==="sine"?.11:.052,key==="shop:bomb"||key==="assist:punch"?hz*.54:0));
  if(rich){const n=[0,2,4,7][tier];for(let i=0;i<n;i++)note([523,659,784,1046,1318,1568,2093][i],t+s[1]*s[2].length+i*.065,.24,"sine",.065);
    if(tier===3)[262,330,392].forEach(h=>note(h,t+.68,.48,"triangle",.035))}
 }
 return {play};
})();

