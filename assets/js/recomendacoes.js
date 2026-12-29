/* Recomendações (página Sobre): a faixa rola sozinha e também aceita rolagem manual
   (arrastar, deslizar o dedo, trackpad ou teclado). Pausa enquanto a pessoa interage e volta depois. */
(function () {
  "use strict";
  var box = document.querySelector(".dep-mq"); if (!box) return;
  var row = box.querySelector(".dep-mq__row"); if (!row) return;
  box.classList.add("dep-mq--js");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SPEED = 28; /* px por segundo */
  var hold = 0, pos = 0, last = 0, visible = false, drag = null;
  function half() { return row.scrollWidth / 2; }
  function wrap() { var h = half(); if (h <= 0) return; if (box.scrollLeft >= h) box.scrollLeft -= h; else if (box.scrollLeft <= 0) box.scrollLeft += h; }
  function pause(ms) { hold = Math.max(hold, performance.now() + (ms || 2500)); }
  function tick(t) {
    var dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
    if (!reduce && visible && !drag && t > hold && !box.matches(":hover") && !box.matches(":focus-visible") && !box.querySelector(":focus-visible")) {
      pos += SPEED * dt; var step = Math.floor(pos); if (step) { box.scrollLeft += step; pos -= step; wrap(); }
    } else pos = 0;
    requestAnimationFrame(tick);
  }
  /* começa no meio da faixa duplicada, para poder voltar para a esquerda */
  requestAnimationFrame(function () { box.scrollLeft = 1; wrap(); });
  box.addEventListener("scroll", function () { if (drag || performance.now() < hold) wrap(); }, { passive: true });
  ["wheel", "touchstart", "keydown"].forEach(function (ev) { box.addEventListener(ev, function () { pause(); }, { passive: true }); });
  /* arrastar com o mouse */
  box.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag = { x: e.clientX, s: box.scrollLeft, moved: false }; box.classList.add("is-drag");
  });
  addEventListener("pointermove", function (e) {
    if (!drag) return; var dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true;
    box.scrollLeft = drag.s - dx; wrap(); drag.s = box.scrollLeft + dx;
  });
  addEventListener("pointerup", function () {
    if (!drag) return; var moved = drag.moved; drag = null; box.classList.remove("is-drag"); pause();
    if (moved) box.addEventListener("click", function stop(ev) { ev.preventDefault(); ev.stopPropagation(); box.removeEventListener("click", stop, true); }, true);
  });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(box); else visible = true;
  requestAnimationFrame(tick);
})();
