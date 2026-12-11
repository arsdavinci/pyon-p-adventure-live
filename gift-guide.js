(() => {
  const viewport = document.querySelector(".guideWindow");
  const track = viewport.querySelector(".guideTrack");
  let drag = null;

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
