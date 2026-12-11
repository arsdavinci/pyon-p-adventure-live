(() => {
  const viewport = document.querySelector(".guideWindow");
  const track = viewport.querySelector(".guideTrack");
  let drag = null;

  // Derive emphasis from the rendered position, including while a finger seeks the loop.
  const cards = [...track.querySelectorAll("li")];
  let emphasized = new Set();
  const updateEmphasis = () => {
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

  viewport.addEventListener("pointerdown", event => {
    if (drag || event.button !== 0) return;
    const loop = track.getAnimations().find(animation => animation.animationName === "giftRoll");
    const width = track.firstElementChild.getBoundingClientRect().width;
    if (!loop || !width) return;
    const duration = loop.effect.getTiming().duration;
    const startTime = Number(loop.currentTime) || 0;
    loop.pause();
    loop.currentTime = startTime;
    drag = { id: event.pointerId, x: event.clientX, startTime, width, duration, loop };
    viewport.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  viewport.addEventListener("pointermove", event => {
    if (event.pointerId !== drag?.id) return;
    const time = drag.startTime + (drag.x - event.clientX) * drag.duration / drag.width;
    drag.loop.currentTime = ((time % drag.duration) + drag.duration) % drag.duration;
  });

  function resume(event) {
    if (!drag || (event.pointerId != null && event.pointerId !== drag.id)) return;
    drag.loop.play();
    drag = null;
  }
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    viewport.addEventListener(type, resume);
  }
  window.addEventListener("blur", resume);
})();
