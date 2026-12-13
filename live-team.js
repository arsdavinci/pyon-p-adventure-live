// Viewer/player collaborations. All transient objects are owned by the current room.
const LiveTeam=(()=>{
  const mid=o=>o.x+o.w/2, cy=o=>o.y+o.h/2;
  const S=()=>state.teamPlay??={time:0,objects:[]};
  const boss=()=>state.bossIntroPlayed&&state.enemies.find(e=>e.alive&&e.boss&&e.script);
  const pairs=[
    ["punch","bounce","boxing","ボクシンググローブで、王さまのあめ玉が浮きます。","星の真下からジャンプして、頭で打ち返してください。","Gloves toss the king’s candy.","Jump under the star and head it back."],
    ["train","wave","train","マグマの波に合わせて、列車が走ります。","屋根に飛び乗り、光る排気口を撃ってください。","The train crosses the magma wave.","Jump onto its roof and shoot the glowing vent."],
    ["storm","icicle","red-bolt","赤い稲妻の印は、少しの間あなたを追います。","大つららの下で印を止め、落雷の前に離れてください。","Red lightning follows you briefly.","Lock it under the icicle, then move away."],
    ["fish","ring","rod","大渦の間に、金魚ロボがしっぽの真珠を釣り上げます。","光る真珠を撃つと殻が開きます。その間に攻撃してください。","The fishing robot lifts a pearl during the vortex.","Shoot the pearl, then fire into the open shell."],
    ["zap","stream","blue-bolt","青い稲妻が当たると、追いかけてくる大泡が金色になります。","金色の泡を撃って、クイーンに打ち返してください。","Blue lightning turns the chasing bubble gold.","Shoot it to send it back at the queen."]
  ];
  const names={punch:["ボクシンググローブ","Boxing Gloves"],train:["列車","Train"],storm:["赤い稲妻","Red Lightning"],fish:["クリスタルロッド","Crystal Rod"],zap:["青い稲妻","Blue Lightning"]};
  const rows=k=>k===3?pairs.slice(3):pairs.slice(k,k+1);
  function firstTips(){if(Story.data.seen.liveTeamBasics)return [];Story.data.seen.liveTeamBasics=true;Story.persist();return [
    ["yana","視聴者と連携できます。金魚ロボが敵を釣り上げたら、星を撃ってみてください。","Shoot the star on an enemy that the fishing robot lifts."],
    ["yana","ギフト欄の長押しで合体技を確認できます。別の人と8秒以内に組み合わせてください。","Hold a gift to see its combo. Two viewers can pair gifts within eight seconds."],
    ["yana","列車にはジャンプで乗れます。お邪魔の予告が出たら、Aで跳ね返しましょう。","Jump onto the train. Press A during a prank warning to send it back!"]
  ]}
  const pics={};for(const key of ["boxing","train","red-bolt","rod","blue-bolt","yana"]){const i=new Image();i.src=key==="yana"?"assets/portrait-yanabis.webp":"assets/live-guide/"+key+"-icon.webp";pics[key]=i}
  function hint(ja,en,sec=2.3){S().hint={text:language==="ja"?ja:en,ttl:sec}}
  function success({name,uid,b},x,y){if(b&&window.LiveParty)LiveParty.credit(LiveParty.byName(name,uid),2);hint(name+" × ぴょんぴー　ナイス連携！",name+" × Pyon-P · Nice team!",2.2);FX.starGet(x,y);playSfx("snackStar",x)}
  function brief(e){return e&&e.bossKind>=0&&e.bossKind<4&&!Story.data.seen["liveTeamBoss"+e.bossKind]?rows(e.bossKind):[]}
  function finishBrief(e){Story.data.seen["liveTeamBoss"+e.bossKind]=true;Story.persist()}
  function drawBrief(row,page,count){
    const W=canvas.width,H=canvas.height,ja=language==="ja",x=W*.057,y=H*.13,w=W*.886,h=H*.74;
    ctx.save();ctx.fillStyle="#20142b99";ctx.fillRect(0,0,W,H);ctx.fillStyle="#fff6fe";ctx.strokeStyle="#a980cb";ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(x,y,w,h,22);ctx.fill();ctx.stroke();
    if(typeof Handheld!=="undefined"&&Handheld.active()&&Handheld.commOn())Story.talkBox({key:"liveTeamBrief:"+row[0],name:ja?"ヤナビス":"Yanabisu",color:"#995caa",text:row[ja?4:6],done:true});
    const font=(n,c)=>{ctx.font="bold "+n+"px "+FX.FONT;ctx.fillStyle=c;ctx.textAlign="left";ctx.textBaseline="middle"};
    if(pics.yana.naturalWidth)ctx.drawImage(pics.yana,x+18,y+12,62,62);
    font(31,"#734987");ctx.fillText((ja?"ヤナビス　連携の作戦":"Yanabisu · Team tactic")+(count>1?"   "+(page+1)+"/"+count:""),x+90,y+43,w-115);
    const img=pics[row[2]];if(img.naturalWidth)ctx.drawImage(img,x+30,y+h*.245,95,95);
    const band=(yy,t,fill)=>{font(27,"#543257");const bw=ctx.measureText(t).width+36;ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x+145,yy-24,bw,43,18);ctx.fill();ctx.fillStyle="#482c51";ctx.fillText(t,x+163,yy-1)};
    band(y+h*.255,(ja?"視聴者　":"Viewer · ")+names[row[0]][ja?0:1],"#f8daef");font(35,"#573e66");ctx.fillText(row[ja?3:5],x+145,y+h*.385,w-171);
    band(y+h*.55,ja?"ぴょんぴー":"Pyon-P","#cfecff");font(35,"#3c3453");ctx.fillText(row[ja?4:6],x+145,y+h*.69,w-171);
    font(24,"#795989");ctx.fillText(ja?"A またはタップで次へ   ·   通常の攻撃でも倒せます":"A or tap to continue   ·   Regular attacks also work",x+28,y+h-28,w-54);ctx.restore()
  }
  function prefer(e,action){const k=e.bossKind;if(k<0||k>3)return action;
    const step=e.teamStep=(e.teamStep??0)+1;
    // Keep the familiar attacks between opportunities; the queen alternates her two openings.
    return (step-1)%3===0?rows(k)[k===3?Math.floor((step-1)/3)%2:0][1]:action
  }
  function open(e,action){if(e.bossKind<0||e.bossKind>3)return;const row=rows(e.bossKind).find(r=>r[1]===action);if(!row||S().opening?.claimed&&S().opening.ttl>0)return;
    const k=row[0],p=state.player;
    const o=S().opening={k,b:e,ttl:8,claimed:false,x:mid(e),y:cy(e),age:0};
    if(k==="punch"){bossBounceBall(e,0);o.orb=state.beams.at(-1)}
    if(k==="zap"){pushBossOrb(e,{x:mid(e),y:cy(e),vx:0,vy:0,r:33,kind:"bubble",life:8,unbreakable:true});o.orb=state.beams.at(-1);o.orb.teamBubble=true}
    const cues={punch:["あめ玉 × グローブ","Candy × Gloves"],train:["マグマ波 × 列車","Wave × Train"],storm:["大つらら × 赤い稲妻","Icicle × Red lightning"],fish:["大渦 × クリスタルロッド","Vortex × Rod"],zap:["大泡 × 青い稲妻","Bubble × Blue lightning"]};hint(...cues[k]);
  }
  function eligible(k){const b=state.enemies.find(e=>e.boss&&e.alive);if(!b||b.bossKind>3||!rows(b.bossKind).some(r=>r[0]===k))return null;
    if(!state.bossIntroPlayed)return false;
    const o=S().opening;return !!(o?.b===b&&!o.claimed&&o.k===k&&o.ttl>0&&(!o.orb||o.orb.life>0))
  }
  function start(j){
    if(j.k==="train"){const v=state.camera,w=canvas.width/(state.viewZoom??ZOOM),p=state.player,b=boss();
      j.dir=b&&mid(b)<mid(p)?-1:1;j.from=j.dir>0?v-105:v+w+105;j.to=j.dir>0?v+w+220:v-220;
      j.deckY=isUnderwaterStage()?clamp(p.y+p.h-66,58+p.h+6,worldBottom()-100):p.y+p.h-66;j.y=j.deckY+58;j.lastX=j.from;j.end=3.5}
    if(!eligible(j.k))return;
    const o=S().opening,b=o.b,p=state.player;o.claimed=true;o.name=j.name;o.uid=j.uid;o.ttl=j.k==="train"?4.8:5;j.team=o;
    // The attack effect is separate from a held normal enemy. Never freeze the boss AI.
    if(j.e?.liveHold===j)delete j.e.liveHold;j.e=null;
    if(j.k==="punch"){
      o.orb.life=0;const x=clamp(mid(p)+p.facing*62,state.arena.left+50,state.arena.right-50);
      Object.assign(o,{x,y:p.y-52,base:p.y-52,age:0});j.x=x;j.y=o.y+30;
      hint("星の下からジャンプ！","Jump under the star!",3)
    }
    if(j.k==="fish"){j.startY=cy(b);o.age=0;j.end=4.5;o.ttl=4.4;o.tailX=o.x;o.tailY=o.y;o.liftX=clamp(mid(p)+Math.sign(mid(b)-mid(p)||1)*155,state.arena.left+32,state.arena.right-32);o.liftY=clamp(cy(p)-48,104,worldBottom()-95);hint("糸が張ったら真珠を撃って！","Shoot the pearl when the line tightens!",3.5)}
    if(j.k==="zap"){o.x=mid(o.orb);o.y=cy(o.orb);o.orb.life=0;j.x=o.x;j.y=o.y;o.age=0;hint("金色の泡を撃って！","Shoot the golden bubble!",3.5)}
    if(j.k==="storm"){j.end=3.2;hint("つららの下へ → 印が止まったら回避！","Lure the mark under the icicle, then dodge!",3)}
    if(j.k==="train")hint("列車にジャンプ → 排気口を撃って！","Board the train and shoot the vent!",3.5)
  }
  function pay(o,frac){const hp=o.b.hp;if(o.b.alive)damageEnemy(o.b,Math.ceil(o.b.maxHp*frac),true);return o.b.hp<hp}
  function launch(o,name,kind){const s=S();s.objects.push({kind,name,uid:o.uid,b:o.b,x:o.x,y:o.y,t:0});o.ttl=0}
  function attach(j,dt){const o=j.team;if(!o||o.ttl<=0)return;
    if(j.k==="fish"){j.x=o.x;j.y=o.y;j.startY=cy(o.b)+10}
    if(j.k==="storm"&&j.t<1.55){j.x=mid(state.player);j.y=state.player.y+state.player.h}
  }
  function ice(j){const o=j.team;if(o?.ttl>0&&Math.abs(j.x-o.x)<78){launch(o,j.name,"ice");return true}return false}
  function starShot(e,direction){const j=e.liveHold;if(j?.k!=="fish"||j.team||j.t/j.end<.27||j.t/j.end>.78)return false;
    j.e=null;const shot={kind:"star",e,x:mid(e),y:cy(e),dir:direction||state.player.facing||1,t:0,name:j.name,hit:new Set()};
    e.liveHold=shot;S().objects.push(shot);success(j,shot.x,shot.y);return true
  }
  function beam(r,projectile){const o=S().opening;if(!o?.claimed||o.ttl<=0||!o.b.alive||o.b.invuln>0)return false;
    const box={x:o.x-27,y:o.y-27,w:54,h:54};
    if(!hit(r,box))return false;
    if(o.k==="fish"&&o.age>.7){o.b.teamOpen=4;success(o,o.x,o.y);FX.flash("#ffefae",.18,.15);o.ttl=0;return true}
    if(o.k==="zap"&&o.age>.55){launch(o,o.name,"bubble");return true}
    if(o.k==="train"&&projectile?.teamTrain===o){pay(o,.12);success(o,o.x,o.y);o.ttl=0;return true}
    return false
  }
  function update(dt){
    const s=S(),p=state.player;if(s.hint)s.hint.ttl-=dt;s.time+=dt;
    if(!Story.data.seen.liveTeamBasics&&s.time>1&&!courses[currentCourse]?.bossStage&&!Tutorial.active()&&(!lessonStage()||Story.data.seen.tutorialStomp)&&!Chat.busy())Chat.say(firstTips(),false);
    const o=s.opening;
    if(o&&o.ttl>0){o.ttl-=dt;o.age+=dt;const b=o.b;
      if(!b.alive||b.script.phase==="roar")o.ttl=0;
      else if(o.k==="zap"&&!o.claimed&&o.orb.life>0){const q=o.orb,ang=Math.atan2(cy(p)-cy(q),mid(p)-mid(q));q.vx=70*Math.cos(ang);q.vy=70*Math.sin(ang);o.x=mid(q);o.y=cy(q)}
      else if(o.k==="fish"){if(o.claimed){const t=Math.min(1,o.age/.72);o.x=o.tailX+(o.liftX-o.tailX)*t;o.y=o.tailY+(o.liftY-o.tailY)*t-22*Math.sin(t*Math.PI)}else{o.x=mid(b)-(b.facing||1)*b.w*.42;o.y=b.y+b.h*.63}}
      else if(o.k==="storm"&&!o.claimed){o.x=mid(b);o.y=b.y-86}
      else if(o.k==="train"){o.x=mid(b)-(b.facing||1)*b.w*.35;o.y=b.y+b.h*.45}
      else if(o.k==="punch"&&o.claimed){o.y=o.base-24*Math.sin(Math.min(1,o.age/.7)*Math.PI)+6*Math.sin(o.age*4);
        if(p.vy<0&&!p.grounded&&Math.abs(mid(p)-o.x)<p.w/2+24&&Math.abs(p.y-o.y)<26)launch(o,o.name,"candy")}
    }
    const b=boss();if(b?.teamOpen>0)b.teamOpen-=dt;
    for(const v of s.objects){v.t+=dt;
      if(v.kind==="star"){v.x+=v.dir*580*dt;v.y-=24*dt;v.e.x=v.x-v.e.w/2;v.e.y=v.y-v.e.h/2;
        for(const n of state.enemies)if(n!==v.e&&n.alive&&!n.tutorialHidden&&!v.hit.has(n)&&hit(v.e,n)){v.hit.add(n);damageEnemy(n,n.boss?3:5);FX.hit(mid(n),cy(n),FX.PASTEL)}
        if(v.t>1.15||!v.e.alive){delete v.e.liveHold;if(v.e.alive)damageEnemy(v.e,Math.max(5,v.e.hp??5),true);v.done=true}
      }else if(!v.b.alive){v.done=true}
      else {const f=Math.min(1,dt/Math.max(.001,.53-v.t));v.x+=(mid(v.b)-v.x)*f;v.y+=(cy(v.b)-v.y)*f;
        if(v.t>=.5){if(pay(v,v.kind==="ice"?.16:.12)){success(v,v.x,v.y);FX.shake(.18)}v.done=true}}
    }
    s.objects=s.objects.filter(v=>!v.done)
  }
  function token(x,y,s,c,size=24){ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="900 "+size+"px "+FX.FONT;ctx.strokeStyle="#503558";ctx.lineWidth=4;ctx.fillStyle=c;ctx.strokeText(s,x,y);ctx.fillText(s,x,y);ctx.restore()}
  function draw(){const s=state.teamPlay;if(!s)return;const o=s.opening;
    ctx.save();if(o?.ttl>0&&o.b.alive){
      if(o.k==="storm"){ctx.beginPath();ctx.moveTo(o.x-15,o.y-44);ctx.lineTo(o.x+15,o.y-44);ctx.lineTo(o.x,o.y+6);ctx.closePath();ctx.fillStyle="#b2edff";ctx.fill();ctx.strokeStyle="#7664af";ctx.lineWidth=3;ctx.stroke();token(o.x,o.y+18,"⌖","#fff298")}
      if(o.k==="fish"){if(!o.claimed){ctx.strokeStyle="#99ebffbb";ctx.lineWidth=3;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(mid(o.b),cy(o.b)+i*9,45+i*19,10+i*2,s.time*.5,0,Math.PI*1.7);ctx.stroke()}}
        ctx.beginPath();ctx.arc(o.x,o.y,o.claimed?16:10,0,Math.PI*2);ctx.fillStyle="#fff2ae";ctx.fill();ctx.strokeStyle="#ce8cd9";ctx.stroke();token(o.x,o.y,"✦","#fff",14)}
      if(o.k==="train"&&o.claimed)token(o.x,o.y,"◎","#ffda84",35);
      if(o.k==="punch"&&o.claimed){token(o.x,o.y,"🍬","#ffc9ed",36);token(o.x,o.y+32,"★","#fff599",17)}
      if(o.k==="zap"&&o.claimed){ctx.fillStyle="#ffd567bb";ctx.beginPath();ctx.arc(o.x,o.y,32,0,Math.PI*2);ctx.fill();token(o.x,o.y,"✦","#fff3ad")}
    }
    const j=state.liveActions?.active;
    if(j?.k==="train"&&j.rider){ctx.strokeStyle="#b1ffff";ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(mid(state.player),cy(state.player),state.player.w*.8,state.player.h*.62,0,Math.PI,Math.PI*2);ctx.stroke()}
    if(j?.k==="fish"&&!j.team&&j.e?.liveHold===j&&j.t/j.end>.27)token(mid(j.e),cy(j.e),"★","#fff99d",19);
    const b=boss();if(b?.teamOpen>0){
      const f=Math.min(1,(4-b.teamOpen)*5,b.teamOpen*3),cx=mid(b),y=cy(b);
      for(const d of [-1,1]){ctx.save();ctx.translate(cx+d*(b.w*.27+f*16),y);ctx.scale(d,1);ctx.rotate(-f*.46);
        ctx.fillStyle="#e0b5f3bf";ctx.strokeStyle="#ffeed6";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,22);ctx.bezierCurveTo(-6,4,5,-35,25,-30);ctx.bezierCurveTo(44,-16,25,15,0,22);ctx.fill();ctx.stroke();
        for(let n=0;n<3;n++){ctx.beginPath();ctx.moveTo(2,18);ctx.quadraticCurveTo(10+n*5,-1,13+n*5,-22);ctx.stroke()}ctx.restore()}
      token(cx,y,"✦","#ffe47e",30)
    }
    for(const v of s.objects){if(v.kind==="star"){for(let i=1;i<4;i++)token(v.x-v.dir*i*13,v.y+i*2,"✦","#fff3a0",17-i*2)}else token(v.x,v.y,({ice:"❄",bubble:"🫧",candy:"🍬"})[v.kind],"#fff3ae",34)}
    ctx.restore()
  }
  function hud(){const h=state.teamPlay?.hint;if(!h||h.ttl<=0||state.mode!=="playing")return;
    ctx.save();ctx.font="bold 29px "+FX.FONT;const w=Math.min(canvas.width*.85,ctx.measureText(h.text).width+34),x=(canvas.width-w)/2,y=72;
    ctx.globalAlpha=Math.min(1,h.ttl*4);ctx.fillStyle="#39264dd9";ctx.beginPath();ctx.roundRect(x,y,w,37,16);ctx.fill();ctx.fillStyle="#fff1c8";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(h.text,canvas.width/2,y+19,w-18);ctx.restore()
  }
  return {firstTips,brief,finishBrief,drawBrief,prefer,open,eligible,start,attach,ice,update,beam,starShot,draw,hud,hint}
})();
