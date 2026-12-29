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
  /* mantém a posição entre um card e meia faixa + um card, para poder rolar para os dois lados sem chegar às pontas */
  function margin() { var c = row.children; return c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft : 0; }
  function wrap() { var h = half(), m = margin(); if (h <= 0) return; if (box.scrollLeft >= h + m) box.scrollLeft -= h; else if (box.scrollLeft < m) box.scrollLeft += h; }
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
  var animating = 0;
  box.addEventListener("scroll", function () { if (!animating && (drag || performance.now() < hold)) wrap(); }, { passive: true });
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

  /* setas laterais: avançam ou voltam um card */
  var en = (document.documentElement.lang || "").slice(0, 2) === "en";
  var nav = document.createElement("div"); nav.className = "dep-nav"; box.parentNode.insertBefore(nav, box); nav.appendChild(box);
  function stepW() { var c = row.children; return c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft : box.clientWidth; }
  [-1, 1].forEach(function (dir) {
    var b = document.createElement("button"); b.type = "button"; b.className = "dep-arrow dep-arrow--" + (dir < 0 ? "l" : "r");
    b.setAttribute("aria-label", dir < 0 ? (en ? "Previous recommendation" : "Recomendação anterior") : (en ? "Next recommendation" : "Próxima recomendação"));
    b.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="' + (dir < 0 ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6") + '"/></svg>';
    b.addEventListener("click", function () {
      pause(3500); var st = stepW(), h = half(), max = box.scrollWidth - box.clientWidth;
      /* afasta a faixa da ponta antes de animar, para o laço não travar */
      if (dir > 0 && box.scrollLeft + st > max - 2) box.scrollLeft -= h;
      if (dir < 0 && box.scrollLeft - st < 2) box.scrollLeft += h;
      clearTimeout(animating); animating = setTimeout(function () { animating = 0; wrap(); }, reduce ? 50 : 700);
      box.scrollBy({ left: dir * st, behavior: reduce ? "auto" : "smooth" });
    });
    nav.appendChild(b);
  });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(box); else visible = true;
  requestAnimationFrame(tick);
})();
