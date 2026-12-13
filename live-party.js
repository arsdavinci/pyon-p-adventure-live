// TikTok LIVE stage cast. All clocks except receipt pairing use playing time.
window.LiveParty=(()=>{
  const gifts=[
    ["cat",15232,"素晴らしい","You're awesome","ネコロボ","30秒間、近くの敵に星を撃つよ。","cat-pal.svg"],
    ["bunny",1462842,"かわいいうさぎ","Cute Bunny","ウサギの妖精","30秒間、HPを少しずつ回復。ピンチなら救出に加勢！","bunny-pal.svg"],
    ["turtle",14488,"カピバラ","Capybara","カメロボ","30秒間、8秒ごとにシールドで一撃を防ぐよ。","turtle-pal.svg"],
    ["bee",5780,"花束","Bouquet Flower","ハチロボ","30秒間、近くのルナコインを拾ってくれるよ。","bee-pal.svg"],
    ["invader",1428886,"ロボットクラウン","Robot Crown","視聴者ボス","視聴者の顔で乱入！ 光る予告をよけて、仲間と一緒に倒そう。","../boss-mecha-robot-king.png"],
    ["banana",59314,"バナナの皮","Banana Peel","バナナ滑り","ツルッと前へ！ 予告が消える前にAで敵に返せるよ。","banana-icon.webp"],
    ["ink",14382,"浮かぶタコ","Floating Octopus","イカスミ","画面にスミが飛ぶよ。予告中にAで跳ね返そう！","ink-icon.webp"],
    ["ufo",15192,"宇宙人の友達","Alien Buddy","UFO吸引","空に引き上げられる前にAで反撃！","../enemy-mecha-ring-ufo.png"],
    ["skate",7842,"アイスキューブ","Ice Cube","つるつる氷","しばらく氷の上みたいに滑るよ。予告中にAで反撃！","../live-assists/freeze.webp"],
    ["balloon",12316,"風船のギフトボックス","Balloon Gift Box","ふわふわ風船","ゆっくり浮いていくよ。予告中にAで敵にプレゼント！","balloon-icon.webp"]
  ];
  const pals=["cat","bunny","turtle","bee"],pranks=["banana","ink","ufo","skate","balloon","slow"];
  const pairs=[
    ["assist:train","assist:zap","超電導サンダートレイン"],
    ["ice","assist:freeze","猛吹雪で敵が凍結"],
    ["coin","fire","桜吹雪とコインシャワー"],
    ["assist:punch","assist:storm","電撃アッパー"],
    ["enemy","assist:fish","巨大魚の一本釣り"]
  ];
  const events=["赤い月","流星群","宇宙人襲来","無重力タイム","黄金の敵を追え！"];
  const hurtful=k=>pranks.includes(k)||k==="invader";
  const art={},cache=new Map(),key="pyonAdventurePhotoV1:"+(new URLSearchParams(location.search).get("live")||"moonians0422");
  function image(src){const im=new Image();im.src=src;return im}
  for(const [k,,,,,,file] of gifts)art[k]=image("assets/live-guide/"+file);
  for(const k of ["train","punch","fish","slow"])art[k]=image("assets/live-assists/"+k+".webp");
  art.fishFace=image("assets/live-guide/fish-icon.webp");
  art.pyon=image("assets/avatar-pyonpy.webp");art.yana=image("assets/portrait-yanabis.webp");
  const mid=e=>e.x+e.w/2,cy=e=>e.y+e.h/2;
  function view(){const z=state.viewZoom??ZOOM;return {x:state.camera,y:state.cameraY,w:canvas.width/z,h:canvas.height/z}}
  function S(){return state.liveParty??={people:new Map(),pals:[],shots:[],rest:0,t:0,cheers:[],saveCD:0}}
  function person(e){
    const id=e.uid||e.id||e.name,people=S().people;
    let m=people.get(id);
    if(!m){
      m={id,name:e.name||"みんな",scores:[0,0,0,0,0]};
      if(people.size<100)people.set(id,m);
    }
    if(e.avatar&&!m.avatar&&/^https:\/\//i.test(e.avatar)){m.avatar=e.avatar;face(m)}
    return m;
  }
  function face(m){
    if(!m?.avatar)return null;
    if(cache.has(m.avatar))return cache.get(m.avatar);
    if(cache.size>=100)cache.delete(cache.keys().next().value);
    const im=new Image();im.referrerPolicy="no-referrer";im.decoding="async";
    if(!m.avatar.startsWith("data:")){
      im.crossOrigin="anonymous";
      im.onerror=()=>{im.onerror=null;im.removeAttribute("crossorigin");im.src=m.avatar};
    }
    im.src=m.avatar;cache.set(m.avatar,im);return im;
  }
  function credit(m,i,v=1){if(m)m.scores[i]+=v}
  function byName(name,uid){const a=state.liveParty?.people;if(!a)return;return a.get(uid)||[...a.values()].find(m=>m.name===name)}
  const fx=(x,y,msg)=>FX.floater(x,y,msg,{size:18,color:"#fff3ac",stroke:"#583277",life:1.35});
  const sound=k=>{try{playSfx(k,mid(state.player))}catch{}};
  function banner(label,m,ttl=2.2,priority=false){
    const s=S();if(!priority&&s.notice?.priority&&s.notice.ttl>0)return;
    s.notice={label,m,ttl,priority};
  }
  function targets(){
    const v=view();return state.enemies.filter(e=>e.alive&&!e.tutorialHidden&&!e.tutorialSafe&&(!e.boss||state.bossIntroPlayed)&&e.x+e.w>v.x&&e.x<v.x+v.w&&cy(e)>v.y-16&&cy(e)<v.y+v.h+16)
      .sort((a,b)=>Math.abs(mid(a)-mid(state.player))-Math.abs(mid(b)-mid(state.player)));
  }
  const interval=()=>600+Math.random()*300;
  let online=false,session="",timer=interval(),bag=[],recent=[];
  function connected(active,room){
    if(room!==session){session=room;timer=interval();bag=[];recent=[]}
    online=active;
  }
  function pair(effect,e){
    const index=pairs.findIndex(([a,b])=>effect===a||effect===b);
    if(index<0)return;
    const at=e.at,who=e.uid||e.name;
    recent=recent.filter(x=>at-x.at<=8000&&at>=x.at);
    const i=recent.findIndex(x=>x.index===index&&x.effect!==effect&&x.who!==who);
    if(i>=0)return {effect:"duo:"+index,mate:recent.splice(i,1)[0].e};
    recent=recent.filter(x=>!(x.effect===effect&&x.who===who));
    recent.push({index,effect,e,who,at});
    if(recent.length>48)recent.shift();
  }
  function can(k){
    const s=S();
    if(k.startsWith("duo:"))return !s.combo&&!(s.notice?.priority&&s.notice.ttl>0);
    if(k==="invader")return !s.combo&&!s.bot?.alive&&!(s.botRest>0)&&!state.enemies.some(e=>e.boss&&e.alive&&!state.bossIntroPlayed);
    if(pranks.includes(k)||k==="assist:slow")return !s.prank&&s.rest<=0&&!state.liveActions?.queue.some(a=>a.k==="slow");
    if(pals.includes(k))return !s.pals.some(a=>a.k===k);
    return true;
  }
  function start(k,job){
    const s=S(),m=person(job),p=state.player;
    face(m);
    if(pals.includes(k)){
      s.pals.push({k,m,life:30,x:mid(p),y:p.y-90,cd:0});
      banner(m.name+"さんが仲間になった！",m);sound("powerUp");return;
    }
    if(k==="invader"){
      const v=view(),side=mid(p)-v.x<v.w*.5?1:-1,x=v.x+(side>0?v.w*.72:v.w*.12);
      const hp=12+(courses[currentCourse].worldIndex??0)*4;
      const e={...flyerEnemy(x,p.y-110,x-100,x+100),id:nextID(),liveMock:true,invader:true,m,side,w:116,h:122,hp,maxHp:hp,age:0,cd:3};
      // The robot is a guest enemy. Do not let it lock the stage exit.
      s.bot=e;state.enemies.push(e);
      banner(m.name+"さんが侵略してきた！！",m,2.3,true);sound("timeWarn");return;
    }
    if(pranks.includes(k)){s.prank={k,m,t:-1.4,life:({banana:.65,skate:3.4,ink:2.8,ufo:1.25,balloon:2.3,slow:2.4})[k]};sound("timeWarn");return}
    if(k.startsWith("duo:")){
      const other=person(job.mate);face(other);
      s.combo={i:Number(k.slice(4)),m,other,t:0,seen:new Set()};
      FX.confetti(14);sound("snackStar");
    }
  }
  function nextID(){return state.liveEnemyId=Math.max(state.liveEnemyId||0,...state.enemies.map(e=>e.id??0))+1}
  function coins(n){state.kakiTotal+=n;state.coinTotal+=n;state.score+=n*10}
  function heal(n,m){
    const old=state.hp;state.hp=Math.min(MAX_HP,old+n);
    if(state.hp>old){
      credit(m,1,state.hp-old);if(old<=1)credit(m,0);
      FX.hit(mid(state.player),state.player.y,FX.PASTEL);sound("snackStar");
    }
  }
  function friends(dt){
    const s=S(),p=state.player,v=view();
    // Keep the group on the side with room, away from the invader's face.
    const left=mid(p)-v.x,right=v.w-left,space=s.pals.length*79+25;
    if(left<space)s.side=1;
    else if(right<space)s.side=-1;
    else if(s.bot?.alive&&Math.abs(mid(s.bot)-mid(p))>110)s.side=mid(s.bot)>mid(p)?-1:1;
    for(const [i,a] of s.pals.entries()){
      a.life-=dt;a.cd-=dt;
      const side=s.side??-1;
      const x=mid(p)+side*(63+i*79),near=s.bot?.alive&&Math.abs(mid(s.bot)-x)<109;
      const y=p.y-60-15*(i%2)+5*Math.sin(s.t*4+i)-(near?109:0);
      a.x+=(clamp(x,v.x+36,v.x+v.w-36)-a.x)*Math.min(1,dt*7);
      a.y+=(clamp(y,v.y+92,v.y+v.h-32)-a.y)*Math.min(1,dt*8);
      if(a.cd>0)continue;
      if(a.k==="cat"){
        const e=targets()[0];a.cd=e?1.45:.24;
        if(e)s.shots.push({x:a.x,y:a.y,e,m:a.m,life:1.3});
      }
      if(a.k==="bunny"&&state.hp<MAX_HP){heal(1,a.m);a.cd=6;fx(a.x,a.y-12,"HP +1")}
      if(a.k==="bee"){
        a.cd=.35;
        const c=state.coinItems.find(c=>!c.taken&&c.throwAt==null&&Math.hypot(c.x-mid(p),c.y-cy(p))<275);
        if(c){a.x=c.x;a.y=c.y;c.taken=true;coins(c.liveValue||1);FX.coin(c.x,c.y);sound("pickup");thankSender(c)}
      }
    }
    s.pals=s.pals.filter(a=>a.life>0);
    s.shots=s.shots.filter(b=>{
      const e=b.e;if(!e.alive||(b.life-=dt)<0)return false;
      const d=Math.hypot(mid(e)-b.x,cy(e)-b.y);
      if(d<dt*480+15){damageEnemy(e,1);return false}
      b.x+=(mid(e)-b.x)*dt*480/d;b.y+=(cy(e)-b.y)*dt*480/d;return true;
    });
  }
  function shield(){
    const a=state.liveParty?.pals.find(a=>a.k==="turtle"&&a.cd<=0);
    if(!a)return false;
    a.cd=8;state.player.invincible=1.2;FX.hit(mid(state.player),cy(state.player),["#82ffef","#ffffff"]);
    fx(mid(state.player),state.player.y-19,"ガード！");credit(a.m,state.hp<=1?0:1);sound("equip");return true;
  }
  function bot(dt){
    const s=S(),e=s.bot;if(!e?.alive)return;
    if(e.liveHold||e.freeze>0)return;
    const v=view(),p=state.player;e.age+=dt;e.cd-=dt;
    if(e.age>=42){e.alive=false;e.defeated=0;s.botRest=6;banner("侵略ロボが撤退！",e.m);return}
    e.x=v.x+v.w*.5-e.w/2+e.side*Math.cos(e.age*.71)*v.w*.31;
    e.y=clamp(p.y-74+32*Math.sin(e.age*3),v.y+74,v.y+v.h-e.h-30);
    if(e.cd<.85&&e.aim==null)e.aim=mid(p);
    if(e.cd<=0){
      if(Math.abs(mid(p)-e.aim)<34){const hp=state.hp;damagePlayer(false);if(hp>state.hp)credit(e.m,3)}
      FX.radial(e.aim,cy(p),8,{type:"spark",speed:[90,260],life:[.16,.34],r:[3,6],colors:FX.PASTEL});sound("enemyHit");e.cd=3.6;e.aim=null;
    }
  }
  function defeat(e){
    if(e.invader){e.aim=null;coins(12);S().botRest=6;banner(e.m.name+"さんのロボを撃退！",e.m);FX.confetti(24)}
    if(e.gold){coins(20);FX.confetti(20);fx(e.x,e.y,"＋20 ルナコイン")}
  }
  function enemyStep(e,dt){
    if(e.invader||e.gold||e.festivalUfo){e.stun=0;e.hurtAnim=Math.max(0,(e.hurtAnim||0)-dt)}
    if(e.freeze>0){e.freeze-=dt;return true}
    if(e.invader)return true;
    if(e.festivalUfo||e.gold){
      const p=state.player,v=view();e.age+=dt;
      if(e.age>(e.gold?20:12)){e.alive=false;return true}
      e.x=clamp(v.x+v.w*(.5+.39*Math.sin(e.age*(e.gold?1.55:.8)+e.phase)),v.x+24,v.x+v.w-60);
      e.y=clamp(p.y-50+65*Math.sin(e.age*2.8+e.phase),v.y+55,v.y+v.h-68);
      if(!e.gold&&e.age>1.3&&hit(e,p))damagePlayer(false);
      return true;
    }
    return false;
  }
  function launchEvent(i){
    const s=S(),p=state.player,v=view();
    s.festival={i,t:0,life:[60,12,13,35,20][i]};
    banner(events[i],null,2.4);sound("powerUp");
    if(i===2||i===4)for(let n=0;n<(i===4?1:6);n++){
      const e=flyerEnemy(v.x+v.w*.75,v.y+100,0,WORLD_WIDTH);
      state.enemies.push(Object.assign(e,{id:nextID(),liveMock:true,gold:i===4,festivalUfo:i===2,phase:n*1.05,age:0,hp:i===4?4:2}));
    }
  }
  function festival(dt){
    const s=S();
    if(online&&(timer-=dt)<=0&&!s.festival){
      if(!bag.length)bag=[0,1,2,3,4];
      launchEvent(bag.splice(Math.floor(Math.random()*bag.length),1)[0]);timer=interval();
    }
    const f=s.festival;if(!f)return;
    f.t+=dt;
    if(f.i===1&&f.t>=(f.next||0)){
      f.next=f.t+.7;
      const p=state.player;
      spawnItem(mid(p)+Math.random()*280-140,state.cameraY+20,Math.random()<.2?"manju":"hp");
      const item=state.items.at(-1);item.vy=95;item.vx=15;
      item.grounded=false;
    }
    if(f.t>f.life)s.festival=null;
  }
  function combo(dt){
    const c=S().combo;if(!c)return;
    const v=view();c.t+=dt;
    if(c.t>=3.2){S().combo=null;return}
    if(c.t<.25)return;
    const x=v.x-90+(v.w+180)*Math.min(1,(c.t-.25)/2);
    function strike(e,damage){
      const hp=e.hp;
      damageEnemy(e,damage);
      if((e.boss||e.invader)&&e.hp<hp&&!c.team){
        c.team=true;credit(c.m,2);credit(c.other,2);
      }
    }
    if(c.i===0){
      c.x=x;
      for(const e of targets())if(!c.seen.has(e)&&Math.abs(mid(e)-x)<85){
        c.seen.add(e);strike(e,e.boss?6:4);FX.starGet(mid(e),cy(e));
      }
    }else if(!c.done){
      c.done=true;const list=targets();
      if(c.i===1)for(const e of list){if(!e.boss)e.freeze=4;else strike(e,4)}
      if(c.i===2){coins(12);FX.confetti(20);sound("pickup")}
      if(c.i===3){c.e=list[0];if(c.e){c.x=mid(c.e);c.y=cy(c.e);strike(c.e,8);FX.starGet(c.x,c.y)}}
      if(c.i===4){c.x=mid(state.player)+88;c.y=cy(state.player);for(const e of list.slice(0,3))strike(e,3)}
      if(c.i===4&&list.length)for(const a of [c.m,c.other])credit(a,4);
    }
  }
  function prank(dt){
    const s=S(),q=s.prank;if(!q)return;
    const p=state.player,before=q.t;q.t+=dt;
    if(q.t<0)return;
    if(before<0){credit(q.m,3);q.dir=p.facing||1;sound("enemyHit")}
    if(q.t>=q.life){s.prank=null;s.rest=4;return}
  }
  function press(code){
    if(state.mode==="rescue"){
      const r=S().rescue;
      if(code==="Space"){r.taps++;sound("pickup")}
      if((code==="KeyX"||code==="KeyJ"||code==="KeyY")&&Shop.manjuCount()>0){
        Story.data.manjuStock--;revive(null,MAX_HP);
      }
      if(state.mode==="rescue"&&r.taps>=5)revive(null,2);
      return true;
    }
    if(state.mode!=="playing"||code!=="Space")return false;
    const s=state.liveParty,q=s?.prank;
    if(!q||q.t>=0)return false;
    const e=targets()[0];
    if(e){damageEnemy(e,2);if(!e.boss)e.freeze=2;fx(mid(e),e.y,"お返し！")}
    else state.player.invincible=Math.max(state.player.invincible,1.2);
    s.returned={...q,x:mid(state.player),y:cy(state.player),tx:e?mid(e):mid(state.player)+125,ty:e?cy(e):state.player.y-88,t:0};
    credit(q.m,4);s.prank=null;s.rest=4;
    if(q.k==="slow"&&state.liveActions?.active?.k==="slow")state.liveActions.active=null;
    banner("ナイス返し！",q.m);sound("snackStar");return false;
  }
  function active(k){const q=state.liveParty?.prank;return q?.k===k&&q.t>=0}
  function motion(p,dt){
    if(active("skate")&&(p.flying||isUnderwaterStage())){const q=S().prank;q.drift??=p.vx||q.dir*180;q.drift+=(p.vx-q.drift)*Math.min(1,dt*3);p.vx=q.drift}
    if(active("banana"))p.vx=state.liveParty.prank.dir*255;
    if(active("balloon")||active("ufo"))p.vy=Math.max(active("ufo")?-170:-88,p.vy-dt*3800);
  }
  function rescue(){
    const s=S();
    if(s.saveCD>0||Tutorial.active()||state.mode!=="playing"||FX.transitioning())return false;
    s.rescue={t:0,taps:0};s.saveCD=60;state.mode="rescue";state.hp=0;state.player.invincible=6;
    sound("timeWarn");return true;
  }
  function revive(m,n){
    const s=S();s.rescue=null;state.mode="playing";state.hp=n;
    const p=state.player;p.invincible=3;p.vx=p.vy=0;
    if(m)credit(m,0,3);
    FX.starGet(mid(p),cy(p));sound("respawn");banner(m?m.name+"さんが救出！":"復活成功！",m);
    saveLiveProgress();
  }
  function rescueStep(dt){
    if(document.hidden)return;
    const s=S(),r=s.rescue;if(!r)return;
    r.t+=dt;
    for(const [i,a] of s.pals.entries()){
      a.x+=(mid(state.player)+(i%2?1:-1)*(58+83*Math.floor(i/2))-a.x)*Math.min(1,dt*6);
      a.y+=(state.player.y+13+10*Math.floor(i/2)-a.y)*Math.min(1,dt*6);
    }
    updateParticles(dt*.12);
    for(const e of state.enemies)if(e.alive&&!e.boss&&!e.liveHold)e.x+=clamp(e.vx||0,-140,140)*dt*.08;
    if(r.t<5)return;
    const healer=s.pals.find(a=>a.k==="bunny");
    if(healer)return revive(healer.m,2);
    if(window.spendLiveCheer?.())return revive(s.cheers.at(-1),2);
    s.rescue=null;state.mode="playing";state.player.invincible=0;startDeathFall(false);
  }
  function update(dt){
    if(Tutorial.active()||FX.transitioning()||document.hidden)return;
    const s=S();s.t+=dt;s.saveCD=Math.max(0,s.saveCD-dt);s.rest=Math.max(0,s.rest-dt);
    if(s.botRest>0)s.botRest-=dt;
    if(s.notice)s.notice.ttl-=dt;
    if(s.returned&&(s.returned.t+=dt)>.56)s.returned=null;
    festival(dt);prank(dt);friends(dt);combo(dt);
    if(state.mode==="playing")bot(dt);
  }
  function box(x,y,w,h,r,fill,stroke){
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();
    if(stroke){ctx.lineWidth=2;ctx.strokeStyle=stroke;ctx.stroke()}
  }
  function text(str,x,y,size=19,max=280,color="white"){
    ctx.fillStyle=color;ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="900 "+size+"px "+FX.FONT;
    ctx.fillText(str,x,y,max);
  }
  function disc(x,y,r,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  function pic(im,x,y,w,h=w){
    if(!im?.naturalWidth)return false;
    const z=Math.min(w/im.naturalWidth,h/im.naturalHeight);
    ctx.drawImage(im,x-im.naturalWidth*z/2,y-im.naturalHeight*z/2,im.naturalWidth*z,im.naturalHeight*z);return true;
  }
  function portrait(m,x,y,r){
    disc(x,y,r+2,"#fff4c6");disc(x,y,r,"#9858be");
    const im=m.avatar===art.pyon.src?art.pyon:face(m);
    if(im?.naturalWidth){
      ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.clip();
      ctx.drawImage(im,x-r,y-r,r*2,r*2);ctx.restore();
    }else text(Array.from(m?.name||"★")[0],x,y+1,r*1.25,r*1.66);
  }
  function line(x,y,x1,y1,w,c){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x1,y1);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke();
  }
  function bolt(x,y,h){
    const points=[[x,y],[x-16,y+.45*h],[x+9,y+.38*h],[x-7,y+.77*h],[x+5,y+.7*h],[x,y+h]];
    for(const [c,w] of [["#589eff",9],["#fbff9d",4]]){
      ctx.beginPath();for(const [px,py] of points)ctx.lineTo(px,py);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();
    }
  }
  function enemyArt(e){
    if(e.invader){
      const x=mid(e),y=cy(e);
      ctx.save();
      if(e.aim!=null){
        const v=view();ctx.globalAlpha=.32+.15*Math.sin(e.cd*30);ctx.fillStyle="#ff2867";
        ctx.fillRect(e.aim-34,v.y,68,v.h);ctx.globalAlpha=1;
        text("！",e.aim,cy(state.player)-90,34,45,"#e1166a");
        if(e.cd<.18)bolt(e.aim,v.y,v.h);
      }
      pic(art.invader,x,y,165,160);portrait(e.m,x,y-23,29);
      box(x-75,y-107,150,30,13,"#351d54e8","#ff96bf");
      text(e.m.name+"  "+Math.ceil(e.hp)+"/"+e.maxHp,x,y-95,16,140);
      box(x-68,y-84,136*e.hp/e.maxHp,6,3,"#ff83ba");
      ctx.restore();return true;
    }
    if(e.festivalUfo){pic(art.ufo,mid(e),cy(e),66);return true}
    return false;
  }
  function world(){
    const s=state.liveParty;if(!s||!["playing","rescue","paused","dying","respawning"].includes(state.mode))return;
    const p=state.player,v=view(),x=mid(p),y=cy(p),t=s.t;
    ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
    if(s.festival?.i===0){ctx.fillStyle="#ff285623";ctx.fillRect(v.x,v.y,v.w,v.h);disc(v.x+v.w*.8,v.y+114,43,"#fd477a");disc(v.x+v.w*.8-12,v.y+108,38,"#ffb6bb")}
    if(s.festival?.i===1)for(let i=0;i<12;i++){
      const k=(t*.5+i*.21)%1,px=v.x+v.w*((i*.366+k*.25)%1),py=v.y+k*v.h;
      line(px-58,py-78,px,py,3,"#fffcbbab");text("★",px,py,23,34,"#fff7b8");
    }
    for(const e of state.enemies)if(e.alive){
      if(e.freeze>0)box(e.x-6,e.y-5,e.w+12,e.h+10,9,"#78eaff88","#e7fffe");
      if(e.gold){disc(mid(e),cy(e),31,"#ffcc33a8");text("👑",mid(e),e.y-12,27)}
    }
    for(const a of s.pals){
      const y=a.y+3*Math.sin(t*5);
      if(a.k==="turtle"&&a.cd<=0){ctx.beginPath();ctx.ellipse(x,cy(p),37,49,0,0,Math.PI*2);ctx.strokeStyle="#78ffea";ctx.lineWidth=3;ctx.stroke()}
      pic(art[a.k],a.x,y,60);portrait(a.m,a.x+22,y-13,13);
      box(a.x-37,y-52,74,22,10,"#35255dec");text(a.m.name,a.x,y-41,16,67);
      box(a.x-22,y+29,44*a.life/30,3,1,"#66ffe2");
    }
    for(const shot of s.shots){disc(shot.x,shot.y,9,"#fa6fc3");text("★",shot.x,shot.y,18,20,"#fff8a4")}
    const q=s.prank;
    if(q&&q.t>=0){
      if(q.k==="ink")for(let i=0;i<14;i++)disc(v.x+v.w*(i%2?.84:.12)+Math.sin(i*67)*57,v.y+v.h*.45+Math.cos(i)*93,24+i*2,"#221638dc");
      if(q.k==="banana")pic(art.banana,x-20,p.y+p.h-4,46);
      if(q.k==="skate")box(x-65,p.y+p.h-6,130,12,5,"#9beeff","#e3fdff");
      if(q.k==="ufo"){pic(art.ufo,x,p.y-87,115);ctx.fillStyle="#70ffff73";ctx.beginPath();ctx.moveTo(x,p.y-81);ctx.lineTo(x-40,p.y+p.h);ctx.lineTo(x+40,p.y+p.h);ctx.fill()}
      if(q.k==="balloon"){line(x,p.y,x,p.y-65,2,"white");for(let i=-1;i<=1;i++)disc(x+i*22,p.y-71+Math.abs(i)*10,18,["#ff83bf","#66f5ff","#ffe085"][i+1])}
    }
    if(s.returned){
      const a=s.returned,u=a.t/.56;pic(art[a.k],a.x+(a.tx-a.x)*u,a.y+(a.ty-a.y)*u-Math.sin(Math.PI*u)*80,48);
    }
    const c=s.combo;
    if(c){
      const u=Math.min(1,c.t/3.2);
      if(c.i===0&&c.x){pic(art.train,c.x,y-72,211);bolt(c.x,y-180,160)}
      if(c.i===1)for(let i=0;i<44;i++)text("❄",v.x+((i*79+u*800)%v.w),v.y+(i*41+u*600)%v.h,18,28,"white");
      if(c.i===2)for(let i=0;i<42;i++){
        const px=v.x+((i*57+Math.sin(u*9+i)*54+v.w)%v.w),py=v.y+(u*790+i*173)%v.h;
        if(i%4===0)drawLunaCoin(px,py,12);
        else{ctx.save();ctx.translate(px,py);ctx.rotate(i+u*9);box(-3,-8,8,16,4,i%3?"#ff74b1":"#fff3fa");ctx.restore()}
      }
      if(c.i===3){
        const xx=c.x??x+88,yy=(c.y??y)-Math.min(160,c.t*105);
        pic(art.punch,xx,yy,105);bolt(xx,yy-130,98);
      }
      if(c.i===4&&c.x){
        const yy=c.y-120*Math.sin(u*Math.PI);
        pic(art.fish,c.x-70,yy-86,148);line(c.x,yy-94,c.x,yy,3,"#ffe8d3");pic(art.fishFace,c.x,yy,109+7*Math.sin(u*38));
      }
    }
    if(s.rescue){
      for(const k of [-1,1]){const yy=p.y+17+(s.rescue.t*36%25);disc(x+k*14,yy,5,"#6bddff");disc(x+k*14-1,yy-2,1.8,"white")}
    }
    ctx.restore();
  }
  function hud(){
    const s=state.liveParty;if(!s||!["playing","rescue"].includes(state.mode))return;
    const X=canvas.width/2;ctx.save();
    let y=state.teamPlay?.hint?.ttl>0?119:76;
    if(s.rescue){
      const r=s.rescue;box(X-289,110,578,166,35,"#30204af2","#ffbecc");
      text("ぴょんぴーを救え！　"+Math.ceil(5-r.t)+"秒",X,146,32,548,"#ffdf8a");
      text("A をあと "+(5-r.taps)+" 回"+(Shop.manjuCount()?"　／　Y で饅頭を使う":""),X,193,28,540);
      text(s.pals.some(a=>a.k==="bunny")?"妖精が救出に向かっています！":window.liveCheerReady?.()?"応援パワーで救出できます！":"連打で復活！",X,231,23,520,"#9df8f2");
      box(X-240,252,Math.max(1,480*(1-r.t/5)),8,4,"#ff90cb");ctx.restore();return;
    }
    if(s.prank?.t<0){
      const a=s.prank;
      box(X-249,y,498,59,25,"#532443ec","#ffca94");pic(art[a.k],X-215,y+29,46);
      text(a.m.name+" のお邪魔！ Aで返す",X+21,y+24,27,420);
      box(X-180,y+46,378*Math.max(.01,-a.t/1.4),6,3,"#fff59f");y+=67;
    }
    if(s.combo){
      const c=s.combo;
      box(X-298,y,596,80,33,"#30205bef","#9ce9ff");
      portrait(c.other,X-253,y+40,28);portrait(c.m,X+253,y+40,28);
      text(c.other.name+" ＆ "+c.m.name+"　スペシャルコンボ！",X,y+23,22,428);
      text(pairs[c.i][2],X,y+55,30,425,"#ffdc7f");
    }else if(s.notice?.ttl>0){
      const n=s.notice;box(X-250,y,500,56,27,"#372154eb","#ffda9c");
      if(n.m)portrait(n.m,X-215,y+28,19);
      text(n.label,X+(n.m?20:0),y+28,27,425,"#fff7d2");
    }
    const f=s.festival;
    if(f){box(25,125,245,42,20,"#341853d8");text(events[f.i]+" "+Math.ceil(f.life-f.t)+"秒",148,146,21,220)}
    ctx.restore();
  }
  const awards=["救世主賞","ベストサポート賞","ナイス連携賞","いたずら大賞","珍プレー賞"];
  function thumb(m){
    const im=face(m);if(!im?.naturalWidth)return "";
    try{
      const c=document.createElement("canvas");c.width=c.height=56;
      c.getContext("2d").drawImage(im,0,0,56,56);
      return c.toDataURL("image/jpeg",.8);
    }catch{return ""}
  }
  const button=document.createElement("button");
  button.id="liveAlbumBtn";button.type="button";button.textContent="★ 前回の写真";
  document.querySelector(".game-wrap").append(button);
  let album;
  try{
    const a=JSON.parse(localStorage.getItem(key));
    if(a?.people?.length&&a.people.every(m=>typeof m.name==="string"&&(!m.avatar||m.avatar.startsWith("data:image/jpeg;base64,"))))album=a;
  }catch{}
  button.hidden=!album;
  function finish(){
    recent=[];
    const all=state.liveParty?.people;
    if(!all?.size)return;
    const people=[...all.values()].map(m=>({name:m.name,avatar:thumb(m),scores:m.scores.slice()}));
    const winners=awards.map((title,i)=>{
      const best=people.reduce((a,b)=>a.scores[i]>=b.scores[i]?a:b);
      return best.scores[i]>0?{title,m:best}:null;
    }).filter(Boolean);
    album={people,stage:stageLabel(),date:new Date().toLocaleDateString("ja-JP")};
    state.liveResult={...album,winners,page:-1};
    button.hidden=false;
    try{localStorage.setItem(key,JSON.stringify(album))}catch{state.liveResult.unsaved=true}
  }
  function advanceResult(){
    const a=state.liveResult;if(!a)return false;
    a.page++;if(!a.winners.length&&a.page===0)a.page++;
    if(a.page===0)FX.confetti(26);
    return a.page<=Math.ceil(a.people.length/12);
  }
  function drawRecord(a=state.liveResult,history=false){
    if(!a||a.page<0)return false;
    const page=a.page,total=Math.ceil(a.people.length/12);
    ctx.save();ctx.scale(ctx.canvas.width/1280,ctx.canvas.height/720);
    const g=ctx.createLinearGradient(0,0,1280,720);
    g.addColorStop(0,"#392b78");g.addColorStop(.55,"#814fa8");g.addColorStop(1,"#3d569c");
    ctx.fillStyle=g;ctx.fillRect(0,0,1280,720);
    for(let i=1;i<98;i++)text("✦",i*473%1280,i*157%720,12+i%21,40,"#ffeead69");
    text("STAGE "+a.stage+"    ·    "+a.date,640,51,28,800,"#ffe597");
    text(!page?"みんなの表彰式":history?"前回の冒険メンバー":"冒険の記念写真",640,112,55,950);
    box(67,167,1146,439,45,"#fff7ee","#ffc978");
    box(80,180,1120,413,38,"#fff8fb","#edb9d3");
    if(!page){
      portrait({avatar:art.pyon.src,name:"ぴょんぴー"},260,363,119);
      box(151,435,218,98,8,"#fff3c7","#d59c49");
      text("表 彰 状",260,468,30,180,"#885131");
      text("ありがとう！",260,508,23,193,"#b75575");
      a.winners.forEach(({title,m},i)=>{
        const y=386+(i-(a.winners.length-1)/2)*76;
        box(419,y-34,723,68,31,i%2?"#e4eafa":"#ffe6eb");
        text("★ "+title,593,y,31,310,"#713981");portrait(m,805,y,28);text(m.name,980,y,32,262,"#482256");
      });
    }else{
      portrait({avatar:art.pyon.src,name:"ぴょんぴー"},192,372,91);pic(art.yana,1087,370,191,280);
      const group=a.people.slice((page-1)*12,page*12);
      group.forEach((m,i)=>{
        const n=Math.min(4,group.length-4*Math.floor(i/4));
        const x=640+(i%4-(n-1)/2)*173,y=364+(Math.floor(i/4)-(Math.ceil(group.length/4)-1)/2)*131;
        disc(x,y,46,"#f4c2eb");portrait(m,x,y,42);text(m.name,x,y+65,25,158,"#542060");
      });
    }
    const hint=history?"":(a.unsaved?"この端末に保存できませんでした　":"")+"▶ タップで"+(page===0?"集合写真へ":page<total?"次の写真へ":"つぎへ");
    text((page>0?page+" / "+total+"　":"")+hint,640,657,32,1150);
    ctx.restore();return true;
  }
  const dialog=document.createElement("dialog");
  dialog.id="liveAlbum";
  dialog.innerHTML='<canvas width="1280" height="720"></canvas><button type="button">次の写真</button> <button type="button">閉じる</button>';
  document.body.append(dialog);
  const [next,close]=dialog.querySelectorAll("button");
  let page=1;
  function preview(){
    if(!dialog.open)return;
    const main=ctx;
    try{ctx=dialog.querySelector("canvas").getContext("2d");drawRecord({...album,page},true)}
    finally{ctx=main}
  }
  button.onclick=e=>{
    e.stopPropagation();page=1;next.hidden=album.people.length<=12;
    dialog.showModal();preview();
    for(const m of album.people){const im=face(m);if(im&&!im.complete)im.addEventListener("load",preview,{once:true})}
  };
  next.onclick=()=>{page=page%Math.ceil(album.people.length/12)+1;preview()};
  close.onclick=()=>dialog.close();
  function transfer(old){
    const s=state.liveParty=old.liveParty;if(!s)return;
    s.shots=[];s.returned=null;
    for(const e of old.enemies)if(e.alive&&(e.invader||e.gold||e.festivalUfo)){
      e.liveHold=null;e.aim=null;e.cd=3;e.id=nextID();state.enemies.push(e);
    }
  }
  return {gifts,pairs,person,credit,byName,hurtful,connected,pair,can,start,enemyStep,defeat,shield,press,active,motion,rescue,rescueStep,update,world,hud,enemyArt,finish,advanceResult,drawRecord,transfer,
    eventIs:i=>state.liveParty?.festival?.i===i,albumOpen:()=>dialog.open,resetPairs:()=>{recent=[]},
    cheer:e=>{const s=S();s.cheers.push(person(e));if(s.cheers.length>5)s.cheers.shift()}};
})();
