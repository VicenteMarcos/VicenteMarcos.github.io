/* Recomendações (página Sobre): a faixa rola sozinha e também aceita rolagem manual
   (setas, arrastar, deslizar o dedo, trackpad ou teclado). Pausa enquanto a pessoa interage e volta depois.
   No computador a faixa corre devagar; no celular ela mostra um card inteiro por vez, centralizado,
   e avança de card em card. */
(function () {
  "use strict";
  var box = document.querySelector(".dep-mq"); if (!box) return;
  var row = box.querySelector(".dep-mq__row"); if (!row) return;
  box.classList.add("dep-mq--js");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mobile = matchMedia("(max-width: 760px)");
  var SPEED = 28, EVERY = 4500; /* px por segundo no computador; intervalo entre cards no celular */
  var hold = 0, pos = 0, last = 0, visible = false, drag = null, animating = 0, lastStep = 0;

  function stepW() { var c = row.children; return c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft : box.clientWidth; }
  /* largura de uma volta completa (os cards aparecem duas vezes, para o laço não ter emenda) */
  function period() { return (row.children.length / 2) * stepW(); }
  /* mantém a posição entre um card e uma volta + um card, para rolar para os dois lados sem chegar às pontas */
  function wrap() { var p = period(), m = stepW(); if (p <= 0) return; if (box.scrollLeft >= p + m) box.scrollLeft -= p; else if (box.scrollLeft < m) box.scrollLeft += p; }
  function pause(ms) { hold = Math.max(hold, performance.now() + (ms || 2500)); }
  function busy() { return drag || box.matches(":hover") || box.matches(":focus-visible") || !!box.querySelector(":focus-visible"); }
  /* posição que deixa o card i centralizado */
  function center(i) { var c = row.children[i]; return c.offsetLeft - row.offsetLeft + c.offsetWidth / 2 - box.clientWidth / 2; }
  function nearest() { var best = 0, bd = 1e9; for (var i = 0; i < row.children.length; i++) { var d = Math.abs(center(i) - box.scrollLeft); if (d < bd) { bd = d; best = i; } } return best; }

  function go(dir) {
    var st = stepW(), p = period(), max = box.scrollWidth - box.clientWidth, target;
    /* afasta a faixa da ponta antes de animar, para o laço não travar */
    if (dir > 0 && box.scrollLeft + st > max - 2) box.scrollLeft -= p;
    if (dir < 0 && box.scrollLeft - st < 2) box.scrollLeft += p;
    target = mobile.matches ? center(Math.max(0, Math.min(row.children.length - 1, nearest() + dir))) : box.scrollLeft + dir * st;
    clearTimeout(animating);
    /* espera a animação terminar (o navegador avisa com scrollend; o tempo é a garantia) antes de reposicionar o laço */
    var done = function () { if (!animating) return; clearTimeout(animating); animating = 0; box.removeEventListener("scrollend", done); wrap(); };
    animating = setTimeout(done, reduce ? 50 : 1200);
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (animating) box.addEventListener("scrollend", done); }); });
    box.scrollTo({ left: target, behavior: reduce ? "auto" : "smooth" });
  }

  function tick(t) {
    var dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
    var free = !reduce && visible && t > hold && !busy();
    if (mobile.matches) {
      pos = 0;
      if (free && !animating && t - lastStep > EVERY) { lastStep = t; go(1); }
      if (!free) lastStep = t;
    } else if (free) {
      pos += SPEED * dt; var step = Math.floor(pos); if (step) { box.scrollLeft += step; pos -= step; wrap(); }
    } else pos = 0;
  }

  /* começa numa volta adiante, para poder voltar para a esquerda */
  function start() { box.scrollLeft = mobile.matches ? center(row.children.length / 2) : period(); }
  requestAnimationFrame(start);
  mobile.addEventListener && mobile.addEventListener("change", start);
  /* celular: o degradê cobre só a margem e só do lado em que algum card passa da área útil (os dois lados quando há card nos dois) */
  var fadeL = false, fadeR = false;
  function mask() {
    if (!mobile.matches) { if (fadeL || fadeR) { fadeL = fadeR = false; box.classList.remove("fade-l", "fade-r"); } return; }
    var W = box.clientWidth, c0 = row.children[0], mg = Math.max(0, (W - c0.offsetWidth) / 2), x = box.scrollLeft, l = false, r = false;
    box.style.setProperty("--dep-fade", mg + "px");
    for (var i = 0; i < row.children.length; i++) {
      var c = row.children[i], a = c.offsetLeft - row.offsetLeft - x, b = a + c.offsetWidth;
      if (b <= 0 || a >= W) continue;
      if (a < mg - 0.5) l = true;
      if (b > W - mg + 0.5) r = true;
    }
    if (l !== fadeL) { fadeL = l; box.classList.toggle("fade-l", l); }
    if (r !== fadeR) { fadeR = r; box.classList.toggle("fade-r", r); }
  }
  /* celular: o laço só se reposiciona quando o dedo saiu da tela e a rolagem parou (reposicionar no meio do gesto travava o card fora do centro) */
  var touching = false, settleT = 0;
  box.addEventListener("touchstart", function () { touching = true; }, { passive: true });
  addEventListener("touchend", function () { touching = false; }, { passive: true });
  addEventListener("touchcancel", function () { touching = false; }, { passive: true });
  function settle() { if (!touching && !animating && !drag) wrap(); }
  box.addEventListener("scroll", function () {
    if (mobile.matches) { clearTimeout(settleT); settleT = setTimeout(settle, 180); return; }
    if (!animating && (drag || performance.now() < hold)) wrap();
  }, { passive: true });
  box.addEventListener("scrollend", function () { if (mobile.matches) { clearTimeout(settleT); settle(); } });
  ["wheel", "touchstart", "keydown"].forEach(function (ev) { box.addEventListener(ev, function () { pause(ev === "touchstart" ? 5000 : 2500); }, { passive: true }); });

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
  [-1, 1].forEach(function (dir) {
    var b = document.createElement("button"); b.type = "button"; b.className = "dep-arrow dep-arrow--" + (dir < 0 ? "l" : "r");
    b.setAttribute("aria-label", dir < 0 ? (en ? "Previous recommendation" : "Recomendação anterior") : (en ? "Next recommendation" : "Próxima recomendação"));
    b.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="' + (dir < 0 ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6") + '"/></svg>';
    b.addEventListener("click", function () { pause(4000); go(dir); });
    nav.appendChild(b);
  });


  /* pontos de navegação (celular): um por recomendação; o ativo acompanha o card centralizado */
  var N = row.children.length / 2, dots = document.createElement("div");
  dots.className = "dep-dots"; dots.setAttribute("role", "group"); dots.setAttribute("aria-label", en ? "Recommendations" : "Recomendações");
  for (var k = 0; k < N; k++) (function (k) {
    var d = document.createElement("button"); d.type = "button";
    d.setAttribute("aria-label", (en ? "Recommendation " : "Recomendação ") + (k + 1) + (en ? " of " : " de ") + N);
    d.addEventListener("click", function () {
      pause(4000); var cur = nearest(), base = cur - (cur % N), i = base + k;
      if (i < 0) i += N; if (i >= row.children.length) i -= N;
      clearTimeout(animating); animating = setTimeout(function () { animating = 0; wrap(); }, reduce ? 50 : 1200);
      box.scrollTo({ left: center(i), behavior: reduce ? "auto" : "smooth" });
    });
    dots.appendChild(d);
  })(k);
  nav.after(dots);
  var lastOn = -1;
  function mark() {
    var on = nearest() % N; if (on !== lastOn) { lastOn = on; dots.querySelectorAll("button").forEach(function (d, j) { d.setAttribute("aria-current", j === on ? "true" : "false"); }); }
    mask();
  }
  /* um só laço, ligado apenas enquanto a seção está na tela */
  var raf = 0;
  function loop(t) { raf = 0; if (!visible) return; tick(t); mark(); raf = requestAnimationFrame(loop); }
  function wake() { if (visible && !raf) { last = 0; raf = requestAnimationFrame(loop); } }
  mark();
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; wake(); }).observe(box); else { visible = true; wake(); }
})();
