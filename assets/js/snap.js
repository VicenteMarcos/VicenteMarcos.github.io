/* Página inicial · snap de Cases: quando o título da seção sobe até 1/3 da tela (contado de baixo), a página completa
   sozinha, com suavidade, o resto do caminho, até o título encaixar sob o menu. Para cima, a rolagem é livre.
   Só reage a gestos de rolagem (roda, toque, teclas); links e barra de rolagem não disparam.
   Com "Pausar animações" ou prefers-reduced-motion, fica desligado. */
(function () {
  "use strict";
  var R = document.documentElement, S = document.getElementById("projetos"); if (!S) return;
  var mq = matchMedia("(prefers-reduced-motion: reduce)"), MS = 1150;
  var by = null, touching = false, busy = false, tail = 0, lastWheel = 0, lastAbs = 0, stop = false, last = scrollY, at = 0;
  function off() { return R.classList.contains("a11y-motion") || mq.matches; }
  function zone() {
    var head = S.querySelector(".section-head"), h2 = head && head.querySelector("h2"); if (!h2) return null;
    var top = S.getBoundingClientRect().top + scrollY, inset = h2.offsetTop; /* a: título a 1/3 da tela, de baixo para cima · b: encaixado sob o menu */
    return { a: top + inset - window.mvView.lg() * 2 / 3, b: top - (parseFloat(getComputedStyle(head).top) || 88) };
  }
  /* parte já em movimento (continua o gesto, sem tranco) e desacelera aos poucos até encaixar */
  function ease(x) { return 0.7 * (x * x * x - 2 * x * x + x) + x * x * (3 - 2 * x); }
  function go() {
    var z = zone(), from = scrollY, t0 = 0, touch = by === "touch"; if (!z) return;
    busy = true; stop = false; by = null;
    if (touch) { R.style.overflow = "hidden"; setTimeout(function () { R.style.overflow = ""; }, 60); } /* um instante basta para interromper o embalo do dedo; mais que isso faz o Chrome do Android mexer na barra */
    function done() { busy = false; last = scrollY; tail = performance.now() + 900; R.style.overflow = ""; }
    requestAnimationFrame(function step(now) {
      if (!t0) t0 = now; var k = Math.min(1, (now - t0) / MS), q = zone(); if (!q || stop) { done(); if (stop) tail = 0; return; }
      var to = Math.round(q.b); /* recalcula: a barra do navegador pode mudar a altura no celular */
      scrollTo({ top: from + (to - from) * ease(k), behavior: "instant" });
      if (k < 1) requestAnimationFrame(step); else done();
    });
  }
  function check() {
    var y = scrollY, down = y > last, moved = Math.abs(y - last) > 0.5; last = y;
    if (by === "touch") at = performance.now(); /* o embalo do dedo ainda conta como gesto */
    if (busy || touching || !by || performance.now() - at > 900 || !moved || off()) return;
    var z = zone();
    if (z && down && y >= z.a && y < z.b - 4) go();
  }
  addEventListener("scroll", check, { passive: true });
  /* enquanto o snap acontece, e no embalo que sobra do mesmo gesto, a roda não disputa a rolagem;
     uma pausa ou uma nova passada mais forte devolve o controle na hora */
  addEventListener("wheel", function (e) {
    if (e.ctrlKey) return; var n = e.timeStamp || performance.now(), d = Math.abs(e.deltaY), fresh = n - lastWheel > 140 || d > lastAbs * 1.4 + 8; lastWheel = n; lastAbs = d;
    if (busy && e.deltaY < -4) { stop = true; by = null; return; } /* rolar para cima interrompe o snap */
    if (busy || (n < tail && !fresh)) { if (e.cancelable) e.preventDefault(); return; }
    tail = 0; by = "wheel"; at = n;
  }, { passive: false });
  addEventListener("touchstart", function () { if (busy) stop = true; touching = true; by = "touch"; at = performance.now(); }, { passive: true });
  function up(e) {
    if (e.touches && e.touches.length) return; touching = false; if (busy || off() || by !== "touch") return;
    var z = zone(), y = scrollY; if (z && dir > 0 && y >= z.a && y < z.b - 4) go(); /* soltou o dedo no meio do caminho */
  }
  var dir = 0, ty = 0;
  addEventListener("touchmove", function (e) { var y = e.touches[0].clientY; if (ty && Math.abs(ty - y) > 1) dir = ty - y; ty = y; }, { passive: true });
  addEventListener("touchend", function (e) { ty = 0; up(e); }, { passive: true }); addEventListener("touchcancel", function (e) { ty = 0; up(e); }, { passive: true });
  addEventListener("keydown", function (e) {
    if (!/^(ArrowDown|ArrowUp|PageDown|PageUp| )$/.test(e.key) || e.target.closest("input,button,select,textarea,[role=tab]")) return;
    if (busy) { if (/Up$/.test(e.key)) stop = true; else e.preventDefault(); } else { by = "key"; at = performance.now(); }
  });
  addEventListener("click", function () { by = null; }, true);
})();
