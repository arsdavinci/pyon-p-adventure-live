(() => {
  const viewport = document.querySelector(".guideWindow");
  const track = viewport.querySelector(".guideTrack");
  let drag = null;

  // Derive emphasis from the rendered position, including while a finger seeks the loop.
  for(const ul of track.querySelectorAll("ul"))for(const [k,,name,,label,,file] of LiveParty.gifts){
    const row=document.createElement("li"),icon=new Image(),art=new Image(),desc=document.createElement("span");
    icon.className="giftIcon";icon.alt=name;icon.src="assets/live-guide/"+k+"-icon.webp";
    art.src="assets/live-guide/"+file;art.alt="";desc.textContent=label;
    row.append(icon,art,desc);ul.append(row);
  }
  track.style.animationDuration="42s";
  const cards = [...track.querySelectorAll("li")];
  let emphasized = new Set();
  let lastPaint=-Infinity;
  const updateEmphasis = now => {
    if(document.hidden||(!drag&&now-lastPaint<32)){requestAnimationFrame(updateEmphasis);return}
    lastPaint=now;
    const view = viewport.getBoundingClientRect();
    const strip = track.getBoundingClientRect();
    const step = strip.width / cards.length;
    const next = new Set();
    if (step > 0 && view.width > 0) {
      const middle = (view.left + view.width / 2 - strip.left) / step - 0.5;
      for (let i = Math.max(0, Math.floor(middle)); i <= Math.min(cards.length - 1, Math.ceil(middle)); i++) {
        const distance = i - middle;
        const t = Math.max(0, 1 - Math.abs(distance) / (distance >= 0 ? 0.95 : 0.74));
        if (!t) continue;
        const swell = t * t * (3 - 2 * t);
        cards[i].style.setProperty("--gift-scale", (1 + 0.94 * swell).toFixed(3));
        cards[i].style.setProperty("--reward-scale", (1 - 0.22 * swell).toFixed(3));
        next.add(i);
      }
    }
    for (const i of emphasized) if (!next.has(i)) {
      cards[i].style.removeProperty("--gift-scale");
      cards[i].style.removeProperty("--reward-scale");
    }
    emphasized = next;
    requestAnimationFrame(updateEmphasis);
  };
  requestAnimationFrame(updateEmphasis);

  const descriptions={
    "バラ":"ステージにコインが1枚飛んでくるよ。拾ってよろず屋でのお買い物に使おう。",
    "びっくりした魚":"どの星の敵が来るかはお楽しみ。新しい敵が1体、ぴょんぴーの近くに現れるよ。",
    "いちごチョコ":"拾うとおやつをストック。ピンチのときに使えばライフもHPも満タンに！",
    "宝箱":"自動で開いてルナコイン30枚とアイテム1つ！ 饅頭・クッション・磁石・2段ジャンプシューズ・ブーツの順にレア。持っている装備は出ません。",
    "ハートミー":"拾うとHP全回復＆ライフ＋1！ 3個を超えてもストックでき、次回の冒険に持ち越せます。",
    "フィンガーハート":"爆弾を1個届けるよ。拾って投げると、爆風で敵をまとめて攻撃できるよ。",
    "雪うさぎ":"氷の星から敵が1体やってくるよ。味方のうさぎだと思って近づかないでね。",
    "テンポフルート":"月の二連銃が飛んでくるよ。拾って装備し、続けて弾を撃とう。",
    "コーギー":"拾うと、ダメージを受けたあとの無敵時間が2倍に。囲まれたらその間に逃げよう。",
    "マネーガン":"レベル3の光線銃をお届け。地面に落ちた銃を拾って敵を狙おう。",
    "列車":"ジャンプで列車に乗ろう！ 火星では屋根から光る排気口を撃つと大ダメージ。後ろから落ちるコイン磁石も拾えるよ。",
    "青い稲妻":"敵に雷が落ちるよ。クイーン戦では追跡する大泡が金色に！ 撃つとクイーンに跳ね返るよ。",
    "ボクシンググローブ":"浮いた敵を撃って連携！ 月あめの王さま戦では、星の真下からジャンプしてあめ玉を頭で打ち返そう。",
    "クリスタルロッド":"釣り上げた敵の星を撃つと、流れ星になって後ろの敵に命中！ クイーン戦では真珠を撃って殻を開こう。",
    "スノーブルーム":"敵のところに約4秒間、乗れる氷ができるよ。溶ける前に踏み台にしてジャンプ！",
    "赤い稲妻":"足元の印に落雷！ 氷のボス戦では大つららの下へ誘導。印が止まったら離れよう。",
    "スローモーション":"約2.4秒、ぴょんぴーの横移動がゆっくりに。ジャンプや攻撃はそのまま使えるよ。",
    "銀河":"星のブーメランが届くよ。拾って装備し、離れた敵に投げて攻撃しよう。",
    "幕開けの花火":"パステルの花火が画面に咲くよ。ステージクリアやナイスプレイのお祝いに！",
    "メリークリスマス":"この靴を履けば、空中でもう一度ジャンプできるよ。高い足場や深い穴に挑もう。",
    "ホワイトウルフ":"月の最強銃をお届け。地面に落ちたら拾って、手ごわい敵との戦いに使おう。",
    "ライトオン":"メカに乗れる装備が届くよ。装備すると攻撃を受けてもダメージが小さくなる！",
    "熱狂スタジアム":"この靴を履くと、敵を上から踏んでダメージを与えられるよ。",
    "FESTバース":"戦闘機に変身できる装備が届くよ。拾って乗り込み、空から攻撃しよう。"
  };
  for(const [,,name,,,hint] of LiveParty.gifts)descriptions[name]=hint;
  descriptions["スローモーション"]="短い間、足が遅くなるよ。予告中にAで敵に返そう！";
  const partners=[["列車","青い稲妻"],["雪うさぎ","スノーブルーム"],["バラ","幕開けの花火"],["ボクシンググローブ","赤い稲妻"],["びっくりした魚","クリスタルロッド"]];
  partners.forEach(([a,b],i)=>{
    for(const gift of [a,b])descriptions[gift]+=" 別の人の「"+(gift===a?b:a)+"」と8秒以内に揃うと「"+LiveParty.pairs[i][2]+"」！";
  });
  const tip=document.createElement("aside");tip.className="gift-help";tip.hidden=true;
  tip.setAttribute("role","tooltip");
  function showHelp(){
    if(!drag||drag.moved||!drag.card||!tip.hidden)return;
    const icon=drag.card.querySelector(".giftIcon"),gift=icon.alt;
    const title=document.createElement("strong"),body=document.createElement("span");
    title.textContent=gift+" → "+drag.card.lastElementChild.textContent;body.textContent=descriptions[gift];
    tip.replaceChildren(icon.cloneNode(),title,body);
    (document.fullscreenElement||document.body).append(tip);tip.hidden=false;
    const r=viewport.getBoundingClientRect(),box=tip.getBoundingClientRect();
    tip.style.left=Math.max(6,Math.min(innerWidth-box.width-6,drag.x-box.width/2))+"px";
    tip.style.top=Math.max(6,Math.min(innerHeight-box.height-6,r.top>=box.height+10?r.top-box.height-7:r.bottom+7))+"px";
  }
  for(const c of cards){c.removeAttribute("title");c.setAttribute("aria-label",c.querySelector(".giftIcon").alt+"、"+c.lastElementChild.textContent+"。長押しで説明");}
  viewport.addEventListener("contextmenu",e=>e.preventDefault());
  viewport.addEventListener("dragstart",e=>e.preventDefault());
  viewport.addEventListener("pointerdown", event => {
    if (drag || event.button !== 0) return;
    const loop = track.getAnimations().find(animation => animation.animationName === "giftRoll");
    const width = track.firstElementChild.getBoundingClientRect().width;
    if (!loop || !width) return;
    const duration = loop.effect.getTiming().duration;
    const startTime = Number(loop.currentTime) || 0;
    loop.pause();
    loop.currentTime = startTime;
    drag = { id: event.pointerId, x: event.clientX, y:event.clientY, card:event.target.closest("li"), moved:false, startTime, width, duration, loop };
    drag.timer=setTimeout(showHelp,420);
    if(event.pointerType!=="mouse"&&event.pressure>.75)showHelp();
    viewport.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  viewport.addEventListener("pointermove", event => {
    if (event.pointerId !== drag?.id) return;
    if(!drag.moved){
      if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<9){if(event.pointerType!=="mouse"&&event.pressure>.75)showHelp();return}
      drag.moved=true;clearTimeout(drag.timer);tip.hidden=true;
    }
    const time = drag.startTime + (drag.x - event.clientX) * drag.duration / drag.width;
    drag.loop.currentTime = ((time % drag.duration) + drag.duration) % drag.duration;
  });

  function resume(event) {
    if (!drag || (event.pointerId != null && event.pointerId !== drag.id)) return;
    clearTimeout(drag.timer);tip.hidden=true;drag.loop.play();
    drag = null;
  }
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    viewport.addEventListener(type, resume);
  }
  window.addEventListener("blur", resume);
  window.addEventListener("pagehide",resume);
  document.addEventListener("visibilitychange",e=>{if(document.hidden)resume(e)});
})();
